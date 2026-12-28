//go:build e2e

package e2e

import (
	"strconv"
	"testing"

	pw "github.com/mxschmitt/playwright-go"
)

// erra salva, espera o motivo e confere que o foco foi para o campo errado.
func erra(t *testing.T, p pw.Page, botao, campo, motivo string) {
	t.Helper()
	clica(t, p, botao)
	tem(t, p, "#erro", motivo)
	must(t, ver.Locator(p.Locator(campo)).ToHaveAttribute("aria-invalid", "true"))
	must(t, ver.Locator(p.Locator(campo)).ToBeFocused())
}

func TestDemoCadastroDeCaso(t *testing.T) {
	for _, width := range []int{390, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/#casos", width)
			clica(t, p, "a[href='#caso-novo']:visible")
			erra(t, p, "#k-salvar", "#k-nome", "Escreva o nome do cliente.")
			escreve(t, p, "#k-nome", "  Bruno <b>Lopes</b> ")
			must(t, ver.Locator(p.Locator("#k-acao")).ToHaveAttribute("aria-invalid", "true"))
			erra(t, p, "#k-salvar", "#k-acao", "do que se trata")
			escreve(t, p, "#k-acao", "Inventário")
			escreve(t, p, "#k-processo", "1009999-00.2026")
			erra(t, p, "#k-salvar", "#k-processo", "tem 20 algarismos, e aqui há 13")
			escreve(t, p, "#k-processo", "50012340020260000000")
			erra(t, p, "#k-salvar", "#k-processo", "já está no caso de Antônio Ferraz")
			escreve(t, p, "#k-processo", "10099990020260000000")
			must(t, ver.Locator(p.Locator("#erro")).ToHaveText(""))
			shot(t, p, "demo-caso-novo-cheio-"+strconv.Itoa(width))
			clica(t, p, "#k-salvar")
			tem(t, p, "h1", "Bruno <b>Lopes</b>")
			must(t, ver.Locator(p.Locator("#tela > header p")).ToHaveText("Inventário"))
			tem(t, p, "main", "Ainda sem aviso.")
			tem(t, p, "main", "1009999-00.2026.0.00.0000")
			tem(t, p, "main", "Sem resumo ainda.")
			semTexto(t, p, "main", "Outra parte")
			shot(t, p, "demo-caso-vazio-"+strconv.Itoa(width))

			clica(t, p, "a[href^='#avisar/']")
			valor(t, p, "#mensagem", "Oi, Bruno! Seu caso já está aberto aqui no escritório. Quando houver novidade, eu aviso.")
			clica(t, p, "#avisado")
			tem(t, p, "main", "Último aviso hoje.")

			clica(t, p, "a[href^='#caso-editar/']:visible")
			valor(t, p, "#k-trato", "Bruno")
			escreve(t, p, "#k-nome", "Bruno Lopes")
			escreve(t, p, "#k-contra", "a Construtora Vale")
			clica(t, p, "#k-salvar")
			tem(t, p, "h1", "Bruno Lopes")
			tem(t, p, "header", "Inventário contra a Construtora Vale")
			tem(t, p, "main", "Outra parteConstrutora Vale")
			_, err := p.Reload()
			must(t, err)
			tem(t, p, "h1", "Bruno Lopes")
			vai(t, p, "casos")
			tem(t, p, "header", "6 abertos")
			escreve(t, p, "#busca", "vale")
			tem(t, p, "main .linha", "Bruno Lopes")
			// Quem acabou de entrar não aparece como cliente sem notícia.
			vai(t, p, "hoje")
			semTexto(t, p, "main", "Bruno")
		})
	}
}

