import { Controller, Get, Post, Body, Param, Delete, Query, HttpCode, HttpStatus, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { WalletHistoryService } from './wallet-history.service';
import { CreateWalletHistoryDto } from './dto';
import { ActionType, ValueType } from 'src/app/schema/wallet-history.schema';

@ApiTags('wallet-history')
@Controller('wallet-history')
export class WalletHistoryController {
  constructor(private readonly walletHistoryService: WalletHistoryService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new wallet history record' })
  @ApiResponse({ status: 201, description: 'Wallet history created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createWalletHistoryDto: CreateWalletHistoryDto) {
    return this.walletHistoryService.create(createWalletHistoryDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all wallet history records' })
  @ApiQuery({ name: 'actionType', required: false, enum: ActionType, description: 'Filter by action type (credit/debit)' })
  @ApiResponse({ status: 200, description: 'Wallet history records fetched successfully' })
  async findAll(
    @Query('actionType') actionType?: ActionType,
  ) {
    return this.walletHistoryService.findAll(actionType);
  }

  @Get('user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet history by user ID' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Limit number of records' })
  @ApiQuery({ name: 'actionType', required: false, enum: ActionType, description: 'Filter by action type (credit/debit)' })
  @ApiResponse({ status: 200, description: 'Wallet history fetched successfully' })
  async findByUserId(
    @Param('userId') userId: string,
    @Query('limit') limit?: number,
    @Query('actionType') actionType?: ActionType,
  ) {
    return this.walletHistoryService.findByUserId(userId, limit, actionType);
  }

  @Get('user/:userId/credits')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get total credits for a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Total credits calculated successfully' })
  async getTotalCredits(@Param('userId') userId: string) {
    const total = await this.walletHistoryService.getTotalCredits(userId);
    return { userId, totalCredits: total };
  }

  @Get('user/:userId/debits')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get total debits for a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Total debits calculated successfully' })
  async getTotalDebits(@Param('userId') userId: string) {
    const total = await this.walletHistoryService.getTotalDebits(userId);
    return { userId, totalDebits: total };
  }

  @Get('user/:userId/action-type/:actionType')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet history by user ID and action type' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiParam({ name: 'actionType', enum: ActionType, description: 'Action type (credit/debit)' })
  @ApiResponse({ status: 200, description: 'Wallet history fetched successfully' })
  async findByUserIdAndActionType(
    @Param('userId') userId: string,
    @Param('actionType') actionType: ActionType
  ) {
    return this.walletHistoryService.findByUserIdAndActionType(userId, actionType);
  }

  @Get('user/:userId/value-type/:valueType')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet history by user ID and value type' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiParam({ name: 'valueType', enum: ValueType, description: 'Value type' })
  @ApiResponse({ status: 200, description: 'Wallet history fetched successfully' })
  async findByUserIdAndValueType(
    @Param('userId') userId: string,
    @Param('valueType') valueType: ValueType
  ) {
    return this.walletHistoryService.findByUserIdAndValueType(userId, valueType);
  }

  @Get('reference/:reference')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet history by reference' })
  @ApiParam({ name: 'reference', description: 'Reference string' })
  @ApiResponse({ status: 200, description: 'Wallet history fetched successfully' })
  async findByReference(@Param('reference') reference: string) {
    return this.walletHistoryService.findByReference(reference);
  }

  @Get('user/:userId/date-range')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet history by date range' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiQuery({ name: 'startDate', required: true, type: String, description: 'Start date (ISO string)' })
  @ApiQuery({ name: 'endDate', required: true, type: String, description: 'End date (ISO string)' })
  @ApiResponse({ status: 200, description: 'Wallet history fetched successfully' })
  async getWalletHistoryByDateRange(
    @Param('userId') userId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ) {
    return this.walletHistoryService.getWalletHistoryByDateRange(
      userId,
      new Date(startDate),
      new Date(endDate)
    );
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet history by ID' })
  @ApiParam({ name: 'id', description: 'Wallet history ID' })
  @ApiResponse({ status: 200, description: 'Wallet history fetched successfully' })
  @ApiResponse({ status: 404, description: 'Wallet history not found' })
  async findOne(@Param('id') id: string) {
    return this.walletHistoryService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete wallet history by ID' })
  @ApiParam({ name: 'id', description: 'Wallet history ID' })
  @ApiResponse({ status: 200, description: 'Wallet history deleted successfully' })
  @ApiResponse({ status: 404, description: 'Wallet history not found' })
  async remove(@Param('id') id: string) {
    return this.walletHistoryService.remove(id);
  }
}

