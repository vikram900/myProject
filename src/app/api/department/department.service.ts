import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Department, DepartmentDocument, DepartmentStatus } from 'src/app/schema/department.schema';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class DepartmentService {
  constructor(
    @InjectModel(Department.name)
    private readonly departmentModel: Model<DepartmentDocument>,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
    // Generate department ID
    const departmentId = generateId();
     const {name,isCustomized,organizationId} = createDepartmentDto;
    
    const existingDepartment = await this.departmentModel.findOne({
      name,isCustomized,organizationId,
      isDeleted: false,
    }).exec();

    if (existingDepartment) {
      throw new BadRequestException(`Department with name "${createDepartmentDto.name}" already exists`);
    }

    const department = new this.departmentModel({
      departmentId,
      name,
      isCustomized: isCustomized ?? false,
      organizationId: organizationId ?? null,
      createdOn: new Date(),
      modifiedOn: new Date(),
    });

    return await department.save();
  }

  async findAll(organizationId?: string): Promise<Department[]> {
    const filter: any = { isDeleted: false };
    if (organizationId) filter.organizationId = organizationId;
    return await this.departmentModel.find(filter).sort({ createdOn: -1 }).exec();
  }

  async findByStatus(isActive: boolean, organizationId?: string): Promise<Department[]> {
    const status = isActive ? DepartmentStatus.ACTIVE : DepartmentStatus.INACTIVE;
    const filter: any = { status, isDeleted: false };
    if (organizationId) filter.organizationId = organizationId;
    return await this.departmentModel.find(filter).sort({ createdOn: -1 }).exec();
  }

  async findOne(id: string): Promise<Department> {
    return await this.departmentModel.findOne({ departmentId: id, isDeleted: false }).exec();
  }

  async update(id: string, updateDepartmentDto: UpdateDepartmentDto): Promise<Department> {
    // Try to find by MongoDB _id first, then by departmentId
    let department = await this.departmentModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!department) {
      department = await this.departmentModel.findOne({ departmentId: id, isDeleted: false }).exec();
    }
    if (!department) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    // If name is being updated, check if another department with that name exists
    if (updateDepartmentDto.name && updateDepartmentDto.name !== department.name) {
      const existingDepartment = await this.departmentModel.findOne({
        name: updateDepartmentDto.name,
        _id: { $ne: department._id },
      }).exec();

      if (existingDepartment) {
        throw new BadRequestException(`Department with name "${updateDepartmentDto.name}" already exists`);
      }
    }

    // Update the department
    Object.assign(department, updateDepartmentDto);
    department.modifiedOn = new Date();
    
    return await department.save();
  }

  async remove(id: string): Promise<Department> {
    // Try to delete by MongoDB _id first, then by departmentId
    
    return await this.departmentModel.findOneAndUpdate({ departmentId: id }, { isDeleted: true, modifiedOn: new Date() }, { new: true }).exec();
  }

  
}
