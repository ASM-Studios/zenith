import { http, HttpResponse } from 'msw';
import france from '../fixtures/meteoalarm/france.json' with { type: 'json' };
import germany from '../fixtures/meteoalarm/germany.json' with { type: 'json' };
import norway from '../fixtures/meteoalarm/norway.json' with { type: 'json' };
import sweden from '../fixtures/meteoalarm/sweden.json' with { type: 'json' };

export const meteoAlarmFeedUrl = 'https://feeds.meteoalarm.org/api/v1/warnings/:feed';

const FIXTURE_OF_FEED: Record<string, unknown> = {
  'feeds-france': france,
  'feeds-germany': germany,
  'feeds-norway': norway,
  'feeds-sweden': sweden,
};

export const meteoAlarmHandler = http.get(meteoAlarmFeedUrl, ({ params }) =>
  HttpResponse.json(FIXTURE_OF_FEED[String(params.feed)] ?? { warnings: [] }),
);
