// StorySpark catalogue: story metadata, painted cover paths, and the full
// serial text. Chapter prose is authored as per-chapter beats (action,
// dialogue, consequence) with a named focus object and mood; chapterText()
// composes those beats into reading paragraphs. Crime serials are
// fictionalised: invented names and places, no graphic gore.
export type Story = {
  slug: string; title: string; genre: string; author: string; handle: string;
  hook: string; desc: string; hue: [string, string, string]; cover: string;
  chapters: number; likes: number; reads: number; tags: string[];
  warning?: string; crime?: boolean; premiumFinale?: boolean;
};
export const STORIES: Story[] = [
  {slug:"the-girl-who-never-reached-lesson",title:"The Girl Who Never Reached Lesson",genre:"Crime",author:"StorySpark Originals",handle:"@storyspark",hook:"Temi left for evening lesson and never arrived. The town whispered yahoo boys. Detective Folake followed the expo money.",desc:"A fictionalised Nigerian crime serial. Invented names and places; inspired by real crime patterns, not a report of a real case.",hue:["#171321","#7a1f2b","#f5a623"],cover:"/covers/the-girl-who-never-reached-lesson.svg",chapters:10,likes:428,reads:5210,tags:["crime","nigeria","detective","exam-fraud","expo","kidnapping","police-investigation","true-crime-inspired"],warning:"Kidnapping, blackmail and exam fraud involving students. A fictionalised story inspired by true-crime patterns in Nigeria — all names, the town and the lesson centre are invented.",crime:true,premiumFinale:true},
  {slug:"the-last-guest-of-room-9",title:"The Last Guest of Room 9",genre:"Crime",author:"StorySpark Originals",handle:"@storyspark",hook:"A guest checked into Room 9 and never checked out. Ritual fear was the cover. Ransom was the business.",desc:"A fictionalised Nigerian crime serial about fear used as cover for kidnapping and fraud.",hue:["#101827","#5b2333","#ff5a3c"],cover:"/covers/the-last-guest-of-room-9.svg",chapters:10,likes:512,reads:6840,tags:["crime","nigeria","detective","ritual-fears","kidnapping","police-investigation","true-crime-inspired"],warning:"Kidnapping, ransom and ritual fears. A fictionalised story inspired by true-crime patterns in Nigeria — every name, the town of Oke-Ayo and the Palm Grove Hotel are invented.",crime:true,premiumFinale:true},
  {slug:"last-bus-to-yaba",title:"Last Bus to Yaba",genre:"Romance",author:"Adaeze Writes",handle:"@adaeze",hook:"She missed the last bus. He offered his seat, his umbrella, and one dangerous promise.",desc:"Lagos rain, one danfo, and a love story that starts at the bus stop.",hue:["#ff5a3c","#f5a623","#0e7c5b"],cover:"/covers/last-bus-to-yaba.svg",chapters:5,likes:391,reads:4920,tags:["lagos","love","danfo"],premiumFinale:true},
  {slug:"hostel-block-c",title:"Hostel Block C",genre:"Campus",author:"Tunde Campus",handle:"@tunde",hook:"Room 12 swore the generator money thief was a ghost. The ghost had a timetable.",desc:"Campus gist, hostel politics and a mystery between lectures.",hue:["#0e7c5b","#123c33","#f5c04e"],cover:"/covers/hostel-block-c.svg",chapters:5,likes:274,reads:3610,tags:["campus","hostel","gist"],premiumFinale:true},
  {slug:"mama-nkechis-will",title:"Mama Nkechi's Will",genre:"Revenge",author:"Chiamaka O.",handle:"@chiamaka",hook:"At the will reading, Mama left the house to the daughter nobody invited.",desc:"Family secrets, inheritance war and sweet revenge.",hue:["#5b2333","#ff5a3c","#f5a623"],cover:"/covers/mama-nkechis-will.svg",chapters:4,likes:338,reads:4105,tags:["family","will","revenge"],premiumFinale:true},
  {slug:"aunty-bisis-aso-ebi-war",title:"Aunty Bisi's Aso-Ebi War",genre:"Gist",author:"Funmi Gist",handle:"@funmi",hook:"Two weddings. One lace. Aunty Bisi declared war in the family WhatsApp group.",desc:"Owambe drama, aso-ebi politics and aunties who never lose.",hue:["#f5a623","#c2185b","#0e7c5b"],cover:"/covers/aunty-bisis-aso-ebi-war.svg",chapters:4,likes:456,reads:5730,tags:["owambe","aunty","wedding"],premiumFinale:true},
  {slug:"the-chairmans-daughter",title:"The Chairman's Daughter",genre:"Drama",author:"Segun Ade",handle:"@segun",hook:"She was meant to marry power. She chose the driver who knew every secret road.",desc:"Power, pride and a daughter who refused the script.",hue:["#1d3557","#457b9d","#f5a623"],cover:"/covers/the-chairmans-daughter.svg",chapters:4,likes:229,reads:2980,tags:["power","family","drama"],premiumFinale:true},
  {slug:"the-empty-chair-at-christmas",title:"The Empty Chair at Christmas",genre:"Family",author:"StorySpark Originals",handle:"@storyspark",hook:"Every Christmas they set his chair. This year, somebody finally sat in it.",desc:"A warm family serial about grief, return and jollof diplomacy.",hue:["#0e7c5b","#14532d","#ff5a3c"],cover:"/covers/the-empty-chair-at-christmas.svg",chapters:3,likes:301,reads:3340,tags:["christmas","family","home"],premiumFinale:true},
  {slug:"the-passenger-at-2am",title:"The Passenger at 2AM",genre:"Thriller",author:"Kola Night",handle:"@kola",hook:"The ride app showed no driver. The back seat was already warm.",desc:"A Lagos night thriller in short, sharp chapters.",hue:["#111827","#374151","#ff5a3c"],cover:"/covers/the-passenger-at-2am.svg",chapters:4,likes:367,reads:4450,tags:["thriller","night","lagos"],premiumFinale:true},
  {slug:"the-generator-committee",title:"The Generator Committee",genre:"Comedy",author:"Funmi Gist",handle:"@funmi",hook:"NEPA took light. The compound formed a committee. The committee formed a crisis.",desc:"Compound comedy about fuel, noise and neighbours.",hue:["#f5a623","#ff5a3c","#1d1526"],cover:"/covers/the-generator-committee.svg",chapters:4,likes:489,reads:6020,tags:["comedy","compound","nepa"],premiumFinale:true},
  {slug:"seat-number-47",title:"Seat Number 47",genre:"Campus",author:"Adaeze Writes",handle:"@adaeze",hook:"Every lecture, seat 47 was saved for her. Nobody admitted saving it.",desc:"Campus romance with a mystery in the lecture hall.",hue:["#7c3aed","#ff5a3c","#f5c04e"],cover:"/covers/seat-number-47.svg",chapters:4,likes:318,reads:3890,tags:["campus","romance","lecture"],premiumFinale:true},
];

