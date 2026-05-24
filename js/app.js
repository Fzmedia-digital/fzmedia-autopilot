/**
 * FZ-Media AutoPilot - Main Frontend Orchestrator
 * Connects the UI forms, copywriting frameworks, visual graphic creator, and local automation backend.
 * Implements an interactive Hashtags Optimizer Hub and Engagement Comments Planner.
 */

document.addEventListener("DOMContentLoaded", () => {
  
  // App State
  const state = {
    currentPersona: "visionary",
    professional: 75,
    humor: 25,
    selectedTab: "linkedin",
    isServerConnected: false,
    bannerText: "Scale FZ-Media Content",
    bannerGradient: "obsidian",
    bannerFontSize: 24,
    editorContent: "",
    automationServerUrl: localStorage.getItem("fz_automation_server_url") || "http://localhost:3001",
    
    // Hashtags State
    activeTags: []
  };

  // DOM Elements
  const el = {
    inputTopic: document.getElementById("input-topic"),
    personaCards: document.querySelectorAll(".persona-card"),
    sliderProf: document.getElementById("slider-prof"),
    sliderHumor: document.getElementById("slider-humor"),
    labelProf: document.getElementById("label-prof"),
    labelHumor: document.getElementById("label-humor"),
    selectFramework: document.getElementById("select-framework"),
    btnGenerate: document.getElementById("btn-generate"),
    editorBody: document.getElementById("editor-body"),
    
    // Stats
    statChars: document.getElementById("stat-chars"),
    statWords: document.getElementById("stat-words"),
    statReadability: document.getElementById("stat-readability"),
    statDensity: document.getElementById("stat-density"),
    
    // Buttons
    btnCopy: document.getElementById("btn-copy"),
    btnWebhook: document.getElementById("btn-webhook"),
    btnPuppeteer: document.getElementById("btn-puppeteer"),
    
    // Previews
    tabButtons: document.querySelectorAll(".tab-btn"),
    previewLinkedin: document.getElementById("preview-linkedin"),
    previewTwitter: document.getElementById("preview-twitter"),
    previewFacebook: document.getElementById("preview-facebook"),
    
    // Graphic Canvas Panel
    canvasText: document.getElementById("input-banner-text"),
    gradBubbles: document.querySelectorAll(".grad-bubble"),
    sliderFontSize: document.getElementById("slider-font-size"),
    labelFontSize: document.getElementById("label-font-size"),
    btnExportCanvas: document.getElementById("btn-export-canvas"),
    
    // Hashtags Hub Nodes
    brandTags: document.getElementById("brand-tags"),
    nicheTags: document.getElementById("niche-tags"),
    viralTags: document.getElementById("viral-tags"),
    btnCopyHashtags: document.getElementById("btn-copy-hashtags"),
    
    // Comments Planner Nodes
    commentBody: document.getElementById("comment-body"),
    btnCopyFirstComment: document.getElementById("btn-copy-first-comment"),
    replyTemplatesBox: document.getElementById("reply-templates-box"),
    btnRefreshReplies: document.getElementById("btn-refresh-replies"),

    // Webhook settings
    btnConfigToggle: document.getElementById("btn-config-toggle"),
    configPanel: document.getElementById("config-panel"),
    configChevron: document.getElementById("config-chevron"),
    webhookUrl: document.getElementById("webhook-url"),
    webhookPayload: document.getElementById("webhook-payload"),
    automationServerUrl: document.getElementById("automation-server-url"),
    
    // App Status
    serverStatusBadge: document.getElementById("server-status"),
    serverStatusText: document.getElementById("server-status-text"),
    activityLog: document.getElementById("activity-log"),
    bookmarkletLink: document.getElementById("bookmarklet-link")
  };

  // --- INITIALIZATION ---
  initApp();

  function initApp() {
    // Sync configuration values from state
    if (el.automationServerUrl) {
      el.automationServerUrl.value = state.automationServerUrl;
    }

    // 1. Check for local Node.js automation server status
    checkServerConnection();
    setInterval(checkServerConnection, 5000); // Poll every 5s

    // 2. Render default visual graphic banner
    FZCanvas.render(state.bannerText, state.bannerGradient, state.bannerFontSize);
    syncCanvasToPreviews();
    
    // 3. Sync bookmarklet local directory path
    syncBookmarkletPath();

    // 4. Parse incoming Curator bookmarklet query parameters
    parseQueryParams();

    // 5. Register all Event Listeners
    registerEventListeners();
    
    logToTerminal("System initialized. Ready for automation.", "info");
  }

  // --- HEALTH CHECK POLL ---
  async function checkServerConnection() {
    try {
      const response = await fetch(`${state.automationServerUrl.replace(/\/$/, "")}/status`, { method: "GET", mode: "cors" });
      if (response.ok) {
        if (!state.isServerConnected) {
          state.isServerConnected = true;
          el.serverStatusBadge.classList.add("connected");
          el.serverStatusText.textContent = "Server: Connected";
          el.btnPuppeteer.removeAttribute("disabled");
          logToTerminal("Automation backend server connected! Auto-posting active.", "success");
        }
      }
    } catch (err) {
      if (state.isServerConnected) {
        state.isServerConnected = false;
        el.serverStatusBadge.classList.remove("connected");
        el.serverStatusText.textContent = "Server: Offline";
        el.btnPuppeteer.setAttribute("disabled", "true");
        logToTerminal("Local automation server went offline. Direct posting disabled.", "error");
      }
    }
  }

  // Sync bookmarklet link dynamically to match current HTML file location
  function syncBookmarkletPath() {
    const currentLoc = window.location.href.split("?")[0];
    const jsBookmarklet = `javascript:(function(){const t=document.title,u=window.location.href;window.open('${currentLoc}?topic='+encodeURIComponent(t)+'&url='+encodeURIComponent(u),'_blank')})()`;
    el.bookmarkletLink.setAttribute("href", jsBookmarklet);
  }

  // Parser for curator parameters
  function parseQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");
    const url = params.get("url");
    
    if (topic && url) {
      logToTerminal(`Bookmarklet curation triggered: "${topic.substring(0, 30)}..."`, "info");
      el.inputTopic.value = `Why you need to check out: ${topic}`;
      el.canvasText.value = topic;
      state.bannerText = topic;
      
      // Auto generate post with curator context
      setTimeout(() => {
        el.btnGenerate.click();
        
        // Append URL automatically to bottom of generated editor text
        setTimeout(() => {
          el.editorBody.value += `\n\nLink: ${url}`;
          updatePreviews();
          logToTerminal("Added curated bookmark source link to the post footer.", "info");
        }, 300);
      }, 500);
    }
  }

  // Extracts core keywords from the post copy to acknowledge the content context
  function extractKeywordsFromPost(postText) {
    if (!postText) return "";
    
    // Remove links, hashtags, emojis, and punctuation
    const clean = postText
      .replace(/https?:\/\/\S+/g, "") // remove URLs
      .replace(/#\w+/g, "") // remove hashtags
      .replace(/[^\w\s]/g, "") // remove punctuation
      .replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, ""); // remove emojis
    
    // Split to words, filter out common filler / stop words
    const stopWords = new Set([
      "the", "a", "an", "and", "or", "but", "is", "are", "was", "were", "to", "for", "in", "on", "at", "by", 
      "with", "about", "your", "you", "our", "we", "this", "that", "it", "here", "using", "how", "why", "what", 
      "which", "will", "would", "should", "from", "key", "keys", "secret", "secrets", "lesson", "lessons", 
      "step", "steps", "points", "point", "need", "know", "best", "great", "crucial", "crucials", "post", "posts", "read"
    ]);
    
    const words = clean.toLowerCase().split(/\s+/).filter(word => {
      return word.length > 3 && !stopWords.has(word);
    });
    
    // Get unique list of keywords
    const uniqueKeywords = [...new Set(words)];
    
    // Return top unique keywords array
    return uniqueKeywords.slice(0, 6);
  }

  // --- REGISTER INTERACTION LISTENERS ---
  function registerEventListeners() {
    
    // Brand Persona Selectors
    el.personaCards.forEach(card => {
      card.addEventListener("click", () => {
        el.personaCards.forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        state.currentPersona = card.dataset.persona;
        
        // Adjust tone values depending on persona selection
        if (state.currentPersona === "visionary") {
          updateSliders(75, 25);
        } else if (state.currentPersona === "growth") {
          updateSliders(60, 40);
        } else if (state.currentPersona === "creative") {
          updateSliders(40, 60);
        }
        
        logToTerminal(`Selected Brand Persona: ${card.querySelector("span").textContent}`, "info");
      });
    });

    // Tone Sliders
    el.sliderProf.addEventListener("input", (e) => {
      state.professional = e.target.value;
      el.labelProf.textContent = `${state.professional}%`;
      // Inverse the humor
      state.humor = 100 - state.professional;
      el.sliderHumor.value = state.humor;
      el.labelHumor.textContent = `${state.humor}%`;
    });

    el.sliderHumor.addEventListener("input", (e) => {
      state.humor = e.target.value;
      el.labelHumor.textContent = `${state.humor}%`;
      // Inverse the professional
      state.professional = 100 - state.humor;
      el.sliderProf.value = state.professional;
      el.labelProf.textContent = `${state.professional}%`;
    });

    // Generate Brand Draft Action
    el.btnGenerate.addEventListener("click", () => {
      const topic = el.inputTopic.value.trim();
      if (!topic) {
        logToTerminal("Please enter a topic before generating.", "error");
        return;
      }

      el.btnGenerate.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Structuring value...`;
      logToTerminal(`Compiling post copy using AI Template engine...`, "info");
      
      setTimeout(() => {
        const framework = el.selectFramework.value;
        const tone = { professional: state.professional, humor: state.humor };
        const generatedPost = CopywritingTemplates[framework].generate(topic, tone, state.currentPersona);
        
        el.editorBody.value = generatedPost;
        state.editorContent = generatedPost;
        
        // Sync to canvas designer text too
        el.canvasText.value = topic;
        state.bannerText = topic;
        FZCanvas.render(state.bannerText, state.bannerGradient, state.bannerFontSize);
        syncCanvasToPreviews();

        updatePreviews();
        
        // --- NEW: Generate Optimized Hashtags Cloud & Comments Planner ---
        generateHashtagsHub(generatedPost);
        generateCommentsPlan(generatedPost);
        
        el.btnGenerate.innerHTML = `<i class="fa-solid fa-bolt"></i> Generate Brand Draft`;
        logToTerminal(`Copy draft generated using ${CopywritingTemplates[framework].name}!`, "success");
      }, 600);
    });

    // Editor live inputs
    el.editorBody.addEventListener("input", (e) => {
      state.editorContent = e.target.value;
      updatePreviews();
    });

    // Clipboard Copy
    el.btnCopy.addEventListener("click", () => {
      const text = el.editorBody.value.trim();
      if (!text) {
        logToTerminal("Nothing to copy.", "error");
        return;
      }
      
      navigator.clipboard.writeText(text)
        .then(() => {
          const oldHTML = el.btnCopy.innerHTML;
          el.btnCopy.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--success)"></i> Copied!`;
          logToTerminal("Formatted post text copied to clipboard successfully.", "success");
          
          setTimeout(() => {
            el.btnCopy.innerHTML = oldHTML;
          }, 2000);
        })
        .catch(err => {
          logToTerminal("Clipboard write blocked: " + err, "error");
        });
    });

    // Webhook Publishing
    el.btnWebhook.addEventListener("click", async () => {
      const text = el.editorBody.value.trim();
      const url = el.webhookUrl.value.trim();
      
      if (!text) {
        logToTerminal("Please write some content first.", "error");
        return;
      }
      if (!url) {
        logToTerminal("Please set a Webhook URL in the mapping section below.", "error");
        // Auto open config section
        el.configPanel.classList.add("show");
        el.configChevron.className = "fa-solid fa-chevron-up";
        el.webhookUrl.focus();
        return;
      }

      el.btnWebhook.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Triggering webhooks...`;
      logToTerminal("Connecting to Webhook endpoint...", "info");

      try {
        // Construct interpolated payload
        const rawPayload = el.webhookPayload.value;
        const cleanPayload = rawPayload
          .replace("{{title}}", el.inputTopic.value.replace(/"/g, '\\"'))
          .replace("{{body}}", text.replace(/\n/g, '\\n').replace(/"/g, '\\"'))
          .replace("{{timestamp}}", new Date().toISOString());

        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: cleanPayload
        });

        if (response.ok) {
          logToTerminal("Post dispatched to Webhook successfully! Triggered automated pipelines.", "success");
        } else {
          logToTerminal(`Webhook returned error status: ${response.status}`, "error");
        }
      } catch (err) {
        logToTerminal("Webhook dispatch failed: " + err.message, "error");
      } finally {
        el.btnWebhook.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Publish to Webhook`;
      }
    });

    // Puppeteer Local Automation Trigger
    el.btnPuppeteer.addEventListener("click", async () => {
      const text = el.editorBody.value.trim();
      if (!text) {
        logToTerminal("Nothing to post.", "error");
        return;
      }
      if (!state.isServerConnected) {
        logToTerminal("Node.js automation server is offline. Check backend instructions.", "error");
        return;
      }

      el.btnPuppeteer.setAttribute("disabled", "true");
      el.btnPuppeteer.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Auto-Posting...`;
      logToTerminal("Sending post data to automation server...", "info");

      try {
        const response = await fetch(`${state.automationServerUrl.replace(/\/$/, "")}/publish`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postBody: text })
        });

        const result = await response.json();
        if (response.ok) {
          logToTerminal(`Puppeteer success: ${result.message}`, "success");
        } else {
          logToTerminal(`Puppeteer automation server error: ${result.error}`, "error");
        }
      } catch (err) {
        logToTerminal("Failed to reach local Puppeteer server: " + err.message, "error");
      } finally {
        el.btnPuppeteer.removeAttribute("disabled");
        el.btnPuppeteer.innerHTML = `<i class="fa-solid fa-robot"></i> Run Auto-Posting`;
      }
    });

    // Mockup Tab Switches
    el.tabButtons.forEach(tab => {
      tab.addEventListener("click", () => {
        el.tabButtons.forEach(btn => btn.classList.remove("active"));
        tab.classList.add("active");
        
        state.selectedTab = tab.dataset.tab;
        
        // Hide all mockup pages, show current active
        const tabs = ["linkedin", "twitter", "facebook", "banner", "hashtags", "comments"];
        tabs.forEach(t => {
          const frame = document.getElementById(`tab-content-${t}`);
          if (frame) {
            frame.style.display = (t === state.selectedTab) ? "flex" : "none";
          }
        });
        
        logToTerminal(`Switched live preview mode to ${tab.textContent.trim()}`, "info");
      });
    });

    // SVG Canvas Design controls
    el.canvasText.addEventListener("input", (e) => {
      state.bannerText = e.target.value;
      FZCanvas.render(state.bannerText, state.bannerGradient, state.bannerFontSize);
      syncCanvasToPreviews();
    });

    el.gradBubbles.forEach(bubble => {
      bubble.addEventListener("click", () => {
        el.gradBubbles.forEach(b => b.classList.remove("active"));
        bubble.classList.add("active");
        state.bannerGradient = bubble.dataset.grad;
        FZCanvas.render(state.bannerText, state.bannerGradient, state.bannerFontSize);
        syncCanvasToPreviews();
      });
    });

    el.sliderFontSize.addEventListener("input", (e) => {
      state.bannerFontSize = parseInt(e.target.value);
      el.labelFontSize.textContent = `${state.bannerFontSize}px`;
      FZCanvas.render(state.bannerText, state.bannerGradient, state.bannerFontSize);
      syncCanvasToPreviews();
    });

    el.btnExportCanvas.addEventListener("click", () => {
      logToTerminal("Compiling and downloading high-resolution branded banner image...", "info");
      FZCanvas.exportPNG(state.bannerText, "fz_media_custom_banner.png");
    });

    // Webhook mapping drawer expander
    el.btnConfigToggle.addEventListener("click", () => {
      const isShow = el.configPanel.classList.toggle("show");
      el.configChevron.className = isShow ? "fa-solid fa-chevron-up" : "fa-solid fa-chevron-down";
    });

    // Automation Server URL changes
    if (el.automationServerUrl) {
      el.automationServerUrl.addEventListener("input", (e) => {
        const value = e.target.value.trim() || "http://localhost:3001";
        state.automationServerUrl = value;
        localStorage.setItem("fz_automation_server_url", value);
        checkServerConnection(); // Trigger check immediately
      });
    }
  }

  // --- SYNC INTERACTION STATES ---
  function updateSliders(prof, humor) {
    state.professional = prof;
    state.humor = humor;
    el.sliderProf.value = prof;
    el.sliderHumor.value = humor;
    el.labelProf.textContent = `${prof}%`;
    el.labelHumor.textContent = `${humor}%`;
  }

  function updatePreviews() {
    const text = el.editorBody.value;
    
    // Character and Word metrics calculation
    const charCount = text.length;
    const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    
    el.statChars.textContent = charCount;
    el.statWords.textContent = wordCount;
    
    // Readability Score estimate
    const readingScore = Math.max(40, 100 - Math.floor(charCount / 35));
    el.statReadability.textContent = `${readingScore}%`;
    
    // Twitter Specific Warning indicators
    if (charCount > 280) {
      el.statChars.classList.add("warning");
      el.statChars.style.color = "var(--danger)";
    } else {
      el.statChars.classList.remove("warning");
      el.statChars.style.color = "var(--accent)";
    }

    // Format line breaks for mockup cards
    const cleanHTML = text.replace(/\n/g, "<br>");
    el.previewLinkedin.innerHTML = cleanHTML || "Draft text details will showcase here...";
    el.previewTwitter.innerHTML = cleanHTML || "Tweet copy details will showcase here...";
    el.previewFacebook.innerHTML = cleanHTML || "Post details will showcase here...";
    
    // Sync designed banner to feed mockup images
    syncCanvasToPreviews();
  }

  // Generates and synchronizes the base64 SVG banner preview in real-time inside social feeds
  function syncCanvasToPreviews() {
    try {
      const dataUrl = FZCanvas.getSVGDataUrl(state.bannerText, state.bannerGradient, state.bannerFontSize);
      
      const linkedinImg = document.getElementById("linkedin-banner-img");
      const twitterImg = document.getElementById("twitter-banner-img");
      const facebookImg = document.getElementById("facebook-banner-img");
      
      if (linkedinImg) linkedinImg.src = dataUrl;
      if (twitterImg) twitterImg.src = dataUrl;
      if (facebookImg) facebookImg.src = dataUrl;
      
      const linkedinContainer = document.getElementById("banner-in-linkedin");
      const twitterContainer = document.getElementById("banner-in-twitter");
      const facebookContainer = document.getElementById("banner-in-facebook");
      
      if (linkedinContainer) linkedinContainer.style.display = "block";
      if (twitterContainer) twitterContainer.style.display = "block";
      if (facebookContainer) facebookContainer.style.display = "block";
    } catch (err) {
      console.error("Error synchronizing canvas to feed previews:", err);
    }
  }

  // --- NEW: HASHTAG GENERATION AND TOGGLE HUB ---
  function generateHashtagsHub(postText) {
    el.brandTags.innerHTML = "";
    el.nicheTags.innerHTML = "";
    el.viralTags.innerHTML = "";
    
    const keywords = extractKeywordsFromPost(postText);
    
    const tags = {
      brand: ["fzmedia", "fzmediaflow", "fzmediadigital"],
      niche: [],
      viral: ["viralmarketing", "b2bgrowth", "marketingops", "systemgrowth", "digitalstrategy"]
    };

    // Dynamically compile niche tags from NLP keywords
    keywords.forEach(kw => {
      tags.niche.push(kw);
      if (kw === "content") tags.niche.push("contentmarketing");
      if (kw === "automation") tags.niche.push("marketingautomation");
      if (kw === "growth") tags.niche.push("growthhacking");
    });
    
    // Deduplicate
    tags.niche = [...new Set(tags.niche)].slice(0, 6);

    state.activeTags = [...tags.brand, ...tags.niche, ...tags.viral];

    // Render Tag Badges
    tags.brand.forEach(tag => renderPillBadge(tag, el.brandTags));
    tags.niche.forEach(tag => renderPillBadge(tag, el.nicheTags));
    tags.viral.forEach(tag => renderPillBadge(tag, el.viralTags));

    // Wire up dynamic Copy Tag Stack Action
    el.btnCopyHashtags.onclick = () => {
      const hashtagString = state.activeTags.map(t => `#${t}`).join(" ");
      navigator.clipboard.writeText(hashtagString).then(() => {
        logToTerminal("Copied full optimized hashtag stack to clipboard!", "success");
        const oldHTML = el.btnCopyHashtags.innerHTML;
        el.btnCopyHashtags.innerHTML = `<i class="fa-solid fa-circle-check"></i> Copied Stack!`;
        setTimeout(() => el.btnCopyHashtags.innerHTML = oldHTML, 1500);
      });
    };
  }

  function renderPillBadge(tag, container) {
    const pill = document.createElement("span");
    pill.style.padding = "6px 14px";
    pill.style.fontSize = "11px";
    pill.style.fontWeight = "600";
    pill.style.borderRadius = "20px";
    pill.style.cursor = "pointer";
    pill.style.display = "inline-flex";
    pill.style.alignItems = "center";
    pill.style.transition = "all 0.2s";
    
    // Check if tag is currently active in editor
    const cleanText = el.editorBody.value;
    const isPresent = new RegExp(`#${tag}\\b`, "i").test(cleanText);
    
    if (isPresent) {
      pill.style.background = "var(--grad-primary)";
      pill.style.color = "white";
      pill.style.border = "none";
    } else {
      pill.style.background = "rgba(255,255,255,0.05)";
      pill.style.color = "var(--text-muted)";
      pill.style.border = "1px solid var(--border-glow)";
    }

    pill.textContent = `#${tag}`;

    // Click handler: dynamic toggle injection/removal
    pill.onclick = () => {
      const editorText = el.editorBody.value;
      const tagPattern = new RegExp(`\\s*#${tag}\\b`, "gi");
      
      if (tagPattern.test(editorText)) {
        // Remove from editor
        el.editorBody.value = editorText.replace(tagPattern, "").trim();
        logToTerminal(`Removed hashtag #${tag} from post body.`, "info");
      } else {
        // Append to editor
        el.editorBody.value = (editorText.trim() + " #" + tag).trim();
        logToTerminal(`Appended hashtag #${tag} to post body.`, "success");
      }
      
      // Update UI Previews and refresh hashtag clouds
      updatePreviews();
      refreshPillStates();
    };

    container.appendChild(pill);
  }

  function refreshPillStates() {
    el.brandTags.innerHTML = "";
    el.nicheTags.innerHTML = "";
    el.viralTags.innerHTML = "";
    
    const cleanText = el.editorBody.value;
    state.activeTags.forEach(tag => {
      let targetContainer = el.nicheTags;
      if (["fzmedia", "fzmediaflow", "fzmediadigital"].includes(tag)) {
        targetContainer = el.brandTags;
      } else if (["viralmarketing", "b2bgrowth", "marketingops", "systemgrowth", "digitalstrategy"].includes(tag)) {
        targetContainer = el.viralTags;
      }
      renderPillBadge(tag, targetContainer);
    });
  }

  // --- NEW: COMMENTS AND REPLY TEMPLATES PLANNERS ---
  function generateCommentsPlan(postText) {
    const keywords = extractKeywordsFromPost(postText);
    const themePhrase = keywords.slice(0, 3).join(" & ");
    
    // Generate First Comment with CTA Link
    const ctaLink = "https://fzmedia.digital/deep-dive";
    const comments = [
      `💡 Want to dive deeper into our case studies on ${themePhrase}? Check out the full breakdown and scaling blueprints on our site: ${ctaLink}\n\nWhat are your thoughts on this? Let's discuss in the feed!`,
      `🔥 We actually built out a custom automation system resolving this exact roadblock. Grab our free checklists and template packages here: ${ctaLink}`,
      `🎯 Read our deep-dive analysis on how we scale content workflows dynamically: ${ctaLink}\n\nFeel free to DM me if you want a custom audit for your agency operations!`
    ];

    const randomComment = comments[Math.floor(Math.random() * comments.length)];
    el.commentBody.value = randomComment;

    // Wire Copy comment action
    el.btnCopyFirstComment.onclick = () => {
      navigator.clipboard.writeText(el.commentBody.value.trim()).then(() => {
        logToTerminal("Copied algorithmic First Comment to clipboard!", "success");
        const oldHTML = el.btnCopyFirstComment.innerHTML;
        el.btnCopyFirstComment.innerHTML = `<i class="fa-solid fa-circle-check"></i> Comment Copied!`;
        setTimeout(() => el.btnCopyFirstComment.innerHTML = oldHTML, 1500);
      });
    };

    // A rich database of B2B engagement reply structures
    const repliesPool = [
      {
        label: "🤝 Agree & Expand Template",
        text: `Spot on! When scaling, having solid frameworks is everything. Consistency is what separates standard brands from viral authorities.`
      },
      {
        label: "🚀 Value-Add Template",
        text: `Exactly! We actually resolved this exact bottleneck for a client recently. The shift in engagement was compounding once automation was set up.`
      },
      {
        label: "📞 Conversation Starter",
        text: `Appreciate the input! Have you faced this specific workflow bottleneck in your own agency operations? Let's connect.`
      },
      {
        label: "📊 Data & Metrics Hook",
        text: `Compounding returns! The data shows that agencies automating their post pipelines capture 3x more inbound leads with zero extra headcount.`
      },
      {
        label: "🛠️ The Pragmatic Builder",
        text: `Agreed. Tools are only as good as the builders behind them. We focus heavily on clean layouts and reliable execution protocols.`
      },
      {
        label: "💡 Authority Positioner",
        text: `Well said. The ultimate bottleneck isn't content creation—it is content operational scaling. Systems beat random acts of genius every time.`
      },
      {
        label: "🔥 Case Study Pitch",
        text: `This is exactly the framework we deployed for our agency partners this quarter. The increase in CTR was almost immediate.`
      },
      {
        label: "📈 Growth Metrics Reply",
        text: `Spot on. Standard B2B posting averages a 1.2% CTR. By separating the links into the first comment, that compounds to over 4% easily.`
      },
      {
        label: "🎯 Direct Collaboration Starter",
        text: `Love this take. I'd actually love to send over a quick 2-page case study that maps out how we solved this. Feel free to DM me!`
      }
    ];

    // Shuffle and render 3 random reply card templates
    function renderReplies() {
      el.replyTemplatesBox.innerHTML = "";
      
      const shuffled = [...repliesPool].sort(() => 0.5 - Math.random());
      const selectedReplies = shuffled.slice(0, 3);

      selectedReplies.forEach(reply => {
        const card = document.createElement("div");
        card.style.background = "rgba(0, 0, 0, 0.25)";
        card.style.border = "1px solid var(--border-glow)";
        card.style.borderRadius = "8px";
        card.style.padding = "8px 12px";
        card.style.cursor = "pointer";
        card.style.display = "flex";
        card.style.flexDirection = "column";
        card.style.gap = "4px";
        card.style.opacity = "0";
        card.style.transform = "translateY(5px)";
        card.style.transition = "all 0.3s ease";
        
        card.innerHTML = `
          <span style="font-size: 11px; font-weight: 700; color: var(--accent);"><i class="fa-regular fa-clone"></i> ${reply.label}</span>
          <span style="font-size: 10px; color: var(--text-muted); line-height: 1.35;">${reply.text}</span>
        `;
        
        // Hover effects
        card.onmouseover = () => { card.style.borderColor = "var(--accent)"; card.style.transform = "translateY(-1px)"; };
        card.onmouseout = () => { card.style.borderColor = "var(--border-glow)"; card.style.transform = "none"; };

        card.onclick = () => {
          navigator.clipboard.writeText(reply.text).then(() => {
            logToTerminal(`Copied Reply Template: "${reply.label}"`, "success");
            card.style.borderColor = "var(--success)";
            setTimeout(() => card.style.borderColor = "var(--border-glow)", 1500);
          });
        };
        
        el.replyTemplatesBox.appendChild(card);
        
        // Dynamic fade-in entrance
        setTimeout(() => {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        }, 50);
      });
    }

    // Render initial set
    renderReplies();

    // Wire up Load More click listener to refresh replies
    el.btnRefreshReplies.onclick = () => {
      el.btnRefreshReplies.innerHTML = `<i class="fa-solid fa-arrows-rotate fa-spin"></i> Loading`;
      logToTerminal("Shuffling and loading fresh engagement reply templates...", "info");
      
      setTimeout(() => {
        renderReplies();
        el.btnRefreshReplies.innerHTML = `<i class="fa-solid fa-arrows-rotate"></i> Load More`;
        logToTerminal("New engagement reply cards compiled! Click to copy.", "success");
      }, 400);
    };
  }

  // Logger helper to add beautiful live entries inside terminal box
  function logToTerminal(message, type = "info") {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const entry = document.createElement("div");
    entry.className = "log-entry";
    
    let typeClass = "log-info";
    if (type === "success") typeClass = "log-success";
    if (type === "error") typeClass = "log-error";
    
    entry.innerHTML = `
      <span class="log-time">[${time}]</span>
      <span class="${typeClass}">${message}</span>
    `;
    
    el.activityLog.appendChild(entry);
    // Keep scrolled to bottom
    el.activityLog.scrollTop = el.activityLog.scrollHeight;
  }

});
