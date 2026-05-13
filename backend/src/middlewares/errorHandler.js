export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
    // Mostra a stack de erro apenas em ambiente de desenvolvimento
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};