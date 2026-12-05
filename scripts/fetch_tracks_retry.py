import json, time, urllib.request, urllib.parse, sys, os

# (theme, pos, track, artist, year, hint, search_query)
RETRY = [
    ("theme-1", 8, "Waterloo", "ABBA", 1974, "Gagnante de l'Eurovision", "ABBA Waterloo"),
    ("theme-3", 1, "Levels", "Avicii", 2011, None, "Avicii Levels"),
    ("theme-3", 4, "Diamonds", "Rihanna", 2012, None, "Rihanna Diamonds"),
    ("theme-3", 6, "Stay", "Rihanna", 2012, None, "Rihanna Stay ft. Mikky Ekko"),
    ("theme-3", 9, "Lovers on the Sun", "David Guetta", 2014, "Avec Sam Martin", "David Guetta Lovers on the Sun Sam Martin"),
    ("theme-4", 2, "Papaoutai", "Stromae", 2013, None, "Stromae Papaoutai"),
    ("theme-4", 3, "Formidable", "Stromae", 2013, "Clip filmé en une seule prise", "Stromae Formidable"),
    ("theme-4", 4, "Tous les mêmes", "Stromae", 2013, None, "Stromae Tous les mêmes"),
    ("theme-4", 5, "L'enfer", "Orelsan", 2021, None, "Orelsan L'enfer"),
    ("theme-4", 6, "Basique", "Orelsan", 2017, None, "Orelsan Basique"),
    ("theme-4", 8, "La quête", "Orelsan", 2017, None, "Orelsan La quête"),
    ("theme-4", 11, "Bella", "Gims", 2013, None, "Maitre Gims Bella"),
    ("theme-4", 13, "Corazon", "Gims", 2018, "Avec French Montana et Lil Wayne", "Maitre Gims Corazon"),
    ("theme-4", 15, "Cosmo", "Soprano", 2016, None, "Soprano Cosmo"),
    ("theme-5", 7, "Skyfall", "Adele", 2012, "James Bond", "Adele Skyfall"),
    ("theme-6", 3, "SpongeBob SquarePants Theme Song", "SpongeBob SquarePants", 2005, None, "SpongeBob SquarePants Theme"),
    ("theme-6", 6, "How Far I'll Go", "Aulii Cravalho", 2016, "Vaiana / Moana", "How Far I'll Go Aulii Cravalho"),
    ("theme-6", 12, "Un Monde Sans Danger", "Noam", 2003, "Code Lyoko", "Noam Un Monde Sans Danger"),
    ("theme-7", 1, "Beggin", "Maneskin", 2017, None, "Maneskin Beggin"),
    ("theme-7", 2, "Beggin", "Madcon", 2007, None, "Madcon Beggin"),
    ("theme-8", 6, "Timber", "Pitbull", 2013, "Avec Kesha", "Pitbull Timber Kesha"),
    ("theme-8", 8, "Far Away", "Gala", 2022, None, "Gala Far Away"),
]

OUT = "/home/project/scripts/track_results_retry.json"

def fetch_json(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as r:
                return json.load(r)
        except Exception as e:
            print(f"retry {i+1}: {e}", file=sys.stderr)
            time.sleep(3)
    return None

results = []
missing = []
for theme, pos, track, artist, year, hint, query in RETRY:
    url = f"https://api.deezer.com/search?q={urllib.parse.quote(query)}&limit=8"
    d = fetch_json(url)
    found = None
    if d and d.get("data"):
        for r in d["data"]:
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
    time.sleep(0.5)

with open(OUT, "w") as f:
    json.dump({"results": results, "missing": missing}, f, ensure_ascii=False, indent=1)
print(f"\nFOUND {len(results)} / {len(RETRY)}")
