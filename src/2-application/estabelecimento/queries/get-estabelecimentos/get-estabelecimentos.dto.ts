import { GetEmpresaDto } from '@/2-application/empresa/queries/get-empresa/get-empresa.dto'
import { GetEstabelecimentoDto } from '@/2-application/estabelecimento/queries/get-estabelecimento/get-estabelecimento.dto'
import { EstabelecimentoEntity } from '@/3-infra/database/typeorm/entities/estabelecimento.entity'

export class GetEstabelecimentosDto extends GetEstabelecimentoDto {
  company!: GetEmpresaDto

  override mapTo(entity: EstabelecimentoEntity): this {
    super.mapTo(entity)
    this.company = new GetEmpresaDto().mapTo(entity.company!)
    return this
  }
}
