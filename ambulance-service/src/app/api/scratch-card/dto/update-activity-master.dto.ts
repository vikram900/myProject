import { PartialType } from '@nestjs/swagger';
import { CreateActivityMasterDto } from './create-activity-master.dto';

export class UpdateActivityMasterDto extends PartialType(CreateActivityMasterDto) {}
