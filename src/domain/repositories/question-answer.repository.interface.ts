import { QuestionAnswer } from '../entities/question-answer.entity';

export interface IQuestionAnswerRepository {
  findByInterviewId(interviewId: string): Promise<QuestionAnswer[]>;
  create(questionAnswer: Partial<QuestionAnswer>): Promise<QuestionAnswer>;
  createMany(questionAnswers: Partial<QuestionAnswer>[]): Promise<QuestionAnswer[]>;
  update(id: string, questionAnswer: Partial<QuestionAnswer>): Promise<QuestionAnswer>;
  deleteByInterviewId(interviewId: string): Promise<void>;
  delete(id: string): Promise<void>;
}
