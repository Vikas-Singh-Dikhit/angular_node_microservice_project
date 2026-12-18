const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { authenticateToken, authorizeRole } = require("../middlewares/authMiddleware");

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("authenticateToken returns 401 when Authorization header is missing", () => {
  const req = { headers: {} };
  const res = createMockRes();
  let nextCalled = false;

  authenticateToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("authenticateToken returns 403 for an invalid bearer token", () => {
  const req = { headers: { authorization: "Bearer invalid.token.value" } };
  const res = createMockRes();
  let nextCalled = false;

  authenticateToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.success, false);
});

test("authenticateToken injects identity headers and calls next for valid JWT", () => {
  const secret = process.env.JWT_SECRET || "mysecretkey";
  const token = jwt.sign({ userId: "u123", role: "admin", email: "dev@example.com" }, secret);
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = createMockRes();
  let nextCalled = false;

  authenticateToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.userId, "u123");
  assert.equal(req.headers["x-user-id"], "u123");
  assert.equal(req.headers["x-user-role"], "admin");
  assert.equal(req.headers["x-user-email"], "dev@example.com");
});

test("authorizeRole blocks mismatched role with 403 and allows matching role", () => {
  const guard = authorizeRole("admin");

  const deniedReq = { user: { role: "user" } };
  const deniedRes = createMockRes();
  let deniedNext = false;
  guard(deniedReq, deniedRes, () => {
    deniedNext = true;
  });
  assert.equal(deniedNext, false);
  assert.equal(deniedRes.statusCode, 403);

  const okReq = { user: { role: "admin" } };
  const okRes = createMockRes();
  let okNext = false;
  guard(okReq, okRes, () => {
    okNext = true;
  });
  assert.equal(okNext, true);
});
