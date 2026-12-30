import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AddRequiredDocumentDto, RequiredDocumentListDto, UpdateRequiredDocumentDto } from './dto';
import { RequiredDocumentService } from './required-document.service';

@ApiTags('required-document')
@Controller('required-document')
export class RequiredDocumentController {
    constructor(
        private readonly requiredDocumentService: RequiredDocumentService,
    ) { }

    @Post('/add')
    @HttpCode(HttpStatus.CREATED)
    async add(@Body() model: AddRequiredDocumentDto) {
        return this.requiredDocumentService.create(model);
    }

    @Get('/get/list')
    @HttpCode(HttpStatus.OK)
    async getList(@Query() model: RequiredDocumentListDto) {
        return this.requiredDocumentService.getList(model);
    }

    @Get('/get/:id')
    @HttpCode(HttpStatus.OK)
    async getOne(@Param('id') id: string) {
        return this.requiredDocumentService.getOne(id);
    }

    @Put('/update/:id')
    @HttpCode(HttpStatus.OK)
    async update(@Param('id') id: string, @Body() model: UpdateRequiredDocumentDto) {
        return this.requiredDocumentService.update(id, model);
    }

    @Delete('/delete/:id')
    @HttpCode(HttpStatus.OK)
    async remove(@Param('id') id: string) {
        return this.requiredDocumentService.remove(id);
    }
}
