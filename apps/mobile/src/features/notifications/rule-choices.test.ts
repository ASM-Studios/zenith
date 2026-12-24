import { expect, test } from 'vitest';
import { kindChoices, placeChoices, severityChoices } from './rule-choices.ts';

const values = (choices: { value: string }[]) => choices.map(({ value }) => value);

test('only the favorites saved on the account can be chosen', () => {
  const place = { latitude: 68.35, longitude: 18.83 };

  expect(
    placeChoices([
      { ...place, name: 'Abisko', id: 'l1' },
      { ...place, name: 'Local' },
    ]),
  ).toEqual([{ value: 'l1', label: 'Abisko' }]);
});

test('without a saved place only the Kp rule and the kind being edited are offered', () => {
  expect(values(kindChoices(false, 'kp_at_least'))).toEqual(['kp_at_least']);
  expect(values(kindChoices(false, 'warning_at_least'))).toEqual(['kp_at_least', 'warning_at_least']);
  expect(values(kindChoices(true, 'kp_at_least'))).toEqual(['kp_at_least', 'indicator_at_least', 'warning_at_least']);
});

test('the severities go from minor to extreme', () => {
  expect(values(severityChoices)).toEqual(['minor', 'moderate', 'severe', 'extreme']);
});
