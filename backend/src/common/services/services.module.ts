import { Global, Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { AuditService } from './audit.service';
import { PasswordService } from './password.service';

@Global()
@Module({
  providers: [TokenService, AuditService, PasswordService],
  exports: [TokenService, AuditService, PasswordService],
})
export class ServicesModule {}

