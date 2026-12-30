import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WalletWithdrawal, WalletWithdrawalSchema } from 'src/app/schema/wallet-withdrawals.schema';
import { Driver, DriverSchema } from 'src/app/schema/driver.schema';
import { Bank, BankSchema } from 'src/app/schema/bank.schema';
import { WalletWithdrawalsController } from './wallet-withdrawals.controller';
import { WalletWithdrawalsService } from './wallet-withdrawals.service';
import { WalletModule } from '../wallet/wallet.module';
import { WalletHistoryModule } from '../wallet-history/wallet-history.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WalletWithdrawal.name, schema: WalletWithdrawalSchema },
      { name: Driver.name, schema: DriverSchema },
      { name: Bank.name, schema: BankSchema },
    ]),
    WalletModule,
    WalletHistoryModule,
  ],
  controllers: [WalletWithdrawalsController],
  providers: [WalletWithdrawalsService],
  exports: [WalletWithdrawalsService],
})
export class WalletWithdrawalsModule {}

