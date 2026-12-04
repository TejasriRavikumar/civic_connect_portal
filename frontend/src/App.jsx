import { Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CitizenDashboard from "./pages/CitizenDashboard";
import AuthorityDashboard from "./pages/AuthorityDashboard";
import NewComplaint from "./pages/NewComplaint";
import ComplaintDetail from "./pages/ComplaintDetail";
import LostFound from "./pages/LostFound";
import LostFoundDetail from "./pages/LostFoundDetail";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/AdminDashboard";

function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<AppLayout><Login /></AppLayout>} />
      <Route path="/register" element={<AppLayout><Register /></AppLayout>} />

      {/* Authenticated — any role */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />
        <Route path="/complaints/:id" element={<AppLayout><ComplaintDetail /></AppLayout>} />
      </Route>

      {/* Citizen only */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["CITIZEN"]} />}>
          <Route path="/dashboard" element={<AppLayout><CitizenDashboard /></AppLayout>} />
          <Route path="/complaints/new" element={<AppLayout><NewComplaint /></AppLayout>} />
          <Route path="/lost-found" element={<AppLayout><LostFound /></AppLayout>} />
          <Route path="/lost-found/:id" element={<AppLayout><LostFoundDetail /></AppLayout>} />
        </Route>
      </Route>

      {/* Authority only */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["AUTHORITY"]} />}>
          <Route path="/authority" element={<AppLayout><AuthorityDashboard /></AppLayout>} />
        </Route>
      </Route>

      {/* Admin only */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<AppLayout><AdminDashboard /></AppLayout>} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}