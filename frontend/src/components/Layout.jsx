import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app">
      <nav className="sidebar">
        <h2>Pet Shop 🐾</h2>
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/clientes">Clientes</NavLink>
        <NavLink to="/pets">Pets</NavLink>
        <NavLink to="/agendamentos">Agendamentos</NavLink>
        <div className="spacer" />
        <span style={{ padding: '0.8rem 1.2rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>
          {user?.nome}
        </span>
        <button className="side-link" onClick={handleLogout}>Sair</button>
      </nav>
      <div className="main">
        <Outlet />
      </div>
    </div>
  );
}
