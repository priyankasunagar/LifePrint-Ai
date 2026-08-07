import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function Modal({ open, onClose, title, subtitle, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  const w = size === 'sm' ? 'max-w-md' : size === 'lg' ? 'max-w-3xl' : 'max-w-xl';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[var(--lp-ink-900)]/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className={`relative w-full ${w} glass rounded-2xl shadow-2xl animate-scale-in max-h-[90vh] flex flex-col`}>
        <div className="flex items-start justify-between p-5 border-b border-white/40">
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--lp-ink-900)]">{title}</h3>
            {subtitle && <p className="text-sm text-[var(--lp-ink-700)]/70 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="grid place-items-center w-8 h-8 rounded-lg hover:bg-white/60 text-[var(--lp-ink-700)]">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
