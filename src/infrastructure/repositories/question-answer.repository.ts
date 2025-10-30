import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IQuestionAnswerRepository } from '../../domain/repositories/question-answer.repository.interface';
import { QuestionAnswer } from '../../domain/entities/question-answer.entity';

@Injectable()
export class QuestionAnswerRepository implements IQuestionAnswerRepository {
  constructor(
    @InjectRepository(QuestionAnswer)
    private readonly repository: Repository<QuestionAnswer>,
  ) {}

  async findByInterviewId(interviewId: string): Promise<QuestionAnswer[]> {
    return this.repository.find({ 
      where: { interviewId },
      order: { order: 'ASC' }
    });
  }

  async create(questionAnswer: Partial<QuestionAnswer>): Promise<QuestionAnswer> {
    const newQuestionAnswer = this.repository.create(questionAnswer);
    return this.repository.save(newQuestionAnswer);
  }

  async createMany(questionAnswers: Partial<QuestionAnswer>[]): Promise<QuestionAnswer[]> {
    const newQuestionAnswers = this.repository.create(questionAnswers);
    return this.repository.save(newQuestionAnswers);
  }

  async update(id: string, questionAnswer: Partial<QuestionAnswer>): Promise<QuestionAnswer> {
    await this.repository.update(id, questionAnswer);
    return this.repository.findOne({ where: { id } });
  }

  async deleteByInterviewId(interviewId: string): Promise<void> {
    await this.repository.delete({ interviewId });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
