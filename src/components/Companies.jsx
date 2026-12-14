import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from './Modal'

export default function Companies() {
  const [companies, setCompanies] = useState([])
  const [form, setForm] = useState({ name: '', website: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const load = () => api.companies().then(setCompanies).catch((e) => setError(e.message))
  useEffect(() => { load() }, []) //not useEffect(load): load returns a promise and react would call it as cleanup and crash

  function start_edit(company) {
    setEditingId(company.id); setError('')
    setForm({ name: company.name, website: company.website || '' })
  }
  function reset_form() {
    setEditingId(null)
    setForm({ name: '', website: '' })
  }

  async function save(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    setError('')
    try {
      if (editingId) await api.updateCompany(editingId, form)
      else await api.createCompany(form)
      reset_form(); load()
    } catch (err) { setError(err.message) }
  }
  async function remove() {
    setBusy(true); setError('')
    try {
      await api.deleteCompany(deleting.id)
      if (deleting.id === editingId) reset_form() //the form would otherwise save into a deleted company
      load()
    }
    catch (err) { setError(err.message) }
    finally { setBusy(false); setDeleting(null) }
  }

  return (
    <div>
      <form className="card" onSubmit={save}>
        <h2 className="card__title">{editingId ? 'Edit company' : 'Add a company'}</h2>
        <div className="grid2">
          <input className="field" placeholder="Company name *" value={form.name} onChange={set('name')} />
          <input className="field" placeholder="Website (optional)" value={form.website} onChange={set('website')} />
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="panel__actions">
          {editingId && <button type="button" className="btn" onClick={reset_form}>Cancel</button>}
          <button className="btn btn--primary" type="submit">{editingId ? 'Save changes' : 'Add company'}</button>
        </div>
      </form>
      <div className="card">
        <h2 className="card__title">Your companies</h2>
        {companies.length === 0 ? <p className="muted">No companies yet.</p> : (
          <ul className="plain">
            {companies.map((c) => (
              <li key={c.id} className="lrow">
                <div>
                  <div className="lrow__name">{c.name}</div>
                  <div className="lrow__sub">{c.website || 'no website'} | {c.applications_count} {c.applications_count === 1 ? 'application' : 'applications'}</div>
                </div>
                <div>
                  <button className="tl__action" onClick={() => start_edit(c)}>Edit</button>
                  <button className="xdel" onClick={() => setDeleting(c)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {deleting && (
        <Modal
          title="Delete this company?"
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        >
          This removes {deleting.name} and all {deleting.applications_count} of its applications. This can't be undone.
        </Modal>
      )}
    </div>
  )
}
