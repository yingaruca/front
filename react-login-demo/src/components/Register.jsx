import './Register.css';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiPost } from '../api/api';
import { Search } from 'lucide-react';

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [address, setAddress] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [ok, setOk] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Introduce un correo válido";
    }

    if (!password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
    } else if (password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    if (!name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    } else if (!/^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ]+$/.test(name)) {
      newErrors.name = "El nombre solo puede contener letras y espacios";
    }

    if (!surname.trim()) {
      newErrors.surname = "Los apellidos son obligatorios";
    } else if (!/^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ]+$/.test(surname)) {
      newErrors.surname = "Los apellidos solo pueden contener letras y espacios";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await apiPost('/registro', {
        username: email,
        password,
        nombre: name,
        apellidos: surname,
        direccion: address,
        fechaNacimiento: birthdate,
        enabled: 1

      });

      setOk(true);
      setEmail("");
      setPassword("");
      setName("");
      setSurname("");
      setAddress("");
      setBirthdate("");
      setErrors({});
    } catch (err) {
      console.error("Error al registrar:", err);
      const mensaje = err.message || "Error al crear el usuario";
      alert(mensaje);
    }
  };

  return (
    <div className="contenedor-registro">
      <nav className="navbar">
        <div className="logo">
          {/* La imagen ahora es el enlace al Home */}
          <Link to="/">
            <img src="/cat-icon.png" alt="Logo" className="logo-image" />
          </Link>
        </div>

        <div className="search-container">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Buscar libros, autores..."
            className="search-input"
          />
        </div>
      </nav>

      <div className="registro-form-wrapper">
        <form onSubmit={onSubmit}>
          <h2>Registro</h2>

          <label>Correo electrónico</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {errors.email && <p className="error">{errors.email}</p>}

          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {errors.password && <p className="error">{errors.password}</p>}

          <label>Nombre</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          {errors.name && <p className="error">{errors.name}</p>}

          <label>Apellidos</label>
          <input
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            required
          />
          {errors.surname && <p className="error">{errors.surname}</p>}

          <label>Dirección</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          <label>Fecha de nacimiento</label>
          <input
            type="date"
            value={birthdate}
            onChange={(e) => setBirthdate(e.target.value)}
            required
          />

          <button>Crear cuenta</button>

          {ok && <p className="success">Usuario creado. ¡Ya puedes iniciar sesión!</p>}

          <p className="enlace-login">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </p>
        </form>
      </div>
    </div>
  );
}