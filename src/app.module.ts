import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// Entidades
import { Organization } from './domain/entities/organization.entity';
import { User } from './domain/entities/user.entity';
import { Interview } from './domain/entities/interview.entity';
import { QuestionAnswer } from './domain/entities/question-answer.entity';

// Repositórios
import { OrganizationRepository } from './infrastructure/repositories/organization.repository';
import { UserRepository } from './infrastructure/repositories/user.repository';
import { InterviewRepository } from './infrastructure/repositories/interview.repository';
import { QuestionAnswerRepository } from './infrastructure/repositories/question-answer.repository';

// Serviços de Domínio
import { OrganizationService } from './domain/services/organization.service';
import { InterviewService } from './domain/services/interview.service';

// Serviços de Infraestrutura
import { AuthService } from './infrastructure/services/auth.service';
import { StorageService } from './infrastructure/services/storage.service';
import { TranscriptionService } from './infrastructure/services/transcription.service';

// Controladores
import { AuthController } from './infrastructure/controllers/auth.controller';
import { InterviewController } from './infrastructure/controllers/interview.controller';

// Processadores de Fila
import { TranscriptionProcessor } from './infrastructure/queues/transcription.processor';

// Estratégias e Guards
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';

// Providers Supabase
import { supabaseProviders } from './infrastructure/config/supabase.providers';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: parseInt(config.get<string>('DATABASE_PORT', '5432'), 10),
        username: config.get<string>('DATABASE_USERNAME', 'postgres'),
        password: config.get<string>('DATABASE_PASSWORD', 'postgres'),
        database: config.get<string>('DATABASE_NAME', 'interview_transcription'),
        entities: [Organization, User, Interview, QuestionAnswer],
        synchronize: config.get<string>('NODE_ENV') === 'development',
        logging: config.get<string>('NODE_ENV') === 'development',
        ssl: config.get<string>('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
      }),
    }),
    TypeOrmModule.forFeature([Organization, User, Interview, QuestionAnswer]),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: parseInt(config.get<string>('REDIS_PORT', '6379'), 10),
          password: config.get<string>('REDIS_PASSWORD'),
          db: parseInt(config.get<string>('REDIS_DB', '0'), 10),
        },
      }),
    }),
    BullModule.registerQueue({
      name: 'transcription',
    }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET', 'your-secret-key'),
        signOptions: { expiresIn: '24h' },
      }),
    }),
    PassportModule,
  ],
  controllers: [AuthController, InterviewController],
  providers: [
    // Repositórios
    {
      provide: 'IOrganizationRepository',
      useClass: OrganizationRepository,
    },
    {
      provide: 'IUserRepository',
      useClass: UserRepository,
    },
    {
      provide: 'IInterviewRepository',
      useClass: InterviewRepository,
    },
    {
      provide: 'IQuestionAnswerRepository',
      useClass: QuestionAnswerRepository,
    },
    // Serviços de Infraestrutura
    {
      provide: 'IStorageService',
      useClass: StorageService,
    },
    {
      provide: 'ITranscriptionService',
      useClass: TranscriptionService,
    },
    // Serviços de Domínio
    OrganizationService,
    InterviewService,
    // Serviços de Aplicação
    AuthService,
    // Processadores
    TranscriptionProcessor,
    // Estratégias
    JwtStrategy,
    // Supabase providers
    ...supabaseProviders,
  ],
  exports: [
    ...supabaseProviders,
  ],
})
export class AppModule {}
