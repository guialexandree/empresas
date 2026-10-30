# Domínio

- Uma entidade de domínio guarda estado e invariantes; ela não representa resposta de API nem entidade TypeORM. Use `criar(...)` para validar e normalizar criação e `restaurar(...)` para reconstituir estado persistido quando necessário.
- Aplique invariantes com `Guard` e `Validator`, conforme o projeto de referência. O validator de Command não substitui essas invariantes.
- Exponha propriedades específicas por getters nomeados. Não exponha o agregado inteiro por `get dados()` e não crie método genérico `alterarDados(patch)`.
- Quando existir uma alteração de negócio autorizada, dê a ela um método específico da entidade, como `iniciar`, `concluir` ou `cancelar` em `Exportacao`. Valide a transição nesse método.
- Modele conjuntos finitos de estados e tipos com `enum` em arquivo próprio de `src/1-domain/models/`; não use união de literais de string para status ou tipos de arquivo de importação.
- `Empresa` e `Estabelecimento` não têm casos de atualização manual. Não adicione mutadores a essas entidades para acompanhar um PATCH HTTP.
- Não coloque filtros de consulta, paginação, SQL, DTOs ou chamadas a `IUnitOfWork` no domínio.
