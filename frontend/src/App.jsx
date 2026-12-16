
import AppRoutes from "./routes/AppRoutes";

import AuthInitializer from
  "./components/common/AuthInitializer";

function App() {
  return (
    <AuthInitializer>
      <AppRoutes />
    </AuthInitializer>
  );
}

export default App;
