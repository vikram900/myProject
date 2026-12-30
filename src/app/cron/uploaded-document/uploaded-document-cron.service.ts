import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { UploadedDocumentService } from 'src/app/api/uploaded-document/uploaded-document.service';

@Injectable()
export class UploadedDocumentCronService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(UploadedDocumentCronService.name);
  private readonly dailyRefreshHour = 0;
  private readonly dailyRefreshMinute = 5;
  private refreshTimer?: NodeJS.Timeout;

  constructor(private readonly uploadedDocumentService: UploadedDocumentService) {}

  async onModuleInit() {
    await this.uploadedDocumentService.refreshGlobalExpiryStats();
    this.scheduleNextDailyRefresh();
  }

  onModuleDestroy() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }
  }

  private scheduleNextDailyRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    const now = new Date();
    const nextRun = new Date(now);
    nextRun.setHours(this.dailyRefreshHour, this.dailyRefreshMinute, 0, 0);
    if (nextRun <= now) {
      nextRun.setDate(nextRun.getDate() + 1);
    }

    const delay = nextRun.getTime() - now.getTime();
    this.refreshTimer = setTimeout(() => {
      this.uploadedDocumentService
        .refreshGlobalExpiryStats()
        .catch((error) => {
          this.logger.error('Failed to refresh uploaded document expiry stats', error?.stack);
        })
        .finally(() => {
          this.scheduleNextDailyRefresh();
        });
    }, delay);

    this.logger.log(`Uploaded document expiry stats refresh scheduled at ${nextRun.toISOString()}`);
  }
}
