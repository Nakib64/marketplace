import { IsEnum, IsOptional } from 'class-validator';
import type { UploadFolder } from '../interfaces/uploaded-file.interface.js';

export const ALL_UPLOAD_FOLDERS = [
  'portfolio',
  'certificates',
  'avatars',
  'chat',
  'media',
  'kyb',
  'organizations',
  'products',
  'specs',
] as const;

export class UploadImageQueryDto {
  @IsOptional()
  @IsEnum(ALL_UPLOAD_FOLDERS, {
    message:
      'folder must be one of: portfolio, certificates, avatars, chat, media, kyb, organizations, products, specs',
  })
  folder?: UploadFolder = 'media';
}

export class UploadDocumentQueryDto {
  @IsOptional()
  @IsEnum(['kyb', 'organizations', 'media', 'specs'] as const, {
    message: 'folder must be one of: kyb, organizations, media, specs',
  })
  folder?: Extract<UploadFolder, 'kyb' | 'organizations' | 'media' | 'specs'> = 'kyb';
}
