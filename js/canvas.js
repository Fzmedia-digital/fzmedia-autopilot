/**
 * FZ-Media AutoPilot - Interactive SVG Banner Builder
 * Draws beautiful branded image banners client-side and exports them to PNG.
 * Bypasses local file sandbox constraints using Base64 data streams.
 */

const FZCanvas = {
  // Configured modern gradient libraries
  gradients: {
    obsidian: { name: "FZ Obsidian", stop1: "#0F0F12", stop2: "#1F1F2A", text: "#FFFFFF", accent: "#8B5CF6" },
    cyberpunk: { name: "Cyber Violet", stop1: "#7C3AED", stop2: "#DB2777", text: "#FFFFFF", accent: "#06B6D4" },
    ocean: { name: "Cobalt Blue", stop1: "#06B6D4", stop2: "#2563EB", text: "#FFFFFF", accent: "#10B981" },
    sunset: { name: "Solar Glow", stop1: "#F59E0B", stop2: "#EF4444", text: "#FFFFFF", accent: "#FDE047" },
    emerald: { name: "Mint Fresh", stop1: "#10B981", stop2: "#065F46", text: "#FFFFFF", accent: "#A7F3D0" }
  },

  currentGrad: "obsidian",
  fontSize: 24,

  // Render SVG to the viewport
  render: function(text, gradientKey = "obsidian", fontSize = 24) {
    this.currentGrad = gradientKey;
    this.fontSize = fontSize;
    
    const grad = this.gradients[gradientKey] || this.gradients.obsidian;
    const viewport = document.getElementById("canvas-viewport");
    if (!viewport) return;

    // Apply linear gradient styling directly to viewport background
    viewport.style.background = `linear-gradient(135deg, ${grad.stop1} 0%, ${grad.stop2} 100%)`;
    viewport.style.border = `1px solid rgba(255, 255, 255, 0.1)`;
    
    // Draw the content in the viewport wrapper
    const tag = viewport.querySelector(".canvas-logo-tag");
    const textArea = viewport.querySelector(".canvas-text-area");
    const subTag = viewport.querySelector(".canvas-sub-tag");
    
    if (tag) {
      tag.innerHTML = `⚡ <span style="background: linear-gradient(to right, #ffffff, ${grad.accent}); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">FZ-MEDIA</span>`;
    }
    
    if (textArea) {
      textArea.style.fontSize = `${fontSize}px`;
      textArea.style.color = grad.text;
      textArea.textContent = text || "Write an engaging headline to generate a custom banner...";
    }
    
    if (subTag) {
      subTag.style.color = grad.accent;
    }
  },

  // Generates a self-contained inline SVG string
  compileSVGString: function(text, gradientKey, fontSize) {
    const grad = this.gradients[gradientKey] || this.gradients.obsidian;
    const width = 1200;
    const height = 630;
    
    // Text Wrapping Helper for SVG
    const words = (text || "FZ-Media AutoPilot").split(" ");
    let lines = [];
    let currentLine = "";
    
    // Wrap words into lines based on approximate character length
    const charsPerLine = Math.floor(620 / (fontSize * 0.55));
    words.forEach(word => {
      if ((currentLine + " " + word).length <= charsPerLine) {
        currentLine += (currentLine ? " " : "") + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    });
    if (currentLine) lines.push(currentLine);
    
    // Construct inline SVG markup
    const textStartY = 240;
    const textLineHeight = fontSize * 1.5;
    
    let textSVGChunks = "";
    lines.forEach((line, i) => {
      textSVGChunks += `<text x="80" y="${textStartY + (i * textLineHeight)}" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize * 1.6}px" font-weight="700" fill="${grad.text}">${this.escapeHTML(line)}</text>`;
    });

    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${grad.stop1}" />
            <stop offset="100%" stop-color="${grad.stop2}" />
          </linearGradient>
          <filter id="svg-blur-60" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="60" />
          </filter>
          <filter id="svg-blur-50" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="50" />
          </filter>
        </defs>
        
        <!-- Background -->
        <rect width="100%" height="100%" fill="url(#grad)" />
        
        <!-- Decorative Glow Rings -->
        <circle cx="${width}" cy="${height * 0.8}" r="280" fill="${grad.accent}" opacity="0.07" filter="url(#svg-blur-60)" />
        <circle cx="0" cy="0" r="220" fill="${grad.accent}" opacity="0.05" filter="url(#svg-blur-50)" />
        
        <!-- Logo Badge -->
        <g transform="translate(80, 80)">
          <rect width="48" height="48" rx="12" fill="url(#grad)" stroke="${grad.accent}" stroke-width="2" />
          <text x="24" y="32" font-family="system-ui, -apple-system, sans-serif" font-size="22px" font-weight="800" fill="#FFFFFF" text-anchor="middle">FZ</text>
          <text x="70" y="30" font-family="system-ui, -apple-system, sans-serif" font-size="20px" font-weight="800" fill="#FFFFFF">FZ-MEDIA</text>
          <text x="70" y="44" font-family="system-ui, -apple-system, sans-serif" font-size="10px" font-weight="600" fill="${grad.accent}" letter-spacing="1.5px">AUTOPILOT</text>
        </g>
        
        <!-- Main Headline Text -->
        ${textSVGChunks}
        
        <!-- Footer Divider -->
        <line x1="80" y1="520" x2="1120" y2="520" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />
        
        <!-- Footer Info -->
        <text x="80" y="560" font-family="system-ui, sans-serif" font-size="14px" font-weight="600" fill="${grad.accent}" letter-spacing="1.5px">MEDIA INTEL & STRATEGY</text>
        <text x="1120" y="560" font-family="system-ui, sans-serif" font-size="13px" font-weight="500" fill="rgba(255,255,255,0.6)" text-anchor="end">fzmedia.digital</text>
      </svg>
    `.trim();
  },

  // Returns a safe Base64 SVG Data URL for real-time preview card rendering
  getSVGDataUrl: function(text, gradientKey, fontSize) {
    const svgString = this.compileSVGString(text, gradientKey, fontSize);
    const base64Svg = btoa(unescape(encodeURIComponent(svgString)));
    return 'data:image/svg+xml;base64,' + base64Svg;
  },

  // Export the current layout to a PNG file in high resolution (1200x630 px)
  exportPNG: function(text, fileName = "fz_media_custom_banner.png") {
    const width = 1200;
    const height = 630;
    const svgString = this.compileSVGString(text, this.currentGrad, this.fontSize);
    
    // Encode SVG string to Base64 to bypass local file taints completely!
    const base64Svg = btoa(unescape(encodeURIComponent(svgString)));
    const urlString = 'data:image/svg+xml;base64,' + base64Svg;
    
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    // Define onload handler first to prevent race condition before setting src
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      
      // Draw image to canvas
      ctx.drawImage(img, 0, 0);
      
      // Convert Canvas to Data URL and download
      try {
        const pngUrl = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.href = pngUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      } catch (err) {
        console.error("Local sandbox blocked toDataURL. Falling back to direct vector SVG...", err);
        this.fallbackSvgDownload(urlString, fileName);
      }
    };
    
    // Fallback if image fails to load (e.g. strict sandbox settings)
    img.onerror = (err) => {
      console.warn("Canvas export failed to load image. Downloading high-res vector SVG as fallback...", err);
      this.fallbackSvgDownload(urlString, fileName);
    };
    
    img.src = urlString;
  },

  // Helper to fallback to high-fidelity vector SVG download
  fallbackSvgDownload: function(urlString, fileName) {
    const svgLink = document.createElement("a");
    svgLink.href = urlString;
    svgLink.download = fileName.replace(".png", ".svg");
    document.body.appendChild(svgLink);
    svgLink.click();
    document.body.removeChild(svgLink);
  },

  escapeHTML: function(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
};
