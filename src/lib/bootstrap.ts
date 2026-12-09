import { prisma } from "./prisma";
import { runSeed } from "../../prisma/seed";

let bootstrapPromise: Promise<void> | null = null;

export async function ensureBootstrapped() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      try {
        const count = await prisma.siteSetting.count();
        if (count === 0) {
          await runSeed();
        }
      } catch (err) {
        console.error("Bootstrap seed check failed:", err);
        bootstrapPromise = null;
      }
    })();
  }
  return bootstrapPromise;
}
