import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { WalletWithdrawalsService } from './wallet-withdrawals.service';
import { CreateWithdrawalDto, UpdateWithdrawalStatusDto } from './dto';
import { WithdrawalStatus } from 'src/app/schema/wallet-withdrawals.schema';

@ApiTags('wallet-withdrawals')
@Controller('wallet-withdrawals')
export class WalletWithdrawalsController {
  constructor(private readonly walletWithdrawalsService: WalletWithdrawalsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create withdrawal request' })
  @ApiResponse({ status: 200, description: 'Withdrawal request created successfully' })
  @ApiResponse({ status: 400, description: 'Insufficient balance' })
  async createWithdrawal(@Body() createWithdrawalDto: CreateWithdrawalDto) {
    return this.walletWithdrawalsService.createWithdrawal(createWithdrawalDto);
  }

  @Post('update-status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: Update withdrawal status' })
  @ApiResponse({ status: 200, description: 'Withdrawal status updated successfully' })
  @ApiResponse({ status: 404, description: 'Withdrawal not found' })
  async updateWithdrawalStatus(@Body() updateStatusDto: UpdateWithdrawalStatusDto) {
    return this.walletWithdrawalsService.updateWithdrawalStatus(updateStatusDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: Get all withdrawals' })
  @ApiQuery({ name: 'status', required: false, enum: WithdrawalStatus, description: 'Filter by status' })
  @ApiResponse({ status: 200, description: 'Withdrawals fetched successfully' })
  async getAllWithdrawals(@Query('status') status?: WithdrawalStatus) {
    return this.walletWithdrawalsService.findAll(status);
  }

  @Get('user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get user withdrawal requests' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Withdrawals fetched successfully' })
  async getWithdrawalsByUserId(@Param('userId') userId: string) {
    return this.walletWithdrawalsService.findByUserId(userId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get withdrawal by ID' })
  @ApiParam({ name: 'id', description: 'Withdrawal ID' })
  @ApiResponse({ status: 200, description: 'Withdrawal fetched successfully' })
  @ApiResponse({ status: 404, description: 'Withdrawal not found' })
  async getWithdrawalById(@Param('id') id: string) {
    return this.walletWithdrawalsService.findOne(id);
  }
}

