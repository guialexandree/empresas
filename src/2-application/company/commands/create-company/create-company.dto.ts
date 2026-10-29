import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger'
import { IsNumber, IsOptional, IsString, Matches, Min } from 'class-validator'

export class CreateCompanyDto {
  @ApiProperty() @Matches(/^\d{8}$/) cnpjBasico!: string
  @ApiProperty() @IsString() razaoSocial!: string
  @ApiPropertyOptional() @IsOptional() @IsString() naturezaJuridica?: string
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  qualificacaoResponsavel?: string
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  capitalSocial?: number
  @ApiPropertyOptional() @IsOptional() @IsString() porte?: string
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  enteFederativoResponsavel?: string
}
export class UpdateCompanyDto extends PartialType(
  OmitType(CreateCompanyDto, ['cnpjBasico'] as const),
) {}
