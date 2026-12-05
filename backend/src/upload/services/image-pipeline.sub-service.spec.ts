import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ImagePipelineSubService } from './image-pipeline.sub-service.js';
import { UploadService } from './upload.service.js';

describe('ImagePipelineSubService', () => {
  const uploadService = new UploadService();
  const pipeline = new ImagePipelineSubService(uploadService);

  it('rejects empty batch or batches exceeding 8 product images', async () => {
    await expect(pipeline.saveProductImages([])).rejects.toThrow(BadRequestException);
    const nine = Array.from({ length: 9 }, (_, i) => ({
      fieldname: 'files',
      originalname: `img-${i}.png`,
      encoding: '7bit',
      mimetype: 'image/png',
      size: 64,
      buffer: Buffer.alloc(64),
    }));
    await expect(pipeline.saveProductImages(nine)).rejects.toThrow(BadRequestException);
  });

  it('stores valid batch into products folder and returns blurDataUrl', async () => {
    const saved = await pipeline.saveProductImages([
      {
        fieldname: 'files',
        originalname: 'kraft-studio.webp',
        encoding: '7bit',
        mimetype: 'image/webp',
        size: 128,
        buffer: Buffer.alloc(128),
      },
    ]);

    expect(saved[0].folder).toBe('products');
    expect(saved[0].blurDataUrl).toContain('data:image/svg+xml;base64,');
    await uploadService.deleteFile(saved[0].url);
  });
});
