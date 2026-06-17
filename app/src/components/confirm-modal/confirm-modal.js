import React, { useEffect } from 'react'

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Подтверждение',
  message = '',
  confirmText = 'Подтвердить'
}) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEsc)
    }

    return () => {
      document.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="uk-modal uk-open"
      style={{ display: 'block' }}
      onClick={onClose}
    >
      <div
        className="uk-modal-dialog uk-modal-body"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="uk-modal-title">{title}</h2>

        <p>{message}</p>

        <p className="uk-text-right">
          <button
            className="uk-button uk-button-default uk-margin-small-right"
            onClick={onClose}
            type="button"
          >
            Отмена
          </button>

          <button
            className="uk-button uk-button-primary"
            onClick={onConfirm}
            type="button"
          >
            {confirmText}
          </button>
        </p>
      </div>
    </div>
  )
}

export default ConfirmModal
