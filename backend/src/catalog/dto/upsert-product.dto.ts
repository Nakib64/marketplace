import { Incoterms } from '@prisma/client';
import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PriceTierInputDto, ProductImageInputDto } from './product-nested.dto.js';

export class CreateProductDto {
  @IsString()
  categoryId: string;

  @IsOptional()
  @IsString()
  subCategoryId?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(64)
  sku: string;

  @IsString()
  @MinLength(3)
  @MaxLength(160)
  title: string;

  @IsString()
  @MinLength(2)
  @MaxLength(180)
  materialOrSpec: string;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  shortSummary: string;

  @IsOptional()
  @IsObject()
  specifications?: Record<string, string | number | boolean>;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  unitOfMeasure?: string = 'pcs';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  moq: number;

  @IsOptional()
  @IsBoolean()
  sampleAvailable?: boolean = false;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  samplePrice?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  leadTimeDays?: number = 7;

  @IsOptional()
  @IsEnum(Incoterms)
  incoterms?: Incoterms = Incoterms.EXW;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  specSheetUrl?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => ProductImageInputDto)
  images: ProductImageInputDto[];

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => PriceTierInputDto)
  priceTiers: PriceTierInputDto[];
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}
