import { Routes, Route } from "react-router-dom";
import RoleSelection from "./pages/RoleSelection";
import Customer from "./pages/Customer";
import Agent from "./pages/Agent";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelection />} />
      <Route path="/customer" element={<Customer />} />
      <Route path="/agent" element={<Agent />} />
    </Routes>
  );
}
