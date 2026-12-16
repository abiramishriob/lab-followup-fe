/**
 * The front end checks the size before uploading and shows the limit itself
 * (R-11), so an oversize file never starts a long upload. The back end still
 * checks every file (BR1.6).
 */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const FILE_LIMIT_MESSAGE = 'Files are limited to 5 MB and 5,000 rows';

/** The refusal message, or null when the file may be sent. */
export function checkFileSize(file: Pick<File, 'size'>): string | null {
  return file.size > MAX_FILE_BYTES ? FILE_LIMIT_MESSAGE : null;
}