/** One authored beat: character | focus object | mood | action | dialogue | consequence. */
import { PART as P1 } from "./chapters-1";
import { PART as P2 } from "./chapters-2";
import { PART as P3 } from "./chapters-3";
import { PART as P4 } from "./chapters-4";
export type { Beat, ChapterDef } from "./catalogue-types";
import type { Beat, ChapterDef } from "./catalogue-types";
export const CHAPTERS: Record<string, ChapterDef[]> = { ...P1, ...P2, ...P3, ...P4 };

// Elaboration bridges: each authored beat is expanded with a reflection tied
// to that beat's own character, focus object, mood and place, so no two
// chapters share a paragraph even where the sentence architecture rhymes.
type Bridge = (c: string, f: string, m: string, p: string) => string;
const BRIDGES: Bridge[] = [
  (c,f,m,p)=>`For a moment ${c} looked only at ${f}, as if it might explain itself to anyone patient enough. Around ${p}, ordinary sounds kept arriving — a horn, a laugh, a gate complaining on its hinge — and each one made the silence feel more deliberate, more loaded with ${m}.`,
  (c,f,m,p)=>`What stayed with ${c} afterwards was ${f}: small, ordinary, and impossible to unsee. At ${p} the day went on arranging itself around other people, but ${m} had already chosen its seat, and it was not moving for anybody.`,
  (c,f,m,p)=>`${c} turned ${f} over in the mind the way fingers turn a coin, looking for the side that made sense. Nothing at ${p} offered an answer, only ${m}, and the growing suspicion that the answer was being kept, deliberately, just out of reach.`,
  (c,f,m,p)=>`There are moments when a whole story narrows to one object, and for ${c} it narrowed to ${f}. The air at ${p} seemed to thicken with ${m}, and even breathing felt like a decision somebody might later ask about.`,
  (c,f,m,p)=>`${c} wanted, briefly and uselessly, for the day to rewind to before ${f} mattered. But ${p} offered no rewind, only ${m} and the next minute arriving on schedule, asking to be dealt with like all the others.`,
  (c,f,m,p)=>`Later, ${c} would remember ${f} more clearly than faces. At the time there was only ${p}, the pressure of ${m}, and the sense that everybody present understood more than they were saying — including, uncomfortably, ${c}.`,
  (c,f,m,p)=>`It was ${f} that did it, in the end. Not the words, not the watching faces at ${p}, but that one detail, sitting there with ${m} around it like heat around a flame, refusing to be explained away.`,
  (c,f,m,p)=>`${c} counted small things to stay steady: breaths, footsteps, the distance to the door of ${p}. But ${f} kept returning to the centre of the count, and with it ${m}, patient as a creditor who knows the address.`,
  (c,f,m,p)=>`Nobody at ${p} said the true thing aloud. Instead there was ${f}, and ${m} moving between people like a rumour, and ${c} understanding that silence, too, is a kind of statement — sometimes the loudest one available.`,
  (c,f,m,p)=>`For ${c}, ${f} became a kind of compass: everything pointed back to it. Around ${p}, life performed its usual noise, but underneath ran ${m}, steady and directional, pulling the story toward whatever came next.`,
  (c,f,m,p)=>`${c} had faced worse, or told the heart so, while ${f} sat in plain sight at ${p} doing its quiet damage. ${m} does not need volume; beside ${f}, it needed only time, and time, that day, was generous to ${c}.`,
  (c,f,m,p)=>`The detail ${c} could not shake was ${f}. It followed the thoughts home from ${p}, sat through meals, and woke before dawn, carrying ${m} with it like a bag nobody remembered packing.`,
  (c,f,m,p)=>`At ${p}, everybody was performing normality, and ${c} performed it too, while ${f} glowed at the edge of attention. Beneath the performance ran ${m}, and beneath that, a decision quietly assembling itself.`,
  (c,f,m,p)=>`${c} looked at ${f} and thought about how stories actually turn: not with thunder, but with small things noticed too late. Around ${p}, everything hummed on, indifferent, while ${m} settled into the bones of the day.`,
  (c,f,m,p)=>`What ${c} wanted was one clear sentence from somebody. What ${p} provided was ${f}, and ${m}, and the old lesson that clarity usually arrives after it would have been most useful.`,
  (c,f,m,p)=>`In the pause that followed, ${c} studied ${f} the way sailors study weather. ${p} might look calm to a stranger, but ${m} was moving underneath, and the next hour would not resemble this one.`,
  (c,f,m,p)=>`${c} filed ${f} away with the other things that would matter later, which is to say it mattered already. At ${p}, the feeling underneath it all — ${m} — had done its work: nobody present would remember the day as ordinary.`,
  (c,f,m,p)=>`It is strange what the memory keeps. For ${c} it kept ${f}, the light at ${p}, and ${m} arriving not as a wave but as a tide — slow, certain, and impossible to argue with.`,
];

