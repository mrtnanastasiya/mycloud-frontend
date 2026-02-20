// src/services/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// Функция для получения токена из куки браузера
const getCsrfToken = () => {
  const name = 'csrftoken='
  const cookies = document.cookie.split(';')
  
  for (let cookie of cookies) {
    cookie = cookie.trim()
    if (cookie.startsWith(name)) {
      return cookie.substring(name.length)
    }
  }
  return ''
}

// Автоматически добавляем заголовок X-CSRFToken для изменяющих запросов
api.interceptors.request.use(config => {
  const csrfToken = getCsrfToken()
  
  if (csrfToken && ['post', 'put', 'patch', 'delete'].includes(config.method.toLowerCase())) {
    config.headers['X-CSRFToken'] = csrfToken
  }
  
  return config
})

export default api  

