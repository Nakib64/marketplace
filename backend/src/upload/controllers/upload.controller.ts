import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { UploadDocumentQueryDto, UploadImageQueryDto } from '../dto/upload-image.dto.js';
import type {
  UploadedFilePayload,
  UploadResult,
} from '../interfaces/uploaded-file.interface.js';
import { DocumentUploadService } from '../services/document-upload.service.js';
import { UploadService } from '../services/upload.service.js';

@Controller('upload')
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly documentUploadService: DocumentUploadService,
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
}
