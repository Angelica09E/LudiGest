import { useState } from 'react'
import logo from '../assets/logo.png'

export function LoginScreen({ error, onSubmit }) {
  const [form, setForm] = useState({ username: '', password: '' })

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <img className="login-brand__logo" src={logo} alt="Logo de LudiGest" />
        </div>
        <h2> Login LudiGest</h2>
        <div className="login-actions">
          <input
            className="form-input"
            placeholder="Usuario"
            value={form.username}
            onChange={(event) =>
              setForm((current) => ({ ...current, username: event.target.value }))
            }
          />
          <input
            className="form-input"
            placeholder="Contrasena"
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
          />
          <button className="btn btn-primary" onClick={() => onSubmit(form)}>
            Ingresar
          </button>
        </div>
        {error ? <p className="login-error">{error}</p> : null}
      </div>
    </div>
  )
}
