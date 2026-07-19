import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared-kernel/prisma/prisma.service';
import { UpdateOrganizationDto } from './dto/organization.dto';

@Injectable()
export class OrgService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });
    if (!tenant) {
      throw new NotFoundException('Organization not found');
    }
    return tenant;
  }

  async updateProfile(tenantId: string, dto: UpdateOrganizationDto) {
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        name: dto.name,
        cin: dto.cin,
        pan: dto.pan,
        gstin: dto.gstin,
      },
    });
  }
}
