import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateBankAccountDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  bankName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  branchName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  accountTitle: string;

  @IsString()
  @MinLength(6)
  @MaxLength(40)
  accountNumber: string;

  @IsString()
  @MinLength(4)
  @MaxLength(20)
  routingNumber: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class QuerySuppliersDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  kybOnly?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 12;
}
