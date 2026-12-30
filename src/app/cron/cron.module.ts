import { Module } from '@nestjs/common';
import { UploadedDocumentModule } from 'src/app/api/uploaded-document/uploaded-document.module';
import { UploadedDocumentCronService } from './uploaded-document/uploaded-document-cron.service';

@Module({
  imports: [UploadedDocumentModule],
  providers: [UploadedDocumentCronService],
})
export class CronModule {}
