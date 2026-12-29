//go:build e2e

package e2e

import (
	"strconv"
	"testing"

	pw "github.com/mxschmitt/playwright-go"
)

func exemplo(t *testing.T, p pw.Page, nome string) {
	t.Helper()
	must(t, p.GetByText(nome, pw.PageGetByTextOptions{Exact: pw.Bool(true)}).Click())
}

// Do que o cliente contou ao caso criado, com só o que ficou marcado.
func TestDemoAtendimento(t *testing.T) {
	for _, width := range []int{390, 1440} {
		t.Run(strconv.Itoa(width), func(t *testing.T) {
			t.Parallel()
			p := open(t, "demo/#casos", width)
			clica(t, p, "a[href='#atendimento']:visible")
			clica(t, p, "#a-seguir")
			tem(t, p, "#a-erro", "Escreva o que o cliente contou.")
			must(t, ver.Locator(p.Locator("#a-texto")).ToBeFocused())
			must(t, ver.Locator(p.Locator("#a-autorizou")).Not().ToBeChecked())
			tem(t, p, "#a-seguir", "Preencher à mão")
			exemplo(t, p, "Plano de saúde")
			must(t, ver.Locator(p.Locator("#a-erro")).ToHaveText(""))
			must(t, ver.Locator(p.Locator("#a-autorizou")).ToBeChecked())
			tem(t, p, "#a-seguir", "Montar o caso")
			shot(t, p, "demo-atendimento-cheio-"+strconv.Itoa(width))
			clica(t, p, "#a-seguir")

			tem(t, p, "h1", "Conferir o caso")
			valor(t, p, "#k-nome", "Luciana Prado")
			valor(t, p, "#k-contra", "o plano Jacarandá Saúde")
			tem(t, p, "main", "Resposta pronta, escrita para este exemplo.")
			tem(t, p, "#a-avisos", "prescrição ou decadência")
			quantos(t, p, "main > .alerta", 0)
			tem(t, p, "#a-lista-tarefa", "Ler a negativa do planoPara 17/12")
			// Quem iria para a IA é um código.
			clica(t, p, "summary")
			tem(t, p, "details", "Atendi hoje a [cliente], 34 anos")
			for _, nome := range []string{"Luciana", "Jacarandá"} {
				semTexto(t, p, "details", nome)
			}
			shot(t, p, "demo-atendimento-sugestao-"+strconv.Itoa(width))

			// Nada existe antes do toque, e o que foi conferido fica guardado.
			must(t, p.GetByLabel("Cobrar o contrato da Luciana").Uncheck())
			must(t, p.GetByLabel("Ela já reclamou no plano?").Uncheck())
			escreve(t, p, "#a-tarefa", "Ligar para o médico")
			must(t, p.Locator("#a-tarefa").Press("Enter"))
			tem(t, p, "#a-lista-tarefa", "Ligar para o médicoPara 17/12")
			escreve(t, p, "#k-situacao", "Esperando o contrato.")
			vai(t, p, "casos")
			tem(t, p, "header", "5 abertos")
			semTexto(t, p, "main", "Luciana")
			vai(t, p, "atendimento-conferir")
			_, err := p.Reload()
			must(t, err)
			valor(t, p, "#k-situacao", "Esperando o contrato.")
			must(t, ver.Locator(p.GetByLabel("Cobrar o contrato da Luciana")).Not().ToBeChecked())
			// O que ficou escrito no campo de acrescentar também entra.
			escreve(t, p, "#a-documento", "Carteirinha do plano")
			clica(t, p, "#a-criar")

			tem(t, p, "h1", "Luciana Prado")
			tem(t, p, ".salvo", "Caso de Luciana Prado criado, com 3 tarefas.")
			tem(t, p, "header", "Cirurgia negada contra o plano Jacarandá Saúde")
			quantos(t, p, ".itens li", 3)
			tem(t, p, ".itens", "Ligar para o médico")
			semTexto(t, p, ".itens", "Cobrar o contrato")
			tem(t, p, "main", "Carteirinha do plano")
			tem(t, p, "main", "16/12, primeiro atendimento")
			tem(t, p, "main", "Uso de IAAutorizado por escrito")
			semTexto(t, p, "main", "Ela já reclamou")
			must(t, p.GetByLabel("O plano é individual").Check())
			tem(t, p, "main", "Respondida em 16/12")
			clica(t, p, "summary")
			tem(t, p, "details", "Está com medo de perder a data.")
			shot(t, p, "demo-atendimento-caso-"+strconv.Itoa(width))
			// Editar o caso não perde o que veio do atendimento.
			clica(t, p, "a[href^='#caso-editar/']:visible")
			clica(t, p, "#k-salvar")
			tem(t, p, "main", "O que você contou no atendimento")
			vai(t, p, "prazos")
			tem(t, p, "section:has-text('Esta semana')", "Ler a negativa do plano")
			// O próximo atendimento começa em branco.
			vai(t, p, "atendimento")
			valor(t, p, "#a-texto", "")
		})
	}
}

