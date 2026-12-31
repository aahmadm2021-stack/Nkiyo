'use strict';
/** مخزن بسيط: ذاكرة + ملف JSON (بلا اعتماديات) */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const emptyDb = () => ({
  seq: { uid: 10000 },
  users: {},
  sessions: {},
  rooms: {},
  gifts: [],
  follows: {},   // uid -> [targetUid]
  fans: {},      // uid -> [fromUid]
  blacklist: {}, // uid -> [targetUid]
  wallet: {},    // uid -> {balance,totalRecharge}
  ledger: [],
});

function load() {
  try {
    return { ...emptyDb(), ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
  } catch {
    return emptyDb();
  }
}

let db = load();
let dirty = false;

function save(force = false) {
  if (!dirty && !force) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 1));
  dirty = false;
}

setInterval(() => save(), 5000).unref();

const api = {
  get db() { return db; },
  touch() { dirty = true; },
  save,
  reset() { db = emptyDb(); dirty = true; save(true); },

  nextUid() { return ++db.seq.uid; },

  userByPhone(phone) {
    const digits = String(phone).replace(/\D/g, '');
    const tail = digits.slice(-9);
    return Object.values(db.users).find((u) => {
      const other = String(u.phone).replace(/\D/g, '');
      return other === digits || (tail.length === 9 && other.slice(-9) === tail);
    }) || null;
  },
  user(uid) {
    const u = db.users[uid];
    if (u) api.wallet(uid, 0);
    return u || null;
  },
  createUser(phone, nick) {
    const uid = api.nextUid();
    const user = {
      uid,
      phone,
      nick: nick || `Kiyo${uid}`,
      avatar: '/res/images/kiyo_avatar_default.png',
      erbanNo: uid,
      gender: 1,
      signature: '',
      userDesc: '',
      level: 1,
      vipLevel: 0,
      nobleLevel: 0,
      charm: 0,
      wealth: 0,
      age: 0,
      country: 'AE',
      createdAt: Date.now(),
      token: null,
    };
    db.users[uid] = user;
    api.follows(uid);
    api.wallet(uid, Number(process.env.WELCOME_COINS || 5000));
    dirty = true;
    return user;
  },

  issueSession(uid) {
    const ticket = crypto.randomBytes(24).toString('hex');
    db.sessions[ticket] = { uid, ts: Date.now() };
    db.users[uid].token = ticket;
    dirty = true;
    return ticket;
  },
  session(ticket) { return ticket ? db.sessions[ticket] || null : null; },
  dropSession(ticket) {
    if (ticket && db.sessions[ticket]) {
      const uid = db.sessions[ticket].uid;
      delete db.sessions[ticket];
      if (db.users[uid]) db.users[uid].token = null;
      dirty = true;
    }
  },

  follows(uid) { return (db.follows[uid] = db.follows[uid] || []); },
  fans(uid) { return (db.fans[uid] = db.fans[uid] || []); },
  blacklist(uid) { return (db.blacklist[uid] = db.blacklist[uid] || []); },

  wallet(uid, delta) {
    const w = (db.wallet[uid] = db.wallet[uid] || { balance: 0, totalRecharge: 0 });
    if (delta) { w.balance += delta; dirty = true; }
    return w;
  },
  snapshot() {
    return JSON.parse(JSON.stringify(db));
  },
  hydrate(obj) {
    if (obj && typeof obj === 'object') {
      db = { ...emptyDb(), ...obj };
      save(true);
    }
  },

  ledger(entry) {
    db.ledger.push({ ...entry, ts: Date.now() });
    if (db.ledger.length > 5000) db.ledger.splice(0, 1000);
    dirty = true;
  },
};

module.exports = api;

if (process.env.STORE === 'supabase') {
  require('./store-supabase')(api);
}
