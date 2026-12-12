
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  categories: [],
  searchQuery: "",
  selectedCategory: "all",
  loading: false,
  error: null,
};

const productsSlice = createSlice({
  name: "products",
  initialState,

  reducers: {
    setProducts: (state, action) => {
      state.items = action.payload;
    },

    setCategories: (state, action) => {
      state.categories = action.payload;
    },

    addProduct: (state, action) => {
      state.items.push(action.payload);
    },

    updateProduct: (state, action) => {
      const index = state.items.findIndex(
        (product) => product._id === action.payload._id
      );

      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload,
        };
      }
    },

    removeProduct: (state, action) => {
      state.items = state.items.filter(
        (product) => product._id !== action.payload
      );
    },

    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },

    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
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
  setProducts,
  setCategories,
  addProduct,
  updateProduct,
  removeProduct,
  setSearchQuery,
  setSelectedCategory,
  setLoading,
  setError,
} = productsSlice.actions;

export default productsSlice.reducer;
