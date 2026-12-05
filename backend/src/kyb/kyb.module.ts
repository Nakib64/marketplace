import { Module } from '@nestjs/common';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UploadModule } from '../upload/upload.module.js';
import { KybController } from './controllers/kyb.controller.js';
import { KybService } from './services/kyb.service.js';

@Module({
  imports: [PrismaModule, UploadModule, OrganizationsModule],
  controllers: [KybController],
  providers: [KybService],
  exports: [KybService],
})
export class KybModule {}
