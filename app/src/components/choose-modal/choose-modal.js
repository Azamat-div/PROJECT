import React from 'react'

const ChooseModal = ({ isOpen, onClose, data, redirect }) => {
  if (!isOpen) return null

  const handleClick = (e, file) => {
    e.preventDefault()
    redirect(e, file)
    onClose()
  }

  const list = data.map((item) => {
    if (item.time) {
      return (
        <li key={item.file}>
          <a
            href="#"
            className="uk-link-muted"
            onClick={(e) => handleClick(e, item.file)}
          >
            Резервная копия от {item.time}
          </a>
        </li>
      )
    }

    return (
      <li key={item}>
        <a
          href="#"
          className="uk-link-muted"
          onClick={(e) => handleClick(e, item)}
        >
          {item}
        </a>
      </li>
    )
  })

  const msg = data.length < 1 ? <div>Резервные копии не найдены!</div> : null

  return (
    <div className="uk-modal uk-open" style={{ display: 'block' }}>
      <div className="uk-modal-dialog uk-modal-body">
        <h2 className="uk-modal-title">Открыть</h2>

        {msg}

        <ul className="uk-list uk-list-divider">{list}</ul>

        <p className="uk-text-right">
          <button
            className="uk-button uk-button-default"
            type="button"
            onClick={onClose}
          >
            Отменить
          </button>
        </p>
      </div>
    </div>
  )
}

export default ChooseModal
