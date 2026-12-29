//go:build e2e

package e2e

import (
	"strconv"
	"strings"
	"testing"

	pw "github.com/mxschmitt/playwright-go"
)

var ver = pw.NewPlaywrightAssertions(4000)

func tem(t *testing.T, p pw.Page, seletor, texto string) {
	t.Helper()
	must(t, ver.Locator(p.Locator(seletor)).ToContainText(texto))
}

func semTexto(t *testing.T, p pw.Page, seletor, texto string) {
	t.Helper()
	must(t, ver.Locator(p.Locator(seletor)).Not().ToContainText(texto))
}

func quantos(t *testing.T, p pw.Page, seletor string, n int) {
	t.Helper()
	must(t, ver.Locator(p.Locator(seletor)).ToHaveCount(n))
}

func clica(t *testing.T, p pw.Page, seletor string) {
	t.Helper()
	must(t, p.Locator(seletor).Click())
}

func escreve(t *testing.T, p pw.Page, seletor, texto string) {
	t.Helper()
	must(t, p.Locator(seletor).Fill(texto))
}

func vai(t *testing.T, p pw.Page, endereco string) {
	t.Helper()
	_, err := p.Evaluate(`(h) => { location.hash = h }`, endereco)
	must(t, err)
}

// Cada tela cabe na largura, tem um título só, e os controles têm nome e tamanho para o dedo.
func TestDemoTelas(t *testing.T) {
	for _, width := range []int{320, 390, 899, 900, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/", width)
			for _, tela := range []struct{ endereco, titulo string }{
				{"hoje", "Bom dia, Dra. Helena"},
				{"publicacoes", "Publicações"},
				{"conferir/ppp", "Conferir publicação"},
				{"prazos", "Prazos"},
				{"casos", "Casos"},
				{"caso/antonio", "Antônio Ferraz"},
				{"caso/claudia", "Cláudia Reis"},
				{"caso/joana", "Joana Meireles"},
				{"caso/padaria", "Padaria Sol Nascente"},
				{"caso/renato", "Renato Dias"},
				{"avisar/antonio", "Avisar o cliente"},
				{"atendimento", "Contar um atendimento"},
				{"atendimento-conferir", "Contar um atendimento"},
				{"caso-novo", "Novo caso"},
				{"caso-novo/laudo", "Novo caso"},
				{"caso-novo/ppp", "Casos"},
				{"caso-editar/antonio", "Editar caso"},
				{"caso-editar/nada", "Casos"},
				{"item-novo", "Novo prazo ou tarefa"},
				{"item-novo/claudia", "Novo prazo ou tarefa"},
				{"item-editar/instrucao", "Editar"},
				{"item-editar/prazo-replica", "Editar"},
				{"item-editar/nada", "Prazos"},
				{"honorarios", "Honorários"},
				{"honorario-novo", "Novo honorário"},
				{"honorario-novo/renato", "Novo honorário"},
				{"cobrar/renato-2", "Cobrar honorário"},
				{"cobrar/renato-1", "Honorários"},
				{"cobrar/antonio-exito", "Honorários"},
				{"conexoes", "Conexões"},
				{"colar", "Colar uma publicação"},
				{"mais", "Mais"},
				{"caso/constructor", "Casos"},
				{"nada", "Bom dia, Dra. Helena"},
			} {
				vai(t, p, tela.endereco)
				tem(t, p, "h1", tela.titulo)
				if tela.endereco == "conferir/ppp" {
					clica(t, p, "summary")
				}
				got, err := p.Evaluate(`() => {
					const erros = [];
					if (document.documentElement.scrollWidth > innerWidth) erros.push("passa da largura: " + document.documentElement.scrollWidth);
					if (document.querySelectorAll("h1").length !== 1) erros.push("títulos");
					for (const c of document.querySelectorAll("a, button, input, select, textarea, summary")) {
						if (!c.checkVisibility()) continue;
						const r = c.getBoundingClientRect(), nome = c.getAttribute("aria-label") || c.innerText || c.labels?.[0]?.innerText;
						if (!nome?.trim()) erros.push("sem nome: " + c.outerHTML.slice(0, 80));
						if (c.matches("button, .botao, #menu a, .voltar, .campo input, select, summary") && r.height < 44) erros.push("baixo: " + nome);
						if (r.right > innerWidth + 1 || r.left < -1) erros.push("fora da tela: " + nome);
					}
					const ids = [...document.querySelectorAll("[id]")].map((x) => x.id);
					if (new Set(ids).size !== ids.length) erros.push("ids repetidos");
					for (const a of document.querySelectorAll("a")) if (!/^#(hoje|publicacoes|prazos|casos|honorarios|conexoes|mais|colar|atendimento|cobrar\/renato-2|caso-novo(\/laudo)?|item-editar\/(sandra|instrucao|prazo-replica|prazo-recurso)|(honorario|item)-novo(\/(antonio|claudia|joana|padaria|renato))?|(caso|avisar|caso-editar)\/(antonio|claudia|joana|padaria|renato)|conferir\/ppp)$/.test(a.getAttribute("href"))) erros.push("link: " + a.href);
					return erros.join("\n");
				}`)
				must(t, err)
				if got != "" {
					t.Errorf("%s: %v", tela.endereco, got)
				}
				if width == 390 || width == 1440 {
					shot(t, p, "demo-"+strings.ReplaceAll(tela.endereco, "/", "-")+"-"+strconv.Itoa(width))
				}
			}
		})
	}
}

