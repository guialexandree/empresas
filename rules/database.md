# Mapeamento e banco de dados

- Mappers em `src/3-infra/database/mapper/` convertem campos explicitamente. Veja `company.mapper.ts` e `establishment.mapper.ts`. Não crie `mapper-utils.ts` para converter nomes em massa nem arrays de nomes de campos como atalho para um DTO.
- Para criação de agregado persistido por TypeORM, o mapper lê getters específicos da entidade e monta `toPersistence(...)`. Dados lidos que entram em regras de domínio passam por `toDomain(...)` e `Entidade.restaurar(...)`.
- Uma mudança parcial futura, se autorizada, deve ter mapeamento específico apenas das colunas alteradas. Não reutilize um mapeamento completo para gravar um PATCH.
- Acesso ao banco passa por `IUnitOfWork.manager`. Use `manager.getRepository(...)` do TypeORM quando couber; não crie classes próprias de Repository.
- Migrations ficam em `src/3-infra/migrations`, uma por tabela ou alteração de esquema com responsabilidade delimitada. Registre-as em `src/data-source.ts`. Não edite uma migration já aplicada para mudar o esquema; adicione outra.
- As tabelas locais antigas foram preservadas para não apagar dados existentes, mas não participam das consultas atuais. Uma remoção física exige uma migration nova e decisão explícita sobre os dados históricos.
