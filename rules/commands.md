# Commands e validadores

- Use Commands para mudanças de estado de importação e exportação. Um caso de uso fica em `src/2-application/<módulo>/commands/<ação>/`, com Command, Handler e Validator. Crie DTO de entrada apenas quando `@Body()` receber mais de um campo.
- Nomeie Commands, Handlers, Validators e DTOs de entrada em português. Preserve os sufixos técnicos `Command`, `CommandHandler`, `CommandValidator` e `Dto`; por exemplo, `CriarExportacaoCommand` e `CriarExportacaoCommandHandler`. Use verbos em português, como `Criar`, `Cancelar`, `Reprocessar` e `Reverter`.
- Associe o validator ao Command com `@CommandValidator`. O controller executa o Command por `ValidatingCommandBus`.
- DTOs de entrada de Commands são tipos de payload sem decorators de `class-validator`; coloque formato e pré-condições no `CommandValidator`. Documente o corpo no Swagger do controller. As DTOs de Queries podem usar `class-validator` para filtros HTTP.
- Para um único campo em `@Body()`, receba-o diretamente com `@Body('competencia')` e passe o valor ao Command, como em `criar-importacao`; não crie um DTO ou tipo nomeado só para esse campo. O arquivo recebido por `@UploadedFile()` é separado desse corpo.
- Valide formato e pré-condições no validator. Quando depender do banco, use regra assíncrona (`mustAsync` ou `mustExistAsync`) e uma consulta específica do agregado. As invariantes continuam na entidade de domínio com `Guard` e `Validator`.
- Não coloque no Handler erros de pré-condição conhecidos antes da escrita; o validator responde por eles. Uma verificação após escrita condicional pode proteger contra mudança concorrente de estado.
- O Handler orquestra: obtém dados necessários, chama `Entidade.criar(...)` ou `Entidade.restaurar(...)` quando houver regra de domínio, aplica um método específico da entidade e persiste pelo mapper e `IUnitOfWork.manager`. Use transação para alterações que precisam ser atômicas.
- Não instancie entidade TypeORM no Command para representar regra de negócio. `manager.getRepository(EntidadeTypeOrm)` é uma operação do TypeORM, não uma classe Repository do projeto.
- Não crie Commands para criar ou atualizar manualmente empresas e estabelecimentos. Eles são carregados pela importação e expostos por Queries.
