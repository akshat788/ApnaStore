
import "dotenv/config";

const requiredVariables = [
  "MONGODB_URI",
  "JWT_SECRET",
  "CLIENT_URL",
];

const validateEnv = () => {
  const missingVariables = requiredVariables.filter(
    (key) => !process.env[key]?.trim()
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing environment variables: ${missingVariables.join(", ")}`
    );
  }

  if (!/^[a-f0-9]{128}$/i.test(process.env.JWT_SECRET)) {
    throw new Error(
      "JWT_SECRET must be a 128-character hexadecimal secret"
    );
  }

  const environment =
    process.env.NODE_ENV || "development";

  const validEnvironments = [
    "development",
    "production",
    "test",
  ];

  if (!validEnvironments.includes(environment)) {
    throw new Error("Invalid NODE_ENV value");
  }

  const port = Number(process.env.PORT || 5000);

  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("Invalid PORT value");
  }

  const saltRounds = Number(
    process.env.BCRYPT_SALT_ROUNDS || 12
  );

  if (
    !Number.isInteger(saltRounds) ||
    saltRounds < 10 ||
    saltRounds > 14
  ) {
    throw new Error("Invalid BCRYPT_SALT_ROUNDS");
  }

  for (const key of [
    "RATE_LIMIT_WINDOW_MS",
    "RATE_LIMIT_MAX_REQUESTS",
  ]) {
    if (process.env[key] !== undefined) {
      const value = Number(process.env[key]);

      if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`Invalid ${key}`);
      }
    }
  }

  console.log("Environment variables validated");
};

export default validateEnv;
