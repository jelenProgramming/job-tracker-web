import { useState } from 'react'
import { api, STATUSES, state_of } from '../api'
import ApplicationForm from './ApplicationForm'
import Modal from './Modal'

function link_to_href(link) {
  return /^https?:\/\//i.test(link) ? link : `https://${link}` //"linkedin.com/..." would otherwise open relative to our own site
}

function event_time(iso) { //recent ones read better as "3 h ago", older ones need the date, nobody needs seconds
  const hours = (Date.now() - new Date(iso)) / 3600000
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min ago`
  if (hours < 24) return `${Math.floor(hours)} h ago`
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Detail({ app, onChanged, onDeleted }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editingEventId, setEditingEventId] = useState(null)
  const [editingNote, setEditingNote] = useState('')
  const [deletingEventId, setDeletingEventId] = useState(null)
  const [error, setError] = useState('') //without it a failed request just did nothing on screen

  async function run_action(action) {
    setBusy(true); setError('') //clear the last error, otherwise it stays up after a later success
    try { await action() }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  function changeStatus(e) {
    const status = e.target.value
    run_action(async () => { await api.updateStatus(app.id, status); onChanged() })
  }
  function addNote(e) {
    e.preventDefault()
    if (!note.trim()) return
    run_action(async () => { await api.addEvent(app.id, note.trim()); setNote(''); onChanged() })
  }
  async function remove() {
    await run_action(async () => { await api.deleteApplication(app.id); onDeleted() })
    setConfirmingDelete(false)
  }

  function startEditEvent(ev) {
    setEditingEventId(ev.id)
    setEditingNote(ev.note)
  }
  function saveEditEvent() {
    if (!editingNote.trim()) return
    run_action(async () => { await api.updateEvent(app.id, editingEventId, editingNote.trim()); setEditingEventId(null); onChanged() })
  }
  async function confirmDeleteEvent() {
    await run_action(async () => { await api.deleteEvent(app.id, deletingEventId); onChanged() })
    setDeletingEventId(null)
  }

  if (editing) return <ApplicationForm app={app} onSaved={() => { setEditing(false); onChanged() }} onCancel={() => setEditing(false)} />

  return (
    <div className="panel" data-state={state_of(app.status)}>
      <div className="detail__head">
        <div>
          <div className="detail__pos">{app.position}</div>
          <div className="detail__co">{app.company?.name}</div>
        </div>
        <div>
          <button className="tl__action" onClick={() => setEditing(true)}>Edit</button>
          <button className="xdel" onClick={() => setConfirmingDelete(true)}>Delete</button>
        </div>
      </div>

      <div className="detail__meta">
        {app.location && <span>{app.location}</span>}
        {app.salary && <span>€ {app.salary}</span>}
        {app.applied_date && <span>Applied {new Date(app.applied_date).toLocaleDateString('en-GB', { timeZone: 'UTC' }) /* api sends utc midnight, local tz would show the day before west of utc */}</span>}
        {app.link && <span><a href={link_to_href(app.link)} target="_blank" rel="noreferrer">Job link</a></span>}
      </div>

      <label className="lbl detail__status">Status
        <select className={`field status-${app.status}`} value={app.status} onChange={changeStatus}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>

      {app.notes && <p className="detail__notes">{app.notes}</p>}
      {error && <div className="form-error">{error}</div>}

      <div className="timeline">
        <h3 className="timeline__label">Activity</h3>
        <form className="timeline__add" onSubmit={addNote}>
          <input className="field" placeholder="Add a note (interview, follow-up...)" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="btn btn--primary" disabled={busy}>Add</button>
        </form>
        <ul className="timeline__list">
          {app.events?.map((ev) => (
            <li key={ev.id} className={`tl ${ev.type === 'status' ? 'tl--status' : ''}`}>
              <span className="tl__dot" />
              <div className="tl__content">
                {editingEventId === ev.id ? (
                  <div className="tl__edit">
                    <input
                      className="field"
                      value={editingNote}
                      onChange={(e) => setEditingNote(e.target.value)}
                      autoFocus
                    />
                    <div className="tl__editActions">
                      <button type="button" className="btn" onClick={() => setEditingEventId(null)} disabled={busy}>Cancel</button>
                      <button type="button" className="btn btn--primary" onClick={saveEditEvent} disabled={busy}>Save</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="tl__note">{ev.note}</div>
                    <div className="tl__time">{event_time(ev.created_at)}</div>
                  </>
                )}
              </div>
              {editingEventId !== ev.id && (
                <div className="tl__actions">
                  <button type="button" className="tl__action" onClick={() => startEditEvent(ev)}>Edit</button>
                  <button type="button" className="tl__action tl__action--danger" onClick={() => setDeletingEventId(ev.id)}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      {confirmingDelete && (
        <Modal
          title="Delete this application?"
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={remove}
          onCancel={() => setConfirmingDelete(false)}
        >
          This removes {app.position} at {app.company?.name} and its whole timeline. This can't be undone.
        </Modal>
      )}

      {deletingEventId && (
        <Modal
          title="Delete this timeline entry?"
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={confirmDeleteEvent}
          onCancel={() => setDeletingEventId(null)}
        >
          This entry will be permanently removed from the activity log.
        </Modal>
      )}
    </div>
  )
}
