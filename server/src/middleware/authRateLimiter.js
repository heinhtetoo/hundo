const crypto = require('node:crypto');

const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const { z } = require('zod');

const visitorAddressSchema = z.union([z.ipv4(), z.ipv6()]);

function hasValidOriginSecret(req) {
  const expectedSecret = process.env.ORIGIN_SECRET;
  const receivedSecret = req.get('x-origin-secret');
  if (!expectedSecret || typeof receivedSecret !== 'string') {
    return false;
  }
  const expectedBuffer = Buffer.from(expectedSecret);
  const receivedBuffer = Buffer.from(receivedSecret);
  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

function resolveVisitorAddress(req) {
  if (hasValidOriginSecret(req)) {
    const parsed = visitorAddressSchema.safeParse(req.get('x-real-ip'));
    if (parsed.success) {
      return parsed.data;
    }
  }
  return req.ip;
}

function createAuthRateLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skip: () => process.env.NODE_ENV === 'test',
    keyGenerator: (req) => ipKeyGenerator(resolveVisitorAddress(req)),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: {
        message: 'Too many requests, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
      },
    },
  });
}

module.exports = { createAuthRateLimiter };
