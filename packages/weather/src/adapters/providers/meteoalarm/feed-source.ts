import { untilAborted } from '../shared/abortable.ts';
import { fetchJson } from '../shared/fetch-json.ts';
import type { CountryCode } from './countries.ts';
import { feedUrl } from './feed.request.ts';
import { FeedSchema } from './feed.schema.ts';
import { METEOALARM_ID } from './identity.ts';
import { currentWarnings, type Warning } from './warnings.map.ts';

const FEED_LIFETIME_MS = 5 * 60_000;
const FEED_TIMEOUT_MS = 30_000;

interface StoredFeed {
  warnings: Warning[];
  fetchedAt: Date;
}

export interface FeedSource {
  warnings(country: CountryCode, signal?: AbortSignal): Promise<Warning[]>;
}

export function createFeedSource(now: () => Date): FeedSource {
  const stored = new Map<CountryCode, StoredFeed>();
  const pending = new Map<CountryCode, Promise<Warning[]>>();

  function load(country: CountryCode): Promise<Warning[]> {
    const inFlight = pending.get(country);
    if (inFlight) {
      return inFlight;
    }
    const request = fetchJson({
      providerId: METEOALARM_ID,
      url: feedUrl(country),
      schema: FeedSchema,
      signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
    })
      .then((feed) => {
        const warnings = currentWarnings(feed);
        stored.set(country, { warnings, fetchedAt: now() });
        return warnings;
      })
      .finally(() => pending.delete(country));
    pending.set(country, request);
    return request;
  }

  return {
    warnings(country, signal) {
      const feed = stored.get(country);
      if (feed && now().getTime() - feed.fetchedAt.getTime() < FEED_LIFETIME_MS) {
        return Promise.resolve(feed.warnings);
      }
      return untilAborted(load(country), METEOALARM_ID, signal);
    },
  };
}
