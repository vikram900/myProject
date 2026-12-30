import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MembershipSubscriptions, membershipSubscriptionsSchemaType, SubscriptionStatus } from 'src/app/schema';
import { CreateMembershipSubscriptionDto, UpdateMembershipSubscriptionDto, PaginatedMembershipSubscriptionsDto } from './dto';

@Injectable()
export class MembershipSubscriptionsService {
    constructor(
        @InjectModel(MembershipSubscriptions.name) private membershipSubscriptionsModel: Model<membershipSubscriptionsSchemaType>
    ) {}

    async createMembershipSubscription(createDto: CreateMembershipSubscriptionDto): Promise<any> {
        try {
            // Validate dates
            const fromDate = new Date(createDto.fromDate);
            const tillDate = new Date(createDto.tillDate);
            
            if (fromDate >= tillDate) {
                throw new BadRequestException('fromDate must be before tillDate');
            }

            // Check if user already has an active subscription for the same category
            if (createDto.status === SubscriptionStatus.ACTIVE) {
                const existingActiveSubscription = await this.membershipSubscriptionsModel.findOne({
                    userId: createDto.userId,
                    categoryCode: createDto.categoryCode,
                    status: SubscriptionStatus.ACTIVE
                });

                if (existingActiveSubscription) {
                    throw new BadRequestException('User already has an active subscription for this category');
                }
            }

            const membershipSubscription = new this.membershipSubscriptionsModel({
                ...createDto,
                fromDate,
                tillDate,
                createdAt: new Date(),
                updatedAt: new Date()
            });

            const savedSubscription = await membershipSubscription.save();
            return {
                success: true,
                message: 'Membership subscription created successfully',
                data: savedSubscription
            };
        } catch (error) {
            throw error;
        }
    }

    async getAllMembershipSubscriptions(query: PaginatedMembershipSubscriptionsDto): Promise<any> {
        try {
            const { 
                pageNumber = 1, 
                pageSize = 10, 
                search = '', 
                userId, 
                planId, 
                categoryCode, 
                status, 
                fromDate, 
                toDate 
            } = query;
            
            // Ensure pageNumber and pageSize are valid numbers
            const validPageNumber = Math.max(1, Math.floor(Number(pageNumber)) || 1);
            const validPageSize = Math.min(100, Math.max(1, Math.floor(Number(pageSize)) || 10));
            
            // Build filter object
            const filter: any = {};
            
            if (search) {
                filter.$or = [
                    { planName: { $regex: search, $options: 'i' } },
                    { paymentId: { $regex: search, $options: 'i' } }
                ];
            }
            
            if (userId) {
                filter.userId = userId;
            }
            
            if (planId) {
                filter.planId = planId;
            }
            
            if (categoryCode) {
                filter.categoryCode = categoryCode;
            }
            
            if (status) {
                filter.status = status;
            }
            
            if (fromDate || toDate) {
                filter.fromDate = {};
                if (fromDate) {
                    filter.fromDate.$gte = new Date(fromDate);
                }
                if (toDate) {
                    filter.fromDate.$lte = new Date(toDate);
                }
            }

            // Calculate skip value
            const skip = (validPageNumber - 1) * validPageSize;

            // Get total count
            const totalCount = await this.membershipSubscriptionsModel.countDocuments(filter);

            // Get paginated data
            const subscriptions = await this.membershipSubscriptionsModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(validPageSize)
                .lean();

            return {
                success: true,
                message: 'Membership subscriptions retrieved successfully',
                data: {
                    subscriptions,
                    pagination: {
                        pageNumber: validPageNumber,
                        pageSize: validPageSize,
                        totalCount,
                        totalPages: Math.ceil(totalCount / validPageSize)
                    }
                }
            };
        } catch (error) {
            throw error;
        }
    }

    async getMembershipSubscriptionById(id: string): Promise<any> {
        try {
            const subscription = await this.membershipSubscriptionsModel.findById(id).lean();
            
            if (!subscription) {
                throw new NotFoundException('Membership subscription not found');
            }

            return {
                success: true,
                message: 'Membership subscription retrieved successfully',
                data: subscription
            };
        } catch (error) {
            throw error;
        }
    }

    async getSubscriptionsByUserId(userId: string): Promise<any> {
        try {
            const subscriptions = await this.membershipSubscriptionsModel
                .find({ userId })
                .sort({ createdAt: -1 })
                .lean();

            return {
                success: true,
                message: 'User subscriptions retrieved successfully',
                data: subscriptions
            };
        } catch (error) {
            throw error;
        }
    }

    async getActiveSubscriptionsByUserId(userId: string): Promise<any> {
        try {
            const activeSubscriptions = await this.membershipSubscriptionsModel
                .find({ 
                    userId, 
                    status: SubscriptionStatus.ACTIVE,
                    tillDate: { $gte: new Date() }
                })
                .sort({ tillDate: 1 })
                .lean();

            return {
                success: true,
                message: 'Active user subscriptions retrieved successfully',
                data: activeSubscriptions
            };
        } catch (error) {
            throw error;
        }
    }

