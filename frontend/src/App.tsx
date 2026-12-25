import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";

import AuthPage from "./pages/Auth/AuthPage";
import WorkspaceLayout from "./layout/WorkspaceLayout";
import SettingsPage from "./pages/Settings/SettingsPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/workspace" element={<WorkspaceLayout />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;