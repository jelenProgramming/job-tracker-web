import { useEffect, useState } from 'react'
import { api, STATUSES } from '../api'

const EMPTY_FORM = {
  company_id: '',
  position: '',
  status: 'wishlist',
  location: '',
  salary: '',
  link: '',
  applied_date: '',
  notes: '',
}

export default function ApplicationForm({ onCreated, onCancel }) {
  const [companies, setCompanies] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.companies().then((list) => {
      setCompanies(list)
      if (list.length > 0) setForm((old) => ({ ...old, company_id: String(list[0].id) })) //first company is preselected
    })
  }, [])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.createApplication({
        ...form,
        company_id: Number(form.company_id), //<select> gives a string, the API validates an integer
        applied_date: form.applied_date || null, //'' is not a valid date, null is
      })
      onCreated()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (companies.length === 0) {
    return (
      <div className="panel">
        <p className="muted">Add a company first (Companies tab), then track an application.</p>
        <button className="btn" onClick={onCancel}>
          Back
        </button>
      </div>
    )
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2 className="panel__title">New application</h2>
      <label className="lbl">
        Company
        <select className="field" name="company_id" value={form.company_id} onChange={change}>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </label>
      <label className="lbl">
        Position
        <input
          className="field"
          name="position"
          placeholder="e.g. Junior Full-Stack Developer"
          value={form.position}
          onChange={change}
        />
      </label>
      <div className="grid2">
        <label className="lbl">
          Status
          <select className="field" name="status" value={form.status} onChange={change}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="lbl">
          Applied date
          <input
            className="field"
            name="applied_date"
            type="date"
            value={form.applied_date}
            onChange={change}
          />
        </label>
        <label className="lbl">
          Location
          <input
            className="field"
            name="location"
            placeholder="Ljubljana / Remote"
            value={form.location}
            onChange={change}
          />
        </label>
        <label className="lbl">
          Salary
          <input
            className="field"
            name="salary"
            placeholder="e.g. 2000/mo"
            value={form.salary}
            onChange={change}
          />
        </label>
      </div>
      <label className="lbl">
        Job link
        <input
          className="field"
          name="link"
          placeholder="https://..."
          value={form.link}
          onChange={change}
        />
      </label>
      <label className="lbl">
        Notes
        <textarea
          className="field field--area"
          name="notes"
          rows={2}
          value={form.notes}
          onChange={change}
        />
      </label>
      {error && <div className="form-error">{error}</div>}
      <div className="panel__actions">
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Saving...' : 'Add application'}
        </button>
      </div>
    </form>
  )
}
