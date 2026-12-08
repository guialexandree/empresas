import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
export class GetExportacoesQuery {}
@QueryHandler(GetExportacoesQuery)
export class GetExportacoesQueryHandler implements IQueryHandler<GetExportacoesQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute() {
    const rows = await this.uow.manager.getRepository(ExportacaoEntity).find({
      select: {
        id: true,
        status: true,
        filtros: true,
        formato: true,
        colunas: true,
        limiteRegistros: true,
        competencia: true,
        totalRegistros: true,
        progresso: true,
        arquivo: true,
        criadaEm: true,
        iniciadaEm: true,
        finalizadaEm: true,
        erro: true,
      },
      order: { criadaEm: 'DESC' },
      take: 100,
    })
    return rows.map((row) => ({
      id: row.id,
      status: row.status,
      filtros: row.filtros,
      formato: row.formato,
      colunas: row.colunas,
      limite_registros: row.limiteRegistros,
      competencia: row.competencia,
      total_registros:
        row.status === StatusExportacao.COMPLETED
          ? Number(row.totalRegistros)
          : null,
      progresso: row.progresso,
      arquivo_disponivel:
        row.arquivo !== null && row.status === StatusExportacao.COMPLETED,
      criada_em: row.criadaEm,
      iniciada_em: row.iniciadaEm,
      finalizada_em: row.finalizadaEm,
      erro: row.erro,
    }))
  }
}
