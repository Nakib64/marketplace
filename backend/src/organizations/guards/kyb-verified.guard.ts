import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { KybStatus } from '@prisma/client';
import type { RequestWithOrg } from '../interfaces/org-context.interface.js';

@Injectable()
export class KybVerifiedGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithOrg>();
    if (request.orgContext?.kybStatus !== KybStatus.VERIFIED) {
      throw new ForbiddenException(
        'Organization KYB verification is required before performing this action.',
      );
    }
    return true;
  }
}
