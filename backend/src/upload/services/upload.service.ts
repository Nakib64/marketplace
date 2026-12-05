import { BadRequestException, Inject, Injectable, Optional } from '@nestjs/common';
import {
  UPLOAD_STORAGE_PROVIDER,
  type StorageProvider,
} from '../interfaces/upload-storage.interface.js';
import type {
  UploadedFilePayload,
  UploadFolder,
  UploadResult,
} from '../interfaces/uploaded-file.interface.js';
import { LocalStorageProvider } from './local-storage.provider.js';

@Injectable()
export class UploadService {
  private readonly maxImageSize = 10 * 1024 * 1024;
  private readonly allowedImageMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
  ];
  private readonly storage: StorageProvider;

  constructor(
    @Optional()
    @Inject(UPLOAD_STORAGE_PROVIDER)
    storage?: StorageProvider,
  ) {
    this.storage = storage ?? new LocalStorageProvider();
  }

  validateImage(file: UploadedFilePayload) {
    if (!file || !file.buffer) {
      throw new BadRequestException('No image file provided.');
    }
    if (file.size > this.maxImageSize) {
      throw new BadRequestException('Image size exceeds maximum limit of 10MB.');
    }
    if (!this.allowedImageMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type "${file.mimetype}". Allowed image formats: JPEG, PNG, WebP, GIF, SVG.`,
      );
    }
  }

  async saveImage(
    file: UploadedFilePayload,
    folder: UploadFolder = 'media',
  ): Promise<UploadResult> {
    this.validateImage(file);
    return this.writeToFolder(file, folder);
  }

  async writeToFolder(
    file: UploadedFilePayload,
    folder: UploadFolder = 'media',
  ): Promise<UploadResult> {
    return this.storage.saveBuffer(file, folder);
  }

  async deleteFile(relativeUrl: string): Promise<boolean> {
    return this.storage.deleteByUrl(relativeUrl);
  }
}
