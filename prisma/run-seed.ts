import { runSeed } from "./seed.ts";

runSeed()
  .then(() => {
    console.log("Database seeded.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
