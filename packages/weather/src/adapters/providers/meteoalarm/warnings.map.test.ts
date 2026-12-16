import { describe, expect, it } from 'vitest';
import type { FeedInfo, FeedWarning } from './feed.schema.ts';
import { currentWarnings } from './warnings.map.ts';

const STOCKHOLM_BOX = '59.0,17.5 59.0,18.8 59.8,18.8 59.8,17.5 59.0,17.5';

function info(overrides: Partial<FeedInfo> = {}): FeedInfo {
  return {
    language: 'en-GB',
    event: 'Wind',
    description: 'Strong wind.',
    onset: '2026-12-09T05:00:00.000Z',
    effective: '2026-12-09T04:00:00.000Z',
    expires: '2026-12-09T19:00:00.000Z',
    parameter: [
      { valueName: 'awareness_level', value: '2; yellow; Moderate' },
      { valueName: 'awareness_type', value: '1; Wind' },
    ],
    area: [{ areaDesc: 'Stockholm county', polygon: [STOCKHOLM_BOX], geocode: [] }],
    ...overrides,
  };
}

function warning(infos: FeedInfo[], overrides: Partial<FeedWarning> = {}): FeedWarning {
  return { identifier: 'SE.1', msgType: 'Alert', references: '', info: infos, ...overrides };
}

describe('currentWarnings', () => {
  it('reads the English block and its polygons', () => {
    const [current] = currentWarnings([warning([info({ language: 'sv-SE', event: 'Vind' }), info()])]);

    expect(current).toMatchObject({
      id: 'SE.1',
      type: 'wind',
      severity: 'moderate',
      level: 'yellow',
      event: 'Wind',
      description: 'Strong wind.',
      startsAt: '2026-12-09T05:00:00.000Z',
      endsAt: '2026-12-09T19:00:00.000Z',
      areas: [{ kind: 'outline', name: 'Stockholm county', box: { south: 59, west: 17.5, north: 59.8, east: 18.8 } }],
    });
  });

  it('falls back to the first block when none is in English', () => {
    expect(currentWarnings([warning([info({ language: 'sv-SE', event: 'Vind' })])])[0]?.event).toBe('Vind');
  });

  it('starts at the effective time without an onset, and stays open without an expiry or a description', () => {
    const [current] = currentWarnings([warning([info({ onset: undefined, expires: undefined, description: '  ' })])]);

    expect(current).toMatchObject({ startsAt: '2026-12-09T04:00:00.000Z', endsAt: null, description: null });
  });

  it('types a warning without awareness type as other', () => {
    const parameter = [{ valueName: 'awareness_level', value: '3; orange; Severe' }];

    expect(currentWarnings([warning([info({ parameter })])])[0]).toMatchObject({ type: 'other', severity: 'severe' });
  });

  it.each([
    ['no information block', warning([])],
    ['no awareness level', warning([info({ parameter: [] })])],
    ['a green level', warning([info({ parameter: [{ valueName: 'awareness_level', value: '1; green; Minor' }] })])],
    ['no start', warning([info({ onset: undefined, effective: undefined })])],
    [
      'neither a readable polygon nor a known zone code',
      warning([
        info({
          area: [{ areaDesc: 'Somewhere', polygon: ['59.0,17.5'], geocode: [{ valueName: 'NUTS3', value: 'XX999' }] }],
        }),
      ]),
    ],
    ['a cancellation', warning([info()], { msgType: 'Cancel' })],
  ])('drops a warning with %s', (_case, dropped) => {
    expect(currentWarnings([dropped])).toEqual([]);
  });

  it('drops a warning named in the references of another one, whatever the reference spacing', () => {
    const original = warning([info()], { identifier: 'SE.1' });
    const update = warning([info()], {
      identifier: 'SE.2',
      msgType: 'Update',
      references: ' smhi,SE.1,2026-12-08T10:00:00+00:00  smhi ',
    });

    expect(currentWarnings([original, update]).map(({ id }) => id)).toEqual(['SE.2']);
  });

  it('names the zones of a coded area, through EMMA_ID and its aliases', () => {
    const geocode = [
      { valueName: 'NUTS3', value: 'FR534' },
      { valueName: 'EMMA_ID', value: 'FR045' },
      { valueName: 'WARNCELLID', value: '909184999' },
    ];
    const [current] = currentWarnings([warning([info({ area: [{ areaDesc: 'Vienne', polygon: [], geocode }] })])]);

    expect(current?.areas).toEqual([{ kind: 'zones', name: 'Vienne', zones: ['FR045', 'FR045', 'DE056'] }]);
  });

  it('prefers the polygon of an area that also gives zone codes', () => {
    const geocode = [{ valueName: 'EMMA_ID', value: 'SE001' }];
    const [current] = currentWarnings([
      warning([info({ area: [{ areaDesc: 'Stockholm county', polygon: [STOCKHOLM_BOX], geocode }] })]),
    ]);

    expect(current?.areas.map(({ kind }) => kind)).toEqual(['outline']);
  });
});
