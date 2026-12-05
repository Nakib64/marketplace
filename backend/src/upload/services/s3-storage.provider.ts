import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'node:crypto';
import * as path from 'node:path';
import type { StorageProvider } from '../interfaces/upload-storage.interface.js';
import type { UploadedFilePayload, UploadFolder, UploadResult } from '../interfaces/uploaded-file.interface.js';

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data).digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

@Injectable()
export class S3StorageProvider implements StorageProvider {
  buildSignedHeaders(method: 'PUT' | 'DELETE', key: string, payload: Buffer | string, contentType?: string) {
    const bucket = process.env.S3_BUCKET || '';
    const region = process.env.S3_REGION || 'ap-southeast-1';
    const accessKey = process.env.S3_ACCESS_KEY_ID || '';
    const secretKey = process.env.S3_SECRET_ACCESS_KEY || '';
    const endpoint = (process.env.S3_ENDPOINT || `https://s3.${region}.amazonaws.com`).replace(/\/+$/, '');
    if (!bucket || !accessKey || !secretKey) {
      throw new InternalServerErrorException('S3 storage credentials are incomplete.');
    }

    const url = new URL(`${endpoint}/${bucket}/${key}`);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = sha256Hex(payload);

    const headers: Record<string, string> = {
      host: url.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      ...(contentType ? { 'content-type': contentType } : {}),
    };
    const signedKeys = Object.keys(headers).sort();
    const canonicalHeaders = signedKeys.map((k) => `${k}:${headers[k]}\n`).join('');
    const signedHeaders = signedKeys.join(';');
    const canonicalRequest = `${method}\n${url.pathname}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
    const scope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${scope}\n${sha256Hex(canonicalRequest)}`;
    const kSigning = hmacSha256(hmacSha256(hmacSha256(hmacSha256(`AWS4${secretKey}`, dateStamp), region), 's3'), 'aws4_request');
    const signature = hmacSha256(kSigning, stringToSign).toString('hex');

    return {
      requestUrl: url.toString(),
      headers: {
        ...headers,
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
      },
      publicBase: (process.env.S3_PUBLIC_BASE_URL || `${endpoint}/${bucket}`).replace(/\/+$/, ''),
    };
  }

  async saveBuffer(file: UploadedFilePayload, folder: UploadFolder = 'media'): Promise<UploadResult> {
    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;
    const signed = this.buildSignedHeaders('PUT', key, file.buffer, file.mimetype);
    const res = await fetch(signed.requestUrl, { method: 'PUT', headers: signed.headers, body: new Uint8Array(file.buffer) });
    if (!res.ok) throw new InternalServerErrorException(`S3 upload failed with HTTP ${res.status}`);

    return { url: `${signed.publicBase}/${key}`, filename: file.originalname, size: file.size, mimetype: file.mimetype, folder };
  }

  async deleteByUrl(fileUrl: string): Promise<boolean> {
    try {
      const publicBase = (process.env.S3_PUBLIC_BASE_URL || '').replace(/\/+$/, '');
      const key = publicBase && fileUrl.startsWith(publicBase) ? fileUrl.slice(publicBase.length + 1) : new URL(fileUrl).pathname.replace(/^\/+/, '');
      if (!key) return false;
      const signed = this.buildSignedHeaders('DELETE', key, '');
      const res = await fetch(signed.requestUrl, { method: 'DELETE', headers: signed.headers });
      return res.ok;
    } catch {
      return false;
    }
  }
}
