import { useAuth } from '../hooks/useAuth.jsx'

export default function Profile() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen pb-24 p-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="text-sm text-gray-500 mt-2">Signed in as <span className="text-gray-300">{user?.username}</span></p>
      <p className="text-sm text-gray-500">Full Profile + Settings land in Phase 12.</p>
      <button onClick={logout} className="mt-6 px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-sm">Sign out</button>
    </div>
  )
}
