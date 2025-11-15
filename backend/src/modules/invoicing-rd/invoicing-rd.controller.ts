import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InvoicingRdService } from './invoicing-rd.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('invoices')
@Controller('invoices/rd')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InvoicingRdController {
  constructor(private invoicingRdService: InvoicingRdService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las facturas de RD' })
  async findAll(@Request() req) {
    return this.invoicingRdService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener factura de RD por ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.invoicingRdService.findOne(id, req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nueva factura de RD' })
  async create(@Body() data: any, @Request() req) {
    return this.invoicingRdService.create(data, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar factura de RD' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.invoicingRdService.update(id, data, req.user.id);
  }
}

