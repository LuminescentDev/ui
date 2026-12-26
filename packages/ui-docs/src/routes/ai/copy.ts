import { generateLlmsTxt } from '../../components/docs/docsData';

export async function copyDocumentation(): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(generateLlmsTxt());
    return true;
  } catch {
    // Users can still open /llms.txt when clipboard access is blocked.
    return false;
  }
}
