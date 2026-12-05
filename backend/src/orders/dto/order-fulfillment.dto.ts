import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class SubmitDepositProofDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  bankName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  transactionRef: string;

  @IsDateString()
  transferDate: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  amount: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  slipUrl: string;
}

export class VerifyDepositProofDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  rejectionReason?: string;
}

export class CreateShipmentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  carrierName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  trackingNumber: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  vehicleOrWaybill?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  challanUrl?: string;

  @IsOptional()
  @IsDateString()
  estimatedArrival?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  packagePhotos?: string[];
}

export class SubmitGrnDto {
  @IsOptional()
  @IsString()
  shipmentId?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  acceptedQty: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  rejectedQty: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  inspectionPhotos?: string[];
}
