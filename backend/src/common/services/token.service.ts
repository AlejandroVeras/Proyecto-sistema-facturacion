import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

export interface TokenPayload {
  sub: string; // user id
  email: string;
  roleId: string;
  roleName: string;
}

@Injectable()
export class TokenService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  /**
   * Genera un access token JWT
   */
  generateAccessToken(payload: TokenPayload): string {
    return this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('jwt.expiresIn') || '15m',
    });
  }

  /**
   * Genera y guarda un refresh token
   */
  async generateRefreshToken(userId: string): Promise<string> {
    const expiresInDays = parseInt(
      this.configService.get<string>('jwt.refreshExpiresIn')?.replace('d', '') || '7',
    );
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // Generar token único
    const token = crypto.randomBytes(32).toString('hex');

    // Guardar en base de datos
    await this.prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });

    return token;
  }

  /**
   * Valida y obtiene el refresh token
   */
  async validateRefreshToken(token: string) {
    const refreshToken = await this.prisma.refreshToken.findUnique({
      where: { token },
      include: {
        user: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (refreshToken.expiresAt < new Date()) {
      // Eliminar token expirado
      await this.prisma.refreshToken.delete({
        where: { id: refreshToken.id },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    if (!refreshToken.user.isActive) {
      throw new UnauthorizedException('User is inactive');
    }

    return refreshToken;
  }

  /**
   * Revoca un refresh token (logout)
   */
  async revokeRefreshToken(token: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { token },
    });
  }

  /**
   * Revoca todos los refresh tokens de un usuario
   */
  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  /**
   * Rotación de refresh token (revoca el anterior y crea uno nuevo)
   */
  async rotateRefreshToken(oldToken: string, userId: string): Promise<string> {
    // Revocar token anterior
    await this.revokeRefreshToken(oldToken);
    
    // Generar nuevo token
    return this.generateRefreshToken(userId);
  }

  /**
   * Verifica y decodifica un access token
   */
  verifyAccessToken(token: string): TokenPayload {
    try {
      return this.jwtService.verify<TokenPayload>(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}

