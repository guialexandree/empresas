# Testes de domínio e verificação

- Testes de domínio em `src/5-test/domain.spec.ts` exercitam o comportamento público da entidade: criação válida e inválida, normalização e transições de estado permitidas ou recusadas. Não dependem de HTTP, banco ou worker.
- Teste uma regra por cenário observável. Não teste implementação privada nem crie testes que apenas espelhem cada linha do método. Mantenha testes das invariantes do domínio mesmo quando o validator de Command também verifica a entrada.
- Quando um mapper ou uma consulta SQL puder alterar o resultado de negócio, use um teste próprio e significativo. Testes de integração com PostgreSQL devem isolar dados em transação e desfazê-los ao terminar.
- Na verificação final, use apenas as checagens leves pertinentes à alteração, como lint ou typecheck. Não rode a suíte completa nem `docker compose run ... npm test` por rotina; testes com PostgreSQL ou em container exigem pedido explícito do usuário. Se um teste unitário pontual for necessário para um risco concreto, execute-o somente depois de concluir a implementação. Não inicie agendadores nem processos em lote de dados sem pedido explícito; siga `rules/workers.md`.
