import app, { connectDb } from './app.js';

const { MONGODB_URI, PORT = 5000, JWT_SECRET } = process.env;

if (!MONGODB_URI) {
  console.error('✖ MONGODB_URI is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}
if (!JWT_SECRET) {
  console.error('✖ JWT_SECRET is missing. Add a long random string to .env.');
  process.exit(1);
}

connectDb()
  .then(() => {
    console.log('✔ MongoDB connected');
    app.listen(PORT, () => console.log(`✔ API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('✖ Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
