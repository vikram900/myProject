import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { app,  messaging } from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

import  {firebase} from './config'
@Injectable()
export class FirebaseService implements OnModuleInit {
  private app: app.App;
  private messaging: messaging.Messaging;
  private readonly logger = new Logger(FirebaseService.name);

  constructor(private readonly config: ConfigService) {
    this.app = firebase
    this.messaging = this.app.messaging();

    this.logger.log('Firebase Admin SDK initialized successfully.');
  }

  onModuleInit() {
  }

  async sendMessage(message: messaging.Message): Promise<[Error | null, string | null]> {
    try {
      const response = await this.messaging.send(message);
      this.logger.log(`Successfully sent message: ${response}`);
      return [null, response];
    } catch (error) {
      this.logger.error('Error sending FCM message', error);
      return [error, null];
    }
  }

  async sendMessages(messages: messaging.Message[]): Promise<[Error | null, messaging.BatchResponse | null]> {
    try {
      const response = await this.messaging.sendEach(messages); 
      this.logger.log(`Successfully sent ${response.successCount} messages.`);
      if (response.failureCount > 0) {
        this.logger.warn(`Failed to send ${response.failureCount} messages.`);
      }
      return [null, response];
    } catch (error) {
      this.logger.error('Error sending batch FCM messages', error);
      return [error, null];
    }
  }
}
