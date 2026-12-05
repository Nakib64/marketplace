import { Module } from '@nestjs/common';
import { UploadController } from './controllers/upload.controller.js';
import { UPLOAD_STORAGE_PROVIDER } from './interfaces/upload-storage.interface.js';
import { DocumentUploadService } from './services/document-upload.service.js';
import { ImagePipelineSubService } from './services/image-pipeline.sub-service.js';
import { LocalStorageProvider } from './services/local-storage.provider.js';
import { S3StorageProvider } from './services/s3-storage.provider.js';
import { UploadService } from './services/upload.service.js';

@Module({
  controllers: [UploadController],
  providers: [
    LocalStorageProvider,
    S3StorageProvider,
    {
      provide: UPLOAD_STORAGE_PROVIDER,
      useFactory: (local: LocalStorageProvider, s3: S3StorageProvider) =>
        process.env.UPLOAD_STORAGE_DRIVER === 's3' && process.env.S3_BUCKET ? s3 : local,
      inject: [LocalStorageProvider, S3StorageProvider],
    },
    UploadService,
    DocumentUploadService,
    ImagePipelineSubService,
  ],
  exports: [UploadService, DocumentUploadService, ImagePipelineSubService],
})
export class UploadModule {}
