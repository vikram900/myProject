import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { CreateWalletDto, UpdateWalletDto, AddBalanceDto, DeductBalanceDto } from './dto';

@ApiTags('wallet')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new wallet' })
  @ApiResponse({ status: 201, description: 'Wallet created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Wallet already exists' })
  async create(@Body() createWalletDto: CreateWalletDto) {
    return this.walletService.create(createWalletDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all wallets' })
  @ApiResponse({ status: 200, description: 'Wallets fetched successfully' })
  async findAll() {
    return this.walletService.findAll();
  }

  @Get('user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet by user ID' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Wallet fetched successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async findByUserId(@Param('userId') userId: string) {
    return this.walletService.findByUserId(userId);
  }

  @Post('add-balance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add balance to wallet' })
  @ApiResponse({ status: 200, description: 'Balance added successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async addBalance(@Body() addBalanceDto: AddBalanceDto) {
    return this.walletService.addBalance(addBalanceDto);
  }

  @Post('deduct-balance')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deduct balance from wallet' })
  @ApiResponse({ status: 200, description: 'Balance deducted successfully' })
  @ApiResponse({ status: 400, description: 'Insufficient balance' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async deductBalance(@Body() deductBalanceDto: DeductBalanceDto) {
    return this.walletService.deductBalance(deductBalanceDto);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get wallet by ID' })
  @ApiParam({ name: 'id', description: 'Wallet ID' })
  @ApiResponse({ status: 200, description: 'Wallet fetched successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async findOne(@Param('id') id: string) {
    return this.walletService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update wallet by ID' })
  @ApiParam({ name: 'id', description: 'Wallet ID' })
  @ApiResponse({ status: 200, description: 'Wallet updated successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async update(@Param('id') id: string, @Body() updateWalletDto: UpdateWalletDto) {
    return this.walletService.update(id, updateWalletDto);
  }

  @Patch('user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update wallet by user ID' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Wallet updated successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async updateByUserId(@Param('userId') userId: string, @Body() updateWalletDto: UpdateWalletDto) {
    return this.walletService.updateByUserId(userId, updateWalletDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete wallet by ID' })
  @ApiParam({ name: 'id', description: 'Wallet ID' })
  @ApiResponse({ status: 200, description: 'Wallet deleted successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async remove(@Param('id') id: string) {
    return this.walletService.remove(id);
  }

  @Delete('user/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete wallet by user ID' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Wallet deleted successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async removeByUserId(@Param('userId') userId: string) {
    return this.walletService.removeByUserId(userId);
  }
}

