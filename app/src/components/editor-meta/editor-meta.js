import React, { Component } from 'react'

export default class EditorMeta extends Component {
  constructor(props) {
    super(props)

    this.state = {
      meta: {
        title: '',
        keywords: '',
        description: ''
      }
    }
  }

  componentDidMount() {
    if (this.props.virtualDom) {
      this.getMeta(this.props.virtualDom)
    }
  }

  componentDidUpdate(prevProps) {
    if (
      this.props.virtualDom &&
      this.props.virtualDom !== prevProps.virtualDom
    ) {
      this.getMeta(this.props.virtualDom)
    }
  }

  getMeta(virtualDom) {
    if (!virtualDom?.head) return

    this.title =
      virtualDom.head.querySelector('title') ||
      virtualDom.head.appendChild(virtualDom.createElement('title'))

    this.keywords = virtualDom.head.querySelector('meta[name="keywords"]')

    if (!this.keywords) {
      this.keywords = virtualDom.head.appendChild(
        virtualDom.createElement('meta')
      )
      this.keywords.setAttribute('name', 'keywords')
      this.keywords.setAttribute('content', '')
    }

    this.description = virtualDom.head.querySelector('meta[name="description"]')

    if (!this.description) {
      this.description = virtualDom.head.appendChild(
        virtualDom.createElement('meta')
      )
      this.description.setAttribute('name', 'description')
      this.description.setAttribute('content', '')
    }

    this.setState({
      meta: {
        title: this.title.innerHTML || '',
        keywords: this.keywords.getAttribute('content') || '',
        description: this.description.getAttribute('content') || ''
      }
    })
  }

  applyMeta = () => {
    const { meta } = this.state

    if (!this.title) return

    this.title.innerHTML = meta.title
    this.keywords.setAttribute('content', meta.keywords)
    this.description.setAttribute('content', meta.description)

    if (this.props.onClose) {
      this.props.onClose()
    }
  }

  onValueChange = (e) => {
    const { name, value } = e.target

    this.setState((prev) => ({
      meta: {
        ...prev.meta,
        [name]: value
      }
    }))
  }

  render() {
    const { isOpen, onClose } = this.props
    const { title, keywords, description } = this.state.meta

    if (!isOpen) return null

    return (
      <div className="uk-modal uk-open" style={{ display: 'block' }}>
        <div className="uk-modal-dialog uk-modal-body">
          <h2 className="uk-modal-title">Редактирование Meta-тэгов</h2>

          <div className="uk-margin">
            <input
              name="title"
              className="uk-input"
              type="text"
              placeholder="Title"
              value={title}
              onChange={this.onValueChange}
            />
          </div>

          <div className="uk-margin">
            <textarea
              name="keywords"
              className="uk-textarea"
              rows="5"
              placeholder="Keywords"
              value={keywords}
              onChange={this.onValueChange}
            />
          </div>

          <div className="uk-margin">
            <textarea
              name="description"
              className="uk-textarea"
              rows="5"
              placeholder="Description"
              value={description}
              onChange={this.onValueChange}
            />
          </div>

          <p className="uk-text-right">
            <button
              className="uk-button uk-button-default uk-margin-small-right"
              type="button"
              onClick={onClose}
            >
              Отменить
            </button>

            <button
              className="uk-button uk-button-primary"
              type="button"
              onClick={this.applyMeta}
            >
              Применить
            </button>
          </p>
        </div>
      </div>
    )
  }
}
