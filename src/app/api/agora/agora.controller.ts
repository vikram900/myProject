import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, HttpCode, UseGuards } from '@nestjs/common';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { AgoraService } from './agora.service';
import { RtcRole, RtcTokenBuilder } from 'agora-access-token';
import { CreateUserDto ,CreateTokenDto} from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
@ApiTags('video')
@Controller('video')
export class AgoraController {
    constructor(private readonly agoraService: AgoraService) {}
  //   @Post('/create')
  //   @HttpCode(HttpStatus.OK)
  //  async create(@Body() model: CreateUserDto) {
  //   try {
  //     const data = await this.agoraService.addUser(model);
  //     return data
  //   } catch (error) {
  //     throw(error.message)
  //   }
     
  //   }

    @Post('/generate-token')
    // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
    // @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async generateToken(@Body() model: CreateTokenDto) {
      try {
        const tokenData = await this.agoraService.generateRtcToken(model);
        return tokenData;
      } catch (error) {
        throw new Error(error.message);
      }
    }
}
