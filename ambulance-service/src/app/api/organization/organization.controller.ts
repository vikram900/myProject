import { Body, Controller, Get, Post, Req, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { OrganizationService } from './organization.service';
import { CreateOrganizationDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Organization')
@Controller('organizations')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  /**
   * Organization onboarding (register).
   * Creates USER (role=organization), Organization record, and Login.
   * After this, use POST /auth/login with email, password, role=organization.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create organization (onboarding)' })
  @ApiResponse({ status: 201, description: 'Organization created; use /auth/login to sign in' })
  @ApiResponse({ status: 400, description: 'Email or phone already registered' })
  async create(@Body() dto: CreateOrganizationDto) {
    const organization = await this.organizationService.create(dto);
    return {
      success: true,
      message: 'Organization created successfully. Use POST /auth/login with email, password, role=organization to sign in.',
      data: {
        organizationId: organization.organizationId,
        name: organization.name,
        email: organization.email,
      },
    };
  }

  /**
   * Get current organization profile (requires x-access-token, organization role).
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard, OrganizationGuard)
  @ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
  @ApiOperation({ summary: 'Get current organization profile' })
  @ApiResponse({ status: 200, description: 'Organization profile' })
  @ApiResponse({ status: 403, description: 'Forbidden - organization role required' })
  async getProfile(@Req() req: any) {
    const userId = req.user?.userId;
    const organization = await this.organizationService.findByUserId(userId);
    if (!organization) {
      return { success: false, message: 'Organization not found', data: null };
    }
    return { success: true, message: 'Profile retrieved', data: organization };
  }
}
