#!/usr/bin/env node

import dotenv from 'dotenv';
dotenv.config({ override: true });
import { Command } from 'commander';
import { run, loadProfile, listProfiles, ConsoleLogger, ContentFormat, ALL_FORMATS } from '@contentforge/core';
import type { Brief } from '@contentforge/core';

const logger = new ConsoleLogger();

const program = new Command();

program
  .name('contentforge')
  .description('AI-powered content pipeline — generate multi-format marketing content from a single brief')
  .version('2.0.0');

program
  .command('generate')
  .description('Generate a content suite from a topic')
  .argument('<topic>', 'The topic or content brief')
  .option('-p, --profile <name>', 'Client profile to use', 'default')
  .option('--provider <name>', 'LLM provider: anthropic, openai, google, local', 'anthropic')
  .option('-m, --model <model>', 'Override the default model for the chosen provider')
  .option('-o, --output <dir>', 'Output directory', './output')
  .option('--no-research', 'Skip the research enrichment step')
  .option('-f, --formats <formats>', 'Comma-separated formats: blog,linkedin,twitter,instagram,email,seo')
  .option('-a, --angle <angle>', 'Specific angle or perspective for the content')
  .option('-k, --keywords <keywords>', 'Comma-separated SEO keywords')
  .option('--no-media', 'Skip media generation (text-only output)')
  .option('--ai-images', 'Generate AI images via OpenAI or Google (costs money)', false)
  .option('--image-provider <name>', 'AI image provider: openai, google', 'openai')
  .action(async (topic: string, opts: Record<string, unknown>) => {
    try {
      const brief: Brief = {
        topic,
        angle: opts.angle as string | undefined,
        keywords: opts.keywords ? (opts.keywords as string).split(',').map(k => k.trim()) : undefined,
      };

      let formats: ContentFormat[] | undefined;
      if (opts.formats) {
        formats = (opts.formats as string).split(',').map(f => {
          const trimmed = f.trim().toLowerCase();
          if (!ALL_FORMATS.includes(trimmed as ContentFormat)) {
            logger.error(`Unknown format: ${trimmed}. Valid: ${ALL_FORMATS.join(', ')}`);
            process.exit(1);
          }
          return trimmed as ContentFormat;
        });
      }

      await run({
        brief,
        profilePath: opts.profile as string,
        provider: opts.provider as string,
        model: opts.model as string | undefined,
        outputDir: opts.output as string,
        noResearch: !opts.research,
        formats,
        noMedia: !opts.media,
        aiImages: opts.aiImages as boolean,
        imageProvider: opts.imageProvider as string | undefined,
      });
    } catch (err) {
      logger.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program
  .command('profiles')
  .description('List available client profiles')
  .action(() => {
    const profiles = listProfiles();
    if (profiles.length === 0) {
      logger.warn('No profiles found in profiles/ directory');
      return;
    }
    logger.header('Available Profiles');
    for (const name of profiles) {
      console.log(`  - ${name}`);
    }
  });

program
  .command('validate')
  .description('Validate a client profile JSON file')
  .argument('<profile>', 'Profile name or path to JSON file')
  .action((profile: string) => {
    try {
      const loaded = loadProfile(profile);
      logger.success(`Profile "${loaded.name}" is valid`);
      console.log(`  Industry: ${loaded.industry}`);
      console.log(`  Audience: ${loaded.audience.primary}`);
      console.log(`  Tone: ${loaded.brandVoice.tone}`);
      console.log(`  Formats: blog(${loaded.contentDefaults.blogWordCount}w), social, email, seo`);
      if (loaded.brand) {
        console.log(`  Brand Colors: ${loaded.brand.colors.primary} (primary), ${loaded.brand.colors.accent} (accent)`);
        console.log(`  Visual Style: ${loaded.brand.visual.style}`);
        console.log(`  Logo: ${loaded.brand.logo || 'not set'}`);
      }
    } catch (err) {
      logger.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program.parse();
