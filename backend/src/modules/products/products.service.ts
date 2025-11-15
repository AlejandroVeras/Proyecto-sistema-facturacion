import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.product.findMany({
      where: { createdById: userId },
    });
  }

  async findOne(id: string, userId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, createdById: userId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(data: any, userId: string) {
    return this.prisma.product.create({
      data: {
        ...data,
        createdById: userId,
      },
    });
  }

  async update(id: string, data: any, userId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, createdById: userId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.product.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, userId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, createdById: userId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.product.delete({
      where: { id },
    });
  }
}

