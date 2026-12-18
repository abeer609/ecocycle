import fs from "node:fs";
import path from "node:path";

function loadEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function envOrDefault(key: string, fallback: string): string {
  const value = process.env[key]?.trim();
  return value ? value : fallback;
}

const UNSPLASH = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const categorySeeds = [
  {
    name: "Plastic Waste",
    description:
      "Clean plastic bottles, containers, and packaging that can be sorted and recycled into new materials.",
    image: UNSPLASH("photo-1571727153934-b9e0059b7ab2"),
    acceptedExamples: ["PET bottles", "Plastic containers", "Bottles and caps", "Clean plastic packaging"],
    pricePerKg: 25,
    active: true,
  },
  {
    name: "Paper & Cardboard",
    description:
      "Newspapers, cardboard boxes, office paper, and magazines that are kept dry and free of food residue.",
    image: UNSPLASH("photo-1603484477859-abe6a73f9366"),
    acceptedExamples: ["Newspapers", "Cardboard boxes", "Office paper", "Magazines and flyers"],
    pricePerKg: 15,
    active: true,
  },
  {
    name: "Glass Waste",
    description: "Reusable and recyclable glass bottles and jars, cleaned and separated from other waste.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Glass_recycling_container%2C_Wildervank_%282018%29_02.jpg/960px-Glass_recycling_container%2C_Wildervank_%282018%29_02.jpg",
    acceptedExamples: ["Glass bottles", "Glass jars", "Food and beverage containers"],
    pricePerKg: 12,
    active: true,
  },
  {
    name: "Metal Waste",
    description:
      "Aluminium, tin, and steel items such as cans, lids, and small scrap pieces ready for recovery.",
    image: UNSPLASH("photo-1504917595217-d4dc5ebe6122"),
    acceptedExamples: ["Aluminium cans", "Tin cans", "Metal lids", "Small scrap metal"],
    pricePerKg: 40,
    active: true,
  },
  {
    name: "Organic Waste",
    description: "Food scraps and garden trimmings that can be composted instead of sent to landfill.",
    image: UNSPLASH("photo-1611284446314-60a58ac0deb9"),
    acceptedExamples: ["Food scraps", "Fruit and vegetable peels", "Tea leaves and coffee grounds", "Garden trimmings"],
    pricePerKg: 8,
    active: true,
  },
  {
    name: "Electronic Waste",
    description:
      "Small electronics, cables, chargers, and circuit boards that need safe dismantling and material recovery.",
    image: UNSPLASH("photo-1550009158-9ebf69173e03"),
    acceptedExamples: ["Old phones", "Chargers and cables", "Keyboards and mice", "Circuit boards"],
    pricePerKg: 65,
    active: true,
  },
] as const;

const areaSeeds = [
  {
    name: "Dhanmondi",
    city: "Dhaka",
    description: "Residential and commercial streets around Dhanmondi Lake.",
    active: true,
  },
  {
    name: "Gulshan",
    city: "Dhaka",
    description: "Coverage for Gulshan 1 and Gulshan 2 residential and business areas.",
    active: true,
  },
  {
    name: "Mirpur",
    city: "Dhaka",
    description: "Doorstep pickup across Mirpur residential blocks and markets.",
    active: true,
  },
  {
    name: "Uttara",
    city: "Dhaka",
    description: "Scheduled collection for Uttara sectors and nearby neighbourhoods.",
    active: true,
  },
  {
    name: "Agrabad",
    city: "Chattogram",
    description: "Collection service for Agrabad offices, shops, and households.",
    active: true,
  },
  {
    name: "Zindabazar",
    city: "Sylhet",
    description: "Pickup coverage for central Sylhet homes and small businesses.",
    active: true,
  },
] as const;

const recyclingCenterSeeds = [
  {
    name: "GreenCycle Materials Recovery Facility",
    description: "Sorts and bales plastic, paper, glass, and metal recyclables.",
    active: true,
  },
  {
    name: "Bay Recycle Hub",
    description: "Handles household recyclables and supplies recovered materials to local manufacturers.",
    active: true,
  },
  {
    name: "EcoSort Composting Plant",
    description: "Processes organic waste into nutrient-rich compost.",
    active: true,
  },
  {
    name: "SafeCircuit E-Waste Center",
    description: "Certified dismantling and material recovery for small electronic devices.",
    active: true,
  },
  {
    name: "ReClaim Metal Works",
    description: "Recovers aluminium, steel, and tin from sorted metal waste.",
    active: true,
  },
] as const;

