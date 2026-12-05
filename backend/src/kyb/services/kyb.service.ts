import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { KybDocStatus, KybStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UploadService } from '../../upload/services/upload.service.js';
import { CreateKybDocumentDto } from '../dto/create-kyb-document.dto.js';

@Injectable()
export class KybService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  async listMyDocuments(organizationId: string) {
    const [organization, documents] = await Promise.all([
      this.prisma.organization.findUnique({
        where: { id: organizationId },
        select: { id: true, kybStatus: true, kybRejectionReason: true },
      }),
      this.prisma.kybDocument.findMany({
        where: { organizationId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    if (!organization) throw new NotFoundException('Organization not found.');
    return { organization, documents };
  }

  async submitDocument(userId: string, organizationId: string, dto: CreateKybDocumentDto) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const org = await tx.organization.findUnique({ where: { id: organizationId } });
      if (!org) throw new NotFoundException('Organization not found.');

      const doc = await tx.kybDocument.create({
        data: {
          organizationId,
          docType: dto.docType,
          title: dto.title.trim(),
          fileUrl: dto.fileUrl.trim(),
          documentNumber: dto.documentNumber?.trim(),
          expiresAt: dto.expiresAt,
          status: KybDocStatus.PENDING,
        },
      });

      if (org.kybStatus === KybStatus.UNVERIFIED || org.kybStatus === KybStatus.REJECTED) {
        await tx.organization.update({
          where: { id: organizationId },
          data: { kybStatus: KybStatus.PENDING_REVIEW, kybRejectionReason: null },
        });
      }

      return doc;
    });
  }

  async deleteDocument(organizationId: string, documentId: string) {
    const doc = await this.prisma.kybDocument.findFirst({
      where: { id: documentId, organizationId },
    });
    if (!doc) throw new NotFoundException('KYB document not found.');
    if (doc.status === KybDocStatus.VERIFIED) {
      throw new BadRequestException('Verified KYB documents cannot be deleted.');
    }

    await this.prisma.kybDocument.delete({ where: { id: documentId } });
    await this.uploadService.deleteFile(doc.fileUrl);
    return { deleted: true, id: documentId };
  }
}
