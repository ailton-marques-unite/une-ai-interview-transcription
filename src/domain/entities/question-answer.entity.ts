import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Interview } from './interview.entity';

@Entity('question_answers')
export class QuestionAnswer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  question: string;

  @Column({ type: 'text' })
  answer: string;

  @Column({ type: 'int' })
  order: number;

  @Column({ type: 'float', nullable: true })
  startTime: number; // tempo em segundos do áudio

  @Column({ type: 'float', nullable: true })
  endTime: number; // tempo em segundos do áudio

  @Column({ type: 'uuid' })
  interviewId: string;

  @ManyToOne(() => Interview, interview => interview.questionAnswers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'interviewId' })
  interview: Interview;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
