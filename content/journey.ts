// TODO(content): placeholder timeline. Replace with the owner's real education and experience.

export type JourneyEntry = {
  id: string;
  year: string;
  title: string;
  place: string;
  type: "Education" | "Experience" | "Activity" | "Volunteering";
  description: string;
};

export const journey: JourneyEntry[] = [
  {
    id: "degree",
    year: "2023",
    title: "BSc Computer Science",
    place: "Your University",
    type: "Education",
    description: "Algorithms, data structures, databases and software engineering.",
  },
  {
    id: "internship",
    year: "2025",
    title: "Software engineering intern",
    place: "A Company",
    type: "Experience",
    description: "Shipped features in a production web app alongside a small team.",
  },
  {
    id: "club",
    year: "2025",
    title: "Competitive programming club",
    place: "Your University",
    type: "Activity",
    description: "Ran weekly practice contests and coached newer members.",
  },
  {
    id: "volunteering",
    year: "2026",
    title: "Coding workshop mentor",
    place: "Local community centre",
    type: "Volunteering",
    description: "Taught the basics of programming to secondary school students.",
  },
];
