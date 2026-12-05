import type {
  UploadedFilePayload,
  UploadFolder,
  UploadResult,
} from './uploaded-file.interface.js';

export const UPLOAD_STORAGE_PROVIDER = 'UPLOAD_STORAGE_PROVIDER';

export interface StorageProvider {
  saveBuffer(file: UploadedFilePayload, folder: UploadFolder): Promise<UploadResult>;
  deleteByUrl(relativeUrl: string): Promise<boolean>;
}
