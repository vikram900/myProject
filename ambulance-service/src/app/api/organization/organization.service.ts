import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { USER } from 'src/app/schema/user.schema';
import { Login } from 'src/app/schema/login.schema';
import { Organization, OrganizationDocument } from 'src/app/schema/organization.schema';
import { roleType } from 'src/app/schema/user.schema';
import { hashPassword } from '@app/common';
import { CreateOrganizationDto } from './dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class OrganizationService {
  constructor(
    @InjectModel(USER.name) private readonly userModel: Model<USER>,
    @InjectModel(Login.name) private readonly loginModel: Model<Login>,
    @InjectModel(Organization.name) private readonly organizationModel: Model<OrganizationDocument>,
  ) {}

  
  async create(dto: CreateOrganizationDto): Promise<OrganizationDocument> {
    const existingUser = await this.userModel.findOne({
      $or: [{ email: dto.email }, ...(dto.phoneNumber ? [{ phoneNumber: dto.phoneNumber }] : [])],
      role: roleType.ORGANIZATION,
    });
    if (existingUser) {
      throw new BadRequestException('An organization with this email or phone already exists');
    }

    const userId = generateId();
    const organizationId = generateId();
    const hashedPassword = hashPassword(dto.password);
    const now = new Date();

    await this.userModel.create({
      userId,
      email: dto.email,
      phoneNumber: dto.phoneNumber ?? null,
      password: hashedPassword,
      role: roleType.ORGANIZATION,
      createdOn: now,
      modifiedOn: now,
    });

    const organization = await this.organizationModel.create({
      organizationId,
      userId,
      name: dto.name,
      email: dto.email,
      phoneNumber: dto.phoneNumber ?? null,
      address: dto.address ?? null,
      industryType: dto.industryType ?? null,
      isActive: true,
      createdOn: now,
      modifiedOn: now,
    });

    await this.loginModel.create({
      userId,
      password: hashedPassword,
      lastLogin: now,
      createdOn: now,
      modifiedOn: now,
    });

    return organization;
  }

  async findByUserId(userId: string): Promise<OrganizationDocument | null> {
    return this.organizationModel.findOne({ userId, isActive: true }).exec();
  }

  async findByOrganizationId(organizationId: string): Promise<OrganizationDocument | null> {
    return this.organizationModel.findOne({ organizationId, isActive: true }).exec();
  }
}
