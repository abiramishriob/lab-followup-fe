import { FILE_LIMIT_MESSAGE, MAX_FILE_BYTES, checkFileSize } from './fileCheck';

describe('checkFileSize', () => {
  it('allows a file under 5 MB', () => {
    expect(checkFileSize({ size: 1024 })).toBeNull();
  });

  it('allows a file of exactly 5 MB', () => {
    expect(checkFileSize({ size: MAX_FILE_BYTES })).toBeNull();
  });

  it('refuses a file over 5 MB with the rule sentence', () => {
    expect(checkFileSize({ size: MAX_FILE_BYTES + 1 })).toBe(FILE_LIMIT_MESSAGE);
    expect(FILE_LIMIT_MESSAGE).toBe('Files are limited to 5 MB and 5,000 rows');
  });
});
