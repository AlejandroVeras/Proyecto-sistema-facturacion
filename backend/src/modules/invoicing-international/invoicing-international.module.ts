import { Module } from '@nestjs/common';
import { InvoicingInternationalController } from './invoicing-international.controller';
import { InvoicingInternationalService } from './invoicing-international.service';

@Module({
  controllers: [InvoicingInternationalController],
  providers: [InvoicingInternationalService],
  exports: [InvoicingInternationalService],
})
export class InvoicingInternationalModule {}

