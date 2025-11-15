import { Injectable, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordService {
  private readonly SALT_ROUNDS = 10;
  private readonly MIN_PASSWORD_LENGTH = 8;

  /**
   * Valida que la contraseña cumpla con los requisitos de seguridad
   */
  validatePassword(password: string): void {
    if (!password || password.length < this.MIN_PASSWORD_LENGTH) {
      throw new BadRequestException(
        `La contraseña debe tener al menos ${this.MIN_PASSWORD_LENGTH} caracteres`,
      );
    }

    // Verificar que tenga al menos una letra minúscula
    if (!/[a-z]/.test(password)) {
      throw new BadRequestException(
        'La contraseña debe contener al menos una letra minúscula',
      );
    }

    // Verificar que tenga al menos una letra mayúscula
    if (!/[A-Z]/.test(password)) {
      throw new BadRequestException(
        'La contraseña debe contener al menos una letra mayúscula',
      );
    }

    // Verificar que tenga al menos un número
    if (!/[0-9]/.test(password)) {
      throw new BadRequestException(
        'La contraseña debe contener al menos un número',
      );
    }

    // Verificar que tenga al menos un carácter especial
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      throw new BadRequestException(
        'La contraseña debe contener al menos un carácter especial',
      );
    }
  }

  /**
   * Genera el hash de una contraseña
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Compara una contraseña en texto plano con un hash
   */
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Valida y hashea una contraseña
   */
  async validateAndHash(password: string): Promise<string> {
    this.validatePassword(password);
    return this.hashPassword(password);
  }
}

