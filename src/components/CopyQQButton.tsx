import { useState } from 'react';
import { useLang } from '../i18n/useLang';

interface Props {
  qq: string;
}

export default function CopyQQButton({ qq }: Props) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qq);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = qq;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const idleText = t('common.copyQQ', '复制 QQ · {qq}').replace('{qq}', qq);
  const copiedText = t('common.copiedQQ', '已复制 QQ：{qq}').replace('{qq}', qq);

  return (
    <button
      type="button"
      className={`btn-primary qq-copy-btn${copied ? ' is-copied' : ''}`}
      onClick={handleCopy}
      aria-live="polite"
    >
      <span className="tabular">{copied ? copiedText : idleText}</span>
    </button>
  );
}
