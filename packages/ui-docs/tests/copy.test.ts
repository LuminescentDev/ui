import { afterEach, expect, it, vi } from 'vite-plus/test';
import { generateLlmsTxt } from '../src/components/docs/docsData';
import { copyDocumentation } from '../src/routes/ai/copy';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('waits for the complete Markdown to reach the clipboard', async () => {
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const writeText = vi.fn(() => pending);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const done = vi.fn();
  const result = copyDocumentation().then(done);
  expect(writeText).toHaveBeenCalledWith(generateLlmsTxt());
  await Promise.resolve();
  expect(done).not.toHaveBeenCalled();
  finish();
  await result;
  expect(done).toHaveBeenCalledWith(true);
});

it('reports a missing or rejected clipboard without throwing', async () => {
  vi.stubGlobal('navigator', {});
  await expect(copyDocumentation()).resolves.toBe(false);
  const writeText = vi
    .fn()
    .mockRejectedValueOnce(new Error('Access denied'))
    .mockResolvedValueOnce(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  await expect(copyDocumentation()).resolves.toBe(false);
  await expect(copyDocumentation()).resolves.toBe(true);
});
