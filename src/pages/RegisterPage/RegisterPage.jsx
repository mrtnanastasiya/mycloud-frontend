// src/pages/RegisterPage/RegisterPage.jsx
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { registerUser, clearError } from '../../store/authSlice'
import './RegisterPage.css' 

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    full_name: ''
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector(state => state.auth)

  // Валидация на фронтенде
  const validate = () => {
    const newErrors = {}
    
    // Валидация логина
    if (!formData.username) {
      newErrors.username = 'Логин обязателен'
    } else if (!/^[a-zA-Z][a-zA-Z0-9]{3,19}$/.test(formData.username)) {
      newErrors.username = 'Только латинские буквы и цифры, первый символ — буква, 4-20 символов'
    }
    
    // Валидация пароля
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Минимум 6 символов'
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Нужна заглавная буква'
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = 'Нужна цифра'
    } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
      newErrors.password = 'Нужен спецсимвол'
    }
    
    // Валидация email
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Некорректный формат email'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Очищаем ошибку для этого поля
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
    
    // Очищаем серверную ошибку
    if (serverError) setServerError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    
    if (!validate()) return
    
    try {
      await dispatch(registerUser(formData)).unwrap()
      navigate('/files')
    } catch (err) {
      setServerError(err.error || 'Ошибка регистрации')
    }
  }

  return (
    <div className="register">
      <div className="register__card">
        <h1 className="register__title">Регистрация</h1>
        <p className="register__subtitle">Создайте аккаунт для доступа к облачному хранилищу</p>
        
        {serverError && <div className="register__server-error">{serverError}</div>}
        
        <form onSubmit={handleSubmit} className="register__form">
          <div className="register__form-group">
            <label className="register__label">Логин *</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={`register__input ${errors.username ? 'register__input--error' : ''}`}
              placeholder="ivanov_123"
            />
            {errors.username && <span className="register__error-text">{errors.username}</span>}
          </div>
          
          <div className="register__form-group">
            <label className="register__label">Пароль *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`register__input ${errors.password ? 'register__input--error' : ''}`}
              placeholder="••••••••"
            />
            {errors.password && <span className="register__error-text">{errors.password}</span>}
          </div>
          
          <div className="register__form-group">
            <label className="register__label">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`register__input ${errors.email ? 'register__input--error' : ''}`}
              placeholder="ivanov@example.com"
            />
            {errors.email && <span className="register__error-text">{errors.email}</span>}
          </div>
          
          <div className="register__form-group">
            <label className="register__label">Полное имя</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              className="register__input"
              placeholder="Иван Иванов"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="register__submit-button"
          >
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <p className="register__footer-text">
          Уже есть аккаунт? <a href="/login" className="register__link">Войти</a>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage

