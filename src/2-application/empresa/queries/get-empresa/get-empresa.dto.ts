import { EmpresaEntity } from '@/3-infra/database/typeorm/entities/empresa.entity'

export class GetEmpresaDto {
  cnpjBasico!: string
  razaoSocial!: string
  naturezaJuridica!: string | null
  qualificacaoResponsavel!: string | null
  capitalSocial!: number | null
  porte!: string | null
  enteFederativoResponsavel!: string | null

  mapTo(entity: EmpresaEntity): this {
    this.cnpjBasico = entity.cnpjBasico
    this.razaoSocial = entity.razaoSocial
    this.naturezaJuridica = entity.naturezaJuridica
    this.qualificacaoResponsavel = entity.qualificacaoResponsavel
    this.capitalSocial =
      entity.capitalSocial === null ? null : Number(entity.capitalSocial)
    this.porte = entity.porte
    this.enteFederativoResponsavel = entity.enteFederativoResponsavel
    return this
  }
}
