/**
 * FZ-Media AutoPilot - Local Express API Server
 * Exposes endpoints for frontend status checkups and publishes payloads to Puppeteer.
 * Integrates direct Google AI Studio Imagen 3 (Nano Banana 2) Image Generation.
 */

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const { runPuppeteerAutomation } = require("./automate");

const app = express();
const PORT = 3001;

// Enable CORS for frontend dashboard loading
app.use(cors());
app.use(express.json());

// 1. Status Health Check Endpoint
app.get("/status", (req, res) => {
  const hasApiKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here";
  res.status(200).json({
    status: "online",
    message: "FZ-Media AutoPilot automation engine active.",
    hasApiKey: hasApiKey
  });
});

// 2. Native Google Imagen 3 (Nano Banana 2) Generation Endpoint
app.post("/generate-image", async (req, res) => {
  const { prompt } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    console.log("⚠️ Imagen 3 request received but GEMINI_API_KEY is not configured.");
    return res.status(400).json({ error: "Missing GEMINI_API_KEY in backend/.env configuration." });
  }

  if (!prompt) {
    return res.status(400).json({ error: "Missing visual prompt." });
  }

  console.log(`🎨 Requesting Nano Banana 2 (Imagen 3) render: "${prompt.substring(0, 60)}..."`);
  
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:generateImages?key=${apiKey}`;
    
    // Utilize native Node.js global fetch
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: prompt,
        numberOfImages: 1,
        outputMimeType: "image/png",
        aspectRatio: "16:9"
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google API error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    
    if (!data.generatedImages || data.generatedImages.length === 0) {
      throw new Error("No image data returned from Imagen 3 endpoint.");
    }

    const base64Bytes = data.generatedImages[0].image.imageBytes;
    const buffer = Buffer.from(base64Bytes, "base64");
    
    // Write image directly to frontend relative path
    const destinationPath = path.join(__dirname, "..", "fz_ai_art.png");
    fs.writeFileSync(destinationPath, buffer);
    
    console.log(`✅ Nano Banana 2 image written to workspace: ${destinationPath}`);
    return res.status(200).json({ success: true, message: "Imagen 3 generation completed successfully." });

  } catch (err) {
    console.error("❌ Imagen 3 API Call Failed:", err.message);
    return res.status(500).json({ error: err.message });
  }
});

// 3. Publish post endpoint
app.post("/publish", async (req, res) => {
  const { postBody } = req.body;
  
  if (!postBody) {
    return res.status(400).json({ error: "Missing post content body." });
  }

  console.log(`\n⚡ Received auto-publish request...`);
  console.log(`-----------------------------------`);
  console.log(postBody);
  console.log(`-----------------------------------\n`);

  try {
    // Run the Puppeteer automation helper
    const result = await runPuppeteerAutomation(postBody);
    
    if (result.success) {
      return res.status(200).json({ success: true, message: result.message });
    } else {
      return res.status(500).json({ success: false, error: result.error });
    }
  } catch (err) {
    console.error("Puppeteer automation crash:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Start listening
app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 FZ-MEDIA AUTOPILOT AUTOMATION SERVER ACTIVE`);
  console.log(`📡 Listening on: http://localhost:${PORT}`);
  console.log(`👉 Double-click index.html to launch your dashboard!`);
  console.log(`======================================================\n`);
});
