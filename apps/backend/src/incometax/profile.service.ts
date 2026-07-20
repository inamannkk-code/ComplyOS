import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateTaxpayerProfileDto, UpdateTaxpayerProfileDto } from './dto/profile.dto';
import { isValidPan } from './validators/pan.validator';

@Injectable()
export class TaxpayerProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, _userId: string, dto: CreateTaxpayerProfileDto) {
    if (!isValidPan(dto.pan)) {
      throw new BadRequestException(`PAN '${dto.pan}' is not formatted correctly`);
    }

    const normalizedPan = dto.pan.trim().toUpperCase();

    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    const existing = await this.prisma.taxpayerProfile.findFirst({
      where: { pan: normalizedPan, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`Taxpayer profile with PAN ${normalizedPan} already exists`);
    }

    return this.prisma.taxpayerProfile.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        pan: normalizedPan,
        aadhaar: dto.aadhaar,
        taxpayerType: dto.taxpayerType,
        residentialStatus: dto.residentialStatus,
        financialYear: dto.financialYear,
        assessmentYear: dto.assessmentYear,
        businessNature: dto.businessNature,
        tan: dto.tan,
        gstLink: dto.gstLink,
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
        { pan: { contains: params.search, mode: 'insensitive' } },
        { taxpayerType: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.taxpayerProfile.findMany({
        where,
        skip,
        take: limit,
        orderBy: { pan: 'asc' },
        include: {
          client: {
            select: { id: true, legalName: true },
          },
        },
      }),
      this.prisma.taxpayerProfile.count({ where }),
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
    const profile = await this.prisma.taxpayerProfile.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        returns: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        advanceTaxes: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        notices: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        refunds: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException(`Taxpayer Profile with ID ${id} not found`);
    }

    return profile;
  }

  async update(tenantId: string, _userId: string, id: string, dto: UpdateTaxpayerProfileDto) {
    await this.findOne(tenantId, id);

    return this.prisma.taxpayerProfile.update({
      where: { id },
      data: {
        residentialStatus: dto.residentialStatus,
        status: dto.status,
        businessNature: dto.businessNature,
        gstLink: dto.gstLink,
      },
    });
  }

  async remove(tenantId: string, _userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.taxpayerProfile.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'INACTIVE',
      },
    });
  }
}
