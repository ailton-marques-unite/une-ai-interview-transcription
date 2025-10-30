import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Interview (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let organizationId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Criar organização de teste
    const organizationResponse = await request(app.getHttpServer())
      .post('/api/organizations')
      .send({
        name: 'Test Organization',
        description: 'Organization for testing',
      });

    organizationId = organizationResponse.body.id;

    // Registrar usuário de teste
    const userResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        organizationId,
      });

    authToken = userResponse.body.token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/interviews (GET) - should return empty list initially', () => {
    return request(app.getHttpServer())
      .get('/api/interviews')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.data).toEqual([]);
        expect(res.body.total).toBe(0);
      });
  });

  it('/api/interviews/upload (POST) - should create interview', () => {
    const audioBuffer = Buffer.from('fake audio data');
    
    return request(app.getHttpServer())
      .post('/api/interviews/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('audio', audioBuffer, 'test.mp3')
      .field('intervieweeName', 'João Silva')
      .field('age', '30')
      .field('gender', 'male')
      .field('organizationId', organizationId)
      .expect(201)
      .expect((res) => {
        expect(res.body.message).toContain('Arquivo enviado com sucesso');
        expect(res.body.interviewId).toBeDefined();
      });
  });

  it('/api/interviews (GET) - should return created interview', () => {
    return request(app.getHttpServer())
      .get('/api/interviews')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.data.length).toBeGreaterThan(0);
        expect(res.body.data[0].intervieweeName).toBe('João Silva');
        expect(res.body.data[0].age).toBe(30);
        expect(res.body.data[0].gender).toBe('male');
      });
  });

  it('/api/interviews (GET) - should filter by gender', () => {
    return request(app.getHttpServer())
      .get('/api/interviews?gender=male')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.data.every(interview => interview.gender === 'male')).toBe(true);
      });
  });

  it('/api/interviews (GET) - should filter by age range', () => {
    return request(app.getHttpServer())
      .get('/api/interviews?ageMin=25&ageMax=35')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.data.every(interview => 
          interview.age >= 25 && interview.age <= 35
        )).toBe(true);
      });
  });
});
