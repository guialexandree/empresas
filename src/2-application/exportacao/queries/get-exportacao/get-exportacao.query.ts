import { NotFoundException } from '@nestjs/common'
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ExportacaoEntity } from '@/3-infra/database/typeorm/entities/exportacao.entity'
import { StatusExportacao } from '@/1-domain/models/status-exportacao.enum'
export class GetExportacaoQuery {
  constructor(public readonly id: string) {}
}
@QueryHandler(GetExportacaoQuery)
export class GetExportacaoQueryHandler implements IQueryHandler<GetExportacaoQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetExportacaoQuery) {
    const row = await this.uow.manager
      .getRepository(ExportacaoEntity)
      .findOneBy({ id: query.id })
    if (!row) throw new NotFoundException('Exportação não encontrada')
    return {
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
    }
  }
}
