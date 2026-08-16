import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Injectable()
export class IntegrationService {
  constructor(private readonly prisma: PrismaService) {}

  async getConfigs(tenantId: string) {
    const list = await this.prisma.integrationConfig.findMany({
      where: { tenantId },
    });

    // Provide default fallback configs if none exist in DB
    const serviceNames = ['TALLY', 'ZOHO_BOOKS', 'RAZORPAY', 'WHATSAPP_BIZ'];
    const results = [];

    for (const name of serviceNames) {
      let config = list.find((c: any) => c.serviceName === name);
      if (!config) {
        config = await this.prisma.integrationConfig.create({
          data: {
            tenantId,
            serviceName: name,
            apiCredentials: JSON.stringify({ key: 'demo_token_val' }),
            isActive: name === 'RAZORPAY', // razorpay active by default for seeds
          },
        });
      }
      results.push(config);
    }

    return results;
  }

  async toggleConfig(tenantId: string, id: string, isActive: boolean) {
    const config = await this.prisma.integrationConfig.findFirst({
      where: { id, tenantId },
    });

    if (!config) {
      throw new NotFoundException('Connector configuration not found');
    }

    return this.prisma.integrationConfig.update({
      where: { id },
      data: { isActive },
    });
  }

  async exportToTally(tenantId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { tenantId, deletedAt: null },
      include: {
        client: true,
        items: true,
      },
    });

    // Format vouchers mapped to standard Tally sales voucher structures
    return invoices.map((inv: any) => ({
      VOUCHER: {
        SYSTEM_ATTRIBUTION: 'Product of Craact Technologies (OPC) Private Limited',
        SOFTWARE: 'ComplyOS - Compliance. Simplified.',
        DATE: inv.issueDate.toISOString().split('T')[0],
        VOUCHERNUMBER: inv.invoiceNumber,
        VOUCHERTYPE: 'Sales',
        PARTYNAME: inv.client.legalName,
        STATUTORYDETAILS: {
          GSTIN: inv.client.pan || 'UNREGISTERED',
        },
        LEDGERENTRIES: [
          {
            LEDGERNAME: 'Sales Revenue',
            ISDEEMEDPOSITIVE: false,
            AMOUNT: Number(inv.subtotal),
          },
          {
            LEDGERNAME: 'CGST Output Ledger',
            ISDEEMEDPOSITIVE: false,
            AMOUNT: Number(inv.taxTotal) / 2,
          },
          {
            LEDGERNAME: 'SGST Output Ledger',
            ISDEEMEDPOSITIVE: false,
            AMOUNT: Number(inv.taxTotal) / 2,
          },
          {
            LEDGERNAME: inv.client.legalName,
            ISDEEMEDPOSITIVE: true,
            AMOUNT: Number(inv.total) * -1,
          },
        ],
      },
    }));
  }

  async handleRazorpayWebhook(tenantId: string, payload: any) {
    const paymentData = payload?.payload?.payment?.entity;
    if (!paymentData) return { success: false, reason: 'Invalid payment entity' };

    // Extract invoice number from webhook description or metadata notes
    const invNo = paymentData.description || paymentData.notes?.invoice_number;
    if (!invNo) return { success: false, reason: 'No invoice reference found' };

    // Find invoice
    const inv = await this.prisma.invoice.findFirst({
      where: { tenantId, invoiceNumber: invNo, deletedAt: null },
    });

    if (!inv) {
      return { success: false, reason: `Invoice ${invNo} not found` };
    }

    // Double payment check
    if (inv.status === 'PAID') {
      return { success: true, reason: 'Already settled' };
    }

    await this.prisma.$transaction(async (tx: any) => {
      // Mark Invoice PAID
      await tx.invoice.update({
        where: { id: inv.id },
        data: {
          status: 'PAID',
          balanceDue: 0,
        },
      });

      // Insert Payment record
      await tx.payment.create({
        data: {
          tenantId,
          invoiceId: inv.id,
          amount: inv.total,
          paymentDate: new Date(),
          paymentMethod: 'RAZORPAY',
          transactionReference: paymentData.id || 'PAY_RZP_DEMO',
        },
      });
    });

    return { success: true, message: `Reconciled invoice ${invNo} successfully` };
  }
}
