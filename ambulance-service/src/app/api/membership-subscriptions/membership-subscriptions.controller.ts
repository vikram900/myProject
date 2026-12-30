import { 
    Controller, 
    Get, 
    Post, 
    Put, 
    Delete, 
    Body, 
    Param, 
    Query, 
    HttpCode, 
    HttpStatus,
    UseGuards
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { MembershipSubscriptionsService } from './membership-subscriptions.service';
import { 
    CreateMembershipSubscriptionDto, 
    UpdateMembershipSubscriptionDto, 
    PaginatedMembershipSubscriptionsDto 
} from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { SubscriptionStatus } from 'src/app/schema';

@ApiTags('membership-subscriptions')
@Controller('membership-subscriptions')
export class MembershipSubscriptionsController {
    constructor(private membershipSubscriptionsService: MembershipSubscriptionsService) {}

    @Post('/create')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Create a new membership subscription' })
    @HttpCode(HttpStatus.CREATED)
    async createMembershipSubscription(@Body() createDto: CreateMembershipSubscriptionDto) {
        try {
            const data = await this.membershipSubscriptionsService.createMembershipSubscription(createDto);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/list')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get paginated list of membership subscriptions' })
    @HttpCode(HttpStatus.OK)
    async getAllMembershipSubscriptions(@Query() query: PaginatedMembershipSubscriptionsDto) {
        try {
            const data = await this.membershipSubscriptionsService.getAllMembershipSubscriptions(query);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/user/:userId')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all subscriptions for a specific user' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    @HttpCode(HttpStatus.OK)
    async getSubscriptionsByUserId(@Param('userId') userId: string) {
        try {
            const data = await this.membershipSubscriptionsService.getSubscriptionsByUserId(userId);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/user/:userId/active')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get active subscriptions for a specific user' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    @HttpCode(HttpStatus.OK)
    async getActiveSubscriptionsByUserId(@Param('userId') userId: string) {
        try {
            const data = await this.membershipSubscriptionsService.getActiveSubscriptionsByUserId(userId);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/category/:categoryCode')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all subscriptions for a specific category' })
    @ApiParam({ name: 'categoryCode', description: 'Category code (AMB_AGENCY, AMB_DRIVER, BIKE_RIDER)' })
    @HttpCode(HttpStatus.OK)
    async getSubscriptionsByCategory(@Param('categoryCode') categoryCode: string) {
        try {
            const data = await this.membershipSubscriptionsService.getSubscriptionsByCategory(categoryCode);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/expired')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all expired subscriptions' })
    @HttpCode(HttpStatus.OK)
    async getExpiredSubscriptions() {
        try {
            const data = await this.membershipSubscriptionsService.getExpiredSubscriptions();
            return data;
        } catch (error) {
            throw error;
        }
    }

    // @Get('/stats')
    // @ApiHeader({
    //     name: 'x-access-token',
    //     required: true
    // })
    // @UseGuards(JwtAuthGuard)
    // @ApiOperation({ summary: 'Get subscription statistics' })
    // @HttpCode(HttpStatus.OK)
    // async getSubscriptionStats() {
    //     try {
    //         const data = await this.membershipSubscriptionsService.getSubscriptionStats();
    //         return data;
    //     } catch (error) {
    //         throw error;
    //     }
    // }

    @Get('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get membership subscription by ID' })
    @ApiParam({ name: 'id', description: 'Membership subscription ID' })
    @HttpCode(HttpStatus.OK)
    async getMembershipSubscriptionById(@Param('id') id: string) {
        try {
            const data = await this.membershipSubscriptionsService.getMembershipSubscriptionById(id);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Put('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Update membership subscription by ID' })
    @ApiParam({ name: 'id', description: 'Membership subscription ID' })
    @HttpCode(HttpStatus.OK)
    async updateMembershipSubscription(
        @Param('id') id: string,
        @Body() updateDto: UpdateMembershipSubscriptionDto
    ) {
        try {
            const data = await this.membershipSubscriptionsService.updateMembershipSubscription(id, updateDto);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Put('/:id/status')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Update subscription status' })
    @ApiParam({ name: 'id', description: 'Membership subscription ID' })
    @ApiQuery({ name: 'status', enum: SubscriptionStatus, description: 'New status' })
    @HttpCode(HttpStatus.OK)
    async updateSubscriptionStatus(
        @Param('id') id: string,
        @Query('status') status: SubscriptionStatus
    ) {
        try {
            const data = await this.membershipSubscriptionsService.updateSubscriptionStatus(id, status);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Delete('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Delete membership subscription by ID' })
    @ApiParam({ name: 'id', description: 'Membership subscription ID' })
    @HttpCode(HttpStatus.OK)
    async deleteMembershipSubscription(@Param('id') id: string) {
        try {
            const data = await this.membershipSubscriptionsService.deleteMembershipSubscription(id);
            return data;
        } catch (error) {
            throw error;
        }
    }
}
