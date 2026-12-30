import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { Request } from 'express';
  import { AuthService } from 'src/app/api/auth/auth.service';
  @Injectable()
  export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly  AuthService:AuthService
    ) { }
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest<Request>();
      const token = request.headers['x-access-token'] as string;
  
      if (!token) {
  
        throw new UnauthorizedException('x-access-token is required');
      }
  
      try {
  
        const decoded = await this.AuthService.validateToken(token);
       
        // Set user data in request for use in controllers
        request['user'] = decoded;
        (request as any).user = decoded; // Also set as typed property

        return true;
      } catch (err) {
        console.error('Token validation error:', err);
        throw new UnauthorizedException('Invalid or expired token');
      }
    }
  }
