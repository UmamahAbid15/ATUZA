
import "dotenv/config";
import { Client } from "pg";

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
  try {
    await client.connect();

    console.log("Connected to PostgreSQL successfully!");

    const result = await client.query(
      "SELECT current_database(), current_user"
    );

    console.log("Database:", result.rows[0].current_database);
    console.log("User:", result.rows[0].current_user);
  } catch (error) {
    console.error("Database connection failed!");
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
  } finally {
    await client.end().catch(() => {});
  }
}

testConnection();
