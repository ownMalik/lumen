import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Sparkles, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const toast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setItems((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);

  const dismiss = (id) => setItems((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
        {items.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto glass rounded-2xl px-4 py-3 flex items-start gap-3 shadow-2xl animate-fade-up"
          >
            {t.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-mint shrink-0 mt-0.5" />
              : t.type === 'error' ? <AlertCircle className="w-5 h-5 text-coral shrink-0 mt-0.5" />
              : <Sparkles className="w-5 h-5 text-violet shrink-0 mt-0.5" />}
            <p className="text-sm text-zinc-100 leading-relaxed flex-1">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="text-zinc-500 hover:text-white transition" aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
