const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const routes = require('./routes');
const { errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger for development environment
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Mount routing hub
app.use('/api', routes);

// Base route fallback for 404
app.use((req, res, next) => {
  res.status(404).json({
    ok: false,
    error: `No se encuentra la ruta solicitada: ${req.originalUrl}`
  });
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
