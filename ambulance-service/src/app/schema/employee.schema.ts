import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum EmployeeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other',
}

export enum MaritalStatus {
  SINGLE = 'Single',
  MARRIED = 'Married',
  DIVORCED = 'Divorced',
  WIDOWED = 'Widowed',
}

export enum EmploymentType {
  FULL_TIME = 'Full-time',
  PART_TIME = 'Part-time',
  CONTRACT = 'Contract',
  INTERN = 'Intern',
}

export enum AccountType {
  CHECKING = 'Checking',
  SAVINGS = 'Savings',
}

@Schema({ _id: false })
export class Address {
  @Prop({ required: false })
  streetAddress?: string;

  @Prop({ required: false })
  city?: string;

  @Prop({ required: false })
  state?: string;

  @Prop({ required: false })
  zipCode?: string;
}

export const AddressSchema = SchemaFactory.createForClass(Address);

@Schema({ _id: false })
export class EmergencyContact {
  @Prop({ required: false })
  contactName?: string;

  @Prop({ required: false })
  relationship?: string;

  @Prop({ required: false })
  contactPhone?: string;
}

export const EmergencyContactSchema = SchemaFactory.createForClass(EmergencyContact);

@Schema({ _id: false })
export class BankDetails {
  @Prop({ required: false })
  bankName?: string;

  @Prop({ required: false, enum: AccountType })
  accountType?: AccountType;

  @Prop({ required: false })
  accountNumber?: string;

  @Prop({ required: false })
  routingNumber?: string;
}

export const BankDetailsSchema = SchemaFactory.createForClass(BankDetails);

@Schema({ _id: false })
export class EmploymentDetails {
  @Prop({ required: false })
  empCode?: string;

  @Prop({ required: false })
  departmentId?: string;

  @Prop({ required: false })
  employeeRoleId?: string;

  @Prop({ required: false, enum: EmploymentType })
  employmentType?: EmploymentType;

  @Prop({ required: false })
  joinDate?: Date;

  @Prop({ required: false })
  basicSalary?: number;

  @Prop({ required: false })
  reportingManager?: string;

  @Prop({ required: false })
  workLocation?: string;
}

export const EmploymentDetailsSchema = SchemaFactory.createForClass(EmploymentDetails);

// Embedded Education (also stored in EmployeeEducation collection)
@Schema({ _id: true })
export class EducationEmbedded {
  @Prop({ required: false })
  degree?: string;

  @Prop({ required: false })
  institution?: string;

  @Prop({ required: false })
  fieldOfStudy?: string;

  @Prop({ required: false })
  startDate?: Date;

  @Prop({ required: false })
  endDate?: Date;

  @Prop({ required: false })
  grade?: string;
}

export const EducationEmbeddedSchema = SchemaFactory.createForClass(EducationEmbedded);

// Embedded Experience (also stored in EmployeeExperience collection)
@Schema({ _id: true })
export class ExperienceEmbedded {
  @Prop({ required: false })
  companyName?: string;

  @Prop({ required: false })
  position?: string;

  @Prop({ required: false })
  startDate?: Date;

  @Prop({ required: false })
  endDate?: Date;

  @Prop({ required: false })
  description?: string;
}

export const ExperienceEmbeddedSchema = SchemaFactory.createForClass(ExperienceEmbedded);

export type EmployeeDocument = Employee & Document;

@Schema({ timestamps: true })
export class Employee {
  @Prop({ required: true})
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  // Personal Information
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: false })
  dateOfBirth?: Date;

  @Prop({ required: false, enum: Gender })
  gender?: Gender;

  @Prop({ required: false, enum: MaritalStatus })
  maritalStatus?: MaritalStatus;

  @Prop({ required: false })
  nationality?: string;

  @Prop({ required: false })
  bloodGroup?: string;

  @Prop({ required: false })
  sugar?: boolean;

  @Prop({ required: false })
  bp?: boolean;

  // Address Information
  @Prop({ type: AddressSchema, required: false })
  address?: Address;

  // Emergency Contact
  @Prop({ type: EmergencyContactSchema, required: false })
  emergencyContact?: EmergencyContact;

  // Embedded: Education, Experience, EmploymentDetails (synced with separate collections)
  @Prop({ type: [EducationEmbeddedSchema], required: false, default: [] })
  education?: EducationEmbedded[];

  @Prop({ type: [ExperienceEmbeddedSchema], required: false, default: [] })
  experience?: ExperienceEmbedded[];

  @Prop({ type: EmploymentDetailsSchema, required: false })
  employmentDetails?: EmploymentDetails;

  // Bank Details
  @Prop({ type: BankDetailsSchema, required: false })
  bankDetails?: BankDetails;

  // Status and Metadata
  @Prop({ required: false, default: EmployeeStatus.ACTIVE, enum: EmployeeStatus })
  status?: EmployeeStatus;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);

EmployeeSchema.index({ organizationId: 1, isDeleted: 1 });
