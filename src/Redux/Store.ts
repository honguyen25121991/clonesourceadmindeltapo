import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './Slide';
import GetData from './GetData';

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    getData: GetData,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
