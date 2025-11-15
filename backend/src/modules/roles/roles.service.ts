import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException('Rol no encontrado');
    }

    return role;
  }

  async findByName(name: string) {
    const role = await this.prisma.role.findUnique({
      where: { name },
    });

    if (!role) {
      throw new NotFoundException('Rol no encontrado');
    }

    return role;
  }

  async getRolePermissions(roleName: string): Promise<string[]> {
    // Permisos por rol
    const permissions: Record<string, string[]> = {
      admin: [
        'users:create',
        'users:read',
        'users:update',
        'users:delete',
        'clients:create',
        'clients:read',
        'clients:update',
        'clients:delete',
        'products:create',
        'products:read',
        'products:update',
        'products:delete',
        'invoices:create',
        'invoices:read',
        'invoices:update',
        'invoices:delete',
        'payments:create',
        'payments:read',
        'payments:update',
        'payments:delete',
        'reports:read',
        'roles:read',
      ],
      empleado: [
        'clients:create',
        'clients:read',
        'clients:update',
        'products:create',
        'products:read',
        'products:update',
        'invoices:create',
        'invoices:read',
        'invoices:update',
        'payments:create',
        'payments:read',
      ],
      contador: [
        'clients:read',
        'products:read',
        'invoices:read',
        'invoices:update',
        'payments:create',
        'payments:read',
        'payments:update',
        'reports:read',
      ],
      cliente: [
        'invoices:read', // Solo visualizar sus propias facturas
      ],
    };

    return permissions[roleName] || [];
  }
}

