import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Use with JwtAuthGuard + OrganizationGuard. Returns organizationId from request (set by OrganizationGuard).
 */
export const OrganizationId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const id = request.organizationId ?? request.user?.organizationId;
    if (!id) {
      throw new Error('OrganizationId not found on request. Ensure JwtAuthGuard and OrganizationGuard are applied.');
    }
    return id;
  },
);
