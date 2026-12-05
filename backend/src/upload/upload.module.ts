import { Module } from '@nestjs/common';
import { UploadController } from './controllers/upload.controller.js';
import { UPLOAD_STORAGE_PROVIDER } from './interfaces/upload-storage.interface.js';
import { DocumentUploadService } from './services/document-upload.service.js';
import { ImagePipelineSubService } from './services/image-pipeline.sub-service.js';
import { LocalStorageProvider } from './services/local-storage.provider.js';
import { UploadService } from './services/upload.service.js';

@Module({
  controllers: [UploadController],
  providers: [
    LocalStorageProvider,
    { provide: UPLOAD_STORAGE_PROVIDER, useExisting: LocalStorageProvider },
    UploadService,
    DocumentUploadService,
    ImagePipelineSubService,
  ],
  exports: [UploadService, DocumentUploadService, ImagePipelineSubService],
})
export class UploadModule {}
