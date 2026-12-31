const fs = require("fs");
const crypto = require("crypto");
const { getDbMode, getLocalDbPath } = require("../config/db");

const Patient = require("../models/patient");
const Doctor = require("../models/doctor");
const Admin = require("../models/admin");
const Prescription = require("../models/prescription");
const Appointment = require("../models/appointment");
const Message = require("../models/message");
const AuditLog = require("../models/auditLog");

const MODEL_MAP = {
  patients: Patient,
  doctors: Doctor,
  admins: Admin,
  prescriptions: Prescription,
  appointments: Appointment,
  messages: Message,
  auditLogs: AuditLog,
};

let memoryCache = null;

function emptyCollections() {
  return {
    patients: [],
    doctors: [],
    admins: [],
    prescriptions: [],
    appointments: [],
    messages: [],
    auditLogs: [],
  };
}

function loadLocalDb() {
  if (memoryCache) return memoryCache;
  const dbPath = getLocalDbPath();
  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, "utf8");
      const parsed = JSON.parse(raw);
      memoryCache = { ...emptyCollections(), ...parsed };
      return memoryCache;
    } catch (err) {
      console.warn("Could not parse local DB file, resetting:", err.message);
    }
  }
  memoryCache = emptyCollections();
  saveLocalDb();
  return memoryCache;
}

function saveLocalDb() {
  const dbPath = getLocalDbPath();
  const dir = require("path").dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(dbPath, JSON.stringify(memoryCache, null, 2), "utf8");
}

function genId() {
  return crypto.randomBytes(12).toString("hex");
}

function clone(obj) {
  return obj == null ? obj : JSON.parse(JSON.stringify(obj));
}

function getValueByPath(obj, dotPath) {
  return dotPath.split(".").reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

function matchesQuery(doc, query = {}) {
  return Object.entries(query).every(([key, expected]) => {
    if (key === "$or" && Array.isArray(expected)) {
      return expected.some((subQuery) => matchesQuery(doc, subQuery));
    }
    const actual = getValueByPath(doc, key);
    if (expected && typeof expected === "object" && !(expected instanceof RegExp)) {
      if ("$regex" in expected) {
        const re = new RegExp(expected.$regex, expected.$options || "");
        return re.test(String(actual ?? ""));
      }
      if ("$in" in expected && Array.isArray(expected.$in)) {
        return expected.$in.includes(actual);
      }
      if ("$ne" in expected) {
        return actual !== expected.$ne;
      }
    }
    if (expected instanceof RegExp) {
      return expected.test(String(actual ?? ""));
    }
    if (typeof actual === "string" && typeof expected === "string" && key === "email") {
      return actual.toLowerCase() === expected.toLowerCase();
    }
    return String(actual ?? "") === String(expected ?? "");
  });
}

function sortItems(items, sortSpec) {
  if (!sortSpec) return items;
  const entries = Object.entries(sortSpec);
  return [...items].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = getValueByPath(a, field);
      const bv = getValueByPath(b, field);
      const aTime = av && !isNaN(Date.parse(av)) && typeof av === "string" && av.includes("-") ? Date.parse(av) : av;
      const bTime = bv && !isNaN(Date.parse(bv)) && typeof bv === "string" && bv.includes("-") ? Date.parse(bv) : bv;
      if (aTime === bTime) continue;
      if (aTime == null) return 1;
      if (bTime == null) return -1;
      return (aTime > bTime ? 1 : -1) * (dir < 0 ? -1 : 1);
    }
    return 0;
  });
}

function normalizeMongoDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  if (obj._id) obj._id = String(obj._id);
  return obj;
}

