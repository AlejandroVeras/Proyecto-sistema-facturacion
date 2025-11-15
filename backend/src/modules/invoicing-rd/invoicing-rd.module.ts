import { Module } from '@nestjs/common';
import { InvoicingRdController } from './invoicing-rd.controller';
import { InvoicingRdService } from './invoicing-rd.service';

@Module({
  controllers: [InvoicingRdController],
  providers: [InvoicingRdService],
  exports: [InvoicingRdService],
})
export class InvoicingRdModule {}

