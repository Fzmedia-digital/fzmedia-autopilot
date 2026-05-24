/**
 * FZ-Media AutoPilot - Puppeteer Automation Engine
 * Automates browser level posting to LinkedIn using a robust, self-healing cookie storage pattern.
 */

const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

const COOKIE_PATH = path.join(__dirname, "linkedin_cookies.json");

/**
 * Main automation engine function
 * @param {string} postBody Text to be posted
 */
async function runPuppeteerAutomation(postBody) {
  console.log("🤖 Initializing Chrome browser automation...");
  
  // Launch visible browser so the user can watch the magic happen!
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null, // Full scale
    args: ["--start-maximized", "--disable-notifications"]
  });

  const page = await browser.newPage();
  
  try {
    let loggedIn = false;

    // 1. Try to load saved cookies
    if (fs.existsSync(COOKIE_PATH)) {
      console.log("🔑 Found saved session cookies. Loading session...");
      const cookiesString = fs.readFileSync(COOKIE_PATH, "utf8");
      const cookies = JSON.parse(cookiesString);
      
      // Set cookies on LinkedIn domain
      await page.setCookie(...cookies);
      
      console.log("🌐 Navigating to LinkedIn...");
      await page.goto("https://www.linkedin.com/feed/", { waitUntil: "domcontentloaded", timeout: 45000 });
      
      // Check if we are redirected to login page or successfully arrived at the feed
      const currentUrl = page.url();
      if (currentUrl.includes("/feed") || currentUrl.includes("/feed/")) {
        console.log("✅ Session cookie verification successful! Logged in.");
        loggedIn = true;
      } else {
        console.log("⚠️ Cookies have expired. Login required.");
      }
    } else {
      console.log("ℹ️ No saved cookies found. Initial setup required.");
    }

    // 2. If not logged in, request manual login
    if (!loggedIn) {
      console.log("📢 Please log in manually inside the browser window.");
      console.log("👉 Tip: Solve any 2FA or Captchas if prompted. The script will save your session cookies automatically once done!");
      
      await page.goto("https://www.linkedin.com/login", { waitUntil: "domcontentloaded" });
      
      // Polling check: Wait for user to log in and reach the LinkedIn Feed page
      let loginTimeout = 120000; // Give the user 2 minutes to log in
      let timeSpent = 0;
      
      while (timeSpent < loginTimeout) {
        const url = page.url();
        if (url.includes("/feed") || url.includes("/feed/")) {
          console.log("🎉 User login detected!");
          
          // Save cookies for future automated runs!
          const activeCookies = await page.cookies();
          fs.writeFileSync(COOKIE_PATH, JSON.stringify(activeCookies, null, 2), "utf8");
          console.log("💾 Session cookies saved successfully. Next runs will be fully automated!");
          
          loggedIn = true;
          break;
        }
        await new Promise(r => setTimeout(r, 2000));
        timeSpent += 2000;
      }

      if (!loggedIn) {
        throw new Error("Login timeout. Please try again and complete the login within 2 minutes.");
      }
    }

    // 3. We are logged in. Let's write the post!
    console.log("📝 Initializing post box writing...");
    
    // Wait for the "Start a post" button to load
    const shareTriggerSelector = "button.share-box-feed-entry__trigger";
    await page.waitForSelector(shareTriggerSelector, { visible: true, timeout: 30000 });
    
    // Click "Start a post"
    console.log("🖱️ Clicking write trigger...");
    await page.click(shareTriggerSelector);

    // Wait for editor editor modal to overlay
    const editorSelector = ".ql-editor";
    await page.waitForSelector(editorSelector, { visible: true, timeout: 15000 });
    
    // Clear prompt text and write our custom post copy
    console.log("⌨️ Typing generated brand copy...");
    await page.focus(editorSelector);
    
    // We type using page.evaluate to prevent slow character-by-character typing bugs on long posts
    await page.evaluate((text, selector) => {
      const editor = document.querySelector(selector);
      editor.innerHTML = `<p>${text.replace(/\n/g, "</p><p>")}</p>`;
      
      // Trigger input event so LinkedIn registers the changes
      const event = new Event('input', { bubbles: true });
      editor.dispatchEvent(event);
    }, postBody, editorSelector);

    console.log("⏳ Previewing post. Pausing for 3 seconds...");
    await new Promise(r => setTimeout(r, 3000));

    // 4. Click the "Post" button
    console.log("🚀 Publishing post...");
    const publishButtonSelector = "button.share-actions__post-action";
    await page.waitForSelector(publishButtonSelector, { visible: true });
    await page.click(publishButtonSelector);

    // Wait for post modal to close and log success
    console.log("📤 Awaiting upload completion...");
    await new Promise(r => setTimeout(r, 6000));

    console.log("🎉 Successfully posted to LinkedIn!");
    await browser.close();
    return { success: true, message: "LinkedIn automated post completed successfully!" };

  } catch (err) {
    console.error("❌ Automation error:", err.message);
    // Keep browser open for a few seconds so user can see why it failed
    await new Promise(r => setTimeout(r, 4000));
    await browser.close();
    return { success: false, error: err.message };
  }
}

module.exports = { runPuppeteerAutomation };
