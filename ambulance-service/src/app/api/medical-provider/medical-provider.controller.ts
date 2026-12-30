import { Controller, Post, UploadedFile, UseInterceptors, Body, Get, Param, UploadedFiles, Patch, Delete, Query } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { MedicalProviderService } from './medical-provider.service';
import { CreateMedicalProviderTypeDto,UpdateMedicalProviderTypeDto, CreateMedicalProviderDto, paginatedDataDto, UpdateMedicalProviderDto } from './dto';
import { memoryStorage } from 'multer';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';

@ApiTags('Medical Provider Types')
@Controller('medical-provider-types')
export class MedicalProviderController {
  constructor(private readonly medicalProviderService: MedicalProviderService) {}

  @Post('provider-types')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  @ApiBody({
    description: 'Upload a medical provider type',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Nutrition' },
        description: { type: 'string', example: 'Diet guidance and wellness' },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['name', 'file'],
    },
  })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: CreateMedicalProviderTypeDto,
  ) {
    return this.medicalProviderService.uploadMedicalType(file, body);
  }

  

  @Get('provider-types')
  async getAllProviderTypes(@Query() query: paginatedDataDto) {
    return this.medicalProviderService.getAllMedicalProviderTypes(query);
  }

  @Get('provider-types/:id')
  async getProviderTypesById(@Param('id') id: string) {
    return this.medicalProviderService.getMedicalProviderTypeById(id);
  }

  @Patch('medical-provider-types/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async updateMedicalProviderTypes(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UpdateMedicalProviderTypeDto,
  ) {
    return this.medicalProviderService.updateMedicalProviderTypes(id, file, body);
  }

  @Delete('provider-types/:id')
  async deleteMedicalProviderType(@Param('id') id: string) {
    return this.medicalProviderService.deleteMedicalProviderType(id);
  }
  
  @Post('medical-provider')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('photo', { storage: memoryStorage() }))
  @ApiBody({
    description: 'Create a new medical provider with photo',
    schema: {
      type: 'object',
      properties: {
        full_name: { type: 'string', example: 'Dr. John Doe' },
        slug: { type: 'string', example: 'dr-john-doe' },
        gender: { type: 'string', enum: ['male', 'female', 'other'] },
        provider_type_id: { type: 'string', example: 'type123' },
        qualification: { type: 'string', example: 'MBBS' },
        licence: { type: 'string', example: '123234' },
        password: { type: 'string', example: 'Docty@123' },
        experience_years: { type: 'number', example: 10 },
        languages: { type: 'string', example: 'English, Hindi' },
        specialization: { type: 'string', example: 'Cardiology' },
        bio: { type: 'string', example: 'Experienced cardiologist' },
        phone_number: { type: 'string', example: '+911234567890' },
        email: { type: 'string', example: 'doctor@example.com' },
        clinic_name: { type: 'string', example: 'City Clinic' },
        location: { type: 'string', example: 'Hyderabad' },
        status: { type: 'string', enum: ['active', 'inactive'] },
        photo: { type: 'string', format: 'binary' },
      },
      required: ['full_name', 'gender', 'provider_type_id', 'photo'],
    },
  })
  async createMedicalProvider(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: CreateMedicalProviderDto,
  ) {
    return this.medicalProviderService.createMedicalProvider(body, file);
  }

  @Get('medical-provider')
  async getAllMedicalProviders(@Query() query: paginatedDataDto) {
    return this.medicalProviderService.getAllMedicalProviders(query);
  }

  @Get('medical-provider/:id')
  async getMedicalProviderById(@Param('id') id: string) {
    return this.medicalProviderService.getMedicalProviderById(id);
  }
  @Patch('medical-provider/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('photo', { storage: memoryStorage() }))
  async updateMedicalProvider(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UpdateMedicalProviderDto,
  ) {
    return this.medicalProviderService.updateMedicalProvider(id, file, body);
  }
  


  @Delete('medical-provider/:id')
  async deleteMedicalProvider(@Param('id') id: string) {
    return this.medicalProviderService.deleteMedicalProvider(id);
  }
}