type DemoRole = "admin" | "operator" | "customer";

function buildDemoUsers() {
  return [
    {
      role: "admin" as const,
      email: envOrDefault("SEED_ADMIN_EMAIL", "admin@ecocycle.com").toLowerCase(),
      password: envOrDefault("SEED_ADMIN_PASSWORD", "Admin123!"),
      name: "EcoCycle Admin",
      phone: "+8801700001001",
    },
    {
      role: "operator" as const,
      email: envOrDefault("SEED_OPERATOR_EMAIL", "operator@ecocycle.com").toLowerCase(),
      password: envOrDefault("SEED_OPERATOR_PASSWORD", "Operator123!"),
      name: "EcoCycle Operator",
      phone: "+8801700001002",
    },
    {
      role: "customer" as const,
      email: envOrDefault("SEED_CUSTOMER_EMAIL", "customer@ecocycle.com").toLowerCase(),
      password: envOrDefault("SEED_CUSTOMER_PASSWORD", "Customer123!"),
      name: "EcoCycle Customer",
      phone: "+8801700001003",
    },
  ] satisfies ReadonlyArray<{
    role: DemoRole;
    email: string;
    password: string;
    name: string;
    phone: string;
  }>;
}

async function main(): Promise<void> {
  loadEnvFile(path.resolve(process.cwd(), ".env.local"));

  if (!process.env.MONGODB_URI?.trim()) {
    console.error("MONGODB_URI is missing. Add your MongoDB connection string to .env.local.");
    process.exit(1);
  }

  const [{ auth }, { connectDB, disconnectDB }, { User, WasteCategory, ServiceArea, RecyclingCenter }] =
    await Promise.all([
      import("../lib/auth"),
      import("../backend/src/config/db"),
      import("../backend/src/models/index"),
    ]);

  await connectDB();

  try {
    let categoriesCreated = 0;
    let categoriesUpdated = 0;
    for (const category of categorySeeds) {
      const result = await WasteCategory.updateOne(
        { name: category.name },
        { $set: category },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true },
      );
      if (result.upsertedCount > 0) categoriesCreated += 1;
      else categoriesUpdated += 1;
    }
    console.log(`Categories seeded: ${categoriesCreated} created, ${categoriesUpdated} updated`);

    let areasCreated = 0;
    let areasUpdated = 0;
    for (const area of areaSeeds) {
      const result = await ServiceArea.updateOne(
        { name: area.name, city: area.city },
        { $set: area },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true },
      );
      if (result.upsertedCount > 0) areasCreated += 1;
      else areasUpdated += 1;
    }
    console.log(`Service areas seeded: ${areasCreated} created, ${areasUpdated} updated`);

    let centersCreated = 0;
    let centersUpdated = 0;
    for (const center of recyclingCenterSeeds) {
      const result = await RecyclingCenter.updateOne(
        { name: center.name },
        { $set: center },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true },
      );
      if (result.upsertedCount > 0) centersCreated += 1;
      else centersUpdated += 1;
    }
    console.log(`Recycling centers seeded: ${centersCreated} created, ${centersUpdated} updated`);

    const demoUsers = buildDemoUsers();
    const createdUsers: typeof demoUsers[number][] = [];
    for (const demo of demoUsers) {
      const existing = await User.findOne({ email: demo.email }).select("role").lean();
      if (existing) {
        if (existing.role !== demo.role) {
          console.warn(
            `Demo ${demo.role} skipped: ${demo.email} already exists with role "${existing.role}".`,
          );
        } else {
          console.log(`Demo ${demo.role} already exists: ${demo.email}`);
        }
        continue;
      }

      await auth.api.createUser({
        body: {
          email: demo.email,
          password: demo.password,
          name: demo.name,
          role: demo.role,
          data: { phone: demo.phone },
        },
      });
      createdUsers.push(demo);
      console.log(`Demo ${demo.role} created: ${demo.email}`);
    }

    console.log("\nDemo credentials:");
    for (const demo of demoUsers) {
      const status = createdUsers.includes(demo) ? "created" : "existing";
      console.log(`  ${demo.role.padEnd(8)} ${demo.email} / ${demo.password} (${status})`);
    }
  } finally {
    await disconnectDB().catch(() => undefined);
  }

  process.exit(0);
}

main().catch((error) => {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
