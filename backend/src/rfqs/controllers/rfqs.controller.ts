import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Public } from '../../auth/decorators/public.decorator.js';
import { ACCESS_TOKEN_COOKIE } from '../../auth/utils/cookie.util.js';
import { CurrentOrg } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { CreateClarificationDto } from '../dto/rfq-line-item.dto.js';
import { SearchRfqsDto } from '../dto/search-rfqs.dto.js';
import { RfqsService } from '../services/rfqs.service.js';

@Controller('rfqs')
export class RfqsController {
  constructor(
    private readonly rfqsService: RfqsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Get()
  search(@Query() query: SearchRfqsDto) {
    return this.rfqsService.searchPublicRfqs(query);
  }

  @Public()
  @Get(':slugOrId')
  async getDetail(@Param('slugOrId') slugOrId: string, @Req() req: Request) {
    const cookieToken = req.cookies?.[ACCESS_TOKEN_COOKIE];
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const token = cookieToken || bearerToken;

    let verifiedUserId: string | undefined;
    if (token) {
      try {
        const secret =
          this.configService.get<string>('JWT_ACCESS_SECRET') ||
          this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');
        const payload: any = await this.jwtService.verifyAsync(token, { secret });
        if (payload?.sub && payload?.userType !== 'ADMIN') {
          verifiedUserId = payload.sub;
        }
      } catch {
        verifiedUserId = undefined;
      }
    }

    const headerOrg = req.headers['x-organization-id'];
    const requestedOrgId = Array.isArray(headerOrg) ? headerOrg[0] : headerOrg;
    return this.rfqsService.getRfqDetail(slugOrId, verifiedUserId, requestedOrgId);
  }

  @Post(':id/clarifications')
  @UseGuards(OrgMemberGuard)
  askClarification(
    @Param('id') rfqId: string,
    @CurrentOrg('organizationId') orgId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateClarificationDto,
  ) {
    return this.rfqsService.askClarification(rfqId, orgId, userId, dto);
  }
}
