import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const nome = localStorage.getItem('userName');
    const email = localStorage.getItem('userEmail');
    if (token && nome) {
      setUser({ nome, email });
    }
    setLoading(false);
  }, []);

  async function login(email, senha) {
    const data = await auth.login(email, senha);
    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.usuario.nome);
    localStorage.setItem('userEmail', data.usuario.email);
    setUser(data.usuario);
    return data;
  }

  async function register(nome, email, senha) {
    const data = await auth.register(nome, email, senha);
    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.usuario.nome);
    localStorage.setItem('userEmail', data.usuario.email);
    setUser(data.usuario);
    return data;
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
