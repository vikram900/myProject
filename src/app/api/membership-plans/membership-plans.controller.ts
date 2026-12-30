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
import { ApiTags, ApiOperation, ApiParam, ApiHeader } from '@nestjs/swagger';
import { MembershipPlansService } from './membership-plans.service';
import { 
    CreateMembershipPlansDto, 
    UpdateMembershipPlansDto, 
    PaginatedMembershipPlansDto 
} from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('membership-plans')
@Controller('membership-plans')
export class MembershipPlansController {
    constructor(private membershipPlansService: MembershipPlansService) {}

    @Post('/create')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Create a new membership plan' })
    @HttpCode(HttpStatus.CREATED)
    async createMembershipPlan(@Body() createDto: CreateMembershipPlansDto) {
        try {
            const data = await this.membershipPlansService.createMembershipPlan(createDto);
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
    @ApiOperation({ summary: 'Get paginated list of membership plans' })
    @HttpCode(HttpStatus.OK)
    async getAllMembershipPlans(@Query() query: PaginatedMembershipPlansDto) {
        try {
            const data = await this.membershipPlansService.getAllMembershipPlans(query);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/simple-list')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get simple list of all membership plans' })
    @HttpCode(HttpStatus.OK)
    async getSimpleList() {
        try {
            const data = await this.membershipPlansService.getSimpleList();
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
    @ApiOperation({ summary: 'Get membership plans by category code' })
    @ApiParam({ name: 'categoryCode', description: 'Category code (AMB_AGENCY, AMB_DRIVER, BIKE_RIDER)' })
    @HttpCode(HttpStatus.OK)
    async getPlansByCategory(@Param('categoryCode') categoryCode: string) {
        try {
            const data = await this.membershipPlansService.getPlansByCategory(categoryCode);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/category/:categoryCode/active')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get active membership plans by category code' })
    @ApiParam({ name: 'categoryCode', description: 'Category code (AMB_AGENCY, AMB_DRIVER, BIKE_RIDER)' })
    @HttpCode(HttpStatus.OK)
    async getActivePlansByCategory(@Param('categoryCode') categoryCode: string) {
        try {
            const data = await this.membershipPlansService.getActivePlansByCategory(categoryCode);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/categories')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all available category codes' })
    @HttpCode(HttpStatus.OK)
    async getAvailableCategories() {
        try {
            const data = await this.membershipPlansService.getAvailableCategories();
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/active')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get all active membership plans' })
    @HttpCode(HttpStatus.OK)
    async getActiveMembershipPlans() {
        try {
            const data = await this.membershipPlansService.getActiveMembershipPlans();
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Get('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get membership plan by ID' })
    @ApiParam({ name: 'id', description: 'Membership plan ID' })
    @HttpCode(HttpStatus.OK)
    async getMembershipPlanById(@Param('id') id: string) {
        try {
            const data = await this.membershipPlansService.getMembershipPlanById(id);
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
    @ApiOperation({ summary: 'Update membership plan by ID' })
    @ApiParam({ name: 'id', description: 'Membership plan ID' })
    @HttpCode(HttpStatus.OK)
    async updateMembershipPlan(
        @Param('id') id: string,
        @Body() updateDto: UpdateMembershipPlansDto
    ) {
        try {
            const data = await this.membershipPlansService.updateMembershipPlan(id, updateDto);
            return data;
        } catch (error) {
            throw error;
        }
    }

    @Put('/:id/toggle-status')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Toggle membership plan active status' })
    @ApiParam({ name: 'id', description: 'Membership plan ID' })
    @HttpCode(HttpStatus.OK)
    async toggleMembershipPlanStatus(@Param('id') id: string) {
        try {
            const data = await this.membershipPlansService.toggleMembershipPlanStatus(id);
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
    @ApiOperation({ summary: 'Delete membership plan by ID' })
    @ApiParam({ name: 'id', description: 'Membership plan ID' })
    @HttpCode(HttpStatus.OK)
    async deleteMembershipPlan(@Param('id') id: string) {
        try {
            const data = await this.membershipPlansService.deleteMembershipPlan(id);
            return data;
        } catch (error) {
            throw error;
        }
    }
}
