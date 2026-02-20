import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

// Async actions
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/register/', userData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { error: 'Ошибка регистрации' })
    }
  }
)

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/login/', credentials)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { error: 'Ошибка входа' })
    }
  }
)

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      // Используем настроенный api — он автоматически добавит X-CSRFToken!
      await api.post('/admin/logout/')
      return {}
    } catch (error) {
      return rejectWithValue(error.response?.data || { error: 'Ошибка выхода' })
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAdmin: false,
    isAuthenticated: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => { state.error = null },
    setAuthState: (state, action) => {
      state.isAuthenticated = action.payload.isAuthenticated
      state.isAdmin = action.payload.isAdmin
      state.user = action.payload.user
    }
  },
  extraReducers: (builder) => {
    // Register
    builder.addCase(registerUser.pending, (state) => { state.loading = true; state.error = null })
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.loading = false
      state.user = action.payload
      state.isAuthenticated = true
      state.isAdmin = action.payload.is_admin || false
    })
    builder.addCase(registerUser.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })
    
    // Login
    builder.addCase(loginUser.pending, (state) => { state.loading = true; state.error = null })
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false
      state.user = action.payload.user
      state.isAuthenticated = true
      state.isAdmin = action.payload.is_admin
    })
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })
    
    // Logout
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null
      state.isAdmin = false
      state.isAuthenticated = false
    })
  },
})

export const { clearError, setAuthState } = authSlice.actions
export default authSlice.reducer