function createStoreFor(collectionName) {
  const Model = MODEL_MAP[collectionName];

  return {
    async find(query = {}, options = {}) {
      if (getDbMode() === "mongodb") {
        let q = Model.find(query);
        if (options.sort) q = q.sort(options.sort);
        if (options.limit) q = q.limit(options.limit);
        const docs = await q.exec();
        return docs.map(normalizeMongoDoc);
      }
      const db = loadLocalDb();
      let items = db[collectionName].filter((d) => matchesQuery(d, query));
      if (options.sort) items = sortItems(items, options.sort);
      if (options.limit) items = items.slice(0, options.limit);
      return clone(items);
    },

    async findOne(query = {}) {
      if (getDbMode() === "mongodb") {
        const doc = await Model.findOne(query).exec();
        return normalizeMongoDoc(doc);
      }
      const db = loadLocalDb();
      const found = db[collectionName].find((d) => matchesQuery(d, query));
      return found ? clone(found) : null;
    },

    async findById(id) {
      if (!id) return null;
      if (getDbMode() === "mongodb") {
        try {
          const doc = await Model.findById(id).exec();
          return normalizeMongoDoc(doc);
        } catch {
          return null;
        }
      }
      const db = loadLocalDb();
      const found = db[collectionName].find((d) => String(d._id) === String(id));
      return found ? clone(found) : null;
    },

    async create(data) {
      if (getDbMode() === "mongodb") {
        const doc = await Model.create(data);
        return normalizeMongoDoc(doc);
      }
      const db = loadLocalDb();
      const now = new Date().toISOString();
      const record = {
        ...clone(data),
        _id: data._id ? String(data._id) : genId(),
        createdAt: data.createdAt || now,
        updatedAt: data.updatedAt || now,
      };
      if (collectionName === "auditLogs" && !record.timestamp) {
        record.timestamp = now;
      }
      if (collectionName === "patients" && !Array.isArray(record.prescriptions)) {
        record.prescriptions = [];
      }
      db[collectionName].push(record);
      saveLocalDb();
      return clone(record);
    },

    async updateById(id, updates) {
      if (getDbMode() === "mongodb") {
        const doc = await Model.findByIdAndUpdate(id, updates, { new: true, runValidators: false }).exec();
        return normalizeMongoDoc(doc);
      }
      const db = loadLocalDb();
      const idx = db[collectionName].findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const existing = db[collectionName][idx];
      const next = clone(existing);
      const $set = updates.$set || (!updates.$push ? updates : {});
      for (const [k, v] of Object.entries($set)) {
        if (k === "_id") continue;
        if (k.includes(".")) {
          const parts = k.split(".");
          let cur = next;
          for (let i = 0; i < parts.length - 1; i++) {
            if (!cur[parts[i]] || typeof cur[parts[i]] !== "object") cur[parts[i]] = {};
            cur = cur[parts[i]];
          }
          cur[parts[parts.length - 1]] = clone(v);
        } else {
          next[k] = clone(v);
        }
      }
      if (updates.$push) {
        for (const [k, v] of Object.entries(updates.$push)) {
          if (!Array.isArray(next[k])) next[k] = [];
          next[k].push(clone(v));
        }
      }
      next.updatedAt = new Date().toISOString();
      db[collectionName][idx] = next;
      saveLocalDb();
      return clone(next);
    },

    async deleteById(id) {
      if (getDbMode() === "mongodb") {
        const doc = await Model.findByIdAndDelete(id).exec();
        return normalizeMongoDoc(doc);
      }
      const db = loadLocalDb();
      const idx = db[collectionName].findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const [removed] = db[collectionName].splice(idx, 1);
      saveLocalDb();
      return clone(removed);
    },

    async count(query = {}) {
      if (getDbMode() === "mongodb") {
        return Model.countDocuments(query).exec();
      }
      const db = loadLocalDb();
      return db[collectionName].filter((d) => matchesQuery(d, query)).length;
    },
  };
}

module.exports = {
  patients: createStoreFor("patients"),
  doctors: createStoreFor("doctors"),
  admins: createStoreFor("admins"),
  prescriptions: createStoreFor("prescriptions"),
  appointments: createStoreFor("appointments"),
  messages: createStoreFor("messages"),
  auditLogs: createStoreFor("auditLogs"),
};
