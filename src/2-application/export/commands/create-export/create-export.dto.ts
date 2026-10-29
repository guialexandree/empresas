import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator'
import { CatalogFiltersDto } from '@/2-application/shared/queries/catalog-query.dto'

export class PreviewExportDto {
  @ApiProperty({ type: CatalogFiltersDto })
  @IsObject()
  @ValidateNested()
  @Type(() => CatalogFiltersDto)
  filters!: CatalogFiltersDto

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(36500)
  excludeExportedWithinDays?: number
}

export class CreateExportDto extends PreviewExportDto {
  @ApiProperty({ enum: ['CSV'] })
  @IsIn(['CSV'])
  format!: 'CSV'

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  columns?: string[]
}