// A publicação sem caso vira caso, e a pessoa segue direto para o prazo.
func TestDemoCasoDaPublicacao(t *testing.T) {
	p := open(t, "demo/#publicacoes", 390)
	must(t, p.GetByText("Criar um caso").Click())
	valor(t, p, "#k-orgao", "Justiça Estadual")
	escreve(t, p, "#k-nome", "Marta Pires")
	escreve(t, p, "#k-acao", "Indenização")
	clica(t, p, "#k-salvar")
	tem(t, p, "h1", "Conferir publicação")
	tem(t, p, "header", "Marta Pires, indenização")
	clica(t, p, "#salvar")
	tem(t, p, "h1", "Marta Pires")
	tem(t, p, ".itens", "Responder ao laudo")
	// Desfazer o prazo não desfaz o caso.
	must(t, p.GetByText("Desfazer").Click())
	tem(t, p, "main", "1 publicação para conferir")

	// O número achado no texto colado já vem no cadastro.
	vai(t, p, "colar")
	escreve(t, p, "#p-texto", "Processo 7000001-00.2026.0.00.0000. Diga o autor em 5 dias.")
	escreve(t, p, "#p-diario", "2026-12-15")
	clica(t, p, "#p-guardar")
	must(t, p.GetByText("Criar um caso").Click())
	valor(t, p, "#k-processo", "7000001-00.2026.0.00.0000")
}

func TestDemoCadastroDeTarefaEAudiencia(t *testing.T) {
	p := open(t, "demo/#prazos", 390)
	clica(t, p, "a[href='#item-novo']:visible")
	erra(t, p, "#i-salvar", "#i-caso", "Escolha de que caso")
	escolhe(t, p, "#i-caso", "claudia")
	erra(t, p, "#i-salvar", "#i-titulo", "Escreva o que precisa ser feito.")
	escreve(t, p, "#i-titulo", "Pedir a matrícula do imóvel")
	erra(t, p, "#i-salvar", "#i-data", "Escreva a data.")
	escreve(t, p, "#i-data", "0026-12-18")
	erra(t, p, "#i-salvar", "#i-data", "Confira o ano")
	escreve(t, p, "#i-data", "2026-12-14")
	tem(t, p, "#i-avisos", "Esta data já passou, há 2 dias.")
	escreve(t, p, "#i-data", "2026-12-18")
	must(t, ver.Locator(p.Locator("#i-avisos")).ToBeHidden())
	clica(t, p, "#i-salvar")
	tem(t, p, "h1", "Prazos")
	tem(t, p, ".salvo", "Salvo: Pedir a matrícula do imóvel, 18/12/2026.")
	tem(t, p, "section:has-text('Esta semana')", "Pedir a matrícula do imóvel")

	// Audiência na mesma hora de outra, num dia de recesso e depois num sábado.
	vai(t, p, "caso/claudia")
	clica(t, p, "a[href='#item-novo/claudia']")
	valor(t, p, "#i-caso", "claudia")
	escolhe(t, p, "#i-tipo", "audiencia")
	escreve(t, p, "#i-titulo", "Conciliação")
	escreve(t, p, "#i-data", "2027-01-27")
	erra(t, p, "#i-salvar", "#i-hora", "Escreva a hora")
	escreve(t, p, "#i-hora", "14:30")
	tem(t, p, "#i-avisos", "Já há outra audiência nesse dia e nessa hora: Audiência de instrução, Joana Meireles.")
	shot(t, p, "demo-audiencia-390")
	escreve(t, p, "#i-data", "2027-01-12")
	tem(t, p, "#i-avisos", "cai no recesso")
	escreve(t, p, "#i-data", "2027-01-30")
	tem(t, p, "#i-avisos", "O dia 30/01 é sábado.")
	escreve(t, p, "#i-data", "2027-01-27")
	escreve(t, p, "#i-hora", "09:00")
	escreve(t, p, "#i-onde", "Sala 3")
	clica(t, p, "#i-salvar")
	tem(t, p, "h1", "Cláudia Reis")
	tem(t, p, ".itens", "Conciliação, 09:00")
	tem(t, p, ".itens", "Audiência, em 42 dias, Sala 3")

	// Editar guarda no mesmo lugar; apagar pode ser desfeito.
	must(t, p.GetByText("Conciliação, 09:00").Last().Click())
	valor(t, p, "#i-hora", "09:00")
	escolhe(t, p, "#i-caso", "padaria")
	clica(t, p, "#i-salvar")
	tem(t, p, "h1", "Padaria Sol Nascente")
	quantos(t, p, ".itens li", 2)
	must(t, p.GetByLabel("Editar: Conciliação").Click())
	clica(t, p, "#i-apagar")
	tem(t, p, ".salvo", "Apagado: Conciliação, 09:00.")
	quantos(t, p, ".itens li", 1)
	must(t, p.GetByText("Desfazer").Click())
	quantos(t, p, ".itens li", 2)
}

