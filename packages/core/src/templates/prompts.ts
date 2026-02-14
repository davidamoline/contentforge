import type { Brief, ClientProfile, ResearchContext } from '../types.js';

function profileContext(profile: ClientProfile): string {
  const dos = profile.guidelines.dos.map(d => `- DO: ${d}`).join('\n');
  const donts = profile.guidelines.donts.map(d => `- DON'T: ${d}`).join('\n');

  return `BRAND VOICE:
- Tone: ${profile.brandVoice.tone}
- Style: ${profile.brandVoice.style}
- Personality: ${profile.brandVoice.personality}

TARGET AUDIENCE:
- Primary: ${profile.audience.primary}
${profile.audience.demographics ? `- Demographics: ${profile.audience.demographics}` : ''}

INDUSTRY: ${profile.industry}

CONTENT GUIDELINES:
${dos}
${donts}`;
}

function researchBlock(research?: ResearchContext): string {
  if (!research) return '';

  return `
RESEARCH CONTEXT (use this to inform your writing):
Key Points:
${research.keyPoints.map(p => `- ${p}`).join('\n')}

Suggested Angles:
${research.angles.map(a => `- ${a}`).join('\n')}

Industry Context:
${research.industryContext}

Competitor Angles to Differentiate From:
${research.competitorAngles.map(c => `- ${c}`).join('\n')}

Timely Hooks & Trends:
${research.trendHooks.map(t => `- ${t}`).join('\n')}
`;
}

function briefBlock(brief: Brief): string {
  let block = `TOPIC: ${brief.topic}`;
  if (brief.angle) block += `\nANGLE: ${brief.angle}`;
  if (brief.keywords?.length) block += `\nKEYWORDS: ${brief.keywords.join(', ')}`;
  if (brief.notes) block += `\nADDITIONAL NOTES: ${brief.notes}`;
  return block;
}

export function buildBlogPrompt(brief: Brief, profile: ClientProfile, research?: ResearchContext): string {
  return `You are an expert content writer. Write a blog post for the following client and topic.

${profileContext(profile)}

${briefBlock(brief)}
${researchBlock(research)}

REQUIREMENTS:
- Write approximately ${profile.contentDefaults.blogWordCount} words
- Write in the brand voice described above — the reader should feel like this came from the client's own team
- Include a compelling headline (H1) and 2-4 subheadings (H2)
- Open with a hook that grabs the target audience's attention
- Include actionable takeaways
- End with a clear call-to-action
${brief.keywords?.length ? `- Naturally incorporate these SEO keywords: ${brief.keywords.join(', ')}` : ''}
${profile.contentDefaults.includeEmoji ? '- Use emoji sparingly to enhance readability' : '- Do not use emoji'}

Output the blog post in Markdown format. Start directly with the headline — no preamble.`;
}

export function buildLinkedInPrompt(brief: Brief, profile: ClientProfile, research?: ResearchContext): string {
  const config = profile.platforms.linkedin ?? { hashtags: 3, maxLength: 1300 };

  return `You are an expert LinkedIn content strategist. Write a LinkedIn post for the following client and topic.

${profileContext(profile)}

${briefBlock(brief)}
${researchBlock(research)}

REQUIREMENTS:
- Maximum ${config.maxLength} characters
- Start with a strong hook line (the first 2 lines are critical for engagement)
- Use short paragraphs and line breaks for readability
- Include a thought-provoking question or call-to-action at the end
- Add exactly ${config.hashtags} relevant hashtags at the bottom
${profile.contentDefaults.includeEmoji ? '- Use emoji to add visual structure' : '- Minimal or no emoji'}

Output only the post text. No labels, no explanations.`;
}

