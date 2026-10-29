import { ApiPropertyOptional, IntersectionType } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsBoolean, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { PaginationQueryFilters } from '@/3-infra/interfaces/pagination-query.filters'

export class CatalogFiltersDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cnpj?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cnpjBasico?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  razaoSocial?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nomeFantasia?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  porte?: string | string[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  uf?: string | string[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  municipio?: string | string[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  situacaoCadastral?: string | string[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  cnaeFiscalPrincipal?: string | string[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  identificadorMatrizFilial?: string | string[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataAberturaInicial?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataAberturaFinal?: string

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? Number(value) : value))
  @IsNumber()
  @Min(0)
  capitalSocialMinimo?: number

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? Number(value) : value))
  @IsNumber()
  @Min(0)
  capitalSocialMaximo?: number

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  possuiTelefone?: boolean

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  possuiEmail?: boolean
}

export class GetCatalogQueryDto extends IntersectionType(
  CatalogFiltersDto,
  PaginationQueryFilters,
) {}
