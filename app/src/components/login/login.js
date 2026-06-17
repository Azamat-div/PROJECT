import React, { Component } from 'react'

export default class Login extends Component {
  constructor(props) {
    super(props)

    this.state = {
      pass: ''
    }
  }

  onPasswordChange = (e) => {
    this.setState({
      pass: e.target.value
    })
  }

  render() {
    const { pass } = this.state
    const { login, lengthErr, logErr } = this.props

    return (
      <div className="login-container">
        <div className="login">
          <h2 className="uk-modal-title uk-text-center">Авторизация</h2>

          <div className="uk-margin-top uk-text-lead">Пароль:</div>

          <input
            type="password"
            className="uk-input uk-margin-top"
            placeholder="Пароль"
            value={pass}
            onChange={this.onPasswordChange}
          />

          {logErr && (
            <span className="login-error">Введен неправильный пароль!</span>
          )}

          {lengthErr && (
            <span className="login-error">
              Пароль должен быть длиннее 5 символов
            </span>
          )}

          <button
            className="uk-button uk-button-primary uk-margin-top"
            type="button"
            onClick={() => login(pass)}
          >
            Вход
          </button>
        </div>
      </div>
    )
  }
}
