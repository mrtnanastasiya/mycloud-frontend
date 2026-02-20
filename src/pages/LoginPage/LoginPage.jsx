// src/pages/LoginPage/LoginPage.jsx
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { loginUser, clearError } from '../../store/authSlice'
import './LoginPage.css'

const LoginPage = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [error, setError] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector(state => state.auth)

  const handleChange = (e) => {
    setCredentials(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (error) setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    
    try {
      const result = await dispatch(loginUser(credentials)).unwrap()
      
      // Редирект в зависимости от прав
      if (result.is_admin) {
        navigate('/admin')
      } else {
        navigate('/files')
      }
    } catch (err) {
      setError(err.error || 'Неверный логин или пароль')
    }
  }

  return (
    <div className="login">
      <div className="login__card">
        <h1 className="login__title">Вход в систему</h1>
        <p className="login__subtitle">Введите ваши учетные данные</p>
        
        {error && <div className="login__error-box">{error}</div>}
        
        <form onSubmit={handleSubmit} className="login__form">
          <div className="login__form-group">
            <label className="login__label">Логин</label>
            <input
              type="text"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              required
              className="login__input"
              placeholder="ivan_ivanov"
            />
          </div>
          
          <div className="login__form-group">
            <label className="login__label">Пароль</label>
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
              className="login__input"
              placeholder="••••••••"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="login__submit-button"
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        
        <p className="login__footer-text">
          Нет аккаунта? <a href="/register" className="login__link">Зарегистрироваться</a>
        </p>
      </div>
    </div>
  )
}

export default LoginPage

