//go:build e2e

package e2e

import "testing"

// O motor de prazos corre no navegador, como na demonstração.
func TestMotorDePrazos(t *testing.T) {
	p := open(t, "", 390)
	conta := func(t *testing.T, diario string, dias int, foro []string) map[string]any {
		t.Helper()
		got, err := p.Evaluate(`async ([diario, dias, foro]) => {
			const { contaPrazo, duvidosos } = await import('./demo/prazo.js');
			const c = contaPrazo(diario, dias, foro.map((data) => ({ data, nome: 'Feriado do foro' })));
			return { publicacao: c.publicacao, fim: c.fim, folga: c.folga ?? '', recesso: c.passaPeloRecesso,
				contam: c.dias.filter((x) => x.tipo === 'conta').map((x) => x.data.slice(5)).join(' '),
				avisa: duvidosos(c).map((x) => x.data).join(' ') };
		}`, []any{diario, dias, foro})
		must(t, err)
		return got.(map[string]any)
	}
	for _, c := range []struct {
		nome, diario string
		dias         int
		foro         []string
		want         map[string]any
	}{
		{"exemplo da apresentação", "2026-12-15", 10, []string{}, map[string]any{
			"publicacao": "2026-12-16", "fim": "2027-02-01", "folga": "2027-01-28", "recesso": true, "avisa": "",
			"contam": "12-17 12-18 01-21 01-22 01-25 01-26 01-27 01-28 01-29 02-01"}},
		{"exemplo do TJSP, Infoeproc 130", "2026-01-30", 15, []string{"2026-02-16", "2026-02-17"}, map[string]any{
			"publicacao": "2026-02-02", "fim": "2026-02-25", "folga": "2026-02-23", "recesso": false, "avisa": "2026-02-18"}},
		{"o mesmo sem cadastrar o Carnaval: a data vem antes e o app avisa", "2026-01-30", 15, []string{}, map[string]any{
			"fim": "2026-02-23", "avisa": "2026-02-16 2026-02-17 2026-02-18"}},
		{"Diário na sexta, publicação na segunda", "2026-03-06", 1, []string{}, map[string]any{
			"publicacao": "2026-03-09", "fim": "2026-03-10", "folga": ""}},
		{"feriado nacional adia a publicação", "2026-04-20", 1, []string{}, map[string]any{
			"publicacao": "2026-04-22", "fim": "2026-04-23"}},
		{"feriado do foro no último dia", "2026-03-06", 5, []string{"2026-03-16"}, map[string]any{
			"fim": "2026-03-17"}},
		{"acaba na véspera do recesso", "2026-12-16", 1, []string{}, map[string]any{
			"publicacao": "2026-12-17", "fim": "2026-12-18", "recesso": false}},
		{"um dia a mais cai depois do recesso", "2026-12-16", 2, []string{}, map[string]any{
			"fim": "2027-01-21", "recesso": true}},
		{"Diário dentro do recesso", "2027-01-11", 5, []string{}, map[string]any{
			"publicacao": "2027-01-12", "fim": "2027-01-27", "contam": "01-21 01-22 01-25 01-26 01-27"}},
		{"Semana Santa e Tiradentes", "2027-03-22", 5, []string{}, map[string]any{
			"fim": "2027-03-30", "avisa": "2027-03-24 2027-03-25 2027-03-26"}},
		{"Corpus Christi", "2026-06-01", 3, []string{}, map[string]any{"fim": "2026-06-05", "avisa": "2026-06-04"}},
	} {
		t.Run(c.nome, func(t *testing.T) {
			got := conta(t, c.diario, c.dias, c.foro)
			for k, v := range c.want {
				if got[k] != v {
					t.Errorf("%s: %v em vez de %v", k, got[k], v)
				}
			}
		})
	}

	// Em qualquer dia do ano: conta o número certo de dias, só dias úteis, e cada dia aparece uma vez.
	bad, err := p.Evaluate(`async () => {
		const { contaPrazo } = await import('./demo/prazo.js');
		const erros = [], dia = (t) => new Date(t).toISOString().slice(0, 10);
		const fixos = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
		for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2028, 0, 1); t += 864e5) for (const n of [1, 5, 10, 15, 30]) {
			const c = contaPrazo(dia(t), n), contam = c.dias.filter((x) => x.tipo === 'conta').map((x) => x.data);
			const util = (d) => ![0, 6].includes(new Date(d).getUTCDay()) && !fixos.includes(d.slice(5));
			const livre = (d) => util(d) && !(d.slice(5) >= '12-20' || d.slice(5) <= '01-20');
			let esperado = [], x = t + 864e5;
			while (!util(dia(x))) x += 864e5;
			for (x += 864e5; esperado.length < n; x += 864e5) if (livre(dia(x))) esperado.push(dia(x));
			if (contam.join() !== esperado.join() || c.fim !== esperado.at(-1) || c.dias.some((y, i) => y.data !== dia(t + i * 864e5))) erros.push(dia(t) + '+' + n);
		}
		for (const n of [0, -1, 1.5, 181, NaN]) try { contaPrazo('2026-12-15', n); erros.push('aceitou ' + n); } catch (e) { if (!(e instanceof RangeError)) erros.push(String(e)); }
		return erros.slice(0, 10).join(' ');
	}`)
	must(t, err)
	if bad != "" {
		t.Errorf("contas erradas: %v", bad)
	}
}
