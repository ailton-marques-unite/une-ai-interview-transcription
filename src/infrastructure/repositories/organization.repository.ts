import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IOrganizationRepository } from '../../domain/repositories/organization.repository.interface';
import { Organization } from '../../domain/entities/organization.entity';

@Injectable()
export class OrganizationRepository implements IOrganizationRepository {
  constructor(
    @InjectRepository(Organization)
    private readonly repository: Repository<Organization>,
  ) {}

  async findById(id: string): Promise<Organization | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Organization | null> {
    return this.repository.findOne({ where: { name } });
  }

  async create(organization: Partial<Organization>): Promise<Organization> {
    const newOrganization = this.repository.create(organization);
    return this.repository.save(newOrganization);
  }

  async update(id: string, organization: Partial<Organization>): Promise<Organization> {
    await this.repository.update(id, organization);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
