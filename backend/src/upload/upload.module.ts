import { Module } from '@nestjs/common';
import { UploadController } from './controllers/upload.controller.js';
import { DocumentUploadService } from './services/document-upload.service.js';
import { UploadService } from './services/upload.service.js';

@Module({
  controllers: [UploadController],
  providers: [UploadService, DocumentUploadService],
  exports: [UploadService, DocumentUploadService],
})
export class UploadModule {}
