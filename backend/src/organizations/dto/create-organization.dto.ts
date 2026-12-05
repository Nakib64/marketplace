import { OrgType } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateOrganizationDto {
  @IsOptional()
  @IsEnum(OrgType)
  type?: OrgType;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  legalName: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  tradeName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  tradeLicenseNo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  tinNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  binVatNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  factoryAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  annualCapacity?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  bannerUrl?: string;
}