func TestDemoCadastroDePrazo(t *testing.T) {
	for _, width := range []int{390, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/#item-novo/claudia", width)
			escolhe(t, p, "#i-tipo", "prazo")
			escreve(t, p, "#i-titulo", "Juntar documentos")
			erra(t, p, "#i-salvar", "#i-diario", "Escreva a data em que saiu no Diário.")
			must(t, ver.Locator(p.Locator("#fim")).ToBeHidden())
			escreve(t, p, "#i-diario", "2026-12-17")
			erra(t, p, "#i-salvar", "#i-diario", "depois de hoje")
			escreve(t, p, "#i-diario", "2026-12-15")
			for _, n := range []string{"", "0", "181", "dez"} {
				escreve(t, p, "#i-dias", n)
				erra(t, p, "#i-salvar", "#i-dias", "de 1 a 180")
			}
			// É o mesmo motor da conferência, com os feriados do foro daquele caso.
			escreve(t, p, "#i-dias", "15")
			tem(t, p, "#fim", "Segunda, 08/02/2027")
			tem(t, p, "#i-avisos", "Carnaval (08/02)")
			escreve(t, p, "#c-feriado", "2027-02-08")
			must(t, p.GetByText("Acrescentar").Click())
			tem(t, p, "#fim", "Terça, 09/02/2027")
			shot(t, p, "demo-prazo-novo-"+strconv.Itoa(width))
			clica(t, p, "#i-salvar")
			tem(t, p, ".salvo", "Salvo: Juntar documentos, 09/02/2027.")
			vai(t, p, "hoje")
			tem(t, p, "main", "2 prazos seus passam pelo recesso")

			// Reabrir traz a conta, e escrever outra data avisa que ela é diferente.
			vai(t, p, "caso/claudia")
			must(t, p.GetByLabel("Editar: Juntar documentos").Click())
			valor(t, p, "#i-dias", "15")
			tem(t, p, "#fim", "Terça, 09/02/2027")
			escolhe(t, p, "#i-modo", "sei")
			valor(t, p, "#i-data", "2027-02-09")
			escreve(t, p, "#i-data", "2027-02-13")
			tem(t, p, "#i-avisos", "O dia 13/02 é sábado.")
			tem(t, p, "#i-avisos", "A conta do app, com o Diário de 15/12/2026, deu 09/02/2027.")
			clica(t, p, "#i-salvar")
			tem(t, p, ".itens", "data escrita por você")
			vai(t, p, "hoje")
			tem(t, p, "main", "1 prazo seu passa pelo recesso")
		})
	}
}

// A data nova chega a todos os lugares onde a antiga estava escrita.
func TestDemoMudarPrazoConferido(t *testing.T) {
	p := open(t, "demo/#conferir/ppp", 390)
	clica(t, p, "#salvar")
	must(t, p.GetByLabel("Editar: Juntar o PPP").Click())
	valor(t, p, "#i-dias", "10")
	escreve(t, p, "#i-dias", "5")
	tem(t, p, "#fim", "Segunda, 25/01/2027")
	clica(t, p, "#i-salvar")
	tem(t, p, "main", "Prazo até 25/01.")
	semTexto(t, p, "main", "01/02")
	vai(t, p, "avisar/antonio")
	tem(t, p, "main", "Prazo de 25/01")
	texto, err := p.Locator("#mensagem").InputValue()
	must(t, err)
	if want := "O prazo vai até 25 de janeiro."; len(texto) < len(want) || texto[len(texto)-len(want):] != want {
		t.Errorf("mensagem: %s", texto)
	}
	vai(t, p, "publicacoes")
	tem(t, p, "main", "O juiz pediu o PPP. Prazo até 25/01.")
}
