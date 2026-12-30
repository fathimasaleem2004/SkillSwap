import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  profile: null,
  loading: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
    },

    clearProfile: (state) => {
      state.profile = null;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setProfile,
  clearProfile,
  setLoading,
} = userSlice.actions;

export default userSlice.reducer;