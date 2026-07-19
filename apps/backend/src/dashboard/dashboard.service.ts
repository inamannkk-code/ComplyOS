import { Injectable } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { SaveLayoutDto } from './dto/layout.dto';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getLayout(userId: string) {
    const layoutRecord = await this.prisma.dashboardLayout.findUnique({
      where: { userId },
    });
    if (!layoutRecord) {
      return { layout: null };
    }
    return { layout: layoutRecord.layout };
  }

  async saveLayout(userId: string, dto: SaveLayoutDto) {
    return this.prisma.dashboardLayout.upsert({
      where: { userId },
      update: { layout: dto.layout },
      create: {
        userId,
        layout: dto.layout,
      },
    });
  }

  async resetLayout(userId: string) {
    const layoutRecord = await this.prisma.dashboardLayout.findUnique({
      where: { userId },
    });
    if (layoutRecord) {
      await this.prisma.dashboardLayout.delete({
        where: { userId },
      });
    }
    return { layout: null };
  }
}
