import { useEffect, useState } from 'react'
import { api } from '../api'
import Modal from './Modal'

export default function Companies() {
  const [companies, setCompanies] = useState([])
  const [form, setForm] = useState({ name: '', website: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(null) //company waiting for the confirm dialog

  function load() {
    api
      .companies()
      .then((list) => setCompanies(list))
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    load()
  }, [])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function add(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    try {
      await api.createCompany(form)
      setForm({ name: '', website: '' })
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove() {
    setBusy(true)
    try {
      await api.deleteCompany(deleting.id)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      setDeleting(null)
    }
  }

  return (
    <div>
      <form className="card" onSubmit={add}>
        <h2 className="card__title">Add a company</h2>
        <div className="grid2">
          <input
            className="field"
            name="name"
            placeholder="Company name *"
            value={form.name}
            onChange={change}
          />
          <input
            className="field"
            name="website"
            placeholder="Website (optional)"
            value={form.website}
            onChange={change}
          />
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn--primary" type="submit">
          Add company
        </button>
      </form>

      <div className="card">
        <h2 className="card__title">Your companies</h2>
        {companies.length === 0 && <p className="muted">No companies yet.</p>}
        {companies.length > 0 && (
          <ul className="plain">
            {companies.map((company) => (
              <li key={company.id} className="lrow">
                <div>
                  <div className="lrow__name">{company.name}</div>
                  <div className="lrow__sub">
                    {company.website || 'no website'} | {company.applications_count} applications
                  </div>
                </div>
                <button className="xdel" onClick={() => setDeleting(company)}>
                  x
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {deleting && (
        <Modal
          title="Delete this company?"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        >
          This removes {deleting.name} and all {deleting.applications_count} of its applications.
          This can't be undone.
        </Modal>
      )}
    </div>
  )
}
