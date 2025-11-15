import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('products')
@Controller('products')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los productos' })
  async findAll(@Request() req) {
    return this.productsService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener producto por ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.productsService.findOne(id, req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo producto' })
  async create(@Body() data: any, @Request() req) {
    return this.productsService.create(data, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar producto' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.productsService.update(id, data, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar producto' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.productsService.delete(id, req.user.id);
  }
}

