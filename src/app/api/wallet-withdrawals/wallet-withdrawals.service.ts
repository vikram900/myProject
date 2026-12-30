import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WalletWithdrawal, WalletWithdrawalDocument, WithdrawalStatus } from 'src/app/schema/wallet-withdrawals.schema';
import { Driver } from 'src/app/schema/driver.schema';
import { Bank } from 'src/app/schema/bank.schema';
import { WalletService } from '../wallet/wallet.service';
import { WalletHistoryService } from '../wallet-history/wallet-history.service';
import { CreateWithdrawalDto, UpdateWithdrawalStatusDto } from './dto';
import { ActionType, ValueType } from 'src/app/schema/wallet-history.schema';
import { v4 as uuid } from 'uuid';

@Injectable()
export class WalletWithdrawalsService {
  constructor(
    @InjectModel(WalletWithdrawal.name)
    private walletWithdrawalModel: Model<WalletWithdrawalDocument>,
    @InjectModel(Driver.name)
    private driverModel: Model<Driver>,
    @InjectModel(Bank.name)
    private bankModel: Model<Bank>,
    private walletService: WalletService,
    private walletHistoryService: WalletHistoryService,
  ) {}

  async createWithdrawal(createWithdrawalDto: CreateWithdrawalDto) {
    const { userId, bankId, amount } = createWithdrawalDto;

    // Check wallet balance
    const wallet = await this.walletService.getOrCreateWallet(userId);
    
    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    // Generate reference
    const reference = `WDR${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Deduct from wallet
    const updatedWallet = await this.walletService.deductBalance({
      userId,
      amount,
    });

    // Create wallet history record
    await this.walletHistoryService.create({
      userId,
      actionType: ActionType.DEBIT,
      valueType: ValueType.WITHDRAW,
      walletValue: amount,
      reference,
      closingBalance: updatedWallet.balance,
    });

    // Create withdrawal record
    const withdrawal = new this.walletWithdrawalModel({
      userId,
      bankId,
      amount,
      status: WithdrawalStatus.PENDING,
      reference,
      dateTime: new Date(),
    });

    const savedWithdrawal = await withdrawal.save();

    return {
      status: true,
      message: 'Withdrawal request created',
      withdrawal_id: savedWithdrawal._id.toString(),
      closing_balance: updatedWallet.balance,
    };
  }

  async findByUserId(userId: string) {
    const withdrawals = await this.walletWithdrawalModel
      .find({ userId })
      .sort({ dateTime: -1 })
      .exec();

    const populated = await this.populateUsers(withdrawals);

    return {
      user_id: userId,
      withdrawals: populated,
    };
  }

  async updateWithdrawalStatus(updateStatusDto: UpdateWithdrawalStatusDto) {
    const { withdrawalId, status, reference, remarks } = updateStatusDto;

    const withdrawal = await this.walletWithdrawalModel.findById(withdrawalId).exec();
    if (!withdrawal) {
      throw new NotFoundException(`Withdrawal with ID ${withdrawalId} not found`);
    }

    // If status is changing from pending/processing to failed, refund the amount
    if (
      (withdrawal.status === WithdrawalStatus.PENDING || withdrawal.status === WithdrawalStatus.PROCESSING) &&
      status === WithdrawalStatus.FAILED
    ) {
      // Credit back to wallet
      const wallet = await this.walletService.addBalance({
        userId: withdrawal.userId,
        amount: withdrawal.amount,
      });

      // Create wallet history for refund
      const refundReference = `REFUND_${withdrawal.reference}`;
      await this.walletHistoryService.create({
        userId: withdrawal.userId,
        actionType: ActionType.CREDIT,
        valueType: ValueType.REFUND,
        walletValue: withdrawal.amount,
        reference: refundReference,
        closingBalance: wallet.balance,
      });
    }

    // Update withdrawal status
    const updateData: any = {
      status,
      processedTime: status === WithdrawalStatus.COMPLETED || status === WithdrawalStatus.FAILED 
        ? new Date() 
        : withdrawal.processedTime,
    };

    if (reference) {
      updateData.reference = reference;
    }

    if (remarks) {
      updateData.remarks = remarks;
    }

    await this.walletWithdrawalModel.findByIdAndUpdate(withdrawalId, updateData, { new: true }).exec();

    return {
      status: true,
      message: 'Withdrawal status updated successfully',
    };
  }

  async findAll(status?: WithdrawalStatus) {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const withdrawals = await this.walletWithdrawalModel
      .find(query)
      .sort({ dateTime: -1 })
      .exec();

    return this.populateUsers(withdrawals);
  }

  async findOne(id: string) {
    const withdrawal = await this.walletWithdrawalModel.findById(id).exec();
    if (!withdrawal) {
      throw new NotFoundException(`Withdrawal with ID ${id} not found`);
    }
    const [populated] = await this.populateUsers([withdrawal]);
    return populated;
  }

  private async populateUsers(withdrawals: WalletWithdrawalDocument[]) {
    const result = await Promise.all(
      withdrawals.map(async (w) => {
        const obj = w.toObject();
        try {
          // userId is rider's driverId
          const driver = await this.driverModel.findOne({ driverId: obj.userId }).lean();
          obj.user = driver
            ? {
                driverId: driver.driverId,
                firstName: driver.firstName,
                lastName: driver.lastName,
                fullName: `${driver.firstName || ''} ${driver.lastName || ''}`.trim(),
                phoneNumber: driver.phoneNumber,
                email: driver.email,
                profilePic: driver.profilePic,
              }
            : null;
        } catch (e) {
          console.error('Failed to populate user for withdrawal', obj._id, e);
          obj.user = null;
        }

        try {
          // Populate bank information
          const bank = await this.bankModel.findOne({ _id: obj.bankId, isDeleted: false }).lean();
          obj.bank = bank
            ? {
                id: bank._id.toString(),
                accountHolderName: bank.accountHolderName,
                bankName: bank.bankName,
                accountNumber: bank.accountNumber,
                ifscCode: bank.ifscCode,
              }
            : null;
        } catch (e) {
          console.error('Failed to populate bank for withdrawal', obj._id, e);
          obj.bank = null;
        }

        return {
          id: obj._id.toString(),
          user_id: obj.userId,
          bank_id: obj.bankId,
          amount: obj.amount,
          status: obj.status,
          reference: obj.reference,
          date_time: obj.dateTime,
          processed_time: obj.processedTime,
          remarks: obj.remarks,
          user: obj.user,
          bank: obj.bank,
        };
      }),
    );
    return result;
  }
}

