import '../../helpers/iframeLoader.js'
import axios from 'axios'
import React, { Component } from 'react'
import DOMHelper from '../../helpers/dom-helper'
import EditorText from '../editor-text'
import Spinner from '../spinner'
import ConfirmModal from '../confirm-modal'
import ChooseModal from '../choose-modal'
import Panel from '../panel'
import EditorMeta from '../editor-meta'
import EditorImages from '../editor-images'
import Login from '../login'

export default class Editor extends Component {
  constructor() {
    super()

    this.currentPage = 'index.html'

    this.iframeRef = React.createRef()
    this.fileInputRef = React.createRef()

    this.editorTextInstances = []
    this.editorImageInstances = []

    this.virtualDom = null

    this.state = {
      pageList: [],
      backupsList: [],
      loading: true,
      auth: false,
      loginError: false,
      loginLengthError: false,

      isChooseModalOpen: false,
      isSaveModalOpen: false,
      isMetaModalOpen: false,
      isBackupModalOpen: false,
      isLogoutModalOpen: false,

      isRestoreConfirmOpen: false,
      selectedBackup: null,

      notification: null
    }
  }

  componentDidMount() {
    this.checkAuth()
  }

  componentWillUnmount() {
    this.virtualDom = null
    this.iframe = null
  }

  componentDidUpdate(prevProps, prevState) {
    if (this.state.auth !== prevState.auth) {
      this.init(null, this.currentPage)
    }
  }

  checkAuth = () => {
    axios.get('./api/checkAuth.php').then((res) => {
      const auth = res.data.auth

      this.setState({ auth })

      if (auth) {
        this.init(null, this.currentPage)
      }
    })
  }

  login = (pass) => {
    if (pass.length > 5) {
      axios
        .post('./api/login.php', {
          password: pass
        })
        .then((res) => {
          const auth = res.data.auth

          this.setState({
            auth,
            loginError: !auth,
            loginLengthError: false
          })

          if (auth) {
            this.init(null, this.currentPage)
          }
        })
    } else {
      this.setState({
        loginError: false,
        loginLengthError: true
      })
    }
  }

  logout = () => {
    axios.get('./api/logout.php').then(() => {
      window.location.replace('/')
    })
  }

  init(e, page) {
    if (e) {
      e.preventDefault()
    }

    if (this.state.auth) {
      this.isLoading()
      this.iframe = document.querySelector('iframe')
      this.open(page, this.isLoaded)
      this.loadPageList()
      this.loadBackupsList()
    }
  }

  open = (page, cb) => {
    axios
      .get(`../${page}?rnd=${Math.random()}`)
      .then((res) => DOMHelper.parseStrToDOM(res.data))
      .then(DOMHelper.wrapTextNodes)
      .then(DOMHelper.wrapImages)
      .then((dom) => {
        this.virtualDom = dom
        return dom
      })
      .then(DOMHelper.serializeDOMToString)
      .then((html) => axios.post('./api/saveTempPage.php', { html }))
      .then(() => {
        return new Promise((resolve) => {
          this.iframe.onload = resolve
          this.iframe.src = '../yfuy1g221ub_hhg44.html'
        })
      })
      .then(() => axios.post('./api/deleteTempPage.php'))
      .then(() => {
        this.enableEditing()
        this.injectStyles()
      })
      .then(cb)

    this.loadBackupsList()
  }

  save = async () => {
    this.closeSaveModal()

    this.isLoading()

    const newDom = this.virtualDom.cloneNode(true)

    DOMHelper.unwrapTextNodes(newDom)
    DOMHelper.unwrapImages(newDom)

    const html = DOMHelper.serializeDOMToString(newDom)

    try {
      await axios.post('./api/savePage.php', {
        pageName: this.currentPage,
        html
      })

      this.showNotifications('Успешно сохранено', 'success')

      this.loadBackupsList()
    } catch (error) {
      this.showNotifications('Ошибка сохранения', 'danger')
    } finally {
      this.isLoaded()
    }
  }

  restoreBackup = (e, backup) => {
    if (e) e.preventDefault()

    this.setState({
      selectedBackup: backup,
      isRestoreConfirmOpen: true,
      isBackupModalOpen: false
    })
  }

  doRestoreBackup = async () => {
    const { selectedBackup } = this.state

    if (!selectedBackup) return

    this.setState({
      isRestoreConfirmOpen: false
    })

    this.isLoading()

    await axios.post('./api/restoreBackup.php', {
      page: this.currentPage,
      file: selectedBackup
    })

    this.open(this.currentPage, this.isLoaded)
  }

  enableEditing() {
    const body = this.iframe?.contentDocument?.body
    if (!body) return

    this.editorTextInstances.forEach((instance) => {
      if (instance.destroy) instance.destroy()
    })

    this.editorImageInstances.forEach((instance) => {
      if (instance.destroy) instance.destroy()
    })

    this.editorTextInstances = []
    this.editorImageInstances = []

    body.querySelectorAll('text-editor').forEach((element) => {
      const id = element.getAttribute('nodeid')

      const virtualElement = this.virtualDom?.body?.querySelector(
        `[nodeid="${id}"]`
      )

      if (!virtualElement) return

      const instance = new EditorText(element, virtualElement)

      this.editorTextInstances.push(instance)
    })

    body.querySelectorAll('[editableimgid]').forEach((element) => {
      const id = element.getAttribute('editableimgid')

      const virtualElement = this.virtualDom?.body?.querySelector(
        `[editableimgid="${id}"]`
      )

      if (!virtualElement) return

      const instance = new EditorImages(
        element,
        virtualElement,
        this.isLoading,
        this.isLoaded,
        this.showNotifications,
        this.fileInputRef.current
      )

      this.editorImageInstances.push(instance)
    })
  }

