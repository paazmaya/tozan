const DEFAULT_ALG = 'sha1';
const DEFAULT_DATABASE = ':memory:';
const ITERATION_SIZE = 100;

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS files (
    filepath TEXT PRIMARY KEY ON CONFLICT REPLACE,
    hash TEXT,
    filesize INTEGER,
    modified INTEGER
  ) WITHOUT ROWID
`;

const ALTER_TABLE = 'ALTER TABLE files RENAME COLUMN sha256 TO hash';
const INSERT_DATA = 'INSERT INTO files (filepath, hash, filesize, modified) VALUES (?, ?, ?, ?)';
const BEGIN_DOT = /^\./u;

const constants = {
  ALTER_TABLE,
  BEGIN_DOT,
  CREATE_TABLE,
  DEFAULT_ALG,
  DEFAULT_DATABASE,
  INSERT_DATA,
  ITERATION_SIZE
} as const;

export default constants;
