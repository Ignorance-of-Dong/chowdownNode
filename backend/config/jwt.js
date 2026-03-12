module.exports = {
  secret: process.env.JWT_SECRET || 'family-meal-secret-key',
  expiresIn: '7d'
};
