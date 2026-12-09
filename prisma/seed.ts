import { PrismaClient } from "@prisma/client";
import { DOMAINS } from "../src/lib/catalog/domains";

const prisma = new PrismaClient();

async function main() {
  for (const domain of DOMAINS) {
    await prisma.domain.upsert({
      where: { key: domain.key },
      update: {
        name: domain.name,
        description: domain.description,
        group: domain.group,
        order: domain.order,
      },
      create: {
        key: domain.key,
        name: domain.name,
        description: domain.description,
        group: domain.group,
        order: domain.order,
      },
    });
  }

  console.log(`تمت تهيئة ${DOMAINS.length} مجالًا حياتيًا.`);
}

main()
  .catch((error) => {
    console.error("فشلت تهيئة قاعدة البيانات:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
