import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { roleType } from 'src/app/schema/user.schema';

/**
 * Use after JwtAuthGuard. Ensures the user has role ORGANIZATION and
 * sets request.organizationId from token for HRMS scoping.
 */
@Injectable()
export class OrganizationGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const user = (request as any).user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (user.roleType !== roleType.ORGANIZATION) {
      throw new ForbiddenException('Access allowed only for organization role');
    }

    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ForbiddenException('Organization context not found in token');
    }

    (request as any).organizationId = organizationId;
    return true;
  }
}
