// Catalogue du blind test : 8 thèmes x 15 morceaux (années 1966 à 2020).
// Un artiste unique par manche. Format : [themeId, position, artiste, titre, identifiant Deezer, année, indice]
// L'extrait audio de 30 s est régénéré à la volée via la fonction serveur.

export type CatalogueEntry = [
  themeId: string,
  position: number,
  artist: string,
  track: string,
  deezerId: string,
  year: number,
  hint: string | null,
];

export const CATALOGUE: CatalogueEntry[] = [
  ['theme-1', 1, "Queen", "Bohemian Rhapsody", '4091937401', 1975, null],
  ['theme-1', 2, "ABBA", "Dancing Queen", '884025', 1976, null],
  ['theme-1', 3, "Michael Jackson", "Billie Jean", '4603408', 1982, null],
  ['theme-1', 4, "The Beatles", "Let It Be", '116348656', 1970, null],
  ['theme-1', 5, "The Rolling Stones", "Start Me Up", '4125592', 1981, null],
  ['theme-1', 6, "Elton John", "I'm Still Standing", '1171163', 1983, null],
  ['theme-1', 7, "Stevie Wonder", "Sir Duke", '538709322', 1976, null],
  ['theme-1', 8, "Madonna", "Like a Prayer", '664507', 1989, null],
  ['theme-1', 9, "Prince", "Purple Rain", '374283061', 1984, null],
  ['theme-1', 10, "David Bowie", "Let's Dance", '565656032', 1983, null],
  ['theme-1', 11, "Fleetwood Mac", "Go Your Own Way", '63480990', 1976, null],
  ['theme-1', 12, "Tina Turner", "The Best", '3167295', 1989, null],
  ['theme-1', 13, "Whitney Houston", "I Wanna Dance with Somebody", '75981528', 1987, null],
  ['theme-1', 14, "Cyndi Lauper", "Girls Just Want to Have Fun", '72194071', 1983, null],
  ['theme-1', 15, "a-ha", "Take On Me", '664107', 1985, null],
  ['theme-2', 1, "Britney Spears", "Toxic", '15391618', 2003, null],
  ['theme-2', 2, "Shakira", "Whenever Wherever", '15211178', 2001, null],
  ['theme-2', 3, "The Black Eyed Peas", "I Gotta Feeling", '7706035', 2009, null],
  ['theme-2', 4, "Avril Lavigne", "Complicated", '15587465', 2002, null],
  ['theme-2', 5, "P!nk", "Get the Party Started", '655356162', 2001, null],
  ['theme-2', 6, "Eminem", "Lose Yourself", '1109731', 2002, '8 Mile'],
  ['theme-2', 7, "USHER", "Yeah!", '13783449', 2004, null],
  ['theme-2', 8, "Justin Timberlake", "Rock Your Body", '970410', 2002, null],
  ['theme-2', 9, "Linkin Park", "Numb", '14629005', 2003, null],
  ['theme-2', 10, "Evanescence", "Bring Me to Life", '80274512', 2003, null],
  ['theme-2', 11, "Green Day", "American Idiot", '773367', 2004, null],
  ['theme-2', 12, "The Killers", "Mr. Brightside", '71955234', 2004, null],
  ['theme-2', 13, "OutKast", "Hey Ya", '628266', 2003, null],
  ['theme-2', 14, "Beyoncé", "Crazy in Love", '609244', 2003, 'Avec Jay-Z'],
  ['theme-2', 15, "Robbie Williams", "Feel", '3098217', 2002, null],
  ['theme-3', 1, "Avicii", "Wake Me Up", '70266756', 2013, null],
  ['theme-3', 2, "Rihanna", "Diamonds", '60978718', 2012, null],
  ['theme-3', 3, "David Guetta", "Titanium", '62847142', 2011, 'Avec Sia au chant'],
  ['theme-3', 4, "Sia", "Cheap Thrills", '118986142', 2016, null],
  ['theme-3', 5, "Mark Ronson", "Uptown Funk", '92734438', 2014, 'Avec Bruno Mars au chant'],
  ['theme-3', 6, "Pharrell Williams", "Happy", '701326562', 2013, null],
  ['theme-3', 7, "Adele", "Hello", '1174604652', 2015, null],
  ['theme-3', 8, "OneRepublic", "Counting Stars", '65759979', 2013, null],
  ['theme-3', 9, "Imagine Dragons", "Believer", '528330441', 2017, null],
  ['theme-3', 10, "Coldplay", "A Sky Full of Stars", '80134624', 2014, null],
  ['theme-3', 11, "Ed Sheeran", "Shape of You", '139470659', 2017, null],
  ['theme-3', 12, "The Weeknd", "Blinding Lights", '908604612', 2019, null],
  ['theme-3', 13, "Dua Lipa", "New Rules", '366297921', 2017, null],
  ['theme-3', 14, "Billie Eilish", "Bad Guy", '655095912', 2019, null],
  ['theme-3', 15, "Major Lazer", "Lean On", '657813082', 2015, null],
  ['theme-4', 1, "Stromae", "Alors on danse", '6297555', 2009, null],
  ['theme-4', 2, "Orelsan", "Basique", '414838122', 2017, null],
  ['theme-4', 3, "Indochine", "J'ai demandé à la lune", '870090', 2002, null],
  ['theme-4', 4, "GIMS", "Bella", '72717420', 2013, null],
  ['theme-4', 5, "Soprano", "Cosmo", '576822202', 2016, null],
  ['theme-4', 6, "Calogero", "En apesanteur", '132629150', 2000, null],
  ['theme-4', 7, "ZAZ", "Je veux", '17199784', 2010, null],
  ['theme-4', 8, "Angèle", "Tout oublier", '546875592', 2018, 'Avec Roméo Elvis'],
  ['theme-4', 9, "Christine and the Queens", "Christine", '4338624862', 2014, null],
  ['theme-4', 10, "Louane", "Jour 1", '3027762121', 2015, null],
  ['theme-4', 11, "Vianney", "Je m'en vais", '612486382', 2017, null],
  ['theme-4', 12, "Grand Corps Malade", "Rome", '4039206521', 2016, 'Avec Slimane'],
  ['theme-4', 13, "Mylène Farmer", "Désenchantée", '2425807', 1991, null],
  ['theme-4', 14, "Joe Dassin", "Les Champs-Élysées", '561685', 1969, null],
  ['theme-4', 15, "Noir Désir", "Le vent nous portera", '14352333', 2001, null],
  ['theme-5', 1, "John Williams", "Hedwig's Theme", '661779', 2001, 'Harry Potter'],
  ['theme-5', 2, "Hans Zimmer", "Cornfield Chase", '1137370842', 2014, 'Interstellar'],
  ['theme-5', 3, "Adele", "Skyfall", '82715364', 2012, 'James Bond'],
  ['theme-5', 4, "Céline Dion", "My Heart Will Go On", '14552280', 1997, 'Titanic'],
  ['theme-5', 5, "Ramin Djawadi", "Game of Thrones Main Title", '117729426', 2011, null],
  ['theme-5', 6, "Kyle Dixon & Michael Stein", "Stranger Things", '130871170', 2016, null],
  ['theme-5', 7, "Klaus Badelt", "He's a Pirate", '24206451', 2003, 'Pirates des Caraïbes'],
  ['theme-5', 8, "The Rembrandts", "I'll Be There for You", '769477', 1995, 'Générique de Friends'],
  ['theme-5', 9, "Ray Parker Jr.", "Ghostbusters", '969252', 1984, null],
  ['theme-5', 10, "Survivor", "Eye of the Tiger", '576431', 1982, 'Rocky'],
  ['theme-5', 11, "Bee Gees", "Stayin' Alive", '139138743', 1977, 'La Fièvre du samedi soir'],
  ['theme-5', 12, "Ryan Gosling", "City of Stars", '137727927', 2016, 'La La Land'],
  ['theme-5', 13, "Will Smith", "Men in Black", '626417', 1997, null],
  ['theme-5', 14, "Ennio Morricone", "The Good, the Bad and the Ugly", '3089012', 1966, 'Le Bon, la Brute et le Truand'],
  ['theme-5', 15, "Simple Minds", "Don't You (Forget About Me)", '5079647', 1985, 'The Breakfast Club'],
  ['theme-6', 1, "Pokémon", "Pokémon Theme", '3504033041', 1999, null],
  ['theme-6', 2, "SpongeBob SquarePants", "SpongeBob SquarePants Theme Song", '2958441', 2005, null],
  ['theme-6', 3, "Totally Spies!", "Totally Spies! Theme Song", '3073728231', 2024, null],
  ['theme-6', 4, "Idina Menzel", "Let It Go", '72371930', 2013, 'La Reine des Neiges'],
  ['theme-6', 5, "Randy Newman", "You've Got a Friend in Me", '696962792', 1995, 'Toy Story'],
  ['theme-6', 6, "Miguel", "Remember Me", '430264312', 2017, 'Coco'],
  ['theme-6', 7, "Reel 2 Real", "I Like to Move It", '3808592632', 1994, 'Madagascar'],
  ['theme-6', 8, "Smash Mouth", "All Star", '917717', 1999, 'Shrek'],
  ['theme-6', 9, "Justine Sainte", "Un monde sans danger", '617551662', 2003, 'Générique de Code Lyoko'],
  ['theme-6', 10, "Hannah Montana", "Best of Both Worlds", '3058835', 2006, null],
  ['theme-6', 11, "Peabo Bryson", "A Whole New World", '1030914', 1992, 'Aladdin'],
  ['theme-6', 12, "Rascal Flatts", "Life Is a Highway", '128948754', 2006, 'Cars'],
  ['theme-6', 13, "Nathan Lane", "Hakuna Matata", '24307621', 1994, 'Le Roi Lion'],
  ['theme-6', 14, "Geek Music", "Super Mario Bros Theme", '135338590', 1985, null],
  ['theme-6', 15, "Winx Club", "Winx Club Theme", '4155790812', 2004, null],
  ['theme-7', 1, "Måneskin", "Beggin'", '437046332', 2017, null],
  ['theme-7', 2, "Madcon", "Beggin'", '1051903762', 2007, null],
  ['theme-7', 3, "Disturbed", "The Sound of Silence", '105765234', 2015, null],
  ['theme-7', 4, "Simon & Garfunkel", "The Sound of Silence", '15275788', 1964, null],
  ['theme-7', 5, "Johnny Cash", "Hurt", '128846783', 2002, null],
  ['theme-7', 6, "Nine Inch Nails", "Hurt", '1173969', 1994, null],
  ['theme-7', 7, "Whitney Houston", "I Will Always Love You", '7675403', 1992, null],
  ['theme-7', 8, "Dolly Parton", "I Will Always Love You", '567771', 1974, null],
  ['theme-7', 9, "Jeff Buckley", "Hallelujah", '108733464', 1994, null],
  ['theme-7', 10, "Leonard Cohen", "Hallelujah", '15218949', 1984, null],
  ['theme-7', 11, "Aretha Franklin", "Respect", '904732', 1967, "À l'origine chantée par Otis Redding"],
  ['theme-7', 12, "Natalie Imbruglia", "Torn", '992131', 1997, null],
  ['theme-7', 13, "Bad Wolves", "Zombie", '2350073455', 2018, 'Reprise des Cranberries'],
  ['theme-7', 14, "Bon Entendeur", "Le temps est bon", '532589062', 2019, "Reprise d'Isabelle Pierre"],
  ['theme-7', 15, "Mark Ronson", "Valerie", '7923756', 2007, 'Avec Amy Winehouse'],
  ['theme-8', 1, "Cascada", "Everytime We Touch", '79976878', 2005, null],
  ['theme-8', 2, "LMFAO", "Party Rock Anthem", '12660659', 2011, null],
  ['theme-8', 3, "Pitbull", "Give Me Everything", '12270340', 2011, 'Avec Ne-Yo'],
  ['theme-8', 4, "Gala", "Freed from Desire", '6907156', 1996, null],
  ['theme-8', 5, "Edward Maya", "Stereo Love", '15543069', 2009, null],
  ['theme-8', 6, "Alexandra Stan", "Mr. Saxobeat", '1077700822', 2011, null],
  ['theme-8', 7, "Eiffel 65", "Blue (Da Ba Dee)", '89629797', 1999, null],
  ['theme-8', 8, "Rednex", "Cotton Eye Joe", '674051382', 1994, null],
  ['theme-8', 9, "O-Zone", "Dragostea Din Tei", '1411240392', 2004, 'Le numéro 4'],
  ['theme-8', 10, "Los Del Río", "Macarena", '990761', 1995, null],
  ['theme-8', 11, "Master KG", "Jerusalema", '1015793062', 2019, 'Avec Nomcebo'],
  ['theme-8', 12, "SNAP!", "Rhythm Is a Dancer", '3785942552', 1992, null],
  ['theme-8', 13, "Technotronic", "Pump Up the Jam", '2961498', 1989, null],
  ['theme-8', 14, "Corona", "The Rhythm of the Night", '3685508042', 1995, null],
  ['theme-8', 15, "Darude", "Sandstorm", '11390027', 1999, null],
];

