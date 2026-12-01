import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import { ProveedorEstado } from './lib/estado';
import Marco from './components/Marco';
import Bienvenida from './pages/Bienvenida';
import Hoy from './pages/Hoy';
import Registrar from './pages/Registrar';
import Carrera from './pages/Carrera';
import Datos from './pages/Datos';
import Metodo from './pages/Metodo';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProveedorEstado>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Bienvenida />} />
          <Route element={<Marco />}>
            <Route path="/hoy" element={<Hoy />} />
            <Route path="/registrar" element={<Registrar />} />
            <Route path="/carrera" element={<Carrera />} />
            <Route path="/datos" element={<Datos />} />
            <Route path="/metodo" element={<Metodo />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProveedorEstado>
  </StrictMode>,
);
