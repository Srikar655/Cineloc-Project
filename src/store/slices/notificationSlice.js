import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/notifications/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/notifications/unread-count/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const markNotificationsRead = createAsyncThunk(
  'notifications/markRead',
  async ({ ids, markAll }, { rejectWithValue }) => {
    try {
      await api.post('/notifications/mark-read/', { ids, mark_all: markAll });
      return { ids, markAll };
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    list: [],
    unreadCount: 0,
    isLoading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.list = action.payload.results || action.payload;
      });

    builder
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.unread_count;
      });

    builder
      .addCase(markNotificationsRead.fulfilled, (state, action) => {
        const { ids, markAll } = action.payload;
        if (markAll) {
          state.list = state.list.map(n => ({ ...n, is_read: true }));
          state.unreadCount = 0;
        } else if (ids) {
          state.list = state.list.map(n =>
            ids.includes(n.id) ? { ...n, is_read: true } : n
          );
          state.unreadCount = Math.max(0, state.unreadCount - ids.length);
        }
      });
  },
});

export default notificationSlice.reducer;
