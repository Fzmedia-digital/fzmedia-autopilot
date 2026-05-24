/**
 * FZ-Media Curator - Browser Bookmarklet Script
 * 
 * INSTRUCTIONS:
 * 1. Drag the "FZ Curator" button from the header of your dashboard to your browser's Bookmark Bar.
 *    OR
 * 2. Create a new bookmark in your browser manually, name it "FZ Curator", and paste the code below into the URL field.
 * 
 * HOW TO USE:
 * While surfing the web, whenever you find an interesting article, blog, or video:
 * - Click the "FZ Curator" bookmark.
 * - It will instantly open your local FZ-Media AutoPilot Dashboard.
 * - The topic will be pre-filled with the article's title, and the source URL will be queued at the footer!
 * - Click "Generate Brand Draft" to have a high-performing post ready in 2 seconds!
 */

javascript:(function(){
  const title = encodeURIComponent(document.title);
  const url = encodeURIComponent(window.location.href);
  
  // Dynamic link to your local FZ-Media AutoPilot file
  const autopilotPath = 'd:/Rifat Work/FZ-Media/automation tool/index.html';
  const finalUrl = `file:///${autopilotPath}?topic=${title}&url=${url}`;
  
  window.open(finalUrl, '_blank');
})();
