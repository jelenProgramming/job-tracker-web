import { useEffect, useRef, useState } from 'react'
import { api, STATUSES } from '../api'
import ApplicationForm from './ApplicationForm'
import Detail from './Detail'

const SEARCH_DEBOUNCE_MS = 250

function Funnel({ stats }) {
  if (!stats) return null
  return (
    <div className="funnel">
      {STATUSES.map((s) => (
        <div className={`funnel__cell status-bg-${s}`} key={s}>
          <div className="funnel__num">{stats.by_status[s]}</div>
          <div className="funnel__lbl">{s}</div>
        </div>
      ))}
    </div>
  )
}

export default function Applications() {
  const [apps, setApps] = useState([])
  const [companies, setCompanies] = useState([])
  const [stats, setStats] = useState(null)
  const [filters, setFilters] = useState({ status: '', company_id: '', search: '', sort: '' })
  const [selectedId, setSelectedId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const latestRequest = useRef(0)
  const lastSearch = useRef(filters.search)

  const selectedApp = apps.find((a) => a.id === selectedId) || null //derived, so it never goes stale after a refresh

  function refresh() {
    const requestId = ++latestRequest.current
    const is_latest = () => requestId === latestRequest.current //a slower older reply must not overwrite a newer one
    api.applications(filters).then((list) => is_latest() && setApps(list)).catch((e) => is_latest() && setError(e.message))
    api.stats().then((s) => is_latest() && setStats(s)).catch(() => {})
  }

  useEffect(() => { //only search is debounced, the dropdowns would feel laggy
    const delay = filters.search === lastSearch.current ? 0 : SEARCH_DEBOUNCE_MS
    lastSearch.current = filters.search
    const timer = setTimeout(refresh, delay)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  useEffect(() => { api.companies().then(setCompanies).catch(() => {}) }, [])

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })

  return (
    <div>
      <Funnel stats={stats} />

      <div className="filterbar">
        <input className="field filterbar__search" placeholder="Search position or company..." value={filters.search} onChange={set('search')} />
        <select className="field" value={filters.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="field" value={filters.company_id} onChange={set('company_id')}>
          <option value="">All companies</option>
          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="field" value={filters.sort} onChange={set('sort')}>
          <option value="">Newest first</option>
          <option value="-applied_date">Applied, latest first</option>
          <option value="applied_date">Applied, earliest first</option>
          <option value="position">Position A-Z</option>
        </select>
        <button className="btn" onClick={() => api.exportCSV(filters).catch((e) => setError(e.message))}>Export CSV</button>
        <button className="btn btn--primary" onClick={() => { setCreating(true); setSelectedId(null) }}>+ New</button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="split">
        <div className="applist">
          {apps.length === 0 ? (
            <div className="card muted">No applications match. Add one with "+ New".</div>
          ) : apps.map((a) => (
            <button
              key={a.id}
              className={`appcard ${selectedId === a.id && !creating ? 'appcard--on' : ''}`}
              onClick={() => { setSelectedId(a.id); setCreating(false) }}
            >
              <span className={`appcard__bar status-bg-${a.status}`} />
              <div className="appcard__body">
                <div className="appcard__pos">{a.position}</div>
                <div className="appcard__co">{a.company?.name}</div>
              </div>
              <span className={`badge status-${a.status}`}>{a.status}</span>
            </button>
          ))}
        </div>

        <div className="splitright">
          {creating ? (
            <ApplicationForm onSaved={() => { setCreating(false); refresh() }} onCancel={() => setCreating(false)} />
          ) : selectedApp ? (
            <Detail key={selectedApp.id} app={selectedApp} onChanged={refresh} onDeleted={() => { setSelectedId(null); refresh() }} />
          ) : (
            <div className="panel panel--empty">Pick an application to see details and its timeline.</div>
          )}
        </div>
      </div>
    </div>
  )
}
