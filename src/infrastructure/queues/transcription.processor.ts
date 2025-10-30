import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable, Inject } from '@nestjs/common';
import { ITranscriptionService } from '../../application/interfaces/transcription.service.interface';
import { IStorageService } from '../../application/interfaces/storage.service.interface';
import { InterviewService } from '../../domain/services/interview.service';
import { InterviewStatus } from '../../domain/entities/interview.entity';

export interface TranscriptionJobData {
  interviewId: string;
  audioUrl: string;
  organizationId: string;
}

@Processor('transcription')
@Injectable()
export class TranscriptionProcessor {
  constructor(
    @Inject('ITranscriptionService')
    private readonly transcriptionService: ITranscriptionService,
    @Inject('IStorageService')
    private readonly storageService: IStorageService,
    private readonly interviewService: InterviewService,
  ) {}

  @Process('process-audio')
  async handleTranscription(job: Job<TranscriptionJobData>) {
    const { interviewId, audioUrl, organizationId } = job.data;

    try {
      console.log(`Iniciando processamento da entrevista ${interviewId}`);

      // Atualizar status para processando
      await this.interviewService.updateStatus(interviewId, InterviewStatus.PROCESSING);

      // Baixar arquivo de áudio do storage
      // TODO: Implementar download do arquivo do Supabase Storage
      const audioBuffer = Buffer.from('mock audio data'); // Mock para desenvolvimento

      // Processar transcrição
      const result = await this.transcriptionService.transcribeAudio(
        audioBuffer,
        `interview-${interviewId}.mp3`
      );

      // Atualizar entrevista com transcrição
      await this.interviewService.update(interviewId, {
        transcription: result.transcription,
        duration: result.duration,
        status: InterviewStatus.COMPLETED,
      });

      // Adicionar perguntas e respostas
      await this.interviewService.addQuestionAnswers(interviewId, result.questionAnswers);

      console.log(`Transcrição concluída para entrevista ${interviewId}`);

    } catch (error) {
      console.error(`Erro ao processar entrevista ${interviewId}:`, error);
      
      await this.interviewService.updateStatus(
        interviewId, 
        InterviewStatus.FAILED, 
        error.message
      );
      
      throw error;
    }
  }
}
