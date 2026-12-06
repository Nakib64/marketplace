import { Controller, Get } from '@nestjs/common';
import { Public } from '../../auth/decorators/public.decorator.js';
import { CmsService } from '../services/cms.service.js';

@Controller('cms')
export class PublicCmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Public()
  @Get('homepage')
  async getHomepageCms() {
    return this.cmsService.getHomepageCms();
  }

  @Get('stats')
  async getLivePlatformStats() {
    return this.cmsService.getLiveStats();
  }
}
