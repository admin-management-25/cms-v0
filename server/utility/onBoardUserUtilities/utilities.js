// const crypto = require("crypto");
// const mongoose = require("mongoose");
// const axios = require("axios");


// // 32-byte key, store in .env as 64 hex chars: openssl rand -hex 32
// const KEY = Buffer.from(process.env.ENCRYPTION_KEY, "hex");

// exports.encrypt = (plain) => {
//   const iv = crypto.randomBytes(12);
//   const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv);
//   const enc = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
//   const tag = cipher.getAuthTag();
//   return [iv, tag, enc].map((b) => b.toString("hex")).join(":");
// };

// exports.decrypt = (payload) => {
//   const [iv, tag, enc] = payload.split(":").map((h) => Buffer.from(h, "hex"));
//   const decipher = crypto.createDecipheriv("aes-256-gcm", KEY, iv);
//   decipher.setAuthTag(tag);
//   return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
// };

// // Pulls the host out of strings like
// // mongodb+srv://x:y@cluster0.abc.mongodb.net/?appName=Cluster0
// // or just "cluster0.abc.mongodb.net"
// const extractAtlasHost = (raw) => {
//   const withoutScheme = raw.replace(/^mongodb(\+srv)?:\/\//i, "");
//   const afterAt = withoutScheme.includes("@")
//     ? withoutScheme.split("@").pop()
//     : withoutScheme;
//   return afterAt.split(/[/?]/)[0].trim();
// };

// exports.buildMongoUrl = ({ dbUsername, dbPassword, mongoConnectionUrl, dbName }) => {
//   const host = extractAtlasHost(mongoConnectionUrl);
//   if (!host) throw new Error("Could not find Atlas host in mongoConnectionUrl");
//   const user = encodeURIComponent(dbUsername);   // handles special chars
//   const pass = encodeURIComponent(dbPassword);
//   return `mongodb+srv://${user}:${pass}@${host}/${dbName || ""}?retryWrites=true&w=majority`;
// };

// exports.checkMongo = async (url) => {
//   const conn = mongoose.createConnection(url, {
//     serverSelectionTimeoutMS: 8000,
//     connectTimeoutMS: 8000,
//   });
//   try {
//     await conn.asPromise();
//     await conn.db.admin().ping();
//   } finally {
//     await conn.close().catch(() => {});
//   }
// };

// exports.checkOlaMaps = async (apiKey) => {
//   // Lightweight call; any 401/403 means the key is bad
//   await axios.get("https://api.olamaps.io/places/v1/autocomplete", {
//     params: { input: "Bengaluru", api_key: apiKey },
//     timeout: 8000,
//   });
// };

// exports.checkImageService = async (url) => {
//   new URL(url); // throws if malformed
//   try {
//     await axios.head(url, { timeout: 8000 });
//   } catch (e) {
//     // some servers reject HEAD; fall back to GET
//     if (e.response && e.response.status === 405) {
//       await axios.get(url, { timeout: 8000, responseType: "stream" });
//     } else if (!e.response) {
//       throw e;                       // network/DNS failure
//     }
//     // any HTTP response (even 401/404) proves the host is reachable
//   }
// };


const mongoose = require("mongoose");
const axios = require("axios");
const dns = require("dns").promises;
const net = require("net");

// ---------------------------------------------------------------
// 1. MONGO
// ---------------------------------------------------------------

