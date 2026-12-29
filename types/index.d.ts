/**
 * Checks that OpenSSL is available before getting a list of files and process them.
 *
 * @param {string} directory  Root directory in which images should be
 * @param {object} options    Indexing or integrity check options
 * @param {string} options.database Possible database file to be used with SQLite
 * @param {string} options.algorithm Hash algorithm to use
 * @param {boolean} options.ignoreDotFiles Ignore files and directories that begin with a dot
 * @param {boolean} [options.checkIntegrity] Check files without updating the database
 * @param {string} [options.originalDirectory] Directory as originally indexed
 *
 * @returns {boolean} Whether indexing succeeded or all checked files matched
 */
export default function tozan(directory: string, options: {
    database: string;
    algorithm: string;
    ignoreDotFiles: boolean;
    checkIntegrity?: boolean;
    originalDirectory?: string;
}): boolean;
export function openSSLVersion(command: string): string | boolean;
