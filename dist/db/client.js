"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const env_1 = require("../config/env");
const password_1 = require("../utils/password");
const crypto_1 = require("crypto");
const db = new better_sqlite3_1.default(env_1.config.dbPath);
exports.db = db;
db.pragma('journal_mode = WAL');
const tableSql = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL,
  firstName TEXT,
  lastName TEXT,
  phone TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  userId TEXT,
  admissionNumber TEXT UNIQUE,
  fullName TEXT NOT NULL,
  className TEXT,
  section TEXT,
  guardianName TEXT,
  dateOfBirth TEXT,
  address TEXT,
  transportRoute TEXT,
  hostelRoom TEXT,
  status TEXT DEFAULT 'ACTIVE',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parents (
  id TEXT PRIMARY KEY,
  userId TEXT,
  studentId TEXT,
  relation TEXT,
  phone TEXT
);

CREATE TABLE IF NOT EXISTS teachers (
  id TEXT PRIMARY KEY,
  userId TEXT,
  classAssigned TEXT,
  subjects TEXT,
  bio TEXT
);

CREATE TABLE IF NOT EXISTS admissions (
  id TEXT PRIMARY KEY,
  studentName TEXT NOT NULL,
  guardianName TEXT,
  status TEXT DEFAULT 'PENDING',
  desiredClass TEXT,
  notes TEXT,
  submittedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  section TEXT,
  teacherId TEXT,
  capacity INTEGER DEFAULT 40
);

CREATE TABLE IF NOT EXISTS fee_structures (
  id TEXT PRIMARY KEY,
  className TEXT,
  term TEXT,
  amount REAL,
  type TEXT
);

CREATE TABLE IF NOT EXISTS fee_payments (
  id TEXT PRIMARY KEY,
  studentId TEXT,
  month TEXT,
  amount REAL,
  dueDate TEXT,
  status TEXT,
  recordedBy TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id TEXT PRIMARY KEY,
  studentId TEXT,
  date TEXT,
  status TEXT,
  recordedBy TEXT
);

CREATE TABLE IF NOT EXISTS exams (
  id TEXT PRIMARY KEY,
  name TEXT,
  className TEXT,
  term TEXT,
  scheduledOn TEXT
);

CREATE TABLE IF NOT EXISTS exam_results (
  id TEXT PRIMARY KEY,
  examId TEXT,
  studentId TEXT,
  subject TEXT,
  marksObtained REAL,
  maxMarks REAL,
  grade TEXT
);

CREATE TABLE IF NOT EXISTS homework (
  id TEXT PRIMARY KEY,
  className TEXT,
  section TEXT,
  subject TEXT,
  description TEXT,
  dueDate TEXT,
  assignedBy TEXT,
  resources TEXT
);

CREATE TABLE IF NOT EXISTS library_items (
  id TEXT PRIMARY KEY,
  title TEXT,
  author TEXT,
  category TEXT,
  isbn TEXT,
  quantity INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS transport_routes (
  id TEXT PRIMARY KEY,
  name TEXT,
  driverName TEXT,
  contact TEXT,
  stops TEXT
);

CREATE TABLE IF NOT EXISTS hostel_rooms (
  id TEXT PRIMARY KEY,
  name TEXT,
  capacity INTEGER,
  wardenName TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT,
  description TEXT,
  eventDate TEXT,
  mediaUrl TEXT,
  mediaType TEXT,
  createdBy TEXT,
  visibility TEXT DEFAULT 'PUBLIC'
);
`;
db.exec(tableSql);
const ensureAdmin = async () => {
    const adminExists = db.prepare('SELECT id FROM users WHERE role = ? LIMIT 1').get('ADMIN');
    if (adminExists) {
        return;
    }
    const adminId = (0, crypto_1.randomUUID)();
    const passwordHash = await (0, password_1.hashPassword)('Admin@123');
    db.prepare('INSERT INTO users (id, email, passwordHash, role, firstName, lastName) VALUES (?, ?, ?, ?, ?, ?)').run(adminId, 'admin@school.com', passwordHash, 'ADMIN', 'Default', 'Admin');
};
ensureAdmin().catch((err) => {
    console.error('Failed to seed default admin user', err);
});
//# sourceMappingURL=client.js.map