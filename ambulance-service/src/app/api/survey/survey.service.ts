import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Survey, SurveyDocument } from 'src/app/schema/survey.schema';
import { CreateSurveyDto } from './dto';
import { Types } from 'mongoose';

const generateId = () => new Types.ObjectId().toString();

@Injectable()
export class SurveyService {
  constructor(
    @InjectModel(Survey.name)
    private surveyModel: Model<SurveyDocument>,
  ) {}

  async createSurvey(dto: CreateSurveyDto) {
    try {
      const surveyId = generateId();
      const questions = [];

      // Process questions if provided
      if (dto.questions && dto.questions.length > 0) {
        for (let i = 0; i < dto.questions.length; i++) {
          const question = dto.questions[i];
          const questionId = `q_${Date.now()}_${i}`;
          const options = [];

          // Process options if provided
          if (question.options && question.options.length > 0) {
            for (let j = 0; j < question.options.length; j++) {
              const option = question.options[j];
              const optionId = `o_${Date.now()}_${i}_${j}`;
              options.push({
                option_id: optionId,
                text: option.text,
                value: 0,
                order: j + 1,
              });
            }
          }

          questions.push({
            question_id: questionId,
            text: question.text,
            type: question.type,
            order: i + 1,
            options: options,
          });
        }
      }

      const payload = {
        surveyId,
        name: dto.name,
        type: dto.type,
        description: dto.description || '',
        is_active: true,
        questions: questions,
        isDeleted: false,
        createdOn: new Date(),
        modifiedOn: new Date(),
      };

      const survey = await this.surveyModel.create(payload);

      return {
        status: true,
        message: 'Survey created successfully',
        survey_id: survey.surveyId,
        data: survey,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to create survey: ${error.message}`);
    }
  }

  async getAll() {
    try {
      const surveys = await this.surveyModel.find({ isDeleted: false }).sort({ createdOn: -1 });
      return {
        status: true,
        message: 'Surveys fetched successfully',
        data: surveys,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to fetch surveys: ${error.message}`);
    }
  }

  async getByIdOrType(identifier: string) {
    try {
      // Try to find by surveyId first
      let survey = await this.surveyModel.findOne({
        surveyId: identifier,
        isDeleted: false,
      });

      // If not found by ID, try to find by type
      if (!survey) {
        survey = await this.surveyModel.findOne({
          type: identifier,
          is_active: true,
          isDeleted: false,
        });
      }

      // If still not found, try MongoDB ObjectId
      if (!survey) {
        try {
          survey = await this.surveyModel.findOne({
            _id: identifier,
            isDeleted: false,
          });
        } catch (e) {
          // Invalid ObjectId, continue
        }
      }

      if (!survey) {
        throw new NotFoundException('Survey not found');
      }

      return {
        status: true,
        message: 'Survey fetched successfully',
        data: survey,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch survey: ${error.message}`);
    }
  }
}

