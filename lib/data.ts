export type Chapter = {
  n: number;
  title: string;
  premium?: boolean;
  body: string[];
};

export type Story = {
  slug: string;
  title: string;
  genre: string;
  hook: string;
  author: string;
  handle: string;
  status: "Ongoing" | "Completed";
  tags: string[];
  reads: number;
  likes: number;
  comments: number;
  hue: string;
  chapters: Chapter[];
};

export const GENRES = [
  "Romance", "Campus", "Drama", "Revenge", "Family", "Gist",
  "Thriller", "Mystery", "Horror", "Comedy", "Fantasy", "Sci-Fi", "Poetry",
];

const demo = (title: string, place: string): string[] => [
  `The evening ${place} was doing what it always did — moving too fast for anybody who was not ready. But our story begins with somebody who thought she was ready for everything.`,
  `"You again?" The voice came from behind, familiar enough to stop her mid-step. She turned slowly, because in ${place}, turning slowly is sometimes the only dignity you have left.`,
  `What happened next is the reason people still talk about that night. Not the noise, not the crowd — the small decision, made in one breath, that changed every plan she had written down.`,
  `By the time the lights came back, nothing was where she left it. And the message on her phone — three words, no name — was only the beginning.`,
];

function chapters(slug: string, titles: string[]): Chapter[] {
  return titles.map((title, i) => ({
    n: i + 1,
    title,
    premium: i === titles.length - 1,
    body: demo(title, slug.replaceAll("-", " ")),
  }));
}

export const STORIES: Story[] = [
  { slug: "last-bus-to-yaba", title: "Last Bus to Yaba", genre: "Romance", hook: "Her transfer failed. A stranger paid her fare. Lagos did the rest.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["lagos", "slow-burn", "danfo", "meet-cute"], reads: 128, likes: 42, comments: 9, hue: "from-orange-400 to-rose-500", chapters: chapters("Yaba", ["The ID Card", "Small Change", "Rain on Herbert Macaulay", "The Number", "Collect for Two"]) },
  { slug: "hostel-block-c", title: "Hostel Block C", genre: "Campus", hook: "One hostel, forty girls, and a generator that only works for the bold.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["campus", "hostel", "friendship"], reads: 96, likes: 31, comments: 7, hue: "from-emerald-400 to-teal-600", chapters: chapters("the hostel", ["Room 12", "The Queue", "Exam Week", "The Visitor", "Lights Out"]) },
  { slug: "mama-nkechis-will", title: "Mama Nkechi's Will", genre: "Revenge", hook: "The will was read on Saturday. By Sunday, the family group chat had caught fire.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["family", "enugu", "inheritance"], reads: 141, likes: 55, comments: 14, hue: "from-violet-500 to-purple-700", chapters: chapters("Enugu", ["The Reading", "Second Wife", "The Land Papers", "Adaeze Returns", "What Mama Knew"]) },
  { slug: "aunty-bisis-aso-ebi-war", title: "Aunty Bisi's Aso-Ebi War", genre: "Gist", hook: "Two aunties. One wedding. The same lace, bought in secret.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["aso-ebi", "wedding", "gist"], reads: 173, likes: 68, comments: 21, hue: "from-amber-400 to-orange-600", chapters: chapters("the party", ["The Lace", "Group Chat Wahala", "The Tailor", "Owambe Day", "Peace Offering"]) },
  { slug: "the-chairmans-daughter", title: "The Chairman's Daughter", genre: "Drama", hook: "She came home to bury a secret. The secret had other plans.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["drama", "abuja", "family-empire"], reads: 88, likes: 26, comments: 5, hue: "from-slate-600 to-indigo-800", chapters: chapters("Abuja", ["Homecoming", "The Boardroom", "Old Photographs", "The Signature"]) },
  { slug: "the-empty-chair-at-christmas", title: "The Empty Chair at Christmas", genre: "Family", hook: "Eleven Christmases she set his plate. Tonight, he finally walked through the gate.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["christmas", "surulere", "reunion", "second-chances"], reads: 154, likes: 71, comments: 18, hue: "from-green-500 to-emerald-700", chapters: chapters("Surulere", ["The Empty Chair", "The Envelope", "Mama Risi's Jollof", "Christmas Morning"]) },
  { slug: "the-passenger-at-2am", title: "The Passenger at 2AM", genre: "Thriller", hook: "He picked up a passenger who knew his name, his street, and what he buried.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["thriller", "night", "lagos"], reads: 112, likes: 49, comments: 11, hue: "from-zinc-700 to-black", chapters: chapters("the expressway", ["Small Funmi", "The Second Passenger", "Do Not Stop"]) },
  { slug: "the-generator-committee", title: "The Generator Committee", genre: "Comedy", hook: "NEPA took light. The compound formed a committee. Democracy has never recovered.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["comedy", "compound", "generator"], reads: 134, likes: 63, comments: 16, hue: "from-yellow-400 to-amber-600", chapters: chapters("the compound", ["The Motion", "Fuel Money", "The Election"]) },
  { slug: "seat-number-47", title: "Seat Number 47", genre: "Campus", hook: "Every lecture, same seat. Every lecture, somebody else's notebook waiting there.", author: "StorySpark Originals", handle: "@storyspark", status: "Ongoing", tags: ["campus", "lecture", "notes"], reads: 77, likes: 24, comments: 4, hue: "from-sky-400 to-blue-600", chapters: chapters("the lecture hall", ["The Notebook", "Handwriting", "Exam Day"]) },
];

export const storyBySlug = (slug: string) => STORIES.find((s) => s.slug === slug);
export const HASHTAGS = [...new Set(STORIES.flatMap((s) => s.tags))];
