# Mapeamento e banco de dados

- Mappers em `src/3-infra/database/mapper/` convertem campos explicitamente. Veja `empresa.mapper.ts` e `estabelecimento.mapper.ts`. Não crie `mapper-utils.ts` para converter nomes em massa nem arrays de nomes de campos como atalho para um DTO.
- Respostas do catálogo são projetadas por DTOs das Queries com `mapTo(entity)`, como `get-empresa/get-empresa.dto.ts`; os mappers de banco não devem ter métodos `toDtoFromEntity`.
- Para criação de agregado persistido por TypeORM, o mapper lê getters específicos da entidade e monta `toPersistence(...)`. Dados lidos que entram em regras de domínio passam por `toDomain(...)` e `Entidade.restaurar(...)`.
- Uma mudança parcial futura, se autorizada, deve ter mapeamento específico apenas das colunas alteradas. Não reutilize um mapeamento completo para gravar um PATCH.
- Acesso ao banco passa por `IUnitOfWork.manager`. Use `manager.getRepository(...)` do TypeORM como padrão; não crie classes próprias de Repository. Reserve SQL manual para operações com ganho concreto de desempenho, como `COPY`, streaming, travas e atualizações em lote dos processadores de importação e exportação.
- Em SQL manual com várias cláusulas ou atribuições, quebre `SELECT`, `SET`, `WHERE`, `ORDER BY` e `RETURNING` em linhas legíveis. Veja `src/3-infra/exportacao/exportacao.processor.ts` e `src/3-infra/importacao/importacao.processor.ts`.
- Migrations ficam em `src/3-infra/migrations`, uma por tabela ou alteração de esquema com responsabilidade delimitada. Registre-as em `src/3-infra/database/data-source.ts`. Não edite uma migration já aplicada para mudar o esquema; adicione outra.
- As tabelas locais antigas são criadas pelas migrations atuais, mas não participam das consultas. Uma remoção física futura exige uma migration própria e decisão explícita sobre os dados históricos.
