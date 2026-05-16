import StartScreen from '../components/workout/StartScreen.jsx'
import ActiveWorkout from '../components/workout/ActiveWorkout.jsx'
import { useWorkout } from '../hooks/useWorkout.jsx'

export default function Workout() {
  const { workout, startWorkout, loading } = useWorkout()

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">Loading...</div>
  }

  if (!workout) return <StartScreen onStart={startWorkout} />

  return <ActiveWorkout />
}
