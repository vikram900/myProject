import { PartialType } from '@nestjs/swagger';
import { CreatePartnerMasterDto } from './create-partner-master.dto';

export class UpdatePartnerMasterDto extends PartialType(CreatePartnerMasterDto) {}
