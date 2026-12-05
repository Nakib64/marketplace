import {
  Controller,
  ForbiddenException,
  Get,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { Public } from '../../auth/decorators/public.decorator.js';
import { ACCESS_TOKEN_COOKIE } from '../../auth/utils/cookie.util.js';
import { SearchJobsDto } from '../dto/search-jobs.dto.js';
import { JobsSearchService } from '../services/jobs-search.service.js';

@Public()
@Controller('jobs')
export class JobsSearchController {
  constructor(
    private readonly jobsSearchService: JobsSearchService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async searchJobs(@Query() query: SearchJobsDto, @Req() req: Request) {
    const cookieToken = req.cookies?.[ACCESS_TOKEN_COOKIE];
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const token = cookieToken || bearerToken;

    if (token) {
      try {
        const secret =
          this.configService.get<string>('JWT_ACCESS_SECRET') ||
          this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');
        const payload: any = await this.jwtService.verifyAsync(token, { secret });
        if (payload && payload.role === Role.CLIENT) {
          throw new ForbiddenException(
            'Clients cannot browse or search open job postings. Please access your posted jobs in your dashboard.',
          );
        }
      } catch (err) {
        if (err instanceof ForbiddenException) throw err;
      }
    }

    return this.jobsSearchService.searchJobs(query);
  }

  @Get(':id')
  async getJobDetails(@Param('id') jobId: string) {
    return this.jobsSearchService.getJobDetails(jobId);
  }
}
