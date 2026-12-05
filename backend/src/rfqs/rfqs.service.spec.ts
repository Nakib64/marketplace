import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { RfqCreationSubService } from './services/rfq-creation-sub.service.js';
import { RfqSearchSubService } from './services/rfq-search-sub.service.js';
import { parseBoqCsv } from './utils/rfq-csv-parser.util.js';

describe('parseBoqCsv & RfqsModule', () => {
  it('parses quoted CSV columns and strips spreadsheet formula prefixes', () => {
    const csv = [
      'itemName,skuOrPartNo,specifications,quantity,unitOfMeasure,targetUnitPrice',
      '"Kraft Carton, 5-Ply",=SKU-1,"350 GSM, BC Flute",500,pc,48.5',
    ].join('\n');

    const rows = parseBoqCsv(csv);
    expect(rows).toEqual([
      {
        itemName: 'Kraft Carton, 5-Ply',
        skuOrPartNo: 'SKU-1',
        specifications: '350 GSM, BC Flute',
        quantity: 500,
        unitOfMeasure: 'pc',
        targetUnitPrice: 48.5,
      },
    ]);
  });

  it('rejects RFQ when delivery deadline precedes bid deadline', async () => {
    const prisma: any = { catalogProduct: { count: vi.fn() }, rfq: { create: vi.fn() } };
    const service = new RfqCreationSubService(prisma);
    const futureBid = new Date(Date.now() + 86400_000).toISOString();
    const earlierDelivery = new Date(Date.now() + 3600_000).toISOString();

    await expect(
      service.createRfq('org-buyer', 'user-1', {
        title: 'Test Packaging Tender',
        deliveryCity: 'Dhaka',
        deliveryAddress: 'Banani Road 11',
        bidDeadline: futureBid,
        deliveryDeadline: earlierDelivery,
        lineItems: [{ itemName: 'Kraft Box', quantity: 500, unitOfMeasure: 'pc' }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks uninvited suppliers from viewing DIRECT_INVITE RFQs', async () => {
    const prisma: any = {
      rfq: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'rfq-1',
          buyerOrgId: 'org-buyer',
          visibility: 'DIRECT_INVITE',
          invitedSupplierOrgIds: ['org-allowed'],
          _count: { quotes: 0 },
        }),
      },
    };
    const search = new RfqSearchSubService(prisma);
    await expect(search.getRfqDetail('rfq-1', 'org-intruder')).rejects.toThrow(ForbiddenException);
  });
});
