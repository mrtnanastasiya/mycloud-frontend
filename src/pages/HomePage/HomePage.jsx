// src/pages/HomePage/HomePage.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import './HomePage.css' 

const HomePage = () => {
  return (
    <div className="home">
      <div className="home__content">
        <h1 className="home__title">My Cloud</h1>
        <p className="home__subtitle">Надежное облачное хранилище для ваших файлов</p>
        
        <div className="home__features">
          <div className="home__feature">
            <h3>🔒 Безопасность</h3>
            <p>Все файлы защищены и доступны только вам</p>
          </div>
          <div className="home__feature">
            <h3>☁️ Доступ отовсюду</h3>
            <p>Работайте с файлами с любого устройства</p>
          </div>
          <div className="home__feature">
            <h3>📁 Удобное управление</h3>
            <p>Организуйте файлы с помощью папок и меток</p>
          </div>
          <div className="home__feature">
            <h3> ⚡ Быстрая загрузка</h3>
            <p>Высокая скорость загрузки данных</p>
          </div>
        </div>
        
        <div className="home__cta">
          <Link to="/register" className="home__button home__button--primary">
            Создать аккаунт
          </Link>
          <Link to="/login" className="home__button home__button--secondary">
            Войти в систему
          </Link>
        </div>
        
        <p className="home__footer">
          Уже есть аккаунт? <Link to="/login" className="home__link">Войдите здесь</Link>
        </p>
      </div>
    </div>
  )
}

export default HomePage

