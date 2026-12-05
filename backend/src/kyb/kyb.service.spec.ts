import { BadRequestException } from '@nestjs/common';
import { KybDocStatus, KybDocType, KybStatus } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KybService } from './services/kyb.service.js';

describe('KybService', () => {
  let service: KybService;
  let prismaMock: any;
  let uploadMock: any;

  beforeEach(() => {
    prismaMock = {
      organization: { findUnique: vi.fn(), update: vi.fn() },
      kybDocument: {
        findMany: vi.fn(),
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
});
