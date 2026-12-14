import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EventsService } from './events.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('events')
export class EventsController {
  constructor(private service: EventsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post(':id/signup')
  signup(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',').pop()?.trim();
    return this.service.signup(id, body, forwarded || req.ip || 'inconnu');
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id/registration')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  setRegistration(@Param('id') id: string, @Body() body: { open: boolean }) {
    return this.service.setRegistration(id, body.open);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}