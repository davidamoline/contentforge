import type { ClientProfile, ResearchContext } from '../types.js';
import type { LLMProvider } from '../providers/types.js';
import { buildResearchPrompt } from '../templates/prompts.js';
import { ConsoleLogger } from '../utils/logger.js';
import type { Logger } from '../utils/logger.js';

export async function research(
  topic: string,
  profile: ClientProfile,
  provider: LLMProvider,
  logger?: Logger,
): Promise<ResearchContext> {
  const log = logger ?? new ConsoleLogger();
  log.info('Researching topic...');

  const prompt = buildResearchPrompt(topic, profile);
  const raw = await provider.generate(prompt, { temperature: 0.5 });

  try {
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const data = JSON.parse(cleaned) as ResearchContext;

    if (!data.keyPoints || !data.angles || !data.industryContext || !data.competitorAngles || !data.trendHooks) {
      throw new Error('Missing required fields in research output');
    }

    log.success(`Research complete: ${data.keyPoints.length} key points, ${data.angles.length} angles`);
    return data;
  } catch (err) {
    log.warn('Could not parse structured research output, using raw text as context');
    return {
      keyPoints: [raw.slice(0, 500)],
      angles: [],
      industryContext: '',
      competitorAngles: [],
      trendHooks: [],
    };
  }
}
