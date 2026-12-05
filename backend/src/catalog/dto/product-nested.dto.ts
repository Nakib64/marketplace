import { ProductAngleTag } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class ProductImageInputDto {
  @IsString()
  @MaxLength(400)
  imageUrl: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  thumbnailUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  blurDataUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  altText?: string;

  @IsOptional()
  @IsEnum(ProductAngleTag)
  angleTag?: ProductAngleTag = ProductAngleTag.STUDIO;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number = 0;
}

export class PriceTierInputDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minQty: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxQty?: number | null;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  unitPrice: number;
}
