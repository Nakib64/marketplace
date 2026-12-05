import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class RfqLineItemInputDto {
  @IsOptional()
  @IsString()
  productId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  itemName: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  skuOrPartNo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  specifications?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  unitOfMeasure: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  targetUnitPrice?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  referenceImageUrl?: string;
}

export class CreateClarificationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  question: string;
}

export class AnswerClarificationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1500)
  answer: string;
}
