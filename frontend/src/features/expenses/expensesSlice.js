
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  totalExpensesPaise: 0,
  loading: false,
  error: null,
};

const expensesSlice = createSlice({
  name: "expenses",
  initialState,

  reducers: {
    setExpenses: (state, action) => {
      state.items = action.payload;
    },

    setTotalExpenses: (state, action) => {
      state.totalExpensesPaise = action.payload;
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
  setExpenses,
  setTotalExpenses,
  setLoading,
  setError,
} = expensesSlice.actions;

export default expensesSlice.reducer;
