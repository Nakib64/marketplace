export interface UploadedFilePayload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export type UploadFolder =
  | 'portfolio'
  | 'certificates'
  | 'avatars'
  | 'chat'
  | 'media'
  | 'kyb'
  | 'organizations'
  | 'products'
  | 'specs';

export interface UploadResult {
  url: string;
  filename: string;
  size: number;
  mimetype: string;
  folder: UploadFolder;
}

export interface ProductImageUploadResult extends UploadResult {
  thumbnailUrl: string;
  blurDataUrl: string;
}
