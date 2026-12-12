
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cart: [],
  customer: null,
  discountPaise: 0,
  paymentMethod: "cash",
  notes: "",
};

const billingSlice = createSlice({
  name: "billing",
  initialState,

  reducers: {
    addToCart: (state, action) => {
      state.cart.push(action.payload);
    },

    removeFromCart: (state, action) => {
      state.cart = state.cart.filter(
        (item) => item.cartItemId !== action.payload
      );
    },

    updateCartItem: (state, action) => {
      const index = state.cart.findIndex(
        (item) =>
          item.cartItemId === action.payload.cartItemId
      );

      if (index !== -1) {
        state.cart[index] = {
          ...state.cart[index],
          ...action.payload,
        };
      }
    },

    setCustomer: (state, action) => {
      state.customer = action.payload;
    },

    setDiscount: (state, action) => {
      const value = action.payload;

      if (Number.isSafeInteger(value) && value >= 0) {
        state.discountPaise = value;
      }
    },

    setPaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
    },

    setNotes: (state, action) => {
      state.notes = action.payload;
    },

    clearBill: () => initialState,
  },
});

export const {
  addToCart,
  removeFromCart,
  updateCartItem,
  setCustomer,
  setDiscount,
  setPaymentMethod,
  setNotes,
  clearBill,
} = billingSlice.actions;

export const selectCart = (state) => state.billing.cart;

export const selectSubtotalPaise = (state) =>
  state.billing.cart.reduce(
    (total, item) => total + item.lineTotalPaise,
    0
  );

export const selectTotalPaise = (state) =>
  Math.max(
    0,
    selectSubtotalPaise(state) -
      state.billing.discountPaise
  );

export default billingSlice.reducer;
