export interface IStorageService {
  uploadFile(file: Buffer, filename: string, folder?: string): Promise<string>;
  deleteFile(url: string): Promise<void>;
  getFileUrl(path: string): string;
}
