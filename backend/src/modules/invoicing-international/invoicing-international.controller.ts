import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InvoicingInternationalService } from './invoicing-international.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('invoices')
@Controller('invoices/international')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InvoicingInternationalController {
  constructor(private invoicingInternationalService: InvoicingInternationalService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las facturas internacionales' })
  async findAll(@Request() req) {
    return this.invoicingInternationalService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener factura internacional por ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.invoicingInternationalService.findOne(id, req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nueva factura internacional' })
  async create(@Body() data: any, @Request() req) {
    return this.invoicingInternationalService.create(data, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar factura internacional' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.invoicingInternationalService.update(id, data, req.user.id);
  }
}

