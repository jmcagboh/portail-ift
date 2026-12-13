import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ParticipantsService } from './participants.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('participants')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ParticipantsController {
  constructor(private service: ParticipantsService) {}

  @Get()
  @Roles('ADMIN', 'GESTIONNAIRE')
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @Roles('ADMIN', 'GESTIONNAIRE')
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTIONNAIRE')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Get('event/:eventId')
  @Roles('ADMIN', 'GESTIONNAIRE')
  findByEvent(@Param('eventId') eventId: string) {
    return this.service.findByEvent(eventId);
  }

  @Post('event/:eventId/:participantId')
  @Roles('ADMIN', 'GESTIONNAIRE')
  enroll(@Param('eventId') eventId: string, @Param('participantId') participantId: string) {
    return this.service.enroll(eventId, participantId);
  }

  @Patch('event/:eventId/:participantId/attendance')
  @Roles('ADMIN', 'GESTIONNAIRE')
  attendance(
    @Param('eventId') eventId: string,
    @Param('participantId') participantId: string,
    @Body() body: { attended: boolean },
  ) {
    return this.service.setAttendance(eventId, participantId, body.attended);
  }

  @Delete('event/:eventId/:participantId')
  @Roles('ADMIN', 'GESTIONNAIRE')
  unenroll(@Param('eventId') eventId: string, @Param('participantId') participantId: string) {
    return this.service.unenroll(eventId, participantId);
  }
}