import { Test, TestingModule } from '@nestjs/testing';
import { PasswordService } from './password.service';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('PasswordService', () => {
  let service: PasswordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PasswordService],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validatePassword', () => {
    it('should not throw for valid password', () => {
      const validPassword = 'Password123!';
      expect(() => service.validatePassword(validPassword)).not.toThrow();
    });

    it('should throw if password is too short', () => {
      const shortPassword = 'Pass1!';
      expect(() => service.validatePassword(shortPassword)).toThrow(
        BadRequestException,
      );
    });

    it('should throw if password has no lowercase', () => {
      const noLowercase = 'PASSWORD123!';
      expect(() => service.validatePassword(noLowercase)).toThrow(BadRequestException);
    });

    it('should throw if password has no uppercase', () => {
      const noUppercase = 'password123!';
      expect(() => service.validatePassword(noUppercase)).toThrow(BadRequestException);
    });

    it('should throw if password has no number', () => {
      const noNumber = 'Password!';
      expect(() => service.validatePassword(noNumber)).toThrow(BadRequestException);
    });

    it('should throw if password has no special character', () => {
      const noSpecial = 'Password123';
      expect(() => service.validatePassword(noSpecial)).toThrow(BadRequestException);
    });
  });

  describe('hashPassword', () => {
    it('should hash password', async () => {
      const password = 'Password123!';
      const hashedPassword = 'hashedPassword123';

      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

      const result = await service.hashPassword(password);

      expect(result).toBe(hashedPassword);
      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching passwords', async () => {
      const password = 'Password123!';
      const hash = 'hashedPassword123';

      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.comparePassword(password, hash);

      expect(result).toBe(true);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hash);
    });

    it('should return false for non-matching passwords', async () => {
      const password = 'Password123!';
      const hash = 'hashedPassword123';

      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.comparePassword(password, hash);

      expect(result).toBe(false);
    });
  });
});

