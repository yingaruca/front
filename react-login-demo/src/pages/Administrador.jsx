import { useEffect, useState } from "react";
import { useAuth } from '../context/AuthContext';
import "./Administrador.css";
import { apiGet, apiPost, apiPut, apiDelete } from "../api/api";

export default function Administrador() {
  //Array de Admin que vuelve null
  const [admins, setAdmins] = useState([]);
  //Array de cliente que vuelve null
  const [clientes, setClientes] = useState([]);
  //Array de trabajador que vuelve null
  const [trabajadores, setTrabajadores] = useState([]);
  //Array de jefe que vuelve null
  const [jefes, setJefes] = useState([]);

  //深色模式是否激活？
  const [darkMode, setDarkMode] = useState(false);
  // silabar: 哪个菜单选项被选中？
  const [activeMenuItem, setActiveMenuItem] = useState(0);

  // Estados para los modales
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [currentTitulo, setCurrentTitulo] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [userToDelete, setUserToDelete] = useState(null);

  const { user, logout } = useAuth();
  const [formData, setFormData] = useState({
    nombre: "",
    apellidos: "",
    username: "",
    password: "",
    direccion: "",
    fechaNacimiento: "",
    enabled: 1,
    fechaRegistro: new Date().toISOString().split('T')[0],
    idPerfil: 1
  });

  // Cargar datos de la API
  useEffect(() => {
    cargarDatos();
  }, []);


  async function cargarDatos() {
    try {
      const resAdmins = await apiGet('/rol/1');
      const resClientes = await apiGet('/rol/2');
      const resTrabajadores = await apiGet('/rol/3');
      const resJefes = await apiGet('/rol/4');

      setAdmins(resAdmins);
      setClientes(resClientes);
      setTrabajadores(resTrabajadores);
      setJefes(resJefes);
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  }

  // Aplicar clase dark mode al body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const handleMenuItemClick = (index) => {
    setActiveMenuItem(index);
  };

  // Función para abrir el modal de añadir
  const handleAdd = (titulo) => {
    //准备表单以添加新用户
    setCurrentTitulo(titulo);
    setIsEditMode(false);
    setEditingUser(null);
    // Determinar el idPerfil según el tipo de usuario
    let idPerfil;
    if (titulo === "Jefes") {
      idPerfil = 4;
    } else if (titulo === "Trabajadores") {
      idPerfil = 3;
    } 
    setFormData({
      nombre: "",
      apellidos: "",
      username: "",
      password: "",
      direccion: "",
      fechaNacimiento: "",
      enabled: 1,
      fechaRegistro: new Date().toISOString().split('T')[0],
      idPerfil: idPerfil
    });
    setShowModal(true);
  };

  // Función para abrir el modal de modificar
  const handleEdit = (usuario, titulo) => {
    setCurrentTitulo(titulo);
    setIsEditMode(true);
    setEditingUser(usuario);
    // Determinar el idPerfil según el tipo de usuario
    let idPerfil;
    if (titulo === "Jefes") {
      idPerfil = 4;
    } else if (titulo === "Trabajadores") {
      idPerfil = 3;
    }
    setFormData({
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      username: usuario.username,
      password: "",
      direccion: usuario.direccion,
      fechaNacimiento: usuario.fechaNacimiento,
      enabled: usuario.enabled,
      fechaRegistro: usuario.fechaRegistro,
      idPerfil: idPerfil
    });
    setShowModal(true);
  };

  // Función para cerrar el modal
  const handleCloseModal = () => {
    setShowModal(false);
    setShowDeleteModal(false);
  };



  // Función para manejar cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 2) : value
    }));
  };

  // Función para enviar el formulario (Añadir o Modificar) y guardar en back
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const dataToSend = { ...formData };
      if (dataToSend.enabled === 2) dataToSend.enabled = 0;
      // Si no se ingresó contraseña en modo edición, no la enviamos
      if (typeof dataToSend.enabled === 'string') {
        const n = Number(dataToSend.enabled);
        if (!Number.isNaN(n)) {
          dataToSend.enabled = (n === 2) ? 0 : n;
        }
      }
      if (dataToSend.password && typeof dataToSend.password === 'string' && dataToSend.password.includes("{noop}")) {
        dataToSend.password = dataToSend.password.replace(/\{noop\}/g, "");
      }
      if (isEditMode && !dataToSend.password) {
        delete dataToSend.password;
      }
      if (isEditMode) {
      // NO enviar username porque es la clave primaria
        delete dataToSend.username;       
        // Modificar usuario existente
        await apiPut(`/usuario/${editingUser.username}`, dataToSend);
      } else {
        const bodyParaCrear = {
        username: dataToSend.username,
        password: dataToSend.password,
        nombre: dataToSend.nombre,
        apellidos: dataToSend.apellidos,
        direccion: dataToSend.direccion,
        fechaNacimiento: dataToSend.fechaNacimiento,
        enabled: dataToSend.enabled,
        perfil: {
          idPerfil: dataToSend.idPerfil  // 👈 IMPORTANTE: debe ir dentro de "perfil"
        }
      };
        // Añadir nuevo usuario
        await apiPost('/admin/crear', bodyParaCrear);
        };
  
        setSuccessMessage(isEditMode ? "Usuario modificado con éxito" : "Usuario creado con éxito");
        setShowSuccessModal(true);
        handleCloseModal();
        
        // Recargar datos después de 1.5 segundos
        setTimeout(() => {
          cargarDatos();
          setShowSuccessModal(false);
        }, 1500);
      } catch (error) {
      console.error("Error:", error);
      alert('Error al conectar con el servidor');
    }
  
  };

  // Función para abrir el modal de confirmación de eliminación
  const handleDeleteClick = (usuario) => {
    setUserToDelete(usuario);
    setShowDeleteModal(true);
  };

  // Función para confirmar la eliminación
  const handleConfirmDelete = async () => {
    try {
      await apiDelete(`/usuario/${userToDelete.username}`);

      setSuccessMessage("Usuario eliminado con éxito");
        setShowSuccessModal(true);
        handleCloseModal();
        
        // Recargar datos después de 1.5 segundos
        setTimeout(() => {
          cargarDatos();
          setShowSuccessModal(false);
        }, 1500);
    } catch (error) {
      console.error("Error:", error);
      alert('Error al conectar con el servidor');
    }
  };

  const menuItems = [
    { text: 'Administrador', href: '#', icon: 'bxs-dashboard' },
    { text: 'Jefe', href: '#', icon: 'bxs-group' },
    { text: 'Trabajador', href: '#', icon: 'bxs-briefcase' },
    { text: 'Cliente', href: '#', icon: 'bxs-user' }
  ];

  return (
    <div>
      {/* SIDEBAR */}
      <section id="sidebar">
        <a href="#" className="brand">
          <i className='bx bxs-smile'></i>
          <span className="text">AdminHub</span>
        </a>
        
        <ul className="side-menu top">
          {menuItems.map((item, index) => (
            <li 
              key={index} 
              className={activeMenuItem === index ? 'active' : ''}
              onClick={() => handleMenuItemClick(index)}
            >
              <a href={item.href}>
                <i className={`bx ${item.icon}`}></i>
                <span className="text">{item.text}</span>
              </a>
            </li>
          ))}
        </ul>
        
        <ul className="side-menu bottom">
          <li>
            <a href="#" className="logout">
              <i className='bx bx-power-off'></i>
              <span className="text" onClick={logout}>Logout</span>
            </a>
          </li>
        </ul>
      </section>

      {/* CONTENT */}
      <section id="content">
        {/* NAVBAR */}
        <nav>
          <div className="switch-mode" onClick={toggleDarkMode}>
            <div className="ball"></div>
            <img 
              src={darkMode ? '/sun.png' : '/moon.png'} 
              alt={darkMode ? "Sol" : "Luna"} 
              className="mode-icon"
              style={darkMode ? { transform: 'translate(-20px, 0px)' } : {}}
            />
          </div>
        </nav>

        {/* MAIN */}
        <main>
          <div className="head-title">
            <div className="left">
              <h1>Dashboard</h1>
            </div>
          </div>

          {/* Tabla admin - Mis Datos */}
          <div className="table-data">
            <div className="order order-full-width">
              <div className="head">
                <h3>Mis Datos</h3>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Apellidos</th>
                    <th>Username</th>
                    <th>Dirección</th>
                    <th>Fecha Nacimiento</th>
                    <th>Fecha Registro</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.length > 0 ? (
                    admins.map((admin, i) => (
                      <tr key={i}>
                        <td>{admin.nombre}</td>
                        <td>{admin.apellidos}</td>
                        <td>{admin.username}</td>
                        <td>{admin.direccion}</td>
                        <td>{admin.fechaNacimiento}</td>
                        <td>{admin.fechaRegistro}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center" }}>
                        No hay datos disponibles
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="box-info">
            <li>
              <i className='bx bxs-calendar-check'></i>
              <span className="text">
                <h3>1020</h3>
                <p>New Order</p>
              </span>
            </li>
            <li>
              <i className='bx bxs-group'></i>
              <span className="text">
                <h3>{clientes.length}</h3>
                <p>Clientes</p>
              </span>
            </li>
            <li>
              <i className='bx bxs-dollar-circle'></i>
              <span className="text">
                <h3>$2543.00</h3>
                <p>Total Sales</p>
              </span>
            </li>
          </ul>

          <div className="table-data">
            <TablaUsuarios 
              titulo="Jefes" 
              datos={jefes} 
              onAdd={() => handleAdd("Jefes")}
              onEdit={(usuario) => handleEdit(usuario, "Jefes")}
              onDelete={handleDeleteClick}
            />
            <TablaUsuarios 
              titulo="Trabajadores" 
              datos={trabajadores} 
              onAdd={() => handleAdd("Trabajadores")}
              onEdit={(usuario) => handleEdit(usuario, "Trabajadores")}
              onDelete={handleDeleteClick}
            />
            <TablaClientes titulo="Clientes" datos={clientes} />
          </div>
        </main>
      </section>

      {/* MODAL DE AÑADIR/MODIFICAR */}
      <div className={`modal-overlay ${showModal ? 'active' : ''}`} onClick={handleCloseModal}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <form onSubmit={handleSubmit} className="modal-form">
            <h2>{isEditMode ? `Modificar ${currentTitulo}` : `Añadir ${currentTitulo}`}</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="nombre">Nombre</label>
                <input 
                  type="text" 
                  id="nombre" 
                  name="nombre" 
                  value={formData.nombre} 
                  onChange={handleInputChange} 
                  placeholder="Ingresa el nombre" 
                  required 
                />
              </div>
              <div className="form-group">
                <label htmlFor="apellidos">Apellidos</label>
                <input 
                  type="text" 
                  id="apellidos" 
                  name="apellidos" 
                  value={formData.apellidos} 
                  onChange={handleInputChange} 
                  placeholder="Ingresa los apellidos" 
                  required 
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input 
                  type="text" 
                  id="username" 
                  name="username" 
                  value={formData.username} 
                  onChange={handleInputChange} 
                  placeholder="Ingresa el username" 
                  required 
                  disabled={isEditMode}
                />
                  {isEditMode && (
                    <small style={{ 
                      display: 'block',
                      color: '#888', 
                      fontSize: '12px',
                      fontStyle: 'italic'
                    }}>
                      * El username no se puede modificar (clave primaria)
                    </small>
                  )}
              </div>
              <div className="form-group">
                <label htmlFor="password">
                  Password
                </label>
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  value={formData.password} 
                  onChange={handleInputChange} 
                  placeholder={isEditMode ? "" : "Ingresa la contraseña"} 
                  required={!isEditMode}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="direccion">Dirección</label>
                <input 
                  type="text" 
                  id="direccion" 
                  name="direccion" 
                  value={formData.direccion} 
                  onChange={handleInputChange} 
                  placeholder="Ingresa la dirección" 
                  required 
                />
              </div>
              <div className="form-group">
                <label htmlFor="fechaNacimiento">Fecha Nacimiento</label>
                <input 
                  type="date" 
                  id="fechaNacimiento" 
                  name="fechaNacimiento" 
                  value={formData.fechaNacimiento} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
            </div>

            {isEditMode && (
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="fechaRegistro">Fecha Registro</label>
                  <input 
                    type="date" 
                    id="fechaRegistro" 
                    name="fechaRegistro" 
                    value={formData.fechaRegistro} 
                    onChange={handleInputChange} 
                    required 
                    readOnly 
                  />
                </div>
                <div className="form-group"></div>
              </div>
            )}

            <label htmlFor="enabled" className="checkbox-label">
              <input 
                type="checkbox" 
                id="enabled" 
                name="enabled" 
                checked={formData.enabled === 1} 
                onChange={handleInputChange} 
              />
              <div>Habilitar usuario</div>
            </label>
            
            <div className="modal-buttons">
              <button type="button" className="button cancel" onClick={handleCloseModal}>
                Cancelar
              </button>
              <button type="submit" className="button submit">
                {isEditMode ? "Guardar Cambios" : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
      <div className={`modal-overlay ${showDeleteModal ? 'active' : ''}`} onClick={handleCloseModal}>
        <div className="modal-content modal-delete" onClick={(e) => e.stopPropagation()}>
          <div className="delete-modal-content">
            <div className="delete-icon">
              <img src="/cruz.png" alt="Eliminar" />
            </div>
            <h2>¿Eliminar usuario?</h2>
            <p>
              ¿Estás seguro de que deseas eliminar a <strong>{userToDelete?.nombre} {userToDelete?.apellidos}</strong>?
              <br />
              Esta acción no se puede deshacer.
            </p>
            <div className="modal-buttons">
              <button type="button" className="button cancel" onClick={handleCloseModal}>
                Cancelar
              </button>
              <button type="button" className="button delete" onClick={handleConfirmDelete}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DE ÉXITO */}
      <div className={`modal-overlay ${showSuccessModal ? 'active' : ''}`}>
        <div className="modal-content modal-success">
          <div className="success-modal-content">
            <div className="success-icon">
            <img src="/tick.png" alt="tick" />
            </div>
            <h2>¡Éxito!</h2>
            <p>{successMessage}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function TablaUsuarios({ titulo, datos, onAdd, onEdit, onDelete }) {
  return (
    <div className="order">
      <div className="head">
        <h3>{titulo}</h3>
        <div className="table-buttons">       
          <button className="buttones" onClick={onAdd}>Añadir</button>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Apellidos</th>
            <th>Username</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {datos && datos.length > 0 ? (
            datos.map((usuario, index) => (
              <tr key={index}>
                <td>{usuario.nombre}</td>
                <td>{usuario.apellidos}</td>
                <td>{usuario.username}</td>
                <td>
                  <div className="row-buttons">
                    <button className="buttones" onClick={() => onEdit(usuario)}>
                      Modificar
                    </button>
                    <button className="buttones" onClick={() => onDelete(usuario)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center' }}>
                No hay datos disponibles
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function TablaClientes({ titulo, datos }) {
  return (
    <div className="order order-full-width">
      <div className="head">
        <h3>{titulo}</h3>
      </div>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Apellidos</th>
            <th>Username</th>
            <th>Fecha Registro</th>
            <th>Fecha Nacimiento</th>
            <th>Direccion</th>
            <th>Enable</th>
          </tr>
        </thead>
        <tbody>
          {datos && datos.length > 0 ? (
            datos.map((cliente, index) => (
              <tr key={index}>
                <td>{cliente.nombre}</td>
                <td>{cliente.apellidos}</td>
                <td>{cliente.username}</td>
                <td>{cliente.fechaRegistro}</td>
                <td>{cliente.fechaNacimiento}</td>
                <td>{cliente.direccion}</td>
                <td>{cliente.enabled === 1 ? 'Sí' : 'No'}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>
                No hay datos disponibles
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}