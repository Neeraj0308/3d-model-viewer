const express = require("express");

const ViewerSettings = require("../models/ViewerSettings");

const router = express.Router();

// GET /api/settings
// Fetch saved viewer settings

router.get("/", async (req, res) => {
  try {
    let settings = await ViewerSettings.findOne({
      key: "default",
    });

    if (!settings) {
      settings = await ViewerSettings.create({
        key: "default",
      });
    }

    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST /api/settings
// Save viewer settings

router.post("/", async (req, res) => {
  try {
    const { backgroundColor, wireframe, modelUrl, modelName } = req.body;

    // Validate background color
    if (
      backgroundColor !== undefined &&
      !/^#[0-9A-Fa-f]{6}$/.test(backgroundColor)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid background color.",
      });
    }

    if (wireframe !== undefined && typeof wireframe !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Wireframe must be true or false.",
      });
    }

    const settings = await ViewerSettings.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          ...(backgroundColor !== undefined && { backgroundColor }),
          ...(wireframe !== undefined && { wireframe }),
          ...(modelUrl !== undefined && { modelUrl }),
          ...(modelName !== undefined && { modelName }),
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(200).json({
      success: true,
      message: "Viewer settings saved successfully!",
      settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
