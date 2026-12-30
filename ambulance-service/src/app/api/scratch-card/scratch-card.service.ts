import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ScratchCard, ScratchCardDocument } from '../../schema/scratch-card.schema';
import { ActivityMaster, ActivityMasterDocument } from '../../schema/activity-master.schema';
import { PartnerMaster, PartnerMasterDocument } from '../../schema/partner-master.schema';
import { CreateScratchCardDto, UpdateScratchCardDto, QueryScratchCardDto, PaginatedScratchCardResponseDto, CreateActivityMasterDto, UpdateActivityMasterDto, QueryActivityMasterDto, PaginatedActivityMasterResponseDto, CreatePartnerMasterDto, UpdatePartnerMasterDto, QueryPartnerMasterDto, PaginatedPartnerMasterResponseDto } from './dto';
import { FileUploadService } from '@app/common';
const generateId = () => new Types.ObjectId().toString()

@Injectable()
export class ScratchCardService {
  constructor(
    @InjectModel(ScratchCard.name) private scratchCardModel: Model<ScratchCardDocument>,
    @InjectModel(ActivityMaster.name) private activityMasterModel: Model<ActivityMasterDocument>,
    @InjectModel(PartnerMaster.name) private partnerMasterModel: Model<PartnerMasterDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createScratchCardDto: CreateScratchCardDto, image?: Express.Multer.File): Promise<ScratchCardDocument> {
    try {
      let imageUrl = createScratchCardDto.image_url;

      // Handle image upload if provided
      if (image) {
        // Upload to S3
        imageUrl = await this.fileUploadService.uploadFile(image);
      }

      const scratchCardData = {
        scratch_card_id: generateId(),
        ...createScratchCardDto,
        image_url: imageUrl,
      };

      const scratchCard = new this.scratchCardModel(scratchCardData);
      return await scratchCard.save();
    } catch (error) {
      throw new BadRequestException('Failed to create scratch card: ' + error.message);
    }
  }

  async findAll(query: QueryScratchCardDto): Promise<PaginatedScratchCardResponseDto> {
    const { page = 1, limit = 10, search, reward_type, status, is_network_offer, partner_id } = query;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: any = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (reward_type) {
      filter.reward_type = reward_type;
    }

    if (status) {
      filter.status = status;
    }

    if (is_network_offer !== undefined) {
      filter.is_network_offer = is_network_offer;
    }

    if (partner_id) {
      filter.partner_id = partner_id;
    }

    try {
      const [data, total] = await Promise.all([
        this.scratchCardModel
          .find(filter)
          .sort({ created_at: -1 })
          .skip(skip)
          .limit(limit)
          .exec(),
        this.scratchCardModel.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: data as any,
        total,
        page,
        limit,
        totalPages
      };
    } catch (error) {
      throw new BadRequestException('Failed to fetch scratch cards: ' + error.message);
    }
  }

  async findOne(id: string): Promise<ScratchCardDocument> {
    try {
      // Try to find by scratch_card_id first, then by MongoDB _id
      let scratchCard = await this.scratchCardModel.findOne({ scratch_card_id: id }).exec();
      if (!scratchCard) {
        scratchCard = await this.scratchCardModel.findById(id).exec();
      }
      if (!scratchCard) {
        throw new NotFoundException(`Scratch card with ID ${id} not found`);
      }
      return scratchCard;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch scratch card: ' + error.message);
    }
  }

  async update(id: string, updateScratchCardDto: UpdateScratchCardDto, image?: Express.Multer.File): Promise<ScratchCardDocument> {
    try {
      // Try to find by scratch_card_id first, then by MongoDB _id
      let existingCard = await this.scratchCardModel.findOne({ scratch_card_id: id }).exec();
      if (!existingCard) {
        existingCard = await this.scratchCardModel.findById(id).exec();
      }
      if (!existingCard) {
        throw new NotFoundException(`Scratch card with ID ${id} not found`);
      }

      let imageUrl = updateScratchCardDto.image_url || existingCard.image_url;

      // Handle image upload if provided
      if (image) {
        // Upload new image to S3
        imageUrl = await this.fileUploadService.uploadFile(image);
      }

      const updateData = {
        ...updateScratchCardDto,
        image_url: imageUrl,
      };

      // Update by scratch_card_id or MongoDB _id
      let scratchCard = await this.scratchCardModel
        .findOneAndUpdate({ scratch_card_id: id }, updateData, { new: true })
        .exec();
      if (!scratchCard) {
        scratchCard = await this.scratchCardModel
          .findByIdAndUpdate(id, updateData, { new: true })
          .exec();
      }

      return scratchCard;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update scratch card: ' + error.message);
    }
  }

  async remove(id: string): Promise<{ message: string }> {
    try {
      // Try to delete by scratch_card_id first, then by MongoDB _id
      let result = await this.scratchCardModel.findOneAndDelete({ scratch_card_id: id }).exec();
      if (!result) {
        result = await this.scratchCardModel.findByIdAndDelete(id).exec();
      }
      
      if (!result) {
        throw new NotFoundException(`Scratch card with ID ${id} not found`);
      }

      return { message: 'Scratch card deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete scratch card: ' + error.message);
    }
  }

  async getActiveCards(): Promise<ScratchCardDocument[]> {
    try {
      return await this.scratchCardModel
        .find({ status: 'active' })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch active scratch cards: ' + error.message);
    }
  }

  async getCardsByRewardType(rewardType: string): Promise<ScratchCardDocument[]> {
    try {
      return await this.scratchCardModel
        .find({ reward_type: rewardType, status: 'active' })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch scratch cards by reward type: ' + error.message);
    }
  }

  async getNetworkOffers(): Promise<ScratchCardDocument[]> {
    try {
      return await this.scratchCardModel
        .find({ is_network_offer: true, status: 'active' })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch network offers: ' + error.message);
    }
  }

  async getPartnerOffers(partnerId: string): Promise<ScratchCardDocument[]> {
    try {
      return await this.scratchCardModel
        .find({ partner_id: partnerId, status: 'active' })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch partner offers: ' + error.message);
    }
  }

  // Activity Master Methods
  async createActivity(createActivityMasterDto: CreateActivityMasterDto): Promise<ActivityMasterDocument> {
    try {
      const activityData = {
        activity_id: generateId(),
        ...createActivityMasterDto,
      };

      const activity = new this.activityMasterModel(activityData);
      return await activity.save();
    } catch (error) {
      throw new BadRequestException('Failed to create activity: ' + error.message);
    }
  }

  async findAllActivities(query: QueryActivityMasterDto): Promise<PaginatedActivityMasterResponseDto> {
    const { page = 1, limit = 10, search, reward_eligible, min_points } = query;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: any = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { activity_code: { $regex: search, $options: 'i' } }
      ];
    }

