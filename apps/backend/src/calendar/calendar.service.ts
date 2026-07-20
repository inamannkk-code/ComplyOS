import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateCalendarEventDto, UpdateCalendarEventDto } from './dto/calendar.dto';
import { checkRoomOverlap, checkOrganizerOverlap } from './validators/overlap.validator';

@Injectable()
export class CalendarService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, userId: string, dto: CreateCalendarEventDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);
    if (end <= start) {
      throw new BadRequestException('End Time must be later than Start Time');
    }

    const organizerId = dto.organizerId || userId;
    const organizerOverlap = await checkOrganizerOverlap(
      this.prisma,
      tenantId,
      organizerId,
      start,
      end,
    );
    if (organizerOverlap) {
      throw new ConflictException(
        `Organizer is already booked for another confirmed meeting in this duration`,
      );
    }

    if (dto.roomId) {
      const room = await this.prisma.meetingRoom.findFirst({
        where: { id: dto.roomId, tenantId },
      });
      if (!room) {
        throw new NotFoundException(`Meeting Room with ID ${dto.roomId} not found`);
      }

      const roomOverlap = await checkRoomOverlap(this.prisma, tenantId, dto.roomId, start, end);
      if (roomOverlap) {
        throw new ConflictException(
          `Meeting Room ${room.name} is already booked for this duration`,
        );
      }
    }

    const event = await this.prisma.calendarEvent.create({
      data: {
        tenantId,
        title: dto.title,
        description: dto.description,
        startTime: start,
        endTime: end,
        timeZone: dto.timeZone || 'Asia/Kolkata',
        location: dto.location,
        meetingLink: dto.meetingLink,
        type: dto.type || 'CLIENT_MEETING',
        status: 'CONFIRMED',
        notes: dto.notes,
        organizerId,
        clientId: dto.clientId,
        engagementId: dto.engagementId,
        jobId: dto.jobId,
        roomId: dto.roomId,
        createdBy: userId,
      },
    });

    if (dto.participants && dto.participants.length > 0) {
      await this.prisma.eventParticipant.createMany({
        data: dto.participants.map((p) => ({
          eventId: event.id,
          email: p.email.toLowerCase(),
          userId: p.userId,
          status: 'PENDING',
        })),
      });
    }

    return this.findOne(tenantId, event.id);
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      type?: string;
      start?: string;
      end?: string;
    },
  ) {
    const where: any = {
      tenantId,
      deletedAt: null,
    };

    if (params.type) {
      where.type = params.type;
    }

    if (params.start && params.end) {
      where.startTime = { gte: new Date(params.start) };
      where.endTime = { lte: new Date(params.end) };
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.calendarEvent.findMany({
      where,
      orderBy: { startTime: 'asc' },
      include: {
        room: true,
        client: {
          select: { id: true, legalName: true },
        },
        participants: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true },
            },
          },
        },
      },
    });
  }

  async findOne(tenantId: string, id: string) {
    const event = await this.prisma.calendarEvent.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        room: true,
        client: true,
        engagement: true,
        participants: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundException(`Calendar Event with ID ${id} not found`);
    }

    return event;
  }

  async update(tenantId: string, _userId: string, id: string, dto: UpdateCalendarEventDto) {
    const event = await this.findOne(tenantId, id);

    const start = dto.startTime ? new Date(dto.startTime) : event.startTime;
    const end = dto.endTime ? new Date(dto.endTime) : event.endTime;
    if (end <= start) {
      throw new BadRequestException('End Time must be later than Start Time');
    }

    if (dto.roomId && (dto.roomId !== event.roomId || dto.startTime || dto.endTime)) {
      const roomOverlap = await checkRoomOverlap(this.prisma, tenantId, dto.roomId, start, end, id);
      if (roomOverlap) {
        throw new ConflictException('Selected Room is already reserved for this duration');
      }
    }

    if (event.organizerId && (dto.startTime || dto.endTime)) {
      const organizerOverlap = await checkOrganizerOverlap(
        this.prisma,
        tenantId,
        event.organizerId,
        start,
        end,
        id,
      );
      if (organizerOverlap) {
        throw new ConflictException('Organizer has overlapping confirmed meeting assignments');
      }
    }

    return this.prisma.calendarEvent.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        startTime: dto.startTime ? start : undefined,
        endTime: dto.endTime ? end : undefined,
        location: dto.location,
        meetingLink: dto.meetingLink,
        status: dto.status,
        roomId: dto.roomId,
        notes: dto.notes,
      },
      include: {
        room: true,
        participants: true,
      },
    });
  }

  async remove(tenantId: string, _userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.calendarEvent.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'CANCELLED',
      },
    });
  }

  async updateInvitation(tenantId: string, eventId: string, email: string, status: string) {
    const participant = await this.prisma.eventParticipant.findFirst({
      where: { eventId, email: email.toLowerCase(), event: { tenantId } },
    });

    if (!participant) {
      throw new NotFoundException(
        `Invitation for participant ${email} in meeting ${eventId} not found`,
      );
    }

    return this.prisma.eventParticipant.update({
      where: { id: participant.id },
      data: { status },
    });
  }
}
