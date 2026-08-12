import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateConversationDto, CreateMessageDto, CreateTemplateDto } from './dto/message.dto';
import { isValidEmail } from './validators/contact.validator';

@Injectable()
export class MessageService {
  constructor(private readonly prisma: PrismaService) {}

  async createConversation(tenantId: string, dto: CreateConversationDto) {
    if (dto.clientId) {
      const client = await this.prisma.client.findFirst({
        where: { id: dto.clientId, tenantId, deletedAt: null },
      });
      if (!client) {
        throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
      }
    }

    return this.prisma.messageConversation.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        subject: dto.subject,
      },
    });
  }

  async listConversations(tenantId: string, clientId?: string) {
    const where: any = { tenantId };
    if (clientId) {
      where.clientId = clientId;
    }

    return this.prisma.messageConversation.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        client: {
          select: { id: true, legalName: true },
        },
        _count: {
          select: { messages: true },
        },
      },
    });
  }

  async createMessage(tenantId: string, userId: string, dto: CreateMessageDto) {
    const conversation = await this.prisma.messageConversation.findFirst({
      where: { id: dto.conversationId, tenantId },
    });
    if (!conversation) {
      throw new NotFoundException(`Conversation with ID ${dto.conversationId} not found`);
    }

    let messageBody = dto.body;
    const attributionFooter =
      '\n\n---\nComplyOS | Compliance. Simplified.\nProduct of Craact Technologies (OPC) Private Limited';

    if (dto.channel === 'EMAIL') {
      if (dto.senderEmail && !isValidEmail(dto.senderEmail)) {
        throw new BadRequestException(`Sender email '${dto.senderEmail}' format is invalid`);
      }
      if (dto.recipientEmail && !isValidEmail(dto.recipientEmail)) {
        throw new BadRequestException(`Recipient email '${dto.recipientEmail}' format is invalid`);
      }
      if (!messageBody.includes('Craact Technologies')) {
        messageBody += attributionFooter;
      }
    }

    const message = await this.prisma.message.create({
      data: {
        tenantId,
        conversationId: dto.conversationId,
        senderId: dto.direction === 'OUTBOUND' ? userId : null,
        senderEmail: dto.senderEmail,
        recipientEmail: dto.recipientEmail,
        channel: dto.channel,
        body: messageBody,
        direction: dto.direction,
        status: 'DELIVERED',
      },
    });

    await this.prisma.messageConversation.update({
      where: { id: dto.conversationId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async findConversation(tenantId: string, id: string) {
    const thread = await this.prisma.messageConversation.findFirst({
      where: { id, tenantId },
      include: {
        client: true,
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!thread) {
      throw new NotFoundException(`Conversation thread with ID ${id} not found`);
    }

    return thread;
  }

  async createTemplate(tenantId: string, dto: CreateTemplateDto) {
    return this.prisma.communicationTemplate.create({
      data: {
        tenantId,
        name: dto.name,
        type: dto.type,
        subject: dto.subject,
        body: dto.body,
        variables: dto.variables || [],
      },
    });
  }

  async listTemplates(tenantId: string, type?: string) {
    const where: any = { tenantId, deletedAt: null };
    if (type) {
      where.type = type;
    }
    return this.prisma.communicationTemplate.findMany({ where });
  }

  async listNotifications(tenantId: string, userId: string) {
    return this.prisma.notification.findMany({
      where: { tenantId, userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markNotificationAsRead(tenantId: string, userId: string, notificationId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, tenantId, userId },
      data: { status: 'READ', readAt: new Date() },
    });
  }

  async markAllNotificationsAsRead(tenantId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { tenantId, userId, status: 'UNREAD' },
      data: { status: 'READ', readAt: new Date() },
    });
  }

  async createNotification(tenantId: string, userId: string, title: string, message: string) {
    return this.prisma.notification.create({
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
