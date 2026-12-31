export interface FileMetadata {
  filepath: string;
  hash: string;
  filesize: number;
  modified: number;
}

export interface FindFilesOptions {
  ignoreDotFiles?: boolean;
  strict?: boolean;
}

export interface TozanOptions extends FindFilesOptions {
  database?: string | null;
  algorithm?: string | null;
  checkIntegrity?: boolean;
  originalDirectory?: string;
}
