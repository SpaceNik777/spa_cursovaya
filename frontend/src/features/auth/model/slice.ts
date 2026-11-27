import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '@entities/user';
import { getToken } from '@shared/lib/token';

interface AuthState {
  user: User | null;
  token: string | null;
}

interface LoggedInPayload {
  user: User;
  token: string;
}

const initialState: AuthState = {
  user: null,
  token: getToken(),
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    userLoggedIn(state, action: PayloadAction<LoggedInPayload>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    userLoggedOut(state) {
      state.user = null;
      state.token = null;
    },
  },
});

export const { userLoggedIn, userUpdated, userLoggedOut } = authSlice.actions;

export default authSlice.reducer;
