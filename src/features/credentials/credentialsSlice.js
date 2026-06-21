import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchMockCredentials } from '../../mocks/credentialsMock';

/**
 * Async Thunk to fetch credentials.
 * It attempts to fetch from the local endpoint /api/credentials.
 * - If the Service Worker is active, it intercepts the request and responds (network-first, falling back to cache).
 * - If the Service Worker is not active (first load or during testing), the fetch fails/404s,
 *   and we catch the error to fall back gracefully to fetchMockCredentials().
 */
export const fetchCredentials = createAsyncThunk(
  'credentials/fetchCredentials',
  async (_, { rejectWithValue }) => {
    try {
      try {
        const response = await fetch('/api/credentials');
        if (response.ok) {
          const data = await response.json();
          // Standardize response format (either raw array or object with items)
          if (Array.isArray(data)) {
            return { items: data, isOfflineFallback: false, message: null };
          } else if (data && Array.isArray(data.items)) {
            return {
              items: data.items,
              isOfflineFallback: !!data.isOfflineFallback,
              message: data.message || null
            };
          }
          return { items: [], isOfflineFallback: false, message: null };
        }
      } catch (err) {
        console.info('[Redux Thunk] API request fallback to local database:', err);
      }

      // Fallback handler if api route is not available
      const mockData = await fetchMockCredentials();
      return { items: mockData, isOfflineFallback: false, message: null };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load credentials');
    }
  }
);

const credentialsSlice = createSlice({
  name: 'credentials',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    isOfflineFallback: false,
    fallbackMessage: null
  },
  reducers: {
    // Reducer to allow manual reset of status if required
    resetStatus: (state) => {
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCredentials.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCredentials.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.isOfflineFallback = action.payload.isOfflineFallback;
        state.fallbackMessage = action.payload.message;
      })
      .addCase(fetchCredentials.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  }
});

export const { resetStatus } = credentialsSlice.actions;
export default credentialsSlice.reducer;
