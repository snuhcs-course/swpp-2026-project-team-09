/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Injectable, OnModuleInit } from '@nestjs/common';
import { z } from 'zod';
import { readSeedFile, SEED_DIRECTORY } from '../common/seed-directory.js';
import { type PlaceDto } from '../places/dto/place.dto.js';
import { PlaceLookup } from '../places/place-lookup.js';
import { restaurantsNamed } from './restaurant-names.js';

const fileSchema = z.object({ restaurants: z.record(z.string().min(1), z.string().min(1)) });

// Which Place each Restaurant stands at, from `seed/restaurant-places.json`, read once when the server starts. A
// Restaurant's key is its name as `GET /menus` gives it. One the seed does not hold has no Place.
@Injectable()
export class RestaurantPlaces implements OnModuleInit {
  private numbers = new Map<string, string>();

  constructor(private readonly places: PlaceLookup) {}

  async onModuleInit(): Promise<void> {
    const { restaurants } = await readSeedFile(SEED_DIRECTORY, 'restaurant-places.json', fileSchema);
    this.numbers = new Map(Object.entries(restaurants));
  }

  // Every Restaurant the seed holds, by its key.
  names(): string[] {
    return [...this.numbers.keys()];
  }

  placeOf(restaurant: string): PlaceDto | null {
    const number = this.numbers.get(restaurant);
    return number === undefined ? null : this.places.numbered(number);
  }

  // The Place of the Restaurant of that name, or of those a person calls so (기숙사 식당) when they stand at one Place;
  // null for a name placed nowhere, or at more than one Place.
  placeCalled(said: string): PlaceDto | null {
    const exact = this.placeOf(said);
    if (exact !== null) {
      return exact;
    }
    const places = restaurantsNamed(this.names(), said).map((name) => this.placeOf(name));
    const [first] = places;
    return first !== undefined && places.every((place) => place?.id === first?.id) ? first : null;
  }
}
