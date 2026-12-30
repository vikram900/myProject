import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wallet, WalletDocument } from 'src/app/schema/wallet.schema';
import { Driver } from 'src/app/schema/driver.schema';
import { CreateWalletDto, UpdateWalletDto, AddBalanceDto, DeductBalanceDto } from './dto';

@Injectable()
export class WalletService {
  constructor(
    @InjectModel(Wallet.name)
    private walletModel: Model<WalletDocument>,
    @InjectModel(Driver.name)
    private driverModel: Model<Driver>,
  ) {}

  async create(createWalletDto: CreateWalletDto): Promise<Wallet> {
    try {
      // Check if wallet already exists for this user
      const existingWallet = await this.walletModel.findOne({
        userId: createWalletDto.userId,
      });

      if (existingWallet) {
        throw new BadRequestException('Wallet already exists for this user');
      }

      const wallet = new this.walletModel({
        userId: createWalletDto.userId,
        balance: createWalletDto.balance || 0,
      });
      await wallet.save();

      // Update driver's isWalletCreated flag (check both userId and driverId)
      await this.driverModel.findOneAndUpdate(
        { $or: [{ userId: createWalletDto.userId }, { driverId: createWalletDto.userId }] },
        { isWalletCreated: true },
        { new: true }
      );

      return wallet;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to create wallet: ${error.message}`);
    }
  }

  async findAll(): Promise<Wallet[]> {
    return await this.walletModel.find().exec();
  }

  async findOne(id: string): Promise<Wallet> {
    const wallet = await this.walletModel.findById(id).exec();
    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }
    return wallet;
  }

  async findByUserId(userId: string): Promise<Wallet> {
    const wallet = await this.walletModel.findOne({ userId }).exec();
    if (!wallet) {
      throw new NotFoundException(`Wallet for user ${userId} not found`);
    }
    return wallet;
    
  }

  async getOrCreateWallet(userId: string): Promise<WalletDocument> {
    let wallet = await this.walletModel.findOne({ userId }).exec();
    if (!wallet) {
      wallet = new this.walletModel({
        userId,
        balance: 0,
      });
      await wallet.save();

      // Update driver's isWalletCreated flag (check both userId and driverId)
      await this.driverModel.findOneAndUpdate(
        { $or: [{ userId }, { driverId: userId }] },
        { isWalletCreated: true },
        { new: true }
      );
    }
    return wallet;
  }

  async update(id: string, updateWalletDto: UpdateWalletDto): Promise<Wallet> {
    const wallet = await this.walletModel.findByIdAndUpdate(
      id,
      updateWalletDto,
      { new: true }
    ).exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }

    return wallet;
  }

  async updateByUserId(userId: string, updateWalletDto: UpdateWalletDto): Promise<Wallet> {
    const wallet = await this.walletModel.findOneAndUpdate(
      { userId },
      updateWalletDto,
      { new: true }
    ).exec();

    if (!wallet) {
      throw new NotFoundException(`Wallet for user ${userId} not found`);
    }

    return wallet;
  }

  async addBalance(addBalanceDto: AddBalanceDto): Promise<WalletDocument> {
    const { userId, amount } = addBalanceDto;

    // Get or create wallet
    const wallet = await this.getOrCreateWallet(userId);

    // Add balance
    wallet.balance = Number((wallet.balance + amount).toFixed(2));
    return await wallet.save();
  }

  async deductBalance(deductBalanceDto: DeductBalanceDto): Promise<WalletDocument> {
    const { userId, amount } = deductBalanceDto;

    const wallet = await this.walletModel.findOne({ userId }).exec();
    if (!wallet) {
      throw new NotFoundException(`Wallet for user ${userId} not found`);
    }

    // Check if sufficient balance
    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    // Deduct balance
    wallet.balance = Number((wallet.balance - amount).toFixed(2));
    return await wallet.save();
  }

  async remove(id: string): Promise<Wallet> {
    const wallet = await this.walletModel.findByIdAndDelete(id).exec();
    if (!wallet) {
      throw new NotFoundException(`Wallet with ID ${id} not found`);
    }
    return wallet;
  }

  async removeByUserId(userId: string): Promise<Wallet> {
    const wallet = await this.walletModel.findOneAndDelete({ userId }).exec();
    if (!wallet) {
      throw new NotFoundException(`Wallet for user ${userId} not found`);
    }
    return wallet;
  }
}