export interface Question {
  id: string;
  theme_id: string;
  position: number;
  track: string;
  artist: string;
  deezer_id: string;
  year: number;
  hint: string | null;
}

export const QUESTIONS: Question[] = CATALOGUE.map(([themeId, position, artist, track, deezerId, year, hint]) => ({
  id: `${themeId}-${position}`,
  theme_id: themeId,
  position,
  track,
  artist,
  deezer_id: deezerId,
  year,
  hint,
}));

const previewCache = new Map<string, string>();

export async function getFreshPreviewUrls(deezerIds: string[]): Promise<Record<string, string | null>> {
  const result: Record<string, string | null> = {};
  const missing: string[] = [];
  for (const id of deezerIds) {
    const cached = previewCache.get(id);
    if (cached) result[id] = cached;
    else missing.push(id);
  }
  if (missing.length > 0) {
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/deezer-preview?ids=${missing.join(',')}`;
      const res = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.previews === 'object') {
          for (const [id, url] of Object.entries(data.previews)) {
            if (typeof url === 'string') previewCache.set(id, url);
            result[id] = url as string | null;
          }
        }
      }
    } catch {
      // network error: caller handles missing entries as null
    }
  }
  return result;
}

export async function getFreshPreviewUrl(deezerId: string): Promise<string | null> {
  const cached = previewCache.get(deezerId);
  if (cached) return cached;
  const urls = await getFreshPreviewUrls([deezerId]);
  return urls[deezerId] ?? null;
}
