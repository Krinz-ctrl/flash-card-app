export function errorHandler(error, req, res, next) {
  console.error("[error]", error);

  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    Number.isInteger(error?.status) && error.status >= 400
      ? error.status
      : 500;

  res.status(statusCode).json({
    success: false,
    error: error?.message || "Internal server error",
  });
}
