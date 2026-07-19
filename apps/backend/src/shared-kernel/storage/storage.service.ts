import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class StorageService {
  private readonly useLocal: boolean;
  private readonly localDir: string;

  constructor(private readonly configService: ConfigService) {
    const key = this.configService.get('AWS_ACCESS_KEY_ID');
    const secret = this.configService.get('AWS_SECRET_ACCESS_KEY');
    this.useLocal = !key || !secret;
    this.localDir = path.join(process.cwd(), 'storage');
    if (this.useLocal && !fs.existsSync(this.localDir)) {
      fs.mkdirSync(this.localDir, { recursive: true });
    }
  }

  async upload(key: string, fileBuffer: Buffer, _mimeType: string): Promise<string> {
    if (this.useLocal) {
      const filePath = path.join(this.localDir, key);
      const dirPath = path.dirname(filePath);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }
      await fs.promises.writeFile(filePath, fileBuffer);
      return `file://${filePath}`;
    }
    const bucket = this.configService.get('AWS_S3_BUCKET');
    const region = this.configService.get('AWS_S3_REGION');
    return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    if (this.useLocal) {
      const filePath = path.join(this.localDir, key);
      return fs.promises.readFile(filePath);
    }
    return Buffer.from('mock-s3-data');
  }

  async delete(key: string): Promise<void> {
    if (this.useLocal) {
      const filePath = path.join(this.localDir, key);
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
      }
      return;
    }
  }
}
