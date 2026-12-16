
export const getApiError = (error) => {
  if (error?.code === "ERR_CANCELED") {
    return {
      statusCode: 0,
      message: "Request cancelled.",
      errors: [],
      isNetworkError: false,
      isCancelled: true,
    };
  }

  if (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  ) {
    return {
      statusCode: 0,
      message: "Request timed out. Please try again.",
      errors: [],
      isNetworkError: true,
    };
  }

  if (error?.response) {
    const { status, data } = error.response;

    return {
      statusCode: status,
      message:
        typeof data?.message === "string"
          ? data.message
          : "Something went wrong.",
      errors: Array.isArray(data?.errors)
        ? data.errors
        : [],
      isNetworkError: false,
    };
  }

  if (error?.request) {
    return {
      statusCode: 0,
      message:
        "Unable to connect to the server. Please check your connection.",
      errors: [],
      isNetworkError: true,
    };
  }

  return {
    statusCode: 0,
    message:
      error?.message ||
      "An unexpected error occurred.",
    errors: [],
    isNetworkError: false,
  };
};

export default getApiError;
