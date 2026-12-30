import { Controller, Body, Post, Get, Query, HttpCode, HttpStatus, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { CreateFeedBack, FeedbackGetList, FeedbackUpdate } from './dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('feedback')
@Controller('feedback')
export class FeedbackController {
    constructor(private readonly fd: FeedbackService) { };


    @Post('/')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async add(@Body() model: CreateFeedBack) {
        return await this.fd.add(model)
    };

    @Get('/')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async get(@Query() model: FeedbackGetList) {
        return await this.fd.getList(model)

    }

    @Get('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async getById(@Param('id') id: string) {
        return await this.fd.getById(id)
    }

    @Delete('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async remove(@Param('id') id: string) {
        return await this.fd.remove(id)
    }

    @Put('/:id')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async update(@Param('id') id: string,@Body() model: FeedbackUpdate) {
        return await this.fd.update(id, model)
    }
}
