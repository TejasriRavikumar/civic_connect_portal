const prisma = require("../../config/db");
const { hashPassword, comparePassword } = require("../../utils/hash");
const { signToken } = require("../../utils/jwt");

async function register({ name, email, password, role, preferredLang, phone, departmentId }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error("Email already registered");
    err.statusCode = 409;
    throw err;
  }

  const hashed = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed,
      role: role || "CITIZEN",
      preferredLang: preferredLang || "en",
      phone,
      departmentId: role === "AUTHORITY" ? departmentId : null,
    },
  });

  const token = signToken({ id: user.id, role: user.role, departmentId: user.departmentId });
  return { user: sanitize(user), token };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }

  const match = await comparePassword(password, user.password);
  if (!match) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }

  const token = signToken({ id: user.id, role: user.role, departmentId: user.departmentId });
  return { user: sanitize(user), token };
}

function sanitize(user) {
  const { password, ...rest } = user;
  return rest;
}

module.exports = { register, login };