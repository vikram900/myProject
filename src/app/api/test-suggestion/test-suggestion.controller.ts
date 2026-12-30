import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Delete, NotFoundException } from '@nestjs/common';
import { TestSuggestionService } from './test-suggestion.service';
import { ApiTags } from '@nestjs/swagger';
import { TestSuggestionAdd,TestSuggestionUpdate,TestSuggestionGetAll } from './dto';

@ApiTags('test-suggestion')
@Controller('test-suggestion')
export class TestSuggestionController {


    constructor(
        private readonly testSuggestionService:TestSuggestionService
    ){}


      @Post('/add')
        @HttpCode(HttpStatus.CREATED)
        async add(@Body() model: TestSuggestionAdd) {
            const data = await this.testSuggestionService.addTestSuggestion(model)
            return data;
    
        }
    
        @Get('/getby/:id')
        @HttpCode(HttpStatus.OK)
        async getOne(@Param('id') id: string) {
            const data = await this.testSuggestionService.getOne(id)
            return data;
    
        }
        @Get('/get/list')
        @HttpCode(HttpStatus.OK)
        async getList(@Query() model: TestSuggestionGetAll) {
            const data = await this.testSuggestionService.getList(model)
            return data;
    
        }
    
        @Put('/update/:id')
        @HttpCode(HttpStatus.OK)
        async update( @Param('id') id: string, @Body()  model: TestSuggestionUpdate) {
            const data = await this.testSuggestionService.updateTestSuggestion(id, model);
            return data;
        } 
    
        @Delete('/delete/:id')
        @HttpCode(HttpStatus.OK)
        async deleteFea(@Param('id') id: string) {
            const data = await this.testSuggestionService.removedata(id);
    
            return { message: ' Deleted successfully' };
        }
   
}
