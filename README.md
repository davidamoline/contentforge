# ContentForge

AI-powered content pipeline agent — generate a full suite of marketing content **with branded visuals** from a single topic or brief. Built by [Solas AI](https://solasai.com).

ContentForge takes a topic, researches it, and generates 6 content formats (blog post, LinkedIn, X/Twitter, Instagram, email newsletter, SEO metadata) tailored to your brand voice via configurable client profiles. Every run also produces branded social cards, image prompts, and optional AI-generated hero images. Outputs in Markdown, HTML, and PNG.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure your API key
cp .env.example .env
# Edit .env and add your API key (at least one provider)

# 3. Generate your first content suite (with branded visuals)
npx tsx src/index.ts generate "AI Trends in 2026"
```

Output appears in `output/2026-02-14-ai-trends-in-2026/` with `.md`, `.html`, and `.png` files.

## Provider Setup

ContentForge supports 4 LLM providers. Configure at least one in your `.env` file.

### Anthropic (Claude) — Default

```env
ANTHROPIC_API_KEY=sk-ant-...
```

Get your key at [console.anthropic.com](https://console.anthropic.com). Default model: `claude-sonnet-4-5-20250929`.

### OpenAI

```env
OPENAI_API_KEY=sk-...
```

Get your key at [platform.openai.com](https://platform.openai.com). Default model: `gpt-4o`.

### Google (Gemini)

```env
GOOGLE_API_KEY=...
```

Get your key at [aistudio.google.com](https://aistudio.google.com). Default model: `gemini-2.0-flash`.

### Local (Ollama) — Free, No API Key

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1
```

1. Install Ollama: [ollama.com](https://ollama.com)
2. Pull a model: `ollama pull llama3.1`
3. Start Ollama: `ollama serve`
4. Use with: `--provider local`

## CLI Reference

### `generate <topic>`

Generate a full content suite from a topic.

```bash
npx tsx src/index.ts generate "Your Topic Here" [options]
```

| Option | Short | Description | Default |
| --- | --- | --- | --- |
| `--profile <name>` | `-p` | Client profile to use | `default` |
| `--provider <name>` | | LLM provider: `anthropic`, `openai`, `google`, `local` | `anthropic` |
| `--model <model>` | `-m` | Override the default model for the provider | (provider default) |
| `--output <dir>` | `-o` | Output directory | `./output` |
| `--no-research` | | Skip the research enrichment step | (research enabled) |
| `--no-media` | | Skip media generation (text-only output) | (media enabled) |
| `--ai-images` | | Generate AI hero image via OpenAI/Google (costs money) | (disabled) |
| `--image-provider <name>` | | AI image provider: `openai`, `google` | `openai` |
| `--formats <list>` | `-f` | Comma-separated formats to generate | all |
| `--angle <angle>` | `-a` | Specific angle or perspective | (none) |
| `--keywords <list>` | `-k` | Comma-separated SEO keywords | (none) |

**Examples:**

```bash
# Full suite with branded visuals
npx tsx src/index.ts generate "AI in Real Estate" -p example-realestate

# Text-only output (no images)
npx tsx src/index.ts generate "Q1 Update" -p example-saas --no-media

# With AI-generated hero image
npx tsx src/index.ts generate "Future of Work" -p solas-ai --ai-images

# Use Google for AI images instead of OpenAI
npx tsx src/index.ts generate "AI Trends" --ai-images --image-provider google

# Use local Ollama with a specific model
npx tsx src/index.ts generate "Open Source AI Tools" --provider local -m qwen3:30b

# With angle and keywords
npx tsx src/index.ts generate "Remote Work" -a "for small business owners" -k "remote work,productivity,hybrid"
```

### `profiles`

List available client profiles.

```bash
npx tsx src/index.ts profiles
```

### `validate <profile>`

Validate a profile JSON file. Shows brand info if present.

```bash
npx tsx src/index.ts validate solas-ai
```

## Media Generation

Every `generate` run produces branded visuals alongside text content:

- **Branded social cards** — Platform-sized PNG images with your brand colors, typography, and logo
- **Image prompts** — Descriptive text prompts saved to `prompts/` for use in Midjourney, DALL-E, etc.
- **AI hero images** (opt-in) — AI-generated blog hero images via OpenAI or Google (`--ai-images`)

### Platform Image Sizes

| Platform | Dimensions | File |
| --- | --- | --- |
| Blog hero | 1200x630 | `blog-card.png` |
| LinkedIn | 1200x627 | `linkedin-card.png` |
| Twitter/X | 1200x675 | `twitter-card.png` |
| Instagram | 1080x1080 | `instagram-card.png` |
| Email banner | 600x200 | `email-banner.png` |
| OG/SEO | 1200x630 | `og-image.png` |

### Controlling Media Output

- **Default**: Branded cards + image prompts generated for every run
- `--no-media`: Skip all media generation (text-only, like v1)
- `--ai-images`: Also generate an AI blog hero image (requires OpenAI or Google API key)
- `--image-provider google`: Use Google Gemini for AI images instead of OpenAI

## Client Profiles

Profiles control brand voice, audience, tone, content preferences, and visual brand identity. Swap profiles to generate content for different clients without changing code.

### Creating a New Profile

Create a JSON file in `profiles/` (e.g., `profiles/my-client.json`):

```json
{
  "name": "Client Name",
  "industry": "Their Industry",
  "brandVoice": {
    "tone": "how they sound",
    "style": "writing style",
    "personality": "brand persona"
  },
  "audience": {
    "primary": "who they're writing for",
    "demographics": "age, role, technical level (optional)"
  },
  "guidelines": {
    "dos": ["do this", "do that"],
    "donts": ["avoid this", "never that"]
  },
  "platforms": {
    "linkedin": { "hashtags": 3, "maxLength": 1300 },
    "twitter": { "hashtags": 2, "maxLength": 280 },
    "instagram": { "hashtags": 15, "maxLength": 2200 }
  },
  "contentDefaults": {
    "blogWordCount": 800,
    "includeEmoji": false,
    "hashtagStyle": "camelCase"
  },
  "brand": {
    "logo": "logo.png",
    "colors": {
      "primary": "#0f172a",
      "secondary": "#1e293b",
      "accent": "#3b82f6",
      "text": "#ffffff",
      "background": "#f8fafc"
    },
    "fonts": {
      "heading": "Inter",
      "body": "Inter"
    },
    "visual": {
      "style": "modern, clean, minimal",
      "mood": "professional, trustworthy",
      "photography": "clean tech environments",
      "avoid": "generic stock photos"
    }
  }
}
```

**Required fields:** `name`, `industry`, `brandVoice` (tone/style/personality), `audience.primary`

**Optional fields:** Everything else has sensible defaults. The `brand` section is optional — profiles without it still work (media generation uses default colors).

Validate with: `npx tsx src/index.ts validate my-client`

### Setting Up a Client Brand

1. Create the profile JSON in `profiles/`
2. Create a brand directory: `brands/{profile-name}/`
3. Add `logo.png` (PNG, transparent background, min 400px wide)
4. Add `"logo": "logo.png"` to the `brand` section in the profile
5. Run `npx tsx src/index.ts validate {profile-name}` to verify

Or generate placeholder logos for all profiles:
```bash
npx tsx src/utils/create-placeholder-logo.ts
```

### Included Profiles

| Profile | Industry | Brand Style |
| --- | --- | --- |
| `solas-ai` | AI Agency | Dark navy, blue accent, modern minimal |
| `default` | General Business | Dark theme, red accent |
| `example-realestate` | Residential Real Estate | Earthy greens, warm copper accent |
| `example-saas` | B2B SaaS / Dev Tools | Dark mode, purple accent |

## Research Feature

By default, ContentForge runs a research step before generating content. The researcher uses the LLM to analyze the topic and produce:

- Key talking points
- Content angles (educational, persuasive, thought leadership, how-to)
- Industry-specific context
- Competitor messaging angles to differentiate from
- Timely hooks and trends

This context is injected into every content generation prompt, producing higher-quality output.

**Skip research** when you already have a detailed brief or want faster generation:

```bash
npx tsx src/index.ts generate "My Topic" --no-research
```

## Output

Every run produces text files, branded images, and image prompts in a date-stamped directory:

```
output/2026-02-14-ai-trends/
├── suite.md              # All content in one markdown file
├── suite.html            # All content in one styled HTML page
├── blog.md               # Individual text pieces
├── blog.html
├── blog-card.png         # Branded blog hero card
├── blog-hero-ai.png      # AI-generated hero (if --ai-images)
├── linkedin.md
├── linkedin.html
├── linkedin-card.png     # Branded LinkedIn card
├── twitter.md
├── twitter.html
├── twitter-card.png      # Branded Twitter card
├── instagram.md
├── instagram.html
├── instagram-card.png    # Branded Instagram square
├── email.md
├── email.html            # Email-client-compatible HTML
├── email-banner.png      # Branded email header
├── seo.md
├── og-image.png          # Branded OG card
└── prompts/
    ├── blog.txt          # Image prompts for manual generation
    ├── linkedin.txt
    ├── twitter.txt
    ├── instagram.txt
    ├── email.txt
    └── seo.txt
```

## Architecture

```
contentforge/
├── src/
│   ├── index.ts              # CLI entry point (Commander.js)
│   ├── types.ts              # Shared type definitions
│   ├── config/
│   │   ├── schema.ts         # Zod validation schema (profile + brand)
│   │   └── loader.ts         # Profile loading & brand path resolution
│   ├── agents/
│   │   ├── orchestrator.ts   # Main pipeline coordinator
│   │   ├── researcher.ts     # Topic research agent
│   │   ├── writer.ts         # Content generation
│   │   ├── formatter.ts      # Markdown + HTML + image output
│   │   └── media-generator.ts # Media generation orchestrator
│   ├── media/
│   │   ├── types.ts          # BrandConfig, MediaAsset, ImageProvider
│   │   ├── branded-cards.ts  # Satori + resvg card generation
│   │   ├── ai-images.ts      # OpenAI + Google AI image generation
│   │   ├── prompt-builder.ts # Image prompt templates per format
│   │   └── templates.ts      # Satori card template definitions
│   ├── templates/
│   │   └── prompts.ts        # LLM prompt templates per format
│   ├── providers/
│   │   ├── types.ts          # LLMProvider interface
│   │   ├── anthropic.ts      # Anthropic (Claude)
│   │   ├── openai.ts         # OpenAI
│   │   ├── google.ts         # Google (Gemini)
│   │   └── local.ts          # Ollama (local)
│   └── utils/
│       ├── logger.ts         # Colored terminal output
│       ├── file-io.ts        # File writing helpers
│       ├── font-manager.ts   # Font download + caching
│       └── create-placeholder-logo.ts  # Brand placeholder generator
├── profiles/                 # Client profile JSON files
├── brands/                   # Client logo files and brand assets
├── fonts/                    # Cached font files (gitignored)
├── tests/                    # Vitest test suites
└── output/                   # Generated content (gitignored)
```

## Adding a New Content Format

1. Add the format to the `ContentFormat` enum in `src/types.ts`
2. Create a prompt builder function in `src/templates/prompts.ts`
3. Register it in the `promptBuilders` map in `src/agents/writer.ts`
4. Add a label in the `formatLabels` map
5. Add card dimensions in `src/media/types.ts` → `CARD_DIMENSIONS`
6. Add a card template in `src/media/templates.ts`
7. Add platform guidance in `src/media/prompt-builder.ts`

## Adding a New LLM Provider

1. Create a new file in `src/providers/` implementing `LLMProvider`
2. Add a case to `createProvider()` in `src/agents/orchestrator.ts`
3. Add the env var to `.env.example`

## Troubleshooting

| Issue | Solution |
| --- | --- |
| `ANTHROPIC_API_KEY environment variable is required` | Add your key to `.env` file |
| `Failed to connect to Ollama` | Run `ollama serve` first |
| `Unknown format: xyz` | Check valid formats: `blog,linkedin,twitter,instagram,email,seo` |
| `Profile not found` | Check file exists in `profiles/` or provide full path |
| `Profile validation failed` | Run `validate` command to see specific field errors |
| `Brand logo not found` | Create `brands/{profile-name}/logo.png` or remove `logo` from profile |
| `sharp` install issues | Run `npm rebuild sharp` or check [sharp docs](https://sharp.pixelplumbing.com/install) |
| Fonts not downloading | Check internet connection; fonts are cached after first download |

## Development

```bash
# Run tests
npx vitest run

# Build for production
npm run build

# Run built version
npm start -- generate "Topic"

# Generate brand placeholder logos
npx tsx src/utils/create-placeholder-logo.ts
```
