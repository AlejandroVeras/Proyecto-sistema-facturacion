import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class InvoicingInternationalService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.invoice.findMany({
      where: {
        createdById: userId,
        invoiceType: 'INTERNATIONAL',
      },
      include: {
        client: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: {
        id,
        createdById: userId,
        invoiceType: 'INTERNATIONAL',
      },
      include: {
        client: true,
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async create(data: any, userId: string) {
    const invoiceNumber = await this.generateInvoiceNumber();

    return this.prisma.invoice.create({
      data: {
        ...data,
        invoiceNumber,
        invoiceType: 'INTERNATIONAL',
        createdById: userId,
        items: {
          create: data.items || [],
        },
      },
      include: {
        client: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async update(id: string, data: any, userId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: {
        id,
        createdById: userId,
        invoiceType: 'INTERNATIONAL',
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return this.prisma.invoice.update({
      where: { id },
      data,
      include: {
        client: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  private async generateInvoiceNumber(): Promise<string> {
    const count = await this.prisma.invoice.count({
      where: { invoiceType: 'INTERNATIONAL' },
    });
    return `INT-${String(count + 1).padStart(6, '0')}`;
  }
}

