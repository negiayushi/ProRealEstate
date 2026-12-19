import { useState } from 'react';

// Copies the page link (or opens the phone's share sheet when available).
export default function ShareButton({ title }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* cancelled or blocked */
    }
  };

  return (
    <button type="button" className="btn" onClick={share}>
      {copied ? '✓ Link copied' : '↗ Share'}
    </button>
  );
}
