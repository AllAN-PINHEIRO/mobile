import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarHash, verificarSenha, ehHash } from '../src/lib/senha.js';

test('o hash não contém a senha e segue o formato scrypt$N$r$p$salt$hash', async () => {
    const hash = await gerarHash('minhaSenha123');
    assert.ok(ehHash(hash));
    assert.ok(!hash.includes('minhaSenha123'));
    assert.equal(hash.split('$').length, 6);
});

test('a mesma senha gera hashes diferentes (salt aleatório)', async () => {
    const a = await gerarHash('igual');
    const b = await gerarHash('igual');
    assert.notEqual(a, b);
});

test('senha correta é aceita e senha errada é recusada', async () => {
    const hash = await gerarHash('certa');
    assert.deepEqual(await verificarSenha('certa', hash), { valida: true, precisaAtualizar: false });
    assert.deepEqual(await verificarSenha('errada', hash), { valida: false, precisaAtualizar: false });
});

test('usuário antigo com senha em texto puro: aceita e pede atualização para hash', async () => {
    assert.deepEqual(await verificarSenha('antiga', 'antiga'), { valida: true, precisaAtualizar: true });
    assert.deepEqual(await verificarSenha('outra', 'antiga'), { valida: false, precisaAtualizar: false });
});

test('valores ausentes são recusados', async () => {
    assert.equal((await verificarSenha(undefined, 'x')).valida, false);
    assert.equal((await verificarSenha('x', null)).valida, false);
});
