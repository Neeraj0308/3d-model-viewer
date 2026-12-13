const mongoose = require("mongoose");

const viewerSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
    },

    backgroundColor: {
      type: String,
      default: "#20242d",
    },

    wireframe: {
      type: Boolean,
      default: false,
    },

    modelUrl: {
      type: String,
      default: "",
    },

    modelName: {
      type: String,
      default: "Damaged Helmet",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("ViewerSettings", viewerSettingsSchema);
