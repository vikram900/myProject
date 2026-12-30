import { IsString, IsNotEmpty, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from 'src/app/schema/notification-sound.schema';

export class CreateNotificationSoundDto {
  @ApiProperty({ example: 'Default Booking Sound' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: NotificationType, example: NotificationType.BOOKING })
  @IsEnum(NotificationType)
  @IsNotEmpty()
  notificationType: NotificationType;

}
