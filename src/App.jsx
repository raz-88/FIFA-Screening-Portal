import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ROLES } from './constants/roles'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import DeskDashboard from './pages/DeskDashboard'
import Students from './pages/Students'
import StudentTracker from './pages/StudentTracker'
import ImportStudents from './pages/ImportStudents'
import UserManagement from './pages/UserManagement'
import DeskStudents from './pages/DeskStudents'

function AppShell() {
  const { currentUser, userRole } = useAuth()

  return (
    <div className="app-shell">
      <Sidebar userRole={userRole} />
      <div className="app-content">
        <Navbar user={currentUser} userRole={userRole} />
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  )
}

function HomeRedirect() {
  const { currentUser, userRole, loading } = useAuth()
  if (loading) return <div className="page-loader">Loading portal…</div>
  if (!currentUser) return <Navigate to="/login" replace />
  return <Navigate to={userRole === ROLES.ADMIN ? '/admin' : '/desk'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<HomeRedirect />} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/admin" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/desk" element={<ProtectedRoute allowedRoles={Object.values(ROLES)}><DeskDashboard /></ProtectedRoute>} />
        <Route path="/desk/students" element={<ProtectedRoute allowedRoles={[ROLES.SBH, ROLES.NBH, ROLES.SQ, ROLES.VS]}><DeskStudents /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><Students /></ProtectedRoute>} />
        <Route path="/tracker" element={<ProtectedRoute><StudentTracker /></ProtectedRoute>} />
        <Route path="/import" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><ImportStudents /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><UserManagement /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}