  injectStyles() {
    const style = this.iframe.contentDocument.createElement('style')

    style.innerHTML = `

      text-editor:hover {
        outline: 3px solid orange;
        outline-offset: 8px;
      }

      text-editor:focus {
        outline: 3px solid red;
        outline-offset: 8px;
      }
      
      [editableimgid]:hover {
        outline: 3px solid orange;
        outline-offset: 8px;
      }

    `

    this.iframe.contentDocument.head.appendChild(style)
  }

  showNotifications = (message, status) => {
    this.setState({
      notification: { message, status }
    })

    setTimeout(() => {
      this.setState({ notification: null })
    }, 3000)
  }

  loadPageList = () => {
    axios.get('./api/pageList.php').then((res) =>
      this.setState({
        pageList: res.data
      })
    )
  }

  loadBackupsList = () => {
    axios.get('./backups/backups.json').then((res) =>
      this.setState({
        backupsList: res.data.filter((b) => b.page === this.currentPage)
      })
    )
  }

  openChooseModal = () =>
    this.setState({
      isChooseModalOpen: true
    })

  closeChooseModal = () =>
    this.setState({
      isChooseModalOpen: false
    })

  openSaveModal = () =>
    this.setState({
      isSaveModalOpen: true
    })

  closeSaveModal = () =>
    this.setState({
      isSaveModalOpen: false
    })

  openMetaModal = () => this.setState({ isMetaModalOpen: true })

  closeMetaModal = () => this.setState({ isMetaModalOpen: false })

  openBackupModal = () => {
    this.loadBackupsList()

    this.setState({
      isBackupModalOpen: true
    })
  }

  closeBackupModal = () =>
    this.setState({
      isBackupModalOpen: false
    })

  openLogoutModal = () => {
    this.setState({
      isLogoutModal: true
    })
  }

  closeLogoutModal = () => {
    this.setState({
      isLogoutModalOpen: false
    })
  }

  isLoading = () =>
    this.setState({
      loading: true
    })

  isLoaded = () =>
    this.setState({
      loading: false
    })

  render() {
    const {
      loading,
      pageList,
      backupsList,
      auth,
      loginError,
      loginLengthError,

      isChooseModalOpen,
      isSaveModalOpen,
      isBackupModalOpen,
      isRestoreConfirmOpen,
      notification
    } = this.state

    if (!auth) {
      return (
        <Login
          login={this.login}
          lengthErr={loginLengthError}
          logErr={loginError}
        />
      )
    }

    return (
      <>
        {notification && (
          <div
            className={`uk-alert uk-alert-${notification.status}`}
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              zIndex: 9999,
              minWidth: '250px'
            }}
          >
            {notification.message}
          </div>
        )}

        <iframe
          ref={this.iframeRef}
          src={this.currentPage}
          style={{
            border: 'none',
            display: 'block'
          }}
        />

        <input
          ref={this.fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
        />

        <Spinner active={loading} />

        <Panel
          openChooseModal={this.openChooseModal}
          openSaveModal={this.openSaveModal}
          openBackupModal={this.openBackupModal}
          openMetaModal={this.openMetaModal}
        />

        <ConfirmModal
          isOpen={isSaveModalOpen}
          onClose={this.closeSaveModal}
          onConfirm={this.save}
          title="Сохранение"
          message="Вы действительно хотите сохранить изменения?"
          confirmText="Опубликовать"
        />

        <ChooseModal
          isOpen={isChooseModalOpen}
          onClose={this.closeChooseModal}
          data={pageList}
          redirect={this.init}
        />

        <ChooseModal
          isOpen={isBackupModalOpen}
          onClose={this.closeBackupModal}
          data={backupsList}
          redirect={this.restoreBackup}
        />

        <EditorMeta
          isOpen={this.state.isMetaModalOpen}
          onClose={this.closeMetaModal}
          virtualDom={this.virtualDom}
        />

        <ConfirmModal
          isOpen={isRestoreConfirmOpen}
          onClose={() =>
            this.setState({
              isRestoreConfirmOpen: false,
              selectedBackup: null
            })
          }
          onConfirm={this.doRestoreBackup}
          title="Восстановление"
          message="Вы действительно хотите восстановить страницу из этой резервной копии? Все несохраненные данные будут потеряны."
          confirmText="Восстановить"
        />

        <ConfirmModal
          isOpen={this.state.isLogoutModalOpen}
          onClose={this.closeLogoutModal}
          onConfirm={this.logout}
          title="Выход"
          message="Вы действительно хотите выйти?"
          confirmText="Выйти"
        />
      </>
    )
  }
}
