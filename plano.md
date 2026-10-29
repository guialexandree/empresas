# Objetivo

Criar uma API NestJS para gerenciamento, consulta e exportação de uma base nacional de CNPJs utilizando os Dados Abertos da Receita Federal.

A aplicação deve seguir os padrões arquiteturais de um projeto NestJS existente, utilizando DDD, CQRS, PostgreSQL, TypeORM e Docker.

O sistema deverá suportar dezenas de milhões de registros, com importação em massa, atualização periódica, consultas paginadas e exportações assíncronas.

## 1. Projetos

Projeto de referência:
`/home/gzn/Área de trabalho/projetos/zgerador/zgenerate-api`

Novo projeto:
`/home/gzn/Área de trabalho/projetos/empresas`

Antes de iniciar, analisar a arquitetura e os padrões utilizados no projeto de referência.

Preservar as convenções de:

- DDD e organização em camadas.
- Commands, Queries e Handlers.
- Unit of Work e transações.
- Repositórios e mapeamento de entidades.
- Validações e exceções de domínio.
- Paginação e filtros.
- Configuração de TypeORM e PostgreSQL.
- Swagger.
- Variáveis de ambiente.
- Docker.

Não modificar o projeto de referência.

## 2. Tecnologias

Utilizar:

- NestJS e TypeScript.
- PostgreSQL.
- TypeORM.
- @nestjs/cqrs.
- Docker e Docker Compose.
- Node.js Streams.
- pg.
- pg-copy-streams.
- unzipper.
- Swagger.

Não utilizar Redis, BullMQ, OpenSearch ou DuckDB nesta primeira versão.

A arquitetura deverá permitir adicionar essas tecnologias futuramente, caso necessário.

## 3. Domínio

Implementar os seguintes módulos:

```text
Company
Establishment
Import
Export
ExportHistory
```

### Empresa

Identificada pelo CNPJ básico de 8 caracteres.

Campos conforme o layout oficial da Receita Federal:

- cnpjBasico
- razaoSocial
- naturezaJuridica
- qualificacaoResponsavel
- capitalSocial
- porte
- enteFederativoResponsavel

### Estabelecimento

Identificado pelo CNPJ completo de 14 caracteres.

Campos conforme o layout oficial da Receita Federal:

- cnpjBasico
- cnpjOrdem
- cnpjDv
- cnpj
- identificadorMatrizFilial
- nomeFantasia
- situacaoCadastral
- dataSituacaoCadastral
- motivoSituacaoCadastral
- nomeCidadeExterior
- pais
- dataInicioAtividade
- cnaeFiscalPrincipal
- cnaeFiscalSecundaria
- tipoLogradouro
- logradouro
- numero
- complemento
- bairro
- cep
- uf
- municipio
- ddd1
- telefone1
- ddd2
- telefone2
- dddFax
- fax
- correioEletronico
- situacaoEspecial
- dataSituacaoEspecial

Uma empresa possui vários estabelecimentos.

Não utilizar carregamento eager em coleções grandes.

CNPJ básico, ordem, DV e CNPJ completo devem ser armazenados como strings.

Preservar os códigos oficiais da Receita Federal.

## 4. API de empresas e estabelecimentos

Implementar os seguintes endpoints:

### Empresas

```http
POST /companies
PATCH /companies/:cnpjBasico
GET /companies/:cnpjBasico
GET /companies
```

### Estabelecimentos

```http
POST /establishments
PATCH /establishments/:cnpj
GET /establishments/:cnpj
GET /establishments
```

Utilizar Commands para escrita e Queries para leitura.

Aplicar validações conforme os padrões do projeto de referência.

Não permitir alteração das chaves de identificação.

Preservar separadamente os dados oficiais importados e as alterações ou complementações locais, evitando que uma nova competência da Receita Federal sobrescreva informações próprias.

## 5. Consultas avançadas

Implementar filtros opcionais:

