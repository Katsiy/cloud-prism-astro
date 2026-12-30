import { useState } from 'react';
import { useLang } from '../i18n/useLang';

interface Props {
  label?: string;
  labelKey?: string;
  value?: string;
  /** Defensive fallback for callers that passed `text` instead of `value` */
  text?: string;
  copiedLabel?: string;
  copiedLabelKey?: string;
  className?: string;
}

const KNOWN_LABEL_KEYS: Record<string, string> = {
  复制: 'common.copy',
  一键复制全部信息: 'friends.copyAll',
};

const KNOWN_COPIED_KEYS: Record<string, string> = {
  已复制: 'common.copied',
  '已复制 ✓': 'common.copiedCheck',
  已复制友链信息: 'friends.copiedAll',
};

export default function CopyFieldButton({
  label,
  labelKey,
  value,
  text,
  copiedLabel,
  copiedLabelKey,
  className = 'copy-field-btn',
}: Props) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const copyPayload = value ?? text ?? '';

  const resolvedLabel = labelKey
    ? t(labelKey, label ?? t('common.copy', '复制'))
    : label && KNOWN_LABEL_KEYS[label]
      ? t(KNOWN_LABEL_KEYS[label], label)
      : (label ?? t('common.copy', '复制'));

  const resolvedCopiedLabel = copiedLabelKey
    ? t(copiedLabelKey, copiedLabel ?? t('common.copied', '已复制'))
    : copiedLabel && KNOWN_COPIED_KEYS[copiedLabel]
      ? t(KNOWN_COPIED_KEYS[copiedLabel], copiedLabel)
      : (copiedLabel ?? t('common.copied', '已复制'));

  const handleCopy = async () => {
    if (!copyPayload) return;
    try {
      await navigator.clipboard.writeText(copyPayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = copyPayload;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <button
      type="button"
      className={`${className}${copied ? ' is-copied' : ''}`}
      onClick={handleCopy}
      aria-live="polite"
    >
      {copied ? resolvedCopiedLabel : resolvedLabel}
    </button>
  );
}
