import { PartialType } from '@nestjs/swagger';
import { CreateNotificationSoundDto } from './create-notification-sound.dto';

export class UpdateNotificationSoundDto extends PartialType(CreateNotificationSoundDto) {}
