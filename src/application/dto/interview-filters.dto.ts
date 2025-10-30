import { IsOptional, IsEnum, IsInt, IsString, IsDateString, IsBoolean, Min, Max, IsNotEmpty } from 'class-validator';
import { InterviewStatus, Gender } from '../../domain/entities/interview.entity';

export class InterviewFiltersDto {
  @IsString()
  @IsNotEmpty()
  organizationId: string;

  @IsOptional()
  @IsEnum(InterviewStatus)
  status?: InterviewStatus;

  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  ageMin?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  ageMax?: number;

  @IsOptional()
  @IsString()
  intervieweeName?: string;

  @IsOptional()
  @IsBoolean()
  hasCompleteAnswers?: boolean;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}
