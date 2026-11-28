// Regras de reserva de salas (SPEC-001).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function criarReserva(reservas, pedido, agora = new Date()) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };

  if (inicio < agora) return { status: 400, erro: 'A reserva não pode começar no passado' };

  const conflito = reservas.some((existente) => {
    if (existente.status === 'cancelada' || existente.sala !== pedido.sala) return false;
    return new Date(existente.inicio) < fim && new Date(existente.fim) > inicio;
  });
  if (conflito) return { status: 409, erro: 'Conflito de horário: esta sala já está reservada nesse intervalo' };

  const reserva = {
    id: reservas.length + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
    status: 'ativa',
  };
  return { status: 201, reserva };
}

/**
 * Cancela uma reserva conforme a SPEC-002.
 * Retorna uma cópia atualizada para manter a regra independente da camada HTTP.
 */
export function cancelarReserva(reservas, id, solicitante) {
  const reserva = reservas.find((item) => item.id === id);
  if (!reserva) return { status: 404, erro: 'Reserva não encontrada' };
  if (reserva.status === 'cancelada') return { status: 409, erro: 'Reserva já está cancelada' };
  if (solicitante !== 'secretaria' && solicitante !== reserva.responsavel) {
    return { status: 403, erro: 'Sem permissão para cancelar esta reserva' };
  }
  return { status: 200, reserva: { ...reserva, status: 'cancelada' } };
}
