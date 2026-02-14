const app = require('./app');

const PORT = process.env.PORT || 5000;

// Start server only in development (Vercel uses the exported app directly)
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

module.exports = app;