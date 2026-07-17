// Simple API-key based admin auth.
// Send header:  x-admin-key: YOUR_SECRET_KEY
// Set the real secret in your .env file as ADMIN_API_KEY.

module.exports = function requireAdmin(req, res, next) {
  const key = req.header('x-admin-key');
  if (!key || key !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized — invalid or missing admin key' });
  }
  next();
};
