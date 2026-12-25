import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";

import dayjs from "dayjs";
import Auth from "./pages/Auth";
import AuthCallback from "./pages/AuthCallback.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Categories from "./pages/Categories.jsx";
import Locations from "./pages/Location.jsx";
import Employees from "./pages/Employees.jsx";
import Rooms from "./pages/Rooms.jsx";
import AssetIndex from "./pages/AssetIndex.jsx";
import { supabase } from "./supabaseClient";
import { Import } from "lucide-react";
import { useAppContext } from "./context/Appcontext.jsx";





export default function App() {
  const {session, setSession} = useAppContext();


  

  return (
    <Routes>
      {/* Login Page */}
      <Route path="/auth" element={!session ? <Auth /> : <Navigate to="/Home/Assets" replace />}      />

      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Protected App */}
      <Route path="/Home" >
        <Route index element={<Navigate to="Assets" replace />} />
        <Route path="Assets" element={session ? <Dashboard /> : <Navigate to="/auth" replace />} />
        <Route path="Assets/:id" element={session ? <AssetIndex /> : <Navigate to="/auth" replace />} />
        <Route path="Categories" element={session ? <Categories /> : <Navigate to="/auth" replace />} />
        <Route path="Locations" element={session ? <Locations /> : <Navigate to="/auth" replace />} />
        <Route path="Employees" element={session ? <Employees /> : <Navigate to="/auth" replace />} />
        <Route path="Rooms" element={session ? <Rooms /> : <Navigate to="/auth" replace />} />
      </Route>
      {/* Catch-all: redirect to /auth */}
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );






}


