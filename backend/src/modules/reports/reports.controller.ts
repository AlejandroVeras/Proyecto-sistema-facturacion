import { Controller, Get, Query, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('sales-summary')
  @ApiOperation({ summary: 'Obtener resumen de ventas' })
  async getSalesSummary(
    @Request() req,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.getSalesSummary(
      req.user.id,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('clients/:id')
  @ApiOperation({ summary: 'Obtener reporte de cliente' })
  async getClientReport(@Param('id') id: string, @Request() req) {
    return this.reportsService.getClientReport(req.user.id, id);
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Obtener reporte de producto' })
  async getProductReport(@Param('id') id: string, @Request() req) {
    return this.reportsService.getProductReport(req.user.id, id);
  }
}

