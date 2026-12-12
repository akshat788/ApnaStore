
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  storeName: "ApnaStore",
  currency: "INR",
  sidebarOpen: false,
  isOnline: navigator.onLine,
  syncStatus: "idle",
  pendingSyncCount: 0,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,

  reducers: {
    setStoreName: (state, action) => {
      state.storeName = action.payload;
    },

    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },

    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },

    setOnlineStatus: (state, action) => {
      state.isOnline = action.payload;
    },

    setSyncStatus: (state, action) => {
      state.syncStatus = action.payload;
    },

    setPendingSyncCount: (state, action) => {
      state.pendingSyncCount = action.payload;
    },
  },
});

export const {
  setStoreName,
  toggleSidebar,
  setSidebarOpen,
  setOnlineStatus,
  setSyncStatus,
  setPendingSyncCount,
} = settingsSlice.actions;

export default settingsSlice.reducer;
