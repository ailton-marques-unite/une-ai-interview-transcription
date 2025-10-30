import { Injectable, Inject } from '@nestjs/common';
import { IStorageService } from '../../application/interfaces/storage.service.interface';
import { SUPABASE_ADMIN_CLIENT } from '../config/supabase.providers';

@Injectable()
export class StorageService implements IStorageService {
  constructor(
    @Inject(SUPABASE_ADMIN_CLIENT) private readonly supabaseAdminClient: any,
  ) {}

  async uploadFile(file: Buffer, filename: string, folder: string = 'audio'): Promise<string> {
    const filePath = `${folder}/${Date.now()}-${filename}`;
    
    const { data, error } = await this.supabaseAdminClient.storage
      .from('interview-files')
      .upload(filePath, file, {
        contentType: 'audio/mpeg',
        upsert: false,
      });

    if (error) {
      throw new Error(`Erro ao fazer upload do arquivo: ${error.message}`);
    }

    return this.getFileUrl(data.path);
  }

  async deleteFile(url: string): Promise<void> {
    // Extrair o path do arquivo da URL
    const urlParts = url.split('/');
    const filePath = urlParts.slice(-2).join('/'); // Pega os últimos 2 segmentos (folder/filename)
    
    const { error } = await this.supabaseAdminClient.storage
      .from('interview-files')
      .remove([filePath]);

    if (error) {
      throw new Error(`Erro ao deletar arquivo: ${error.message}`);
    }
  }

  getFileUrl(path: string): string {
    const { data } = this.supabaseAdminClient.storage
      .from('interview-files')
      .getPublicUrl(path);

    return data.publicUrl;
  }
}
