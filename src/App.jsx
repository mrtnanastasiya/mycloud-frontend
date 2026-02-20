
// src/App.jsx
import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { setAuthState } from './store/authSlice'
import api from './services/api' 
import './App.css'
import Navbar from './components/Navbar/Navbar'
import HomePage from './pages/HomePage/HomePage'
import RegisterPage from './pages/RegisterPage/RegisterPage'
import LoginPage from './pages/LoginPage/LoginPage'
import AdminPage from './pages/AdminPage/AdminPage'
import FilesPage from './pages/FilesPage/FilesPage'

function App() {
  const dispatch = useDispatch()

  // 1. Получаем CSRF токен ПЕРВЫМ делом при загрузке приложения
  useEffect(() => {
    const initCsrf = async () => {
      try {
        await api.get('/csrf/') // Устанавливает куку csrftoken
        console.log('✅ CSRF токен получен')
      } catch (error) {
        console.error('❌ Ошибка получения CSRF токена:', error)
      }
    }
    initCsrf()
  }, [])

  // 2. Проверяем аутентификацию ПОСЛЕ получения CSRF токена
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/auth/status/', {
          credentials: 'include'
        })
        
        if (response.ok) {
          const data = await response.json()
          dispatch(setAuthState({ 
            isAuthenticated: data.is_authenticated,
            isAdmin: data.is_admin,
            user: data.user
          }))
        }
      } catch (error) {
        console.error('Auth check error:', error)
        dispatch(setAuthState({ 
          isAuthenticated: false,
          isAdmin: false,
          user: null
        }))
      }
    }
    
    checkAuth()
  }, [dispatch])

  // Защита маршрутов
  const ProtectedRoute = ({ children, adminOnly = false }) => {
    const isAuthenticated = useSelector(state => state.auth.isAuthenticated)
    const isAdmin = useSelector(state => state.auth.isAdmin)

    if (!isAuthenticated) {
      return <Navigate to="/login" replace />
    }

    if (adminOnly && !isAdmin) {
      return <Navigate to="/files" replace />
    }

    return children
  }

  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="app__main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/files" 
              element={
                <ProtectedRoute>
                  <FilesPage />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
        <footer className="app__footer">
          <div className="app__footer-content">
            <p>© 2026 My Cloud. Все права защищены.</p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App

