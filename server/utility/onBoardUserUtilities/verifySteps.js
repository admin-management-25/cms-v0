const {buildMongoUrl, checkMongo, checkOlaMaps, checkImageService} = require("../onBoardUserUtilities/utilities")
const crypto = require("crypto");
// const mongoose = require("mongoose");
// const axios = require("axios");

exports.verifyImage = async ({ cloudinaryCloudName, cloudinaryUploadPreset }) => {
  if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
    throw new Error("cloudinaryCloudName and cloudinaryUploadPreset are required");
  }
  await checkCloudinary({
    cloudName: cloudinaryCloudName.trim(),
    uploadPreset: cloudinaryUploadPreset.trim(),
  });
};

// // 32-byte key, store in .env as 64 hex chars: openssl rand -hex 32
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, "hex");

exports.encrypt = (plain) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv);
  const enc = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, enc].map((b) => b.toString("hex")).join(":");
};

exports.verifyDb = async ({ dbUsername, dbPassword, dbName, mongoConnectionUrl }) => {
  if (!dbUsername || !dbPassword || !mongoConnectionUrl) {
    throw new Error("dbUsername, dbPassword and mongoConnectionUrl are required");
  }
  console.log("Verify DB is CAlled .. [backend] : ", dbUsername , dbPassword ,mongoConnectionUrl);
  
  const url = buildMongoUrl({ dbUsername, dbPassword, mongoConnectionUrl, dbName });
  await checkMongo(url);
  return url; // returned so the save route can encrypt it
};

exports.verifyOla = async ({ olaMapServiceApi }) => {
  if (!olaMapServiceApi) throw new Error("olaMapServiceApi is required");
  await checkOlaMaps(olaMapServiceApi);
};

exports.verifyImage = async ({ imageStorageServiceUrl }) => {
  if (!imageStorageServiceUrl) throw new Error("imageStorageServiceUrl is required");
  await checkImageService(imageStorageServiceUrl);
};