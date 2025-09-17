import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tokens: {
    access: null,
    refresh: null,
  },
  user: {
    email: null,
    role: null,
    name: null,
    id: null,
    department: null,
    departmentId: null
  },
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { tokens, user } = action.payload;
      state.tokens.access = tokens.access;
      state.tokens.refresh = tokens.refresh;
      state.user.role = user.role;
      state.user.email = user.personal_email;
      state.user.name = user.name;
      state.user.id = user.id;
      state.user.department = user.department;
      state.user.departmentId = user.department_id;
    },

    logout: (state) => {
      return initialState;
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;