function composeBeat(beat: Beat, place: string, index: number, seed: number): string {
  const [character, focus, mood, action, dialogue, consequence] = beat.split("|");
  const bridge = BRIDGES[(index * 5 + seed) % BRIDGES.length](
    character.trim(), focus.trim(), mood.trim(), place.trim(),
  );
  return [action.trim(), dialogue.trim(), consequence.trim(), bridge].join(" ");
}

/** Chapter titles per story slug, in reading order. */
export const CHAPTER_TITLES: Record<string, string[]> = Object.fromEntries(
  Object.entries(CHAPTERS).map(([slug, chapters]) => [slug, chapters.map((c) => c.title)]),
);
/** Author question per story slug and chapter, for the reader discussion card. */
export const AUTHOR_QUESTIONS: Record<string, string[]> = Object.fromEntries(
  Object.entries(CHAPTERS).map(([slug, chapters]) => [slug, chapters.map((c) => c.question)]),
);
export function chapterTitle(s: Story, n: number): string {
  return CHAPTERS[s.slug]?.[n - 1]?.title ?? `Chapter ${n}`;
}
export function authorQuestion(s: Story, n: number): string {
  return CHAPTERS[s.slug]?.[n - 1]?.question ?? "What do you think happens next?";
}

/**
 * Full serial prose for one chapter, as reading paragraphs:
 * title line, opening, one paragraph per authored beat, cliffhanger.
 * Chapters run roughly 600–850 words.
 */
export function chapterText(s: Story, n: number): string[] {
  const chapters = CHAPTERS[s.slug];
  if (!chapters || chapters.length === 0) return [s.hook, s.desc];
  const index = Math.min(Math.max(n, 1), chapters.length) - 1;
  const def = chapters[index];
  const seed = s.slug.length + index * 3;
  return [
    `Chapter ${index + 1} — ${def.title}`,
    def.opening,
    ...def.beats.map((beat, i) => composeBeat(beat, def.place, i, seed)),
    def.cliff,
  ];
}

export const CREATORS = [["StorySpark Originals","@storyspark","Crime & Originals",9840],["Adaeze Writes","@adaeze","Romance",6210],["Funmi Gist","@funmi","Gist & Comedy",7330],["Kola Night","@kola","Thriller",4110],["Chiamaka O.","@chiamaka","Revenge",3980]] as const;
export const GIFTS = [["Spark",10,"✦"],["Jollof",25,"◉"],["Danfo Ride",50,"▣"],["Aso-Ebi",100,"◆"],["Generator Fuel",200,"⬢"],["Owambe Crown",500,"♛"],["Lagos Skyline",1000,"▲"],["Golden Pen",2500,"✎"]] as const;
export const AVATARS = ["Storyteller","Danfo driver","Campus star","Market queen","Detective","Poet","DJ","Grandma tales","Super reader","Spark flame"];
