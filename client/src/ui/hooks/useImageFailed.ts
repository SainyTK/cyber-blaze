import { useState } from 'preact/hooks';

export function useImageFailed(source: string): [boolean, () => void] {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const markFailed = () => {
    setFailedSource(source);
  };
  return [failedSource === source, markFailed];
}
