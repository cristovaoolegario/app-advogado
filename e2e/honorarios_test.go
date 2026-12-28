//go:build e2e

package e2e

import (
	"strconv"
	"strings"
	"testing"

	pw "github.com/mxschmitt/playwright-go"
)

func escolhe(t *testing.T, p pw.Page, seletor, valor string) {
	t.Helper()
	_, err := p.Locator(seletor).SelectOption(pw.SelectOptionValues{Values: &[]string{valor}})
	must(t, err)
}

func valor(t *testing.T, p pw.Page, seletor, want string) {
	t.Helper()
	must(t, ver.Locator(p.Locator(seletor)).ToHaveValue(want))
}

// roda chama uma função dos módulos da demonstração e devolve o texto dela.
func roda(t *testing.T, p pw.Page, js string, arg any) string {
	t.Helper()
	got, err := p.Evaluate(js, arg)
	must(t, err)
	return got.(string)
}

// O que entra de dinheiro: os totais, receber, desfazer e cobrar.
func TestDemoHonorarios(t *testing.T) {
	for _, width := range []int{390, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/", width)
			tem(t, p, "section:has-text('Honorários atrasados')", "Renato Dias, parcela 2 de 4, há 12 dias")
			if width < 900 {
				clica(t, p, "#menu a[href='#mais']")
				tem(t, p, "main", "1 atrasado")
				clica(t, p, "main a[href='#honorarios']")
				must(t, ver.Locator(p.Locator("#menu a[href='#mais']")).ToHaveAttribute("aria-current", "page"))
			} else {
				clica(t, p, "#menu a[href='#honorarios']")
			}
			tem(t, p, ".totais", "atrasadoR$ 800a vencerR$ 1.400recebidoR$ 2.300")
			tem(t, p, "section:has-text('No fim do processo')", "30% do que receber")
			tem(t, p, "section:has-text('Nos próximos meses')", "parcela 3 de 4, vence em 04/01")

			clica(t, p, "#recebi-claudia-3")
			tem(t, p, ".salvo", "Recebido hoje: R$ 1.400,00 de Cláudia Reis.")
			tem(t, p, ".totais", "atrasadoR$ 800a vencerR$ 0recebidoR$ 3.700")
			must(t, ver.Locator(p.Locator("#recebi-claudia-3")).ToBeFocused())
			must(t, p.GetByText("Desfazer").Click())
			tem(t, p, ".totais", "a vencerR$ 1.400recebidoR$ 2.300")
			// Desmarcar um recebido devolve para a lista, no mês em que vencia.
			clica(t, p, "#recebi-joana-entrada")
			tem(t, p, ".totais", "atrasadoR$ 2.200a vencerR$ 1.400recebidoR$ 900")

			clica(t, p, "a[href='#cobrar/renato-2']")
			valor(t, p, "#mensagem", "Oi, Renato! A parcela 2 de 4 dos honorários, de R$ 800,00, venceu em 4 de dezembro. Pode me dizer quando fica bom para pagar? Se já pagou, me mande o comprovante, por favor.")
			escreve(t, p, "#mensagem", "Oi, Renato! Tudo bem?")
			_, err := p.Reload()
			must(t, err)
			valor(t, p, "#mensagem", "Oi, Renato! Tudo bem?")
			must(t, p.GetByText("Abrir no WhatsApp").Click())
			tem(t, p, "main", "nada é enviado")
			clica(t, p, "#avisado")
			tem(t, p, ".salvo", "Renato Dias: cobrança enviada hoje.")
			tem(t, p, "main", "parcela 2 de 4, venceu em 04/12, cobrada hoje")

			// Cobrar não é notícia do processo, e receber tira a cobrança de Hoje.
			vai(t, p, "caso/renato")
			tem(t, p, "main", "Último aviso há 13 dias")
			clica(t, p, "#recebi-renato-2")
			vai(t, p, "hoje")
			semTexto(t, p, "main", "Renato Dias, parcela")
			vai(t, p, "cobrar/renato-2")
			tem(t, p, "h1", "Honorários")
		})
	}
}

