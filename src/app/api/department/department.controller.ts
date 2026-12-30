import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiHeader } from '@nestjs/swagger';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Departments')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('departments')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new department' })
  @ApiResponse({
    status: 201,
    description: 'Department created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data or duplicate name' })
  async create(@Req() req: any, @Body() createDepartmentDto: CreateDepartmentDto) {
    if (!createDepartmentDto || Object.keys(createDepartmentDto).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }
    const dto = { ...createDepartmentDto, organizationId: req.organizationId ?? req.user?.organizationId };
    try {
      const department = await this.departmentService.create(dto);
      return {
        status: true,
        message: 'Department created successfully',
        data: department,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to create department');
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all departments' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Filter by active status (true/false)' })
  @ApiResponse({ status: 200, description: 'List of all departments' })
  async findAll(@Req() req: any, @Query('isActive') isActive?: string) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    if (isActive !== undefined) {
      const activeStatus = isActive === 'true';
      const departments = await this.departmentService.findByStatus(activeStatus, organizationId);
      return {
        status: true,
        message: 'Departments fetched successfully',
        data: departments,
        count: departments.length,
      };
    }

    const departments = await this.departmentService.findAll(organizationId);
    return {
      status: true,
      message: 'Departments fetched successfully',
      data: departments,
      count: departments.length,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get department by ID' })
  @ApiParam({ name: 'id', description: 'Department ID or departmentId' })
  @ApiResponse({ status: 200, description: 'Department found' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  async findOne(@Param('id') id: string) {
    const department = await this.departmentService.findOne(id);
    return {
      status: true,
      message: 'Department fetched successfully',
      data: department,
    };
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update department by ID' })
  @ApiParam({ name: 'id', description: 'Department ID or departmentId' })
  @ApiResponse({ status: 200, description: 'Department updated successfully' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data or duplicate name' })
  async update(
    @Param('id') id: string,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
  ) {
    if (!updateDepartmentDto || Object.keys(updateDepartmentDto).length === 0) {
      throw new BadRequestException('Request body cannot be empty');
    }

    try {
      const department = await this.departmentService.update(id, updateDepartmentDto);
      return {
        status: true,
        message: 'Department updated successfully',
        data: department,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to update department');
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete department by ID' })
  @ApiParam({ name: 'id', description: 'Department ID or departmentId' })
  @ApiResponse({ status: 200, description: 'Department deleted successfully' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  async remove(@Param('id') id: string) {
    const department = await this.departmentService.remove(id);
    return {
      status: true,
      message: 'Department deleted successfully',
      data: department,
    };
  }
}
