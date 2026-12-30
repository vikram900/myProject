import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Employee,
  EmployeeDocument as EmployeeDoc,
  EducationEmbedded,
  ExperienceEmbedded,
  EmployeeStatus,
} from 'src/app/schema';
import { EmployeeDocument, EmployeeDocumentDocument, DocumentStatus } from 'src/app/schema/employee-document.schema';
import { EmployeeEducation, EmployeeEducationDocument } from 'src/app/schema/employee-education.schema';
import { EmployeeExperience, EmployeeExperienceDocument } from 'src/app/schema/employee-experience.schema';
import { EmployeeEmploymentDetails, EmployeeEmploymentDetailsDocument } from 'src/app/schema/employee-employment-details.schema';
import { EmployeeBankDetails, EmployeeBankDetailsDocument } from 'src/app/schema/employee-bank-details.schema';
import { EmployeeContract, EmployeeContractDocument, ContractStatus } from 'src/app/schema/employee-contract.schema';
import { FileUploadService } from '@app/common';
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
} from './dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class EmployeeService {
  constructor(
    @InjectModel(Employee.name)
    private readonly employeeModel: Model<EmployeeDoc>,
    @InjectModel(EmployeeDocument.name)
    private readonly employeeDocumentModel: Model<EmployeeDocumentDocument>,
    @InjectModel(EmployeeEducation.name)
    private readonly employeeEducationModel: Model<EmployeeEducationDocument>,
    @InjectModel(EmployeeExperience.name)
    private readonly employeeExperienceModel: Model<EmployeeExperienceDocument>,
    @InjectModel(EmployeeEmploymentDetails.name)
    private readonly employeeEmploymentDetailsModel: Model<EmployeeEmploymentDetailsDocument>,
    @InjectModel(EmployeeBankDetails.name)
    private readonly employeeBankDetailsModel: Model<EmployeeBankDetailsDocument>,
    @InjectModel(EmployeeContract.name)
    private readonly employeeContractModel: Model<EmployeeContractDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  // ========== CRUD Operations ==========

  async create(createEmployeeDto: CreateEmployeeDto): Promise<EmployeeDoc> {
    const employeeId = generateId();

    // Check if email already exists
    const existingEmployee = await this.employeeModel.findOne({
      email: createEmployeeDto.email,
      isDeleted: false,
    }).exec();

    if (existingEmployee) {
      throw new BadRequestException(`Employee with email "${createEmployeeDto.email}" already exists`);
    }

    const employee = new this.employeeModel({
      employeeId,
      ...createEmployeeDto,
      dateOfBirth: createEmployeeDto.dateOfBirth ? new Date(createEmployeeDto.dateOfBirth) : undefined,
      // Note: Education, Experience, and EmploymentDetails are stored in separate collections
    });

    return await employee.save();
  }

  async bulkCreate(dto: BulkCreateEmployeeDto): Promise<EmployeeDoc[]> {
    if (!dto.employees || dto.employees.length === 0) {
      throw new BadRequestException('At least one employee entry is required');
    }

    const emailCounts = new Map<string, number>();
    for (const employee of dto.employees) {
      const email = employee.email;
      emailCounts.set(email, (emailCounts.get(email) || 0) + 1);
    }
    const duplicateEmailsInPayload = Array.from(emailCounts.entries())
      .filter(([, count]) => count > 1)
      .map(([email]) => email);

    if (duplicateEmailsInPayload.length > 0) {
      throw new BadRequestException(
        `Duplicate emails in request payload: ${duplicateEmailsInPayload.join(', ')}`,
      );
    }

    const emails = dto.employees.map((employee) => employee.email);
    const existingEmployees = await this.employeeModel.find({
      email: { $in: emails },
      isDeleted: false,
    }).select('email').lean().exec();

    if (existingEmployees.length > 0) {
      const existingEmails = existingEmployees.map((employee) => employee.email);
      throw new BadRequestException(
        `Employees with these emails already exist: ${existingEmails.join(', ')}`,
      );
    }

    const employeesToCreate = dto.employees.map((employee) => ({
      employeeId: generateId(),
      ...employee,
      dateOfBirth: employee.dateOfBirth ? new Date(employee.dateOfBirth) : undefined,
    }));

    return await this.employeeModel.insertMany(employeesToCreate);
  }

  async findAll(organizationId?: string): Promise<EmployeeDoc[]> {
    const filter: any = { isDeleted: false };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    return await this.employeeModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  /** Dashboard: non-deleted employees for org; inactive = status === inactive. */
  async getDashboardStats(organizationId: string) {
    const [row] = await this.employeeModel
      .aggregate<{
        totalEmployees: number;
        inactiveEmployees: number;
      }>([
        {
          $match: {
            organizationId,
            isDeleted: false,
          },
        },
        {
          $group: {
            _id: null,
            totalEmployees: { $sum: 1 },
            inactiveEmployees: {
              $sum: {
                $cond: [{ $eq: ['$status', EmployeeStatus.INACTIVE] }, 1, 0],
              },
            },
          },
        },
      ])
      .exec();

    const totalEmployees = row?.totalEmployees ?? 0;
    const inactiveEmployees = row?.inactiveEmployees ?? 0;
    const activeEmployees = totalEmployees - inactiveEmployees;

    return {
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
    };
  }

  async findOne(employeeId: string): Promise<EmployeeDoc> {
    const employee = await this.employeeModel.findOne({ employeeId, isDeleted: false }).exec();
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }
    return employee;
  }

  async delete(employeeId: string): Promise<Employee> {
    const employee = await this.employeeModel.findOneAndUpdate(
      { employeeId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }
    return employee;
  }

  // ========== Personal Info ==========

  async updatePersonalInfo(employeeId: string, dto: UpdatePersonalInfoDto): Promise<EmployeeDoc> {
    const employee = await this.findOne(employeeId);

    // Check email uniqueness if email is being updated
    if (dto.email && dto.email !== employee.email) {
      const existingEmployee = await this.employeeModel.findOne({
        email: dto.email,
        employeeId: { $ne: employeeId },
        isDeleted: false,
      }).exec();

      if (existingEmployee) {
        throw new BadRequestException(`Employee with email "${dto.email}" already exists`);
      }
    }

    const updateData: any = { ...dto };
    if (dto.dateOfBirth) {
      updateData.dateOfBirth = new Date(dto.dateOfBirth);
    }

    // Merge address if provided
    if (dto.address) {
      updateData.address = {
        ...employee.address,
        ...dto.address,
      };
    }

    // Merge emergency contact if provided
    if (dto.emergencyContact) {
      updateData.emergencyContact = {
        ...employee.emergencyContact,
        ...dto.emergencyContact,
      };
    }

    Object.assign(employee, updateData);
    return await employee.save();
  }

  // ========== Bank Details (Separate Collection + sync on Employee) ==========

  async addBankDetails(employeeId: string, dto: AddBankDetailsDto): Promise<EmployeeBankDetailsDocument> {
    const employee = await this.findOne(employeeId);
    const existing = await this.employeeBankDetailsModel.findOne({
      employeeId,
      isDeleted: false,
    }).exec();
    if (existing) {
      throw new BadRequestException('Bank details already exist for this employee. Use update endpoint instead.');
    }
    const bankDetails = new this.employeeBankDetailsModel({
      employeeId,
      organizationId: employee.organizationId,
      ...dto,
    });
    const saved = await bankDetails.save();
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      {
        $set: {
          bankDetails: {
            bankName: saved.bankName,
            accountType: saved.accountType,
            accountNumber: saved.accountNumber,
            routingNumber: saved.routingNumber,
          },
        },
      },
    ).exec();
    return saved;
  }

  async getBankDetails(employeeId: string): Promise<EmployeeBankDetailsDocument | null> {
    await this.findOne(employeeId);
    return await this.employeeBankDetailsModel.findOne({
      employeeId,
      isDeleted: false,
    }).exec();
  }

  async updateBankDetails(employeeId: string, dto: UpdateBankDetailsDto): Promise<EmployeeDoc> {
    const employee = await this.findOne(employeeId);
    const updateData: any = { ...dto };
    let bankDetails = await this.employeeBankDetailsModel.findOne({
      employeeId,
      isDeleted: false,
    }).exec();
    if (!bankDetails) {
      bankDetails = new this.employeeBankDetailsModel({
        employeeId,
        organizationId: employee.organizationId,
        ...dto,
      });
      await bankDetails.save();
    } else {
      Object.assign(bankDetails, updateData);
      await bankDetails.save();
    }
    employee.bankDetails = {
      bankName: bankDetails.bankName,
      accountType: bankDetails.accountType,
      accountNumber: bankDetails.accountNumber,
      routingNumber: bankDetails.routingNumber,
    };
    return await employee.save();
  }

  // ========== Education (Separate Collection) ==========

  async bulkAddEducation(employeeId: string, dto: BulkAddEducationDto): Promise<EmployeeEducation[]> {
    const employee = await this.findOne(employeeId);
    const organizationId = employee.organizationId;

    if (!dto.education || dto.education.length === 0) {
      throw new BadRequestException('At least one education entry is required');
    }

    const educations = dto.education.map((edu) => ({
      employeeId,
      organizationId,
      ...edu,
      startDate: edu.startDate ? new Date(edu.startDate) : undefined,
      endDate: edu.endDate ? new Date(edu.endDate) : undefined,
    }));

    const savedEducations = await this.employeeEducationModel.insertMany(educations);

    // Sync embedded education in employee document
    const embedded: EducationEmbedded[] = savedEducations.map((e) => ({
      _id: e._id,
      degree: e.degree,
      institution: e.institution,
      fieldOfStudy: e.fieldOfStudy,
      startDate: e.startDate,
      endDate: e.endDate,
      grade: e.grade,
    }));
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      { $push: { education: { $each: embedded } } },
    ).exec();

    return savedEducations;
  }

  async getEducation(employeeId: string): Promise<EmployeeEducation[]> {
    await this.findOne(employeeId);
    return await this.employeeEducationModel.find({
      employeeId,
      isDeleted: false,
    }).sort({ startDate: -1 }).exec();
  }

  async updateEducation(employeeId: string, eduId: string, dto: UpdateEducationDto): Promise<EmployeeEducation> {
    await this.findOne(employeeId);

    const updateData: any = { ...dto };
    if (dto.startDate) updateData.startDate = new Date(dto.startDate);
    if (dto.endDate) updateData.endDate = new Date(dto.endDate);

    const education = await this.employeeEducationModel.findOneAndUpdate(
      { _id: eduId, employeeId, isDeleted: false },
      updateData,
      { new: true }
    ).exec();

    if (!education) {
      throw new NotFoundException(`Education with ID ${eduId} not found`);
    }

    // Sync embedded education in employee document
    const embeddedUpdate: any = {};
    if (dto.degree !== undefined) embeddedUpdate['education.$.degree'] = dto.degree;
    if (dto.institution !== undefined) embeddedUpdate['education.$.institution'] = dto.institution;
    if (dto.fieldOfStudy !== undefined) embeddedUpdate['education.$.fieldOfStudy'] = dto.fieldOfStudy;
    if (dto.startDate !== undefined) embeddedUpdate['education.$.startDate'] = education.startDate;
    if (dto.endDate !== undefined) embeddedUpdate['education.$.endDate'] = education.endDate;
    if (dto.grade !== undefined) embeddedUpdate['education.$.grade'] = dto.grade;
    if (Object.keys(embeddedUpdate).length > 0) {
      await this.employeeModel.updateOne(
        { employeeId, isDeleted: false, 'education._id': new Types.ObjectId(eduId) },
        { $set: embeddedUpdate },
      ).exec();
    }

    return education;
  }

  async deleteEducation(employeeId: string, eduId: string): Promise<void> {
    await this.findOne(employeeId);

    const education = await this.employeeEducationModel.findOneAndUpdate(
      { _id: eduId, employeeId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!education) {
      throw new NotFoundException(`Education with ID ${eduId} not found`);
    }

    // Remove from embedded education in employee document
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      { $pull: { education: { _id: new Types.ObjectId(eduId) } } },
    ).exec();
  }

  

  // ========== Experience (Separate Collection) ==========

  async bulkAddExperience(employeeId: string, dto: BulkAddExperienceDto): Promise<EmployeeExperience[]> {
    const employee = await this.findOne(employeeId);
    const organizationId = employee.organizationId;

    if (!dto.experience || dto.experience.length === 0) {
      throw new BadRequestException('At least one experience entry is required');
    }

    const experiences = dto.experience.map((exp) => ({
      employeeId,
      organizationId,
      ...exp,
      startDate: exp.startDate ? new Date(exp.startDate) : undefined,
      endDate: exp.endDate ? new Date(exp.endDate) : undefined,
    }));

    const savedExperiences = await this.employeeExperienceModel.insertMany(experiences);

    // Sync embedded experience in employee document
    const embedded: ExperienceEmbedded[] = savedExperiences.map((e) => ({
      _id: e._id,
      companyName: e.companyName,
      position: e.position,
      startDate: e.startDate,
      endDate: e.endDate,
      description: e.description,
    }));
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      { $push: { experience: { $each: embedded } } },
    ).exec();

    return savedExperiences;
  }

  async getExperience(employeeId: string): Promise<EmployeeExperience[]> {
    await this.findOne(employeeId);
    return await this.employeeExperienceModel.find({
      employeeId,
      isDeleted: false,
    }).sort({ startDate: -1 }).exec();
  }

  async updateExperience(employeeId: string, expId: string, dto: UpdateExperienceDto): Promise<EmployeeExperience> {
    await this.findOne(employeeId);

    const updateData: any = { ...dto };
    if (dto.startDate) updateData.startDate = new Date(dto.startDate);
    if (dto.endDate) updateData.endDate = new Date(dto.endDate);

    const experience = await this.employeeExperienceModel.findOneAndUpdate(
      { _id: expId, employeeId, isDeleted: false },
      updateData,
      { new: true }
    ).exec();

    if (!experience) {
      throw new NotFoundException(`Experience with ID ${expId} not found`);
    }

    // Sync embedded experience in employee document
    const embeddedUpdate: any = {};
    if (dto.companyName !== undefined) embeddedUpdate['experience.$.companyName'] = dto.companyName;
    if (dto.position !== undefined) embeddedUpdate['experience.$.position'] = dto.position;
    if (dto.startDate !== undefined) embeddedUpdate['experience.$.startDate'] = experience.startDate;
    if (dto.endDate !== undefined) embeddedUpdate['experience.$.endDate'] = experience.endDate;
    if (dto.description !== undefined) embeddedUpdate['experience.$.description'] = dto.description;
    if (Object.keys(embeddedUpdate).length > 0) {
      await this.employeeModel.updateOne(
        { employeeId, isDeleted: false, 'experience._id': new Types.ObjectId(expId) },
        { $set: embeddedUpdate },
      ).exec();
    }

    return experience;
  }

  async deleteExperience(employeeId: string, expId: string): Promise<void> {
    await this.findOne(employeeId);

    const experience = await this.employeeExperienceModel.findOneAndUpdate(
      { _id: expId, employeeId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!experience) {
      throw new NotFoundException(`Experience with ID ${expId} not found`);
    }

    // Remove from embedded experience in employee document
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      { $pull: { experience: { _id: new Types.ObjectId(expId) } } },
    ).exec();
  }

  // ========== Employment Details (Separate Collection) ==========

  async addEmploymentDetails(employeeId: string, dto: AddEmploymentDetailsDto): Promise<EmployeeEmploymentDetails> {
    const employee = await this.findOne(employeeId);
    const organizationId = employee.organizationId;

    // Check if employment details already exist
    const existing = await this.employeeEmploymentDetailsModel.findOne({
      employeeId,
      isDeleted: false,
    }).exec();

    if (existing) {
      throw new BadRequestException('Employment details already exist for this employee. Use update endpoint instead.');
    }

    const employmentDetails = new this.employeeEmploymentDetailsModel({
      employeeId,
      organizationId,
      ...dto,
      joinDate: dto.joinDate ? new Date(dto.joinDate) : undefined,
    });

    const saved = await employmentDetails.save();

    // Sync embedded employmentDetails in employee document
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      {
        $set: {
          employmentDetails: {
            empCode: saved.empCode,
            departmentId: saved.departmentId,
            employeeRoleId: saved.employeeRoleId,
            employmentType: saved.employmentType,
            joinDate: saved.joinDate,
            basicSalary: saved.basicSalary,
            reportingManager: saved.reportingManager,
            workLocation: saved.workLocation,
          },
        },
      },
    ).exec();

    return saved;
  }

  async getEmploymentDetails(employeeId: string): Promise<EmployeeEmploymentDetails | null> {
    await this.findOne(employeeId);
    return await this.employeeEmploymentDetailsModel.findOne({
      employeeId,
      isDeleted: false,
    }).exec();
  }

  async updateEmploymentDetails(employeeId: string, dto: UpdateEmploymentDetailsDto): Promise<EmployeeEmploymentDetails> {
    await this.findOne(employeeId);

    const updateData: any = { ...dto };
    if (dto.joinDate) {
      updateData.joinDate = new Date(dto.joinDate);
    }

    const employmentDetails = await this.employeeEmploymentDetailsModel.findOneAndUpdate(
      { employeeId, isDeleted: false },
      updateData,
      { new: true, upsert: true }
    ).exec();

    // Sync embedded employmentDetails in employee document
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      {
        $set: {
          employmentDetails: {
            empCode: employmentDetails.empCode,
            departmentId: employmentDetails.departmentId,
            employeeRoleId: employmentDetails.employeeRoleId,
            employmentType: employmentDetails.employmentType,
            joinDate: employmentDetails.joinDate,
            basicSalary: employmentDetails.basicSalary,
            reportingManager: employmentDetails.reportingManager,
            workLocation: employmentDetails.workLocation,
          },
        },
      },
    ).exec();

    return employmentDetails;
  }

  async deleteEmploymentDetails(employeeId: string): Promise<void> {
    await this.findOne(employeeId);

    const employmentDetails = await this.employeeEmploymentDetailsModel.findOneAndUpdate(
      { employeeId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!employmentDetails) {
      throw new NotFoundException('Employment details not found');
    }

    // Clear embedded employmentDetails in employee document
    await this.employeeModel.updateOne(
      { employeeId, isDeleted: false },
      { $unset: { employmentDetails: 1 } },
    ).exec();
  }

  // ========== Documents (Separate Collection) ==========

  async addDocument(employeeId: string, dto: CreateEmployeeDocumentDto, file: Express.Multer.File): Promise<EmployeeDocument> {
    const employee = await this.findOne(employeeId);
    const organizationId = employee.organizationId;

    if (!file) {
      throw new BadRequestException('File is required');
    }

    // Upload file using FileUploadService
    const fileUrl = await this.fileUploadService.uploadFile(file);

    const document = new this.employeeDocumentModel({
      employeeId,
      organizationId,
      documentType: dto.documentType,
      fileName: file.originalname,
      fileUrl: fileUrl,
      fileSize: file.size,
      mimeType: file.mimetype,
      description: dto.description,
      isRequired: dto.isRequired ?? false,
    });

    return await document.save();
  }

  async bulkAddDocuments(employeeId: string, dtos: CreateEmployeeDocumentDto[], files: Express.Multer.File[]): Promise<EmployeeDocument[]> {
    const employee = await this.findOne(employeeId);
    const organizationId = employee.organizationId;

    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    if (dtos.length !== files.length) {
      throw new BadRequestException('Number of documents must match number of files');
    }

    const documents: EmployeeDocument[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const dto = dtos[i];

      // Upload file using FileUploadService
      const fileUrl = await this.fileUploadService.uploadFile(file);

      const document = new this.employeeDocumentModel({
        employeeId,
        organizationId,
        documentType: dto.documentType,
        fileName: file.originalname,
        fileUrl: fileUrl,
        fileSize: file.size,
        mimeType: file.mimetype,
        description: dto.description,
        isRequired: dto.isRequired ?? false,
      });

      await document.save();
      documents.push(document);
    }

    return documents;
  }

  async getDocuments(employeeId: string): Promise<EmployeeDocument[]> {
    // Verify employee exists
    await this.findOne(employeeId);

    return await this.employeeDocumentModel.find({
      employeeId,
      isDeleted: false,
    }).sort({ createdAt: -1 }).exec();
  }

  async updateDocumentStatus(employeeId: string, documentId: string, dto: UpdateDocumentStatusDto): Promise<EmployeeDocument> {
    // Verify employee exists
    await this.findOne(employeeId);

    const document = await this.employeeDocumentModel.findOneAndUpdate(
      { _id: documentId, employeeId, isDeleted: false },
      { 
        status: dto.status,
        remarks: dto.remarks,
      },
      { new: true }
    ).exec();

    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found`);
    }

    return document;
  }

  async deleteDocument(employeeId: string, documentId: string): Promise<EmployeeDocument> {
    // Verify employee exists
    await this.findOne(employeeId);

    const document = await this.employeeDocumentModel.findOneAndUpdate(
      { _id: documentId, employeeId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found`);
    }

    return document;
  }

  // ========== Contract (Separate Collection) ==========

  async generateContract(employeeId: string, contractText: string): Promise<EmployeeContract> {
    const employee = await this.findOne(employeeId);
    const organizationId = employee.organizationId;

    // Check if contract already exists
    const existingContract = await this.employeeContractModel.findOne({
      employeeId,
      isDeleted: false,
      status: { $in: [ContractStatus.DRAFT, ContractStatus.PENDING_SIGNATURE] },
    }).exec();

    if (existingContract) {
      throw new BadRequestException('A contract already exists for this employee. Please sign or delete the existing contract first.');
    }

    // Create contract with DRAFT status
    const contract = new this.employeeContractModel({
      employeeId,
      organizationId,
      contractText,
      status: ContractStatus.DRAFT,
    });

    return await contract.save();
  }

  async getContract(employeeId: string): Promise<EmployeeContract | null> {
    await this.findOne(employeeId);
    return await this.employeeContractModel.findOne({
      employeeId,
      isDeleted: false,
    }).sort({ createdAt: -1 }).exec();
  }

  async updateContractText(employeeId: string, contractId: string, contractText: string): Promise<EmployeeContract> {
    await this.findOne(employeeId);

    const contract = await this.employeeContractModel.findOneAndUpdate(
      { _id: contractId, employeeId, isDeleted: false },
      { contractText, status: ContractStatus.DRAFT },
      { new: true }
    ).exec();

    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    return contract;
  }

  async uploadContractPDF(employeeId: string, contractId: string, file: Express.Multer.File): Promise<EmployeeContract> {
    await this.findOne(employeeId);

    if (!file) {
      throw new BadRequestException('PDF file is required');
    }

    // Upload PDF to S3/Cloudinary
    const contractUrl = await this.fileUploadService.uploadFile(file);

    const contract = await this.employeeContractModel.findOneAndUpdate(
      { _id: contractId, employeeId, isDeleted: false },
      { contractUrl, status: ContractStatus.PENDING_SIGNATURE },
      { new: true }
    ).exec();

    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    return contract;
  }

  async signContract(
    employeeId: string,
    contractId: string,
    signatureUrl?: string,
    signatureBase64?: string,
    signedBy?: string,
  ): Promise<EmployeeContract> {
    await this.findOne(employeeId);

    if (!signatureUrl && !signatureBase64) {
      throw new BadRequestException('Either signatureUrl or signatureBase64 is required');
    }

    const updateData: any = {
      signedAt: new Date(),
      status: ContractStatus.SIGNED,
    };

    if (signatureUrl) updateData.signatureUrl = signatureUrl;
    if (signatureBase64) updateData.signatureBase64 = signatureBase64;
    if (signedBy) updateData.signedBy = signedBy;

    const contract = await this.employeeContractModel.findOneAndUpdate(
      { _id: contractId, employeeId, isDeleted: false },
      updateData,
      { new: true }
    ).exec();

    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    return contract;
  }

  async rejectContract(employeeId: string, contractId: string, remarks?: string): Promise<EmployeeContract> {
    await this.findOne(employeeId);

    const contract = await this.employeeContractModel.findOneAndUpdate(
      { _id: contractId, employeeId, isDeleted: false },
      { status: ContractStatus.REJECTED, remarks },
      { new: true }
    ).exec();

    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    return contract;
  }

  async deleteContract(employeeId: string, contractId: string): Promise<void> {
    await this.findOne(employeeId);

    const contract = await this.employeeContractModel.findOneAndUpdate(
      { _id: contractId, employeeId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }
  }
}
