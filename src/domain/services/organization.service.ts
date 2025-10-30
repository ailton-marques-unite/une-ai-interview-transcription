import { Injectable, Inject } from '@nestjs/common';
import { IOrganizationRepository } from '../repositories/organization.repository.interface';
import { Organization } from '../entities/organization.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @Inject('IOrganizationRepository')
    private readonly organizationRepository: IOrganizationRepository,
  ) {}

  async findById(id: string): Promise<Organization | null> {
    return this.organizationRepository.findById(id);
  }

  async findByName(name: string): Promise<Organization | null> {
    return this.organizationRepository.findByName(name);
  }

  async create(organizationData: Partial<Organization>): Promise<Organization> {
    // Validação de negócio
    if (!organizationData.name) {
      throw new Error('Nome da organização é obrigatório');
    }

    // Verificar se já existe organização com o mesmo nome
    const existingOrganization = await this.organizationRepository.findByName(organizationData.name);
    if (existingOrganization) {
      throw new Error('Já existe uma organização com este nome');
    }

    return this.organizationRepository.create(organizationData);
  }

  async update(id: string, organizationData: Partial<Organization>): Promise<Organization> {
    const organization = await this.organizationRepository.findById(id);
    if (!organization) {
      throw new Error('Organização não encontrada');
    }

    return this.organizationRepository.update(id, organizationData);
  }

  async delete(id: string): Promise<void> {
    const organization = await this.organizationRepository.findById(id);
    if (!organization) {
      throw new Error('Organização não encontrada');
    }

    return this.organizationRepository.delete(id);
  }
}
