import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { TokenService } from '../../common/services/token.service';
import { AuditService } from '../../common/services/audit.service';
import { PasswordService } from '../../common/services/password.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UnauthorizedException, ForbiddenException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let tokenService: TokenService;
  let passwordService: PasswordService;
  let prismaService: PrismaService;

  const mockUser = {
    id: 'user123',
    email: 'test@example.com',
    password: 'hashedPassword',
    firstName: 'Test',
    lastName: 'User',
    roleId: 'role123',
    isActive: true,
    role: {
      id: 'role123',
      name: 'empleado',
      description: 'Empleado del sistema',
    },
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  };

  const mockTokenService = {
    generateAccessToken: jest.fn(),
    generateRefreshToken: jest.fn(),
    validateRefreshToken: jest.fn(),
    revokeRefreshToken: jest.fn(),
    rotateRefreshToken: jest.fn(),
  };

  const mockAuditService = {
    log: jest.fn(),
    logLogin: jest.fn(),
    logLogout: jest.fn(),
    logCreate: jest.fn(),
  };

  const mockPasswordService = {
    comparePassword: jest.fn(),
    validateAndHash: jest.fn(),
    hashPassword: jest.fn(),
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: TokenService,
          useValue: mockTokenService,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
        {
          provide: PasswordService,
          useValue: mockPasswordService,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    tokenService = module.get<TokenService>(TokenService);
    passwordService = module.get<PasswordService>(PasswordService);
    prismaService = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user without password if credentials are valid', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockPasswordService.comparePassword.mockResolvedValue(true);

      const result = await service.validateUser('test@example.com', 'password123');

      expect(result).toBeDefined();
      expect(result.password).toBeUndefined();
      expect(result.email).toBe(mockUser.email);
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockPasswordService.comparePassword).toHaveBeenCalledWith(
        'password123',
        mockUser.password,
      );
    });

    it('should return null if user does not exist', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      const result = await service.validateUser('nonexistent@example.com', 'password123');

      expect(result).toBeNull();
      expect(mockPasswordService.comparePassword).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException if user is inactive', async () => {
      const inactiveUser = { ...mockUser, isActive: false };
      mockUsersService.findByEmail.mockResolvedValue(inactiveUser);

      await expect(
        service.validateUser('test@example.com', 'password123'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should return null if password is incorrect', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockPasswordService.comparePassword.mockResolvedValue(false);

      const result = await service.validateUser('test@example.com', 'wrongpassword');

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access token, refresh token and user on successful login', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockPasswordService.comparePassword.mockResolvedValue(true);
      mockTokenService.generateAccessToken.mockReturnValue('accessToken123');
      mockTokenService.generateRefreshToken.mockResolvedValue('refreshToken123');

      const result = await service.login('test@example.com', 'password123');

      expect(result).toHaveProperty('access_token', 'accessToken123');
      expect(result).toHaveProperty('refresh_token', 'refreshToken123');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe(mockUser.email);
      expect(mockTokenService.generateAccessToken).toHaveBeenCalled();
      expect(mockTokenService.generateRefreshToken).toHaveBeenCalledWith(mockUser.id);
      expect(mockAuditService.logLogin).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(service.login('test@example.com', 'wrongpassword')).rejects.toThrow(
        UnauthorizedException,
      );

      expect(mockAuditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'LOGIN_FAILED',
        }),
      );
    });
  });

  describe('logout', () => {
    it('should revoke refresh token and log logout', async () => {
      await service.logout('refreshToken123', 'user123');

      expect(mockTokenService.revokeRefreshToken).toHaveBeenCalledWith('refreshToken123');
      expect(mockAuditService.logLogout).toHaveBeenCalledWith('user123', undefined, undefined);
    });
  });

  describe('refreshToken', () => {
    it('should return new access token and refresh token', async () => {
      const mockRefreshToken = {
        id: 'token123',
        token: 'refreshToken123',
        userId: 'user123',
        expiresAt: new Date(Date.now() + 1000000),
        user: mockUser,
      };

      mockTokenService.validateRefreshToken.mockResolvedValue(mockRefreshToken);
      mockTokenService.generateAccessToken.mockReturnValue('newAccessToken123');
      mockTokenService.rotateRefreshToken.mockResolvedValue('newRefreshToken123');

      const result = await service.refreshToken('refreshToken123');

      expect(result).toHaveProperty('access_token', 'newAccessToken123');
      expect(result).toHaveProperty('refresh_token', 'newRefreshToken123');
      expect(mockTokenService.validateRefreshToken).toHaveBeenCalledWith('refreshToken123');
      expect(mockTokenService.generateAccessToken).toHaveBeenCalled();
      expect(mockTokenService.rotateRefreshToken).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if refresh token is invalid', async () => {
      mockTokenService.validateRefreshToken.mockRejectedValue(
        new UnauthorizedException('Invalid refresh token'),
      );

      await expect(service.refreshToken('invalidToken')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});

