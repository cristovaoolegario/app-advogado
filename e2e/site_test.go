//go:build e2e

// Package e2e abre o site num navegador de verdade.
package e2e

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	pw "github.com/mxschmitt/playwright-go"

	"app-advogado/site"
)

var browser pw.Browser

func TestMain(m *testing.M) {
	opts := &pw.RunOptions{Browsers: []string{"chromium-headless-shell"}}
	if err := pw.Install(opts); err != nil {
		panic(err)
	}
	p, err := pw.Run(opts)
	if err != nil {
		panic(err)
	}
	if browser, err = p.Chromium.Launch(); err != nil {
		panic(err)
	}
	code := m.Run()
	_ = browser.Close()
	_ = p.Stop()
	os.Exit(code)
}

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}

// open serve o site numa subpasta, como o Pages, e falha se houver erro na
// página ou pedido para fora.
func open(t *testing.T, path string, width int) pw.Page {
	t.Helper()
	dir := t.TempDir()
	must(t, site.Build(dir))
	s := httptest.NewServer(http.StripPrefix("/app/", http.FileServer(http.Dir(dir))))
	t.Cleanup(s.Close)
	page, err := browser.NewPage(pw.BrowserNewPageOptions{Viewport: &pw.Size{Width: width, Height: 844}, Locale: pw.String("pt-BR")})
	must(t, err)
	page.SetDefaultTimeout(4000)
	var mu sync.Mutex
	var bad []string
	add := func(s string) { mu.Lock(); bad = append(bad, s); mu.Unlock() }
	page.OnRequest(func(r pw.Request) {
		if !strings.HasPrefix(r.URL(), s.URL+"/app/") {
			add("pedido para fora: " + r.URL())
		}
	})
	page.OnPageError(func(err error) { add("erro: " + err.Error()) })
	page.OnConsole(func(m pw.ConsoleMessage) {
		if m.Type() == "error" && !strings.Contains(m.Location().URL, "favicon") {
			add("console: " + m.Text())
		}
	})
	t.Cleanup(func() {
		_ = page.Close()
		mu.Lock()
		defer mu.Unlock()
		for _, b := range bad {
			t.Error(b)
		}
	})
	_, err = page.Goto(s.URL + "/app/" + path)
	must(t, err)
	return page
}

// shot guarda a tela em SHOTS, para olhar o visual.
func shot(t *testing.T, p pw.Page, name string) {
	t.Helper()
	if dir := os.Getenv("SHOTS"); dir != "" {
		_, err := p.Screenshot(pw.PageScreenshotOptions{Path: pw.String(filepath.Join(dir, name+".png")), FullPage: pw.Bool(true)})
		must(t, err)
	}
}

func TestPagina(t *testing.T) {
	for _, width := range []int{320, 390, 761, 1279, 1280, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "", width)
			check := func(what, js string, want any) {
				t.Helper()
				got, err := p.Evaluate(js)
				must(t, err)
				if got != want {
					t.Errorf("%s: %v em vez de %v", what, got, want)
				}
			}
			check("animação", `async () => { await Promise.all(document.getAnimations().map((a) => a.finished)); return document.getAnimations().length }`, 0)
			check("título", `() => document.querySelector("h1").innerText.replaceAll("\u00a0", " ")`, "O juiz deu 10 dias. O último é 1º de fevereiro.")
			check("letra carregada", `async () => { await document.fonts.ready; return [...document.fonts].some((f) => f.status === "loaded") }`, true)
			check("largura", `() => document.documentElement.scrollWidth <= innerWidth`, true)
			// Os rótulos da conta não podem ficar por cima dos dias.
			check("rótulos livres", `() => {
				const caixa = (e) => e.getBoundingClientRect();
				const dias = [...document.querySelectorAll(".dias li")].map(caixa);
				return [...document.querySelectorAll(".avisos p, .despacho")].map(caixa).every((a) =>
					dias.every((d) => a.right <= d.left || a.left >= d.right || a.bottom <= d.top || a.top >= d.bottom));
			}`, true)
			// Número do dia, ordem e mês cabem na casa e não se tocam.
			check("casas legíveis", `() => [...document.querySelectorAll(".dias li")].filter((li) => {
				const textos = [...li.childNodes].map((n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); });
				const casa = li.getBoundingClientRect();
				return textos.some((a, i) => a.left < casa.left - 1 || a.right > casa.right + 1 || textos.some((b, j) =>
					j > i && a.left < b.right && b.left < a.right && a.top + 4 < b.bottom && b.top + 4 < a.bottom));
			}).map((li) => li.dataset.dia).join(" ")`, "")
			check("degraus", `() => new Set([...document.querySelectorAll(".dias .conta")].map((li) => li.offsetHeight)).size`, map[bool]int{true: 10, false: 1}[width >= 1280])
			shot(t, p, "pagina-"+strconv.Itoa(width))
		})
	}
}

// O desenho tem de seguir a mesma regra que o texto explica: dias úteis, a
// partir do segundo dia útil depois do Diário, parando de 20/12 a 20/01.
func TestContaDosDias(t *testing.T) {
	p := open(t, "", 1440)
	got, err := p.Evaluate(`() => [...document.querySelectorAll(".dias li")].map((li) =>
		li.dataset.dia + " " + (li.querySelector("b")?.innerText ?? "") + (li.matches(".marco") ? "marco" : li.matches(".recesso") ? "recesso" : li.matches(".ultimo") ? " ultimo" : "")).join("\n")`)
	must(t, err)
	var want []string
	day, n := time.Date(2026, 12, 15, 0, 0, 0, 0, time.UTC), 0
	for i := 0; n < 10; i++ {
		date := day.Format("2006-01-02")
		mark := ""
		weekend := day.Weekday() == time.Saturday || day.Weekday() == time.Sunday
		switch {
		case i < 2:
			mark = "marco"
		case date >= "2026-12-20" && date <= "2027-01-20":
			mark = "recesso"
		case !weekend:
			n++
			mark = strconv.Itoa(n)
			if n == 10 {
				mark += " ultimo"
			}
		}
		want = append(want, date+" "+mark)
		day = day.AddDate(0, 0, 1)
	}
	if got != strings.Join(want, "\n") {
		t.Errorf("dias:\n%v\nem vez de:\n%s", got, strings.Join(want, "\n"))
	}
	if last := want[len(want)-1]; last != "2027-02-01 10 ultimo" {
		t.Errorf("último dia: %s", last)
	}
	// "Em N dias" conta a partir de 16 de dezembro, o dia da lista.
	late, err := p.Evaluate(`() => [...document.querySelectorAll(".agenda li")].filter((li) => {
		const dias = (new Date(li.querySelector("time").dateTime) - new Date("2026-12-16")) / 864e5;
		return li.querySelector(".falta").innerText !== (dias ? "Em " + dias + " dias" : "Hoje");
	}).length`)
	must(t, err)
	if late != 0 {
		t.Errorf("%v itens da lista com a distância errada", late)
	}
}

// Quem pede menos movimento vê a conta pronta.
func TestSemMovimento(t *testing.T) {
	p := open(t, "", 390)
	must(t, p.EmulateMedia(pw.PageEmulateMediaOptions{ReducedMotion: pw.ReducedMotionReduce}))
	got, err := p.Evaluate(`() => getComputedStyle(document.querySelector(".dias")).animationName`)
	must(t, err)
	if got != "none" {
		t.Errorf("animação: %v", got)
	}
}
