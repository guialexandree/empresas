import { IQueryHandler, QueryHandler } from '@nestjs/cqrs'
import { NotFoundException } from '@nestjs/common'
import { IUnitOfWork } from '@/3-infra/database/unit-of-work'
import { ImportacaoEntity } from '@/3-infra/database/typeorm/entities/importacao.entity'
export class GetImportacaoQuery {
  constructor(public readonly id: string) {}
}
@QueryHandler(GetImportacaoQuery)
export class GetImportacaoQueryHandler implements IQueryHandler<GetImportacaoQuery> {
  constructor(private readonly uow: IUnitOfWork) {}
  async execute(query: GetImportacaoQuery) {
    const row = await this.uow.manager
      .getRepository(ImportacaoEntity)
      .findOneBy({ id: query.id })
    if (!row) throw new NotFoundException('Importação não encontrada')
    return {
      id: row.id,
      competencia: row.competencia,
      status: row.status,
      arquivos: row.arquivos,
      arquivos_concluidos: row.arquivosConcluidos,
      progresso: row.progresso,
      total_empresas: row.totalEmpresas,
      total_estabelecimentos: row.totalEstabelecimentos,
      erro: row.erro,
      tentativas: row.tentativas,
      cancelar: row.cancelar,
      criada_em: row.criadaEm,
      iniciada_em: row.iniciadaEm,
      atualizada_em: row.atualizadaEm,
      finalizada_em: row.finalizadaEm,
    }
  }
}
