export interface TranscriptionResult {
  transcription: string;
  questionAnswers: Array<{
    question: string;
    answer: string;
    startTime: number;
    endTime: number;
    order: number;
  }>;
  duration: number;
}

export interface ITranscriptionService {
  transcribeAudio(audioBuffer: Buffer, filename: string): Promise<TranscriptionResult>;
}