func TestDemoNovoHonorario(t *testing.T) {
	p := open(t, "demo/#honorarios", 390)
	must(t, p.GetByText("Novo honorário").Click())
	erro := func(campo, texto string) {
		t.Helper()
		clica(t, p, "#h-salvar")
		tem(t, p, "#h-erro", texto)
		must(t, ver.Locator(p.Locator(campo)).ToHaveAttribute("aria-invalid", "true"))
		must(t, ver.Locator(p.Locator(campo)).ToBeFocused())
	}
	erro("#h-caso", "Escolha de que caso")
	escolhe(t, p, "#h-caso", "claudia")
	for _, v := range []string{"", "0", "abc", "1400.50", "-5", "1,234", "99999999999"} {
		escreve(t, p, "#h-valor", v)
		erro("#h-valor", "Escreva o valor em reais")
	}
	escreve(t, p, "#h-valor", "1.250,50")
	erro("#h-vence", "Escreva a data")
	escreve(t, p, "#h-vence", "0027-01-31")
	erro("#h-vence", "Confira o ano")
	escolhe(t, p, "#h-tipo", "parcela")
	escreve(t, p, "#h-parcelas", "1")
	erro("#h-parcelas", "de 2 a 60")
	escreve(t, p, "#h-parcelas", "3")
	escreve(t, p, "#h-vence", "2027-01-31")
	tem(t, p, "#h-resumo", "3 parcelas de R$ 1.250,50, de 31/01/2027 a 31/03/2027. Total: R$ 3.751,50.")
	shot(t, p, "demo-parcelas-390")
	clica(t, p, "#h-salvar")
	tem(t, p, "h1", "Honorários")
	tem(t, p, ".salvo", "Honorário salvo no caso de Cláudia Reis.")
	// Mês sem dia 31 vence no último dia.
	tem(t, p, "main", "Cláudia Reis, parcela 2 de 3, vence em 28/02")
	must(t, p.GetByText("Desfazer").Click())
	semTexto(t, p, "main", "28/02")

	// A partir do caso, ele já vem escolhido e a pessoa volta para lá.
	vai(t, p, "caso/padaria")
	clica(t, p, "a[href='#honorario-novo/padaria']")
	valor(t, p, "#h-caso", "padaria")
	escolhe(t, p, "#h-tipo", "exito")
	for _, v := range []string{"0", "101", "trinta"} {
		escreve(t, p, "#h-percentual", v)
		erro("#h-percentual", "Escreva a porcentagem")
	}
	escreve(t, p, "#h-percentual", "12,5")
	clica(t, p, "#h-salvar")
	tem(t, p, "h1", "Padaria Sol Nascente")
	tem(t, p, "main", "12,5% do que receber")
	clica(t, p, "a[href='#honorario-novo/padaria']")
	escolhe(t, p, "#h-tipo", "sucumbencia")
	clica(t, p, "#h-salvar")
	tem(t, p, "main", "O que o juiz fixar")
}

func TestDemoConexoes(t *testing.T) {
	p := open(t, "demo/#publicacoes", 390)
	// A busca que falhou aparece onde a pessoa procura as publicações.
	tem(t, p, "main", "O Eproc não respondeu às 6:15.")
	must(t, p.GetByText("Ver conexões").Click())
	tem(t, p, "#diario", "Última busca hoje, às 6:12. Trouxe 2 publicações.")
	tem(t, p, "#eproc", "Sem resposta")
	clica(t, p, "#buscar")
	tem(t, p, "#diario", "Última busca hoje, às 8:30. Nada novo")
	must(t, ver.Locator(p.Locator("#buscar")).ToBeFocused())
	clica(t, p, "#tentar")
	tem(t, p, "#eproc", "Não respondeu hoje, às 8:30. Última busca que deu certo: ontem, às 6:15.")
	clica(t, p, "#abrir")
	tem(t, p, "#eproc", "A demonstração não sai daqui.")
	vai(t, p, "publicacoes")
	tem(t, p, "header", "Última busca hoje, às 8:30")
	tem(t, p, "main", "O Eproc não respondeu às 8:30.")
	vai(t, p, "conexoes")
	clica(t, p, "#outro a")
	tem(t, p, "h1", "Colar uma publicação")
}

