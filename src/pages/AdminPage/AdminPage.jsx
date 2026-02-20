// src/pages/AdminPage/AdminPage.jsx
import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import './AdminPage.css'

const AdminPage = () => {
  const [users, setUsers] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({ 
    full_name: '', 
    is_admin: false 
  })
  const [error, setError] = useState(null)
  const isAdmin = useSelector(state => state.auth.isAdmin)
  const navigate = useNavigate()

  async function fetchUsers() {
    try {
      const response = await api.get('/admin/users/')
      setUsers(response.data)
    } catch (error) {
      setError('Ошибка загрузки списка пользователей')
      console.error(error)
    }
  }

  useEffect(() => {
    if (isAdmin) {
      fetchUsers()
    }
  }, [isAdmin])

  const handleDelete = async (userId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя?')) return
    
    try {
      await api.delete(`/admin/users/${userId}/`)
      fetchUsers() 
    } catch (error) {
      setError('Ошибка удаления пользователя')
      console.error(error)
    }
  }

  const handleEdit = (user) => {
    setEditingId(user.id)
    setEditData({ 
      full_name: user.full_name || '', 
      is_admin: user.is_admin 
    })
  }

  const handleSave = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/`, editData)
      setEditingId(null)
      fetchUsers() 
    } catch (error) {
      setError('Ошибка обновления пользователя')
      console.error(error)
    }
  }

  // Проверка прав доступа
  if (!isAdmin) {
    return (
      <div className="admin">
        <div className="admin__error-box admin__access-denied">
          <h2>Доступ запрещен</h2>
          <p>У вас нет прав администратора для просмотра этой страницы</p>
        </div>
      </div>
    )
  }

  return (
    <div className="admin">
      <h1 className="admin__title">Административная панель</h1>
      
      {error && <div className="admin__error-box">{error}</div>}
      
      <div className="admin__table-container">
        <table className="admin__table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Логин</th>
              <th>Email</th>
              <th>Полное имя</th>
              <th>Админ</th>
              <th>Файлов</th>
              <th>Размер (байт)</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>
                  {editingId === user.id ? (
                    <input
                      type="text"
                      value={editData.full_name}
                      onChange={(e) => setEditData({...editData, full_name: e.target.value})}
                      className="admin__input"
                    />
                  ) : (
                    user.full_name || '-'
                  )}
                </td>
                <td>
                  {editingId === user.id ? (
                    <input
                      type="checkbox"
                      checked={editData.is_admin}
                      onChange={(e) => setEditData({...editData, is_admin: e.target.checked})}
                    />
                  ) : (
                    user.is_admin ? '✓' : '-'
                  )}
                </td>
                <td>{user.files_count || 0}</td>
                <td>{user.total_storage_used || 0}</td>
                <td>
                  <button 
                    onClick={() => navigate(`/files?user_id=${user.id}`)} 
                    className="admin__button admin__button--files"
                  >
                    Файлы
                  </button>
                  {editingId === user.id ? (
                    <>
                      <button 
                        onClick={() => handleSave(user.id)} 
                        className="admin__button admin__button--save"
                        title="Сохранить"
                      >
                        💾
                      </button>
                      <button 
                        onClick={() => setEditingId(null)} 
                        className="admin__button admin__button--cancel"
                        title="Отменить"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => handleEdit(user)} 
                        className="admin__button admin__button--edit"
                        title="Редактировать"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleDelete(user.id)} 
                        className="admin__button admin__button--delete"
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminPage

