# 🤖 FZ-Media AutoPilot: Automation Backend Guide

Welcome! Your **FZ-Media AutoPilot** dashboard is fully capable of posting automatically directly to your LinkedIn account using a local automated Chrome browser!

Follow these 4 simple steps to set up and unlock **1-Click Auto-Posting**:

---

## ⚡ Step 1: Install Dependencies
Open your terminal (PowerShell, Command Prompt, or VS Code terminal), navigate to your backend folder, and install the modules:

```bash
cd "d:\Rifat Work\FZ-Media\automation tool\backend"
npm install
```

---

## 📡 Step 2: Start your Automation Server
Once installed, start the local Express API server:

```bash
npm start
```

You will see this confirmation in your terminal:
```
======================================================
🚀 FZ-MEDIA AUTOPILOT AUTOMATION SERVER ACTIVE
📡 Listening on: http://localhost:3001
👉 Double-click index.html to launch your dashboard!
======================================================
```

---

## 🎨 Step 3: Open your Dashboard
Now, double-click the **`index.html`** file in your `automation tool` directory to open it in your browser. 

Look at the top-right corner. You will see a beautiful green badge:
🟢 **Server: Connected**

The **`Run Auto-Posting`** button on the bottom of your architect panel is now **completely unlocked and active**!

---

## 🔑 Step 4: The 1-Time Cookie Setup
Here is where the magic happens:
1. Write a post inside the dashboard (or click **Generate Brand Draft**).
2. Click the **`Run Auto-Posting`** button.
3. A real, visible Chrome browser window will open automatically and navigate to the LinkedIn login page.
4. **Log in manually** to your LinkedIn account. Complete any two-factor authentication (2FA) or slide-captchas if prompted.
5. **That is it!** Once you successfully reach your home feed, the script will automatically scrape your session keys, save them inside a file called `linkedin_cookies.json`, write your post, and close the browser!

### 🎉 From this point on:
Every time you click **`Run Auto-Posting`**, the script will load your saved `linkedin_cookies.json` keys, launch, navigate directly to your feed, type, and publish your post in **less than 10 seconds without ever asking you for a password or 2FA again!**

---

## ⚠️ Troubleshooting Session Expirations
Social media platforms will occasionally expire active sessions after 30 to 60 days. If the script opens LinkedIn and remains stuck on the login page:
1. Simply log in manually *one more time*.
2. The script will automatically overwrite the old keys with fresh, new session cookies, and you're good for another couple of months of 1-click posting!
