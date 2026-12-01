import { upsertLocations, type LocationInput } from './locations.repository.ts';

function lastPerCoordinates(inputs: LocationInput[]) {
  const byCoordinates = new Map(inputs.map((input) => [`${input.latitude},${input.longitude}`, input]));
  return [...byCoordinates.values()];
}

export function saveLocations(userId: string, inputs: LocationInput[]) {
  return upsertLocations(userId, lastPerCoordinates(inputs));
}
