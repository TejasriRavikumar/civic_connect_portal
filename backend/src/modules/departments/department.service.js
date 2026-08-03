const prisma = require("../../config/db");

async function listDepartments() {
  return prisma.department.findMany({
    orderBy: { name: "asc" },
  });
}

module.exports = { listDepartments };