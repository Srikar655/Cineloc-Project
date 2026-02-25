import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchLocations = createAsyncThunk(
  'locations/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/locations/', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchLocationDetail = createAsyncThunk(
  'locations/fetchDetail',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await api.get(`/locations/${slug}/`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchLocationTypes = createAsyncThunk(
  'locations/fetchTypes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/locations/types/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchAmenities = createAsyncThunk(
  'locations/fetchAmenities',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/locations/amenities/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const locationSlice = createSlice({
  name: 'locations',
  initialState: {
    list: [],
    currentLocation: null,
    types: [],
    amenities: [],
    pagination: {
      count: 0,
      next: null,
      previous: null,
    },
    isLoading: false,
    error: null,
    filters: {
      search: '',
      city: '',
      location_type: '',
      min_price: '',
      max_price: '',
      min_rating: '',
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        search: '',
        city: '',
        location_type: '',
        min_price: '',
        max_price: '',
        min_rating: '',
      };
    },
    clearCurrentLocation: (state) => {
      state.currentLocation = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLocations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLocations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload.results || action.payload;
        state.pagination = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous,
        };
      })
      .addCase(fetchLocations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchLocationDetail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLocationDetail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentLocation = action.payload;
      })
      .addCase(fetchLocationDetail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchLocationTypes.fulfilled, (state, action) => {
        state.types = action.payload.results || action.payload;
      });

    builder
      .addCase(fetchAmenities.fulfilled, (state, action) => {
        state.amenities = action.payload.results || action.payload;
      });
  },
});

export const { setFilters, clearFilters, clearCurrentLocation } = locationSlice.actions;
export default locationSlice.reducer;
