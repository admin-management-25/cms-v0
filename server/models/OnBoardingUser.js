const mongoose = require("mongoose");

const onBoardingUserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mongoConnectionUrl: {
      type: String,
      required: true,
      trim: true,
    },
    dbUsername: {
      type: String,
      required: true,
      trim: true,
    },
    dbPassword: {
      type: String,
      required: true,
      select: false,
    },
    operatingCompanyName: {
      type: String,
      required: true,
      trim: true,
    },
    olaMapServiceApi: {
      type: String,
      required: true,
      trim: true,
    },
    imageStorageServiceUrl: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OnBoardingUser", onBoardingUserSchema);
