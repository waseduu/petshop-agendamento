import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h2>Algo deu errado</h2>
          <p style={{ color: '#c62828', margin: '1rem 0' }}>
            {this.state.error?.message || 'Erro inesperado'}
          </p>
          <button className="btn btn-primary" onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}>
            Tentar novamente
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
