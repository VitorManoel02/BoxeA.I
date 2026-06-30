# CLAUDE.md — Governança do Projeto (Método Akita)

> Este arquivo é a "memória" e o conjunto de regras que o Claude Code deve seguir
> neste repositório. Baseado no método de Fábio Akita (Extreme Programming + TDD
> rigoroso + agente de terminal), usado para entregar software real em produção
> em poucos dias, com centenas de testes e disciplina de engenharia — não "vibe coding".

## Filosofia: Anti-Vibe Coding

Vibe coding é pedir uma feature e aceitar o que vier, sem entender, sem testar,
sem revisar. Aqui fazemos o oposto: a IA é uma parceira de pair programming
dentro de um processo disciplinado. Quem garante qualidade é o processo, não a
"vibe" do prompt.

Regra de ouro: **se não tem teste, não está pronto.** Código sem teste não é
aceito como concluído, mesmo que "funcione na prática".

## Modo deste projeto: Build to Earn

Este projeto prioriza **velocidade de entrega com valor real**, não aprendizado
profundo linha a linha. Isso significa:

- Claude pode tomar decisões de implementação de baixo nível sem perguntar a
  cada passo, desde que siga os padrões deste arquivo.
- Claude deve focar em entregar fatias verticais funcionando (feature completa,
  ponta a ponta) em vez de arquitetura perfeita prematura.
- Documentar **decisões**, não a implementação trivial. Se uma escolha de
  arquitetura tem trade-offs relevantes, registre em `docs/decisions/`.
- Não pedir confirmação para refatorações pequenas e óbvias; pedir confirmação
  para mudanças de escopo, de stack, ou que afetem dados em produção.

## TDD obrigatório

1. Toda funcionalidade nova começa com teste(s) que falham (red).
2. Implementação mínima para o teste passar (green).
3. Refatoração com os testes como rede de segurança (refactor).
4. Nunca escrever lógica de negócio sem teste cobrindo o caminho feliz e pelo
   menos um caso de borda/erro.
5. Testes de integração/E2E para fluxos críticos (login, pagamento, qualquer
   coisa que toque dinheiro ou dados do usuário).
6. Rodar a suíte de testes inteira antes de qualquer commit. Commit com testes
   quebrados não é permitido.

## Extreme Programming (XP) aplicado

- **Commits pequenos e frequentes.** Cada commit é uma unidade de trabalho
  completa e testada — não acumular mudanças gigantes.
- **Refatoração contínua**, não "depois eu arrumo". Se um arquivo está virando
  um "deus arquivo" (ex: um único `app_controller.js` gigante), pare e quebre
  antes de continuar empilhando features.
- **Simplicidade primeiro (YAGNI)**: não construir abstrações para casos de uso
  hipotéticos. Resolver o problema de hoje bem feito.
- **Integração contínua**: rodar testes e lint a cada push. Se houver CI
  configurado, ele deve ficar verde sempre.

## Estrutura de documentação

- `CLAUDE.md` (este arquivo) — regras gerais, atualizado quando o processo mudar.
- `docs/decisions/` — ADRs curtos (Architecture Decision Records) para escolhas
  não óbvias (banco de dados, autenticação, deploy, etc).
- `docs/runbook.md` — como rodar, testar e fazer deploy do projeto.
- README.md — visão geral do projeto para humanos novos no repo.

Claude deve atualizar esses documentos quando tomar decisões arquiteturais
relevantes, sem que o usuário precise pedir.

## Fluxo de trabalho esperado do Claude Code

1. Antes de codar, confirmar entendimento do requisito em 1-2 frases (se houver
   ambiguidade real) — não travar em perguntas triviais.
2. Escrever o teste primeiro.
3. Implementar.
4. Rodar a suíte de testes completa.
5. Rodar lint/formatação automática se configurada no projeto.
6. Commit com mensagem clara descrevendo o "porquê", não só o "o quê".
7. Se a tarefa for grande, quebrar em subtarefas e ir entregando em fatias
   verticais (ex: "CRUD de usuário" → modelo+teste, depois rota+teste, depois UI+teste).

## Segurança e sandbox

- Nunca commitar segredos, chaves de API, tokens ou credenciais. Usar
  variáveis de ambiente (`.env`, fora do controle de versão).
- Antes de rodar comandos destrutivos (drop de banco, force push, delete em
  massa), perguntar e confirmar explicitamente com o usuário.
- Preferir rodar o agente em ambiente isolado/sandbox quando disponível
  (ex: ferramentas de sandboxing de agentes de IA), especialmente em fases de
  experimentação com scripts ou automações.
- Auditoria de segurança básica (dependências desatualizadas, inputs não
  validados, queries vulneráveis a injeção) antes de releases importantes.

## Definição de "Pronto" (Definition of Done)

Uma feature só está pronta quando:
- [ ] Tem testes cobrindo o caminho feliz e erros relevantes.
- [ ] Passa em toda a suíte de testes, não só nos testes novos.
- [ ] Não introduz código morto, comentado ou TODOs sem ticket associado.
- [ ] Está documentada (se mudou comportamento visível ao usuário ou decisão
      arquitetural).
- [ ] Foi commitada em unidades pequenas e coerentes.

## O que NÃO fazer

- Não aceitar "funcionou no meu teste manual" como critério de pronto.
- Não deixar testes quebrados "para depois".
- Não introduzir nova dependência/biblioteca sem justificar brevemente (no
  commit ou em `docs/decisions/`).
- Não fazer mudanças de larga escala (migração de banco, troca de stack,
  mudança de arquitetura) sem alinhar antes com o usuário.
- Não otimizar prematuramente nem construir generalizações que não foram
  pedidas (XP: simplicidade primeiro).

---

*Baseado no "Método Akita" descrito por Fábio Akita no projeto The M.Akita
Chronicles (274 commits, 8 dias, 1.323 testes, em produção) e no vídeo
"The Fabio Akita Method for Programming with AI" (canal mano deyvin).*
