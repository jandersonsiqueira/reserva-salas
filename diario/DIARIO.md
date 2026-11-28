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
