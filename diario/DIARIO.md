# Diário de bordo do grupo

Uma entrada por aula. Vale 20% da nota e é avaliado pela **honestidade**, não pela ausência de erro.
Quem não registra o erro, repete o erro.

- **Grupo:** <nomes>
- **Tema do projeto:** <reserva-salas ou o tema do grupo>
- **Ferramenta(s):** <Claude Code, Copilot, Gemini CLI…>

---

## Entrada 1 · Aula 1 · 2026-11-28

**Prompts reescritos para registrar o fluxo (não são transcrições literais):**
1. “Leia `AGENTS.md` e a SPEC-001. Resuma os critérios pendentes e não altere arquivos.”
2. “Planeje a implementação do CA-3 e inclua testes para início no passado e exatamente em `agora`. Aguarde antes de editar.”
3. “Escreva primeiro os testes, mostre a falha, implemente o mínimo, rode `npm test` e apresente o diff para revisão.”

**3 acertos do agente:**
- Leu a SPEC-001 e identificou o CA-3 como o objetivo do Lab 1.
- Escreveu primeiro os testes para o horário no passado e para o início exatamente em `agora`; observou o teste do passado falhar com `201 !== 400`.
- Implementou a comparação estrita `inicio < agora`; os 12 testes da suíte passaram.

**Erros do agente (pelo menos 1, com evidência):**
- O pedido inicial foi genérico e precisou de uma orientação adicional para deixar claro que eu deveria concluir as etapas restantes do laboratório.
- A revisão não foi independente: embora o arquivo `.claude/agents/revisor.md` tenha sido seguido, o mesmo agente que implementou também revisou. A revisão aprovou o CA-3, confirmou que o CA-2 segue pendente para o Lab 3 e rodou a suíte (12 testes passaram).

**O que nós decidimos (e o agente não podia decidir):**
- A borda vem da SPEC: início exatamente igual a `agora` é aceito; por isso a condição usa `<`, não `<=`.

**Custo e tempo:** não medidos nesta interface.

**O que faríamos diferente:**
- Pedir desde o começo o fluxo completo do laboratório e usar uma segunda pessoa ou sessão para revisar o diff às cegas. Registrar custo e duração durante o lab.

---

## Entrada 2 · Aula 2 · 2026-11-28

**Prompts reescritos para registrar o fluxo (não são transcrições literais):**
1. “Use o modelo do projeto para estruturar a SPEC-002 de cancelamento. Não implemente código.”
2. “Aplique o checklist de `.claude/commands/revisar-spec.md` à SPEC-002 e aponte lacunas sem editar arquivos.”
3. “Liste as decisões que o grupo precisa tomar para que os critérios tenham resultados observáveis e possam virar testes.”

**3 acertos do agente:**
- Manteve o Lab 2 no escopo de especificação e não implementou código.
- Incorporou as decisões do grupo: criador ou secretaria cancela, histórico preservado, horário liberado imediatamente, sucesso `200`, inexistente `404` e repetição `409`.
- Apontou que autorização sem mecanismo de identidade torna os critérios incompletos para implementação.

**Erros do agente (pelo menos 1, com evidência):**
- A primeira versão dos critérios usava frases como “resultado definido pelo grupo”, sem resultado observável. A crítica identificou a lacuna e o rascunho foi reescrito.

**O que nós decidimos (e o agente não podia decidir):**
- O grupo definiu quem pode cancelar, como tratar histórico e a disponibilidade do horário, além das respostas HTTP de sucesso, inexistência e repetição.

**Custo e tempo:** não medidos nesta interface.

**O que faríamos diferente:**
- Definir identidade/permissões e rota junto com os demais resultados observáveis antes de pedir a crítica final.
- Após a crítica, fixar literalmente as mensagens HTTP e atualizar o status da SPEC para “em revisão” até completar essa checagem.

