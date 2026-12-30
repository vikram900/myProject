import { BadRequestException, Injectable } from '@nestjs/common';
import { 
    CreateFaqCategory, 
    UpdateFaqCategory, 
    FaqCategoryGetList,
    CreateFaq,
    UpdateFaq,
    FaqGetList,
    FaqByCategoryAndReference
} from './dto';
import { InjectModel } from '@nestjs/mongoose';
import { FaqCategory, Faq } from 'src/app/schema';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';

@Injectable()
export class FaqManagementService {
    constructor(
        @InjectModel(FaqCategory.name) private readonly FaqCategoryModel: Model<FaqCategory>,
        @InjectModel(Faq.name) private readonly FaqModel: Model<Faq>
    ) { }

    
    async addCategory(model: CreateFaqCategory) {
        const {category_name} = model;
        
        const payload = {
            categoryId: uuid(),
            category_name,
            isDeleted: false
        }
        
        try {
            const result = await this.FaqCategoryModel.create(payload);
            
            
            return { status: "ok", data: result }
        } catch (error) {
            console.error("Error saving FAQ category:", error);
            throw error;
        }
    }

    async getCategoryList(model: FaqCategoryGetList) {
        let { pageNumber, pageSize } = model;
        const {  category_name } = model;

        // Ensure pageNumber and pageSize are valid numbers with defaults
        pageNumber = Number(pageNumber) || 1;
        pageSize = Number(pageSize) || 10;

        // Ensure they are positive integers
        pageNumber = Math.max(1, Math.floor(pageNumber));
        pageSize = Math.max(1, Math.floor(pageSize));

        const skip = (pageNumber - 1) * pageSize;

        const pipeline = [];

        const match = { isDeleted: false };


        if (category_name) {
            match['category_name'] = { $regex: category_name, $options: 'i' };
        }

        pipeline.push({ $match: match });

        pipeline.push({
            $facet: {
                total: [{ $count: "count" }],
                data: [{ $skip: skip }, { $limit: pageSize }]
            }
        });

        const [data = { total: [{ count: 0 }], data: [] }] = await this.FaqCategoryModel.aggregate(pipeline);

        return {
            total: data?.total[0]?.count,
            items: data?.data
        }
    }

    async removeCategory(id: string) {
        const category = await this.FaqCategoryModel.findOneAndUpdate(
            { categoryId: id }, 
            { $set: { isDeleted: true } }
        );
        if (!category) throw new BadRequestException('FAQ Category not found');

        return { status: "ok" }
    }

    async updateCategory(id: string, model: UpdateFaqCategory) {
        const category = await this.FaqCategoryModel.findOneAndUpdate(
            { categoryId: id }, 
            { $set: model }
        );
        if (!category) throw new BadRequestException('FAQ Category not found')
        return { status: "ok" }
    }

    // FAQ Methods
    async addFaq(model: CreateFaq) {
        const faqId = uuid();
        
        // Verify category exists
        const category = await this.FaqCategoryModel.findOne({ 
            categoryId: model.categoryId,
            reference_id:model.reference_id,
            isDeleted: false 
        });
        if (!category) throw new BadRequestException('FAQ Category not found');

        await new this.FaqModel({ ...model, faqId }).save();
        return { status: "ok", faqId }
    }

    async getFaqList(model: FaqGetList) {
        let { pageNumber, pageSize } = model;
        const { categoryId, question ,reference_id} = model;

        // Ensure pageNumber and pageSize are valid numbers with defaults
        pageNumber = Number(pageNumber) || 1;
        pageSize = Number(pageSize) || 10;

        // Ensure they are positive integers
        pageNumber = Math.max(1, Math.floor(pageNumber));
        pageSize = Math.max(1, Math.floor(pageSize));

        const skip = (pageNumber - 1) * pageSize;

        const pipeline = [];

        const match = { isDeleted: false };

        if (categoryId) {
            match['categoryId'] = categoryId;
        }

        if (reference_id) {
            match['reference_id'] = reference_id;
        }

        if (categoryId) {
            match['categoryId'] = categoryId;
        }

        if (question) {
            match['question'] = { $regex: question, $options: 'i' };
        }

        pipeline.push({ $match: match });

        pipeline.push({
            $facet: {
                total: [{ $count: "count" }],
                data: [{ $skip: skip }, { $limit: pageSize }]
            }
        });

        const [data = { total: [{ count: 0 }], data: [] }] = await this.FaqModel.aggregate(pipeline);

        return {
            total: data?.total[0]?.count,
            items: data?.data
        }
    }

    async removeFaq(id: string) {
        const faq = await this.FaqModel.findOneAndUpdate(
            { faqId: id }, 
            { $set: { isDeleted: true } }
        );
        if (!faq) throw new BadRequestException('FAQ not found')
        return { status: "ok" }
    }

    async updateFaq(id: string, model: UpdateFaq) {
        const faq = await this.FaqModel.findOneAndUpdate(
            { faqId: id }, 
            { $set: model }
        );
        if (!faq) throw new BadRequestException('FAQ not found')
        return { status: "ok" }
    }

    // Get FAQs by Category and Reference ID
    async getFaqsByCategoryAndReference(model: FaqByCategoryAndReference) {
        const { reference_id, pageSize, pageNumber } = model;

        // Ensure pageNumber and pageSize are valid numbers with defaults
        const validPageNumber = Number(pageNumber) || 1;
        const validPageSize = Number(pageSize) || 10;

        // Ensure they are positive integers
        const finalPageNumber = Math.max(1, Math.floor(validPageNumber));
        const finalPageSize = Math.max(1, Math.floor(validPageSize));

        const skip = (finalPageNumber - 1) * finalPageSize;

        const pipeline = [
            // First get categories for the reference_id
            {
                $lookup: {
                    from: 'faqcategories',
                    localField: 'categoryId',
                    foreignField: 'categoryId',
                    as: 'category'
                }
            },
            {
                $unwind: '$category'
            },
            {
                $match: {
                    'category.reference_id': reference_id,
                    'category.isDeleted': false,
                    isDeleted: false
                }
            },
            {
                $project: {
                    faqId: 1,
                    categoryId: 1,
                    question: 1,
                    answer: 1,
                    category_name: '$category.category_name',
                    createdAt: 1,
                    updatedAt: 1
                }
            },
            {
                $facet: {
                    total: [{ $count: "count" }],
                    data: [{ $skip: skip }, { $limit: finalPageSize }]
                }
            }
        ];

        const [data = { total: [{ count: 0 }], data: [] }] = await this.FaqModel.aggregate(pipeline);

        return {
            total: data?.total[0]?.count,
            items: data?.data
        }
    }
}
