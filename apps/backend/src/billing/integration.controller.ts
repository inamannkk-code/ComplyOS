import { Controller, Get, Post, Body, Param, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { IntegrationService } from './integration.service';

@ApiTags('Integrations Gateway')
@Controller('integrations')
export class IntegrationController {
  constructor(private readonly integrationService: IntegrationService) {}

  @Get('configs')
  @ApiOperation({ summary: 'Get active third-party integrations connectors configs' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getConfigs(@Headers('x-tenant-id') tenantIdHeader: string) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.integrationService.getConfigs(tenantId);
  }

  @Post('configs/:id/toggle')
  @ApiOperation({ summary: 'Suspend or activate a selected connector' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async toggleConfig(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.integrationService.toggleConfig(tenantId, id, isActive);
  }

  @Get('tally/export')
  @ApiOperation({ summary: 'Export sales billing receipts in standard Tally XML/JSON format' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async exportTally(@Headers('x-tenant-id') tenantIdHeader: string) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.integrationService.exportToTally(tenantId);
  }

  @Post('razorpay/webhook')
  @ApiOperation({ summary: 'Reconcile invoice payment automatically' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async razorpayWebhook(@Headers('x-tenant-id') tenantIdHeader: string, @Body() payload: any) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.integrationService.handleRazorpayWebhook(tenantId, payload);
  }
}
