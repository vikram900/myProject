import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  AddUploadedDocumentBatchDto,
  AddUploadedDocumentDto,
  UploadedDocumentCompletionDto,
  UploadedDocumentExpiryStatsDto,
  UpdateUploadedDocumentDto,
  UpdateUploadedDocumentStatusDto,
  UploadedDocumentListDto,
} from './dto';
import { DocumentFor } from 'src/app/schema';
import { UploadedDocumentService } from './uploaded-document.service';

@ApiTags('uploaded-document')
@Controller('uploaded-document')
export class UploadedDocumentController {
  constructor(private readonly uploadedDocumentService: UploadedDocumentService) {}

  @Post('/add')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'documentImage', maxCount: 1 },
        { name: 'documentImageBack', maxCount: 1 },
      ],
      {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: AddUploadedDocumentDto })
  @HttpCode(HttpStatus.CREATED)
  async add(
    @Body() model: AddUploadedDocumentDto,
    @UploadedFiles()
    files?: { documentImage?: Express.Multer.File[]; documentImageBack?: Express.Multer.File[] },
  ) {
    const front = files?.documentImage?.[0];
    const back = files?.documentImageBack?.[0];
    return this.uploadedDocumentService.create(model, front, back);
  }

  @Post('/add-batch')
  @UseInterceptors(
    FilesInterceptor('documents', 30, {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['ownerType', 'ownerId', 'items', 'documents'],
      properties: {
        ownerType: { type: 'string', enum: Object.values(DocumentFor) },
        ownerId: { type: 'string' },
        items: {
          type: 'string',
          description:
            'JSON array; one object per logical doc. Two-sided required docs consume 2 files (front, then back).',
        },
        documents: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @HttpCode(HttpStatus.CREATED)
  async addBatch(
    @Body() model: AddUploadedDocumentBatchDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    return this.uploadedDocumentService.createBatch(model, files);
  }

  @Put('/update/status/:id')
  @HttpCode(HttpStatus.OK)
  async updateStatus(@Param('id') id: string, @Body() model: UpdateUploadedDocumentStatusDto) {
    return this.uploadedDocumentService.updateStatus(id, model);
  }

  @Put('/update/:id')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'documentImage', maxCount: 1 },
        { name: 'documentImageBack', maxCount: 1 },
      ],
      {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateUploadedDocumentDto })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() model: UpdateUploadedDocumentDto,
    @UploadedFiles()
    files?: { documentImage?: Express.Multer.File[]; documentImageBack?: Express.Multer.File[] },
  ) {
    const front = files?.documentImage?.[0];
    const back = files?.documentImageBack?.[0];
    return this.uploadedDocumentService.update(id, model, front, back);
  }

  @Get('/get/list')
  @HttpCode(HttpStatus.OK)
  async getList(@Query() model: UploadedDocumentListDto) {
    return this.uploadedDocumentService.getList(model);
  }

  @Get('/get/expiry-stats')
  @HttpCode(HttpStatus.OK)
  async getExpiryStats(@Query() model: UploadedDocumentExpiryStatsDto) {
    return this.uploadedDocumentService.getExpiryStats(model);
  }

  @Get('/get/document-completion')
  @HttpCode(HttpStatus.OK)
  async getDocumentCompletion(@Query() model: UploadedDocumentCompletionDto) {
    if (!model?.type || !model?.id) {
      throw new BadRequestException('type and id are required');
    }
    return this.uploadedDocumentService.getDocumentCompletion(model.type, model.id);
  }

  @Get('/get/:id')
  @HttpCode(HttpStatus.OK)
  async getOne(@Param('id') id: string) {
    return this.uploadedDocumentService.getOne(id);
  }
}
