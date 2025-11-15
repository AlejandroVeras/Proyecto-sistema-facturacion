import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getSalesSummary(userId: string, startDate?: Date, endDate?: Date) {
    const where: any = {
      createdById: userId,
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const invoices = await this.prisma.invoice.findMany({
      where,
      include: {
        items: true,
        payments: true,
      },
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0);
    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter((inv) => inv.status === 'PAID').length;
    const pendingInvoices = invoices.filter((inv) => inv.status === 'SENT').length;

    return {
      totalRevenue,
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      averageInvoice: totalInvoices > 0 ? totalRevenue / totalInvoices : 0,
    };
  }

  async getClientReport(userId: string, clientId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, createdById: userId },
      include: {
        invoices: {
          include: {
            items: true,
            payments: true,
          },
        },
        payments: true,
      },
    });

    if (!client) {
      return null;
    }

    const totalInvoiced = client.invoices.reduce(
      (sum, inv) => sum + Number(inv.totalAmount),
      0,
    );
    const totalPaid = client.payments.reduce((sum, pay) => sum + Number(pay.amount), 0);
    const outstanding = totalInvoiced - totalPaid;

    return {
      client,
      totalInvoiced,
      totalPaid,
      outstanding,
      invoiceCount: client.invoices.length,
    };
  }

  async getProductReport(userId: string, productId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, createdById: userId },
    });

    if (!product) {
      return null;
    }

    const items = await this.prisma.invoiceItem.findMany({
      where: { productId },
      include: {
        invoice: {
          where: { createdById: userId },
        },
      },
    });

    const totalSold = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const totalRevenue = items.reduce((sum, item) => sum + Number(item.totalAmount), 0);

    return {
      product,
      totalSold,
      totalRevenue,
      invoiceCount: items.length,
    };
  }
}

