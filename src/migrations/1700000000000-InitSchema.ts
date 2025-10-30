import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1700000000000 implements MigrationInterface {
  name = 'InitSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`CREATE TYPE "public"."interviews_gender_enum" AS ENUM('male','female','other','prefer_not_to_say')`);
    await queryRunner.query(`CREATE TYPE "public"."interviews_status_enum" AS ENUM('pending','processing','completed','failed')`);

    await queryRunner.query(`
      CREATE TABLE "organizations" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "name" varchar NOT NULL UNIQUE,
        "description" varchar NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "email" varchar NOT NULL UNIQUE,
        "password" varchar NOT NULL,
        "firstName" varchar NOT NULL,
        "lastName" varchar NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        "organizationId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "fk_users_organization" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "interviews" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "intervieweeName" varchar NOT NULL,
        "age" integer NOT NULL,
        "gender" "public"."interviews_gender_enum" NOT NULL,
        "audioUrl" text NULL,
        "transcription" text NULL,
        "status" "public"."interviews_status_enum" NOT NULL DEFAULT 'pending',
        "duration" integer NULL,
        "errorMessage" text NULL,
        "organizationId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "fk_interviews_organization" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "question_answers" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "question" text NOT NULL,
        "answer" text NOT NULL,
        "order" integer NOT NULL,
        "startTime" double precision NULL,
        "endTime" double precision NULL,
        "interviewId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "fk_question_answers_interview" FOREIGN KEY ("interviewId") REFERENCES "interviews"("id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_users_org" ON "users" ("organizationId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_interviews_org" ON "interviews" ("organizationId")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_qa_interview" ON "question_answers" ("interviewId")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_qa_interview"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_interviews_org"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_users_org"`);

    await queryRunner.query(`DROP TABLE IF EXISTS "question_answers"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "interviews"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "organizations"`);

    await queryRunner.query(`DROP TYPE IF EXISTS "public"."interviews_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."interviews_gender_enum"`);
  }
}
