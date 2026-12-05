import { InternalServerErrorException } from '@nestjs/common';
import { afterEach, describe, expect, it } from 'vitest';
import { S3StorageProvider } from './s3-storage.provider.js';

describe('S3StorageProvider', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('throws when S3 credentials are incomplete', () => {
    delete process.env.S3_BUCKET;
    const provider = new S3StorageProvider();
    expect(() => provider.buildSignedHeaders('PUT', 'products/a.png', Buffer.from('x'), 'image/png')).toThrow(
      InternalServerErrorException,
    );
  });

  it('computes valid AWS SigV4 Authorization headers for configured S3/R2 buckets', () => {
    process.env.S3_BUCKET = 'meridian-media';
    process.env.S3_REGION = 'ap-southeast-1';
    process.env.S3_ACCESS_KEY_ID = 'AKIAEXAMPLE123';
    process.env.S3_SECRET_ACCESS_KEY = 'secret-example-key';
    process.env.S3_PUBLIC_BASE_URL = 'https://cdn.meridian.example.com';

    const provider = new S3StorageProvider();
    const signed = provider.buildSignedHeaders('PUT', 'products/box.jpg', Buffer.from('hello'), 'image/jpeg');

    expect(signed.requestUrl).toBe('https://s3.ap-southeast-1.amazonaws.com/meridian-media/products/box.jpg');
    expect(signed.headers.Authorization).toMatch(/^AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE123\/\d{8}\/ap-southeast-1\/s3\/aws4_request/);
    expect(signed.publicBase).toBe('https://cdn.meridian.example.com');
  });
});
