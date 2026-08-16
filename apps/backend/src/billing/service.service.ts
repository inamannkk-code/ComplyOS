import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateBillingServiceDto, UpdateBillingServiceDto } from './dto/service.dto';

@Injectable()
export class BillingServiceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateBillingServiceDto) {
    const existing = await this.prisma.billingService.findFirst({
      where: {
        tenantId,
        name: dto.name,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new ConflictException(`Service catalog item named '${dto.name}' already exists`);
    }

    const item = await this.prisma.billingService.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description,
        hsnSac: dto.hsnSac,
        defaultPrice: dto.defaultPrice,
        taxRatePct: dto.taxRatePct,
      },
    });

    return {
      ...item,
      defaultPrice: Number(item.defaultPrice),
      taxRatePct: Number(item.taxRatePct),
    };
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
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

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
        { hsnSac: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.billingService.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.billingService.count({ where }),
    ]);

    const formatted = items.map((item: any) => ({
      ...item,
      defaultPrice: Number(item.defaultPrice),
      taxRatePct: Number(item.taxRatePct),
    }));

    return {
      data: formatted,
      meta: {
        totalItems: total,
        itemCount: formatted.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.billingService.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!item) {
      throw new NotFoundException(`Service catalog item with ID ${id} not found`);
    }

    return {
      ...item,
      defaultPrice: Number(item.defaultPrice),
      taxRatePct: Number(item.taxRatePct),
    };
  }

  async update(tenantId: string, id: string, dto: UpdateBillingServiceDto) {
    await this.findOne(tenantId, id);

    const item = await this.prisma.billingService.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        hsnSac: dto.hsnSac,
        defaultPrice: dto.defaultPrice,
        taxRatePct: dto.taxRatePct,
      },
    });

    return {
      ...item,
      defaultPrice: Number(item.defaultPrice),
      taxRatePct: Number(item.taxRatePct),
    };
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    const item = await this.prisma.billingService.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });

    return {
      ...item,
      defaultPrice: Number(item.defaultPrice),
      taxRatePct: Number(item.taxRatePct),
    };
  }
}
