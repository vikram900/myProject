import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MembershipPlans, membershipPlansSchemaType } from 'src/app/schema';
import { CreateMembershipPlansDto, UpdateMembershipPlansDto, PaginatedMembershipPlansDto } from './dto';

@Injectable()
export class MembershipPlansService {
    constructor(
        @InjectModel(MembershipPlans.name) private membershipPlansModel: Model<membershipPlansSchemaType>
    ) {}

    async createMembershipPlan(createDto: CreateMembershipPlansDto): Promise<any> {
        try {
            // Check if code already exists
            const existingPlan = await this.membershipPlansModel.findOne({ code: createDto.code });
            if (existingPlan) {
                throw new BadRequestException('Membership plan with this code already exists');
            }

            const membershipPlan = new this.membershipPlansModel({
                ...createDto,
                createdAt: new Date(),
                updatedAt: new Date()
            });

            const savedPlan = await membershipPlan.save();
            return {
                success: true,
                message: 'Membership plan created successfully',
                data: savedPlan
            };
        } catch (error) {
            throw error;
        }
    }

    async getAllMembershipPlans(query: PaginatedMembershipPlansDto): Promise<any> {
        try {
            // Parse query parameters with proper defaults
            const pageNumber = parseInt(query.pageNumber) || 1;
            const pageSize = parseInt(query.pageSize) || 10;
            const search = query.search || '';
            const isActive = query.isActive === 'true' ? true : query.isActive === 'false' ? false : undefined;
            
            // Build filter object
            const filter: any = {};
            
            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { code: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ];
            }
            
            if (isActive !== undefined) {
                filter.isActive = isActive;
            }

            // Calculate skip value
            const skip = (pageNumber - 1) * pageSize;

            // Get total count
            const totalCount = await this.membershipPlansModel.countDocuments(filter);

            // Get paginated data
            const membershipPlans = await this.membershipPlansModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize)
                .lean();

            return {
                success: true,
                message: 'Membership plans retrieved successfully',
                data: {
                    membershipPlans,
                    pagination: {
                        pageNumber,
                        pageSize,
                        totalCount,
                        totalPages: Math.ceil(totalCount / pageSize)
                    }
                }
            };
        } catch (error) {
            throw error;
        }
    }

    async getMembershipPlanById(id: string): Promise<any> {
        try {
            const membershipPlan = await this.membershipPlansModel.findOne({ id: id }).lean();
            
            if (!membershipPlan) {
                throw new NotFoundException('Membership plan not found');
            }

            return {
                success: true,
                message: 'Membership plan retrieved successfully',
                data: membershipPlan
            };
        } catch (error) {
            throw error;
        }
    }

    async updateMembershipPlan(id: string, updateDto: UpdateMembershipPlansDto): Promise<any> {
        try {
            // Check if membership plan exists
            const existingPlan = await this.membershipPlansModel.findOne({ id: id });
            if (!existingPlan) {
                throw new NotFoundException('Membership plan not found');
            }

            // If code is being updated, check if it already exists for another plan
            if (updateDto.code && updateDto.code !== existingPlan.code) {
                const codeExists = await this.membershipPlansModel.findOne({ 
                    code: updateDto.code, 
                    id: { $ne: id } 
                });
                if (codeExists) {
                    throw new BadRequestException('Membership plan with this code already exists');
                }
            }

            const updatedPlan = await this.membershipPlansModel.findOneAndUpdate(
                { id: id },
                {
                    ...updateDto,
                    updatedAt: new Date()
                },
                { new: true }
            ).lean();

            return {
                success: true,
                message: 'Membership plan updated successfully',
                data: updatedPlan
            };
        } catch (error) {
            throw error;
        }
    }

    async deleteMembershipPlan(id: string): Promise<any> {
        try {
            const membershipPlan = await this.membershipPlansModel.findOneAndDelete({ id: id });
            
            if (!membershipPlan) {
                throw new NotFoundException('Membership plan not found');
            }

            return {
                success: true,
                message: 'Membership plan deleted successfully'
            };
        } catch (error) {
            throw error;
        }
    }

    async toggleMembershipPlanStatus(id: string): Promise<any> {
        try {
            const membershipPlan = await this.membershipPlansModel.findOne({ id: id });
            
            if (!membershipPlan) {
                throw new NotFoundException('Membership plan not found');
            }

            const updatedPlan = await this.membershipPlansModel.findOneAndUpdate(
                { id: id },
                {
                    isActive: !membershipPlan.isActive,
                    updatedAt: new Date()
                },
                { new: true }
            ).lean();

            return {
                success: true,
                message: `Membership plan ${updatedPlan.isActive ? 'activated' : 'deactivated'} successfully`,
                data: updatedPlan
            };
        } catch (error) {
            throw error;
        }
    }

    async getActiveMembershipPlans(): Promise<any> {
        try {
            const activePlans = await this.membershipPlansModel
                .find({ isActive: true })
                .sort({ name: 1 })
                .lean();

            return {
                success: true,
                message: 'Active membership plans retrieved successfully',
                data: activePlans
            };
        } catch (error) {
            throw error;
        }
    }

    async getSimpleList(): Promise<any> {
        try {
            const allPlans = await this.membershipPlansModel
                .find({})
                .sort({ createdAt: -1 })
                .lean();

            return {
                success: true,
                message: 'All membership plans retrieved successfully',
                data: allPlans
            };
        } catch (error) {
            throw error;
        }
    }

    async getPlansByCategory(categoryCode: string): Promise<any> {
        try {
            const plans = await this.membershipPlansModel
                .find({ code: categoryCode })
                .sort({ createdAt: -1 })
                .lean();

            return {
                success: true,
                message: `Membership plans for category ${categoryCode} retrieved successfully`,
                data: plans
            };
        } catch (error) {
            throw error;
        }
    }

    async getActivePlansByCategory(categoryCode: string): Promise<any> {
        try {
            const activePlans = await this.membershipPlansModel
                .find({ code: categoryCode, isActive: true })
                .sort({ name: 1 })
                .lean();

            return {
                success: true,
                message: `Active membership plans for category ${categoryCode} retrieved successfully`,
                data: activePlans
            };
        } catch (error) {
            throw error;
        }
    }

    async getAvailableCategories(): Promise<any> {
        try {
            const categories = await this.membershipPlansModel
                .distinct('code')
                .lean();

            return {
                success: true,
                message: 'Available category codes retrieved successfully',
                data: categories
            };
        } catch (error) {
            throw error;
        }
    }
}
