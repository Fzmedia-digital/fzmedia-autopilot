/**
 * FZ-Media AutoPilot Copywriting Templates Library
 * High-performance framework generators for various platforms and voices.
 * Incorporates topic NLP cleaning and natural sentence structure fits.
 */

const CopywritingTemplates = {
  // AIDA: Attention, Interest, Desire, Action
  aida: {
    name: "AIDA Framework",
    desc: "Best for product announcements, service pitches, and conversion-oriented updates.",
    generate: (topic, tone, persona) => {
      const cleanSubject = cleanTopicForSentence(topic);
      const hook = getHook(cleanSubject, persona);
      const interest = getInterest(cleanSubject, tone);
      const desire = getDesire(cleanSubject, persona);
      const action = getAction(cleanSubject, persona);
      const hashtags = getHashtags(topic, 3);
      
      return `${hook}\n\n${interest}\n\n${desire}\n\n👉 ${action}\n\n${hashtags}`;
    }
  },

  // PAS: Problem, Agitate, Solve
  pas: {
    name: "PAS (Problem - Agitate - Solve)",
    desc: "Highly engaging storytelling style. Highlights pain points before providing a clean solution.",
    generate: (topic, tone, persona) => {
      const cleanSubject = cleanTopicForSentence(topic);
      const problem = getProblem(cleanSubject, persona);
      const agitate = getAgitate(cleanSubject, tone);
      const solution = getSolution(cleanSubject, persona);
      const cta = getCTA(persona);
      const hashtags = getHashtags(topic, 4);

      return `🚨 ${problem}\n\n💥 ${agitate}\n\n💡 Here is the good news: ${solution}\n\n👇 Let me know in the comments:\n${cta}\n\n${hashtags}`;
    }
  },

  // Growth Listicle
  listicle: {
    name: "Growth Listicle",
    desc: "A rapid-read bullet list packing high informational density. Perfect for Twitter and LinkedIn threads.",
    generate: (topic, tone, persona) => {
      const cleanSubject = cleanTopicForSentence(topic);
      const intro = getIntro(topic, persona); // Keep raw topic for the title hook e.g. "5 keys to..."
      const points = getBulletPoints(cleanSubject, tone);
      const takeaway = getTakeaway(tone);
      const cta = getCTA(persona);
      const hashtags = getHashtags(topic, 2);

      return `${intro}\n\n${points}\n\n🎯 Key Takeaway: ${takeaway}\n\n💬 ${cta}\n\n${hashtags}`;
    }
  },

  // Narrative Storytelling
  story: {
    name: "Narrative Hook & Story",
    desc: "Ultra-high-engagement personal branding hook. Draws the reader in with an organic narrative arc.",
    generate: (topic, tone, persona) => {
      const cleanSubject = cleanTopicForSentence(topic);
      const storyHook = getStoryHook(cleanSubject, persona);
      const buildUp = getBuildUp(cleanSubject, tone);
      const epipheny = getEpipheny(cleanSubject, tone);
      const moral = getMoral(persona);
      const hashtags = getHashtags(topic, 3);

      return `${storyHook}\n\n${buildUp}\n\nThen it hit me...\n\n${epipheny}\n\n✨ The lesson? ${moral}\n\n👇 What's your take on this?\n\n${hashtags}`;
    }
  }
};

/* --- HELPER SUB-GENERATORS (COMPOSABLE DATA) --- */

function cleanTopicForSentence(topic) {
  let clean = topic.trim();
  
  // Remove bullet headers: e.g., "5 keys to", "3 secrets of", "10 ways to", "how to"
  clean = clean.replace(/^\d+\s*(keys|secrets|ways|tips|steps|lessons|keys to|secrets of|ways to|tips for|steps to|lessons in|methods for)\s*/i, "");
  clean = clean.replace(/^(how to|why you should|why we need to)\s*/i, "");
  
  // Convert standard verbs to high-performing gerund ('ing') phrases for seamless sentence integration
  if (/^scale\b/i.test(clean)) {
    clean = clean.replace(/^scale\b/i, "scaling");
  } else if (/^automate\b/i.test(clean)) {
    clean = clean.replace(/^automate\b/i, "automating");
  } else if (/^grow\b/i.test(clean)) {
    clean = clean.replace(/^grow\b/i, "growing");
  } else if (/^write\b/i.test(clean)) {
    clean = clean.replace(/^write\b/i, "writing");
  } else if (/^build\b/i.test(clean)) {
    clean = clean.replace(/^build\b/i, "building");
  } else if (/^create\b/i.test(clean)) {
    clean = clean.replace(/^create\b/i, "creating");
  }
  
  return clean.charAt(0).toLowerCase() + clean.slice(1);
}

function getHook(subject, persona) {
  const hooks = {
    visionary: [
      `The future of ${subject} is shifting faster than most business leaders realize. Here is what is coming:`,
      `Most people look at ${subject} entirely wrong. Let's look at the underlying data:`
    ],
    growth: [
      `10x your output in ${subject} using this exact workflow. 🧵`,
      `If you're still doing ${subject} manually in 2026, you're losing money. Stop. Do this instead:`
    ],
    creative: [
      `I used to struggle with ${subject} until I made one small shift in my strategy. 🤯`,
      `Behind the scenes, we've been building a secret weapon for ${subject}. Here is the story:`
    ]
  };
  const list = hooks[persona] || hooks.visionary;
  return list[Math.floor(Math.random() * list.length)];
}

