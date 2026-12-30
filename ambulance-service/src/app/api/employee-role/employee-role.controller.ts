import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiHeader } from '@nestjs/swagger';
import { EmployeeRoleService } from './employee-role.service';
import { CreateEmployeeRoleDto } from './dto/create-employee-role.dto';
import { UpdateEmployeeRoleDto } from './dto/update-employee-role.dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Employee Roles')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('employee-roles')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class EmployeeRoleController {
  constructor(private readonly employeeRoleService: EmployeeRoleService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new employee role' })
  @ApiResponse({
    status: 201,
    description: 'Employee role created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data or duplicate name' })
  async create(@Req() req: any, @Body() createEmployeeRoleDto: CreateEmployeeRoleDto) {
    if (!createEmployeeRoleDto || Object.keys(createEmployeeRoleDto).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }
    const dto = { ...createEmployeeRoleDto, organizationId: req.organizationId ?? req.user?.organizationId };
    try {
      const role = await this.employeeRoleService.create(dto);
      return {
        status: true,
        message: 'Employee role created successfully',
        data: role,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to create employee role');
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all employee roles' })
  @ApiResponse({ status: 200, description: 'List of all employee roles' })
  async findAll(@Req() req: any) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const roles = await this.employeeRoleService.findAll(organizationId);
    return {
      status: true,
      message: 'Employee roles fetched successfully',
      data: roles,
      count: roles.length,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee role by ID' })
  @ApiParam({ name: 'id', description: 'Employee role ID or roleId' })
  @ApiResponse({ status: 200, description: 'Employee role found' })
  @ApiResponse({ status: 404, description: 'Employee role not found' })
  async findOne(@Param('id') id: string) {
    const role = await this.employeeRoleService.findOne(id);
    return {
      status: true,
      message: 'Employee role fetched successfully',
      data: role,
    };
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update employee role by ID' })
  @ApiParam({ name: 'id', description: 'Employee role ID or roleId' })
  @ApiResponse({ status: 200, description: 'Employee role updated successfully' })
  @ApiResponse({ status: 404, description: 'Employee role not found' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data or duplicate name' })
  async update(
    @Param('id') id: string,
    @Body() updateEmployeeRoleDto: UpdateEmployeeRoleDto,
  ) {
    if (!updateEmployeeRoleDto || Object.keys(updateEmployeeRoleDto).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }

    try {
      const role = await this.employeeRoleService.update(id, updateEmployeeRoleDto);
      return {
        status: true,
        message: 'Employee role updated successfully',
        data: role,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to update employee role');
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete employee role by ID (soft delete)' })
  @ApiParam({ name: 'id', description: 'Employee role ID or roleId' })
  @ApiResponse({ status: 200, description: 'Employee role deleted successfully' })
  @ApiResponse({ status: 404, description: 'Employee role not found' })
  async remove(@Param('id') id: string) {
    const role = await this.employeeRoleService.remove(id);
    return {
      status: true,
      message: 'Employee role deleted successfully',
      data: role,
    };
  }
}
