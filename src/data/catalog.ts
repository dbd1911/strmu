import type { Art, CreatorRef, Episode, Motif, Season, Title } from '../types';
import { MEDIA, mediaFor } from './media';

let seq = 0;

const GENRE_MOTIF: Record<string, Motif> = {
  Action: 'slash',
  'Sci-Fi': 'orbit',
  Drama: 'horizon',
  Thriller: 'grid',
  Horror: 'eclipse',
  Comedy: 'dots',
  Romance: 'bloom',
  Documentary: 'topo',
  Family: 'blobs',
  Animation: 'blobs',
  Kids: 'blobs',
  Crime: 'bars',
  Western: 'sun',
  Reality: 'wave',
  Music: 'wave',
  Travel: 'sun',
  Food: 'dots',
};

const GENRE_FONT: Record<string, Art['font']> = {
  Action: 'condensed',
  Thriller: 'condensed',
  Crime: 'condensed',
  Horror: 'condensed',
  Western: 'condensed',
  Drama: 'serif',
  Romance: 'serif',
  Documentary: 'serif',
  Family: 'round',
  Animation: 'round',
  Kids: 'round',
  Comedy: 'round',
  Food: 'round',
};

function art(genre: string, h1: number, h2: number, extra: Partial<Art> = {}): Art {
  return { h1, h2, motif: GENRE_MOTIF[genre] ?? 'wave', font: GENRE_FONT[genre] ?? 'display', ...extra };
}

