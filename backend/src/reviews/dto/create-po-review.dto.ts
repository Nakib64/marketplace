import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreatePoReviewDto {
  @IsString()
  @IsNotEmpty()
  purchaseOrderId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  qualityRating: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  deliveryRating: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  communicationRating: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  documentationRating: number;

  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  feedback: string;
}
