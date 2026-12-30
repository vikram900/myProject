import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EmployeeRole, EmployeeRoleDocument } from 'src/app/schema/employee-role.schema';
import { CreateEmployeeRoleDto } from './dto/create-employee-role.dto';
import { UpdateEmployeeRoleDto } from './dto/update-employee-role.dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class EmployeeRoleService {
  constructor(
    @InjectModel(EmployeeRole.name)
    private readonly employeeRoleModel: Model<EmployeeRoleDocument>,
  ) {}

  async create(createEmployeeRoleDto: CreateEmployeeRoleDto): Promise<EmployeeRole> {
    // Generate role ID
    const roleId = generateId();
    const { name,isCustomized,organizationId } = createEmployeeRoleDto;
    
    const existingRole = await this.employeeRoleModel.findOne({
      name: createEmployeeRoleDto.name,
      isDeleted: false,
    }).exec();

    if (existingRole) {
      throw new BadRequestException(`Employee role with name "${createEmployeeRoleDto.name}" already exists`);
    }

    const role = new this.employeeRoleModel({
      roleId,
      name,
      isCustomized,
      organizationId,
      createdOn: new Date(),
      modifiedOn: new Date(),
    });

    return await role.save();
  }

  async findAll(organizationId?: string): Promise<EmployeeRole[]> {
    const filter: any = { isDeleted: false };
    if (organizationId) filter.organizationId = organizationId;
    return await this.employeeRoleModel.find(filter).sort({ createdOn: -1 }).exec();
  }

  async findOne(id: string): Promise<EmployeeRole> {
    const role = await this.employeeRoleModel.findOne({ roleId: id, isDeleted: false }).exec();
    if (!role) {
      // Try MongoDB _id as fallback
      const roleById = await this.employeeRoleModel.findById(id).exec();
      if (!roleById || roleById.isDeleted) {
        throw new NotFoundException(`Employee role with ID ${id} not found`);
      }
      return roleById;
    }
    return role;
  }

  async update(id: string, updateEmployeeRoleDto: UpdateEmployeeRoleDto): Promise<EmployeeRole> {
    // Try to find by MongoDB _id first, then by roleId
    let role = await this.employeeRoleModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!role) {
      role = await this.employeeRoleModel.findOne({ roleId: id, isDeleted: false }).exec();
    }
    if (!role) {
      throw new NotFoundException(`Employee role with ID ${id} not found`);
    }

    // If name is being updated, check if another role with that name exists
    if (updateEmployeeRoleDto.name && updateEmployeeRoleDto.name !== role.name) {
      const existingRole = await this.employeeRoleModel.findOne({
        name: updateEmployeeRoleDto.name,
        _id: { $ne: role._id },
        isDeleted: false,
      }).exec();

      if (existingRole) {
        throw new BadRequestException(`Employee role with name "${updateEmployeeRoleDto.name}" already exists`);
      }
    }

    // Update the role
    Object.assign(role, updateEmployeeRoleDto);
    role.modifiedOn = new Date();
    
    return await role.save();
  }

  async remove(id: string): Promise<EmployeeRole> {
    const role = await this.employeeRoleModel.findOneAndUpdate(
      { roleId: id, isDeleted: false },
      { isDeleted: true, modifiedOn: new Date() },
      { new: true }
    ).exec();

    if (!role) {
      // Try MongoDB _id as fallback
      const roleById = await this.employeeRoleModel.findByIdAndUpdate(
        id,
        { isDeleted: true, modifiedOn: new Date() },
        { new: true }
      ).exec();
      
      if (!roleById || roleById.isDeleted) {
        throw new NotFoundException(`Employee role with ID ${id} not found`);
      }
      return roleById;
    }

    return role;
  }
}
