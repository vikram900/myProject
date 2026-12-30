// import {
//     CanActivate,
//     ExecutionContext,
//     Injectable,
//     UnauthorizedException,
//   } from '@nestjs/common';
//   import { JwtService } from '@nestjs/jwt';
//   import { Request } from 'express';
  
//   @Injectable()
//   export class JwtAuthGuard implements CanActivate {
//     constructor(private readonly jwtService: JwtService) { }
  
//     async canActivate(context: ExecutionContext): Promise<boolean> {
//       const request = context.switchToHttp().getRequest<Request>();
  
//       const token = request.headers['x-access-token'] as string;
  
//       if (!token) {
  
//         throw new UnauthorizedException('x-access-token is required');
//       }
  
//       try {
  
//         const decoded = this.jwtService.verify(token);
//         request['user'] = decoded;
  
//         return true;
//       } catch (err) {
  
//         throw new UnauthorizedException('Invalid or expired token');
//       }
//     }
//   }