import json, time, urllib.request, urllib.parse, unicodedata, re, sys, os

# 8 manches x 15 morceaux, aucun artiste en double au sein d'une manche.
TRACKS = [
    # THEME 1 - Les classiques intergénérationnels (70s-80s)
    ("theme-1", 1, "Bohemian Rhapsody", "Queen", 1975, None),
    ("theme-1", 2, "Dancing Queen", "ABBA", 1976, None),
    ("theme-1", 3, "Billie Jean", "Michael Jackson", 1982, None),
    ("theme-1", 4, "Let It Be", "The Beatles", 1970, None),
    ("theme-1", 5, "Start Me Up", "The Rolling Stones", 1981, None),
    ("theme-1", 6, "I'm Still Standing", "Elton John", 1983, None),
    ("theme-1", 7, "Sir Duke", "Stevie Wonder", 1976, None),
    ("theme-1", 8, "Like a Prayer", "Madonna", 1989, None),
    ("theme-1", 9, "Purple Rain", "Prince", 1984, None),
    ("theme-1", 10, "Let's Dance", "David Bowie", 1983, None),
    ("theme-1", 11, "Go Your Own Way", "Fleetwood Mac", 1976, None),
    ("theme-1", 12, "The Best", "Tina Turner", 1989, None),
    ("theme-1", 13, "I Wanna Dance with Somebody", "Whitney Houston", 1987, None),
    ("theme-1", 14, "Girls Just Want to Have Fun", "Cyndi Lauper", 1983, None),
    ("theme-1", 15, "Take On Me", "a-ha", 1985, None),
    # THEME 2 - Grandir dans les années 2000
    ("theme-2", 1, "Toxic", "Britney Spears", 2003, None),
    ("theme-2", 2, "Whenever Wherever", "Shakira", 2001, None),
    ("theme-2", 3, "I Gotta Feeling", "Black Eyed Peas", 2009, None),
    ("theme-2", 4, "Complicated", "Avril Lavigne", 2002, None),
    ("theme-2", 5, "Get the Party Started", "Pink", 2001, None),
    ("theme-2", 6, "Lose Yourself", "Eminem", 2002, "8 Mile"),
    ("theme-2", 7, "Yeah!", "Usher", 2004, None),
    ("theme-2", 8, "Rock Your Body", "Justin Timberlake", 2002, None),
    ("theme-2", 9, "Numb", "Linkin Park", 2003, None),
    ("theme-2", 10, "Bring Me to Life", "Evanescence", 2003, None),
    ("theme-2", 11, "American Idiot", "Green Day", 2004, None),
    ("theme-2", 12, "Mr. Brightside", "The Killers", 2004, None),
    ("theme-2", 13, "Hey Ya", "OutKast", 2003, None),
    ("theme-2", 14, "Crazy in Love", "Beyoncé", 2003, "Avec Jay-Z"),
    ("theme-2", 15, "Feel", "Robbie Williams", 2002, None),
    # THEME 3 - Les incontournables des années 2010
    ("theme-3", 1, "Wake Me Up", "Avicii", 2013, None),
    ("theme-3", 2, "Diamonds", "Rihanna", 2012, None),
    ("theme-3", 3, "Titanium", "David Guetta", 2011, "Avec Sia au chant"),
    ("theme-3", 4, "Cheap Thrills", "Sia", 2016, None),
    ("theme-3", 5, "Uptown Funk", "Bruno Mars", 2014, None),
    ("theme-3", 6, "Happy", "Pharrell Williams", 2013, None),
    ("theme-3", 7, "Hello", "Adele", 2015, None),
    ("theme-3", 8, "Counting Stars", "OneRepublic", 2013, None),
    ("theme-3", 9, "Believer", "Imagine Dragons", 2017, None),
    ("theme-3", 10, "A Sky Full of Stars", "Coldplay", 2014, None),
    ("theme-3", 11, "Shape of You", "Ed Sheeran", 2017, None),
    ("theme-3", 12, "Blinding Lights", "The Weeknd", 2019, None),
    ("theme-3", 13, "New Rules", "Dua Lipa", 2017, None),
    ("theme-3", 14, "Bad Guy", "Billie Eilish", 2019, None),
    ("theme-3", 15, "Lean On", "Major Lazer", 2015, None),
    # THEME 4 - Les tubes francophones
    ("theme-4", 1, "Alors on danse", "Stromae", 2009, None),
    ("theme-4", 2, "Basique", "Orelsan", 2017, None),
    ("theme-4", 3, "J'ai demandé à la lune", "Indochine", 2002, None),
    ("theme-4", 4, "Bella", "Gims", 2013, None),
    ("theme-4", 5, "Cosmo", "Soprano", 2016, None),
    ("theme-4", 6, "En apesanteur", "Calogero", 2000, None),
    ("theme-4", 7, "Je veux", "Zaz", 2010, None),
    ("theme-4", 8, "Tout oublier", "Angèle", 2018, "Avec Roméo Elvis"),
    ("theme-4", 9, "Christine", "Christine and the Queens", 2014, None),
    ("theme-4", 10, "Jour 1", "Louane", 2015, None),
    ("theme-4", 11, "Je m'en vais", "Vianney", 2017, None),
    ("theme-4", 12, "Rome", "Grand Corps Malade", 2016, "Avec Slimane"),
    ("theme-4", 13, "Désenchantée", "Mylène Farmer", 1991, None),
    ("theme-4", 14, "Les Champs-Élysées", "Joe Dassin", 1969, None),
    ("theme-4", 15, "Le vent nous portera", "Noir Désir", 2001, None),
    # THEME 5 - Films et séries cultes
    ("theme-5", 1, "Hedwig's Theme", "John Williams", 2001, "Harry Potter"),
    ("theme-5", 2, "Cornfield Chase", "Hans Zimmer", 2014, "Interstellar"),
    ("theme-5", 3, "Skyfall", "Adele", 2012, "James Bond"),
    ("theme-5", 4, "My Heart Will Go On", "Céline Dion", 1997, "Titanic"),
    ("theme-5", 5, "Game of Thrones Main Title", "Ramin Djawadi", 2011, None),
    ("theme-5", 6, "Stranger Things", "Kyle Dixon & Michael Stein", 2016, None),
    ("theme-5", 7, "He's a Pirate", "Klaus Badelt", 2003, "Pirates des Caraïbes"),
    ("theme-5", 8, "I'll Be There for You", "The Rembrandts", 1995, "Générique de Friends"),
    ("theme-5", 9, "Ghostbusters", "Ray Parker Jr.", 1984, None),
    ("theme-5", 10, "Eye of the Tiger", "Survivor", 1982, "Rocky"),
    ("theme-5", 11, "Stayin' Alive", "Bee Gees", 1977, "La Fièvre du samedi soir"),
    ("theme-5", 12, "City of Stars", "Ryan Gosling", 2016, "La La Land"),
    ("theme-5", 13, "Men in Black", "Will Smith", 1997, None),
    ("theme-5", 14, "The Good, the Bad and the Ugly", "Ennio Morricone", 1966, "Le Bon, la Brute et le Truand"),
    ("theme-5", 15, "Don't You (Forget About Me)", "Simple Minds", 1985, "The Breakfast Club"),
    # THEME 6 - Retour en enfance
    ("theme-6", 1, "Pokémon Theme", "Pokémon", 1999, None),
    ("theme-6", 2, "SpongeBob SquarePants Theme Song", "SpongeBob SquarePants", 2005, None),
    ("theme-6", 3, "Totally Spies! Theme Song", "Totally Spies!", 2024, None),
    ("theme-6", 4, "Let It Go", "Idina Menzel", 2013, "La Reine des Neiges"),
    ("theme-6", 5, "You've Got a Friend in Me", "Randy Newman", 1995, "Toy Story"),
    ("theme-6", 6, "Remember Me", "Miguel", 2017, "Coco"),
    ("theme-6", 7, "I Like to Move It", "Reel 2 Real", 1994, "Madagascar"),
    ("theme-6", 8, "All Star", "Smash Mouth", 1999, "Shrek"),
    ("theme-6", 9, "Un monde sans danger", "Noam", 2003, "Code Lyoko"),
    ("theme-6", 10, "Best of Both Worlds", "Hannah Montana", 2006, None),
    ("theme-6", 11, "A Whole New World", "Peabo Bryson", 1992, "Aladdin"),
    ("theme-6", 12, "Life Is a Highway", "Rascal Flatts", 2006, "Cars"),
    ("theme-6", 13, "Hakuna Matata", "Nathan Lane", 1994, "Le Roi Lion"),
    ("theme-6", 14, "Super Mario Bros Theme", "Koji Kondo", 1985, None),
    ("theme-6", 15, "Winx Club Theme", "Winx Club", 2004, None),
    # THEME 7 - Reprises et versions originales
    ("theme-7", 1, "Beggin'", "Måneskin", 2017, None),
    ("theme-7", 2, "Beggin'", "Madcon", 2007, None),
    ("theme-7", 3, "The Sound of Silence", "Disturbed", 2015, None),
    ("theme-7", 4, "The Sound of Silence", "Simon & Garfunkel", 1964, None),
    ("theme-7", 5, "Hurt", "Johnny Cash", 2002, None),
    ("theme-7", 6, "Hurt", "Nine Inch Nails", 1994, None),
    ("theme-7", 7, "I Will Always Love You", "Whitney Houston", 1992, None),
    ("theme-7", 8, "I Will Always Love You", "Dolly Parton", 1974, None),
    ("theme-7", 9, "Hallelujah", "Jeff Buckley", 1994, None),
    ("theme-7", 10, "Hallelujah", "Leonard Cohen", 1984, None),
    ("theme-7", 11, "Respect", "Aretha Franklin", 1967, "À l'origine chantée par Otis Redding"),
    ("theme-7", 12, "Torn", "Natalie Imbruglia", 1997, None),
    ("theme-7", 13, "Zombie", "Bad Wolves", 2018, "Reprise des Cranberries"),
    ("theme-7", 14, "Le temps est bon", "Bon Entendeur", 2019, "Reprise d'Isabelle Pierre"),
    ("theme-7", 15, "Valerie", "Mark Ronson", 2007, "Avec Amy Winehouse"),
    # THEME 8 - Les tubes de soirée
    ("theme-8", 1, "Everytime We Touch", "Cascada", 2005, None),
    ("theme-8", 2, "Party Rock Anthem", "LMFAO", 2011, None),
    ("theme-8", 3, "Give Me Everything", "Pitbull", 2011, "Avec Ne-Yo"),
    ("theme-8", 4, "Freed from Desire", "Gala", 1996, None),
    ("theme-8", 5, "Stereo Love", "Edward Maya", 2009, None),
    ("theme-8", 6, "Mr. Saxobeat", "Alexandra Stan", 2011, None),
    ("theme-8", 7, "Blue (Da Ba Dee)", "Eiffel 65", 1999, None),
    ("theme-8", 8, "Cotton Eye Joe", "Rednex", 1994, None),
    ("theme-8", 9, "Dragostea Din Tei", "O-Zone", 2004, "Le numéro 4"),
    ("theme-8", 10, "Macarena", "Los Del Rio", 1995, None),
    ("theme-8", 11, "Jerusalema", "Master KG", 2019, "Avec Nomcebo"),
    ("theme-8", 12, "Rhythm Is a Dancer", "Snap!", 1992, None),
    ("theme-8", 13, "Pump Up the Jam", "Technotronic", 1989, None),
    ("theme-8", 14, "The Rhythm of the Night", "Corona", 1995, None),
    ("theme-8", 15, "Sandstorm", "Darude", 1999, None),
]

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "track_results.json")

