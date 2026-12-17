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

async function main(): Promise<void> {
  loadEnvFile(path.resolve(process.cwd(), ".env.local"));

  const [emailArg, passwordArg, nameArg, phoneArg] = process.argv.slice(2);
  const email = (emailArg ?? process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = passwordArg ?? process.env.ADMIN_PASSWORD ?? "";
  const name = (nameArg ?? process.env.ADMIN_NAME ?? "Platform Admin").trim();
  const phone = (phoneArg ?? process.env.ADMIN_PHONE ?? "").trim();

  if (!email || !password) {
    console.error("Usage: npm run create-admin -- <email> <password> [full name] [phone]");
    process.exit(1);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Please provide a valid email address.");
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters long.");
    process.exit(1);
  }
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Add your MongoDB Atlas connection string to .env.local.");
    process.exit(1);
  }

  const { auth } = await import("../lib/auth");

  try {
    const result = await auth.api.createUser({
      body: {
        email,
        password,
        name,
        role: "admin",
        data: { phone },
      },
    });
    console.log(`Admin account created: ${result.user.email}`);
    console.log("Sign in at /login with the credentials you provided.");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to create admin account: ${message}`);
    process.exit(1);
  }

  process.exit(0);
}

void main();
