import { Controller, Get, Post, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SurveyService } from './survey.service';
import { CreateSurveyDto } from './dto';

@ApiTags('survey')
@Controller('survey')
export class SurveyController {
  constructor(private readonly surveyService: SurveyService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new survey' })
  @ApiResponse({ status: 201, description: 'Survey created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createSurvey(@Body() dto: CreateSurveyDto) {
    return this.surveyService.createSurvey(dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all surveys' })
  @ApiResponse({ status: 200, description: 'Surveys fetched successfully' })
  async getAllSurveys() {
    return this.surveyService.getAll();
  }

  @Get(':surveyId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get survey by ID or type' })
  @ApiResponse({ status: 200, description: 'Survey fetched successfully' })
  @ApiResponse({ status: 404, description: 'Survey not found' })
  async getSurveyByIdOrType(@Param('surveyId') surveyId: string) {
    return this.surveyService.getByIdOrType(surveyId);
  }
}

