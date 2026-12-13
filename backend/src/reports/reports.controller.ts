import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ReportsService } from './reports.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get()
  findPublished() {
    return this.service.findPublished();
  }

  @Get('pending')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  findPending() {
    return this.service.findPending();
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'COMMUNITY_MANAGER', 'GESTIONNAIRE')
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id/validate')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  validate(@Param('id') id: string) {
    return this.service.setStatus(id, 'VALIDATED');
  }

  @Patch(':id/reject')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  reject(@Param('id') id: string) {
    return this.service.setStatus(id, 'REJECTED');
  }
}