// O caminho principal: publicação, prazo conferido e aviso ao cliente.
func TestDemoDaPublicacaoAoAviso(t *testing.T) {
	for _, width := range []int{390, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/", width)
			tem(t, p, "main", "2 publicações para conferir")
			tem(t, p, "main", "1 prazo seu passa pelo recesso")
			tem(t, p, "main", "Último aviso há 41 dias")
			// Antes de conferir, a mensagem não fala em prazo e o app manda conferir.
			clica(t, p, "[aria-label='Avisar Antônio Ferraz']")
			tem(t, p, "main", "Confira antes")
			valor, err := p.Locator("#mensagem").InputValue()
			must(t, err)
			if strings.Contains(valor, "prazo") {
				t.Errorf("mensagem com prazo antes de conferir: %s", valor)
			}
			clica(t, p, "main a[href='#conferir/ppp']")
			tem(t, p, "#fim", "Segunda, 01/02/2027")
			tem(t, p, ".ultimo-dia", "faça até quinta, 28/01")
			quantos(t, p, ".dias b", 10)
			tem(t, p, ".ultimo[data-dia]", "1")
			tem(t, p, "main", "Tarefa para 26/01")
			clica(t, p, "summary")
			tem(t, p, "details", "17 e 18/12Contam. Já são 2 dias.")
			tem(t, p, "details", "20/12 a 20/01Recesso: a conta para.")
			tem(t, p, "details", "O dia 01/02 é o 10º e último.")
			// Uma das tarefas sugeridas fica de fora.
			must(t, p.GetByLabel("Perguntar ao Antônio").Uncheck())
			clica(t, p, "#salvar")
			tem(t, p, "h1", "Antônio Ferraz")
			tem(t, p, ".salvo", "Prazo salvo: Juntar o PPP, até 01/02/2027.")
			tem(t, p, ".itens", "Juntar o PPP")
			tem(t, p, ".itens", "Pedir o PPP à Metalúrgica Aurora")
			semTexto(t, p, ".itens", "Perguntar ao Antônio")
			tem(t, p, "main", "15/12, o juiz pediu o PPP")
			tem(t, p, "header", "Aposentadoria especial contra o INSS")
			shot(t, p, "demo-caso-salvo-"+strconv.Itoa(width))

			clica(t, p, "a[href='#avisar/antonio']")
			must(t, ver.Locator(p.Locator("#mensagem")).ToHaveValue("Oi, seu Antônio! O juiz pediu um documento da Metalúrgica Aurora que mostra as condições do seu trabalho de 1998 a 2006, o PPP. Vou pedir à empresa. Se o senhor tiver uma cópia em casa, pode me mandar uma foto? O prazo vai até 1º de fevereiro."))
			tem(t, p, "main", "Conferida por você hoje")
			escreve(t, p, "#mensagem", "Oi, seu Antônio! Me liga?")
			_, err = p.Reload()
			must(t, err)
			must(t, ver.Locator(p.Locator("#mensagem")).ToHaveValue("Oi, seu Antônio! Me liga?"))
			must(t, p.GetByText("Abrir no WhatsApp").Click())
			tem(t, p, "main", "nada é enviado")
			shot(t, p, "demo-avisar-"+strconv.Itoa(width))
			clica(t, p, "#avisado")
			tem(t, p, ".salvo", "avisado hoje")

			clica(t, p, "#menu a[href='#hoje']")
			tem(t, p, "main", "1 publicação para conferir")
			tem(t, p, "main", "2 prazos seus passam pelo recesso")
			quantos(t, p, "[aria-label='Avisar Antônio Ferraz']", 0)
			clica(t, p, "#menu a[href='#prazos']")
			tem(t, p, "section:has-text('Esta semana')", "Pedir o PPP")
			tem(t, p, "section:has-text('Depois do recesso')", "Juntar o PPP")
			// Voltar ao endereço da conferência não deixa salvar de novo.
			vai(t, p, "conferir/ppp")
			tem(t, p, "h1", "Publicações")
			tem(t, p, "main", "O juiz pediu o PPP. Prazo até 01/02.")
		})
	}
}

