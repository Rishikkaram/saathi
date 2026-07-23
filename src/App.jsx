import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import BabyGateRoute from './components/BabyGateRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Nutrition from './pages/Nutrition'
import PartnerHub from './pages/PartnerHub'
import PostpartumHub from './pages/PostpartumHub'
import BabyHub from './pages/BabyHub'
import Memories from './pages/Memories'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/partner" element={<PartnerHub />} />
        <Route
          path="/postpartum"
          element={
            <BabyGateRoute>
              <PostpartumHub />
            </BabyGateRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nutrition"
          element={
            <ProtectedRoute>
              <Nutrition />
            </ProtectedRoute>
          }
        />
        <Route
          path="/baby"
          element={
            <BabyGateRoute>
              <BabyHub />
            </BabyGateRoute>
          }
        />
        <Route
          path="/memories"
          element={
            <ProtectedRoute>
              <Memories />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  )
}