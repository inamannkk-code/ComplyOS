import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateRocCompanyDto, UpdateRocCompanyDto } from './dto/company.dto';
import { isValidCin } from './validators/cin.validator';

@Injectable()
export class RocCompanyService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, _userId: string, dto: CreateRocCompanyDto) {
    if (!isValidCin(dto.cin)) {
      throw new BadRequestException(`CIN '${dto.cin}' is not formatted correctly`);
    }

    const normalizedCin = dto.cin.trim().toUpperCase();

    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    const existing = await this.prisma.rocCompany.findFirst({
      where: { cin: normalizedCin, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`ROC company master with CIN ${normalizedCin} already exists`);
    }

    return this.prisma.rocCompany.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        cin: normalizedCin,
        companyName: dto.companyName,
        companyType: dto.companyType,
        rocJurisdiction: dto.rocJurisdiction,
        incorporationDate: new Date(dto.incorporationDate),
        registeredOffice: dto.registeredOffice,
        authorizedCapital: dto.authorizedCapital,
        paidUpCapital: dto.paidUpCapital,
        pan: dto.pan,
        tan: dto.tan,
        gstin: dto.gstin,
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
        { cin: { contains: params.search, mode: 'insensitive' } },
        { companyName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.rocCompany.findMany({
        where,
        skip,
        take: limit,
        orderBy: { companyName: 'asc' },
        include: {
          client: {
            select: { id: true, legalName: true },
          },
        },
      }),
      this.prisma.rocCompany.count({ where }),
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
    const company = await this.prisma.rocCompany.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        directors: {
          where: { deletedAt: null },
        },
        shareholders: {
          where: { deletedAt: null },
        },
        forms: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
        boardMeetings: {
          take: 5,
          orderBy: { meetingDate: 'desc' },
        },
        notices: {
          take: 5,
          orderBy: { dueDate: 'desc' },
        },
      },
    });

    if (!company) {
      throw new NotFoundException(`ROC Company Master with ID ${id} not found`);
    }

    return company;
  }

  async update(tenantId: string, _userId: string, id: string, dto: UpdateRocCompanyDto) {
    await this.findOne(tenantId, id);

    return this.prisma.rocCompany.update({
      where: { id },
      data: {
        registeredOffice: dto.registeredOffice,
        authorizedCapital: dto.authorizedCapital,
        paidUpCapital: dto.paidUpCapital,
        status: dto.status,
      },
    });
  }

  async remove(tenantId: string, _userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.rocCompany.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'DISSOLVED',
      },
    });
  }
}
