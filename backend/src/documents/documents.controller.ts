import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { DocumentsService } from './documents.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

function send(res: any, doc: any, inline = false) {
  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const type = inline ? 'inline' : 'attachment';
  res.setHeader('Content-Disposition', `${type}; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`);
  if (inline && doc.isPublic) res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(Buffer.from(doc.data));
}

@Controller('documents')
export class DocumentsController {
  constructor(private service: DocumentsService) {}

  @Get('public')
  findPublic() {
    return this.service.findPublic();
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: any) {
    send(res, await this.service.getFile(id, true));
  }

  @Get(':id/view')
  async view(@Param('id') id: string, @Res() res: any) {
    send(res, await this.service.getFile(id, true), true);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id/private-download')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  async privateDownload(@Param('id') id: string, @Res() res: any) {
    send(res, await this.service.getFile(id, false));
  }

  @Get(':id/private-view')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  async privateView(@Param('id') id: string, @Res() res: any) {
    send(res, await this.service.getFile(id, false), true);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 8 * 1024 * 1024 } }))
  create(@UploadedFile() file: any, @Body() body: any, @Req() req: any) {
    return this.service.create(file, body, req.user.email);
  }

  @Patch(':id/archive')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  archive(@Param('id') id: string, @Body() body: { archived: boolean }) {
    return this.service.setArchived(id, body.archived);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'GESTIONNAIRE')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}