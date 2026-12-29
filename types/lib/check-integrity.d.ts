export default checkIntegrity;
/**
 * Check files still present on disk against an existing index.
 *
 * @param {string} directory Directory being checked
 * @param {object} options Check options
 * @param {string} options.database Existing database file
 * @param {string} options.algorithm Hash algorithm used when indexing
 * @param {boolean} [options.ignoreDotFiles] Ignore files and directories that begin with a dot
 * @param {string} [options.originalDirectory] Directory as originally indexed
 * @returns {boolean} Whether all files were found in the index and matched
 */
declare function checkIntegrity(directory: string, options: {
    database: string;
    algorithm: string;
    ignoreDotFiles?: boolean;
    originalDirectory?: string;
}): boolean;
