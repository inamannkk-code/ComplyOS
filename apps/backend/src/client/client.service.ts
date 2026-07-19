import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

@Injectable()
export class ClientService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, userId: string, dto: CreateClientDto) {
    if (dto.pan) {
      const existing = await this.prisma.client.findFirst({
        where: { tenantId, pan: dto.pan, deletedAt: null },
      });
      if (existing) {
        throw new ConflictException(`Client account with PAN ${dto.pan} already exists`);
      }
    }

    return this.prisma.client.create({
      data: {
        tenantId,
        clientGroupId: dto.clientGroupId,
        legalName: dto.legalName,
        tradeName: dto.tradeName,
        businessType: dto.businessType,
        pan: dto.pan,
        tan: dto.tan,
        gstin: dto.gstin,
        cin: dto.cin,
        billingAddress: dto.billingAddress,
        stateCode: dto.stateCode,
        createdBy: userId,
        isActive: true,
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      businessType?: string;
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

    if (params.businessType) {
      where.businessType = params.businessType;
    }

    if (params.search) {
      where.OR = [
        { legalName: { contains: params.search, mode: 'insensitive' } },
        { tradeName: { contains: params.search, mode: 'insensitive' } },
        { pan: { contains: params.search, mode: 'insensitive' } },
        { gstin: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.client.findMany({
        where,
        skip,
        take: limit,
        orderBy: { legalName: 'asc' },
      }),
      this.prisma.client.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        totalItems: total,
        itemCount: items.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${id} not found`);
    }
    return client;
  }

  async update(tenantId: string, userId: string, id: string, dto: UpdateClientDto) {
    await this.findOne(tenantId, id);

    return this.prisma.client.update({
      where: { id },
      data: {
        legalName: dto.legalName,
        tradeName: dto.tradeName,
        billingAddress: dto.billingAddress,
        stateCode: dto.stateCode,
        isActive: dto.isActive,
        updatedBy: userId,
      },
    });
  }

  async remove(tenantId: string, userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.client.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
        isActive: false,
      },
    });
  }
}
