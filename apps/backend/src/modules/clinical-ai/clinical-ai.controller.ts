import { Controller, Get, Post, Body, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { ClinicalAiService } from './clinical-ai.service';
import { JwtAuthGuard } from '../../common/guards';

@UseGuards(JwtAuthGuard)
@Controller('clinical-ai')
export class ClinicalAiController {
  constructor(private readonly aiService: ClinicalAiService) {}

  @Get('summary/:patientId')
  async getSummary(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.aiService.generatePatientSummary(patientId);
  }

  @Post('chat')
  async chat(@Body() body: { patientId: string; message: string }) {
    return this.aiService.processChat(body.patientId, body.message);
  }

  @Post('refine-soap')
  async refineSoap(@Body() body: { rawInput: string }) {
    return this.aiService.refineSoapNote(body.rawInput);
  }
}
