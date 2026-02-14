# Brand Assets

This directory stores logo files and visual assets for each client profile.

## Directory Structure

Each client has a subdirectory matching their profile name:

```
brands/
├── solas-ai/
│   ├── logo.png          # Client logo
│   └── REPLACE_ME.txt    # Instructions for replacing placeholder
├── default/
│   └── logo.png
├── example-realestate/
│   └── logo.png
└── example-saas/
    └── logo.png
```

## Adding Brand Assets for a New Client

1. Create a directory matching the profile name: `brands/{profile-name}/`
2. Add a `logo.png` file:
   - Format: PNG with transparent background
   - Minimum size: 400px wide
   - The file must be named `logo.png`
3. Add `"logo": "logo.png"` to the `brand` section of the client's profile JSON

## How It Works

The `brand.logo` field in a profile JSON file references a file inside `brands/{profile-name}/`. When ContentForge generates branded cards, it composites the logo onto the bottom-right corner of each card image.

## Placeholder Logos

Each brand directory comes with a generated placeholder logo. Replace these with real client logos for production use. Run the placeholder generator to create new ones:

```bash
npx tsx src/utils/create-placeholder-logo.ts
```
