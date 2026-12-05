import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  UploadedFilePayload,
  UploadFolder,
  UploadResult,
} from '../interfaces/uploaded-file.interface.js';
import { UploadService } from './upload.service.js';

@Injectable()
export class DocumentUploadService {
  private readonly maxDocSize = 15 * 1024 * 1024;
  private readonly allowedDocMimes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  constructor(private readonly uploadService: UploadService) {}

  private hasValidSignature(file: UploadedFilePayload): boolean {
    const buf = file.buffer;
    if (file.mimetype === 'application/pdf') {
      return buf.subarray(0, 4).toString('ascii') === '%PDF';
    }
    if (file.mimetype === 'image/png') {
      return buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (file.mimetype === 'image/jpeg') {
      return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (file.mimetype === 'image/webp') {
      return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    }
    return false;
  }

  validateDocument(file: UploadedFilePayload) {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('No document file provided.');
    }
    if (file.size > this.maxDocSize) {
      throw new BadRequestException('Document size exceeds maximum limit of 15MB.');
    }
    if (!this.allowedDocMimes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Unsupported document type "${file.mimetype}". Allowed: PDF, JPEG, PNG, WebP.`,
      );
    }
    if (!this.hasValidSignature(file)) {
      throw new BadRequestException('Document binary header does not match declared MIME type.');
    }
  }

  async saveDocument(
    file: UploadedFilePayload,
    folder: Extract<UploadFolder, 'kyb' | 'organizations' | 'media' | 'specs'> = 'kyb',
  ): Promise<UploadResult> {
    this.validateDocument(file);
    return this.uploadService.writeToFolder(file, folder);
  }
}
