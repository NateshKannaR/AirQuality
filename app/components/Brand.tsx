import { Wind } from 'lucide-react';

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Wind size={20} aria-hidden="true" />
      </span>
      AIRWISE <b>AI</b>
    </span>
  );
}
