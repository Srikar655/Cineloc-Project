import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchUserBookings = createAsyncThunk(
  'bookings/fetchUserBookings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/bookings/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const createBooking = createAsyncThunk(
  'bookings/create',
  async (bookingData, { rejectWithValue }) => {
    try {
      const response = await api.post('/bookings/create/', bookingData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchBookingDetail = createAsyncThunk(
  'bookings/fetchDetail',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/bookings/${id}/`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'bookings/cancel',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/bookings/${id}/cancel/`, { reason });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const calculatePrice = createAsyncThunk(
  'bookings/calculatePrice',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post('/bookings/calculate-price/', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    list: [],
    currentBooking: null,
    priceCalculation: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    clearPriceCalculation: (state) => {
      state.priceCalculation = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserBookings.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUserBookings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload.results || action.payload;
      })
      .addCase(fetchUserBookings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    builder
      .addCase(createBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentBooking = action.payload.booking;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchBookingDetail.fulfilled, (state, action) => {
        state.currentBooking = action.payload;
      });

    builder
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const index = state.list.findIndex(b => b.id === action.payload.booking_id);
        if (index !== -1) {
          state.list[index].status = 'cancelled';
        }
      });

    builder
      .addCase(calculatePrice.fulfilled, (state, action) => {
        state.priceCalculation = action.payload;
      });
  },
});

export const { clearCurrentBooking, clearPriceCalculation, clearError } = bookingSlice.actions;
export default bookingSlice.reducer;
