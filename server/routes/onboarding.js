const express = require("express");
const router = express.Router();
const OnBoardingUser = require("../models/OnBoardingUser");
const { verifyDb, verifyImage, verifyOla, encrypt } = require("../utility/onBoardUserUtilities/verifySteps");

// Wraps a verify function into a route handler with a consistent response shape
const verifyRoute = (step, label, fn) => async (req, res) => {
  try {
    await fn(req.body);
    res.json({ success: true, step });
  } catch (e) {
    res.status(400).json({ success: false, step, message: `${label} failed`, detail: e.message });
  }
};

// ---------- Verification endpoints (one per step) ----------
router.post("/verify/db", verifyRoute("db", "DB verification", verifyDb));
router.post("/verify/ola", verifyRoute("ola", "Ola Maps verification", verifyOla));
router.post("/verify/image", verifyRoute("image", "Image service verification", verifyImage));

// ---------- Save ----------
router.post("/", async (req, res) => {
  try {
    const {
      email, operatingCompanyName, olaMapServiceApi, imageStorageServiceUrl,
    } = req.body;

    if (!email || !operatingCompanyName) {
      return res.status(400).json({ message: "email and operatingCompanyName are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();

    if (await OnBoardingUser.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: "A user with this email is already onboarded" });
    }

    // Never trust the client's "I already verified" claim: re-run the checks here
    let finalMongoUrl;
    try {
      finalMongoUrl = await verifyDb(req.body);
      await verifyOla(req.body);
      await verifyImage(req.body);
    } catch (e) {
      return res.status(400).json({ message: "Verification failed", detail: e.message });
    }

    const user = await OnBoardingUser.create({
      email: normalizedEmail,
      operatingCompanyName,
      mongoConnectionUrl: encrypt(finalMongoUrl),
      olaMapServiceApi: encrypt(olaMapServiceApi),
      imageStorageServiceUrl: encrypt(imageStorageServiceUrl),
    });

    res.status(201).json({ success: true, message: "User onboarded successfully", id: user._id });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A user with this email is already onboarded" });
    }
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ---------- Existing routes (secrets excluded from responses) ----------
const SAFE = "-mongoConnectionUrl -olaMapServiceApi -imageStorageServiceUrl";

router.get("/", async (req, res) => {
  try {
    res.json(await OnBoardingUser.find().select(SAFE).sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await OnBoardingUser.findById(req.params.id).select(SAFE);
    if (!user) return res.status(404).json({ message: "Onboarding user not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const user = await OnBoardingUser.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "Onboarding user not found" });
    res.json({ message: "Onboarding user deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;