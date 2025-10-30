import { Interview, InterviewStatus, Gender } from '../entities/interview.entity';

export interface InterviewFilters {
  organizationId: string;
  status?: InterviewStatus;
  gender?: Gender;
  ageMin?: number;
  ageMax?: number;
  intervieweeName?: string;
  hasCompleteAnswers?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface IInterviewRepository {
  findById(id: string): Promise<Interview | null>;
  findByOrganizationId(organizationId: string): Promise<Interview[]>;
  findByFilters(filters: InterviewFilters): Promise<Interview[]>;
  create(interview: Partial<Interview>): Promise<Interview>;
  update(id: string, interview: Partial<Interview>): Promise<Interview>;
  delete(id: string): Promise<void>;
  countByFilters(filters: InterviewFilters): Promise<number>;
}
