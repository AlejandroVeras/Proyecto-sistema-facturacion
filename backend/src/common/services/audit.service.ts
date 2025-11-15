import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditLogData {
  userId?: string;
  action: string;
  entity?: string;
  entityId?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  /**
   * Registra una acción en el log de auditoría
   */
  async log(data: AuditLogData): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: data.action,
          entity: data.entity,
          entityId: data.entityId,
          metadata: data.metadata || {},
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
        },
      });
    } catch (error) {
      // No lanzar error si falla la auditoría para no interrumpir la operación principal
      console.error('Error al registrar en audit log:', error);
    }
  }

  /**
   * Registra un login
   */
  async logLogin(userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      userId,
      action: 'LOGIN',
      entity: 'User',
      entityId: userId,
      metadata: { success: true },
      ipAddress,
      userAgent,
    });
  }

  /**
   * Registra un logout
   */
  async logLogout(userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      userId,
      action: 'LOGOUT',
      entity: 'User',
      entityId: userId,
      metadata: {},
      ipAddress,
      userAgent,
    });
  }

  /**
   * Registra una creación
   */
  async logCreate(
    userId: string,
    entity: string,
    entityId: string,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    await this.log({
      userId,
      action: 'CREATE',
      entity,
      entityId,
      metadata,
      ipAddress,
      userAgent,
    });
  }

  /**
   * Registra una actualización
   */
  async logUpdate(
    userId: string,
    entity: string,
    entityId: string,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    await this.log({
      userId,
      action: 'UPDATE',
      entity,
      entityId,
      metadata,
      ipAddress,
      userAgent,
    });
  }

  /**
   * Registra una eliminación
   */
  async logDelete(
    userId: string,
    entity: string,
    entityId: string,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    await this.log({
      userId,
      action: 'DELETE',
      entity,
      entityId,
      metadata,
      ipAddress,
      userAgent,
    });
  }

  /**
   * Obtiene los logs de un usuario
   */
  async getUserLogs(userId: string, limit = 50) {
    return this.prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Obtiene los logs de una entidad
   */
  async getEntityLogs(entity: string, entityId: string, limit = 50) {
    return this.prisma.auditLog.findMany({
      where: { entity, entityId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }
}

