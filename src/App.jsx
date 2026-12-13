import { useEffect, useState } from 'react'
import { api, getToken, clearToken } from './api'
import Auth from './components/Auth'
import Applications from './components/Applications'
import Companies from './components/Companies'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('applications')

  //on start check if the saved token still works
  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    api
      .me()
      .then((me) => setUser(me))
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  async function logout() {
    try {
      await api.logout()
    } catch {
      //token is already dead on the server, log out locally anyway
    }
    clearToken()
    setUser(null)
  }

  if (loading) return <div className="boot">Loading...</div>
  if (!user) return <Auth onLogin={setUser} />

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">JobTrack</div>
        <nav className="tabs">
          <button
            className={tab === 'applications' ? 'tab tab--on' : 'tab'}
            onClick={() => setTab('applications')}
          >
            Applications
          </button>
          <button
            className={tab === 'companies' ? 'tab tab--on' : 'tab'}
            onClick={() => setTab('companies')}
          >
            Companies
          </button>
        </nav>
        <div className="topbar__user">
          <span className="topbar__who">{user.name}</span>
          <button className="topbar__out" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="main">
        {tab === 'applications' && <Applications />}
        {tab === 'companies' && <Companies />}
      </main>
    </div>
  )
}
