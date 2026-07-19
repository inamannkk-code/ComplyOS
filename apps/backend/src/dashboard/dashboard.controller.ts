import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { SaveLayoutDto } from './dto/layout.dto';

@ApiTags('Dashboard Configs')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  private getUserId(userIdHeader?: string): string {
    if (!userIdHeader) {
      throw new UnauthorizedException('User context missing in headers');
    }
    return userIdHeader;
  }

  @Get('layout')
  @ApiOperation({ summary: 'Get current user personal dashboard layout config' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async getLayout(@Headers('x-user-id') userIdHeader?: string) {
    const userId = this.getUserId(userIdHeader);
    return this.dashboardService.getLayout(userId);
  }

  @Post('layout')
  @ApiOperation({ summary: 'Save user personal dashboard layout config' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async saveLayout(
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: SaveLayoutDto,
  ) {
    const userId = this.getUserId(userIdHeader);
    return this.dashboardService.saveLayout(userId, dto);
  }

  @Delete('layout')
  @ApiOperation({ summary: 'Reset dashboard layout to default roles configurations' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async resetLayout(@Headers('x-user-id') userIdHeader?: string) {
    const userId = this.getUserId(userIdHeader);
    return this.dashboardService.resetLayout(userId);
  }
}
