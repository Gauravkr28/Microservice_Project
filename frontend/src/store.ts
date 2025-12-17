import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import resourceReducer from './features/resourceSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    resources: resourceReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
