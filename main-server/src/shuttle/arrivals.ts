/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type ShuttleVehicleDto, shuttleVehicleSchema } from './dto/shuttle-vehicle.dto.js';

// A vehicle as Redis keeps it: as served, with when it was first reported at the stop it is at (P04 ticket 101).
export const storedVehicleSchema = shuttleVehicleSchema.extend({
  // ISO 8601, or null when not known: a set stored before this field existed, or no set stored before. Absent in a set
  // stored before it existed.
  arrivedAt: z.string().nullable().optional(),
});

export type StoredVehicle = z.infer<typeof storedVehicleSchema>;

// The set to store, each car with its first report at its stop, carried from the set stored before. A car at another
// stop, or not in that set, was first reported there now. With no set stored before, as after a gap in the reports, no
// car's time is known; nor is the time of a car still at the stop of a set stored without times. The key expires
// outside service hours, so this holds each morning too. A car missing from one set is new in the next, on purpose: a
// parked car that flickers in the operator's feed is kept, as before ticket 101.
export function arrivalsOf(
  previous: readonly StoredVehicle[] | null,
  sent: readonly ShuttleVehicleDto[],
): (ShuttleVehicleDto & { arrivedAt: string | null })[] {
  const before = new Map(previous?.map((vehicle) => [vehicle.carId, vehicle]));
  return sent.map((vehicle) => {
    if (previous === null) {
      return { ...vehicle, arrivedAt: null };
    }
    const last = before.get(vehicle.carId);
    const stayed = last?.stop.name === vehicle.stop.name;
    return { ...vehicle, arrivedAt: stayed ? (last.arrivedAt ?? null) : vehicle.receivedAt };
  });
}
