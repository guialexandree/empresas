import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
export class GetImportacoesQuery {}
@QueryHandler(GetImportacoesQuery)
export class GetImportacoesQueryHandler implements IQueryHandler<GetImportacoesQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute() {
    const rows = await this.uow.manager.getRepository(ImportacaoEntity).find({
      select: {
        id: true,
        competencia: true,
        status: true,
        progresso: true,
        totalEmpresas: true,
        totalEstabelecimentos: true,
        erro: true,
        criadaEm: true,
        iniciadaEm: true,
        finalizadaEm: true,
      },
      order: { criadaEm: 'DESC' },
      take: 100,
    })
    return rows.map((row) => ({
      id: row.id,
      competencia: row.competencia,
      status: row.status,
      progresso: row.progresso,
      total_empresas: row.totalEmpresas,
      total_estabelecimentos: row.totalEstabelecimentos,
      erro: row.erro,
      criada_em: row.criadaEm,
      iniciada_em: row.iniciadaEm,
      finalizada_em: row.finalizadaEm,
    }))
  }
}
