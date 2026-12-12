
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Button,
  Divider,
} from "@mui/material";

import { useDispatch, useSelector } from "react-redux";

import {
  addToCart,
  clearBill,
  selectCart,
  selectTotalPaise,
} from "../../features/billing/billingSlice";

function ReduxTest() {
  const dispatch = useDispatch();

  const cart = useSelector(selectCart);
  const totalPaise = useSelector(selectTotalPaise);

  const handleAddItem = () => {
    dispatch(
      addToCart({
        cartItemId: crypto.randomUUID(),
        productId: "test-sugar",
        name: "Sugar",
        quantity: 500,
        unit: "g",
        lineTotalPaise: 2300,
      })
    );
  };

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h5">
            Redux Store Test
          </Typography>

          <Typography color="text.secondary">
            Sample item: Sugar (500 g) - ₹23
          </Typography>

          <Divider />

          <Typography>
            Items in cart: {cart.length}
          </Typography>

          <Typography
            variant="h4"
            color="primary.dark"
          >
            Total: ₹{(totalPaise / 100).toFixed(2)}
          </Typography>

          <Button
            variant="contained"
            onClick={handleAddItem}
          >
            Add Test Item
          </Button>

          <Button
            variant="outlined"
            onClick={() => dispatch(clearBill())}
          >
            Clear Bill
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default ReduxTest;