- CNPJ completo.
- CNPJ básico.
- Razão social.
- Nome fantasia.
- Porte da empresa.
- UF.
- Município.
- Situação cadastral.
- CNAE principal.
- Identificador matriz/filial.
- Data inicial de abertura.
- Data final de abertura.
- Capital social mínimo.
- Capital social máximo.
- Possui telefone.
- Possui e-mail.

Os filtros poderão ser combinados livremente.

A busca deve ser executada diretamente no PostgreSQL.

### Paginação

Seguir o padrão do projeto de referência.

Caso não exista:

```text
pagina = 1
tamanho = 20
tamanho máximo = 100
```

Retornar:

```json
{
  "dados": [],
  "pagina": 1,
  "tamanho": 20,
  "totalRegistros": 100000,
  "totalPaginas": 5000
}
```

Implementar índices adequados para os filtros principais.

Evitar carregamento excessivo em memória e consultas N+1.

Para paginação profunda, considerar paginação por cursor.

## 6. Importação em massa da Receita Federal

Implementar um worker NestJS independente da API HTTP, utilizando a mesma base de código e imagem Docker.

### Fluxo

```text
Arquivos Receita Federal
          |
          v
       Download
          |
          v
     ZIP Streaming
          |
          v
    CSV Streaming
          |
          v
 PostgreSQL COPY FROM STDIN
          |
          v
    Staging Tables
          |
          v
    Validação da Base
          |
          v
    Publicação da Base
```

### Requisitos

- Não carregar arquivos completos em memória.
- Não utilizar TypeORM save() por registro.
- Utilizar PostgreSQL COPY para importação.
- Processar arquivos individualmente.
- Controlar progresso e quantidade de registros.
- Registrar falhas.
- Permitir retentativas.
- Garantir idempotência.
- Controlar competência da Receita Federal.
- Evitar duplicações.
- Não interromper as consultas durante importações.
- Validar integridade antes de publicar uma nova competência.

### Estratégia de atualização

Utilizar staging versionado.

A nova competência deve ser importada e validada antes de substituir a competência publicada.

A publicação deverá ocorrer de forma consistente entre as tabelas de Empresas e Estabelecimentos.

Permitir rollback para a competência anterior.

Dimensionar o armazenamento necessário para dados, índices e versões temporárias.

### Endpoints

```http
POST /imports
GET /imports
GET /imports/:id
POST /imports/:id/retry
POST /imports/:id/cancel
```

As operações administrativas deverão exigir autorização apropriada.

## 7. Exportação de empresas e estabelecimentos

Implementar um módulo de exportação capaz de gerar arquivos a partir dos mesmos filtros disponíveis na consulta.

### Endpoint

```http
POST /exports
```

Exemplo:

```json
{
  "filters": {
    "uf": "SP",
    "porte": ["01", "03"],
    "situacaoCadastral": ["02"],
    "cnaeFiscalPrincipal": ["6201501"],
    "possuiTelefone": true
  },
  "excludeExportedWithinDays": 30,
  "format": "CSV"
}
```

### Comportamento

1. Receber e validar os filtros.
2. Identificar a competência da base que será consultada.
3. Excluir os estabelecimentos exportados no período solicitado.
4. Calcular a quantidade de registros elegíveis.
5. Criar um job de exportação.
6. Processar os dados de forma assíncrona.
7. Gerar o arquivo por streaming.
8. Registrar os CNPJs efetivamente exportados.
9. Disponibilizar o arquivo para download.

O processo não deve bloquear a resposta HTTP.

A exportação deverá considerar todos os registros que atendam aos filtros, não apenas a página atual de consulta.

Não carregar todos os resultados em memória.

### Formatos

Inicialmente implementar CSV.

Preparar a arquitetura para adicionar TXT e Parquet futuramente.

Permitir configurar as colunas exportadas.

Por padrão, incluir:

- CNPJ completo.
- Razão social.
- Nome fantasia.
- Porte.
- Situação cadastral.
- Data de abertura.
- CNAE principal.
- UF.
- Município.
- Telefone.
- E-mail.

Tratar corretamente caracteres especiais e valores que possam causar interpretação de fórmulas ao abrir o CSV em planilhas.

