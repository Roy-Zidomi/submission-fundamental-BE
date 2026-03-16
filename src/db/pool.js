const { Pool } = require("pg");
const { pg } = require("../config/env");

const pool = new Pool(pg);

module.exports = pool;
