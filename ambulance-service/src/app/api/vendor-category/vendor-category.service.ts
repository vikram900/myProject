import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { VendorCategory, VendorCategoryTypeSchema } from 'src/app/schema/vendor-category.schema';
import { CreateVendorCategoryDto, UpdateVendorCategoryDto, VendorCategoryQueryDto } from './dto';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class VendorCategoryService {
  constructor(
    @InjectModel(VendorCategory.name)
    private readonly vendorCategoryModel: Model<VendorCategory>,
  ) {}

  async createVendorCategory(createVendorCategoryDto: CreateVendorCategoryDto) {
    const { name } = createVendorCategoryDto;

    // Check if category with same name already exists
    const existingCategory = await this.vendorCategoryModel.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      isDeleted: false,
    });

    if (existingCategory) {
      throw new BadRequestException('Vendor category with this name already exists');
    }

    const categoryId = generateId();
    const vendorCategory = new this.vendorCategoryModel({
      categoryId,
      name,
      isDeleted: false,
    });

    await vendorCategory.save();
    return {
      success: true,
      message: 'Vendor category created successfully',
      data: {
        categoryId: vendorCategory.categoryId,
        name: vendorCategory.name,
      },
    };
  }

  async getAllVendorCategories(query: VendorCategoryQueryDto) {
    const { search } = query;
    const pipeline: any[] = [];

    const $match: any = { isDeleted: false };

    if (search) {
      $match['$or'] = [
        { name: { $regex: `.*${search}.*`, $options: 'i' } },
        { categoryId: { $regex: `.*${search}.*`, $options: 'i' } },
      ];
    }

    pipeline.push({ $match });
    pipeline.push({ $sort: { createdAt: -1 } });
    pipeline.push({
      $project: {
        _id: 0,
        categoryId: 1,
        name: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    });

    const categories = await this.vendorCategoryModel.aggregate(pipeline);
    return {
      success: true,
      data: categories,
    };
  }

  async getVendorCategoryById(categoryId: string) {
    const category = await this.vendorCategoryModel.findOne({
      categoryId,
      isDeleted: false,
    }).lean();

    if (!category) {
      throw new NotFoundException({
        success: false,
        message: 'Vendor category not found',
        error_code: 'VENDOR_CATEGORY_404',
      });
    }

    const { _id, __v, isDeleted, ...categoryData } = category;
    return {
      success: true,
      data: categoryData,
    };
  }

  async updateVendorCategory(categoryId: string, updateVendorCategoryDto: UpdateVendorCategoryDto) {
    const category = await this.vendorCategoryModel.findOne({
      categoryId,
      isDeleted: false,
    });

    if (!category) {
      throw new NotFoundException({
        success: false,
        message: 'Vendor category not found',
        error_code: 'VENDOR_CATEGORY_404',
      });
    }

    // Check if name is being updated and if it conflicts with existing category
    if (updateVendorCategoryDto.name && updateVendorCategoryDto.name !== category.name) {
      const existingCategory = await this.vendorCategoryModel.findOne({
        name: { $regex: new RegExp(`^${updateVendorCategoryDto.name}$`, 'i') },
        isDeleted: false,
        categoryId: { $ne: categoryId },
      });

      if (existingCategory) {
        throw new BadRequestException('Vendor category with this name already exists');
      }
    }

    Object.assign(category, updateVendorCategoryDto);
    await category.save();

    return {
      success: true,
      message: 'Vendor category updated successfully',
      data: {
        categoryId: category.categoryId,
        name: category.name,
      },
    };
  }

  async deleteVendorCategory(categoryId: string) {
    const category = await this.vendorCategoryModel.findOne({
      categoryId,
      isDeleted: false,
    });

    if (!category) {
      throw new NotFoundException({
        success: false,
        message: 'Vendor category not found',
        error_code: 'VENDOR_CATEGORY_404',
      });
    }

    category.isDeleted = true;
    await category.save();

    return {
      success: true,
      message: 'Vendor category deleted successfully',
    };
  }
}

