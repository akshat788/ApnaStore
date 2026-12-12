
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  bills: [],
  selectedBill: null,
  summary: {
    todaySalesPaise: 0,
    totalBills: 0,
    todayProfitPaise: 0,
  },
  loading: false,
  error: null,
};

const salesSlice = createSlice({
  name: "sales",
  initialState,

  reducers: {
    setBills: (state, action) => {
      state.bills = action.payload;
    },

    setSelectedBill: (state, action) => {
      state.selectedBill = action.payload;
    },

    setSalesSummary: (state, action) => {
      state.summary = action.payload;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setBills,
  setSelectedBill,
  setSalesSummary,
  setLoading,
  setError,
} = salesSlice.actions;

export default salesSlice.reducer;