// Da publicação colada ao prazo salvo, passando pela conferência.
func TestDemoColarPublicacao(t *testing.T) {
	for _, width := range []int{390, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/", width)
			clica(t, p, "a[href='#colar']:visible")
			clica(t, p, "#p-guardar")
			tem(t, p, "#p-erro", "Cole o texto da publicação.")
			must(t, ver.Locator(p.Locator("#p-texto")).ToBeFocused())
			clica(t, p, "#exemplo")
			must(t, ver.Locator(p.Locator("#p-erro")).ToHaveText(""))
			tem(t, p, "#achado", "ProcessoCláudia ReisDiário15/12/2026Prazo15 dias")
			valor(t, p, "#p-diario", "2026-12-15")
			valor(t, p, "#p-caso", "claudia")
			// Trocar o que o texto diz é permitido, mas o app avisa.
			escolhe(t, p, "#p-caso", "renato")
			tem(t, p, "#p-avisos", "é do caso de Cláudia Reis, e você escolheu Renato Dias")
			escreve(t, p, "#p-diario", "2026-12-14")
			tem(t, p, "#p-avisos", "saiu no Diário em 15/12/2026, e o campo tem outra data")
			_, err := p.Reload()
			must(t, err)
			valor(t, p, "#p-diario", "2026-12-14")
			clica(t, p, "#exemplo")
			valor(t, p, "#p-diario", "2026-12-15")
			valor(t, p, "#p-caso", "claudia")
			must(t, ver.Locator(p.Locator("#p-avisos")).ToBeHidden())
			shot(t, p, "demo-colar-cheio-"+strconv.Itoa(width))
			clica(t, p, "#p-guardar")

			tem(t, p, "h1", "Conferir publicação")
			tem(t, p, ".salvo", "Agora confira o prazo.")
			tem(t, p, "mark", "prazo comum de 15 (quinze) dias")
			tem(t, p, "#fim", "Segunda, 08/02/2027")
			// Nada entra antes de a pessoa dizer o que é e tocar em salvar.
			clica(t, p, "#salvar")
			tem(t, p, "#c-erro-nome", "Escreva o que você precisa fazer")
			must(t, ver.Locator(p.Locator("#c-nome")).ToBeFocused())
			escreve(t, p, "#c-nome", "Juntar a avaliação do imóvel")
			shot(t, p, "demo-conferir-colada-"+strconv.Itoa(width))
			clica(t, p, "#salvar")
			tem(t, p, "h1", "Cláudia Reis")
			tem(t, p, ".salvo", "Prazo salvo: Juntar a avaliação do imóvel, até 08/02/2027.")
			tem(t, p, ".itens", "Juntar a avaliação do imóvel")
			tem(t, p, "main", "Juntar a avaliação do imóvel. Prazo até 08/02.")
			vai(t, p, "avisar/claudia")
			valor(t, p, "#mensagem", "Oi, Cláudia! Saiu uma publicação no seu processo, e tenho até 8 de fevereiro para responder. Se eu precisar de algo seu, chamo por aqui.")
			// Colar de novo: o app diz que já tem.
			vai(t, p, "colar")
			valor(t, p, "#p-texto", "")
			clica(t, p, "#exemplo")
			tem(t, p, "#p-avisos", "parece já estar no app, no caso de Cláudia Reis")
		})
	}
}

// Na dúvida, o app não escolhe o prazo: a pessoa escreve.
func TestDemoColarNaDuvida(t *testing.T) {
	p := open(t, "demo/#colar", 390)
	escreve(t, p, "#p-texto", "Processo 9999999-00.2026.0.00.0000. Digam as partes em 5 (cinco) dias. Após, ao perito, por 15 (quinze) dias corridos.")
	tem(t, p, "#achado", "não está em nenhum caso")
	tem(t, p, "#achado", "Não achei a data")
	tem(t, p, "#achado", "Fala em 5 e 15 dias")
	clica(t, p, "#p-guardar")
	tem(t, p, "#p-erro", "Escreva a data")
	escreve(t, p, "#p-diario", "2026-12-17")
	tem(t, p, "#p-erro", "depois de hoje")
	escreve(t, p, "#p-diario", "2026-12-14")
	clica(t, p, "#p-guardar")
	tem(t, p, ".salvo", "Falta dizer de que caso é.")
	quantos(t, p, "main section:has(blockquote)", 3)
	escolhe(t, p, "#caso-colada-5", "padaria")
	must(t, p.Locator("#pub-colada-5").GetByText("Ligar ao caso").Click())
	clica(t, p, "#pub-colada-5 a")
	tem(t, p, "#c-erro", "mais de um prazo")
	must(t, ver.Locator(p.Locator("#salvar")).ToBeDisabled())
	must(t, ver.Locator(p.Locator("#fim")).ToBeHidden())
	quantos(t, p, "mark", 2)
	escreve(t, p, "#c-dias", "5")
	tem(t, p, ".destaque", "dias corridos, e esta conta é só em dias úteis")
	tem(t, p, ".destaque", "mais de um prazo: 5 e 15 dias")
	shot(t, p, "demo-conferir-duvida-390")
	// Também pode não ter prazo nenhum.
	clica(t, p, "#sem-prazo")
	tem(t, p, ".salvo", "sem prazo")
	tem(t, p, "main", "14/12, saiu uma publicação")
	semTexto(t, p, ".itens", "petição")
	must(t, p.GetByText("Desfazer").Click())
	tem(t, p, "main", "1 publicação para conferir")
	// Desfazer a colagem devolve o texto para o campo.
	vai(t, p, "colar")
	escreve(t, p, "#p-texto", "<b>Prazo</b> de 10 dias.")
	escreve(t, p, "#p-diario", "2026-12-15")
	escolhe(t, p, "#p-caso", "renato")
	clica(t, p, "#p-guardar")
	tem(t, p, "blockquote", "<b>Prazo</b> de 10 dias.")
	must(t, p.GetByText("Desfazer").Click())
	tem(t, p, "h1", "Publicações")
	vai(t, p, "colar")
	valor(t, p, "#p-texto", "<b>Prazo</b> de 10 dias.")
}

