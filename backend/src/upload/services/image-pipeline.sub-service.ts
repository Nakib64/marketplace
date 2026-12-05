import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  ProductImageUploadResult,
  UploadedFilePayload,
} from '../interfaces/uploaded-file.interface.js';
import { UploadService } from './upload.service.js';

const STUDIO_PLACEHOLDER_BLUR =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI1MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjUwIiBmaWxsPSIjRjRGM0VGIi8+PC9zdmc+';

@Injectable()
export class ImagePipelineSubService {
  constructor(private readonly uploadService: UploadService) {}

  async saveProductImages(
    files: UploadedFilePayload[],
  ): Promise<ProductImageUploadResult[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one product image file is required.');
    }
    if (files.length > 8) {
      throw new BadRequestException('A maximum of 8 product images can be uploaded per batch.');
    }

    const results: ProductImageUploadResult[] = [];
    for (const file of files) {
      const saved = await this.uploadService.saveImage(file, 'products');
      results.push({
        ...saved,
        thumbnailUrl: saved.url,
        blurDataUrl: STUDIO_PLACEHOLDER_BLUR,
      });
    }
    return results;
  }
}
