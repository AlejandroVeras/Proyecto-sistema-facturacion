import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los pagos' })
  async findAll(@Request() req) {
    return this.paymentsService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener pago por ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.paymentsService.findOne(id, req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo pago' })
  async create(@Body() data: any, @Request() req) {
    return this.paymentsService.create(data, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar pago' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.paymentsService.update(id, data, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar pago' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.paymentsService.delete(id, req.user.id);
  }
}

