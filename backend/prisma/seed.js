const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const departments = [
  { name: "Municipal", region: "General" },
  { name: "Police", region: "General" },
  { name: "Women Safety", region: "General" },
  { name: "Cyber Crime", region: "General" },
];

async function main() {
  for (const dept of departments) {
    await prisma.department.upsert({
      where: { name: dept.name },
      update: {},
      create: dept,
    });
  }
  console.log("Departments seeded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });