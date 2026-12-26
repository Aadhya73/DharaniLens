
import { db } from "./db";

async function main() {
  const cases = await db.orm.Case.all();

  console.log("Database connected successfully!");
  console.log("Existing cases:", cases);

  await db.close();
}

main().catch((error) => {
  console.error("Database test failed:", error);
  process.exitCode = 1;
});
