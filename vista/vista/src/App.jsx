import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ToastStack from "./components/ToastStack.jsx";
import { AppProvider } from "./context/AppContext.jsx";

import Dashboard from "./pages/Dashboard";
import Participantes from "./pages/Participantes";
import EvaluacionHabla from "./pages/EvaluacionHabla";
import EvaluacionLectura from "./pages/EvaluacionLectura";
import Historial from "./pages/Historial";
import Informes from "./pages/Informes";
import Configuracion from "./pages/Configuracion";

import "./styles/global.css";

function AppLayout() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuAbierto(false);
  }, [location.pathname]);

  return (
    <div className="app-container">
      <Sidebar abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} />

      <main className="main-content">
        <Header onAbrirMenu={() => setMenuAbierto(true)} />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/participantes" element={<Participantes />} />
            <Route path="/habla" element={<EvaluacionHabla />} />
            <Route path="/lectura" element={<EvaluacionLectura />} />
            <Route path="/historial" element={<Historial />} />
            <Route path="/informes" element={<Informes />} />
            <Route path="/configuracion" element={<Configuracion />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AppProvider>
  );
}
