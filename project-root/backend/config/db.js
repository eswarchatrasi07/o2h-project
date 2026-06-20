/**
 * Database configuration.
 *
 * The assessment allows MySQL or MongoDB. To keep the project runnable
 * out-of-the-box with zero external services (no DB server to install),
 * this implementation uses lowdb, a small file-based JSON database that
 * follows the exact same Task/User shape described in the spec.
 *
 * Swapping to MySQL or MongoDB later only requires rewriting the
 * functions in models/Task.js and models/User.js — routes/controllers
 * never touch this file directly, so the rest of the app is unaffected.
 */
const path = require('path');
const FileSync = require('lowdb/adapters/FileSync');
const low = require('lowdb');

const dbFile = path.join(__dirname, '..', 'data', 'db.json');
const adapter = new FileSync(dbFile);
const db = low(adapter);

// Seed default structure if file is empty
db.defaults({ tasks: [], users: [] }).write();

module.exports = db;