// Nenhum prazo entra sem o toque em "Conferi, pode salvar".
func TestDemoNadaSemConferir(t *testing.T) {
	p := open(t, "demo/#conferir/ppp", 390)
	tem(t, p, "#fim", "01/02/2027")
	// A barra de baixo fica por cima do calendário quando a tela rola.
	atras, err := p.Evaluate(`() => { const m = document.querySelector('.lateral').getBoundingClientRect(), erros = [];
		for (const d of document.querySelectorAll('.dias span:not(:empty)')) { d.scrollIntoView({ block: 'end' }); const r = d.getBoundingClientRect();
			if (!document.elementFromPoint(r.left + r.width / 2, m.top + 20).closest('.lateral')) erros.push(d.textContent); }
		scrollTo(0, 0); return erros.join(' ') }`)
	must(t, err)
	if atras != "" {
		t.Errorf("dias por cima da barra: %v", atras)
	}
	must(t, p.GetByText("Deixar para depois").Click())
	tem(t, p, "h1", "Publicações")
	vai(t, p, "prazos")
	tem(t, p, "h1", "Prazos")
	semTexto(t, p, "main", "PPP")
	vai(t, p, "caso/antonio")
	tem(t, p, "main", "1 publicação para conferir")
	tem(t, p, "main", "Nada marcado neste caso.")
}

func TestDemoCamposErrados(t *testing.T) {
	p := open(t, "demo/#conferir/ppp", 390)
	for _, c := range []struct{ campo, valor, erro string }{
		{"#c-dias", "", "de 1 a 180"},
		{"#c-dias", "0", "de 1 a 180"},
		{"#c-dias", "181", "de 1 a 180"},
		{"#c-dias", "1,5", "de 1 a 180"},
		{"#c-diario", "", "Escreva a data"},
		{"#c-diario", "2026-12-17", "depois de hoje"},
		{"#c-diario", "0202-12-15", "Confira o ano"},
	} {
		escreve(t, p, c.campo, c.valor)
		tem(t, p, "#c-erro", c.erro)
		must(t, ver.Locator(p.Locator("#salvar")).ToBeDisabled())
		must(t, ver.Locator(p.Locator("#fim")).ToBeHidden())
		must(t, ver.Locator(p.Locator(c.campo)).ToHaveAttribute("aria-invalid", "true"))
		escreve(t, p, "#c-dias", "10")
		escreve(t, p, "#c-diario", "2026-12-15")
		must(t, ver.Locator(p.Locator("#c-erro")).ToHaveText(""))
		tem(t, p, "#fim", "01/02/2027")
	}
	// Contar diferente do texto é permitido, mas o app diz.
	escreve(t, p, "#c-dias", "5")
	tem(t, p, "main", "O texto fala em 10 dias, e a conta usa 5.")
	must(t, ver.Locator(p.Locator("#salvar")).ToBeEnabled())
}

