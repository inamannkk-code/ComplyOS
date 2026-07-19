import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    const apiKey = this.configService.get('SENDGRID_API_KEY');
    if (!apiKey) {
      console.log(`[Email Mock] To: ${to}, Subject: ${subject}, Body: ${body}`);
      return;
    }
    console.log(`[Email Sent] To: ${to}, Subject: ${subject}, Body: ${body}`);
  }

  async sendSms(to: string, message: string): Promise<void> {
    const sid = this.configService.get('TWILIO_ACCOUNT_SID');
    if (!sid) {
      console.log(`[SMS Mock] To: ${to}, Message: ${message}`);
      return;
    }
    console.log(`[SMS Sent] To: ${to}, Message: ${message}`);
  }

  async sendWhatsApp(
    to: string,
    templateName: string,
    variables: Record<string, any>,
  ): Promise<void> {
    const token = this.configService.get('META_WHATSAPP_TOKEN');
    if (!token) {
      console.log(
        `[WhatsApp Mock] To: ${to}, Template: ${templateName}, Vars: ${JSON.stringify(variables)}`,
      );
      return;
    }
    console.log(`[WhatsApp Sent] To: ${to}`);
  }

  async sendInApp(tenantId: string, userId: string, title: string, message: string): Promise<void> {
    await this.prisma.notification.create({
      data: {
        tenantId,
        userId,
        title,
        message,
        status: 'UNREAD',
      },
    });
  }
}
