import { Body, Controller, Post, Get, Put, Delete, Query, Param, UseGuards } from '@nestjs/common';
import { MedicationTemplatesService } from './medication-templates.service';
import { AddTemplateCategory, UpdateTemplateCategoryDto, PriceTypePaginationDto, AddMedicationTemplateDto,MatchPatientTemplateDto,MedicalHistoryDto, MedicationTemplateHistoryDto, UpdateMedicationTemplateDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { ApiQuery,ApiTags } from '@nestjs/swagger';
@ApiTags('medication-templates')
@Controller('medication-templates')
// @UseGuards(JwtAuthGuard)
export class MedicationTemplatesController {
  constructor(private readonly medicationTemplatesService: MedicationTemplatesService) {}

  @Post('/category/add')
  async createCategory(@Body() dto: AddTemplateCategory) {
    return this.medicationTemplatesService.createCategory(dto);
  }

  @Post('add')
  async createMedicationTemplate(@Body() dto: AddMedicationTemplateDto) {
    return this.medicationTemplatesService.createMedicationTemplate(dto);
  }

  @Get('list')
  async listMedicationTemplates(@Query() query: PriceTypePaginationDto) {
    return this.medicationTemplatesService.listMedicationTemplates(query);
  }

  @Get('/:id')
  async MedicationTemplateById(@Param('id') id:string) {
    return this.medicationTemplatesService.MedicationTemplateById(id);
  }

  @Put('template/update/:id')
async updateMedicationTemplate(
  @Param('id') id: string,
  @Body() dto: UpdateMedicationTemplateDto,
) {
  return this.medicationTemplatesService.updateMedicationTemp(id, dto);
}


  @Delete('delete/:id')
  async deleteMedicationTemplate(@Param('id') id: string) {
    return this.medicationTemplatesService.deleteMedicationTemplate(id);
  }

  @Post('by-symptoms')
  async matchTemplates(@Body() body: MatchPatientTemplateDto) {
    return this.medicationTemplatesService.matchTemplates(body);
  }

  @Post('medication-history')
  async addMedicalHistory(@Body() dto: MedicationTemplateHistoryDto) {
    return this.medicationTemplatesService.addMedicationHistory(dto);
  }

  @Get('medication-history')
  @ApiQuery({ name: 'template_id', required: false })
async getMedicationHistory(
  @Query('template_id') template_id?: string,
) {
  return this.medicationTemplatesService.getMedicationHistory({
    template_id,
  });
}



  @Get('category/list')
  async listCategories(@Query() query: PriceTypePaginationDto) {
    return this.medicationTemplatesService.listCategories(query);
  }


  @Put('category/update/:id')
  
  async updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateTemplateCategoryDto) {
    return this.medicationTemplatesService.updateCategory(id,dto);
  }

  @Delete('category/delete/:id')
  async deleteCategory(@Param('id') id: string) {
    return this.medicationTemplatesService.deleteCategory(id);
  }
}
