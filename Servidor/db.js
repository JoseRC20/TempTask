require("dotenv").config();
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
    throw new Error("Falta DATABASE_URL: copia .env.example a .env y complétalo");
}

// Pool: reutiliza conexiones abiertas en lugar de abrir una por petición.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
