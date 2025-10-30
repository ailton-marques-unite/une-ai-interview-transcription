import { Organization } from '../entities/organization.entity';

export interface IOrganizationRepository {
  findById(id: string): Promise<Organization | null>;
  findByName(name: string): Promise<Organization | null>;
  create(organization: Partial<Organization>): Promise<Organization>;
  update(id: string, organization: Partial<Organization>): Promise<Organization>;
  delete(id: string): Promise<void>;
}
