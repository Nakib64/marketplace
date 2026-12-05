import { Incoterms, RfqStatus, RfqVisibility } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { RfqLineItemInputDto } from './rfq-line-item.dto.js';

export class CreateRfqDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  subCategoryId?: string;

  @IsOptional()
  @IsEnum(RfqVisibility)
  visibility?: RfqVisibility;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  invitedSupplierOrgIds?: string[];

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  deliveryCity: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  deliveryAddress: string;

  @IsOptional()
  @IsEnum(Incoterms)
  incoterms?: Incoterms;

  @IsDateString()
  bidDeadline: string;

  @IsDateString()
  deliveryDeadline: string;

  @IsOptional()
  @IsBoolean()
  isSealedBid?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  preferredPaymentTerms?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  attachmentUrls?: string[];

  @IsOptional()
  @IsEnum(RfqStatus)
  status?: RfqStatus;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => RfqLineItemInputDto)
  lineItems: RfqLineItemInputDto[];
}

export class UpdateRfqStatusDto {
  @IsEnum(RfqStatus)
  status: RfqStatus;
}
