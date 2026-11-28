// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

async function comAppIsolado(teste) {
  const local = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => local.listen(0, ok));
  const url = `http://localhost:${local.address().port}`;
  try {
    await teste(url);
  } finally {
    await new Promise((ok, erro) => local.close((e) => e ? erro(e) : ok()));
  }
}

async function reservar(url, { sala = 'lab-1', inicio = '2026-12-02T14:00:00-03:00', fim = '2026-12-02T16:00:00-03:00', responsavel = 'prof.ana' } = {}) {
  const resp = await fetch(`${url}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala, inicio, fim, responsavel }),
  });
  return { resp, corpo: await resp.json() };
}

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});

test('CA-1: criador cancela a própria reserva', async () => {
  await comAppIsolado(async (url) => {
    const criada = await reservar(url);
    const resp = await fetch(`${url}/reservas/${criada.corpo.id}/cancelamento`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'prof.ana' }),
    });
    assert.equal(resp.status, 200);
    assert.equal((await resp.json()).status, 'cancelada');
  });
});

test('CA-2: secretaria cancela uma reserva', async () => {
  await comAppIsolado(async (url) => {
    const criada = await reservar(url, { responsavel: 'prof.bruno' });
    const resp = await fetch(`${url}/reservas/${criada.corpo.id}/cancelamento`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'secretaria' }),
    });
    assert.equal(resp.status, 200);
    assert.equal((await resp.json()).status, 'cancelada');
  });
});

test('CA-3: pessoa sem permissão recebe 403 e reserva continua ativa', async () => {
  await comAppIsolado(async (url) => {
    const criada = await reservar(url);
    const resp = await fetch(`${url}/reservas/${criada.corpo.id}/cancelamento`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'prof.bruno' }),
    });
    assert.equal(resp.status, 403);
    assert.deepEqual(await resp.json(), { erro: 'Sem permissão para cancelar esta reserva' });
    const reservas = await (await fetch(`${url}/reservas`)).json();
    assert.equal(reservas[0].status, 'ativa');
  });
});

test('CA-4: reserva cancelada continua no histórico', async () => {
  await comAppIsolado(async (url) => {
    const criada = await reservar(url);
    await fetch(`${url}/reservas/${criada.corpo.id}/cancelamento`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'prof.ana' }),
    });
    const reservas = await (await fetch(`${url}/reservas`)).json();
    assert.equal(reservas.length, 1);
    assert.equal(reservas[0].status, 'cancelada');
  });
});

test('CA-5: horário de reserva cancelada pode ser reservado novamente', async () => {
  await comAppIsolado(async (url) => {
    const criada = await reservar(url);
    await fetch(`${url}/reservas/${criada.corpo.id}/cancelamento`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'prof.ana' }),
    });
    const nova = await reservar(url);
    assert.equal(nova.resp.status, 201);
  });
});

test('CA-6: id inexistente devolve 404', async () => {
  await comAppIsolado(async (url) => {
    const resp = await fetch(`${url}/reservas/999/cancelamento`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'prof.ana' }),
    });
    assert.equal(resp.status, 404);
    assert.deepEqual(await resp.json(), { erro: 'Reserva não encontrada' });
  });
});

test('CA-7: cancelar novamente devolve 409 e mantém o estado', async () => {
  await comAppIsolado(async (url) => {
    const criada = await reservar(url);
    const rota = `${url}/reservas/${criada.corpo.id}/cancelamento`;
    const opcoes = {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ solicitante: 'prof.ana' }),
    };
    assert.equal((await fetch(rota, opcoes)).status, 200);
    assert.equal((await fetch(rota, opcoes)).status, 409);
    const reservas = await (await fetch(`${url}/reservas`)).json();
    assert.equal(reservas[0].status, 'cancelada');
  });
});
