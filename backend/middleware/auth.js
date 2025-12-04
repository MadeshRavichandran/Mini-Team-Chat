const jwt = require('jsonwebtoken');

const cookieName = process.env.COOKIE_NAME || 'mini_chat_token';

function verifyTokenFromReq(req) {
  const token = req.cookies?.[cookieName] || null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload;
  } catch (e) {
    return null;
  }
}

function requireAuth(req, res, next) {
  const payload = verifyTokenFromReq(req);
  if (!payload) return res.status(401).json({ error: 'Unauthorized' });
  req.user = payload;
  next();
}

module.exports = { verifyTokenFromReq, requireAuth, cookieName };