    if (reward_eligible !== undefined) {
      filter.reward_eligible = reward_eligible;
    }

    if (min_points !== undefined) {
      filter.points = { $gte: min_points };
    }

    try {
      const [data, total] = await Promise.all([
        this.activityMasterModel
          .find(filter)
          .sort({ created_at: -1 })
          .skip(skip)
          .limit(limit)
          .exec(),
        this.activityMasterModel.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: data as any,
        total,
        page,
        limit,
        totalPages
      };
    } catch (error) {
      throw new BadRequestException('Failed to fetch activities: ' + error.message);
    }
  }

  async findOneActivity(id: string): Promise<ActivityMasterDocument> {
    try {
      // Try to find by activity_id first, then by MongoDB _id
      let activity = await this.activityMasterModel.findOne({ activity_id: id }).exec();
      if (!activity) {
        activity = await this.activityMasterModel.findById(id).exec();
      }
      if (!activity) {
        throw new NotFoundException(`Activity with ID ${id} not found`);
      }
      return activity;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch activity: ' + error.message);
    }
  }

  async updateActivity(id: string, updateActivityMasterDto: UpdateActivityMasterDto): Promise<ActivityMasterDocument> {
    try {
      // Try to find by activity_id first, then by MongoDB _id
      let existingActivity = await this.activityMasterModel.findOne({ activity_id: id }).exec();
      if (!existingActivity) {
        existingActivity = await this.activityMasterModel.findById(id).exec();
      }
      if (!existingActivity) {
        throw new NotFoundException(`Activity with ID ${id} not found`);
      }

      // Update by activity_id or MongoDB _id
      let activity = await this.activityMasterModel
        .findOneAndUpdate({ activity_id: id }, updateActivityMasterDto, { new: true })
        .exec();
      if (!activity) {
        activity = await this.activityMasterModel
          .findByIdAndUpdate(id, updateActivityMasterDto, { new: true })
          .exec();
      }

      return activity;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update activity: ' + error.message);
    }
  }

