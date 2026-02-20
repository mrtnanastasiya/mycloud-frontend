// src/pages/FilesPage/FilesPage.jsx
import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import './FilesPage.css'

const FilesPage = () => {
  // Состояния компонента
  const [files, setFiles] = useState([])          // Список файлов для отображения
  const [uploading, setUploading] = useState(false) // Флаг загрузки файла
  const [comment, setComment] = useState('')       // Комментарий к загружаемому файлу
  const [error, setError] = useState(null)          // Сообщение об ошибке
  // Состояния для редактирования прямо в таблице
  const [editingField, setEditingField] = useState(null) // null, 'name-5', 'comment-5'
  const [editValue, setEditValue] = useState('')         // Текущее значение редактирования
  
  // Данные из хранилища Redux
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated)
  const isAdmin = useSelector(state => state.auth.isAdmin)
  
  // Хуки навигации
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  
  // Получаем user_id напрямую из параметров URL (без локального состояния!)
  const userIdFromUrl = searchParams.get('user_id')
  const selectedUserId = userIdFromUrl && isAdmin ? parseInt(userIdFromUrl, 10) : null

  // ============ ЗАГРУЗКА ФАЙЛОВ ============
  const fetchFiles = async () => {
    if (!isAuthenticated) return

    try {
      let url = '/files/'
      
      // Добавляем параметр ТОЛЬКО если админ просматривает чужие файлы
      if (selectedUserId && !isNaN(selectedUserId)) {
        url += `?user_id=${selectedUserId}`
      }

      const response = await api.get(url)
      setFiles(response.data)
      setError(null)
      
    } catch (error) {
      setError('Ошибка загрузки файлов')
      console.error('Ошибка при загрузке файлов:', error)
      setFiles([])
    }
  }

  // Загружаем файлы при изменении условий
  useEffect(() => {
    fetchFiles()
  }, [isAuthenticated, isAdmin, searchParams]) // ← searchParams вместо selectedUserId

  // ============ ОБРАБОТЧИКИ ДЕЙСТВИЙ ============
  
  // Загрузка нового файла
  const handleFileUpload = async (e) => {
    e.preventDefault()
    const fileInput = e.target.elements.fileInput
    const file = fileInput.files[0]
    
    if (!file) return
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('comment', comment)
    
    // Передаём user_id если админ загружает файл для другого пользователя
    if (selectedUserId && isAdmin) {
      formData.append('user_id', selectedUserId)
    }
    
    setUploading(true)
    try {
      await api.post('/files/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setComment('')
      fileInput.value = ''
      fetchFiles()
    } catch (error) {
      setError('Ошибка загрузки файла')
      console.error(error)
    } finally {
      setUploading(false)
    }
  }

  // Удаление файла
  const handleDelete = async (fileId) => {
    if (!window.confirm('Вы уверены, что хотите удалить файл?')) return
    
    // Простая функция получения CSRF токена из куки
    const getCsrfToken = () => {
      const name = 'csrftoken='
      return document.cookie.split(';')
        .map(c => c.trim())
        .find(c => c.startsWith(name))
        ?.substring(name.length) || ''
    }

    try {
      const response = await fetch(`/api/files/${fileId}/`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'X-CSRFToken': getCsrfToken()
        }
      })

      // Статус 204 = успешное удаление без тела ответа
      if (response.status === 204 || response.ok) {
        fetchFiles()
      } else {
        // Получаем понятное сообщение об ошибке от бэкенда
        let errorMessage = 'Ошибка удаления файла'
        
        // Пытаемся получить сообщение об ошибке из ответа
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.message || errorMessage
        } catch (e) {
          // Если нет тела ответа, используем статус
          errorMessage = `Ошибка ${response.status}`
        }
        
        throw new Error(errorMessage)
      }
    } catch (error) {
      // Показываем понятное сообщение пользователю
      setError(error.message || 'Ошибка удаления файла')
      console.error('Ошибка удаления файла:', error)
    }
  }

  // Скачивание файла
  const handleDownload = (fileId) => {
    // Находим файл по ID в списке загруженных файлов
    const file = files.find(f => f.id === fileId)
    
    const link = document.createElement('a')
    link.href = `/api/files/${fileId}/download/`
    
    // Используем оригинальное имя файла из данных, если найден
    if (file && file.original_name) {
      link.download = file.original_name
    } else {
      link.download = ''
    }
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    console.log(`Запрошено скачивание файла ID: ${fileId}`)
  }

  // Копирование публичной ссылки
  const handleCopyLink = (downloadUrl) => {
    navigator.clipboard.writeText(`${window.location.origin}${downloadUrl}`)
      .then(() => alert('Ссылка скопирована в буфер обмена!'))
      .catch(err => {
        console.error('Ошибка копирования:', err)
        alert('Не удалось скопировать ссылку')
      })
  }

  // Начало редактирования поля
  const startEditing = (fieldId, value) => {
    setEditingField(fieldId)
    setEditValue(value || '')
  }

  // Сохранение изменений
  const saveEdit = async (fileId, field) => {
    // Разрешаем пустой комментарий, но не пустое имя файла
    if (field === 'name' && !editValue.trim()) {
      setError('Имя файла не может быть пустым')
      return
    }

    try {
      // Формируем данные для обновления
      const updateData = {}
      if (field === 'name') {
        updateData.original_name = editValue.trim()
      } else if (field === 'comment') {
        updateData.comment = editValue.trim()
      }

      await api.patch(`/files/${fileId}/`, updateData)
      setEditingField(null)
      setEditValue('')
      fetchFiles() // Обновляем список
    } catch (error) {
      setError(`Ошибка сохранения ${field === 'name' ? 'имени' : 'комментария'}`)
      console.error(error)
    }
  }

  // Обработка нажатия клавиши
  const handleKeyPress = (e, fileId, field) => {
    if (e.key === 'Enter') {
      saveEdit(fileId, field)
    } else if (e.key === 'Escape') {
      setEditingField(null) // Отмена редактирования
      setEditValue('')
    }
  }

  // ============ ЗАЩИТА ОТ НЕАВТОРИЗОВАННОГО ДОСТУПА ============
  if (!isAuthenticated) {
    return (
      <div className="files">
        <div className="files__error-box files__auth-required">
          <h2>Требуется авторизация</h2>
          <p>Пожалуйста, войдите в систему для доступа к файловому хранилищу</p>
        </div>
      </div>
    )
  }

  // ============ РЕНДЕР СТРАНИЦЫ ============
  return (
    <div className="files">
      <h1 className="files__title">Файловое хранилище</h1>
      
      {/* Уведомление для админа при просмотре чужих файлов */}
      {isAdmin && selectedUserId && !isNaN(selectedUserId) && (
        <div className="files__admin-notice">
          <span>📁 Просмотр файлов пользователя ID: {selectedUserId}</span>
          <button 
            onClick={() => navigate('/admin')} 
            className="files__button files__button--back"
          >
            ← Назад к списку пользователей
          </button>
        </div>
      )}
      
      {error && <div className="files__error-box">{error}</div>}
      
      <div className="files__upload-box">
        <h3 className="files__upload-title">
          {selectedUserId && !isNaN(selectedUserId)
            ? `Загрузить файл для пользователя ${selectedUserId}` 
            : 'Загрузить новый файл'
          }
        </h3>
        <form onSubmit={handleFileUpload} className="files__upload-form">
          <input 
            type="file" 
            name="fileInput" 
            required 
            className="files__file-input"
          />
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Комментарий (необязательно)"
            className="files__input"
          />
          <button 
            type="submit" 
            disabled={uploading}
            className="files__button files__upload-button"
          >
            {uploading ? 'Загрузка...' : 'Загрузить файл'}
          </button>
        </form>
      </div>
      
      <div className="files__table-container">
        <table className="files__table">
          <thead>
            <tr>
              <th>Имя файла</th>
              <th>Комментарий</th>
              <th>Размер (байт)</th>
              <th>Загружен</th>
              <th>Скачан</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {files.map(file => (
              <tr key={file.id}>
                {/* Редактируемая ячейка имени файла */}
                <td 
                  onClick={() => startEditing(`name-${file.id}`, file.original_name)}
                  className={`files__editable ${editingField === `name-${file.id}` ? 'files__editable--active' : ''}`}
                  title="Кликните для редактирования имени"
                >
                  {editingField === `name-${file.id}` ? (
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={() => saveEdit(file.id, 'name')}
                      onKeyPress={(e) => handleKeyPress(e, file.id, 'name')}
                      autoFocus
                      className="files__inline-input"
                    />
                  ) : (
                    file.original_name
                  )}
                </td>
                
                {/* Редактируемая ячейка комментария */}
                <td 
                  onClick={() => startEditing(`comment-${file.id}`, file.comment)}
                  className={`files__editable ${editingField === `comment-${file.id}` ? 'files__editable--active' : ''}`}
                  title="Кликните для редактирования комментария"
                >
                  {editingField === `comment-${file.id}` ? (
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={() => saveEdit(file.id, 'comment')}
                      onKeyPress={(e) => handleKeyPress(e, file.id, 'comment')}
                      autoFocus
                      className="files__inline-input"
                    />
                  ) : (
                    file.comment || <span className="files__empty-comment">—</span>
                  )}
                </td>
                
                <td className="files__size">{file.size.toLocaleString()}</td>
                <td className="files__date">{new Date(file.uploaded_at).toLocaleDateString()}</td>
                <td className="files__date">{file.last_downloaded_at ? new Date(file.last_downloaded_at).toLocaleDateString() : '-'}</td>
                <td>
                  <button 
                    onClick={() => handleDownload(file.id)} 
                    className="files__button-small files__button-small--download"
                    title="Скачать файл"
                  >
                    ⬇️ Скачать
                  </button>
                  <button 
                    onClick={() => handleCopyLink(file.download_url)} 
                    className="files__button-small files__button-small--link"
                    title="Копировать публичную ссылку"
                  >
                    🔗 Ссылка
                  </button>
                  <button 
                    onClick={() => handleDelete(file.id)} 
                    className="files__button-small files__button-small--delete"
                    title="Удалить файл"
                  >
                    🗑️ Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {files.length === 0 && (
          <div className="files__empty-state">
            <p>
              {selectedUserId && !isNaN(selectedUserId)
                ? `У пользователя ID ${selectedUserId} пока нет файлов`
                : 'В вашем хранилище пока нет файлов'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default FilesPage