function getInterest(subject, tone) {
  if (tone.humor > 60) {
    return `Let's be honest: explaining ${subject} to a traditional board of directors is about as easy as explaining quantum physics to a goldfish. But the impact is real.`;
  }
  if (tone.professional > 60) {
    return `Analyzing the key indicators surrounding ${subject} reveals a compounding market opportunity that directly impacts organizational scaling and operational excellence.`;
  }
  return `Understanding ${subject} isn't just about reading the news—it is about identifying the critical bottlenecks and building systems that turn friction into flow.`;
}

function getDesire(subject, persona) {
  if (persona === 'growth') {
    return `Imagine cutting down 80% of your manual work while compounding your outreach and visibility by 3x. That is what proper execution achieves.`;
  }
  return `By deploying the right frameworks, you create an authority presence that automatically draws in high-value inbound opportunities while you sleep.`;
}

function getAction(subject, persona) {
  if (persona === 'growth') {
    return `Save this checklist, check out our bio for the link, or share this with an entrepreneur who needs to scale!`;
  }
  return `Read our deep dive on our site or schedule a call with the FZ-Media team to automate your system today!`;
}

function getProblem(subject, persona) {
  return `We see it every day: brands pouring thousands of dollars into ${subject} only to get zero engagement, empty comment sections, and generic AI noise.`;
}

function getAgitate(subject, tone) {
  if (tone.humor > 50) {
    return `It's painful. You spend hours writing, hit publish, and the only feedback is a pity-like from your cousin. Meanwhile, your competitors are getting featured on industry leaderboards.`;
  }
  return `This is not just a marketing failure—it is a massive leak in your business pipeline. Every unread post is a lost prospect going directly to a competitor who understands positioning.`;
}

function getSolution(subject, persona) {
  return `We redesigned our entire approach at FZ-Media to bypass the clutter entirely. By focusing on genuine storytelling, value-first insights, and optimized templates, our partners stand out immediately.`;
}

function getIntro(topic, persona) {
  // Captures the title hook of the topic (e.g. "5 keys to...")
  const capitalizedTopic = topic.trim().charAt(0).toUpperCase() + topic.trim().slice(1);
  return `${capitalizedTopic} that will save you 100+ hours of trial and error:`;
}

function getBulletPoints(subject, tone) {
  const points = [
    `1️⃣ Value-First Frameworks: Solve a concrete problem in the first sentence.`,
    `2️⃣ Whitespace Mastery: Break walls of text. Make your content scannable on mobile.`,
    `3️⃣ Tactile Prompts: Use relatable analogies over corporate buzzwords.`,
    `4️⃣ Conversational hooks: End with a open-ended question to fuel comment algorithms.`,
    `5️⃣ Seamless CTR: Never put the primary link in the main post body (keep it in the comments).`
  ];
  return points.join('\n');
}

function getTakeaway(tone) {
  return `Consistency beats intensity. The algorithm doesn't reward occasional genius; it rewards consistent, structured value.`;
}

function getCTA(persona) {
  const ctas = {
    visionary: "How are you adapting to these changes in your industry? Let's discuss.",
    growth: "Which of these points are you going to implement today? Drop it below!",
    creative: "Have you ever faced this bottleneck? Let me hear your thoughts!"
  };
  return ctas[persona] || ctas.visionary;
}

function getStoryHook(subject, persona) {
  return `Three years ago, we sat in a tiny studio trying to figure out how to scale ${subject}. We were burnt out, broke, and running out of ideas.`;
}

function getBuildUp(subject, tone) {
  return `We tried everything the 'gurus' suggested. We posted 5 times a day, used generic templates, and bought automation tools that got our accounts shadowbanned. It felt like shouting into a void.`;
}

function getEpipheny(subject, tone) {
  return `We stopped playing the algorithm's games and started writing to ONE specific person. We shared real failures, actual metrics, and step-by-step guides instead of vague theories.`;
}

function getMoral(persona) {
  return `Authenticity combined with systematic templates is the ultimate leverage in content creation. When you automate the tedious formatting, you free up space for real genius.`;
}

function getHashtags(topic, count = 3) {
  const clean = cleanTopicForSentence(topic).toLowerCase().replace(/[^a-z0-9\s]/g, "");
  const words = clean.split(/\s+/).filter(w => w.length > 3 && w !== "fzmedia" && w !== "media");
  
  const baseTags = ['fzmedia', 'contentmarketing', 'branding', 'automation', 'growth'];
  const tags = [];
  
  if (words.length > 0) {
    tags.push(words[0]);
    if (words[1] && words[1] !== words[0]) {
      tags.push(words[1]);
    }
  }
  
  while (tags.length < count) {
    const randomTag = baseTags[Math.floor(Math.random() * baseTags.length)];
    if (!tags.includes(randomTag)) {
      tags.push(randomTag);
    }
  }
  
  return tags.map(tag => `#${tag}`).join(' ');
}
