import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AssistantService } from './assistant.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('assistant')
export class AssistantController {
  constructor(private service: AssistantService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  ask(@Body() body: { question: string }) {
    return this.service.ask(body.question);
  }
}