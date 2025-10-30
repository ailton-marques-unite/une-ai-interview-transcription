import { Injectable, Inject } from '@nestjs/common';
import { IInterviewRepository, InterviewFilters } from '../repositories/interview.repository.interface';
import { IQuestionAnswerRepository } from '../repositories/question-answer.repository.interface';
import { Interview, InterviewStatus } from '../entities/interview.entity';
import { QuestionAnswer } from '../entities/question-answer.entity';

@Injectable()
export class InterviewService {
  constructor(
    @Inject('IInterviewRepository')
    private readonly interviewRepository: IInterviewRepository,
    @Inject('IQuestionAnswerRepository')
    private readonly questionAnswerRepository: IQuestionAnswerRepository,
  ) {}

  async findById(id: string): Promise<Interview | null> {
    return this.interviewRepository.findById(id);
  }

  async findByOrganizationId(organizationId: string): Promise<Interview[]> {
    return this.interviewRepository.findByOrganizationId(organizationId);
  }

  async findByFilters(filters: InterviewFilters): Promise<Interview[]> {
    return this.interviewRepository.findByFilters(filters);
  }

  async create(interviewData: Partial<Interview>): Promise<Interview> {
    // Validação de negócio
    if (!interviewData.intervieweeName) {
      throw new Error('Nome do entrevistado é obrigatório');
    }

    if (!interviewData.age || interviewData.age < 0) {
      throw new Error('Idade deve ser um número positivo');
    }

    if (!interviewData.gender) {
      throw new Error('Gênero é obrigatório');
    }

    if (!interviewData.organizationId) {
      throw new Error('ID da organização é obrigatório');
    }

    return this.interviewRepository.create(interviewData);
  }

  async update(id: string, interviewData: Partial<Interview>): Promise<Interview> {
    const interview = await this.interviewRepository.findById(id);
    if (!interview) {
      throw new Error('Entrevista não encontrada');
    }

    return this.interviewRepository.update(id, interviewData);
  }

  async updateStatus(id: string, status: InterviewStatus, errorMessage?: string): Promise<Interview> {
    return this.interviewRepository.update(id, { status, errorMessage });
  }

  async addQuestionAnswers(interviewId: string, questionAnswers: Partial<QuestionAnswer>[]): Promise<QuestionAnswer[]> {
    // Validar se a entrevista existe
    const interview = await this.interviewRepository.findById(interviewId);
    if (!interview) {
      throw new Error('Entrevista não encontrada');
    }

    // Remover question answers existentes
    await this.questionAnswerRepository.deleteByInterviewId(interviewId);

    // Criar novos question answers
    const questionAnswersWithInterviewId = questionAnswers.map(qa => ({
      ...qa,
      interviewId,
    }));

    return this.questionAnswerRepository.createMany(questionAnswersWithInterviewId);
  }

  async getQuestionAnswers(interviewId: string): Promise<QuestionAnswer[]> {
    return this.questionAnswerRepository.findByInterviewId(interviewId);
  }

  async delete(id: string): Promise<void> {
    const interview = await this.interviewRepository.findById(id);
    if (!interview) {
      throw new Error('Entrevista não encontrada');
    }

    // Deletar question answers associadas
    await this.questionAnswerRepository.deleteByInterviewId(id);

    return this.interviewRepository.delete(id);
  }

  async countByFilters(filters: InterviewFilters): Promise<number> {
    return this.interviewRepository.countByFilters(filters);
  }
}
