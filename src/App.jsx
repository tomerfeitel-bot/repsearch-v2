import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth.jsx'
import BottomNav from './components/BottomNav.jsx'
import FloatingWorkoutBar from './components/FloatingWorkoutBar.jsx'
import Auth from './pages/Auth.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Community from './pages/Community.jsx'
import Workout from './pages/Workout.jsx'
import Progress from './pages/Progress.jsx'
import Study from './pages/Study.jsx'
import Profile from './pages/Profile.jsx'
import UserProfile from './pages/UserProfile.jsx'
import PublicWorkout from './pages/PublicWorkout.jsx'
import { Spinner } from './components/ui/Spinner.jsx'

const HIDE_NAV_PATHS = ['/auth', '/onboarding']

export default function App() {
  const { user, token, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!token) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    )
  }

  if (user && !user.onboarded) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    )
  }

  const hideNav = HIDE_NAV_PATHS.includes(location.pathname)

  return (
    <div className="min-h-screen">
      <main className="max-w-md mx-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/community" replace />} />
          <Route path="/community" element={<Community />} />
          <Route path="/workout" element={<Workout />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/study" element={<Study />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/user/:username" element={<UserProfile />} />
          <Route path="/user/:username/workout/:id" element={<PublicWorkout />} />
          <Route path="/auth" element={<Navigate to="/community" replace />} />
          <Route path="/onboarding" element={<Navigate to="/community" replace />} />
          <Route path="*" element={<Navigate to="/community" replace />} />
        </Routes>
      </main>
      <FloatingWorkoutBar />
      {!hideNav && <BottomNav />}
    </div>
  )
}
