import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SurveyResponse, SurveyResponseDocument } from 'src/app/schema/survey-response.schema';
import { SubmitSurveyResponseDto } from './dto';
import { Types } from 'mongoose';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class SurveyResponseService {
  constructor(
    @InjectModel(SurveyResponse.name)
    private responseModel: Model<SurveyResponseDocument>,
  ) {}

  async submitResponse(dto: SubmitSurveyResponseDto) {
    try {
      const saveData = [];

      for (const response of dto.responses) {
        // Validate that either option_id or answer_text is provided
        if (!response.option_id && !response.answer_text) {
          throw new BadRequestException(
            `Either option_id or answer_text is required for question ${response.question_id}`,
          );
        }

        saveData.push({
          responseId: generateId(),
          survey_id: dto.survey_id,
          order_id: dto.order_id,
          question_id: response.question_id,
          option_id: response.option_id || null,
          answer_text: response.answer_text || null,
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
        });
      }

      await this.responseModel.insertMany(saveData);

      return {
        status: true,
        message: 'Responses submitted successfully',
        count: saveData.length,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to submit responses: ${error.message}`);
    }
  }

  async getResponses(order_id?: string, survey_id?: string) {
    try {
      const query: any = { isDeleted: false };

      if (order_id) {
        query.order_id = order_id;
      }

      if (survey_id) {
        query.survey_id = survey_id;
      }

      const responses = await this.responseModel.find(query).sort({ createdOn: -1 });

      return {
        status: true,
        message: 'Responses fetched successfully',
        data: responses,
        count: responses.length,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to fetch responses: ${error.message}`);
    }
  }
}

