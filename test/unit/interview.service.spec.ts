import { Test, TestingModule } from '@nestjs/testing';
import { InterviewService } from '../../src/domain/services/interview.service';
import { IInterviewRepository } from '../../src/domain/repositories/interview.repository.interface';
import { IQuestionAnswerRepository } from '../../src/domain/repositories/question-answer.repository.interface';
import { Interview, InterviewStatus, Gender } from '../../src/domain/entities/interview.entity';

describe('InterviewService', () => {
  let service: InterviewService;
  let interviewRepository: jest.Mocked<IInterviewRepository>;
  let questionAnswerRepository: jest.Mocked<IQuestionAnswerRepository>;

  beforeEach(async () => {
    const mockInterviewRepository = {
      findById: jest.fn(),
      findByOrganizationId: jest.fn(),
      findByFilters: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      countByFilters: jest.fn(),
    };

    const mockQuestionAnswerRepository = {
      findByInterviewId: jest.fn(),
      create: jest.fn(),
      createMany: jest.fn(),
      update: jest.fn(),
      deleteByInterviewId: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InterviewService,
        {
          provide: 'IInterviewRepository',
          useValue: mockInterviewRepository,
        },
        {
          provide: 'IQuestionAnswerRepository',
          useValue: mockQuestionAnswerRepository,
        },
      ],
    }).compile();

    service = module.get<InterviewService>(InterviewService);
    interviewRepository = module.get('IInterviewRepository');
    questionAnswerRepository = module.get('IQuestionAnswerRepository');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an interview with valid data', async () => {
      const interviewData = {
        intervieweeName: 'João Silva',
        age: 30,
        gender: Gender.MALE,
        organizationId: 'org-123',
      };

      const expectedInterview = {
        id: 'interview-123',
        ...interviewData,
        status: InterviewStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      interviewRepository.create.mockResolvedValue(expectedInterview as any);

      const result = await service.create(interviewData);

      expect(result).toEqual(expectedInterview);
      expect(interviewRepository.create).toHaveBeenCalledWith(interviewData);
    });

    it('should throw error when intervieweeName is missing', async () => {
      const interviewData = {
        age: 30,
        gender: Gender.MALE,
        organizationId: 'org-123',
      };

      await expect(service.create(interviewData)).rejects.toThrow(
        'Nome do entrevistado é obrigatório'
      );
    });

    it('should throw error when age is invalid', async () => {
      const interviewData = {
        intervieweeName: 'João Silva',
        age: -5,
        gender: Gender.MALE,
        organizationId: 'org-123',
      };

      await expect(service.create(interviewData)).rejects.toThrow(
        'Idade deve ser um número positivo'
      );
    });
  });

  describe('findById', () => {
    it('should return interview when found', async () => {
      const interviewId = 'interview-123';
      const expectedInterview = {
        id: interviewId,
        intervieweeName: 'João Silva',
        age: 30,
        gender: Gender.MALE,
        organizationId: 'org-123',
      };

      interviewRepository.findById.mockResolvedValue(expectedInterview as any);

      const result = await service.findById(interviewId);

      expect(result).toEqual(expectedInterview);
      expect(interviewRepository.findById).toHaveBeenCalledWith(interviewId);
    });

    it('should return null when interview not found', async () => {
      const interviewId = 'non-existent';
      interviewRepository.findById.mockResolvedValue(null);

      const result = await service.findById(interviewId);

      expect(result).toBeNull();
    });
  });

  describe('updateStatus', () => {
    it('should update interview status', async () => {
      const interviewId = 'interview-123';
      const status = InterviewStatus.PROCESSING;
      const errorMessage = 'Test error';

      const updatedInterview = {
        id: interviewId,
        status,
        errorMessage,
      };

      interviewRepository.update.mockResolvedValue(updatedInterview as any);

      const result = await service.updateStatus(interviewId, status, errorMessage);

      expect(result).toEqual(updatedInterview);
      expect(interviewRepository.update).toHaveBeenCalledWith(interviewId, {
        status,
        errorMessage,
      });
    });
  });
});
