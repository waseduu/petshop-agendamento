import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { setGlobalErrorHandler } from './services/api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Pets from './pages/Pets';
import Agendamentos from './pages/Agendamentos';
import NovoAgendamento from './pages/NovoAgendamento';
import NotFound from './pages/NotFound';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Loading from './components/Loading';
import { useEffect } from 'react';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading text="Verificando autenticação..." />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  const toast = useToast();

  useEffect(() => {
    setGlobalErrorHandler((msg) => {
      if (toast) toast.addToast(msg, 'error');
    });
  }, [toast]);

  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="pets" element={<Pets />} />
          <Route path="agendamentos" element={<Agendamentos />} />
          <Route path="agendamentos/novo" element={<NovoAgendamento />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}
