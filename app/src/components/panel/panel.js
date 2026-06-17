import React from 'react'

const Panel = ({
  openChooseModal,
  openSaveModal,
  openBackupModal,
  openMetaModal,
  openLogoutModal
}) => {
  return (
    <div className="panel">
      <button
        className="uk-button uk-button-primary uk-margin-small-right"
        onClick={openChooseModal}
      >
        Открыть
      </button>

      <button
        className="uk-button uk-button-primary uk-margin-small-right"
        onClick={openSaveModal}
      >
        Опубликовать
      </button>

      <button
        className="uk-button uk-button-primary uk-margin-small-right"
        onClick={openMetaModal}
      >
        Редактировать META
      </button>

      <button
        className="uk-button uk-button-default uk-margin-small-right"
        onClick={openBackupModal}
      >
        Восстановить
      </button>

      <button className="uk-button uk-button-danger" onClick={openLogoutModal}>
        Выход
      </button>
    </div>
  )
}

export default Panel
