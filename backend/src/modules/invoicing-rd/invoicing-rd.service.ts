import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class InvoicingRdService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.invoice.findMany({
      where: {
        createdById: userId,
        invoiceType: 'DOMINICAN_REPUBLIC',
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
        invoiceType: 'DOMINICAN_REPUBLIC',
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
    // Generate NCF and invoice number logic here
    const invoiceNumber = await this.generateInvoiceNumber();
    const ncf = await this.generateNCF(data.ncfType || 'A01');

    return this.prisma.invoice.create({
      data: {
        ...data,
        invoiceNumber,
        ncf,
        ncfType: data.ncfType || 'A01',
        invoiceType: 'DOMINICAN_REPUBLIC',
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
        invoiceType: 'DOMINICAN_REPUBLIC',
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
    // Logic to generate invoice number
    const count = await this.prisma.invoice.count();
    return `INV-${String(count + 1).padStart(6, '0')}`;
  }

  private async generateNCF(ncfType: string): Promise<string> {
    // Logic to generate NCF (Número de Comprobante Fiscal)
    // This should integrate with DGII API in production
    const timestamp = Date.now().toString().slice(-8);
    return `${ncfType}${timestamp}`;
  }
}

