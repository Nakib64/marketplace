import { QuoteStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class QuoteLineItemInputDto {
  @IsString()
  @IsNotEmpty()
  rfqLineItemId: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  unitPrice: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  moq: number;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class SubmitQuoteDto {
  @IsString()
  @IsNotEmpty()
  rfqId: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  shippingCost: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  vatPercent: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  leadTimeDays: number;

  @IsDateString()
  validUntil: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => QuoteLineItemInputDto)
  lineItems: QuoteLineItemInputDto[];
}

export class RequestRevisionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  revisionReason: string;
}

export class UpdateQuoteStatusDto {
  @IsIn([QuoteStatus.SHORTLISTED, QuoteStatus.REJECTED])
  status: typeof QuoteStatus.SHORTLISTED | typeof QuoteStatus.REJECTED;
}
