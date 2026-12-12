
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  selectedCustomer: null,
  transactions: [],
  loading: false,
  error: null,
};

const customersSlice = createSlice({
  name: "customers",
  initialState,

  reducers: {
    setCustomers: (state, action) => {
      state.items = action.payload;
    },

    setSelectedCustomer: (state, action) => {
      state.selectedCustomer = action.payload;
    },

    setCustomerTransactions: (state, action) => {
      state.transactions = action.payload;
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
  setCustomers,
  setSelectedCustomer,
  setCustomerTransactions,
  setLoading,
  setError,
} = customersSlice.actions;

export default customersSlice.reducer;
