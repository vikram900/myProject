import { Controller, Body, Post, Get, Query, HttpCode, HttpStatus, Param, Delete, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FaqManagementService } from './faq-management.service';
import { 
    CreateFaqCategory, 
    UpdateFaqCategory, 
    FaqCategoryGetList,
    CreateFaq,
    UpdateFaq,
    FaqGetList,
    FaqByCategoryAndReference
} from './dto';

@ApiTags('FAQ Management')
@Controller('faq-management')
export class FaqManagementController {
    constructor(private readonly faqService: FaqManagementService) { }

    
    
    @Post('/category')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Create a new FAQ category' })
    @ApiResponse({ status: 200, description: 'FAQ category created successfully' })
    async addCategory(@Body() model: CreateFaqCategory) {
        return await this.faqService.addCategory(model)
    }

    @Get('/category')
    @HttpCode(HttpStatus.OK)
    async getCategoryList(@Query() model: FaqCategoryGetList) {
        return await this.faqService.getCategoryList(model)
    }

    @Delete('/category/:id')
    @HttpCode(HttpStatus.OK)
    async removeCategory(@Param('id') id: string) {
        return await this.faqService.removeCategory(id)
    }

    @Put('/category/:id')
    @HttpCode(HttpStatus.OK)
    async updateCategory(@Param('id') id: string, @Body() model: UpdateFaqCategory) {
        return await this.faqService.updateCategory(id, model)
    }

    // FAQ Endpoints
    @Post('/faq')
    @HttpCode(HttpStatus.OK)
    async addFaq(@Body() model: CreateFaq) {
        return await this.faqService.addFaq(model)
    }

    @Get('/faq')
    @HttpCode(HttpStatus.OK)
    async getFaqList(@Query() model: FaqGetList) {
        return await this.faqService.getFaqList(model)
    }

    @Delete('/faq/:id')
    @HttpCode(HttpStatus.OK)
    async removeFaq(@Param('id') id: string) {
        return await this.faqService.removeFaq(id)
    }

    @Put('/faq/:id')
    @HttpCode(HttpStatus.OK)
    async updateFaq(@Param('id') id: string, @Body() model: UpdateFaq) {
        return await this.faqService.updateFaq(id, model)
    }

    // Get FAQs by Category and Reference ID
    @Get('/faqs/:reference_id')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Get FAQs by reference ID (e.g., doctor ID, hospital ID)' })
    @ApiResponse({ status: 200, description: 'FAQs retrieved successfully' })
    async getFaqsByCategoryAndReference(
        @Param('reference_id') reference_id: string,
        @Query() query: Omit<FaqByCategoryAndReference, 'reference_id'>
    ) {
        const model: FaqByCategoryAndReference = {
            reference_id,
            pageSize: query.pageSize,
            pageNumber: query.pageNumber
        };
        return await this.faqService.getFaqsByCategoryAndReference(model)
    }
}
