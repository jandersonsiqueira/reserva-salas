# L-01 · Fixture de horário não representava sobreposição

- **Data e lab:** 28/11/2026, Lab 3
- **Ferramenta e modelo:** Codex

**O que aconteceu (com evidência):** o fixture da reserva existente usava `14:00Z–16:00Z`, enquanto o pedido de teste usava `15:00–17:00-03:00` (18:00Z–20:00Z). Os horários não se sobrepunham, então o teste de conflito não detectava o defeito.

**Esperado:** os dados devem representar os mesmos instantes previstos pelo cenário de sobreposição.

**Por que aconteceu:** os valores foram comparados visualmente sem normalizar os fusos.

**Sugestão:** conferir instantes UTC em fixtures com fusos distintos.

**Virou regra?** sim: `.claude/agents/construtor.md` exige validar instantes normalizados em UTC.
