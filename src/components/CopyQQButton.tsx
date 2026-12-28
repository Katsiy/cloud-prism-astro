import { useState } from 'react';

interface Props {
  qq: string;
}

export default function CopyQQButton({ qq }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qq);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  return (
    <button
      type="button"
      className="btn-primary qq-copy-btn"
      onClick={handleCopy}
      aria-live="polite"
    >
      <span className="tabular">{copied ? `已复制 QQ：${qq}` : `复制 QQ · ${qq}`}</span>
    </button>
  );
}
