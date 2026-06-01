const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const bcrypt = require("bcrypt");
const main = require("../src/config/db");
const Problem = require("../src/models/problem");
const User = require("../src/models/user");
const dsaProblems = require("../src/data/dsaProblems");

async function getProblemCreatorId() {
  const existingAdmin = await User.findOne({ role: "admin" }).select("_id");
  if (existingAdmin) {
    return existingAdmin._id;
  }

  const existingUser = await User.findOne({}).select("_id");
  if (existingUser) {
    return existingUser._id;
  }

  const password = await bcrypt.hash("SeedAdmin@123", 10);
  const seededAdmin = await User.create({
    firstName: "Seed",
    emailId: "seed.admin@example.com",
    password,
    role: "admin",
  });

  return seededAdmin._id;
}

async function seedProblems() {
  await main();

  const creatorId = await getProblemCreatorId();

  let created = 0;
  let updated = 0;

  for (const problem of dsaProblems) {
    const payload = {
      ...problem,
      problemCreator: creatorId,
    };

    const existing = await Problem.findOne({ title: problem.title }).select("_id");

    if (existing) {
      await Problem.findByIdAndUpdate(existing._id, payload, { runValidators: true });
      updated += 1;
    } else {
      await Problem.create(payload);
      created += 1;
    }
  }

  console.log(`Seed complete. Created: ${created}, Updated: ${updated}, Total processed: ${dsaProblems.length}`);
}

seedProblems()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
