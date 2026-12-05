import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { KybDocStatus, KybDocType, KybStatus } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KybService } from './services/kyb.service.js';

describe('KybService', () => {
  let service: KybService;
  let prismaMock: any;
  let uploadMock: any;

  beforeEach(() => {
    prismaMock = {
      organization: { findUnique: vi.fn(), update: vi.fn() },
      organizationMember: { findUnique: vi.fn() },
      kybDocument: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        delete: vi.fn(),
      },
      runWithRlsContext: vi.fn(async (_ctx, fn) => fn(prismaMock)),
    };
    uploadMock = { deleteFile: vi.fn().mockResolvedValue(true) };
    service = new KybService(prismaMock, uploadMock);
  });

  it('transitions UNVERIFIED organization to PENDING_REVIEW on document upload', async () => {
    prismaMock.organization.findUnique.mockResolvedValueOnce({
      id: 'org-1',
      kybStatus: KybStatus.UNVERIFIED,
    });
    prismaMock.kybDocument.create.mockResolvedValueOnce({
      id: 'doc-1',
      docType: KybDocType.TRADE_LICENSE,
      status: KybDocStatus.PENDING,
    });

    const doc = await service.submitDocument('u-1', 'org-1', {
      docType: KybDocType.TRADE_LICENSE,
      title: 'DNCC Trade License 2026',
      fileUrl: '/uploads/kyb/trade-license.pdf',
      documentNumber: 'TRAD/DNCC/102938',
    });

    expect(doc.status).toBe(KybDocStatus.PENDING);
    expect(prismaMock.organization.update).toHaveBeenCalledWith({
      where: { id: 'org-1' },
      data: { kybStatus: KybStatus.PENDING_REVIEW, kybRejectionReason: null },
    });
  });

  it('prevents deleting VERIFIED documents and cleans up unverified files', async () => {
    prismaMock.kybDocument.findFirst.mockResolvedValueOnce({
      id: 'doc-v',
      status: KybDocStatus.VERIFIED,
      fileUrl: '/uploads/kyb/verified.pdf',
    });
    await expect(service.deleteDocument('org-1', 'doc-v')).rejects.toThrow(BadRequestException);

    prismaMock.kybDocument.findFirst.mockResolvedValueOnce({
      id: 'doc-p',
      status: KybDocStatus.PENDING,
      fileUrl: '/uploads/kyb/pending.pdf',
    });
    const res = await service.deleteDocument('org-1', 'doc-p');
    expect(res.deleted).toBe(true);
    expect(uploadMock.deleteFile).toHaveBeenCalledWith('/uploads/kyb/pending.pdf');
  });

  it('blocks unauthorized users and path traversal on KYB file download, allowing members and admins', async () => {
    prismaMock.kybDocument.findUnique.mockResolvedValue({
      id: 'doc-1',
      organizationId: 'org-1',
      fileUrl: '/uploads/kyb/test-kyb-spec.pdf',
    });
    prismaMock.organizationMember.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.getAuthorizedDocumentFile({ id: 'outsider', userType: 'USER' }, 'doc-1'),
    ).rejects.toThrow(ForbiddenException);

    const kybDir = path.resolve(process.cwd(), 'uploads', 'kyb');
    fs.mkdirSync(kybDir, { recursive: true });
    const tempFile = path.join(kybDir, 'test-kyb-spec.pdf');
    fs.writeFileSync(tempFile, '%PDF-1.4 test');
    try {
      const adminFile = await service.getAuthorizedDocumentFile(
        { id: 'admin-1', userType: 'ADMIN' },
        'doc-1',
      );
      expect(adminFile.filename).toBe('test-kyb-spec.pdf');

      prismaMock.kybDocument.findUnique.mockResolvedValueOnce({
        id: 'doc-evil',
        organizationId: 'org-1',
        fileUrl: '/uploads/kyb/../../.env',
      });
      await expect(
        service.getAuthorizedDocumentFile({ id: 'admin-1', userType: 'ADMIN' }, 'doc-evil'),
      ).rejects.toThrow(ForbiddenException);
    } finally {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
    }
  });
});
