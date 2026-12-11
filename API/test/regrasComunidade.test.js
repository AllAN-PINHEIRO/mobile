import test from 'node:test';
import assert from 'node:assert/strict';
import {
    N_MIN,
    calcularMedia,
    cercasTukey,
    trocaAlimentaMedia,
    motivoValido,
    dataFutura,
    mesmaTroca
} from '../src/services/regrasComunidade.js';

test('N mínimo é 5', () => {
    assert.equal(N_MIN, 5);
});

test('Cenário 3: média com 1 a 5 registros e momento em que passa a ser suficiente', () => {
    const registros = [2100, 2300, 2400, 2500, 2700];
    const esperado = [2100, 2200, 2266.67, 2325, 2400];
    for (let n = 1; n <= 5; n++) {
        const r = calcularMedia(registros.slice(0, n));
        assert.equal(Math.round(r.media * 100) / 100, esperado[n - 1]);
        assert.equal(r.suficiente, n >= 5);
        assert.equal(r.descartadas.length, 0);
    }
});

test('Cenário 4: registro de 400 km fica fora das cercas de Tukey', () => {
    const amostras = [2100, 2300, 2400, 2500, 2700, 400];
    const c = cercasTukey(amostras);
    assert.equal(c.inferior, 2100);
    assert.equal(c.superior, 2500);
    assert.equal(c.cercaInferior, 1500);
    assert.equal(c.cercaSuperior, 3100);

    const r = calcularMedia(amostras);
    assert.deepEqual(r.descartadas, [400]);
    assert.equal(r.media, 2400);
    assert.equal(r.total, 6);
});

test('Sem filtro de Tukey a média do Cenário 4 seria 2.066,67 km', () => {
    const amostras = [2100, 2300, 2400, 2500, 2700, 400];
    const semFiltro = amostras.reduce((a, b) => a + b, 0) / amostras.length;
    assert.equal(Math.round(semFiltro * 100) / 100, 2066.67);
});

test('Abaixo de N mínimo, o filtro de Tukey não é aplicado', () => {
    const r = calcularMedia([2100, 400]);
    assert.equal(r.descartadas.length, 0);
    assert.equal(r.suficiente, false);
});

test('Somente troca por desgaste de peça com histórico conhecido alimenta a média', () => {
    assert.equal(trocaAlimentaMedia({ motivo: 'desgaste', historicoConhecido: true, duracao: 2000 }), true);
    assert.equal(trocaAlimentaMedia({ motivo: 'desgaste', historicoConhecido: null, duracao: 2000 }), true);
    assert.equal(trocaAlimentaMedia({ motivo: 'acidente', historicoConhecido: true, duracao: 2000 }), false);
    assert.equal(trocaAlimentaMedia({ motivo: 'defeito', historicoConhecido: true, duracao: 2000 }), false);
    assert.equal(trocaAlimentaMedia({ motivo: 'melhoria', historicoConhecido: true, duracao: 2000 }), false);
    assert.equal(trocaAlimentaMedia({ motivo: 'desgaste', historicoConhecido: false, duracao: 2000 }), false);
    assert.equal(trocaAlimentaMedia({ motivo: 'desgaste', historicoConhecido: true, duracao: 0 }), false);
});

test('Motivos aceitos', () => {
    for (const m of ['desgaste', 'acidente', 'defeito', 'melhoria']) assert.equal(motivoValido(m), true);
    assert.equal(motivoValido(undefined), false);
    assert.equal(motivoValido('outro'), false);
});

test('Data futura é recusada, hoje e passado são aceitos', () => {
    const agora = new Date('2026-12-11T18:00:00Z');
    assert.equal(dataFutura(new Date('2026-12-30T12:00:00Z'), agora), true);
    assert.equal(dataFutura(new Date('2026-12-12T12:00:00Z'), agora), true);
    assert.equal(dataFutura(new Date('2026-12-11T12:00:00Z'), agora), false);
    assert.equal(dataFutura(new Date('2026-02-10'), agora), false);
    // 23h na Bahia (02h UTC do dia seguinte): o dia digitado hoje ainda é aceito
    assert.equal(dataFutura(new Date('2026-12-11T12:00:00Z'), new Date('2026-12-12T02:00:00Z')), false);
});

test('Troca duplicada: mesma bike, componente, km e dia', () => {
    const a = { bikeId: 'b1', componenteChave: 'corrente', km: 2100, data: new Date('2026-12-11T12:00:00Z') };
    assert.equal(mesmaTroca(a, { ...a }), true);
    assert.equal(mesmaTroca(a, { ...a, km: 2101 }), false);
    assert.equal(mesmaTroca(a, { ...a, componenteChave: 'cassete' }), false);
    assert.equal(mesmaTroca(a, { ...a, data: new Date('2026-12-10T12:00:00Z') }), false);
});
