const jwt = require('jsonwebtoken');
const jwksRsa = require('jwks-rsa');

const SUPABASE_URL = process.env.SUPABASE_URL;

if (!SUPABASE_URL) {
  console.error('ERROR: SUPABASE_URL is not set. Cannot configure JWT verification.');
  process.exit(1);
}

const jwksClient = jwksRsa({
  jwksUri: `${SUPABASE_URL}/auth/v1/.well-known/jwks.json`,
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 5,
});

function getKey(header, callback) {
  jwksClient.getSigningKey(header.kid, (err, key) => {
    if (err) {
      return callback(err);
    }
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'unauthorized',
      message: 'Invalid or expired token.',
    });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, getKey, { algorithms: ['RS256', 'ES256'] }, (err, decoded) => {
    if (err) {
      return res.status(401).json({
        error: 'unauthorized',
        message: 'Invalid or expired token.',
      });
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email || '',
    };
    next();
  });
}

module.exports = auth;
