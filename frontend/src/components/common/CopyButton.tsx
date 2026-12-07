import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  textToCopy: string;
  className?: string;
  iconClassName?: string;
  showToast?: boolean;
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  textToCopy,
  className = 'text-slate-400 hover:text-slate-700 transition-colors p-1 rounded',
  iconClassName = 'w-3.5 h-3.5',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = textToCopy;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center relative ${className}`}
      title={copied ? 'Copied to clipboard!' : 'Copy to clipboard'}
      aria-label="Copy link"
    >
      {copied ? (
        <Check className={`${iconClassName} text-brand-600`} />
      ) : (
        <Copy className={iconClassName} />
      )}
    </button>
  );
};

export default CopyButton;
