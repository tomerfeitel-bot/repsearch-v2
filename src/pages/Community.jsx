import { useEffect, useMemo, useState } from 'react'
import { useToast } from '../components/ui/Toast.jsx'
import { useSocial } from '../hooks/useSocial.js'
import { useDailyCheckin } from '../hooks/useDailyCheckin.js'
import FeedCard from '../components/community/FeedCard.jsx'
import PlansTab from '../components/community/PlansTab.jsx'
import DailyCheckinModal from '../components/community/DailyCheckinModal.jsx'

const TOP_TABS = [
  { v: 'feed',  label: 'Feed' },
  { v: 'plans', label: 'Plans' },
]
const SCOPES = ['following', 'global']

export default function Community() {
  const toast = useToast()
  const [tab, setTab] = useState('feed')
  const { feed, feedLoading, loadFeed, loadFollowing, following } = useSocial(toast)
  const daily = useDailyCheckin(toast)
  const [scope, setScope] = useState(null) // resolved after loadFollowing

  useEffect(() => {
    loadFollowing()
    daily.loadToday().then(log => {
      if (!log) daily.scheduleModalIfNeeded()
    })
  }, [loadFollowing, daily.loadToday, daily.scheduleModalIfNeeded])

  // Default scope: Following if user has any follows, else Global
  useEffect(() => {
    if (scope !== null) return
    setScope(following.length > 0 ? 'following' : 'global')
  }, [following, scope])

  useEffect(() => {
    if (scope) loadFeed({ scope, type: 'all', limit: 20 })
  }, [scope, loadFeed])

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-2xl font-bold text-white">Community</h1>
        </div>
        <div className="px-4 pb-3 flex gap-1">
          {TOP_TABS.map(t => (
            <button
              key={t.v}
              onClick={() => setTab(t.v)}
              className={
                'px-4 py-1.5 text-sm font-medium border-b-2 transition-colors ' +
                (tab === t.v ? 'text-white border-indigo-500' : 'text-gray-500 border-transparent hover:text-gray-300')
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {tab === 'feed' && (
        <div className="px-4 pt-4">
          {scope && (
            <div className="flex gap-1 mb-4 p-1 rounded-full bg-gray-900 border border-gray-800 w-fit">
              {SCOPES.map(s => (
                <button
                  key={s}
                  onClick={() => setScope(s)}
                  className={
                    'px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-colors ' +
                    (scope === s ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200')
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {feedLoading && feed.length === 0 && <FeedSkeleton />}

          {!feedLoading && feed.length === 0 && (
            <div className="text-center py-16 text-sm text-gray-500">
              {scope === 'following'
                ? 'Follow some lifters to see their workouts here.'
                : 'Nothing public yet — be the first to post a workout!'}
            </div>
          )}

          {feed.map((item, i) => <FeedCard key={`${item.type}_${item.id}_${i}`} item={item} />)}
        </div>
      )}

      {tab === 'plans' && <PlansTab />}

      <DailyCheckinModal
        open={daily.showModal}
        loading={daily.loading}
        onClose={daily.dismissModal}
        onSubmit={daily.submitCheckin}
      />
    </div>
  )
}

function FeedSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-36 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />
      ))}
    </div>
  )
}
