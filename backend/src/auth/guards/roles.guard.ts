import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminRole, Role } from '@prisma/client';
import { AllowedRole, ROLES_KEY } from '../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (typeof context.getType === 'function' && context.getType() !== 'http') {
      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<AllowedRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user || !user.role) {
      throw new ForbiddenException('Access denied. User role not resolved.');
    }

    // Strict admin actor verification: never allow customer Role.ADMIN claims without userType === 'ADMIN'
    const requiresAdminActor = requiredRoles.some(
      (role) =>
        role === Role.ADMIN ||
        role === AdminRole.SUPER_ADMIN ||
        role === AdminRole.ADMIN ||
        role === AdminRole.MODERATOR ||
        role === AdminRole.SUPPORT,
    );

    if (user.userType === 'ADMIN') {
      // SUPER_ADMIN holds full permissions across all admin routes
      if (user.role === AdminRole.SUPER_ADMIN) {
        return true;
      }

      // Exact staff role match (MODERATOR, SUPPORT, ADMIN)
      if (requiredRoles.includes(user.role)) {
        return true;
      }

      // Routes marked with legacy Role.ADMIN allow AdminRole.ADMIN (not MODERATOR or SUPPORT)
      if (
        user.role === AdminRole.ADMIN &&
        (requiredRoles.includes(Role.ADMIN) || requiredRoles.includes('ADMIN'))
      ) {
        return true;
      }

      throw new ForbiddenException(
        `Forbidden staff resource. Requires one of roles: [${requiredRoles.join(', ')}]`,
      );
    }

    // Prevent customer tokens (even legacy Role.ADMIN) from entering staff routes
    if (requiresAdminActor) {
      throw new ForbiddenException('Staff authentication required.');
    }

    if (requiredRoles.includes(user.role)) {
      return true;
    }

    throw new ForbiddenException(
      `Forbidden resource. Requires one of roles: [${requiredRoles.join(', ')}]`,
    );
  }
}
