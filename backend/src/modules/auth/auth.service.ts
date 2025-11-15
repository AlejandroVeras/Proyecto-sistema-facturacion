import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { TokenService, TokenPayload } from '../../common/services/token.service';
import { AuditService } from '../../common/services/audit.service';
import { PasswordService } from '../../common/services/password.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private tokenService: TokenService,
    private auditService: AuditService,
    private passwordService: PasswordService,
    private prisma: PrismaService,
  ) {}

  /**
   * Valida las credenciales de un usuario
   */
  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      return null;
    }

    if (!user.isActive) {
      throw new ForbiddenException('Usuario inactivo');
    }

    const isPasswordValid = await this.passwordService.comparePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  /**
   * Realiza el login de un usuario
   */
  async login(email: string, password: string, ipAddress?: string, userAgent?: string) {
    const user = await this.validateUser(email, password);

    if (!user) {
      // Registrar intento de login fallido
      await this.auditService.log({
        action: 'LOGIN_FAILED',
        entity: 'User',
        metadata: { email, reason: 'Invalid credentials' },
        ipAddress,
        userAgent,
      });

      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Generar tokens
    const tokenPayload: TokenPayload = {
      sub: user.id,
      email: user.email,
      roleId: user.role.id,
      roleName: user.role.name,
    };

    const accessToken = this.tokenService.generateAccessToken(tokenPayload);
    const refreshToken = await this.tokenService.generateRefreshToken(user.id);

    // Registrar login exitoso
    await this.auditService.logLogin(user.id, ipAddress, userAgent);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: {
          id: user.role.id,
          name: user.role.name,
          description: user.role.description,
        },
        isActive: user.isActive,
      },
    };
  }

  /**
   * Registra un nuevo usuario (solo admin)
   */
  async register(
    data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      roleId: string;
    },
    createdByUserId: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const user = await this.usersService.create(data);

    // Registrar creación de usuario
    await this.auditService.logCreate(
      createdByUserId,
      'User',
      user.id,
      {
        email: user.email,
        roleId: user.roleId,
        roleName: user.role.name,
      },
      ipAddress,
      userAgent,
    );

    return user;
  }

  /**
   * Refresca el access token usando un refresh token
   */
  async refreshToken(refreshToken: string, ipAddress?: string, userAgent?: string) {
    const token = await this.tokenService.validateRefreshToken(refreshToken);

    const user = token.user;

    if (!user.isActive) {
      throw new ForbiddenException('Usuario inactivo');
    }

    // Generar nuevo access token
    const tokenPayload: TokenPayload = {
      sub: user.id,
      email: user.email,
      roleId: user.role.id,
      roleName: user.role.name,
    };

    const accessToken = this.tokenService.generateAccessToken(tokenPayload);

    // Opción 1: Rotación de refresh token (más seguro)
    const newRefreshToken = await this.tokenService.rotateRefreshToken(
      refreshToken,
      user.id,
    );

    // Opción 2: Mantener el mismo refresh token (más simple)
    // No hacer nada, usar el mismo refresh token

    // Registrar refresh de token
    await this.auditService.log({
      userId: user.id,
      action: 'REFRESH_TOKEN',
      entity: 'User',
      entityId: user.id,
      metadata: { success: true },
      ipAddress,
      userAgent,
    });

    return {
      access_token: accessToken,
      refresh_token: newRefreshToken,
    };
  }

  /**
   * Realiza el logout de un usuario
   */
  async logout(refreshToken: string, userId: string, ipAddress?: string, userAgent?: string) {
    // Revocar refresh token
    await this.tokenService.revokeRefreshToken(refreshToken);

    // Registrar logout
    await this.auditService.logLogout(userId, ipAddress, userAgent);

    return { message: 'Logout exitoso' };
  }

  /**
   * Obtiene el perfil del usuario autenticado
   */
  async getProfile(userId: string) {
    return this.usersService.findById(userId);
  }

  /**
   * Verifica si un usuario tiene un rol específico
   */
  async userHasRole(userId: string, roleName: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    return user?.role.name === roleName;
  }

  /**
   * Verifica si un usuario tiene alguno de los roles especificados
   */
  async userHasAnyRole(userId: string, roleNames: string[]): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    return roleNames.includes(user?.role.name || '');
  }
}
