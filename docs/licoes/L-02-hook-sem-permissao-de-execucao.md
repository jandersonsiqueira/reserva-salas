# L-02 · Hook configurado, mas sem permissão de execução

- **Data e lab:** 28/11/2026, Lab 3
- **Ferramenta e modelo:** Codex

**O que aconteceu (com evidência):** `.githooks/pre-commit` estava versionado como modo `100644`. Configurar `core.hooksPath` não era suficiente; Git avisou que ignorava o hook por não ser executável.

**Esperado:** depois de ativar o hook, uma tentativa de commit deve executar a checagem de segredo e os testes.

**Por que aconteceu:** a permissão do arquivo não foi incluída no template do projeto.

**Sugestão:** versionar o hook como `100755` e validar que o Git o executa.

**Virou regra?** sim: `.githooks/pre-commit` está agora versionado como executável.
