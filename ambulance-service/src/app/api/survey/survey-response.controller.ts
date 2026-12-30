import { Controller, Get, Post, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SurveyResponseService } from './survey-response.service';
import { SubmitSurveyResponseDto } from './dto';

@ApiTags('survey')
@Controller('survey/response')
export class SurveyResponseController {
  constructor(private readonly responseService: SurveyResponseService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit survey responses' })
  @ApiResponse({ status: 201, description: 'Responses submitted successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async submitResponse(@Body() dto: SubmitSurveyResponseDto) {
    return this.responseService.submitResponse(dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get survey responses' })
  @ApiQuery({ name: 'order_id', required: false, description: 'Filter by order ID' })
  @ApiQuery({ name: 'survey_id', required: false, description: 'Filter by survey ID' })
  @ApiResponse({ status: 200, description: 'Responses fetched successfully' })
  async getResponses(
    @Query('order_id') order_id?: string,
    @Query('survey_id') survey_id?: string,
  ) {
    return this.responseService.getResponses(order_id, survey_id);
  }
}

