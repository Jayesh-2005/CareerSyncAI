import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import DashboardLayout from './layouts/DashboardLayout'
import Home from './pages/Home'
import About from './pages/About'
import Login from './pages/Login'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Assessment from './pages/Assessment'
import CareerResult from './pages/CareerResult'
import Roadmap from './pages/Roadmap'
import Profile from './pages/Profile'
import Contact from './pages/Contact'
import Settings from './pages/Settings'
import Feedback from './pages/Feedback'
import Colleges from './pages/Colleges'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/Common/ProtectedRoute'
import { AppProvider } from './context/AppContext'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/signup" element={<Signup />} />

          {/* Student Dashboard & Workflows */}
          <Route element={<ProtectedRoute requiredRole="student"><DashboardLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/assessment" element={<Assessment />} />
            <Route path="/career-result" element={<CareerResult />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/colleges" element={<Colleges />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/saved-careers" element={<Dashboard />} />
          </Route>

          {/* Admin Portal & Dashboard */}
          <Route element={<ProtectedRoute requiredRole="admin"><MainLayout /></ProtectedRoute>}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