    async updateMembershipSubscription(id: string, updateDto: UpdateMembershipSubscriptionDto): Promise<any> {
        try {
            // Check if subscription exists
            const existingSubscription = await this.membershipSubscriptionsModel.findById(id);
            if (!existingSubscription) {
                throw new NotFoundException('Membership subscription not found');
            }

            // Validate dates if being updated
            if (updateDto.fromDate || updateDto.tillDate) {
                const fromDate = updateDto.fromDate ? new Date(updateDto.fromDate) : existingSubscription.fromDate;
                const tillDate = updateDto.tillDate ? new Date(updateDto.tillDate) : existingSubscription.tillDate;
                
                if (fromDate >= tillDate) {
                    throw new BadRequestException('fromDate must be before tillDate');
                }
            }

            // Check for active subscription conflicts if status is being updated to ACTIVE
            if (updateDto.status === SubscriptionStatus.ACTIVE && 
                existingSubscription.status !== SubscriptionStatus.ACTIVE) {
                const existingActiveSubscription = await this.membershipSubscriptionsModel.findOne({
                    userId: existingSubscription.userId,
                    categoryCode: existingSubscription.categoryCode,
                    status: SubscriptionStatus.ACTIVE,
                    _id: { $ne: id }
                });

                if (existingActiveSubscription) {
                    throw new BadRequestException('User already has an active subscription for this category');
                }
            }

            const updatedSubscription = await this.membershipSubscriptionsModel.findByIdAndUpdate(
                id,
                {
                    ...updateDto,
                    updatedAt: new Date()
                },
                { new: true }
            ).lean();

            return {
                success: true,
                message: 'Membership subscription updated successfully',
                data: updatedSubscription
            };
        } catch (error) {
            throw error;
        }
    }

    async updateSubscriptionStatus(id: string, status: SubscriptionStatus): Promise<any> {
        try {
            const subscription = await this.membershipSubscriptionsModel.findById(id);
            
            if (!subscription) {
                throw new NotFoundException('Membership subscription not found');
            }

            // Check for active subscription conflicts if activating
            if (status === SubscriptionStatus.ACTIVE && subscription.status !== SubscriptionStatus.ACTIVE) {
                const existingActiveSubscription = await this.membershipSubscriptionsModel.findOne({
                    userId: subscription.userId,
                    categoryCode: subscription.categoryCode,
                    status: SubscriptionStatus.ACTIVE,
                    _id: { $ne: id }
                });

                if (existingActiveSubscription) {
                    throw new BadRequestException('User already has an active subscription for this category');
                }
            }

            const updatedSubscription = await this.membershipSubscriptionsModel.findByIdAndUpdate(
                id,
                {
                    status,
                    updatedAt: new Date()
                },
                { new: true }
            ).lean();

            return {
                success: true,
                message: `Subscription status updated to ${status} successfully`,
                data: updatedSubscription
            };
        } catch (error) {
            throw error;
        }
    }

    async deleteMembershipSubscription(id: string): Promise<any> {
        try {
            const subscription = await this.membershipSubscriptionsModel.findByIdAndDelete(id);
            
            if (!subscription) {
                throw new NotFoundException('Membership subscription not found');
            }

            return {
                success: true,
                message: 'Membership subscription deleted successfully'
            };
        } catch (error) {
            throw error;
        }
    }

    async getExpiredSubscriptions(): Promise<any> {
        try {
            const expiredSubscriptions = await this.membershipSubscriptionsModel
                .find({
                    status: SubscriptionStatus.ACTIVE,
                    tillDate: { $lt: new Date() }
                })
                .lean();

            return {
                success: true,
                message: 'Expired subscriptions retrieved successfully',
                data: expiredSubscriptions
            };
        } catch (error) {
            throw error;
        }
    }

    async getSubscriptionsByCategory(categoryCode: string): Promise<any> {
        try {
            const subscriptions = await this.membershipSubscriptionsModel
                .find({ categoryCode })
                .sort({ createdAt: -1 })
                .lean();

            return {
                success: true,
                message: `Subscriptions for category ${categoryCode} retrieved successfully`,
                data: subscriptions
            };
        } catch (error) {
            throw error;
        }
    }

    // async getSubscriptionStats(): Promise<any> {
    //     try {
    //         const stats = await this.membershipSubscriptionsModel.aggregate([
    //             {
    //                 $group: {
    //                     _id: '$status',
    //                     count: { $sum: 1 },
    //                     totalRevenue: { $sum: '$pricePaid' }
    //                 }
    //             }
    //         ]);

    //         const categoryStats = await this.membershipSubscriptionsModel.aggregate([
    //             {
    //                 $group: {
    //                     _id: '$categoryCode',
    //                     count: { $sum: 1 },
    //                     totalRevenue: { $sum: '$pricePaid' }
    //                 }
    //             }
    //         ]);

    //         return {
    //             success: true,
    //             message: 'Subscription statistics retrieved successfully',
    //             data: {
    //                 statusStats: stats,
    //                 categoryStats: categoryStats
    //             }
    //         };
    //     } catch (error) {
    //         throw error;
    //     }
    // }
}
