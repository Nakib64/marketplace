import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import type { StorageProvider } from '../interfaces/upload-storage.interface.js';
import type {
  UploadedFilePayload,
  UploadFolder,
  UploadResult,
} from '../interfaces/uploaded-file.interface.js';

const ALL_FOLDERS: UploadFolder[] = [
  'portfolio',
  'certificates',
  'avatars',
  'chat',
  'media',
  'kyb',
  'organizations',
  'products',
  'specs',
];

@Injectable()
export class LocalStorageProvider implements StorageProvider {
  private readonly uploadRoot = path.join(process.cwd(), 'uploads');

  constructor() {
    for (const folder of ALL_FOLDERS) {
      this.ensureFolder(folder);
    }
  }

  ensureFolder(folder: UploadFolder): string {
    const safeFolder = ALL_FOLDERS.includes(folder) ? folder : 'media';
    const folderPath = path.join(this.uploadRoot, safeFolder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
    return folderPath;
  }

  async saveBuffer(
    file: UploadedFilePayload,
    folder: UploadFolder = 'media',
  ): Promise<UploadResult> {
    const safeFolder = ALL_FOLDERS.includes(folder) ? folder : 'media';
    const targetDir = this.ensureFolder(safeFolder);
    const safeBaseName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const storedFileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeBaseName}`;
    await fs.promises.writeFile(path.join(targetDir, storedFileName), file.buffer);

    return {
      url: `/uploads/${safeFolder}/${storedFileName}`,
      filename: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      folder: safeFolder,
    };
  }

  async deleteByUrl(relativeUrl: string): Promise<boolean> {
    try {
      if (!relativeUrl.startsWith('/uploads/')) return false;
      const absolutePath = path.join(this.uploadRoot, relativeUrl.replace(/^\/uploads\//, ''));
      if (!absolutePath.startsWith(this.uploadRoot) || !fs.existsSync(absolutePath)) {
        return false;
      }
      await fs.promises.unlink(absolutePath);
      return true;
    } catch {
      return false;
    }
  }
}