**Revisão da SPEC:**
- A crítica apontou mensagens vagas em CA-3/CA-6 e detalhes insuficientes em CA-5; a SPEC foi ajustada com mensagens literais, estado da reserva e exemplo de reutilização do mesmo horário. Nota registrada: 9/10. A SPEC segue em revisão até a aprovação final do grupo.

---

## Entrada 3 · Aula 3 · 2026-11-28

**Prompts reescritos para registrar o fluxo (não são transcrições literais):**
1. “Vamos fazer o Lab 3. Leia as instruções do projeto e a SPEC-001; resuma o objetivo e proponha os próximos passos, sem editar arquivos ainda.”
2. “Para o CA-2, planeje testes para sobreposição parcial, reserva contida, horários encostados e mesma faixa em outra sala. Escreva os testes primeiro e mostre quais falham antes de implementar.”
3. “Implemente o mínimo para passar os testes, rode a suíte completa e mostre o diff. Depois confira o pre-commit e registre no diário qualquer erro encontrado durante o processo.”

**3 acertos do agente:**
- Cobriu conflito parcial e contido, além das bordas de horário encostado e sala diferente.
- Implementou a regra de conflito na camada de negócio, sem colocar regra em `src/app.js`.
- Corrigiu o fixture para comparar instantes equivalentes em UTC e `-03:00`; os quatro testes de regra passaram.

**Erros do agente (pelo menos 1, com evidência):**
- O primeiro fixture de reserva existente usava `14:00Z–16:00Z`, enquanto os pedidos estavam em `-03:00` (17:00Z em diante). Os testes não representavam sobreposição real e passaram sem implementação. Corrigimos o fixture para `17:00Z–19:00Z`. Evidência: o teste correto deve comparar o mesmo instante, independentemente do fuso escrito.

**O que nós decidimos (e o agente não podia decidir):**
- O CA-2 aplica-se somente à mesma sala; intervalos encostados são permitidos, conforme a SPEC.

**Custo e tempo:** não medidos nesta interface.

**O que faríamos diferente:**
- Conferir os instantes UTC dos dados de teste antes de interpretar um teste verde ou vermelho.
- Na demonstração do bug proposital, identificar qual lado da comparação representa o horário encostado: a primeira troca para `<=` não quebrou a borda; trocar `>` por `>=` fez somente o teste de horário encostado falhar (`409` em vez de `201`). A comparação correta foi restaurada.

---

## Entrada 4 · Aula 4 · 2026-11-28

**Prompts reescritos para registrar o fluxo (não são transcrições literais):**
1. “Leia o fluxo da mini-fábrica e explique as etapas, as entregas e os portões humanos.”
2. “Planeje a implementação da SPEC-002 critério por critério, listando testes e arquivos. Não escreva código e aguarde aprovação.”
3. “Implemente o plano aprovado com testes antes do código, rode a suíte e prepare a revisão contra a SPEC.”

**3 acertos do agente:**
- Planejou os sete critérios da SPEC e aguardou aprovação humana antes de implementar.
- Escreveu primeiro testes de integração para sucesso, permissão, histórico, liberação do horário, id inexistente e repetição.
- Separou regra de negócio em `src/reservas.js` da rota HTTP em `src/app.js` e validou o fluxo com a suíte.

**Erros do agente (pelo menos 1, com evidência):**
- Na implementação inicial dos testes do Lab 3, o fixture de horário usava instantes UTC que não se sobrepunham aos pedidos em `-03:00`; a lição L-01 registra o caso e a regra foi incluída no construtor.

**O que nós decidimos (e o agente não podia decidir):**
- A pessoa aprovou o plano do Lab 4; a SPEC-002 define criador ou secretaria como autorizados e usa `solicitante` como identidade didática.

**Custo e tempo:** não medidos nesta interface.

**O que faríamos diferente:**
- Fazer revisão final em contexto limpo por outra pessoa/agente e registrar custo e duração durante o laboratório.
