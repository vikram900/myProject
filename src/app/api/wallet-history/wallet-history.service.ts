import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WalletHistory, WalletHistoryDocument, ActionType, ValueType } from 'src/app/schema/wallet-history.schema';
import { Order } from 'src/app/schema/order.schema';
import { Driver } from 'src/app/schema/driver.schema';
import { CreateWalletHistoryDto } from './dto';

@Injectable()
export class WalletHistoryService {
  constructor(
    @InjectModel(WalletHistory.name)
    private walletHistoryModel: Model<WalletHistoryDocument>,
    @InjectModel('Order')
    private orderModel: Model<Order>,
    @InjectModel(Driver.name)
    private driverModel: Model<Driver>,
  ) {}

  async create(createWalletHistoryDto: CreateWalletHistoryDto): Promise<WalletHistory> {
    try {
      const walletHistory = new this.walletHistoryModel({
        ...createWalletHistoryDto,
        dateTime: createWalletHistoryDto.dateTime || new Date(),
      });
      return await walletHistory.save();
    } catch (error) {
      throw new BadRequestException(`Failed to create wallet history: ${error.message}`);
    }
  }

  async findAll(actionType?: ActionType): Promise<any[]> {
    const filter: any = {};
    if (actionType) {
      filter.actionType = actionType;
    }

    const history = await this.walletHistoryModel
      .find(filter)
      .sort({ dateTime: -1 })
      .exec();
    return await this.populateOrders(history);
  }

  async findOne(id: string): Promise<any> {
    const walletHistory = await this.walletHistoryModel.findById(id).exec();
    if (!walletHistory) {
      throw new NotFoundException(`Wallet history with ID ${id} not found`);
    }
    const populated = await this.populateOrders([walletHistory]);
    return populated[0];
  }

  async findByUserId(userId: string, limit?: number, actionType?: ActionType): Promise<any[]> {
    const filter: any = { userId };
    if (actionType) {
      filter.actionType = actionType;
    }

    const query = this.walletHistoryModel.find(filter).sort({ dateTime: -1 });
    if (limit) {
      query.limit(limit);
    }
    const history = await query.exec();
    return await this.populateOrders(history);
  }

  async findByUserIdAndActionType(userId: string, actionType: ActionType): Promise<any[]> {
    const history = await this.walletHistoryModel
      .find({ userId, actionType })
      .sort({ dateTime: -1 })
      .exec();
    return await this.populateOrders(history);
  }

  async findByUserIdAndValueType(userId: string, valueType: ValueType): Promise<any[]> {
    const history = await this.walletHistoryModel
      .find({ userId, valueType })
      .sort({ dateTime: -1 })
      .exec();
    return await this.populateOrders(history);
  }

  async findByReference(reference: string): Promise<any[]> {
    const history = await this.walletHistoryModel
      .find({ reference })
      .sort({ dateTime: -1 })
      .exec();
    return await this.populateOrders(history);
  }

  async getWalletHistoryByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    const history = await this.walletHistoryModel
      .find({
        userId,
        dateTime: {
          $gte: startDate,
          $lte: endDate,
        },
      })
      .sort({ dateTime: -1 })
      .exec();
    return await this.populateOrders(history);
  }

  async getTotalCredits(userId: string): Promise<number> {
    const result = await this.walletHistoryModel.aggregate([
      { $match: { userId, actionType: ActionType.CREDIT } },
      { $group: { _id: null, total: { $sum: '$walletValue' } } },
    ]);
    return result.length > 0 ? result[0].total : 0;
  }

  async getTotalDebits(userId: string): Promise<number> {
    const result = await this.walletHistoryModel.aggregate([
      { $match: { userId, actionType: ActionType.DEBIT } },
      { $group: { _id: null, total: { $sum: '$walletValue' } } },
    ]);
    return result.length > 0 ? result[0].total : 0;
  }

  async remove(id: string): Promise<WalletHistory> {
    const walletHistory = await this.walletHistoryModel.findByIdAndDelete(id).exec();
    if (!walletHistory) {
      throw new NotFoundException(`Wallet history with ID ${id} not found`);
    }
    return walletHistory;
  }

  private async populateOrders(history: WalletHistoryDocument[]): Promise<any[]> {
    const populatedHistory = await Promise.all(
      history.map(async (item) => {
        const historyObj = item.toObject();
        
        // Populate order if orderId exists
        if (historyObj.orderId) {
          try {
            const order = await this.orderModel.findOne({
              $or: [
                { orderId: historyObj.orderId },
                { order_id: historyObj.orderId }
              ]
            }).exec();
            historyObj.order = order ? order.toObject() : null;
          } catch (error) {
            console.error(`Error populating order for orderId ${historyObj.orderId}:`, error);
            historyObj.order = null;
          }
        } else {
          historyObj.order = null;
        }

        // Populate user (driver) if userId exists
        if (historyObj.userId) {
          try {
            const driver = await this.driverModel.findOne({ 
              driverId: historyObj.userId 
            }).exec();
            if (driver) {
              historyObj.user = {
                driverId: driver.driverId,
                userId: driver.userId,
                firstName: driver.firstName,
                lastName: driver.lastName,
                fullName: `${driver.firstName || ''} ${driver.lastName || ''}`.trim(),
                email: driver.email,
                phoneNumber: driver.phoneNumber,
                profilePic: driver.profilePic,
                driverType: driver.driverType,
                status: driver.status,
                city: driver.city,
                state: driver.state,
              };
            } else {
              historyObj.user = null;
            }
          } catch (error) {
            console.error(`Error populating user for userId ${historyObj.userId}:`, error);
            historyObj.user = null;
          }
        } else {
          historyObj.user = null;
        }

        return historyObj;
      })
    );
    return populatedHistory;
  }
}

