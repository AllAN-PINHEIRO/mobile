import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

/*
  Funções de hash de senha.
  Usa o scrypt do próprio Node (módulo crypto), sem dependência externa.
  Cada senha recebe um salt aleatório de 16 bytes, e o resultado é guardado
  em uma única string no formato:
    scrypt$N$r$p$saltBase64$hashBase64
  Assim os parâmetros ficam junto do hash e podem ser aumentados no futuro
  sem invalidar as senhas já gravadas.
*/

const scryptAsync = promisify(scrypt);

const PREFIXO = 'scrypt';
const N = 16384; // custo de CPU e memória (2^14)
const R = 8;     // tamanho do bloco
const P = 1;     // paralelismo
const TAM_SALT = 16;
const TAM_HASH = 64;

/* gera o hash de uma senha em texto e retorna a string que vai para o banco */
export async function gerarHash(senha) {
    const salt = randomBytes(TAM_SALT);
    const hash = await scryptAsync(senha, salt, TAM_HASH, { N, r: R, p: P });
    return [PREFIXO, N, R, P, salt.toString('base64'), hash.toString('base64')].join('$');
}

/* indica se o valor gravado já está no formato de hash (e não em texto puro) */
export function ehHash(valor) {
    return typeof valor === 'string' && valor.startsWith(PREFIXO + '$') && valor.split('$').length === 6;
}

/* compara dois buffers em tempo constante */
function iguais(a, b) {
    return a.length === b.length && timingSafeEqual(a, b);
}

/*
  confere a senha digitada com o valor gravado.
  Retorna { valida, precisaAtualizar }.
  precisaAtualizar = true quando o valor gravado ainda é texto puro
  (usuário cadastrado antes desta mudança); nesse caso quem chamou deve
  gravar o hash no lugar.
*/
export async function verificarSenha(senha, gravado) {
    if (typeof senha !== 'string' || typeof gravado !== 'string') {
        return { valida: false, precisaAtualizar: false };
    }

    if (!ehHash(gravado)) {
        const valida = iguais(Buffer.from(senha), Buffer.from(gravado));
        return { valida, precisaAtualizar: valida };
    }

    const [, n, r, p, saltB64, hashB64] = gravado.split('$');
    const salt = Buffer.from(saltB64, 'base64');
    const esperado = Buffer.from(hashB64, 'base64');
    const calculado = await scryptAsync(senha, salt, esperado.length, {
        N: Number(n),
        r: Number(r),
        p: Number(p)
    });
    return { valida: iguais(calculado, esperado), precisaAtualizar: false };
}