  async removeActivity(id: string): Promise<{ message: string }> {
    try {
      // Try to delete by activity_id first, then by MongoDB _id
      let result = await this.activityMasterModel.findOneAndDelete({ activity_id: id }).exec();
      if (!result) {
        result = await this.activityMasterModel.findByIdAndDelete(id).exec();
      }
      
      if (!result) {
        throw new NotFoundException(`Activity with ID ${id} not found`);
      }

      return { message: 'Activity deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete activity: ' + error.message);
    }
  }

  async getActivitiesByCode(activityCode: string): Promise<ActivityMasterDocument[]> {
    try {
      return await this.activityMasterModel
        .find({ activity_code: activityCode })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch activities by code: ' + error.message);
    }
  }

  async getRewardEligibleActivities(): Promise<ActivityMasterDocument[]> {
    try {
      return await this.activityMasterModel
        .find({ reward_eligible: true })
        .sort({ points: -1, created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch reward eligible activities: ' + error.message);
    }
  }

  // Partner Master Methods
  async createPartner(createPartnerMasterDto: CreatePartnerMasterDto): Promise<PartnerMasterDocument> {
    try {
      const partnerData = {
        partner_id: generateId(),
        ...createPartnerMasterDto,
      };

      const partner = new this.partnerMasterModel(partnerData);
      return await partner.save();
    } catch (error) {
      throw new BadRequestException('Failed to create partner: ' + error.message);
    }
  }

  async findAllPartners(query: QueryPartnerMasterDto): Promise<PaginatedPartnerMasterResponseDto> {
    const { page = 1, limit = 10, search, status } = query;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: any = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { contact_email: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      filter.status = status;
    }

    try {
      const [data, total] = await Promise.all([
        this.partnerMasterModel
          .find(filter)
          .sort({ created_at: -1 })
          .skip(skip)
          .limit(limit)
          .exec(),
        this.partnerMasterModel.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: data as any,
        total,
        page,
        limit,
        totalPages
      };
    } catch (error) {
      throw new BadRequestException('Failed to fetch partners: ' + error.message);
    }
  }

  async findOnePartner(id: string): Promise<PartnerMasterDocument> {
    try {
      // Try to find by partner_id first, then by MongoDB _id
      let partner = await this.partnerMasterModel.findOne({ partner_id: id }).exec();
      if (!partner) {
        partner = await this.partnerMasterModel.findById(id).exec();
      }
      if (!partner) {
        throw new NotFoundException(`Partner with ID ${id} not found`);
      }
      return partner;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch partner: ' + error.message);
    }
  }

  async updatePartner(id: string, updatePartnerMasterDto: UpdatePartnerMasterDto): Promise<PartnerMasterDocument> {
    try {
      // Try to find by partner_id first, then by MongoDB _id
      let existingPartner = await this.partnerMasterModel.findOne({ partner_id: id }).exec();
      if (!existingPartner) {
        existingPartner = await this.partnerMasterModel.findById(id).exec();
      }
      if (!existingPartner) {
        throw new NotFoundException(`Partner with ID ${id} not found`);
      }

      // Update by partner_id or MongoDB _id
      let partner = await this.partnerMasterModel
        .findOneAndUpdate({ partner_id: id }, updatePartnerMasterDto, { new: true })
        .exec();
      if (!partner) {
        partner = await this.partnerMasterModel
          .findByIdAndUpdate(id, updatePartnerMasterDto, { new: true })
          .exec();
      }

      return partner;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update partner: ' + error.message);
    }
  }

  async removePartner(id: string): Promise<{ message: string }> {
    try {
      // Try to delete by partner_id first, then by MongoDB _id
      let result = await this.partnerMasterModel.findOneAndDelete({ partner_id: id }).exec();
      if (!result) {
        result = await this.partnerMasterModel.findByIdAndDelete(id).exec();
      }
      
      if (!result) {
        throw new NotFoundException(`Partner with ID ${id} not found`);
      }

      return { message: 'Partner deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete partner: ' + error.message);
    }
  }

  async getActivePartners(): Promise<PartnerMasterDocument[]> {
    try {
      return await this.partnerMasterModel
        .find({ status: 'active' })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch active partners: ' + error.message);
    }
  }

  async getPartnersByStatus(status: string): Promise<PartnerMasterDocument[]> {
    try {
      return await this.partnerMasterModel
        .find({ status: status })
        .sort({ created_at: -1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch partners by status: ' + error.message);
    }
  }
}