export function buildTwitterPrompt(brief: Brief, profile: ClientProfile, research?: ResearchContext): string {
  const config = profile.platforms.twitter ?? { hashtags: 2, maxLength: 280 };

  return `You are an expert social media writer. Write a tweet (X/Twitter post) for the following client and topic.

${profileContext(profile)}

${briefBlock(brief)}
${researchBlock(research)}

REQUIREMENTS:
- Maximum ${config.maxLength} characters including hashtags
- Punchy and engaging — every word counts
- Include exactly ${config.hashtags} hashtags
- Make it shareable — give people a reason to retweet
${profile.contentDefaults.includeEmoji ? '- Use 1-2 emoji strategically' : '- No emoji'}

Output only the tweet text. No labels, no explanations.`;
}

export function buildInstagramPrompt(brief: Brief, profile: ClientProfile, research?: ResearchContext): string {
  const config = profile.platforms.instagram ?? { hashtags: 15, maxLength: 2200 };

  return `You are an expert Instagram content creator. Write an Instagram caption for the following client and topic.

${profileContext(profile)}

${briefBlock(brief)}
${researchBlock(research)}

REQUIREMENTS:
- Maximum ${config.maxLength} characters
- Start with a hook that stops the scroll
- Use a conversational, engaging tone appropriate to the brand voice
- Include a call-to-action (comment, save, share, or link in bio)
- End with a hashtag block of exactly ${config.hashtags} relevant hashtags (separated from main text by a line break)
- Hashtag style: ${profile.contentDefaults.hashtagStyle}
${profile.contentDefaults.includeEmoji ? '- Use emoji throughout to add personality and visual breaks' : '- Minimal emoji, only where natural'}

Output only the caption text. No labels, no explanations.`;
}

export function buildEmailPrompt(brief: Brief, profile: ClientProfile, research?: ResearchContext): string {
  return `You are an expert email marketing copywriter. Write a newsletter email for the following client and topic.

${profileContext(profile)}

${briefBlock(brief)}
${researchBlock(research)}

REQUIREMENTS:
- Write a compelling subject line (under 60 characters)
- Write a preview text (under 100 characters) that teases the content
- Write the email body: engaging opening, 2-3 value-packed paragraphs, clear CTA
- Keep the total body under 300 words for maximum readability
- Write in the brand voice — this should feel personal, not robotic
${profile.contentDefaults.includeEmoji ? '- Use emoji in subject line and sparingly in body' : '- No emoji'}

Output in this exact format:
SUBJECT: [subject line]
PREVIEW: [preview text]

[email body]`;
}

export function buildSEOPrompt(brief: Brief, profile: ClientProfile, research?: ResearchContext): string {
  return `You are an SEO specialist. Generate SEO metadata for a content piece about the following topic.

${profileContext(profile)}

${briefBlock(brief)}
${researchBlock(research)}

REQUIREMENTS:
- Meta title: under 60 characters, includes primary keyword, compelling
- Meta description: 150-160 characters, includes primary keyword, has a call-to-action
- Primary keyword and 5-8 secondary keywords
- 3 Open Graph title variations
- Suggested URL slug

Output in this exact format:
TITLE: [meta title]
DESCRIPTION: [meta description]
PRIMARY_KEYWORD: [primary keyword]
SECONDARY_KEYWORDS: [comma-separated keywords]
OG_TITLES:
- [og title 1]
- [og title 2]
- [og title 3]
SLUG: [url-slug]`;
}

export function buildResearchPrompt(topic: string, profile: ClientProfile): string {
  return `You are a content research analyst. Research the following topic for a ${profile.industry} business targeting ${profile.audience.primary}.

TOPIC: ${topic}
INDUSTRY: ${profile.industry}
AUDIENCE: ${profile.audience.primary}

Provide thorough research output in this exact JSON format (no markdown code fences, just raw JSON):
{
  "keyPoints": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "angles": ["educational angle", "persuasive angle", "thought leadership angle", "how-to angle"],
  "industryContext": "2-3 sentences about how this topic relates to the specific industry and why the audience should care",
  "competitorAngles": ["common angle 1 to differentiate from", "common angle 2", "common angle 3"],
  "trendHooks": ["timely hook 1", "timely hook 2", "timely hook 3"]
}

Be specific and actionable. Each key point should be a concrete fact or insight, not a generic statement.`;
}
