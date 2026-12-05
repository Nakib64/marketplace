import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { DocumentUploadService } from './document-upload.service.js';
import { UploadService } from './upload.service.js';

describe('DocumentUploadService', () => {
  let docService: DocumentUploadService;

  beforeEach(() => {
    docService = new DocumentUploadService(new UploadService());
  });

  it('rejects files whose binary header does not match declared MIME type', async () => {
    await expect(
      docService.saveDocument({
        fieldname: 'file',
        originalname: 'fake.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: 120,
        buffer: Buffer.from('MZ-executable-spoof'),
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('validates and saves authentic PDF payload into kyb folder', async () => {
    const uploadService = new UploadService();
    const doc = new DocumentUploadService(uploadService);

    const saved = await doc.saveDocument(
      {
        fieldname: 'file',
        originalname: 'tin-cert.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: 256,
        buffer: Buffer.from('%PDF-1.7 mock content'),
      },
      'kyb',
    );

    expect(saved.folder).toBe('kyb');
    expect(saved.url).toMatch(/^\/uploads\/kyb\/.*-tin-cert\.pdf$/);
    await uploadService.deleteFile(saved.url);
  });
});
