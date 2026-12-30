import { Controller, Post, Body,Query,Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateLaboratoryDto } from './dto';
import { LaboratoryService } from './laboratory.service';

@ApiTags('laboratory')

@Controller('laboratory')
export class LaboratoryController {
    constructor(private readonly laboratoryService: LaboratoryService) {}

    @Post()
    @ApiOperation({ summary: 'add laboratory' })
    @ApiResponse({ status: 201, description: ' laboratory created successfully' })
    async create(@Body() dto: CreateLaboratoryDto) {
      return this.laboratoryService.create(dto);
    }

}
