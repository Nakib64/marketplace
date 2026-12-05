import { OrgRole } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';

export class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(OrgRole)
  orgRole: OrgRole;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  approvalLimit?: number;
}

export class UpdateMemberDto {
  @IsOptional()
  @IsEnum(OrgRole)
  orgRole?: OrgRole;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  approvalLimit?: number | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
