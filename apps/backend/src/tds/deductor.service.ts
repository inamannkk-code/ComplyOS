import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateTdsDeductorDto, UpdateTdsDeductorDto } from './dto/deductor.dto';
import { isValidTan } from './validators/tan.validator';
import { isValidPan } from '../incometax/validators/pan.validator';

@Injectable()
export class TdsDeductorService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, _userId: string, dto: CreateTdsDeductorDto) {
    if (!isValidTan(dto.tan)) {
      throw new BadRequestException(`TAN '${dto.tan}' is not formatted correctly`);
    }

    if (!isValidPan(dto.pan)) {
      throw new BadRequestException(`PAN '${dto.pan}' is not formatted correctly`);
    }

    const normalizedTan = dto.tan.trim().toUpperCase();
    const normalizedPan = dto.pan.trim().toUpperCase();

    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    const existing = await this.prisma.tdsDeductor.findFirst({
      where: { tan: normalizedTan, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`Deductor profile with TAN ${normalizedTan} already exists`);
    }

    return this.prisma.tdsDeductor.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        tan: normalizedTan,
        pan: normalizedPan,
        deductorName: dto.deductorName,
        deductorType: dto.deductorType,
        address: dto.address,
        jurisdiction: dto.jurisdiction,
        responsiblePerson: dto.responsiblePerson,
        contactDetails: dto.contactDetails,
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
        { tan: { contains: params.search, mode: 'insensitive' } },
        { deductorName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.tdsDeductor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { deductorName: 'asc' },
        include: {
          client: {
            select: { id: true, legalName: true },
          },
        },
      }),
      this.prisma.tdsDeductor.count({ where }),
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
    const deductor = await this.prisma.tdsDeductor.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        returns: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        challans: {
          take: 5,
          orderBy: { depositDate: 'desc' },
        },
        notices: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        certificates: {
          take: 5,
          orderBy: { issueDate: 'desc' },
        },
      },
    });

    if (!deductor) {
      throw new NotFoundException(`Deductor Profile with ID ${id} not found`);
    }

    return deductor;
  }

  async update(tenantId: string, _userId: string, id: string, dto: UpdateTdsDeductorDto) {
    await this.findOne(tenantId, id);

    return this.prisma.tdsDeductor.update({
      where: { id },
      data: {
        responsiblePerson: dto.responsiblePerson,
        contactDetails: dto.contactDetails,
        address: dto.address,
        status: dto.status,
      },
    });
  }

  async remove(tenantId: string, _userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.tdsDeductor.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'INACTIVE',
      },
    });
  }
}
