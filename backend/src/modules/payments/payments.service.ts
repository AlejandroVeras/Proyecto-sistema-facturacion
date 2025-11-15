import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.payment.findMany({
      where: { createdById: userId },
      include: {
        invoice: true,
        client: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { id, createdById: userId },
      include: {
        invoice: true,
        client: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async create(data: any, userId: string) {
    // Verify invoice exists and belongs to user
    const invoice = await this.prisma.invoice.findFirst({
      where: {
        id: data.invoiceId,
        createdById: userId,
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    const payment = await this.prisma.payment.create({
      data: {
        ...data,
        createdById: userId,
      },
      include: {
        invoice: true,
        client: true,
      },
    });

    // Update invoice status if fully paid
    const totalPaid = await this.prisma.payment.aggregate({
      where: { invoiceId: data.invoiceId },
      _sum: { amount: true },
    });

    if (totalPaid._sum.amount && totalPaid._sum.amount >= invoice.totalAmount) {
      await this.prisma.invoice.update({
        where: { id: data.invoiceId },
        data: { status: 'PAID' },
      });
    }

    return payment;
  }

  async update(id: string, data: any, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { id, createdById: userId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return this.prisma.payment.update({
      where: { id },
      data,
      include: {
        invoice: true,
        client: true,
      },
    });
  }

  async delete(id: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { id, createdById: userId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return this.prisma.payment.delete({
      where: { id },
    });
  }
}

