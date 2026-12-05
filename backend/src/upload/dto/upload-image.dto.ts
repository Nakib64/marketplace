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
] as const;

export class UploadImageQueryDto {
  @IsOptional()
  @IsEnum(ALL_UPLOAD_FOLDERS, {
    message:
      'folder must be one of: portfolio, certificates, avatars, chat, media, kyb, organizations',
  })
  folder?: UploadFolder = 'media';
}

export class UploadDocumentQueryDto {
  @IsOptional()
  @IsEnum(['kyb', 'organizations', 'media'] as const, {
    message: 'folder must be one of: kyb, organizations, media',
  })
  folder?: Extract<UploadFolder, 'kyb' | 'organizations' | 'media'> = 'kyb';
}
