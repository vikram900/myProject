import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  HttpStatus,
  HttpCode,
  BadGatewayException,
  BadRequestException,
  Injectable,
  UseGuards
} from '@nestjs/common';
import { CreateChatToken, CreateGroupDto, CreateMessageDto, CreateUserDataDto } from './dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { AgoraChatService } from './agora-chat.service';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
@ApiTags('chat')
@Controller('chat')
export class AgoraChatController {
  constructor(private readonly agoraChatService: AgoraChatService) { }

  @Post('/add-user-details')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async create(@Body() model: CreateUserDataDto) {
    try {
      const data = await this.agoraChatService.addUserDetail(model);
      return data
    } catch (error) {
      throw (error.message)
    }

  }

  @Get('/get/userdetail/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getById(
    @Param('id') id: number,
  ) {
    try {
      const data = await this.agoraChatService.getById(id);
      return data;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('/get/familydetail/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getFamilyById(
    @Param('id') id: number,
  ) {
    try {
      const data = await this.agoraChatService.getFamilyById(id);
      return data;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('/generate-usertoken')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async generateUserToken(@Body() model: CreateChatToken) {

    return await this.agoraChatService.generateUserToken(model);
  }
  @Post('/generate-apptoken')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async generateAppToken(@Body() model: CreateChatToken) {

    return await this.agoraChatService.generateAppToken(model);
  }

  // @Post('/add-group')
  // @HttpCode(HttpStatus.OK)
  // async addGroup(@Body() model: CreateGroupDto) {
  //   return await this.agoraChatService.createGroup(model);
  // }
  // @Post('/add-message')
  // @HttpCode(HttpStatus.OK)
  // async addMesage(@Body() model: CreateMessageDto) {
  //   return await this.agoraChatService.createMessage(model);
  // }
}
