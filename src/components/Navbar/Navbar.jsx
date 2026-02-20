// src/components/Navbar/Navbar.jsx
import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from '../../store/authSlice'
import './Navbar.css'

const Navbar = () => {
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated)
  const isAdmin = useSelector(state => state.auth.isAdmin)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap()
      navigate('/')
    } catch (error) {
      console.error('Logout error:', error)
      navigate('/')
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar__container">
        <Link to="/" className="navbar__logo">My Cloud</Link>
        
        <div className="navbar__links">
          {isAuthenticated ? (
            <>
              {isAdmin && <Link to="/admin" className="navbar__link">Админка</Link>}
              <Link to="/files" className="navbar__link">Мои файлы</Link>
              <button onClick={handleLogout} className="navbar__button">Выход</button>
            </>
          ) : (
            <>
              <Link to="/register" className="navbar__link">Регистрация</Link>
              <Link to="/login" className="navbar__link">Вход</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar

