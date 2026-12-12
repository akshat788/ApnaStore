
import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { setOnlineStatus } from "../features/settings/settingsSlice";

function useNetworkStatus() {
  const dispatch = useDispatch();

  useEffect(() => {
    const updateNetworkStatus = () => {
      dispatch(setOnlineStatus(navigator.onLine));
    };

    updateNetworkStatus();

    window.addEventListener(
      "online",
      updateNetworkStatus
    );

    window.addEventListener(
      "offline",
      updateNetworkStatus
    );

    return () => {
      window.removeEventListener(
        "online",
        updateNetworkStatus
      );

      window.removeEventListener(
        "offline",
        updateNetworkStatus
      );
    };
  }, [dispatch]);
}

export default useNetworkStatus;
