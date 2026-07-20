import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateGstRegistrationDto, UpdateGstRegistrationDto } from './dto/registration.dto';
import { isValidGstin } from './validators/gstin.validator';

@Injectable()
export class GstRegistrationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, _userId: string, dto: CreateGstRegistrationDto) {
    if (!isValidGstin(dto.gstin)) {
      throw new BadRequestException(`GSTIN '${dto.gstin}' is not formatted correctly`);
    }

    const normalizedGstin = dto.gstin.trim().toUpperCase();

    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    const existing = await this.prisma.gstRegistration.findFirst({
      where: { gstin: normalizedGstin, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`GST registration with GSTIN ${normalizedGstin} already exists`);
    }

    return this.prisma.gstRegistration.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        gstin: normalizedGstin,
        tradeName: dto.tradeName,
        legalName: dto.legalName,
        registrationType: dto.registrationType,
        registrationDate: new Date(dto.registrationDate),
        state: dto.state,
        jurisdiction: dto.jurisdiction,
        businessType: dto.businessType,
        status: 'ACTIVE',
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      status?: string;
      clientId?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      tenantId,
      deletedAt: null,
    };

    if (params.status) {
      where.status = params.status;
    }

    if (params.clientId) {
      where.clientId = params.clientId;
    }

    if (params.search) {
      where.OR = [
        { gstin: { contains: params.search, mode: 'insensitive' } },
        { tradeName: { contains: params.search, mode: 'insensitive' } },
        { legalName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.gstRegistration.findMany({
        where,
        skip,
        take: limit,
        orderBy: { tradeName: 'asc' },
        include: {
          client: {
            select: { id: true, legalName: true },
          },
        },
      }),
      this.prisma.gstRegistration.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        totalItems: total,
        itemCount: items.length,
        itemCountPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const registration = await this.prisma.gstRegistration.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        returns: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        notices: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        payments: {
          take: 5,
          orderBy: { paymentDate: 'desc' },
        },
      },
    });

    if (!registration) {
      throw new NotFoundException(`GST Registration profile with ID ${id} not found`);
    }

    return registration;
  }

  async update(tenantId: string, _userId: string, id: string, dto: UpdateGstRegistrationDto) {
    await this.findOne(tenantId, id);

    const updateData: any = {
      tradeName: dto.tradeName,
      legalName: dto.legalName,
      status: dto.status,
      cancellationReason: dto.cancellationReason,
      suspensionReason: dto.suspensionReason,
    };

    if (dto.status === 'CANCELLED') {
      updateData.cancellationDate = new Date();
    }

    if (dto.status === 'SUSPENDED') {
      updateData.suspensionDate = new Date();
    }

    return this.prisma.gstRegistration.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(tenantId: string, _userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.gstRegistration.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'CANCELLED',
        cancellationDate: new Date(),
        cancellationReason: 'Profile deleted by user',
      },
    });
  }
}