## 8. Histórico de exportações

Esse módulo é fundamental.

O sistema deverá registrar quais CNPJs foram efetivamente incluídos em cada exportação.

### Entidade Exportacao

Campos:

```text
id
status
filtros
formato
competencia
totalRegistros
arquivo
iniciadaEm
finalizadaEm
criadaEm
```

Status:

```text
PENDING
PROCESSING
COMPLETED
FAILED
CANCELLED
```

### Entidade ExportacaoItem

Campos:

```text
id
exportacaoId
cnpj
exportadoEm
```

Relacionamentos:

```text
EXPORTACAO
    |
    | 1:N
    |
EXPORTACAO_ITEM
    |
    | N:1
    |
ESTABELECIMENTO
```

O histórico deve ser persistente e independente das atualizações mensais da Receita Federal.

Não vincular a existência do histórico à competência atual.

Criar índices adequados para buscas por CNPJ e data de exportação.

## 9. Filtro para excluir CNPJs exportados recentemente

Implementar o parâmetro:

```text
excludeExportedWithinDays
```

Exemplo:

```json
{
  "filters": {
    "uf": "SP",
    "porte": ["01"]
  },
  "excludeExportedWithinDays": 30
}
```

### Regra de negócio

Se o parâmetro for 30, excluir da nova exportação todos os CNPJs completos que tenham sido exportados com sucesso nos últimos 30 dias.

Exemplo:

```text
CNPJ A → Exportado há 5 dias  → Excluir
CNPJ B → Exportado há 20 dias → Excluir
CNPJ C → Exportado há 45 dias → Incluir
CNPJ D → Nunca exportado      → Incluir
```

A exclusão deverá considerar o histórico global de exportações, independentemente dos filtros utilizados anteriormente.

Uma empresa pode aparecer em diferentes consultas, mas seu CNPJ completo não deverá ser exportado novamente enquanto estiver dentro do intervalo de exclusão.

### Regras adicionais

- O filtro é opcional.
- Se não informado, não excluir CNPJs com base no histórico.
- Aceitar apenas números inteiros positivos.
- Considerar somente exportações concluídas com sucesso.
- Utilizar timestamps em UTC.
- A comparação deve considerar uma data de referência fixa para cada job.
- Não depender da ordem de paginação.
- Não carregar o histórico em memória para realizar a comparação.
- Aplicar a exclusão diretamente no PostgreSQL.

### Consulta sugerida

Utilizar `NOT EXISTS`:

```sql
SELECT
    e.cnpj,
    emp.razao_social,
    emp.porte,
    e.uf
FROM estabelecimentos e
INNER JOIN empresas emp
    ON emp.cnpj_basico = e.cnpj_basico
WHERE
    e.uf = 'SP'
    AND emp.porte = '01'
    AND NOT EXISTS (
        SELECT 1
        FROM exportacao_itens ei
        INNER JOIN exportacoes ex
            ON ex.id = ei.exportacao_id
        WHERE
            ei.cnpj = e.cnpj
            AND ex.status = 'COMPLETED'
            AND ei.exportado_em >= :dataLimite
    );
```

Criar índice:

```sql
CREATE INDEX idx_exportacao_itens_cnpj_data
ON exportacao_itens (cnpj, exportado_em DESC);
```

A implementação deve evitar que exportações simultâneas selecionem os mesmos CNPJs quando o intervalo de exclusão estiver ativo.

Definir uma estratégia de reserva ou serialização dos jobs para garantir consistência.

Não considerar registros de jobs falhos, cancelados ou incompletos como efetivamente exportados.

## 10. Prévia de exportação

Antes de gerar o arquivo, permitir consultar a quantidade de registros encontrados.

### Endpoint

```http
POST /exports/preview
```

Exemplo:

```json
{
  "filters": {
    "uf": "SP",
    "porte": ["01"]
  },
  "excludeExportedWithinDays": 30
}
```

Resposta:

```json
{
  "totalEncontrados": 150000,
  "totalExportadosRecentemente": 40000,
  "totalElegiveis": 110000,
  "competencia": "2026-10"
}
```

Os valores são ilustrativos.

A prévia deverá aplicar exatamente as mesmas regras de filtragem utilizadas na exportação.

Informar que os totais podem mudar caso outra exportação seja concluída antes da execução.

Para consultas muito grandes, avaliar o custo de `COUNT(*)` e permitir execução assíncrona da prévia quando necessário.

## 11. Processamento assíncrono de exportações

Utilizar worker Docker separado para as exportações.

O worker deverá:

- Buscar jobs pendentes.
- Reservar cada job de forma segura.
- Processar os registros por streaming.
- Gerar CSV.
- Salvar o arquivo em volume persistente ou armazenamento compatível com S3.
- Registrar os itens exportados em lotes.
- Atualizar o progresso.
- Concluir o job somente após confirmar a integridade do arquivo e a persistência do histórico.

Implementar uma máquina de estados para impedir transições inválidas.

Prever falhas entre a geração do arquivo e a gravação do histórico.

Garantir que o processamento seja idempotente.

Arquivos parciais não devem ser disponibilizados para download.

As reservas devem ser liberadas em caso de falha ou cancelamento.

## 12. Endpoints de exportação

Implementar:

```http
POST /exports
POST /exports/preview

GET /exports
GET /exports/:id
GET /exports/:id/download

POST /exports/:id/cancel
```

As rotas deverão permitir consultar:

- Status.
- Filtros aplicados.
- Competência utilizada.
- Total de registros.
- Progresso.
- Data de criação.
- Data de conclusão.
- Disponibilidade do arquivo.

## 13. Docker

Utilizar a mesma imagem Docker com processos separados.

Estrutura sugerida:

```text
cnpj-api
   |
   ├── API Container
   |
   ├── Import Worker Container
   |
   ├── Export Worker Container
   |
   └── PostgreSQL Container
```

Utilizar Docker Compose.

Configurar volumes persistentes para:

- PostgreSQL.
- Arquivos de importação, quando necessário.
- Arquivos exportados.

Aplicar limites de recursos aos workers quando apropriado.

Evitar que a importação e a exportação consumam todos os recursos disponíveis para a API.

## 14. Segurança e integridade

Implementar medidas para:

- Proteger endpoints administrativos.
- Validar filtros e parâmetros.
- Evitar SQL Injection.
- Impedir acesso não autorizado aos arquivos exportados.
- Garantir consistência do histórico.
- Evitar duplicação por retentativas.
- Controlar concorrência entre exports.
- Registrar erros.
- Preservar rastreabilidade.
- Configurar retenção e limpeza de arquivos antigos.

Não implementar faturamento ou contratação de módulos nesta primeira versão.

A arquitetura deve permitir adicionar autenticação e segregação do histórico por usuário ou organização futuramente.

## 15. Qualidade

Respeitar os padrões do projeto de referência.

Executar:

- Lint.
- Typecheck.
- Build.
- Migrations.
- Testes existentes ou testes essenciais dos novos casos de uso.

Validar especialmente:

- Importação idempotente.
- Paginação.
- Filtros combinados.
- Cálculo de elegíveis.
- Exclusão de CNPJs exportados recentemente.
- Concorrência entre exportações.
- Cancelamento.
- Falhas durante geração de CSV.
- Reprocessamento de jobs.

## 16. Resultado esperado

Entregar uma API NestJS funcional, preparada para:

1. Importar milhões de registros da Receita Federal.
2. Atualizar periodicamente a base.
3. Consultar empresas e estabelecimentos.
4. Filtrar registros por diferentes critérios.
5. Consultar a quantidade total de resultados.
6. Exportar todos os registros elegíveis.
7. Evitar exportar CNPJs recentemente exportados.
8. Consultar o histórico de exportações.
9. Executar importações e exportações em workers Docker.
10. Evoluir para uma plataforma comercial de dados empresariais.

Priorizar consistência dos dados, desempenho e clareza arquitetural.