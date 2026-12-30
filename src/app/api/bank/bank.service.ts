import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Bank, BankDocument } from 'src/app/schema/bank.schema';
import { CreateBankDto, UpdateBankDto } from './dto';

@Injectable()
export class BankService {
  constructor(
    @InjectModel(Bank.name)
    private bankModel: Model<BankDocument>,
  ) {}

  async create(createBankDto: CreateBankDto): Promise<Bank> {
    try {
      // Check if account number already exists for this user
      const existingBank = await this.bankModel.findOne({
        userId: createBankDto.userId,
        accountNumber: createBankDto.accountNumber,
        isDeleted: false,
      });

      if (existingBank) {
        throw new BadRequestException('Bank account with this account number already exists for this user');
      }

      const bank = new this.bankModel(createBankDto);
      return await bank.save();
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to create bank account: ${error.message}`);
    }
  }

  async findAll(): Promise<Bank[]> {
    return await this.bankModel.find({ isDeleted: false }).exec();
  }

  async findOne(id: string): Promise<Bank> {
    const bank = await this.bankModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!bank) {
      throw new NotFoundException(`Bank account with ID ${id} not found`);
    }
    return bank;
  }

  async findByUserId(userId: string): Promise<Bank[]> {
    return await this.bankModel.find({ userId, isDeleted: false }).exec();
  }

  async update(id: string, updateBankDto: UpdateBankDto): Promise<Bank> {
    const bank = await this.bankModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      updateBankDto,
      { new: true }
    ).exec();

    if (!bank) {
      throw new NotFoundException(`Bank account with ID ${id} not found`);
    }

    return bank;
  }

  async remove(id: string): Promise<Bank> {
    const bank = await this.bankModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    ).exec();

    if (!bank) {
      throw new NotFoundException(`Bank account with ID ${id} not found`);
    }

    return bank;
  }
}

