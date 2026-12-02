import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// ── Vista cliente ──
import Inicio   from './Components/cliente/Inicio';
import Historia from './Components/cliente/Historia';
import Carta    from './Components/cliente/Carta';
import Reserva  from './Components/cliente/Reserva';

// ── Vista admin ──
import Login             from './Components/admin/Login';
import PrivateRoute      from './Components/admin/PrivateRoute';
import { Panel }         from './Components/admin/Panel';
import { Listarmesa }    from './Components/admin/Listarmesa';
import { Horarios }      from './Components/admin/Horarios';
import { Reportes }      from './Components/admin/Reportes';
import { GestionarMenu } from './Components/admin/GestionarMenu';
import { GestionarClientes } from './Components/admin/GestionarClientes';
import { GestionarReservas } from './Components/admin/GestionarReservas';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* ── Cliente ── */}
        <Route path="/"         element={<Inicio />}   />
        <Route path="/historia" element={<Historia />} />
        <Route path="/carta"    element={<Carta />}    />
        <Route path="/reserva"  element={<Reserva />}  />

        {/* ── Admin público ── */}
        <Route path="/login" element={<Login />} />

        {/* ── Admin protegido ── */}
        <Route path="/panel"            element={<PrivateRoute><Panel /></PrivateRoute>}            />
        <Route path="/listarmesa"       element={<PrivateRoute><Listarmesa /></PrivateRoute>}       />
        <Route path="/horarios"         element={<PrivateRoute><Horarios /></PrivateRoute>}         />
        <Route path="/reportes"         element={<PrivateRoute><Reportes /></PrivateRoute>}         />
        <Route path="/gestionarmenu"    element={<PrivateRoute><GestionarMenu /></PrivateRoute>}    />
        <Route path="/clientes"            element={<PrivateRoute><GestionarClientes /></PrivateRoute>}  />
        <Route path="/gestionarreservas"   element={<PrivateRoute><GestionarReservas /></PrivateRoute>}  />
      </Routes>
    </Router>
  );
};

export default App;
