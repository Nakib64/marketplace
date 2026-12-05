import { KybDocType } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateKybDocumentDto {
  @IsEnum(KybDocType)
  docType: KybDocType;

  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title: string;

  @IsString()
  @MinLength(5)
  @MaxLength(400)
  fileUrl: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  documentNumber?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  expiresAt?: Date;
}
