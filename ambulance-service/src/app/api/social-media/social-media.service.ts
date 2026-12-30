import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Media } from 'src/app/schema/media.schema';
import { CreateMediaDto, UpdateMediaDto } from './dto/create-media.dto';
import { FileUploadService } from '@app/common';
import { v4 as uuid } from 'uuid';

@Injectable()
export class SocialMediaService {
  constructor(
    @InjectModel(Media.name) private readonly mediaModel: Model<Media>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async uploadMedia(file: Express.Multer.File, body: CreateMediaDto) {
    const url = await this.fileUploadService.uploadFile(file);
    const { originalname, size, mimetype } = file;
    const media = new this.mediaModel({
      url,
      mediaId:uuid(),
      filename: originalname,
      size,
      mimeType: mimetype,
      ...body,
    });
    return media.save();
  }

  async listMedia() {
    return this.mediaModel.find().exec();
  }

  async findByCategory(category: string) {
    return this.mediaModel.find({ category }).exec();
  }

  async updateMedia(mediaId: string, updateData: UpdateMediaDto) {
    return this.mediaModel.findOneAndUpdate({ mediaId }, updateData, { new: true }).exec();
  }

  async deleteMedia(mediaId: string) {
    return this.mediaModel.findOneAndDelete({ mediaId }).exec();
  }
} 