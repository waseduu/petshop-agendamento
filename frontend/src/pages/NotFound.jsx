import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
      <h1 style={{ fontSize: '4rem', color: '#1a237e', marginBottom: '0.5rem' }}>404</h1>
      <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '2rem' }}>Página não encontrada</p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>Voltar ao Dashboard</button>
    </div>
  );
}
