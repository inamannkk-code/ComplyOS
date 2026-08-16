import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateInvoiceDto } from './dto/invoice.dto';

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService) {}

  async createInvoice(tenantId: string, userId: string, dto: CreateInvoiceDto) {
    // Verify client belongs to tenant
    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException('Client profile not found');
    }

    // Calculate totals
    let subtotal = 0;
    let taxTotal = 0;

    const itemsToCreate = dto.items.map((item) => {
      const lineTotal = item.quantity * item.unitPrice;
      const lineTax = lineTotal * (item.taxRatePct / 100);
      subtotal += lineTotal;
      taxTotal += lineTax;

      return {
        description: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRatePct: item.taxRatePct,
        cgst: lineTax / 2,
        sgst: lineTax / 2,
        totalAmount: lineTotal + lineTax,
      };
    });

    const total = subtotal + taxTotal;

    // Generate Invoice Number
    const count = await this.prisma.invoice.count({ where: { tenantId } });
    const invoiceNumber = `INV-2026-${(count + 1).toString().padStart(4, '0')}`;

    return this.prisma.invoice.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        invoiceNumber,
        status: 'ISSUED',
        issueDate: new Date(),
        dueDate: new Date(dto.dueDate),
        subtotal,
        taxTotal,
        total,
        balanceDue: total,
        createdBy: userId,
        items: {
          create: itemsToCreate,
        },
      },
      include: {
        client: true,
        items: true,
      },
    });
  }

  async getInvoices(tenantId: string) {
    const list = await this.prisma.invoice.findMany({
      where: { tenantId, deletedAt: null },
      include: {
        client: true,
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return list.map((inv: any) => ({
      ...inv,
      attribution: 'Product of Craact Technologies (OPC) Private Limited',
      systemPlatform: 'ComplyOS | Compliance. Simplified.',
    }));
  }

  async getProfitabilityMetrics(tenantId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { tenantId, deletedAt: null },
    });

    const payments = await this.prisma.payment.findMany({
      where: { tenantId },
    });

    const totalBilled = invoices
      .filter((i: any) => i.status !== 'CANCELLED')
      .reduce((sum: number, i: any) => sum + Number(i.total), 0);

    const totalCollected = payments.reduce((sum: number, p: any) => sum + Number(p.amount), 0);

    const totalOutstanding = invoices
      .filter((i: any) => i.status === 'ISSUED' || i.status === 'OVERDUE')
      .reduce((sum: number, i: any) => sum + Number(i.balanceDue), 0);

    const collectionRate = totalBilled > 0 ? (totalCollected / totalBilled) * 100 : 0;

    return {
      totalBilled: Math.round(totalBilled),
      totalCollected: Math.round(totalCollected),
      totalOutstanding: Math.round(totalOutstanding),
      collectionRate: Math.round(collectionRate * 100) / 100,
    };
  }

  async recordPayment(
    tenantId: string,
    data: {
      invoiceId: string;
      amount: number;
      paymentMethod: string;
      transactionReference?: string;
    },
  ) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: data.invoiceId, tenantId, deletedAt: null },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Check idempotency if transactionReference is provided
    if (data.transactionReference) {
      const existingPayment = await this.prisma.payment.findFirst({
        where: { tenantId, transactionReference: data.transactionReference },
      });
      if (existingPayment) {
        return existingPayment;
      }
    }

    return this.prisma.$transaction(async (tx: any) => {
      const payment = await tx.payment.create({
        data: {
          tenantId,
          invoiceId: data.invoiceId,
          amount: data.amount,
          paymentDate: new Date(),
          paymentMethod: data.paymentMethod || 'BANK_TRANSFER',
          transactionReference: data.transactionReference || `TXN-${Date.now()}`,
        },
      });

      const currentBalance = Number(invoice.balanceDue);
      const newBalance = Math.max(0, currentBalance - data.amount);
      const newStatus = newBalance === 0 ? 'PAID' : invoice.status;

      await tx.invoice.update({
        where: { id: data.invoiceId },
        data: {
          balanceDue: newBalance,
          status: newStatus,
        },
      });

      return payment;
    });
  }
}
