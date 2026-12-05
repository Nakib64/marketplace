import { Injectable } from '@nestjs/common';
import { RfqStatus } from '@prisma/client';
import type { CreateRfqDto } from '../dto/create-rfq.dto.js';
import type { AnswerClarificationDto, CreateClarificationDto } from '../dto/rfq-line-item.dto.js';
import type { SearchRfqsDto } from '../dto/search-rfqs.dto.js';
import { RfqCreationSubService } from './rfq-creation-sub.service.js';
import { RfqSearchSubService } from './rfq-search-sub.service.js';

@Injectable()
export class RfqsService {
  constructor(
    private readonly creationSub: RfqCreationSubService,
    private readonly searchSub: RfqSearchSubService,
  ) {}

  searchPublicRfqs(dto: SearchRfqsDto) {
    return this.searchSub.searchPublicRfqs(dto);
  }

  getRfqDetail(slugOrId: string, verifiedUserId?: string, requestedOrgId?: string) {
    return this.searchSub.getRfqDetail(slugOrId, verifiedUserId, requestedOrgId);
  }

  listBuyerRfqs(buyerOrgId: string) {
    return this.searchSub.listBuyerRfqs(buyerOrgId);
  }

  createRfq(buyerOrgId: string, userId: string, dto: CreateRfqDto) {
    return this.creationSub.createRfq(buyerOrgId, userId, dto);
  }

  updateRfqStatus(buyerOrgId: string, rfqId: string, status: RfqStatus) {
    return this.creationSub.updateRfqStatus(buyerOrgId, rfqId, status);
  }

  askClarification(rfqId: string, supplierOrgId: string, userId: string, dto: CreateClarificationDto) {
    return this.creationSub.askClarification(rfqId, supplierOrgId, userId, dto);
  }

  answerClarification(
    buyerOrgId: string,
    rfqId: string,
    clarificationId: string,
    userId: string,
    dto: AnswerClarificationDto,
  ) {
    return this.creationSub.answerClarification(buyerOrgId, rfqId, clarificationId, userId, dto);
  }
}
