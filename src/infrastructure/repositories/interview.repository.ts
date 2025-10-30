import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { IInterviewRepository, InterviewFilters } from '../../domain/repositories/interview.repository.interface';
import { Interview, InterviewStatus } from '../../domain/entities/interview.entity';

@Injectable()
export class InterviewRepository implements IInterviewRepository {
  constructor(
    @InjectRepository(Interview)
    private readonly repository: Repository<Interview>,
  ) {}

  async findById(id: string): Promise<Interview | null> {
    return this.repository.findOne({ 
      where: { id },
      relations: ['organization', 'questionAnswers']
    });
  }

  async findByOrganizationId(organizationId: string): Promise<Interview[]> {
    return this.repository.find({ 
      where: { organizationId },
      relations: ['organization', 'questionAnswers'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByFilters(filters: InterviewFilters): Promise<Interview[]> {
    const query = this.buildFilterQuery(filters);
    return query.getMany();
  }

  async create(interview: Partial<Interview>): Promise<Interview> {
    const newInterview = this.repository.create(interview);
    return this.repository.save(newInterview);
  }

  async update(id: string, interview: Partial<Interview>): Promise<Interview> {
    await this.repository.update(id, interview);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async countByFilters(filters: InterviewFilters): Promise<number> {
    const query = this.buildFilterQuery(filters);
    return query.getCount();
  }

  private buildFilterQuery(filters: InterviewFilters): SelectQueryBuilder<Interview> {
    const query = this.repository
      .createQueryBuilder('interview')
      .leftJoinAndSelect('interview.organization', 'organization')
      .leftJoinAndSelect('interview.questionAnswers', 'questionAnswers')
      .where('interview.organizationId = :organizationId', { organizationId: filters.organizationId });

    if (filters.status) {
      query.andWhere('interview.status = :status', { status: filters.status });
    }

    if (filters.gender) {
      query.andWhere('interview.gender = :gender', { gender: filters.gender });
    }

    if (filters.ageMin !== undefined) {
      query.andWhere('interview.age >= :ageMin', { ageMin: filters.ageMin });
    }

    if (filters.ageMax !== undefined) {
      query.andWhere('interview.age <= :ageMax', { ageMax: filters.ageMax });
    }

    if (filters.intervieweeName) {
      query.andWhere('LOWER(interview.intervieweeName) LIKE LOWER(:intervieweeName)', {
        intervieweeName: `%${filters.intervieweeName}%`
      });
    }

    if (filters.hasCompleteAnswers !== undefined) {
      if (filters.hasCompleteAnswers) {
        query.andWhere('questionAnswers.id IS NOT NULL');
      } else {
        query.andWhere('questionAnswers.id IS NULL');
      }
    }

    if (filters.dateFrom) {
      query.andWhere('interview.createdAt >= :dateFrom', { dateFrom: filters.dateFrom });
    }

    if (filters.dateTo) {
      query.andWhere('interview.createdAt <= :dateTo', { dateTo: filters.dateTo });
    }

    query.orderBy('interview.createdAt', 'DESC');

    return query;
  }
}
