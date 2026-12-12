
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import productsReducer from "../features/products/productsSlice";
import billingReducer from "../features/billing/billingSlice";
import inventoryReducer from "../features/inventory/inventorySlice";
import salesReducer from "../features/sales/salesSlice";
import customersReducer from "../features/customers/customersSlice";
import expensesReducer from "../features/expenses/expensesSlice";
import settingsReducer from "../features/settings/settingsSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    billing: billingReducer,
    inventory: inventoryReducer,
    sales: salesReducer,
    customers: customersReducer,
    expenses: expensesReducer,
    settings: settingsReducer,
  },
});

export default store;
