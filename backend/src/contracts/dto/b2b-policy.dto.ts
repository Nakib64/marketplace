import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class CommissionBracketDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxAmount?: number | null;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(50)
  ratePercent: number;
}

export class UpdateB2bPolicyDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CommissionBracketDto)
  commissionTiers: CommissionBracketDto[];

  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  sslcommerzMaxLimit: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  milestoneAdvancePercent: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  milestoneDispatchPercent: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  milestoneGrnPercent: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  highValuePayoutThreshold: number;

  @IsString()
  @MaxLength(120)
  escrowBankName: string;

  @IsString()
  @MaxLength(160)
  escrowBankBranch: string;

  @IsString()
  @MaxLength(160)
  escrowBankAccountName: string;

  @IsString()
  @MaxLength(60)
  escrowBankAccountNumber: string;

  @IsString()
  @MaxLength(40)
  escrowBankRoutingNumber: string;

  @IsBoolean()
  requireKybBeforePayout: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(90)
  disputeWindowDays: number;
}
