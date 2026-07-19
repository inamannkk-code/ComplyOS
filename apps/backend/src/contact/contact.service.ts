import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateContactProfileDto, UpdateContactProfileDto } from './dto/contact-profile.dto';

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateContactProfileDto) {
    const existing = await this.prisma.contact.findFirst({
      where: {
        tenantId,
        deletedAt: null,
        OR: [{ email: dto.email }, { mobile: dto.mobile }],
      },
    });
    if (existing) {
      throw new ConflictException(
        `Contact with email ${dto.email} or mobile ${dto.mobile} already exists`,
      );
    }

    return this.prisma.contact.create({
      data: {
        tenantId,
        fullName: dto.fullName,
        designation: dto.designation,
        department: dto.department,
        email: dto.email,
        mobile: dto.mobile,
        alternateMobile: dto.alternateMobile,
        officePhone: dto.officePhone,
        preferredMethod: dto.preferredMethod || 'EMAIL',
        birthday: dto.birthday ? new Date(dto.birthday) : null,
        anniversary: dto.anniversary ? new Date(dto.anniversary) : null,
        notes: dto.notes,
        status: 'ACTIVE',
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      status?: string;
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

    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { mobile: { contains: params.search, mode: 'insensitive' } },
        { designation: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.contact.findMany({
        where,
        skip,
        take: limit,
        orderBy: { fullName: 'asc' },
      }),
      this.prisma.contact.count({ where }),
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
    const contact = await this.prisma.contact.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!contact) {
      throw new NotFoundException(`Contact with ID ${id} not found`);
    }
    return contact;
  }

  async update(tenantId: string, id: string, dto: UpdateContactProfileDto) {
    await this.findOne(tenantId, id);

    return this.prisma.contact.update({
      where: { id },
      data: {
        fullName: dto.fullName,
        designation: dto.designation,
        department: dto.department,
        email: dto.email,
        mobile: dto.mobile,
        alternateMobile: dto.alternateMobile,
        officePhone: dto.officePhone,
        preferredMethod: dto.preferredMethod,
        birthday: dto.birthday ? new Date(dto.birthday) : undefined,
        anniversary: dto.anniversary ? new Date(dto.anniversary) : undefined,
        status: dto.status,
        notes: dto.notes,
      },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.contact.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'INACTIVE',
      },
    });
  }
}
