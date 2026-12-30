import { Controller, Post, UploadedFile, UseInterceptors, Body, Get, Param, UploadedFiles, Patch, Delete, UseGuards } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { SocialMediaService } from './social-media.service';
import { CreateMediaDto, UpdateMediaDto } from './dto/create-media.dto';
import { memoryStorage } from 'multer';
import { ApiConsumes, ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('social-media')
@Controller('social-media')
export class SocialMediaController {
  constructor(private readonly socialMediaService: SocialMediaService) {}

  @Post('upload')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data') 
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: CreateMediaDto,
  ) {
    return this.socialMediaService.uploadMedia(file, body);
  }

  @Get('list')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async listMedia() {
    return this.socialMediaService.listMedia();
  }

  @Get('category/:category')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async getByCategory(@Param('category') category: string) {
    return this.socialMediaService.findByCategory(category);
  }

  @Patch('update/:mediaId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async updateMedia(
    @Param('mediaId') mediaId: string,
    @Body() updateMediaDto: UpdateMediaDto,
  ) {
    return this.socialMediaService.updateMedia(mediaId, updateMediaDto);
  }

  @Delete('delete/:mediaId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async deleteMedia(@Param('mediaId') mediaId: string) {
    return this.socialMediaService.deleteMedia(mediaId);
  }
} 