// Pulls the host out of strings like
//   mongodb+srv://x:y@cluster0.abc.mongodb.net/?appName=Cluster0
//   mongodbsrv://x:y@cluster0.abc.mongodb.net/...   (typo'd scheme)
//   cluster0.abc.mongodb.net
const extractAtlasHost = (raw) => {
  const withoutScheme = String(raw)
    .trim()
    .replace(/^mongodb(\+srv|srv)?:\/\//i, "");
  const afterAt = withoutScheme.includes("@")
    ? withoutScheme.split("@").pop()
    : withoutScheme;
  return afterAt.split(/[/?]/)[0].trim();
};

const buildMongoUrl = ({ dbUsername, dbPassword, mongoConnectionUrl, dbName }) => {
  const host = extractAtlasHost(mongoConnectionUrl);
  if (!host || !host.includes(".")) {
    throw new Error("Could not find a valid Atlas host in mongoConnectionUrl");
  }
  const user = encodeURIComponent(dbUsername);
  const pass = encodeURIComponent(dbPassword);
  const db = dbName ? encodeURIComponent(dbName) : "";
  console.log("mongo url BUILT .. [buildMongoUrl] : ", `mongodb+srv://${user}:${pass}@${host}/${db}?retryWrites=true&w=majority`);

  return `mongodb+srv://${user}:${pass}@${host}/${db}?retryWrites=true&w=majority`;
};

const checkMongo = async (url) => {
  const conn = mongoose.createConnection(url, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });
  try {
    await conn.asPromise();
    await conn.db.admin().ping();
  } catch (e) {
    // Don't leak the URL (it contains the password) in error messages
    const msg = String(e.message || "").replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, "[url hidden]");
    if (/auth/i.test(msg)) throw new Error("Authentication failed (check username/password)");
    if (/ENOTFOUND|querySrv/i.test(msg)) throw new Error("Cluster host not found (check the Atlas URL)");
    if (/timed out|ETIMEDOUT|Server selection/i.test(msg)) {
      throw new Error("Connection timed out (check Atlas Network Access / IP allowlist)");
    }
    throw new Error(msg || "Could not connect to MongoDB");
  } finally {
    await conn.close().catch(() => {});
  }
};

// ---------------------------------------------------------------
// 2. OLA MAPS
// ---------------------------------------------------------------

const checkOlaMaps = async (apiKey) => {
  try {
    await axios.get("https://api.olamaps.io/places/v1/autocomplete", {
      params: { input: "Bengaluru", api_key: apiKey },
      timeout: 8000,
    });
  } catch (e) {
    if (e.response) {
      const s = e.response.status;
      if (s === 401 || s === 403) throw new Error("Ola Maps API key is invalid or not authorized");
      if (s === 429) return; // rate-limited means the key was recognised
      throw new Error(`Ola Maps returned HTTP ${s}`);
    }
    throw new Error("Could not reach Ola Maps");
  }
};

// ---------------------------------------------------------------
// 3. IMAGE SERVICE (with SSRF protection)
// ---------------------------------------------------------------

const isPrivateIp = (ip) => {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||           // link-local / cloud metadata
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)    // CGNAT
    );
  }
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    return l === "::1" || l === "::" || l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe80");
  }
  return true; // unknown format: block
};

const assertPublicHost = async (hostname) => {
  const records = await dns.lookup(hostname, { all: true });
  if (!records.length || records.some((r) => isPrivateIp(r.address))) {
    throw new Error("URL resolves to a private or internal address");
  }
};

const checkImageService = async (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL (include https://)");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http/https URLs are allowed");
  }

  try {
    await assertPublicHost(parsed.hostname);
  } catch (e) {
    if (e.code === "ENOTFOUND") throw new Error("Host not found (DNS lookup failed)");
    throw e;
  }

  const opts = {
    timeout: 8000,
    maxRedirects: 0,            // a redirect could point to an internal address
    validateStatus: () => true, // any HTTP response proves the host is reachable
  };

  try {
    const res = await axios.head(rawUrl, opts);
    if (res.status === 405 || res.status === 501) {
      // HEAD not supported: fall back to GET, but don't download the body
      const r = await axios.get(rawUrl, { ...opts, responseType: "stream" });
      r.data.destroy();
    }
  } catch (e) {
    if (e.code === "ECONNABORTED") throw new Error("Image service timed out");
    throw new Error("Could not reach the image service");
  }
};

module.exports = { buildMongoUrl, checkMongo, checkOlaMaps, checkImageService };