/*
  Regras de qualidade dos dados colaborativos (itens 9, 11 e 12 da revisão do TCC).
  Funções puras, sem acesso ao banco, para poderem ser testadas isoladamente.
*/

// Quantidade mínima de trocas válidas para a média da comunidade ser usada e exibida
export const N_MIN = 5;

// Fator das cercas internas de Tukey (1977)
export const FATOR_TUKEY = 1.5;

// Motivos aceitos em uma troca. Somente "desgaste" representa a vida útil do componente.
export const MOTIVOS_TROCA = ['desgaste', 'acidente', 'defeito', 'melhoria'];

export function motivoValido(motivo) {
    return MOTIVOS_TROCA.includes(motivo);
}

/* Uma troca só alimenta a média quando foi por desgaste, a peça tinha histórico conhecido e a duração é positiva */
export function trocaAlimentaMedia({ motivo, historicoConhecido, duracao }) {
    if (motivo !== 'desgaste') return false;
    if (historicoConhecido === false) return false;
    return Number.isFinite(duracao) && duracao > 0;
}

/* Valor na profundidade d (contada a partir de 1) de uma lista ordenada; profundidade x,5 é a média dos vizinhos */
function valorNaProfundidade(ordenados, profundidade) {
    const i = Math.floor(profundidade) - 1;
    if (Number.isInteger(profundidade)) return ordenados[i];
    return (ordenados[i] + ordenados[i + 1]) / 2;
}

/*
  Juntas (hinges) de Tukey: profundidade da mediana dm = (n + 1) / 2 e
  profundidade das juntas dh = (floor(dm) + 1) / 2, contadas a partir de cada extremo.
*/
export function juntasTukey(valores) {
    const ordenados = [...valores].sort((a, b) => a - b);
    const n = ordenados.length;
    if (n === 0) return null;
    const dm = (n + 1) / 2;
    const dh = (Math.floor(dm) + 1) / 2;
    const inferior = valorNaProfundidade(ordenados, dh);
    const superior = valorNaProfundidade(ordenados, n + 1 - dh);
    return { inferior, superior };
}

export function cercasTukey(valores) {
    const juntas = juntasTukey(valores);
    if (!juntas) return null;
    const passo = FATOR_TUKEY * (juntas.superior - juntas.inferior);
    return {
        ...juntas,
        cercaInferior: juntas.inferior - passo,
        cercaSuperior: juntas.superior + passo
    };
}

/*
  Calcula a média da comunidade a partir das amostras.
  Com N_MIN ou mais amostras, descarta as que ficam fora das cercas internas de Tukey.
*/
export function calcularMedia(duracoes) {
    const total = duracoes.length;
    if (total === 0) {
        return { total: 0, consideradas: [], descartadas: [], media: null, suficiente: false, cercas: null };
    }

    let consideradas = duracoes;
    let descartadas = [];
    let cercas = null;

    if (total >= N_MIN) {
        cercas = cercasTukey(duracoes);
        consideradas = duracoes.filter((d) => d >= cercas.cercaInferior && d <= cercas.cercaSuperior);
        descartadas = duracoes.filter((d) => d < cercas.cercaInferior || d > cercas.cercaSuperior);
    }

    const soma = consideradas.reduce((acc, d) => acc + d, 0);
    return {
        total,
        consideradas,
        descartadas,
        soma,
        media: soma / consideradas.length,
        menor: Math.min(...consideradas),
        maior: Math.max(...consideradas),
        suficiente: total >= N_MIN,
        cercas
    };
}

/* Data no formato AAAA-MM-DD no fuso do Brasil (Bahia), para comparar apenas o dia */
function diaNoBrasil(data) {
    return new Date(data).toLocaleDateString('en-CA', { timeZone: 'America/Bahia' });
}

/*
  Uma data é futura quando o dia informado é posterior a hoje.
  O app envia as datas digitadas como meio-dia UTC (ou meia-noite UTC no cadastro da bike),
  então o dia é lido em UTC; "hoje" é lido no fuso do Brasil.
*/
export function dataFutura(data, agora = new Date()) {
    const diaInformado = new Date(data).toISOString().slice(0, 10);
    return diaInformado > diaNoBrasil(agora);
}

/* Duas trocas são duplicadas quando são da mesma bike, mesmo componente, mesmo km e mesmo dia */
export function mesmaTroca(a, b) {
    return a.bikeId === b.bikeId
        && a.componenteChave === b.componenteChave
        && Number(a.km) === Number(b.km)
        && new Date(a.data).toISOString().slice(0, 10) === new Date(b.data).toISOString().slice(0, 10);
}

export class ErroValidacao extends Error {
    constructor(mensagem, status = 400) {
        super(mensagem);
        this.status = status;
    }
}
