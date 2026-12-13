//only used to confirm deletes, so the button is always the red Delete one
export default function Modal({ title, children, busy, onConfirm, onCancel }) {
  return (
    <div className="modal__backdrop" onClick={onCancel}>
      {/* stopPropagation so a click inside the card doesn't count as a click on the backdrop */}
      <div className="modal__card" onClick={(e) => e.stopPropagation()}>
        <div className="modal__title">{title}</div>
        <div className="modal__body">{children}</div>
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
