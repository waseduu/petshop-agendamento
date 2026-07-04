export default function Loading({ text = 'Carregando...' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '3rem', color: '#666', fontSize: '1rem'
    }}>
      <svg width="20" height="20" viewBox="0 0 24 24" style={{ marginRight: '0.5rem', animation: 'spin 1s linear infinite' }}>
        <circle cx="12" cy="12" r="10" stroke="#1a237e" strokeWidth="3" fill="none" strokeDasharray="32" strokeLinecap="round" />
      </svg>
      {text}
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}
