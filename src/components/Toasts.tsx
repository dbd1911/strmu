import { CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { useStore } from '../lib/store';

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          {t.tone === 'warn' ? <TriangleAlert size={18} /> : t.tone === 'info' ? <Info size={18} /> : <CheckCircle2 size={18} />}
          {t.text}
        </div>
      ))}
    </div>
  );
}
