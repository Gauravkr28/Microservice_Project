import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

interface ResourceState {
  resources: any[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: ResourceState = {
  resources: [],
  status: 'idle',
};

export const fetchResources = createAsyncThunk('resources/fetchAll', async () => {
  const response = await api.get('/resource_service');
  return response.data;
});

const resourceSlice = createSlice({
  name: 'resources',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchResources.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.resources = action.payload;
      })
      .addCase(fetchResources.rejected, (state) => {
        state.status = 'failed';
      });
  },
});

export default resourceSlice.reducer;
