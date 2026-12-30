import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiConsumes, ApiBody, ApiHeader } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { EmployeeService } from './employee.service';
import {
  CreateEmployeeDto,
  BulkCreateEmployeeDto,
  UpdatePersonalInfoDto,
  UpdateBankDetailsDto,
  AddBankDetailsDto,
  AddEducationDto,
  UpdateEducationDto,
  BulkAddEducationDto,
  AddExperienceDto,
  UpdateExperienceDto,
  BulkAddExperienceDto,
  AddEmploymentDetailsDto,
  UpdateEmploymentDetailsDto,
  CreateEmployeeDocumentDto,
  UpdateDocumentStatusDto,
  GenerateContractDto,
  SignContractDto,
  RejectContractDto,
} from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from 'src/app/helpers/graurds/organization.guard';

@ApiTags('Employees')
@ApiHeader({ name: 'x-access-token', required: true, description: 'JWT (organization role)' })
@Controller('employees')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  // ========== CRUD Operations ==========

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new employee' })
  @ApiResponse({ status: 201, description: 'Employee created successfully' })
  async create(@Req() req: any, @Body() createEmployeeDto: CreateEmployeeDto) {
    const dto = { ...createEmployeeDto, organizationId: req.organizationId ?? req.user?.organizationId };
    const employee = await this.employeeService.create(dto);
    return {
      success: true,
      message: 'Employee created successfully',
      data: employee,
    };
  }

  @Post('bulk-create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create multiple employees in bulk' })
  @ApiResponse({ status: 201, description: 'Employees created successfully' })
  async bulkCreate(@Req() req: any, @Body() bulkCreateEmployeeDto: BulkCreateEmployeeDto) {
    const dto = {
      employees: bulkCreateEmployeeDto.employees.map((employee) => ({
        ...employee,
        organizationId: req.organizationId ?? req.user?.organizationId,
      })),
    };
    const employees = await this.employeeService.bulkCreate(dto);
    return {
      success: true,
      message: 'Employees created successfully',
      data: employees,
      count: employees.length,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all employees' })
  @ApiResponse({ status: 200, description: 'List of all employees' })
  async findAll(@Req() req: any) {
    const organizationId = req.organizationId ?? req.user?.organizationId;
    const employees = await this.employeeService.findAll(organizationId);
    return {
      success: true,
      message: 'Employees retrieved successfully',
      data: employees,
      count: employees.length,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Employee retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  async findOne(@Param('id') id: string) {
    const employee = await this.employeeService.findOne(id);
    return {
      success: true,
      message: 'Employee retrieved successfully',
      data: employee,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete employee (soft delete)' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Employee deleted successfully' })
  async delete(@Param('id') id: string) {
    const employee = await this.employeeService.delete(id);
    return {
      success: true,
      message: 'Employee deleted successfully',
      data: employee,
    };
  }

  // ========== Personal Info ==========

  @Put(':id/personal-info')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update employee personal information' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Personal information updated successfully' })
  async updatePersonalInfo(
    @Param('id') id: string,
    @Body() dto: UpdatePersonalInfoDto,
  ) {
    const employee = await this.employeeService.updatePersonalInfo(id, dto);
    return {
      success: true,
      message: 'Personal information updated successfully',
      data: employee,
    };
  }

  // ========== Bank Details (Separate Collection + sync on Employee) ==========

  @Get(':id/bank-details')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get bank details for employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Bank details retrieved successfully' })
  async getBankDetails(@Param('id') id: string) {
    const bankDetails = await this.employeeService.getBankDetails(id);
    if (!bankDetails) {
      return {
        success: true,
        message: 'No bank details found for this employee',
        data: null,
      };
    }
    return {
      success: true,
      message: 'Bank details retrieved successfully',
      data: bankDetails,
    };
  }

  @Post(':id/bank-details')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add bank details to employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 201, description: 'Bank details added successfully' })
  async addBankDetails(
    @Param('id') id: string,
    @Body() dto: AddBankDetailsDto,
  ) {
    const data = await this.employeeService.addBankDetails(id, dto);
    return {
      success: true,
      message: 'Bank details added successfully',
      data,
    };
  }

  @Put(':id/bank-details')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update employee bank details' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Bank details updated successfully' })
  async updateBankDetails(
    @Param('id') id: string,
    @Body() dto: UpdateBankDetailsDto,
  ) {
    const employee = await this.employeeService.updateBankDetails(id, dto);
    return {
      success: true,
      message: 'Bank details updated successfully',
      data: employee,
    };
  }

  // ========== Education (Separate Collection) ==========

  @Get(':id/education')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all education entries for employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Education entries retrieved successfully' })
  async getEducation(
    @Param('id') id: string,
  ) {
    const education = await this.employeeService.getEducation(id);
    return {
      success: true,
      message: 'Education entries retrieved successfully',
      data: education,
      count: education.length,
    };
  }

  @Post(':id/education')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add education entries to employee (bulk)' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 201, description: 'Education entries added successfully' })
  async bulkAddEducation(
    @Param('id') id: string,
    @Body() dto: BulkAddEducationDto,
  ) {
    const education = await this.employeeService.bulkAddEducation(id, dto);
    return {
      success: true,
      message: 'Education entries added successfully',
      data: education,
      count: education.length,
    };
  }

  @Put(':id/education/:eduId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update employee education' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'eduId', description: 'Education ID' })
  @ApiResponse({ status: 200, description: 'Education updated successfully' })
  async updateEducation(
    @Param('id') id: string,
    @Param('eduId') eduId: string,
    @Body() dto: UpdateEducationDto,
  ) {
    const education = await this.employeeService.updateEducation(id, eduId, dto);
    return {
      success: true,
      message: 'Education updated successfully',
      data: education,
    };
  }

  @Delete(':id/education/:eduId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete employee education' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'eduId', description: 'Education ID' })
  @ApiResponse({ status: 200, description: 'Education deleted successfully' })
  async deleteEducation(
    @Param('id') id: string,
    @Param('eduId') eduId: string,
  ) {
    await this.employeeService.deleteEducation(id, eduId);
    return {
      success: true,
      message: 'Education deleted successfully',
    };
  }

  // ========== Experience (Separate Collection) ==========

  @Get(':id/experience')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all experience entries for employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Experience entries retrieved successfully' })
  async getExperience(
    @Param('id') id: string,
  ) {
    const experience = await this.employeeService.getExperience(id);
    return {
      success: true,
      message: 'Experience entries retrieved successfully',
      data: experience,
      count: experience.length,
    };
  }

  @Post(':id/experience')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add experience entries to employee (bulk)' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 201, description: 'Experience entries added successfully' })
  async bulkAddExperience(
    @Param('id') id: string,
    @Body() dto: BulkAddExperienceDto,
  ) {
    const experience = await this.employeeService.bulkAddExperience(id, dto);
    return {
      success: true,
      message: 'Experience entries added successfully',
      data: experience,
      count: experience.length,
    };
  }

  @Put(':id/experience/:expId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update employee experience' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'expId', description: 'Experience ID' })
  @ApiResponse({ status: 200, description: 'Experience updated successfully' })
  async updateExperience(
    @Param('id') id: string,
    @Param('expId') expId: string,
    @Body() dto: UpdateExperienceDto,
  ) {
    const experience = await this.employeeService.updateExperience(id, expId, dto);
    return {
      success: true,
      message: 'Experience updated successfully',
      data: experience,
    };
  }

  @Delete(':id/experience/:expId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete employee experience' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'expId', description: 'Experience ID' })
  @ApiResponse({ status: 200, description: 'Experience deleted successfully' })
  async deleteExperience(
    @Param('id') id: string,
    @Param('expId') expId: string,
  ) {
    await this.employeeService.deleteExperience(id, expId);
    return {
      success: true,
      message: 'Experience deleted successfully',
    };
  }

  // ========== Employment Details (Separate Collection) ==========

  @Get(':id/employment-details')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get employment details for employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Employment details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Employment details not found' })
  async getEmploymentDetails(
    @Param('id') id: string,
  ) {
    const employmentDetails = await this.employeeService.getEmploymentDetails(id);
    if (!employmentDetails) {
      return {
        success: false,
        message: 'No employment details found for this employee',
        data: null,
      };
    }
    return {
      success: true,
      message: 'Employment details retrieved successfully',
      data: employmentDetails,
    };
  }

  @Post(':id/employment-details')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add employment details to employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 201, description: 'Employment details added successfully' })
  async addEmploymentDetails(
    @Param('id') id: string,
    @Body() dto: AddEmploymentDetailsDto,
  ) {
    const employmentDetails = await this.employeeService.addEmploymentDetails(id, dto);
    return {
      success: true,
      message: 'Employment details added successfully',
      data: employmentDetails,
    };
  }

  @Put(':id/employment-details')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update employee employment details' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Employment details updated successfully' })
  async updateEmploymentDetails(
    @Param('id') id: string,
    @Body() dto: UpdateEmploymentDetailsDto,
  ) {
    const employmentDetails = await this.employeeService.updateEmploymentDetails(id, dto);
    return {
      success: true,
      message: 'Employment details updated successfully',
      data: employmentDetails,
    };
  }

  @Delete(':id/employment-details')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete employee employment details' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Employment details deleted successfully' })
  async deleteEmploymentDetails(
    @Param('id') id: string,
  ) {
    await this.employeeService.deleteEmploymentDetails(id);
    return {
      success: true,
      message: 'Employment details deleted successfully',
    };
  }

  // ========== Documents ==========

  @Post(':id/documents')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 10, { storage: memoryStorage() }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Add documents to employee (bulk upload)' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiBody({
    description: 'Upload multiple employee documents. Send documents as JSON string and files array. Files order must match documents array order.',
    schema: {
      type: 'object',
      properties: {
        documents: {
          type: 'string',
          description: 'JSON string array. Example: [{"documentType":"Resume/CV","isRequired":true,"description":"Resume"},{"documentType":"ID Proof","isRequired":true}]',
          example: '[{"documentType":"Resume/CV","isRequired":true,"description":"Resume"},{"documentType":"ID Proof","isRequired":true}]',
        },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Array of files. Order must match documents array.',
        },
      },
      required: ['documents', 'files'],
    },
  })
  @ApiResponse({ status: 201, description: 'Documents added successfully' })
  async bulkAddDocuments(
    @Param('id') id: string,
    @Body('documents') documentsString: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    if (!documentsString || documentsString.trim() === '') {
      throw new BadRequestException('documents field is required and must be a valid JSON array string');
    }

    // Parse documents JSON string (multipart/form-data sends it as string)
    let documents: CreateEmployeeDocumentDto[];
    try {
      documents = JSON.parse(documentsString);
      if (!Array.isArray(documents)) {
        throw new BadRequestException('Documents must be a JSON array');
      }
      if (documents.length === 0) {
        throw new BadRequestException('At least one document entry is required');
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Invalid documents format. Expected valid JSON array string. Example: [{"documentType":"Resume/CV","isRequired":true}]');
    }

    // Validate documents array length matches files array length
    if (documents.length !== files.length) {
      throw new BadRequestException(
        `Number of documents (${documents.length}) must match number of files (${files.length}). ` +
        `Please ensure documents array and files array have the same length.`
      );
    }

    // Validate each document has required fields
    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      if (!doc.documentType) {
        throw new BadRequestException(`Document at index ${i} is missing documentType`);
      }
    }

    const savedDocuments = await this.employeeService.bulkAddDocuments(id, documents, files);
    return {
      success: true,
      message: 'Documents added successfully',
      data: savedDocuments,
      count: savedDocuments.length,
    };
  }

  @Get(':id/documents')
  @ApiOperation({ summary: 'Get all employee documents' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Documents retrieved successfully' })
  async getDocuments(@Param('id') id: string) {
    const documents = await this.employeeService.getDocuments(id);
    return {
      success: true,
      message: 'Documents retrieved successfully',
      data: documents,
      count: documents.length,
    };
  }

  @Put(':id/documents/:documentId/status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update document status (for HR verification)' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'documentId', description: 'Document ID' })
  @ApiResponse({ status: 200, description: 'Document status updated successfully' })
  async updateDocumentStatus(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @Body() dto: UpdateDocumentStatusDto,
  ) {
    const document = await this.employeeService.updateDocumentStatus(id, documentId, dto);
    return {
      success: true,
      message: 'Document status updated successfully',
      data: document,
    };
  }

  @Delete(':id/documents/:documentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete employee document' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'documentId', description: 'Document ID' })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  async deleteDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
  ) {
    const document = await this.employeeService.deleteDocument(id, documentId);
    return {
      success: true,
      message: 'Document deleted successfully',
      data: document,
    };
  }

  // ========== Contract (Separate Collection) ==========

  @Get(':id/contract')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get employee contract' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Contract retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Contract not found' })
  async getContract(
    @Param('id') id: string,
  ) {
    const contract = await this.employeeService.getContract(id);
    if (!contract) {
      return {
        success: false,
        message: 'No contract found for this employee',
        data: null,
      };
    }
    return {
      success: true,
      message: 'Contract retrieved successfully',
      data: contract,
    };
  }

  @Post(':id/contract/generate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate contract for employee' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 201, description: 'Contract generated successfully' })
  async generateContract(
    @Param('id') id: string,
    @Body() dto: GenerateContractDto,
  ) {
    const contract = await this.employeeService.generateContract(id, dto.contractText);
    return {
      success: true,
      message: 'Contract generated successfully',
      data: contract,
    };
  }

  @Put(':id/contract/:contractId/text')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update contract text' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiResponse({ status: 200, description: 'Contract text updated successfully' })
  async updateContractText(
    @Param('id') id: string,
    @Param('contractId') contractId: string,
    @Body() dto: GenerateContractDto,
  ) {
    const contract = await this.employeeService.updateContractText(id, contractId, dto.contractText);
    return {
      success: true,
      message: 'Contract text updated successfully',
      data: contract,
    };
  }

  @Post(':id/contract/:contractId/upload-pdf')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload contract PDF' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiBody({
    description: 'Upload contract PDF file',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Contract PDF file',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({ status: 200, description: 'Contract PDF uploaded successfully' })
  async uploadContractPDF(
    @Param('id') id: string,
    @Param('contractId') contractId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('PDF file is required');
    }

    const contract = await this.employeeService.uploadContractPDF(id, contractId, file);
    return {
      success: true,
      message: 'Contract PDF uploaded successfully',
      data: contract,
    };
  }

  @Post(':id/contract/:contractId/sign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign contract (digital signature)' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiResponse({ status: 200, description: 'Contract signed successfully' })
  async signContract(
    @Param('id') id: string,
    @Param('contractId') contractId: string,
    @Body() dto: SignContractDto,
  ) {
    const contract = await this.employeeService.signContract(
      id,
      contractId,
      dto.signatureUrl,
      dto.signatureBase64,
      dto.signedBy,
    );
    return {
      success: true,
      message: 'Contract signed successfully',
      data: contract,
    };
  }

  @Post(':id/contract/:contractId/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject contract' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiResponse({ status: 200, description: 'Contract rejected successfully' })
  async rejectContract(
    @Param('id') id: string,
    @Param('contractId') contractId: string,
    @Body() dto: RejectContractDto,
  ) {
    const contract = await this.employeeService.rejectContract(id, contractId, dto.remarks);
    return {
      success: true,
      message: 'Contract rejected successfully',
      data: contract,
    };
  }

  @Delete(':id/contract/:contractId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete contract' })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiParam({ name: 'contractId', description: 'Contract ID' })
  @ApiResponse({ status: 200, description: 'Contract deleted successfully' })
  async deleteContract(
    @Param('id') id: string,
    @Param('contractId') contractId: string,
  ) {
    await this.employeeService.deleteContract(id, contractId);
    return {
      success: true,
      message: 'Contract deleted successfully',
    };
  }
}
