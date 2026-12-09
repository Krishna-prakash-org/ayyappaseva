import fs from "fs";
import path from "path";

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const dbUrl = process.env.DATABASE_URL || "";

let schema = fs.readFileSync(schemaPath, "utf8");

if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
  schema = schema.replace('provider = "sqlite"', 'provider = "postgresql"');
  fs.writeFileSync(schemaPath, schema, "utf8");
  console.log("[prepare-prisma] Configured Prisma provider = postgresql");
} else {
  schema = schema.replace('provider = "postgresql"', 'provider = "sqlite"');
  fs.writeFileSync(schemaPath, schema, "utf8");
  console.log("[prepare-prisma] Configured Prisma provider = sqlite");
}
