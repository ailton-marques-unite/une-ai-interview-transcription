import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request, 
  UseInterceptors,
  UploadedFile,
  BadRequestException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes } from '@nestjs/swagger';
import { InterviewService } from '../../domain/services/interview.service';
import { InterviewFiltersDto } from '../../application/dto/interview-filters.dto';
import { UploadAudioDto } from '../../application/dto/upload-audio.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';

@ApiTags('Interviews')
@Controller('interviews')
@UseGuards(JwtAuthGuard)
export class InterviewController {
  constructor(
    private readonly interviewService: InterviewService,
    @InjectQueue('transcription') private transcriptionQueue: Queue,
  ) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('audio'))
  @ApiOperation({ summary: 'Upload de arquivo de áudio para transcrição' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Arquivo enviado com sucesso' })
  @ApiResponse({ status: 400, description: 'Arquivo inválido' })
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadAudioDto,
    @Request() req,
  ) {
    if (!file) {
      throw new BadRequestException('Arquivo de áudio é obrigatório');
    }

    // Validar tipo de arquivo
    const allowedMimeTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Tipo de arquivo não suportado');
    }

    // Validar tamanho do arquivo (máximo 100MB)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      throw new BadRequestException('Arquivo muito grande. Máximo permitido: 100MB');
    }

    // Criar entrevista
    const interview = await this.interviewService.create({
      ...uploadDto,
      organizationId: req.user.organizationId,
    });

    // TODO: Upload do arquivo para o storage
    const audioUrl = `mock-audio-url-${interview.id}`;

    // Adicionar job na fila de transcrição
    await this.transcriptionQueue.add('process-audio', {
      interviewId: interview.id,
      audioUrl,
      organizationId: req.user.organizationId,
    });

    return {
      message: 'Arquivo enviado com sucesso. A transcrição será processada em breve.',
      interviewId: interview.id,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Listar entrevistas com filtros' })
  @ApiResponse({ status: 200, description: 'Lista de entrevistas obtida com sucesso' })
  async getInterviews(
    @Query() filters: InterviewFiltersDto,
    @Request() req,
  ) {
    // Garantir que o usuário só acesse entrevistas da sua organização
    const filtersWithOrg = {
      ...filters,
      organizationId: req.user.organizationId,
    } as InterviewFiltersDto & { organizationId: string };

    // Converter datas (string) em Date para atender a interface InterviewFilters
    const parsedFilters = {
      ...filtersWithOrg,
      dateFrom: filtersWithOrg.dateFrom ? new Date(filtersWithOrg.dateFrom) : undefined,
      dateTo: filtersWithOrg.dateTo ? new Date(filtersWithOrg.dateTo) : undefined,
    } as any;

    const interviews = await this.interviewService.findByFilters(parsedFilters);
    const total = await this.interviewService.countByFilters(parsedFilters);

    return {
      data: interviews,
      total,
      page: 1, // TODO: Implementar paginação
      limit: 50,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter entrevista por ID' })
  @ApiResponse({ status: 200, description: 'Entrevista obtida com sucesso' })
  @ApiResponse({ status: 404, description: 'Entrevista não encontrada' })
  async getInterview(@Param('id') id: string, @Request() req) {
    const interview = await this.interviewService.findById(id);
    
    if (!interview) {
      throw new BadRequestException('Entrevista não encontrada');
    }

    // Verificar se a entrevista pertence à organização do usuário
    if (interview.organizationId !== req.user.organizationId) {
      throw new BadRequestException('Acesso negado');
    }

    const questionAnswers = await this.interviewService.getQuestionAnswers(id);

    return {
      ...interview,
      questionAnswers,
    };
  }

  @Get(':id/question-answers')
  @ApiOperation({ summary: 'Obter perguntas e respostas de uma entrevista' })
  @ApiResponse({ status: 200, description: 'Perguntas e respostas obtidas com sucesso' })
  async getQuestionAnswers(@Param('id') id: string, @Request() req) {
    const interview = await this.interviewService.findById(id);
    
    if (!interview || interview.organizationId !== req.user.organizationId) {
      throw new BadRequestException('Entrevista não encontrada ou acesso negado');
    }

    return this.interviewService.getQuestionAnswers(id);
  }
}
