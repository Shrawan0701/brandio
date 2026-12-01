import pkg from "pg";
const { Pool } = pkg;

const dbUrl = process.env.DATABASE_URL || "";
const useSsl =
  process.env.DB_SSL === "true" ||
  dbUrl.includes("rds.amazonaws.com") ||
  dbUrl.includes("sslmode=require");

const pool = new Pool({
  connectionString: dbUrl,
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {})
});

pool
  .query("select current_database()")
  .then((res) => {
    console.log("CONNECTED DB:", res.rows[0].current_database);
  })
  .catch((err) => {
    console.error("DB CONNECTION ERROR:", err.message);
  });

export default pool;
