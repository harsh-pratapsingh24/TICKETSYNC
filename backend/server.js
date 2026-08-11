const app = require("./src/app");
const env = require("./src/config/env");
const { pingDatabase } = require("./src/config/db");

async function start() {
  try {
    await pingDatabase();
    console.log("Database connection OK");
  } catch (err) {
    console.error("Could not connect to the database. Check your .env DB_* settings.");
    console.error(err.message);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`TicketSync API listening on http://localhost:${env.PORT}`);
  });
}

start();
