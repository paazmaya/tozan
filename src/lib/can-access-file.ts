import { statSync } from 'node:fs';

const canAccessFile = (item: string): boolean => {
  try {
    statSync(item);
    return true;
  }
  catch {
    console.error(`File "${item}" could not be accessed`);
    return false;
  }
};

export default canAccessFile;
