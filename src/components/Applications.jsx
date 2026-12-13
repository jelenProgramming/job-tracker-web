import { useEffect, useState } from 'react'
import { api, STATUSES } from '../api'
import ApplicationForm from './ApplicationForm'
import Detail from './Detail'

function Funnel({ stats }) {
  if (!stats) return null
  return (
    <div className="funnel">
      {STATUSES.map((status) => (
        <div className={`funnel__cell status-bg-${status}`} key={status}>
          <div className="funnel__num">{stats.by_status[status]}</div>
          <div className="funnel__lbl">{status}</div>
        </div>
      ))}
    </div>
  )
}

export default function Applications() {
  const [apps, setApps] = useState([])
  const [companies, setCompanies] = useState([])
  const [stats, setStats] = useState(null)
  const [filters, setFilters] = useState({ status: '', company_id: '', search: '' })
  const [selectedId, setSelectedId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  //I only keep the id, the app itself always comes from the latest list, so it's never out of date
  const selectedApp = apps.find((app) => app.id === selectedId) || null

  function refresh() {
    api
      .applications(filters)
      .then((list) => setApps(list))
      .catch((err) => setError(err.message))
    api
      .stats()
      .then((s) => setStats(s))
      .catch(() => {}) //the funnel just stays empty
  }

  //dropdowns reload right away
  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.company_id])

  //search waits until you stop typing for 250 ms, otherwise every key would be a request
  useEffect(() => {
    const timer = setTimeout(refresh, 250)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search])

  useEffect(() => {
    api
      .companies()
      .then((list) => setCompanies(list))
      .catch(() => {})
  }, [])

  function changeFilter(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  function openNewForm() {
    setCreating(true)
    setSelectedId(null)
  }

  function openApp(id) {
    setSelectedId(id)
    setCreating(false)
  }

  let rightSide
  if (creating) {
    rightSide = (
      <ApplicationForm
        onCreated={() => {
          setCreating(false)
          refresh()
        }}
        onCancel={() => setCreating(false)}
      />
    )
  } else if (selectedApp) {
    rightSide = (
      <Detail
        app={selectedApp}
        onChanged={refresh}
        onDeleted={() => {
          setSelectedId(null)
          refresh()
        }}
      />
    )
  } else {
    rightSide = (
      <div className="panel panel--empty">Pick an application to see details and its timeline.</div>
    )
  }

  return (
    <div>
      <Funnel stats={stats} />

      <div className="filterbar">
        <input
          className="field filterbar__search"
          name="search"
          placeholder="Search position or company..."
          value={filters.search}
          onChange={changeFilter}
        />
        <select className="field" name="status" value={filters.status} onChange={changeFilter}>
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          className="field"
          name="company_id"
          value={filters.company_id}
          onChange={changeFilter}
        >
          <option value="">All companies</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        <button className="btn btn--primary" onClick={openNewForm}>
          + New
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="split">
        <div className="applist">
          {apps.length === 0 && (
            <div className="card muted">No applications match. Add one with "+ New".</div>
          )}
          {apps.map((app) => (
            <button
              key={app.id}
              className={selectedId === app.id && !creating ? 'appcard appcard--on' : 'appcard'}
              onClick={() => openApp(app.id)}
            >
              <span className={`appcard__bar status-bg-${app.status}`} />
              <div className="appcard__body">
                <div className="appcard__pos">{app.position}</div>
                <div className="appcard__co">{app.company?.name}</div>
              </div>
              <span className={`badge status-${app.status}`}>{app.status}</span>
            </button>
          ))}
        </div>

        <div className="splitright">{rightSide}</div>
      </div>
    </div>
  )
}
