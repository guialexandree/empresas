import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger'
import { IsEmail, IsOptional, IsString, Matches } from 'class-validator'

export class CreateEstablishmentDto {
  @ApiProperty() @Matches(/^\d{8}$/) cnpjBasico!: string
  @ApiProperty() @Matches(/^\d{4}$/) cnpjOrdem!: string
  @ApiProperty() @Matches(/^\d{2}$/) cnpjDv!: string
  @ApiProperty() @Matches(/^\d{14}$/) cnpj!: string
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  identificadorMatrizFilial?: string
  @ApiPropertyOptional() @IsOptional() @IsString() nomeFantasia?: string
  @ApiPropertyOptional() @IsOptional() @IsString() situacaoCadastral?: string
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSituacaoCadastral?: string
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivoSituacaoCadastral?: string
  @ApiPropertyOptional() @IsOptional() @IsString() nomeCidadeExterior?: string
  @ApiPropertyOptional() @IsOptional() @IsString() pais?: string
  @ApiPropertyOptional() @IsOptional() @IsString() dataInicioAtividade?: string
  @ApiPropertyOptional() @IsOptional() @IsString() cnaeFiscalPrincipal?: string
  @ApiPropertyOptional() @IsOptional() @IsString() cnaeFiscalSecundaria?: string
  @ApiPropertyOptional() @IsOptional() @IsString() tipoLogradouro?: string
  @ApiPropertyOptional() @IsOptional() @IsString() logradouro?: string
  @ApiPropertyOptional() @IsOptional() @IsString() numero?: string
  @ApiPropertyOptional() @IsOptional() @IsString() complemento?: string
  @ApiPropertyOptional() @IsOptional() @IsString() bairro?: string
  @ApiPropertyOptional() @IsOptional() @IsString() cep?: string
  @ApiPropertyOptional() @IsOptional() @IsString() uf?: string
  @ApiPropertyOptional() @IsOptional() @IsString() municipio?: string
  @ApiPropertyOptional() @IsOptional() @IsString() ddd1?: string
  @ApiPropertyOptional() @IsOptional() @IsString() telefone1?: string
  @ApiPropertyOptional() @IsOptional() @IsString() ddd2?: string
  @ApiPropertyOptional() @IsOptional() @IsString() telefone2?: string
  @ApiPropertyOptional() @IsOptional() @IsString() dddFax?: string
  @ApiPropertyOptional() @IsOptional() @IsString() fax?: string
  @ApiPropertyOptional() @IsOptional() @IsEmail() correioEletronico?: string
  @ApiPropertyOptional() @IsOptional() @IsString() situacaoEspecial?: string
  @ApiPropertyOptional() @IsOptional() @IsString() dataSituacaoEspecial?: string
}

export class UpdateEstablishmentDto extends PartialType(
  OmitType(CreateEstablishmentDto, [
    'cnpjBasico',
    'cnpjOrdem',
    'cnpjDv',
    'cnpj',
  ] as const),
) {}
