# SPEC-002 · Cancelar reserva

- **Situação:** em revisão · decisões centrais aprovadas pelo grupo
- **Dono:** grupo do projeto

## Problema
Uma reserva criada pode deixar de ser necessária. Sem cancelamento, o horário pode continuar ocupado na agenda mesmo quando a turma não vai usar a sala.

## Quem usa
Professores que criaram reservas e secretaria. Para este projeto sem login, a requisição informa um campo `solicitante`; esse valor serve apenas para simular o papel no laboratório e não autentica uma pessoa real.

## Critérios de aceite
- **CA-1** · Dada uma reserva ativa `R` criada por `prof.ana`, quando `prof.ana` envia `POST /reservas/R.id/cancelamento` com `{ "solicitante": "prof.ana" }`, então a API responde 200 com o objeto da reserva `R` e `status: "cancelada"`.
- **CA-2** · Dada uma reserva ativa `R`, quando a secretaria envia `POST /reservas/R.id/cancelamento` com `{ "solicitante": "secretaria" }`, então a API responde 200 com o objeto da reserva `R` e `status: "cancelada"`.
- **CA-3** · Dada uma reserva ativa criada por `prof.ana`, quando `prof.bruno` envia `POST /reservas/R.id/cancelamento` com `{ "solicitante": "prof.bruno" }`, então a API responde 403 com `{ "erro": "Sem permissão para cancelar esta reserva" }` e mantém `R.status: "ativa"`.
- **CA-4** · Dada uma reserva cancelada `R`, quando `GET /reservas` é consultado, então a lista contém `R` com `status: "cancelada"`.
- **CA-5** · Dada uma reserva cancelada `R` para a sala `lab-1` das 14h às 16h, quando é enviada uma nova reserva para `lab-1` das 14h às 16h, então a API responde 201 e cria a nova reserva.
- **CA-6** · Dado um id válido no formato usado pelas reservas, mas sem reserva correspondente, quando `POST /reservas/:id/cancelamento` é enviado com `{ "solicitante": "prof.ana" }`, então a API responde 404 com `{ "erro": "Reserva não encontrada" }`.
- **CA-7** · Dada uma reserva já cancelada `R`, quando `POST /reservas/R.id/cancelamento` é enviado novamente com `{ "solicitante": "prof.ana" }`, então a API responde 409 e mantém `R.status: "cancelada"`.

## Fora de escopo
Autenticação e identificação real do usuário; cancelamento em lote; notificações; edição de reservas.

## Riscos e perguntas
- O campo `solicitante` é uma simulação para o laboratório. Sem autenticação, o cliente pode enviar qualquer nome; não usar este mecanismo para proteger dados ou operações reais.
- A SPEC-001 não define consulta individual por id; o Lab 4 precisa decidir como os ids são obtidos e como são validados na rota.
- Como `solicitante` é apenas simulado, esta regra não protege a API contra falsificação de identidade.

## Crítica da SPEC

1. **Critérios não testáveis:** CA-1 a CA-7 agora especificam rota, entrada, status HTTP e resultado verificável, inclusive os textos dos erros 403 e 404. CA-6 pressupõe que o formato de id seja definido junto com a implementação.
2. **Ambiguidades:** como a lista atual obtém/expõe ids e qual é o formato válido. O campo `solicitante` é uma identidade didática, não uma autenticação.
3. **Casos de borda:** continuam fora dos critérios: id malformado, corpo vazio ou sem `solicitante`, cancelamento após o horário da reserva e precedência entre reserva inexistente e solicitante sem permissão.
4. **Escopo:** adequado para o cancelamento no Lab 4. Autenticação real permanece fora de escopo; não tratar o campo `solicitante` como proteção.
5. **Nota:** 9/10 — critérios principais agora são observáveis e testáveis; os casos de validação listados podem ser decididos ao planejar o Lab 4.

---
Decisões do grupo: criador ou secretaria podem cancelar; o campo `solicitante` simula o papel; a rota é `POST /reservas/:id/cancelamento`; o registro permanece no histórico; o horário é liberado imediatamente; sucesso retorna 200; não autorizado retorna 403 com `Sem permissão para cancelar esta reserva`; inexistente retorna 404 com `Reserva não encontrada`; repetição retorna 409. A crítica segue o checklist de `.claude/commands/revisar-spec.md`; nenhum código foi escrito no Lab 2.
