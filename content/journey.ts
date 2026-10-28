// The timeline lives in content/data/journey.json and is edited through /studio (CLAUDE.md
// section 19).
//
// TODO(content): the data is still placeholder. Replace it in the studio, not here.

import data from "./data/journey.json";

export type JourneyEntry = {
  id: string;
  year: string;
  title: string;
  place: string;
  type: "Education" | "Experience" | "Activity" | "Volunteering";
  description: string;
};

export const journey: JourneyEntry[] = data as JourneyEntry[];
