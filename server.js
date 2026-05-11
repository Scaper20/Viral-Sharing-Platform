require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

/**
 * Start the server and connect to database.
 */
const startServer = async () => {
  const PORT = process.env.PORT || 5000;

  // Connect to Database
  await connectDB();

  // Listen for requests
  const server = app.listen(PORT, () => {
    console.log(`\x1b[32m%s\x1b[0m`, `✔ Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err, promise) => {
    console.log(`\x1b[31m%s\x1b[0m`, `✘ Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
  });
};

startServer();
