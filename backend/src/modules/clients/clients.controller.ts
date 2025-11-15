import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('clients')
@Controller('clients')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ClientsController {
  constructor(private clientsService: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los clientes' })
  async findAll(@Request() req) {
    return this.clientsService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cliente por ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.clientsService.findOne(id, req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo cliente' })
  async create(@Body() data: any, @Request() req) {
    return this.clientsService.create(data, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar cliente' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.clientsService.update(id, data, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar cliente' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.clientsService.delete(id, req.user.id);
  }
}

