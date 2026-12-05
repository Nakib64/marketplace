import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { UploadDocumentQueryDto, UploadImageQueryDto } from '../dto/upload-image.dto.js';
import type {
  ProductImageUploadResult,
  UploadedFilePayload,
  UploadResult,
} from '../interfaces/uploaded-file.interface.js';
import { DocumentUploadService } from '../services/document-upload.service.js';
import { ImagePipelineSubService } from '../services/image-pipeline.sub-service.js';
import { UploadService } from '../services/upload.service.js';

@Controller('upload')
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly documentUploadService: DocumentUploadService,
    private readonly imagePipeline: ImagePipelineSubService,
  ) {}

  @Post('image')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @CurrentUser('id') _userId: string,
    @UploadedFile() file: UploadedFilePayload,
    @Query() query: UploadImageQueryDto,
  ): Promise<UploadResult> {
    return this.uploadService.saveImage(file, query.folder || 'media');
  }

  @Post('product-images')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 8))
  async uploadProductImages(
    @CurrentUser('id') _userId: string,
    @UploadedFiles() files: UploadedFilePayload[],
  ): Promise<ProductImageUploadResult[]> {
    return this.imagePipeline.saveProductImages(files);
  }

  @Post('document')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @CurrentUser('id') _userId: string,
    @UploadedFile() file: UploadedFilePayload,
    @Query() query: UploadDocumentQueryDto,
  ): Promise<UploadResult> {
    return this.documentUploadService.saveDocument(file, query.folder || 'kyb');
  }

  @Post('spec-sheet')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  async uploadSpecSheet(
    @CurrentUser('id') _userId: string,
    @UploadedFile() file: UploadedFilePayload,
  ): Promise<UploadResult> {
    return this.documentUploadService.saveDocument(file, 'specs');
  }
}
