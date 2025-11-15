import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.client.findMany({
      where: { createdById: userId },
      include: {
        _count: {
          select: { invoices: true, payments: true },
        },
      },
    });
  }

  async findOne(id: string, userId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, createdById: userId },
      include: {
        invoices: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { invoices: true, payments: true },
        },
      },
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return client;
  }

  async create(data: any, userId: string) {
    return this.prisma.client.create({
      data: {
        ...data,
        createdById: userId,
      },
    });
  }

  async update(id: string, data: any, userId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, createdById: userId },
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return this.prisma.client.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, userId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, createdById: userId },
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return this.prisma.client.delete({
      where: { id },
    });
  }
}

