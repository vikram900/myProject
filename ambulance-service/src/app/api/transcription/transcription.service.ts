import { Injectable, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RtcRole, RtcTokenBuilder } from 'agora-access-token';
import axios from 'axios';
import { TranscriptionStartDto } from './dto';

const SUPPORTED_LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'es-ES', name: 'Spanish (Spain)' },
  { code: 'es-MX', name: 'Spanish (Mexico)' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'it-IT', name: 'Italian' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'ru-RU', name: 'Russian' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'ko-KR', name: 'Korean' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'zh-HK', name: 'Chinese (Hong Kong)' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'ar-SA', name: 'Arabic' },
  { code: 'th-TH', name: 'Thai' },
  { code: 'vi-VN', name: 'Vietnamese' },
  { code: 'id-ID', name: 'Indonesian' },
  { code: 'ms-MY', name: 'Malay' },
  { code: 'pl-PL', name: 'Polish' },
  { code: 'nl-NL', name: 'Dutch' },
  { code: 'sv-SE', name: 'Swedish' },
];

@Injectable()
export class TranscriptionService {
  private readonly appId: string;
  private readonly appCertificate: string;
  private readonly sttBaseUrl: string;
  private readonly customerId: string;
  private readonly customerSecret: string;
  private readonly tokenExpirationSeconds: number;
  private readonly sttMaxIdleTime: number;

  constructor(private readonly configService: ConfigService) {
    this.appId = this.configService.get<string>('AGORA_APP_ID') ?? '';
    this.appCertificate = this.configService.get<string>('AGORA_APP_CERTIFICATE') ?? '';
    this.sttBaseUrl = this.configService.get<string>('AGORA_STT_BASE_URL') ?? 'https://api.agora.io/api/speech-to-text/v1';
    this.customerId = this.configService.get<string>('AGORA_CUSTOMER_ID') ?? '';
    this.customerSecret = this.configService.get<string>('AGORA_CUSTOMER_SECRET') ?? '';
    const hours = this.configService.get<number>('TOKEN_EXPIRATION_HOURS') ?? 24;
    this.tokenExpirationSeconds = hours * 3600;
    this.sttMaxIdleTime = this.configService.get<number>('STT_MAX_IDLE_TIME') ?? 300;
  }

  private generateUid(): number {
    return Math.floor(Math.random() * 1000000) + 1;
  }

  private buildSttToken(channelName: string, uid: number, role: 'publisher' | 'subscriber'): string {
    const now = Math.floor(Date.now() / 1000);
    const expire = now + this.tokenExpirationSeconds;
    const rtcRole = role === 'subscriber' ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;
    return RtcTokenBuilder.buildTokenWithUid(
      this.appId,
      this.appCertificate,
      channelName,
      uid,
      rtcRole,
      expire,
    );
  }

  private getSttAuthHeader(): string {
    return `Basic ${Buffer.from(`${this.customerId}:${this.customerSecret}`).toString('base64')}`;
  }

  async start(dto: TranscriptionStartDto): Promise<{
    agentId: string;
    status: string;
    language: string;
    channelName: string;
    createTime?: number;
  }> {
    const { channelName, language = 'en-US' } = dto;
    const subBotUid = this.generateUid();
    const pubBotUid = this.generateUid();
    const subBotToken = this.buildSttToken(channelName, subBotUid, 'subscriber');
    const pubBotToken = this.buildSttToken(channelName, pubBotUid, 'publisher');
    const agentName = `stt-agent-${channelName}-${Date.now()}`;

    const config = {
      name: agentName,
      languages: [language],
      maxIdleTime: this.sttMaxIdleTime,
      rtcConfig: {
        channelName,
        subBotUid: String(subBotUid),
        subBotToken,
        pubBotUid: String(pubBotUid),
        pubBotToken,
      },
    };

    try {
      const response = await axios.post(
        `${this.sttBaseUrl}/projects/${this.appId}/join`,
        config,
        {
          headers: {
            Authorization: this.getSttAuthHeader(),
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );

      return {
        agentId: response.data?.agent_id ?? agentName,
        status: 'started',
        language,
        channelName,
        createTime: response.data?.create_ts ?? Date.now(),
      };
    } catch (error: any) {
      const statusCode = error.response?.status ?? 500;
      let message = 'Failed to start transcription';
      if (error.response?.data) {
        const d = error.response.data;
        if (statusCode === 400) {
          message = 'Invalid request parameters: ' + (d.detail || d.message || 'Bad request');
        } else if (statusCode === 401) {
          message = 'Authentication failed - Invalid Customer ID or Customer Secret';
        } else {
          message = d.message || d.detail || 'STT service error';
        }
      }
      throw new HttpException(
        {
          error: message,
          code: 'STT_START_FAILED',
          details: error.response?.data,
        },
        statusCode,
      );
    }
  }

  async stop(agentId: string): Promise<{ success: boolean; message: string; agentId: string; stopTime: string }> {
    try {
      await axios.post(
        `${this.sttBaseUrl}/projects/${this.appId}/agents/${agentId}/leave`,
        {},
        {
          headers: {
            Authorization: this.getSttAuthHeader(),
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        },
      );
      return {
        success: true,
        message: 'Transcription stopped successfully',
        agentId,
        stopTime: new Date().toISOString(),
      };
    } catch {
      return {
        success: true,
        message: 'Transcription stop requested',
        agentId,
        stopTime: new Date().toISOString(),
      };
    }
  }

  async getData(agentId: string): Promise<{
    transcriptions: any[];
    count: number;
    agentId: string;
    timestamp: string;
    note?: string;
  }> {
    try {
      const response = await axios.get(
        `${this.sttBaseUrl}/projects/${this.appId}/agents/${agentId}/transcriptions`,
        {
          headers: { Authorization: this.getSttAuthHeader() },
          timeout: 8000,
          params: { limit: 100 },
        },
      );
      const transcriptions = response.data?.transcriptions ?? [];
      return {
        transcriptions,
        count: transcriptions.length,
        agentId,
        timestamp: new Date().toISOString(),
      };
    } catch {
      return {
        transcriptions: [],
        count: 0,
        agentId,
        timestamp: new Date().toISOString(),
        note: 'Transcription data is typically received via callbacks. Set up webhook endpoints for real-time data.',
      };
    }
  }

  getLanguages(): { languages: typeof SUPPORTED_LANGUAGES; count: number } {
    return { languages: SUPPORTED_LANGUAGES, count: SUPPORTED_LANGUAGES.length };
  }

  async getAgents(): Promise<{ agents?: any[]; count: number }> {
    try {
      const response = await axios.get(
        `${this.sttBaseUrl}/projects/${this.appId}/agents`,
        {
          headers: { Authorization: this.getSttAuthHeader() },
          timeout: 5000,
        },
      );
      const agents = response.data?.agents ?? [];
      return { agents, count: agents.length };
    } catch {
      throw new HttpException(
        { error: 'Failed to get active agents', code: 'GET_AGENTS_FAILED' },
        500,
      );
    }
  }
}