// Sem a autorização do cliente a IA não lê nada, e o caso ainda pode ser criado.
func TestDemoAtendimentoSemIA(t *testing.T) {
	p := open(t, "demo/#atendimento", 390)
	exemplo(t, p, "Demissão sem pagamento")
	clica(t, p, "#a-seguir")
	valor(t, p, "#k-nome", "Carlos Nunes")
	clica(t, p, ".voltar")
	must(t, p.Locator("#a-autorizou").Uncheck())
	tem(t, p, "#a-efeito", "a IA não lê o texto")
	clica(t, p, "#a-seguir")
	tem(t, p, ".alerta", "o cliente não autorizou")
	tem(t, p, "blockquote", "motorista da Transportadora Três Ipês")
	quantos(t, p, "mark, details", 0)
	valor(t, p, "#k-nome", "")
	tem(t, p, "#a-lista-tarefa", "Nenhuma tarefa ainda.")
	shot(t, p, "demo-atendimento-a-mao-390")
	erra(t, p, "#a-criar", "#k-nome", "Escreva o nome do cliente.")
	escreve(t, p, "#k-nome", "renato dias")
	tem(t, p, "#a-avisos", "renato dias já tem um caso aqui: Nome negativado.")
	escreve(t, p, "#k-nome", "Carlos <i>Nunes</i>")
	semTexto(t, p, "#a-avisos", "já tem")
	erra(t, p, "#a-criar", "#k-acao", "do que se trata")
	escreve(t, p, "#k-acao", "Demissão")
	escreve(t, p, "#a-pergunta", "Tem testemunha?")
	must(t, p.GetByLabel("Acrescentar: outra pergunta").Click())
	escreve(t, p, "#a-pergunta", "tem testemunha")
	clica(t, p, "#a-criar")
	tem(t, p, "h1", "Carlos <i>Nunes</i>")
	tem(t, p, ".salvo", "Caso de Carlos <i>Nunes</i> criado.")
	tem(t, p, "main", "Nada marcado neste caso.")
	semTexto(t, p, "main", "Uso de IA")
	quantos(t, p, "input[id^='perguntas-']", 1)

	// Desfazer tira o caso e devolve o que estava escrito.
	must(t, p.GetByText("Desfazer").Click())
	tem(t, p, "header", "5 abertos")
	vai(t, p, "atendimento-conferir")
	valor(t, p, "#k-acao", "Demissão")
}

// Texto que não é de exemplo não ganha resposta inventada, e mudar o texto refaz a sugestão.
func TestDemoAtendimentoTextoProprio(t *testing.T) {
	p := open(t, "demo/#atendimento", 390)
	exemplo(t, p, "Plano de saúde")
	clica(t, p, "#a-seguir")
	valor(t, p, "#k-nome", "Luciana Prado")
	clica(t, p, ".voltar")
	texto, err := p.Locator("#a-texto").InputValue()
	must(t, err)
	escreve(t, p, "#a-texto", texto+" O plano voltou atrás. <b>Fim</b>")
	clica(t, p, "#a-seguir")
	tem(t, p, ".alerta", "só os dois exemplos têm resposta pronta")
	valor(t, p, "#k-nome", "")
	tem(t, p, "blockquote", "O plano voltou atrás. <b>Fim</b>")
}

// As respostas prontas: cada código cobre um nome do texto, e nenhum nome escapa.
func TestRespostasDoAtendimento(t *testing.T) {
	p := open(t, "demo/", 390)
	got := roda(t, p, `async () => {
		const { atendimentos } = await import('./respostas.js'), erros = [];
		for (const a of atendimentos) {
			let t = a.texto.join('');
			for (const [nome, codigo] of a.codigos) { if (!t.includes(nome)) erros.push(a.nome + ': sem ' + nome); t = t.replaceAll(nome, codigo); }
			for (const [nome] of a.codigos) for (const parte of nome.split(' ')) if (new RegExp('(?<!\\p{L})' + parte + '(?!\\p{L})', 'u').test(t)) erros.push(a.nome + ': sobrou ' + parte);
			if (a.texto.length % 2 === 0) erros.push(a.nome + ': marcas trocadas');
		}
		return erros.join('\n');
	}`, nil)
	if got != "" {
		t.Error(got)
	}
}
