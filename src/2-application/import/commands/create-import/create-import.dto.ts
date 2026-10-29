import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator'

export class ImportFileDto {
  @ApiProperty({ enum: ['companies', 'establishments'] })
  @IsIn(['companies', 'establishments'])
  type!: 'companies' | 'establishments'

  @ApiProperty()
  @IsString()
  location!: string
}

export class CreateImportDto {
  @ApiProperty({ example: '2026-10' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
  competencia!: string

  @ApiProperty({ type: [ImportFileDto] })
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => ImportFileDto)
  files!: ImportFileDto[]
}