// O exemplo do TJSP, feito na tela como a advogada faria.
func TestDemoFeriadosDoForo(t *testing.T) {
	p := open(t, "demo/#conferir/ppp", 1440)
	escreve(t, p, "#c-diario", "2026-01-30")
	escreve(t, p, "#c-dias", "15")
	tem(t, p, "#fim", "Segunda, 23/02/2026")
	tem(t, p, "main", "Carnaval, Quarta-feira de Cinzas (16/02, 17/02, 18/02)")
	tem(t, p, "main", "Este prazo já venceu")
	for _, d := range []string{"2026-02-16", "2026-02-17"} {
		escreve(t, p, "#c-feriado", d)
		must(t, p.GetByText("Acrescentar").Click())
	}
	tem(t, p, "#fim", "Quarta, 25/02/2026")
	quantos(t, p, ".feriado[data-dia]", 2)
	clica(t, p, "summary")
	tem(t, p, "details", "16 e 17/02Feriado do foro: não conta.")
	shot(t, p, "demo-tjsp-1440")
	clica(t, p, "[aria-label='Tirar o feriado de 16/02']")
	tem(t, p, "#fim", "Terça, 24/02/2026")
}

func TestDemoPublicacaoSemCaso(t *testing.T) {
	p := open(t, "demo/#publicacoes", 390)
	must(t, p.GetByText("Ligar ao caso").Click())
	tem(t, p, "#erro-laudo", "Escolha a que caso")
	_, err := p.Locator("#caso-laudo").SelectOption(pw.SelectOptionValues{Values: &[]string{"claudia"}})
	must(t, err)
	must(t, p.GetByText("Ligar ao caso").Click())
	tem(t, p, ".salvo", "Publicação ligada a Cláudia Reis.")
	clica(t, p, "#pub-laudo a")
	tem(t, p, "#fim", "Segunda, 08/02/2027")
	tem(t, p, "main", "Carnaval (08/02)")
	clica(t, p, "#salvar")
	tem(t, p, ".itens", "Responder ao laudo")
	clica(t, p, "a[href='#avisar/claudia']")
	valor, err := p.Locator("#mensagem").InputValue()
	must(t, err)
	if !strings.Contains(valor, "Oi, Cláudia!") || !strings.Contains(valor, "até 8 de fevereiro") {
		t.Errorf("mensagem: %s", valor)
	}
}

func TestDemoDesfazerERecomecar(t *testing.T) {
	p := open(t, "demo/", 390)
	clica(t, p, "#item-prazo-replica")
	tem(t, p, ".salvo", "Concluído: Réplica à contestação.")
	quantos(t, p, "#item-prazo-replica", 0)
	must(t, p.GetByText("Desfazer").Click())
	quantos(t, p, "#item-prazo-replica", 1)

	vai(t, p, "conferir/ppp")
	clica(t, p, "#salvar")
	must(t, p.GetByText("Desfazer").Click())
	tem(t, p, "main", "1 publicação para conferir")
	tem(t, p, "main", "Nada marcado neste caso.")

	vai(t, p, "publicacoes")
	must(t, p.GetByText("Não é meu").Click())
	quantos(t, p, "#pub-laudo", 0)
	vai(t, p, "conferir/ppp")
	clica(t, p, "#salvar")
	vai(t, p, "publicacoes")
	tem(t, p, "main", "não há mais nada para conferir")
	_, err := p.Reload()
	must(t, err)
	tem(t, p, "main", "não há mais nada para conferir")
	must(t, p.GetByText("Recomeçar").Click())
	tem(t, p, "main", "2 publicações para conferir")
}

func TestDemoCasosEDocumentos(t *testing.T) {
	p := open(t, "demo/#casos", 390)
	escreve(t, p, "#busca", "antonio")
	quantos(t, p, "main .linha", 1)
	escreve(t, p, "#busca", "banco")
	tem(t, p, "main .linha", "Renato Dias")
	escreve(t, p, "#busca", "zzz")
	tem(t, p, "main", "Nenhum caso")
	vai(t, p, "caso/antonio")
	must(t, p.GetByLabel("PPP da Metalúrgica Aurora").Check())
	tem(t, p, "main", "Recebido em 16/12")
	// Quem usa teclado continua no mesmo lugar, e a tela nova começa pelo título.
	must(t, ver.Locator(p.Locator("#documentos-2")).ToBeFocused())
	clica(t, p, ".voltar")
	must(t, ver.Locator(p.Locator("h1")).ToBeFocused())
}
