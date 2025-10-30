import { IsString, IsNotEmpty, IsInt, IsEnum, IsUUID, Min, Max } from 'class-validator';
import { Gender } from '../../domain/entities/interview.entity';

export class CreateInterviewDto {
  @IsString()
  @IsNotEmpty()
  intervieweeName: string;

  @IsInt()
  @Min(0)
  @Max(120)
  age: number;

  @IsEnum(Gender)
  gender: Gender;

  @IsUUID()
  @IsNotEmpty()
  organizationId: string;
}
