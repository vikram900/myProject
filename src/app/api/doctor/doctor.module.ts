import { Module } from '@nestjs/common';
import { DoctorController } from './doctor.controller';
import { NotifyService } from '../../services/notifications/notification.service';

@Module({
  controllers: [DoctorController],
  providers: [NotifyService],
})
export class DoctorModule {} 