// O que o app tira do texto, sem IA. O segundo campo é "" quando ele não escolhe.
func TestLeituraDoTexto(t *testing.T) {
	p := open(t, "", 390)
	for _, c := range []struct{ texto, dias, marcado string }{
		{"Manifestem-se no prazo de 15 (quinze) dias.", "15", "prazo de 15 (quinze) dias"},
		{"Prazo: 05 dias.", "5", "Prazo: 05 dias"},
		{"no prazo legal de quinze dias úteis", "15", "prazo legal de quinze dias"},
		{"no prazo de dez (10) dias", "10", "prazo de dez (10) dias"},
		{"prazo de quarenta e cinco\n dias", "45", "prazo de quarenta e cinco\n dias"},
		{"Diga o autor em 5 dias. Diga o réu em 5 dias.", "5", "5 dias|5 dias"},
		{"em três dias", "3", "três dias"},
		{"prazo de 1 (um) dia", "1", "prazo de 1 (um) dia"},
		{"em 10 dias e depois em 15 dias", "", "10 dias|15 dias"},
		{"Trabalhou 90 dias na empresa.", "", "90 dias"},
		{"Trabalhou 90 dias. Prazo de 10 dias.", "", "90 dias|Prazo de 10 dias"},
		{"condenado a 10 (dez) dias-multa", "", ""},
		{"no prazo de 365 dias", "", "prazo de 365 dias"},
		{"no prazo de 0 dias", "", "prazo de 0 dias"},
		{"no prazo de 1.500 dias", "", ""},
		{"no prazo legal", "", ""},
		{"", "", ""},
	} {
		got := roda(t, p, `async (t) => { const l = (await import('./demo/leitura.js')).leTexto(t);
			if (l.partes.join('') !== t) return 'perdeu texto';
			return (l.dias ?? '') + '#' + l.partes.filter((_, i) => i % 2).join('|') }`, c.texto)
		if want := c.dias + "#" + c.marcado; got != want {
			t.Errorf("%q: %q em vez de %q", c.texto, got, want)
		}
	}
	for texto, want := range map[string]string{
		"Disponibilizado no Diário em 15/12/2026. Publicado em 16/12/2026.": "2026-12-15",
		"Data de disponibilização: 5/1/2026":                                "2026-01-05",
		"Publicado em 16/12/2026":                                           "",
		"Disponibilização: ver. Data da publicação: 16/12/2026":             "",
		"Disponibilizado em 31/02/2026":                                     "",
		"Disponibilizado em 15/13/2026":                                     "",
	} {
		if got := roda(t, p, `async (t) => (await import('./demo/leitura.js')).leTexto(t).diario ?? ''`, texto); got != want {
			t.Errorf("%q: %q em vez de %q", texto, got, want)
		}
	}
	for texto, want := range map[string]string{
		"no prazo de 48 horas": "horas", "em 24 (vinte e quatro) horas": "horas", "audiência às 14 horas": "",
		"5 dias corridos": "corridos", "contado em dobro": "dobro", "10 dias úteis": "uteis",
	} {
		if got := roda(t, p, `async (t) => { const l = (await import('./demo/leitura.js')).leTexto(t); return ['uteis', 'corridos', 'dobro', 'horas'].filter((k) => l[k]).join() }`, texto); got != want {
			t.Errorf("%q: %q em vez de %q", texto, got, want)
		}
	}
	got := roda(t, p, `async (n) => (await import('./demo/leitura.js')).leTexto(n).processos.join()`, "Processo nº 5001234-00.2026.0.00.0000, ou 50012340020260000000.")
	if got != "50012340020260000000" {
		t.Errorf("processos: %s", got)
	}
}

func TestDinheiroEMeses(t *testing.T) {
	p := open(t, "", 390)
	for texto, want := range map[string]string{
		"1.400,00": "140000", "1400": "140000", "R$ 1.400,5": "140050", "0,01": "1", "10.000.000": "1000000000",
		"10.000.000,01": "null", "1.40": "null", "1,234": "null", "0": "null", "": "null", "12a": "null",
	} {
		if got := roda(t, p, `async (t) => String((await import('./demo/dinheiro.js')).leDinheiro(t))`, texto); got != want {
			t.Errorf("%q: %s em vez de %s", texto, got, want)
		}
	}
	got := roda(t, p, `async () => { const { somaMeses } = await import('./demo/datas.js'); return [0, 1, 2, 11, 12, 13].map((n) => somaMeses('2027-01-31', n)).join(' ') + ' ' + somaMeses('2028-01-30', 1) }`, nil)
	if want := "2027-01-31 2027-02-28 2027-03-31 2027-12-31 2028-01-31 2028-02-29 2028-02-29"; strings.TrimSpace(got) != want {
		t.Errorf("meses: %s", got)
	}
}