def norm(s):
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-z0-9 ]+", "", s.lower())
    return re.sub(r"\s+", " ", s).strip()

def fetch_json(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as r:
                return json.load(r)
        except Exception as e:
            print(f"retry {i+1} for {url[:80]}: {e}", file=sys.stderr)
            time.sleep(3)
    return None

results = []
missing = []
for theme, pos, track, artist, year, hint in TRACKS:
    q = f"artist:\"{artist}\" track:\"{track}\""
    url = f"https://api.deezer.com/search?q={urllib.parse.quote(q)}&limit=5"
    d = fetch_json(url)
    found = None
    if d and d.get("data"):
        for r in d["data"]:
            if r.get("preview"):
                found = r
                break
    if not found:
        url2 = f"https://api.deezer.com/search?q={urllib.parse.quote(f'{artist} {track}')}&limit=5"
        d2 = fetch_json(url2)
        if d2 and d2.get("data"):
            for r in d2["data"]:
                if r.get("preview"):
                    found = r
                    break
    if found:
        artist_obj = found.get("artist") or {}
        results.append({
            "theme": theme, "position": pos, "track": track, "artist": artist,
            "deezer_id": str(found["id"]), "preview_url": found["preview"],
            "found_track": found.get("title"), "found_artist": artist_obj.get("name"),
            "year": year, "hint": hint,
        })
        print(f"OK  {theme} {pos:2d} {track} -> {found.get('title')} / {artist_obj.get('name')}")
    else:
        missing.append(dict(theme=theme, pos=pos, track=track, artist=artist, year=year, hint=hint))
        print(f"MISS {theme} {pos:2d} {track} / {artist}")
    time.sleep(0.6)

with open(OUT, "w") as f:
    json.dump({"results": results, "missing": missing}, f, ensure_ascii=False, indent=1)

print(f"\nFOUND {len(results)} / {len(TRACKS)}")
