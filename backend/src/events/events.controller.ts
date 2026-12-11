import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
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

  @Get('my-registrations')
  @UseGuards(AuthGuard('jwt'))
  mine(@Req() req: any) {
    return this.service.myRegistrations(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Post(':id/register')
  @UseGuards(AuthGuard('jwt'))
  register(@Param('id') id: string, @Req() req: any) {
    return this.service.register(id, req.user.id);
  }

  @Delete(':id/register')
  @UseGuards(AuthGuard('jwt'))
  unregister(@Param('id') id: string, @Req() req: any) {
    return this.service.unregister(id, req.user.id);
  }
}