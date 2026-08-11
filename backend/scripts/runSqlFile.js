// Runs a .sql file against MySQL using the same env vars as the app.
// Usage: node scripts/runSqlFile.js database/schema.sql
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
 
async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node scripts/runSqlFile.js <path-to-sql-file>");
    process.exit(1);
  }

  const sql = fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  });

  console.log(`Running ${file} ...`);
  await connection.query(sql);
  console.log("Done.");
  await connection.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
