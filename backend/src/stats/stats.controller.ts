import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { StatsService } from './stats.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('stats')
export class StatsController {
  constructor(private service: StatsService) {}

  @Get()
  getStats() {
    return this.service.getStats();
  }

  @Get('activity')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  getActivity() {
    return this.service.getActivity();
  }
}