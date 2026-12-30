import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateFeedBack, FeedbackGetList, FeedbackUpdate } from './dto';
import { InjectModel } from '@nestjs/mongoose';
import { Feedback } from 'src/app/schema';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';

@Injectable()
export class FeedbackService {
    constructor(@InjectModel(Feedback.name) private readonly FeedbackModel: Model<Feedback>) { };

    async add(model: CreateFeedBack) {
        const feedbackId = uuid();
        await new this.FeedbackModel({ ...model, feedbackId }).save();
        return { status: "ok" }
    }

    async getList(model: FeedbackGetList) {
        const { pageNumber, pageSize, customerId, bookingId } = model;

        const skip = (pageNumber - 1) * pageSize;

        const pipeline = [];

        const match = { isDeleted: false };

        if (customerId) {
            match['customerId'] = customerId;
        }

        if (bookingId) {
            match['bookingId'] = bookingId;
        };

        pipeline.push({ $match: match });

        pipeline.push({
            $facet: {
                total: [{ $count: "count" }],
                data: [{ $skip: skip }, { $limit: pageSize }]
            }
        });

        const [data = { total: [{ count: 0 }], data: [] }] = await this.FeedbackModel.aggregate(pipeline);

        return {
            total: data?.total[0]?.count,
            items: data?.data
        }
    }

    async getById(id: string) {
        const feedback = await this.FeedbackModel.findOne({ feedbackId: id, isDeleted: false });
        if (!feedback) {
            throw new BadRequestException('Feedback not found');
        }
        return feedback;
    }
    async remove(id: string) {
        const fd = await this.FeedbackModel.findOneAndUpdate({ feedbackId: id }, { $set: { isDeleted: true } })
        if (!fd) throw new BadRequestException('Feedback not found')
        return { status: "ok" }
    }

    async update(id: string, model: FeedbackUpdate) {
        const fd = await this.FeedbackModel.findOneAndUpdate({ feedbackId: id }, { $set: model });
        if (!fd) throw new BadRequestException('Feedback not found')
        return { status: "ok" }
    }
}
