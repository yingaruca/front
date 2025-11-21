import './Login.css';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const user = await login(username, password);
    if (!user) {
      setError('Credenciales inválidas');
      return;
    }
    const rolRaw = user?.perfil?.nombre || '';
    const rol = String(rolRaw).trim().toUpperCase();
    // Redirige en función del rol (ajusta rutas si cambias nombres)

    switch (rol) {
      case 'ROLE_ADMIN':
      case 'ROLE_ADMON':
        navigate('/administrador');
        break;
      case 'ROLE_JEFE':
        navigate('/jefe');
        break;
      case 'ROLE_TRABAJADOR':
        navigate('/trabajador');
        break;
      case 'ROLE_CLIENTE':
        navigate('/cliente');
        break;
      default:
        navigate('/'); // fallback
    }
    
  };


  return (

    <div className="login-contenedor">
        {/* Título en el centro */}
        <div className="titulo-pagina">
          <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
            <h1>Archives</h1>
          </Link>
        </div>
      <form onSubmit={onSubmit}>
        <h2>Iniciar sesión</h2>

        <label>Correo electrónico</label>
        <input
          type="email"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <p className="contra-olvidada">
          <Link to="/recuperar-contra">¿Has olvidado la contraseña?</Link>
        </p>


        {error && <p className="error">{error}</p>}

        <button type="submit">Entrar</button>
      </form>
    </div>
  );
}