type MovieSeed = [
  title: string,
  tagline: string,
  description: string,
  year: number,
  rating: string,
  genres: string[],
  runtime: number,
  h1: number,
  h2: number,
  cast: string[],
  director: string,
  popularity: number,
  addedDaysAgo: number,
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/* ------------------------------------------------------------------ */
/* Open Movie Collection — real, CC BY licensed films                  */
/* ------------------------------------------------------------------ */

const openMovies: Title[] = [
  {
    id: 'big-buck-bunny',
    kind: 'movie',
    title: 'Big Buck Bunny',
    tagline: 'A gentle giant gets even.',
    description:
      'A large and lovable rabbit enjoys a peaceful day in the meadow until three mischievous rodents push him too far. A landmark open movie from the Blender Institute.',
    year: 2008,
    rating: 'TV-G',
    genres: ['Animation', 'Comedy', 'Family'],
    runtime: 10,
    director: 'Sacha Goedegebure',
    cast: ['Blender Institute'],
    art: art('Animation', 95, 160, { image: MEDIA.bbb.still }),
    media: MEDIA.bbb.sources,
    popularity: 94,
    addedDaysAgo: 40,
    license: '© Blender Foundation · CC BY 3.0 · peach.blender.org',
    featured: true,
  },
  {
    id: 'sintel',
    kind: 'movie',
    title: 'Sintel',
    tagline: 'Some journeys never let you go.',
    description:
      'A lone young woman searches a vast, dangerous world for the baby dragon she once rescued and raised. A fierce, heartbreaking fantasy short.',
    year: 2010,
    rating: 'TV-14',
    genres: ['Animation', 'Action', 'Drama'],
    runtime: 15,
    director: 'Colin Levy',
    cast: ['Halina Reijn', 'Thom Hoffman'],
    art: art('Drama', 20, 340, { image: MEDIA.sintel.still }),
    media: MEDIA.sintel.sources,
    popularity: 97,
    addedDaysAgo: 12,
    license: '© Blender Foundation · CC BY 3.0 · durian.blender.org',
    featured: true,
  },
  {
    id: 'tears-of-steel',
    kind: 'movie',
    title: 'Tears of Steel',
    tagline: 'Save the world. Fix the past.',
    description:
      'In a future Amsterdam overrun by robots, a group of scientists stages a desperate experiment to rewrite a single moment that broke everything.',
    year: 2012,
    rating: 'TV-14',
    genres: ['Sci-Fi', 'Action'],
    runtime: 12,
    director: 'Ian Hubert',
    cast: ['Derek de Lint', 'Sergio Hasselbaink', 'Vanja Rukavina'],
    art: art('Sci-Fi', 200, 260, { image: MEDIA.tos.still }),
    media: MEDIA.tos.sources,
    popularity: 91,
    addedDaysAgo: 5,
    license: '© Blender Foundation · CC BY 3.0 · mango.blender.org',
    featured: true,
  },
  {
    id: 'elephants-dream',
    kind: 'movie',
    title: 'Elephants Dream',
    tagline: 'The machine has a mind of its own.',
    description:
      'Two strange characters explore a surreal, endless machine — one sees wonders, the other sees danger. The world’s first open movie.',
    year: 2006,
    rating: 'TV-PG',
    genres: ['Animation', 'Sci-Fi'],
    runtime: 11,
    director: 'Bassam Kurdali',
    cast: ['Tygo Gernandt', 'Cas Jansen'],
    art: art('Sci-Fi', 30, 190, { image: MEDIA.ed.still }),
    media: MEDIA.ed.sources,
    popularity: 78,
    addedDaysAgo: 60,
    license: '© Blender Foundation · CC BY 2.5 · orange.blender.org',
  },
];

/* ------------------------------------------------------------------ */
/* Movies                                                              */
/* ------------------------------------------------------------------ */

const movieSeeds: MovieSeed[] = [
  ['Midnight Freight', 'Some cargo should never arrive.', 'A long-haul trucker discovers her final delivery is a person — and three crews are racing to take it from her before dawn.', 2023, 'R', ['Action', 'Thriller'], 108, 12, 40, ['Dana Reyes', 'Marcus Hale', 'Ivy Chen'], 'Theo Marsh', 89, 3],
  ['The Quiet Orbit', 'Alone is relative.', 'The last engineer aboard a failing research station must choose between a rescue and the discovery that could save Earth.', 2022, 'PG-13', ['Sci-Fi', 'Drama'], 121, 210, 280, ['Noor Haddad', 'Sam Whitfield'], 'Elena Varga', 92, 9],
  ['Paper Lanterns', 'Every light carries a wish.', 'Three generations of a family reunite in a coastal town for one final festival before the old house is sold.', 2021, 'PG', ['Drama', 'Family'], 98, 35, 10, ['Grace Liu', 'Arthur Penn', 'Mei Tanaka'], 'Jun Park', 74, 21],
  ['Deadline at Dusk', 'The story could get her killed.', 'An investigative reporter has six hours to publish proof of a city-wide cover-up — if she can stay alive long enough.', 2024, 'R', ['Thriller', 'Crime'], 112, 0, 220, ['Rosa Mendes', 'Caleb Stone'], 'Priya Anand', 86, 1],
  ['Second Serve', 'Comebacks are personal.', 'A washed-up tennis pro takes a job coaching a fiercely talented teen at a public court in Queens.', 2020, 'PG-13', ['Drama', 'Comedy'], 104, 150, 60, ['Kofi Mensah', 'Lily Park'], 'Andre Wells', 70, 30],
  ['Hollow Pines', 'The woods remember.', 'A weekend cabin trip turns sinister when the friends realize the trail markers are leading them in circles.', 2022, 'R', ['Horror', 'Thriller'], 94, 120, 0, ['Jess Ortiz', 'Ben Carter', 'Tara Singh'], 'Wes Holloway', 81, 14],
  ['Love, Rewritten', 'Edit your heart.', 'A ghostwriter falls for the reclusive novelist whose memoir she is secretly finishing.', 2023, 'PG-13', ['Romance', 'Comedy'], 101, 330, 20, ['Clara Moss', 'Daniel Avery'], 'Sophie Laurent', 77, 6],
  ['Iron Coast', 'Hold the line.', 'A disgraced coast guard captain leads a ragtag crew through a hurricane to reach a sinking cargo ship.', 2021, 'PG-13', ['Action', 'Drama'], 117, 195, 25, ['Victor Ruiz', 'Hannah Cole'], 'Grant Ellison', 83, 18],
  ['The Last Saloon', 'One town. One law. One chance.', 'A retired gunslinger returns to the frontier town she built to face the railroad baron buying it out from under her neighbors.', 2019, 'PG-13', ['Western', 'Action'], 126, 28, 8, ['Martha Kane', 'Eli Brooks'], 'Robert Ashby', 68, 45],
  ['Static Bloom', 'Signal found.', 'A radio astronomer intercepts a transmission that seems to know her name.', 2024, 'PG-13', ['Sci-Fi', 'Thriller'], 99, 270, 180, ['Aiko Mori', 'James Doyle'], 'Lena Fischer', 90, 2],
  ['Grandpa Goes Viral', 'He just wanted to post a recipe.', 'An 81-year-old widower accidentally becomes the internet’s favorite chef — and his grandkids have to keep up.', 2023, 'PG', ['Comedy', 'Family'], 92, 45, 15, ['Harold Finch', 'Zoe Bright'], 'Nina Alvarez', 79, 8],
  ['Undertow', 'Some secrets surface.', 'A small-town detective reopens a drowning case that her own father closed twenty years ago.', 2022, 'TV-MA', ['Crime', 'Drama'], 115, 220, 200, ['Ruth Calder', 'Owen Pryce'], 'Maya Ross', 84, 25],
  ['Neon Getaway', 'Drive fast. Trust no one.', 'A getaway driver gets one last job in a city that never turns off its lights.', 2021, 'R', ['Action', 'Crime'], 103, 300, 190, ['Leo Vance', 'Kira Shaw'], 'Dmitri Volkov', 88, 11],
  ['Wild Margins', 'Nature finds a way back.', 'A breathtaking look at how abandoned industrial land around the world is being reclaimed by wildlife.', 2023, 'TV-G', ['Documentary'], 88, 110, 70, ['Narrated by Isla Grant'], 'Tom Becker', 72, 16],
  ['Snowglobe Summer', 'Winter is just a state of mind.', 'Two rival ski resort heirs are forced to run the family lodge together during a record-breaking heatwave.', 2022, 'PG', ['Romance', 'Comedy'], 96, 190, 330, ['Amy Lowell', 'Ryan Hart'], 'Chloe Benn', 66, 35],
  ['The Archivist', 'History has a delete key.', 'A museum archivist discovers someone is quietly altering historical records — and the edits are getting closer to her own life.', 2024, 'PG-13', ['Thriller', 'Sci-Fi'], 109, 45, 260, ['Helen Ward', 'Ravi Kapoor'], 'Simon Lee', 87, 4],
  ['Kites Over Kabul', 'Lift is a kind of hope.', 'Two brothers enter a city-wide kite-fighting tournament to save their father’s workshop.', 2020, 'PG', ['Drama', 'Family'], 102, 15, 195, ['Omar Farouk', 'Sami Aziz'], 'Leila Hosseini', 71, 50],
  ['Bad Reception', 'Can you hear me now?', 'A dysfunctional family road trip goes off the grid — literally — when every phone in the car dies on the same day.', 2023, 'PG-13', ['Comedy'], 95, 60, 300, ['Greg Sutton', 'Patty Moore', 'Jamal Reed'], 'Kevin Hart-Lowe', 75, 10],
  ['Red Tide', 'Fear is rising.', 'Marine biologists on a remote island discover the algae bloom is not natural — and it is spreading inland.', 2021, 'R', ['Horror', 'Sci-Fi'], 97, 355, 15, ['Ava Linden', 'Marco Bell'], 'Hugo Strand', 73, 28],
  ['Hometown Hoops', 'Every game counts.', 'A former college star coaches her old high school girls’ basketball team to their first-ever state run.', 2022, 'PG', ['Drama', 'Family'], 110, 25, 230, ['Tasha Grant', 'Mia Lopez'], 'Carl Dixon', 69, 22],
  ['Ghost Signal', 'The frequency is open.', 'A late-night radio host starts receiving calls from listeners who died years ago.', 2024, 'TV-14', ['Horror', 'Thriller'], 91, 260, 300, ['Felix Gray', 'Nora Vance'], 'Iris Walsh', 85, 7],
  ['Sugar & Steel', 'Sweet. Tough. Unstoppable.', 'A pastry chef and a welder join forces to win a reality competition building giant edible sculptures.', 2023, 'PG', ['Comedy', 'Romance'], 94, 320, 40, ['Bella Ruiz', 'Hank Miller'], 'Joy Tran', 64, 19],
];

const movies: Title[] = movieSeeds.map((s, i) => {
  const [title, tagline, description, year, rating, genres, runtime, h1, h2, cast, director, popularity, addedDaysAgo] = s;
  return {
    id: slug(title),
    kind: 'movie',
    title,
    tagline,
    description,
    year,
    rating,
    genres,
    runtime,
    cast,
    director,
    art: art(genres[0], h1, h2),
    media: mediaFor(i + seq++),
    popularity,
    addedDaysAgo,
    featured: popularity >= 88,
  };
});

/* ------------------------------------------------------------------ */
/* Series                                                              */
/* ------------------------------------------------------------------ */

function makeSeasons(id: string, seasons: string[][], runtime: number, offset: number): Season[] {
  let n = 0;
  return seasons.map((eps, si) => ({
    number: si + 1,
    episodes: eps.map((t, ei): Episode => ({
      id: `${id}-s${si + 1}e${ei + 1}`,
      season: si + 1,
      number: ei + 1,
      title: t,
      description: EP_BLURBS[(n + offset) % EP_BLURBS.length],
      runtime: runtime + ((ei * 3) % 7) - 3,
      media: mediaFor(offset + n++),
    })),
  }));
}

const EP_BLURBS = [
  'Old loyalties are tested when an unexpected visitor arrives with news nobody wanted to hear.',
  'A routine job spirals out of control, forcing the crew to improvise under pressure.',
  'Secrets from the past resurface, and one confession changes everything.',
  'With time running out, an unlikely alliance forms in the most surprising place.',
  'The stakes rise as a rival makes a bold move that cannot be ignored.',
  'A quiet night turns chaotic, and someone finally says what everyone has been thinking.',
  'Lines are drawn. Choices are made. Nothing will be the same after tonight.',
  'An adventure off the beaten path reveals a side of the team no one expected.',
];

type SeriesSeed = {
  title: string;
  tagline: string;
  description: string;
  year: number;
  rating: string;
  genres: string[];
  runtime: number;
  h1: number;
  h2: number;
  cast: string[];
  popularity: number;
  addedDaysAgo: number;
  seasons: string[][];
};

const seriesSeeds: SeriesSeed[] = [
  {
    title: 'Harbor Lights',
    tagline: 'Every town has a tide.',
    description: 'In a fading fishing town, a returning prodigal daughter takes over her family’s bar and uncovers the debts — and crimes — that keep the lights on.',
    year: 2022, rating: 'TV-14', genres: ['Drama', 'Crime'], runtime: 44, h1: 205, h2: 30,
    cast: ['Erin Walsh', 'Tom Grady', 'Bea Lin'], popularity: 93, addedDaysAgo: 2,
    seasons: [
      ['Low Tide', 'The Ledger', 'Fog Warning', 'Undercurrent', 'Breakwater', 'Lighthouse'],
      ['Return', 'Salt', 'Northern Run', 'The Auction', 'High Water'],
    ],
  },
  {
    title: 'Night Shift',
    tagline: 'The ER never sleeps.',
    description: 'The overnight team at an understaffed city hospital juggles impossible cases, impossible bosses and each other.',
    year: 2023, rating: 'TV-14', genres: ['Drama'], runtime: 42, h1: 175, h2: 220,
    cast: ['Dr. Ana Ruiz (Sofia Marin)', 'Jordan Blake', 'Kenji Mori'], popularity: 88, addedDaysAgo: 6,
    seasons: [['Triage', 'Code Blue', 'Double', 'Flatline', 'Discharge', 'Sunrise', 'Overtime', 'Rounds']],
  },
  {
    title: 'The Dropouts',
    tagline: 'Who needs a degree?',
    description: 'Four friends quit college to launch a startup out of a laundromat. What could go wrong? Everything, hilariously.',
    year: 2021, rating: 'TV-14', genres: ['Comedy'], runtime: 24, h1: 50, h2: 320,
    cast: ['Max Feld', 'Priya Shah', 'Devon Cole', 'Ellie Chu'], popularity: 84, addedDaysAgo: 14,
    seasons: [
      ['Pilot', 'Seed Round', 'Pivot', 'Demo Day', 'Burn Rate', 'Unicorn'],
      ['Series B', 'The Intern', 'Hackathon', 'IPO-ish', 'Acquired'],
      ['Reboot', 'Board Meeting', 'Exit'],
    ],
  },
  {
    title: 'Frontier Kitchen',
    tagline: 'Cook it where you find it.',
    description: 'A chef travels to remote corners of the world to cook alongside the people who know the land best.',
    year: 2023, rating: 'TV-G', genres: ['Documentary', 'Food'], runtime: 30, h1: 25, h2: 90,
    cast: ['Host: Rafael Ortiz'], popularity: 76, addedDaysAgo: 20,
    seasons: [['Patagonia', 'Hokkaido', 'Oaxaca', 'Lapland', 'Atlas Mountains', 'Tasmania']],
  },
  {
    title: 'Cold Case Files: Reopened',
    tagline: 'No case is ever closed.',
    description: 'Modern forensic teams revisit decades-old unsolved crimes with new technology and fresh eyes.',
    year: 2024, rating: 'TV-14', genres: ['Documentary', 'Crime'], runtime: 45, h1: 215, h2: 0,
    cast: ['Narrated by Paul Mercer'], popularity: 90, addedDaysAgo: 1,
    seasons: [['The Lakeside Letters', 'Route 9', 'The Silent Witness', 'Blue Motel', 'The Last Call']],
  },
  {
    title: 'Starling Academy',
    tagline: 'Learn. Fly. Save the galaxy.',
    description: 'A misfit class of cadets at an interstellar flight school must band together when their academy is cut off from the fleet.',
    year: 2022, rating: 'TV-Y7', genres: ['Animation', 'Kids', 'Sci-Fi'], runtime: 22, h1: 190, h2: 290,
    cast: ['Voices: Kim Lee', 'Benny Ortiz', 'Ruby Shaw'], popularity: 80, addedDaysAgo: 10,
    seasons: [
      ['First Flight', 'Zero-G Gym', 'The Comet', 'Signal Lost', 'Cadet Day'],
      ['New Recruits', 'Moonbase', 'Asteroid Run', 'Graduation'],
    ],
  },
  {
    title: 'Flip This Farmhouse',
    tagline: 'From ruin to roots.',
    description: 'A brother-sister design team buys crumbling rural homes and restores them with salvaged materials — on a shoestring budget.',
    year: 2021, rating: 'TV-G', genres: ['Reality'], runtime: 40, h1: 95, h2: 35,
    cast: ['Hosts: Jake & Molly Dunn'], popularity: 71, addedDaysAgo: 33,
    seasons: [['The Barn', 'Rot & Roll', 'Tin Roof', 'Porch Party', 'Open House']],
  },
  {
    title: 'Deep Cover',
    tagline: 'Trust is the first casualty.',
    description: 'An FBI analyst goes undercover inside a smuggling ring run by her estranged brother.',
    year: 2024, rating: 'TV-MA', genres: ['Thriller', 'Crime'], runtime: 50, h1: 0, h2: 30,
    cast: ['Monica Reyes', 'Alex Duran', 'Sean Kelly'], popularity: 95, addedDaysAgo: 0,
    seasons: [['Handler', 'The Drop', 'Blood Ties', 'Burned', 'Extraction', 'Exposure', 'Endgame']],
  },
];

const series: Title[] = seriesSeeds.map((s, i) => {
  const id = slug(s.title);
  return {
    id,
    kind: 'series',
    title: s.title,
    tagline: s.tagline,
    description: s.description,
    year: s.year,
    rating: s.rating,
    genres: s.genres,
    runtime: s.runtime,
    cast: s.cast,
    art: art(s.genres[0], s.h1, s.h2),
    media: mediaFor(i),
    seasons: makeSeasons(id, s.seasons, s.runtime, i * 2),
    popularity: s.popularity,
    addedDaysAgo: s.addedDaysAgo,
    featured: s.popularity >= 90,
  };
});

/* ------------------------------------------------------------------ */
/* Creators — community-submitted content that plays alongside studio  */
/* ------------------------------------------------------------------ */

export const CREATORS: CreatorRef[] = [
  { id: 'c-maya', name: 'Maya Okafor', handle: 'mayamakesfilms', hue: 330, verified: true, followers: 182000, bio: 'Independent filmmaker from Lagos & Brooklyn. Short films about big feelings.' },
  { id: 'c-vanlife', name: 'Two Guys One Van', handle: 'twoguysonevan', hue: 150, verified: true, followers: 412000, bio: 'Full-time road trippers. 48 states, 1 van, 0 plans.' },
  { id: 'c-kitchen', name: 'Kitchen Lab', handle: 'kitchenlab', hue: 30, verified: true, followers: 265000, bio: 'Food science, explained deliciously. New episodes every Friday.' },
  { id: 'c-pixel', name: 'Pixel Forge', handle: 'pixelforge', hue: 260, followers: 98000, bio: 'Indie animation collective. We make tiny worlds.' },
  { id: 'c-owl', name: 'Night Owl Comedy', handle: 'nightowlcomedy', hue: 55, followers: 143000, bio: 'Sketches, stand-up and other bad decisions after midnight.' },
  { id: 'c-field', name: 'Field Notes', handle: 'fieldnotes', hue: 120, verified: true, followers: 76000, bio: 'Micro-documentaries about the people and places that make the world interesting.' },
];

const C = Object.fromEntries(CREATORS.map((c) => [c.handle, c]));

type CreatorSeed = [handle: string, title: string, description: string, format: string, genres: string[], runtime: number, h1: number, h2: number, popularity: number, addedDaysAgo: number, rating: string];

const creatorSeeds: CreatorSeed[] = [
  ['mayamakesfilms', 'Leftover Light', 'A grieving daughter finds her late mother’s unfinished film reels and decides to finish the story herself.', 'Short Film', ['Drama'], 18, 340, 20, 91, 1, 'TV-14'],
  ['mayamakesfilms', 'Subway Sonata', 'Two strangers on the same morning train communicate only through the songs they play. A wordless love story.', 'Short Film', ['Romance', 'Music'], 12, 280, 330, 83, 9, 'TV-G'],
  ['twoguysonevan', 'We Drove to the Arctic Circle (in a 1998 Van)', 'Frozen diesel, a moose standoff and the northern lights. Our hardest drive yet.', 'Vlog', ['Travel', 'Documentary'], 24, 195, 150, 95, 0, 'TV-PG'],
  ['twoguysonevan', '$50 Road Trip Challenge', 'One tank of gas. Fifty bucks. How far can we get and still eat?', 'Vlog', ['Travel', 'Comedy'], 19, 40, 150, 87, 6, 'TV-PG'],
  ['kitchenlab', 'Why Your Bread Is Flat', 'Gluten, steam and the oven trick bakeries do not tell you. Plus: the perfect loaf in 3 ingredients.', 'Series', ['Food', 'Documentary'], 14, 35, 15, 82, 3, 'TV-G'],
  ['kitchenlab', 'The Perfect Fried Egg (Scientifically)', 'We cooked 200 eggs so you never have to guess again.', 'Series', ['Food'], 11, 45, 60, 79, 12, 'TV-G'],
  ['pixelforge', 'Moth & Lamp', 'A tiny moth falls in love with a streetlight. A hand-animated short three years in the making.', 'Animated Short', ['Animation', 'Family'], 8, 250, 45, 88, 4, 'TV-G'],
  ['pixelforge', 'Clockwork Garden', 'In a city of gears, one robot grows the first flower.', 'Animated Short', ['Animation', 'Sci-Fi'], 10, 160, 280, 84, 15, 'TV-G'],
  ['nightowlcomedy', 'Customer Service From Hell', 'Literally. A sketch about the worst help desk in the afterlife.', 'Sketch Comedy', ['Comedy'], 7, 10, 55, 86, 2, 'TV-14'],
  ['nightowlcomedy', 'Roommate Interview', 'The most intense apartment screening in New York history.', 'Sketch Comedy', ['Comedy'], 6, 55, 200, 80, 18, 'TV-14'],
  ['fieldnotes', 'The Last Lighthouse Keeper', 'Meet the 74-year-old who still climbs 112 steps every night on a remote Maine island.', 'Documentary', ['Documentary'], 21, 205, 40, 89, 5, 'TV-G'],
  ['fieldnotes', 'Night Market', 'One night, one street, a hundred stories at Taipei’s busiest food market.', 'Documentary', ['Documentary', 'Food'], 16, 15, 320, 81, 11, 'TV-G'],
];

const creatorTitles: Title[] = creatorSeeds.map((s, i) => {
  const [handle, title, description, format, genres, runtime, h1, h2, popularity, addedDaysAgo, rating] = s;
  return {
    id: slug(title).slice(0, 48),
    kind: 'creator',
    title,
    tagline: description.split('.')[0] + '.',
    description,
    year: 2024,
    rating,
    genres,
    runtime,
    creator: C[handle],
    format,
    art: art(genres[0], h1, h2),
    media: mediaFor(i + 1),
    popularity,
    addedDaysAgo,
  };
});

export const BASE_CATALOG: Title[] = [...openMovies, ...movies, ...series, ...creatorTitles];

export const GENRES = [
  'Action',
  'Comedy',
  'Drama',
  'Sci-Fi',
  'Thriller',
  'Horror',
  'Romance',
  'Crime',
  'Documentary',
  'Animation',
  'Family',
  'Kids',
  'Reality',
  'Food',
  'Travel',
  'Western',
];

export const CONTENT_FORMATS = [
  'Short Film',
  'Feature Film',
  'Series',
  'Vlog',
  'Documentary',
  'Animated Short',
  'Sketch Comedy',
  'Music Video',
  'Podcast (Video)',
  'Tutorial',
];

export const RATINGS = ['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA'];
