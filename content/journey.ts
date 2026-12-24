// The timeline lives in content/data/journey.json and is changed in the editor.
import data from "./data/journey.json";

export type JourneyEntry = {
  id: string;
  year: string;
  title: string;
  place: string;
  type: "Education" | "Experience" | "Activity" | "Volunteering";
  description?: string;
  hidden?: boolean;
};

export const journey: JourneyEntry[] = (data as JourneyEntry[]).filter((entry) => !entry.hidden);
