import { Controller, Get, Post, Body, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateInvoiceDto } from './dto/invoice.dto';

@ApiTags('Finance Controls')
@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Post('invoices')
  @ApiOperation({ summary: 'Generate a new client billing invoice with 18% GST' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  @ApiHeader({ name: 'x-user-id', required: false })
  async createInvoice(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-user-id') userIdHeader: string,
    @Body() dto: CreateInvoiceDto,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    const userId = userIdHeader || '8c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.financeService.createInvoice(tenantId, userId, dto);
  }

  @Get('invoices')
  @ApiOperation({ summary: 'Get all client invoices for active tenant' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getInvoices(@Headers('x-tenant-id') tenantIdHeader: string) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.financeService.getInvoices(tenantId);
  }

  @Get('profitability')
  @ApiOperation({ summary: 'Get cash flow, outstanding balances, and billing margins' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getMetrics(@Headers('x-tenant-id') tenantIdHeader: string) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.financeService.getProfitabilityMetrics(tenantId);
  }

  @Post('payments')
  @ApiOperation({ summary: 'Record payment receipt against an outstanding invoice' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async recordPayment(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body()
    body: {
      invoiceId: string;
      amount: number;
      paymentMethod: string;
      transactionReference?: string;
    },
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.financeService.recordPayment(tenantId, body);
  }
}
