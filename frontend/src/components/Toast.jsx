import { useState, useCallback } from 'react';

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'error') => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}

export default function ToastContainer({ toasts, removeToast }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed', top: '1rem', right: '1rem', zIndex: 1000,
      display: 'flex', flexDirection: 'column', gap: '0.5rem'
    }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          padding: '0.8rem 1.2rem', borderRadius: '8px',
          background: t.type === 'error' ? '#c62828' : t.type === 'success' ? '#2e7d32' : '#1a237e',
          color: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          cursor: 'pointer', maxWidth: '400px', animation: 'slideIn 0.3s ease'
        }} onClick={() => removeToast(t.id)}>
          {t.message}
        </div>
      ))}
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
    </div>
  );
}
