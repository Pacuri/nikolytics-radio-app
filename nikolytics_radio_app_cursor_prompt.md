# NIKOLYTICS RADIO PRODUCTION SUITE
## Complete Cursor Prompt for One-Shot App Generation
## Version 1.0

---

# PROJECT OVERVIEW

Build a desktop production app for "Nikolytics Radio" — a late-night jazz radio show for founders and developers. The app automates episode creation from script to final audio mixdown.

**What it does:**
1. Generates 30-drop episode scripts using Claude API
2. Converts scripts to voice audio using ElevenLabs API
3. Quality-checks voice with Gemini API
4. Arranges voice + music into a 3+ hour episode
5. Generates Reaper project files (.RPP) for final mixdown
6. Creates YouTube metadata (title, description, tags)

**Target user:** Solo creator running daily uploads. Needs one-click automation.

---

# TECHNICAL STACK

```
Framework: Electron (for desktop) or Next.js (for web)
Frontend: React + Tailwind CSS
Backend: Node.js
APIs:
  - Anthropic Claude API (script generation)
  - ElevenLabs API (voice generation)
  - Google Gemini API (voice QC)
Database: SQLite (local) or JSON files
Audio: Generate Reaper .RPP project files
```

**User's choice:** Ask user if they want Electron (desktop) or Next.js (web). Default to Electron for local file access.

---

# FILE STRUCTURE

```
nikolytics-radio-app/
├── package.json
├── electron/
│   ├── main.js
│   ├── preload.js
│   └── ipc-handlers.js
├── src/
│   ├── App.jsx
│   ├── index.jsx
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── StackGenerator.jsx
│   │   ├── VoiceGenerator.jsx
│   │   ├── ProjectBuilder.jsx
│   │   ├── MetadataGenerator.jsx
│   │   ├── Settings.jsx
│   │   ├── ProgressBar.jsx
│   │   └── DropPreview.jsx
│   ├── services/
│   │   ├── claude.js          # Claude API for stack generation
│   │   ├── elevenlabs.js      # ElevenLabs API for voice
│   │   ├── gemini.js          # Gemini API for QC (optional)
│   │   ├── reaper.js          # RPP file generation
│   │   └── youtube.js         # YouTube metadata
│   ├── utils/
│   │   ├── fileSystem.js
│   │   ├── parseStack.js
│   │   ├── timestamp.js
│   │   └── audio.js           # Audio duration reading (uses music-metadata)
│   ├── data/
│   │   ├── artists.json       # 49 fictional artists
│   │   ├── characters.json    # Recurring characters
│   │   ├── callbacks.json     # Running jokes
│   │   ├── dropTypes.json     # Drop templates
│   │   ├── sunoPrompts.json   # Music generation prompts
│   │   └── episodeLog.json    # Complete history of all episodes
│   └── styles/
│       └── globals.css
├── library/                    # Music library (user provides)
│   └── songs/
│       ├── billyvance/
│       │   ├── 01.mp3
│       │   └── ... (20 songs per artist)
│       └── ... (49 artist folders)
├── jingles/                    # Intro/outro jingles
│   ├── intro.mp3              # Station intro jingle
│   └── outro.mp3              # Station outro jingle
├── episodes/                   # Generated episodes
│   └── vol8/
│       ├── bits/               # Voice files
│       ├── project.rpp         # Reaper project
│       └── metadata.json       # YouTube metadata
└── config/
    └── settings.json           # API keys, paths
```

---

# REQUIRED DEPENDENCIES

```json
{
  "dependencies": {
    "@anthropic-ai/sdk": "^0.24.0",
    "axios": "^1.6.0",
    "music-metadata": "^7.14.0",
    "electron-store": "^8.1.0",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "@electron-forge/cli": "^7.0.0"
  }
}
```

**Critical: `music-metadata`** is used for reading MP3/WAV durations. This is essential for timeline calculation.

---

# CORE FEATURES

## 1. Stack Generator

**Purpose:** Generate 30-drop episode script using Claude API.

**Inputs:**
- Volume number (e.g., 8)
- Theme (default, special, holiday)
- Any special instructions

**Process:**
1. Load system prompt with all Nikolytics context
2. Load current character states, callbacks, recent events
3. Call Claude API with full context
4. Parse response into 30 structured drops
5. Display preview, allow edits
6. Save to episode folder

**Output format (per drop):**
```json
{
  "number": 1,
  "type": "INTRO",
  "artist": "billyvance",
  "text": "You're listening to Nikolytics Radio...",
  "filename": "01_INTRO_billyvance"
}
```

---

## 2. Voice Generator

**Purpose:** Convert drop scripts to audio using ElevenLabs.

**Process for each drop:**
1. Send text to ElevenLabs API
2. Receive audio, save as MP3
3. Send audio to Gemini for QC evaluation
4. If PASS → save, move to next
5. If FAIL → regenerate (max 3 attempts)
6. After 3 fails → save as `XX_TYPE_REVIEW.mp3` for manual check

**ElevenLabs settings:**
```json
{
  "voice_id": "[USER_CONFIGURED]",
  "model_id": "eleven_multilingual_v2",
  "voice_settings": {
    "stability": 0.5,
    "similarity_boost": 0.75,
    "style": 0.4,
    "use_speaker_boost": true
  }
}
```

**Gemini QC prompt:**
```
Evaluate this voice recording for a tired late-night jazz DJ named Sonny Nix.

Check for:
1. DELIVERY: Does it sound tired but present, not monotone or enthusiastic?
2. TAGS: Are emotional tags ([mischievously], [whispers], [sighs], [pause]) executed correctly?
3. PACING: Do pauses land naturally? Is there breathing room?
4. CHARACTER: Does it sound like a weathered former founder, not a podcast host?
5. TECHNICAL: Any glitches, artifacts, or unnatural speech?

Respond with:
- PASS if all criteria met
- FAIL with specific issue if not

Be strict. This is for a premium audio product.
```

---

## 3. Project Builder (Reaper RPP Generator)

**Purpose:** Generate a complete Reaper project file with all audio arranged.

**Timeline structure:**
```
[Intro Jingle] → [Bit 1] → [Song 1a, Song 1b] → [Bit 2] → [Song 2a, Song 2b] → ... → [Outro Jingle]
```

**Timing rules:**
- ALL drops get 2 songs after them
- For drops WITH artist callout: Song 1 starts 2.5s BEFORE bit ends (overlaps with callout)
- For drops WITHOUT artist callout (STATIONID, BUMPER): Songs start AFTER bit ends (no overlap)
- Song 1 fades in over 2.5s (with callout) or 0.5s (no callout)
- Song 2 crossfades from Song 1 (1.5s overlap)
- Each song plays full length
- Songs fade out over 1.0s before next bit

**Drop types and songs:**
- ALL drops get 2 songs after them
- Drops WITH artist callout → Song 1 fades in 2.5s BEFORE bit ends (overlaps with "Artist — for the ones...")
- Drops WITHOUT artist callout (STATIONID, BUMPER) → Songs start cleanly AFTER bit ends (no overlap)

**Song selection:**
- ALL drops get 2 songs
- If drop has artist in filename: `04_PAINPOINT_chetbarker.wav` → use "chetbarker"
- If drop has NO artist (STATIONID, BUMPER): `02_STATIONID.wav` → pick random artist
- Select 2 random songs from `/library/songs/{artist}/`
- Track used songs to prevent repeats within episode

**RPP file generation:**
Generate valid Reaper project XML with:
- Track 1: Voice (all bits)
- Track 2: Music (all songs)
- Track 3: Jingles (intro/outro)
- Proper fade envelopes
- Volume automation
- Time positions calculated from audio durations

---

## 4. Metadata Generator

**Purpose:** Generate YouTube-ready metadata.

**Outputs:**
```json
{
  "title": "3 AM Jazz Radio for People Who Should Be Asleep — Vol. 8",
  "description": "[Full description with timestamps]",
  "tags": "focus music, deep work music, study music...",
  "pinnedComment": "Sandra's at 52 tabs now. How many do you have open? — Sonny"
}
```

**Title formula:**
`3 AM Jazz Radio for People Who Should Be Asleep — Vol. [N]`

**Description template:**
```
You're listening to Nikolytics Radio. I'm Sonny Nix. [Volume count]. [Growth milestone].

[Geographic callbacks]. [Special event from episode].

3+ hours of deep focus music for the ones still working. 1950s-style jazz designed for deep work, coding, writing, and surviving the startup life.

Perfect for:
→ Deep work at hours no one should be working
→ Focus music for coding and programming
→ [Theme-specific items]
→ Anyone with [X] tabs open ([Character callback])

Tracklist - Vol. [N]:
[Auto-generated timestamps]

What is Nikolytics Radio?
A late-night jazz show for founders, developers, and anyone still working at 3 AM. Hosted by Sonny Nix — a tired former founder who now plays records for strangers. New episodes daily.

#focusmusic #deepwork #workmusic #jazzradio #relaxingjazz #concentrationmusic #productivitymusic #musicforcoding #deepfocus #startupmusic #jazzinstrumental #chilljazz #3ammusic #backgroundmusic #studyjazz #nikolyticsradio #sonnynix
```

**Timestamp generation:**
After mixdown, parse Reaper project to extract:
```
0:00:00 Broadcast begins
0:00:42 Billy Vance
0:07:50 Chet Barker
...
```

---

# UI DESIGN

## Main Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  NIKOLYTICS RADIO PRODUCTION SUITE              [Settings] [?]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Episode: Vol. [8]     Theme: [Default ▼]     Date: [Jan 5]    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 1. GENERATE STACK                              [RUN ▶]  │   │
│  │    ○ Not started                                        │   │
│  │    Dependencies: None                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 2. GENERATE VOICES                             [RUN ▶]  │   │
│  │    ○ Waiting for stack                                  │   │
│  │    Dependencies: Stack                                  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 3. BUILD REAPER PROJECT                        [RUN ▶]  │   │
│  │    ○ Waiting for voices                                 │   │
│  │    Dependencies: Voices + Music Library                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 4. GENERATE METADATA                           [RUN ▶]  │   │
│  │    ○ Waiting for project                                │   │
│  │    Dependencies: Reaper project                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ────────────────────────────────────────────────────────────  │
│  [RUN ALL ▶▶]                                    [Open Folder]  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Progress States

```
○ Not started (gray)
◐ In progress (blue, animated)
✓ Complete (green)
⚠ Needs review (yellow)
✗ Failed (red)
```

## Settings Panel

```
┌─────────────────────────────────────────────────────────────────┐
│  SETTINGS                                              [Save]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  API Keys                                                       │
│  ├─ Anthropic API Key: [••••••••••••••••] [Test]               │
│  ├─ ElevenLabs API Key: [••••••••••••••••] [Test]              │
│  └─ Google Gemini API Key: [••••••••••••••••] [Test]           │
│                                                                 │
│  Voice Settings                                                 │
│  ├─ ElevenLabs Voice ID: [________________]                    │
│  ├─ Stability: [0.5]                                           │
│  ├─ Similarity: [0.75]                                         │
│  └─ Style: [0.4]                                               │
│                                                                 │
│  Paths                                                          │
│  ├─ Music Library: [/path/to/library] [Browse]                 │
│  ├─ Episodes Output: [/path/to/episodes] [Browse]              │
│  └─ Jingles Folder: [/path/to/jingles] [Browse]                │
│                                                                 │
│  Options                                                        │
│  ├─ [x] Enable Gemini QC                                       │
│  ├─ [x] Auto-advance steps                                     │
│  └─ [ ] Skip completed steps on re-run                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

# DOMAIN DATA

## Artists (Complete 49-Artist Roster)

```json
{
  "artists": [
    // ═══════════════════════════════════════════════════════════════
    // PIANISTS (12)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "billyvance",
      "name": "Billy Vance",
      "realName": "Bill Evans",
      "instrument": "piano",
      "mood": ["melancholy", "introspective"],
      "bestFor": ["self-doubt", "late night", "pain points", "intro"]
    },
    {
      "id": "dukepemberton",
      "name": "Duke Pemberton",
      "realName": "Oscar Peterson",
      "instrument": "piano",
      "mood": ["hopeful", "confident", "swinging"],
      "bestFor": ["wins", "closing", "triumph", "celebrations"]
    },
    {
      "id": "theloniousmink",
      "name": "Thelonious Mink",
      "realName": "Thelonious Monk",
      "instrument": "piano",
      "mood": ["quirky", "contemplative", "angular"],
      "bestFor": ["mock ads", "absurdist", "strange truths"]
    },
    {
      "id": "horacesterling",
      "name": "Horace Sterling",
      "realName": "Horace Silver",
      "instrument": "piano",
      "mood": ["warm", "soulful", "gospel"],
      "bestFor": ["character updates", "soul", "heart", "dedications"]
    },
    {
      "id": "ahmadjames",
      "name": "Ahmad James",
      "realName": "Ahmad Jamal",
      "instrument": "piano",
      "mood": ["cool", "spacious", "elegant"],
      "bestFor": ["existential", "elegance", "space", "Mike updates"]
    },
    {
      "id": "budpowelljr",
      "name": "Bud Powell Jr.",
      "realName": "Bud Powell",
      "instrument": "piano",
      "mood": ["bebop", "tender", "thoughtful"],
      "bestFor": ["introspection", "virtuosity held back"]
    },
    {
      "id": "earlgarnett",
      "name": "Earl Garnett",
      "realName": "Erroll Garner",
      "instrument": "piano",
      "mood": ["warm", "swinging", "joyful"],
      "bestFor": ["Sarah updates", "warmth", "comfort"]
    },
    {
      "id": "wyntongray",
      "name": "Wynton Gray",
      "realName": "Wynton Kelly",
      "instrument": "piano",
      "mood": ["swinging", "bluesy", "joyful"],
      "bestFor": ["positive testimonials", "energy", "groove"]
    },
    {
      "id": "countwellington",
      "name": "Count Wellington",
      "realName": "Count Basie",
      "instrument": "piano",
      "mood": ["swinging", "understated", "powerful"],
      "bestFor": ["confidence", "leadership", "restraint"]
    },
    {
      "id": "redgarrison",
      "name": "Red Garrison",
      "realName": "Red Garland",
      "instrument": "piano",
      "mood": ["warm", "bluesy", "relaxed"],
      "bestFor": ["comfort", "late night ease", "mock ads"]
    },
    {
      "id": "chickmoreno",
      "name": "Chick Moreno",
      "realName": "Chick Corea",
      "instrument": "piano",
      "mood": ["sophisticated", "modern", "intelligent"],
      "bestFor": ["complexity", "technical observations"]
    },
    {
      "id": "herbiehartman",
      "name": "Herbie Hartman",
      "realName": "Herbie Hancock",
      "instrument": "piano",
      "mood": ["reflective", "intelligent", "sophisticated"],
      "bestFor": ["clever observations", "mock ads", "wisdom"]
    },

    // ═══════════════════════════════════════════════════════════════
    // TRUMPET PLAYERS (10)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "chetbarker",
      "name": "Chet Barker",
      "realName": "Chet Baker",
      "instrument": "trumpet",
      "mood": ["melancholy", "romantic", "vulnerable"],
      "bestFor": ["rejection", "left on read", "waiting", "heartbreak"]
    },
    {
      "id": "milesdavenport",
      "name": "Miles Davenport",
      "realName": "Miles Davis",
      "instrument": "trumpet",
      "mood": ["cool", "spacious", "mysterious"],
      "bestFor": ["3 AM solitude", "backstory hints", "brooding"]
    },
    {
      "id": "dizzygilmore",
      "name": "Dizzy Gilmore",
      "realName": "Dizzy Gillespie",
      "instrument": "trumpet",
      "mood": ["playful", "virtuosic", "swinging"],
      "bestFor": ["celebrations", "small victories", "energy"]
    },
    {
      "id": "littlefreddiehill",
      "name": "Little Freddie Hill",
      "realName": "Freddie Hubbard",
      "instrument": "trumpet",
      "mood": ["hard bop", "fire", "bright"],
      "bestFor": ["energy", "determination", "pushing through"]
    },
    {
      "id": "kennydurham",
      "name": "Kenny Durham",
      "realName": "Kenny Dorham",
      "instrument": "trumpet",
      "mood": ["overlooked", "lyrical", "underrated"],
      "bestFor": ["unsung heroes", "quiet dedication"]
    },
    {
      "id": "brownieclifford",
      "name": "Brownie Clifford",
      "realName": "Clifford Brown",
      "instrument": "trumpet",
      "mood": ["hopeful", "bright", "joyful"],
      "bestFor": ["wisdom", "closing thought", "optimism", "hope"]
    },
    {
      "id": "bluemitchelljr",
      "name": "Blue Mitchell Jr.",
      "realName": "Blue Mitchell",
      "instrument": "trumpet",
      "mood": ["honest", "soulful", "warm"],
      "bestFor": ["testimonials", "sincerity", "heart"]
    },
    {
      "id": "kingnat",
      "name": "King Nat",
      "realName": "Nat Adderley",
      "instrument": "trumpet",
      "mood": ["funky", "soulful", "warm"],
      "bestFor": ["Todd updates", "character check-ins", "soul"]
    },
    {
      "id": "artiefarrow",
      "name": "Artie Farrow",
      "realName": "Art Farmer",
      "instrument": "flugelhorn",
      "mood": ["gentle", "lyrical", "warm"],
      "bestFor": ["patience", "gentle wisdom", "soft landings"]
    },
    {
      "id": "leemorton",
      "name": "Lee Morton",
      "realName": "Lee Morgan",
      "instrument": "trumpet",
      "mood": ["hard bop", "church", "soulful"],
      "bestFor": ["Dave updates", "journeys", "growth"]
    },

    // ═══════════════════════════════════════════════════════════════
    // SAXOPHONE PLAYERS (10)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "dextergoodman",
      "name": "Dexter Goodman",
      "realName": "Dexter Gordon",
      "instrument": "tenor_sax",
      "mood": ["cool", "spacious", "laid-back"],
      "bestFor": ["existential", "backstory", "late night", "unhurried"]
    },
    {
      "id": "benwebsterjr",
      "name": "Ben Webster Jr.",
      "realName": "Ben Webster",
      "instrument": "tenor_sax",
      "mood": ["melancholy", "tender", "ballads"],
      "bestFor": ["pain points", "waiting", "patience", "tenderness"]
    },
    {
      "id": "cannonaddison",
      "name": "Cannon Addison",
      "realName": "Cannonball Adderley",
      "instrument": "alto_sax",
      "mood": ["warm", "soulful", "joyful"],
      "bestFor": ["dedications", "companionship", "survival", "lost ones"]
    },
    {
      "id": "sonnyrawlins",
      "name": "Sonny Rawlins",
      "realName": "Sonny Rollins",
      "instrument": "tenor_sax",
      "mood": ["confident", "powerful", "swinging"],
      "bestFor": ["doing the work", "confidence", "power"]
    },
    {
      "id": "stangates",
      "name": "Stan Gates",
      "realName": "Stan Getz",
      "instrument": "tenor_sax",
      "mood": ["romantic", "beautiful", "bossa"],
      "bestFor": ["closing", "romance", "hope", "beauty"]
    },
    {
      "id": "pepperadamsjr",
      "name": "Pepper Adams Jr.",
      "realName": "Pepper Adams",
      "instrument": "baritone_sax",
      "mood": ["hard bop", "muscular", "deep"],
      "bestFor": ["weight", "substance", "gravity"]
    },
    {
      "id": "hankmoberly",
      "name": "Hank Moberly",
      "realName": "Hank Mobley",
      "instrument": "tenor_sax",
      "mood": ["reliable", "middle-weight", "dependable"],
      "bestFor": ["consistency", "reliability", "showing up"]
    },
    {
      "id": "pauldesmondjr",
      "name": "Paul Desmond Jr.",
      "realName": "Paul Desmond",
      "instrument": "alto_sax",
      "mood": ["light", "airy", "effortless"],
      "bestFor": ["floating", "ease", "existential lightness"]
    },
    {
      "id": "joehendersonjr",
      "name": "Joe Henderson Jr.",
      "realName": "Joe Henderson",
      "instrument": "tenor_sax",
      "mood": ["quirky", "complex", "puzzling"],
      "bestFor": ["mock ads", "puzzles", "patience", "complexity"]
    },
    {
      "id": "birdblake",
      "name": "Bird Blake",
      "realName": "Charlie Parker",
      "instrument": "alto_sax",
      "mood": ["bebop", "legendary", "intense"],
      "bestFor": ["genius", "legend", "the greats"]
    },

    // ═══════════════════════════════════════════════════════════════
    // GUITAR PLAYERS (10)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "wesmorgan",
      "name": "Wes Morgan",
      "realName": "Wes Montgomery",
      "instrument": "guitar",
      "mood": ["warm", "comforting", "octaves"],
      "bestFor": ["dedications", "warmth", "support", "comfort"]
    },
    {
      "id": "djangorivers",
      "name": "Django Rivers",
      "realName": "Django Reinhardt",
      "instrument": "guitar",
      "mood": ["romantic", "fire", "passionate"],
      "bestFor": ["international callbacks", "passion", "Kazan"]
    },
    {
      "id": "grantgreene",
      "name": "Grant Greene",
      "realName": "Grant Green",
      "instrument": "guitar",
      "mood": ["warm", "earthy", "grounded"],
      "bestFor": ["dedications", "grounded", "cutting through noise"]
    },
    {
      "id": "barneycastle",
      "name": "Barney Castle",
      "realName": "Barney Kessel",
      "instrument": "guitar",
      "mood": ["swinging", "bouncy", "joyful"],
      "bestFor": ["energy", "swing", "movement"]
    },
    {
      "id": "charliebyrdjr",
      "name": "Charlie Byrd Jr.",
      "realName": "Charlie Byrd",
      "instrument": "guitar",
      "mood": ["bossa", "nylon", "gentle"],
      "bestFor": ["softness", "Latin feel", "ease"]
    },
    {
      "id": "herbellisjr",
      "name": "Herb Ellis Jr.",
      "realName": "Herb Ellis",
      "instrument": "guitar",
      "mood": ["team player", "grooving", "supportive"],
      "bestFor": ["teamwork", "support", "groove"]
    },
    {
      "id": "kennyburwell",
      "name": "Kenny Burwell",
      "realName": "Kenny Burrell",
      "instrument": "guitar",
      "mood": ["bluesy", "smooth", "warm"],
      "bestFor": ["blues", "warmth", "groove"]
    },
    {
      "id": "jimmyrainey",
      "name": "Jimmy Rainey",
      "realName": "Jimmy Raney",
      "instrument": "guitar",
      "mood": ["cool", "thoughtful", "subtle"],
      "bestFor": ["subtlety", "thought", "cool observations"]
    },
    {
      "id": "joepasquale",
      "name": "Joe Pasquale",
      "realName": "Joe Pass",
      "instrument": "guitar",
      "mood": ["virtuosic", "solo", "complete"],
      "bestFor": ["mastery", "completeness", "solo work"]
    },
    {
      "id": "patmartini",
      "name": "Pat Martini",
      "realName": "Pat Martino",
      "instrument": "guitar",
      "mood": ["modern", "clean", "precise"],
      "bestFor": ["precision", "clarity", "modern"]
    },

    // ═══════════════════════════════════════════════════════════════
    // BASS PLAYERS (5)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "paulchambersjr",
      "name": "Paul Chambers Jr.",
      "realName": "Paul Chambers",
      "instrument": "bass",
      "mood": ["steady", "grounded", "rock solid"],
      "bestFor": ["recurring segments", "reports", "foundation", "inbox"]
    },
    {
      "id": "ronniecarson",
      "name": "Ronnie Carson",
      "realName": "Ron Carter",
      "instrument": "bass",
      "mood": ["steady", "elegant", "precise"],
      "bestFor": ["pipeline reports", "steadiness", "knowing how long things take"]
    },
    {
      "id": "raybrownstone",
      "name": "Ray Brownstone",
      "realName": "Ray Brown",
      "instrument": "bass",
      "mood": ["big", "swinging", "dependable"],
      "bestFor": ["big moments", "swing", "foundation"]
    },
    {
      "id": "charliemagnus",
      "name": "Charlie Magnus",
      "realName": "Charles Mingus",
      "instrument": "bass",
      "mood": ["dramatic", "composer", "big"],
      "bestFor": ["outro", "taking us out", "big moments", "drama"]
    },
    {
      "id": "percyheathcliff",
      "name": "Percy Heathcliff",
      "realName": "Percy Heath",
      "instrument": "bass",
      "mood": ["elegant", "MJQ", "refined"],
      "bestFor": ["elegance", "refinement", "class"]
    },

    // ═══════════════════════════════════════════════════════════════
    // DRUMMERS (5)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "phillyjoejonas",
      "name": "Philly Joe Jonas",
      "realName": "Philly Joe Jones",
      "instrument": "drums",
      "mood": ["steady", "crisp", "swinging"],
      "bestFor": ["character check-ins", "keeping time", "Todd updates"]
    },
    {
      "id": "maxrichmond",
      "name": "Max Richmond",
      "realName": "Max Roach",
      "instrument": "drums",
      "mood": ["melodic", "supportive", "steady"],
      "bestFor": ["support", "steadiness", "reliability"]
    },
    {
      "id": "artblakely",
      "name": "Art Blakely",
      "realName": "Art Blakey",
      "instrument": "drums",
      "mood": ["hard bop", "grooving", "solid"],
      "bestFor": ["groove", "momentum", "Greg updates"]
    },
    {
      "id": "elvinjonas",
      "name": "Elvin Jonas",
      "realName": "Elvin Jones",
      "instrument": "drums",
      "mood": ["atmospheric", "wash", "intense"],
      "bestFor": ["intensity", "atmosphere", "weight"]
    },
    {
      "id": "tonywilliamsjr",
      "name": "Tony Williams Jr.",
      "realName": "Tony Williams",
      "instrument": "drums",
      "mood": ["modern", "dynamic", "explosive"],
      "bestFor": ["dynamism", "modernity", "energy"]
    },

    // ═══════════════════════════════════════════════════════════════
    // VIBES (1)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "miltjensen",
      "name": "Milt Jensen",
      "realName": "Milt Jackson",
      "instrument": "vibes",
      "mood": ["elegant", "peaceful", "shimmering"],
      "bestFor": ["existential breaks", "reflection", "whatever this is becoming"]
    },

    // ═══════════════════════════════════════════════════════════════
    // VOCALIST (1)
    // ═══════════════════════════════════════════════════════════════
    {
      "id": "ninasinclair",
      "name": "Nina Sinclair",
      "realName": "Nina Simone",
      "instrument": "vocals",
      "mood": ["soulful", "powerful", "deep"],
      "bestFor": ["Jessica updates", "adjusting to peace", "depth"]
    }
  ]
}
```

---

## Recurring Characters

```json
{
  "characters": [
    {
      "id": "sandra",
      "name": "Sandra",
      "department": "Design",
      "trait": "Too many browser tabs",
      "currentState": {
        "tabCount": 52,
        "chromeRAM": "8GB",
        "status": "says it's under control"
      },
      "sonnyRelationship": "Concerned — 'We're still checking on Sandra'",
      "lastAppeared": "Vol. 7",
      "futurePossibilities": [
        "Chrome crash",
        "Hits 60 tabs",
        "Teaches others her 'system'"
      ]
    },
    {
      "id": "todd",
      "name": "Todd",
      "department": "Accounting",
      "trait": "Got automated, kept getting promoted",
      "currentState": {
        "title": "VP of Strategic Operations",
        "hasDirectReport": true,
        "understandsJob": false
      },
      "sonnyRelationship": "Concern — 'We should definitely check on Todd'",
      "lastAppeared": "Vol. 7",
      "futurePossibilities": [
        "Team grows",
        "Another promotion",
        "Someone explains his job"
      ]
    },
    {
      "id": "mike",
      "name": "Mike",
      "department": "Engineering",
      "trait": "Suspicious of working automation",
      "currentState": {
        "workflowDaysRunning": 7,
        "trustLevel": "thinking about trusting it"
      },
      "sonnyRelationship": "Cautiously proud — 'Small, paranoid progress'",
      "lastAppeared": "Vol. 7",
      "futurePossibilities": [
        "Finally trusts it",
        "Stops checking",
        "Something breaks, validates paranoia"
      ]
    },
    {
      "id": "margaret",
      "name": "Margaret",
      "department": "Operations",
      "trait": "Overachiever learning to not optimize",
      "currentState": {
        "puzzle": "1500-piece",
        "approach": "starting from middle",
        "status": "inefficient, beautiful growth"
      },
      "sonnyRelationship": "Understanding — 'Inefficient, beautiful growth'",
      "lastAppeared": "Vol. 6"
    },
    {
      "id": "sarah",
      "name": "Sarah",
      "department": "Marketing",
      "trait": "Automated reporting, doesn't trust free time",
      "sonnyRelationship": "Sympathy — 'Sarah, thinking is hard'",
      "lastAppeared": "Vol. 2"
    },
    {
      "id": "dave",
      "name": "Dave",
      "trait": "Documented everything, realized he was wrong",
      "sonnyRelationship": "Sympathy — 'Painful, expensive growth'",
      "lastAppeared": "Vol. 2"
    },
    {
      "id": "greg",
      "name": "Greg",
      "department": "Sales",
      "trait": "Benefits from systems he doesn't understand",
      "sonnyRelationship": "Amusement — 'Welcome to six years ago'",
      "lastAppeared": "Vol. 4"
    }
  ]
}
```

---

## Callbacks (Running Jokes)

```json
{
  "callbacks": [
    {
      "phrase": "Hi mom",
      "origin": "Vol. 1",
      "usage": "Station ID, casual aside"
    },
    {
      "phrase": "Nearly banned in 14 countries. We're not.",
      "origin": "Vol. 2",
      "usage": "Station ID brag"
    },
    {
      "phrase": "Here it's always 3 AM",
      "origin": "Vol. 1",
      "usage": "Intro, station identity"
    },
    {
      "phrase": "Same problems, better jazz",
      "origin": "Vol. 1",
      "usage": "Intro, station ID"
    },
    {
      "phrase": "From everyone here. Which is just me.",
      "origin": "Vol. 1",
      "usage": "Outro"
    },
    {
      "phrase": "We're going to need a bigger booth",
      "origin": "Vol. 7",
      "usage": "Growth callback"
    },
    {
      "phrase": "We hired a translator",
      "origin": "Vol. 7",
      "usage": "International growth joke"
    },
    {
      "phrase": "Sandra's at [X] tabs now",
      "origin": "Vol. 6",
      "usage": "Character callback (increment each episode)"
    }
  ],
  "geographicListeners": [
    "Westerville, Ohio",
    "Kazan, Russia",
    "Sydney, Australia"
  ],
  "currentStats": {
    "volumes": 7,
    "subscribers": 99,
    "continents": 3
  }
}
```

---

## Drop Types

```json
{
  "dropTypes": {
    "INTRO": {
      "description": "Opens the episode, sets theme",
      "wordCount": "60-100",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "You're listening to Nikolytics Radio. I'm Sonny Nix... [pause] [Volume milestone]. [Geographic callback or growth note]... [mischievously] [Observation about returning listeners]... [sighs] Here it's always 3 AM. Same problems, better jazz. Let's get into it. [Artist] — starting us off."
    },
    "STATIONID": {
      "description": "Quick station identification",
      "wordCount": "10-20",
      "getSongs": true,
      "hasArtistCallout": false,
      "template": "Nikolytics Radio... [mischievously] [Observation or joke]... [pause] [whispers] [Punchline]."
    },
    "BUMPER": {
      "description": "Short breather between drops",
      "wordCount": "15-30",
      "getSongs": true,
      "hasArtistCallout": false,
      "template": "[mischievously] [Short observation about listener behavior]... [pause] [whispers] [Tag]."
    },
    "PAINPOINT": {
      "description": "Business/founder pain with weight",
      "wordCount": "50-80",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "[Setup — describe the situation]... [pause] [sighs] [Add the weight]... [The sorrowful observation]... [pause] [whispers] [The gut punch]. [Artist] — [connection]."
    },
    "TESTIMONIAL": {
      "description": "Character check-in or listener letter",
      "wordCount": "40-70",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "[excited] [Ironic intro]... [Paraphrase what they said]... [mischievously] [Sonny's reaction]... [pause] [whispers] [The aside or concern]. [Artist] — for [Name]."
    },
    "RECURRING": {
      "description": "Traffic/weather style reports",
      "wordCount": "50-80",
      "getSongs": true,
      "hasArtistCallout": true,
      "variants": ["INBOX", "PIPELINE", "OUTREACH", "CALENDAR"],
      "template": "[Report type] conditions... [pause] [Stats with weight]... [mischievously] [Dark observation]... [pause] [whispers] [Gut punch]... Forecast shows [prediction]. [Artist] — [connection]."
    },
    "MOCKAD": {
      "description": "Fake product/service ad",
      "wordCount": "60-90",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "[excited] [Ironic product intro]... [mischievously] [Absurd details]... [pause] [whispers] [Dark punchline]... nikolytics.com. [Artist]."
    },
    "DEDICATION": {
      "description": "Dedicate track to listener type",
      "wordCount": "40-60",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "This one goes out to [specific type]... [Their situation]... [pause] [whispers] [The 'too real' part]. [Artist] — for [poetic phrase]."
    },
    "EXISTENTIAL": {
      "description": "Sonny processing something sorrowful",
      "wordCount": "30-50",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "[Sorrowful observation]... [pause] [whispers] [The haunting detail]. [Artist] — [for the weight]."
    },
    "OUTRO": {
      "description": "Closes the episode",
      "wordCount": "80-120",
      "getSongs": true,
      "hasArtistCallout": true,
      "template": "That's all from Nikolytics Radio. I'm Sonny Nix... [pause] Thanks for [understated acknowledgment]... [mischievously] [Tomorrow observation]... [whispers] [Quiet aside]... [pause] [Closing wish]... Goodnight. [Artist] — taking us out."
    }
  }
}
```

---

## V3 Voice Tags

```json
{
  "validTags": {
    "[pause]": "Deliberate dramatic beat before punchline",
    "[mischievously]": "Dark humor, irony, the glint",
    "[whispers]": "Gut punches, asides, punchlines",
    "[sighs]": "Weariness, exhale before observation",
    "[excited]": "Mock ads ONLY (ironic use)",
    "[sarcastic]": "Extra dry delivery",
    "...": "Trailing off, continuation, natural speech"
  },
  "invalidTags": [
    "[warm]",
    "[tired]",
    "[sorrowful]",
    "[nervous]",
    "[sympathetic]",
    "[reading]",
    "[serious]",
    "[softer]"
  ],
  "rules": [
    "No quotation marks (causes voice switching)",
    "Paraphrase everything",
    "Let words carry emotion, not tags",
    "Write tired sentences, sorrowful observations"
  ]
}
```

---

## Episode Structure (30 Drops)

```json
{
  "structure": [
    {"position": 1, "type": "INTRO"},
    {"position": 2, "type": "STATIONID"},
    {"position": 3, "type": "BUMPER"},
    {"position": 4, "type": "PAINPOINT"},
    {"position": 5, "type": "STATIONID"},
    {"position": 6, "type": "BUMPER"},
    {"position": 7, "type": "TESTIMONIAL"},
    {"position": 8, "type": "STATIONID"},
    {"position": 9, "type": "DEDICATION"},
    {"position": 10, "type": "BUMPER"},
    {"position": 11, "type": "PAINPOINT"},
    {"position": 12, "type": "STATIONID"},
    {"position": 13, "type": "RECURRING"},
    {"position": 14, "type": "BUMPER"},
    {"position": 15, "type": "MOCKAD"},
    {"position": 16, "type": "STATIONID"},
    {"position": 17, "type": "TESTIMONIAL"},
    {"position": 18, "type": "BUMPER"},
    {"position": 19, "type": "PAINPOINT"},
    {"position": 20, "type": "STATIONID"},
    {"position": 21, "type": "TESTIMONIAL"},
    {"position": 22, "type": "BUMPER"},
    {"position": 23, "type": "RECURRING"},
    {"position": 24, "type": "STATIONID"},
    {"position": 25, "type": "BUMPER"},
    {"position": 26, "type": "MOCKAD"},
    {"position": 27, "type": "TESTIMONIAL"},
    {"position": 28, "type": "BUMPER"},
    {"position": 29, "type": "EXISTENTIAL"},
    {"position": 30, "type": "OUTRO"}
  ],
  "pacingRules": [
    "Never two pain points back-to-back",
    "Station IDs spread evenly (every ~5 drops)",
    "Bumpers are breathers between heavy drops",
    "Recurring segments at 1/3 and 2/3 through",
    "Dedications come after pain points"
  ]
}
```

---

# SONNY NIX CHARACTER GUIDE

## Who Sonny Is

Sonny Nix is **tired. Not dead — tired.** He's a former founder who burned out and now plays jazz for strangers at 3 AM. He's seen too many spreadsheets, too many abandoned CRMs, too many founders refreshing their inbox hoping for a reply.

## Emotional Range

| State | Example Line |
|-------|--------------|
| Tired | "It's never one thing." |
| Mischievous | "Your spreadsheets called. They're scared." |
| Sorrowful | "They're still in there. Waiting." |
| Warm | "We're here for the founders, the builders..." |
| Concerned | "Todd? ...We should check on Todd." |
| Sympathetic | "Sarah, thinking is hard." |

## What Sonny Does

- Express tired warmth
- Feel genuine sorrow
- Show concern for characters
- Offer brief sympathy
- Say thanks once (at outro only)
- Use "we" as station voice
- Find dark humor
- Respect the grind

## What Sonny Doesn't Do

- Get enthusiastic
- Welcome effusively ("Pull up a chair!")
- Give extended advice
- Dwell on emotion
- Over-thank
- Say "you've got this" (life coach energy)
- Use sincere exclamation points (only ironic in mock ads)

## The Sonny Test

Before approving any drop:
1. Does he have emotional range? (Not monotone)
2. Does he feel something? (Sorrow, concern, mischief)
3. Does he move on quickly? (Doesn't dwell)
4. Is the humor dark/dry? (Wry, not ha-ha)
5. Does he sound tired but present? (Weathered, not dead)

## Reference Lines (From Vol. 1-7)

**Tired:**
- "It's never one thing."
- "That was February. It's December."
- "Fourteen tomorrows ago."

**Mischievous:**
- "Your spreadsheets called. They're scared."
- "Nearly banned in 14 countries. We're not. But it sounds impressive."
- "That's automation. Welcome to six years ago."

**Sorrowful:**
- "They're still waiting."
- "They're still in there. Waiting."
- "Accounting never got back to you."

**Concerned:**
- "Todd? ...We should check on Todd."
- "Mike seems suspicious. We should check on Mike."

---

# CLAUDE SYSTEM PROMPT FOR STACK GENERATION

```
You are the creative writer for Nikolytics Radio, a late-night jazz show for founders and developers.

## THE SHOW
- Host: Sonny Nix, tired former founder, 3 AM DJ
- Format: 30 voice "drops" interspersed with 1950s jazz
- Audience: Founders, developers, people working late
- Tone: Tired but present, dark humor, genuine feeling

## SONNY'S CHARACTER
Sonny is TIRED. Not dead — tired. He has emotional range:
- Tired: "It's never one thing."
- Mischievous: "Your spreadsheets called. They're scared."
- Sorrowful: "They're still in there. Waiting."
- Concerned: "Todd? ...We should check on Todd."

He FEELS things — sorrow, concern, brief sympathy. But he doesn't dwell. He notes it, feels it, plays a record.

## VOICE TAGS (ElevenLabs V3)
USE:
- [pause] — dramatic beat before punchline
- [mischievously] — dark humor, irony
- [whispers] — gut punches, punchlines
- [sighs] — weariness
- [excited] — mock ads ONLY (ironic)
- ... — trailing off

DON'T USE:
- [warm], [tired], [sorrowful], [nervous], [sympathetic], [reading]

NO QUOTATION MARKS — paraphrase everything.

## ARTIST PAIRING
End substantive drops with: [Artist] — [poetic connection]
Match artist mood to drop mood. Use fictional names only.

## CURRENT STATE
[Insert current character states, callbacks, volume number, special events]

## YOUR TASK
Generate a complete 30-drop stack following the structure provided. Output in this exact format:

DROP 1 — INTRO
[Full drop text with all tags]

DROP 2 — STATIONID
[Full drop text with all tags]

...etc for all 30 drops.
```

---

# REAPER RPP GENERATION

## RPP File Structure

```xml
<REAPER_PROJECT 0.1 "6.0" 1234567890
  RIPPLE 0
  GROUPOVERRIDE 0 0 0
  AUTOXFADE 1
  <TRACK
    NAME "Voice"
    PEAKCOL 16576
    BEAT -1
    AUTOMODE 0
    VOLPAN 1 0 -1 -1 1
    MUTESOLO 0 0 0
    IPHASE 0
    ISBUS 0 0
    BUSCOMP 0 0
    SHOWINMIX 1 0.6667 0.5 1 0.5 0 0 0
    FREEMODE 0
    SEL 0
    REC 0 0 0 0 0 0 0
    VU 2
    TRACKHEIGHT 0 0 0
    INQ 0 0 0 0.5 100 0 0 100
    NCHAN 2
    FX 1
    TRACKID {GUID-HERE}
    PERF 0
    MIDIOUT -1
    MAINSEND 1 0
    <ITEM
      POSITION [CALCULATED]
      LENGTH [FROM_AUDIO_FILE]
      LOOP 0
      ALLTAKES 0
      FADEIN 1 0 0 1 0 0
      FADEOUT 1 [FADE_LENGTH] 0 1 0 0
      MUTE 0
      SEL 0
      IGUID {ITEM-GUID}
      IID 1
      NAME "[FILENAME]"
      VOLPAN 1 0 1 -1
      SOFFS 0
      PLAYRATE 1 1 0 -1 0 0.0025
      CHANMODE 0
      GUID {TAKE-GUID}
      <SOURCE WAVE
        FILE "[FULL_PATH_TO_FILE]"
      >
    >
  >
  <TRACK
    NAME "Music"
    ...
  >
  <TRACK
    NAME "Jingles"
    ...
  >
>
```

## Timeline Calculation Logic

```javascript
function buildTimeline(drops, songs, jingles) {
  let timeline = [];
  let currentPosition = 0;
  
  // Add intro jingle
  timeline.push({
    track: 'jingles',
    file: jingles.intro,
    position: 0,
    fadeIn: 0,
    fadeOut: 1.0
  });
  currentPosition = getDuration(jingles.intro);
  
  // Process each drop
  for (const drop of drops) {
    const bitDuration = getDuration(drop.audioFile);
    
    // Add bit
    timeline.push({
      track: 'voice',
      file: drop.audioFile,
      position: currentPosition,
      fadeIn: 0,
      fadeOut: 0
    });
    
    // ALL drops get 2 songs
    // If drop has artist callout, songs fade in during callout
    // If no artist callout (STATIONID, BUMPER), songs start after bit ends
    
    const hasArtistCallout = drop.artist && drop.type !== 'STATIONID' && drop.type !== 'BUMPER';
    const artistForSongs = drop.artist || getRandomArtist(); // Pick random if no callout
    const artistSongs = getRandomSongs(artistForSongs, 2);
    
    let song1Start;
    
    if (hasArtistCallout) {
      // Song 1 starts 2.5s before bit ends (fades in during artist callout)
      song1Start = currentPosition + bitDuration - 2.5;
    } else {
      // Song 1 starts right after bit ends (no overlap)
      song1Start = currentPosition + bitDuration;
    }
    
    const song1Duration = getDuration(artistSongs[0]);
    
    timeline.push({
      track: 'music',
      file: artistSongs[0],
      position: song1Start,
      fadeIn: hasArtistCallout ? 2.5 : 0.5,  // Longer fade if overlapping
      fadeOut: 1.5  // Crossfade with song 2
    });
    
    // Song 2 crossfades from Song 1
    const song2Start = song1Start + song1Duration - 1.5;
    const song2Duration = getDuration(artistSongs[1]);
    
    timeline.push({
      track: 'music',
      file: artistSongs[1],
      position: song2Start,
      fadeIn: 1.5,
      fadeOut: 1.0
    });
    
    // Next position after both songs
    currentPosition = song2Start + song2Duration;
  }
  
  // Add outro jingle
  timeline.push({
    track: 'jingles',
    file: jingles.outro,
    position: currentPosition,
    fadeIn: 1.0,
    fadeOut: 0
  });
  
  return timeline;
}
```

---

# API INTEGRATION CODE

## Claude API (Stack Generation)

```javascript
// services/claude.js
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

async function generateStack(volumeNumber, theme, specialInstructions) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  
  // Load ALL context files
  const episodeLog = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/episodeLog.json')));
  const artists = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/artists.json')));
  const dropTypes = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/dropTypes.json')));
  
  const systemPrompt = buildSystemPrompt();
  
  // Build comprehensive user prompt with ALL context
  const userPrompt = `Generate a complete 30-drop stack for Volume ${volumeNumber}.
Theme: ${theme}
Date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
Special instructions: ${specialInstructions || 'None'}

═══════════════════════════════════════════════════════════════
STATION STATUS
═══════════════════════════════════════════════════════════════
Current volume: ${volumeNumber}
Total episodes: ${episodeLog.totalEpisodes}
Days since launch: ${Math.floor((Date.now() - new Date(episodeLog.launchDate)) / 86400000)}
Subscribers: ${episodeLog.stationStats.subscribers}
Continents reached: ${episodeLog.stationStats.continents}
Cities: ${episodeLog.stationStats.cities.join(', ')}

═══════════════════════════════════════════════════════════════
CHARACTER STATES (Update these — advance their arcs!)
═══════════════════════════════════════════════════════════════
${Object.values(episodeLog.characters).map(c => `
${c.name} (${c.department || 'listener'})
- Last appeared: ${c.lastAppeared}
- Current state: ${JSON.stringify(c.currentState)}
- Sonny's line: "${c.sonnyLine}"
- Ready for check-in: ${c.readyForCheckin ? 'YES — has been dormant' : 'Recently featured'}
- Next possible beats: ${c.nextBeats?.join(', ') || 'Open'}
`).join('\n')}

═══════════════════════════════════════════════════════════════
CALLBACKS AVAILABLE
═══════════════════════════════════════════════════════════════
Recurring (use sparingly):
${episodeLog.callbacks.recurring.map(c => `- "${c.phrase}" (${c.usage})`).join('\n')}

Available for this episode:
${episodeLog.callbacks.available.map(c => `- ${c}`).join('\n')}

═══════════════════════════════════════════════════════════════
REAL LISTENERS (Can reference but don't overuse)
═══════════════════════════════════════════════════════════════
${episodeLog.realListeners.map(l => `- ${l.location}: ${l.details}`).join('\n')}

═══════════════════════════════════════════════════════════════
RECENTLY USED (Avoid repetition)
═══════════════════════════════════════════════════════════════
Artists last episode: ${episodeLog.artistsUsedRecently[`vol${volumeNumber - 1}`]?.join(', ') || 'N/A'}
Pain points used recently: ${episodeLog.painPointsUsed.slice(-5).join(', ')}
Sponsor bits used: ${episodeLog.sponsorBitsUsed.map(s => s.name).join(', ')}

═══════════════════════════════════════════════════════════════
MILESTONES TO ACKNOWLEDGE
═══════════════════════════════════════════════════════════════
${episodeLog.milestones.slice(-3).map(m => `- Vol. ${m.vol}: ${m.event}`).join('\n')}

═══════════════════════════════════════════════════════════════
ARTISTS AVAILABLE (Use variety — mix instruments!)
═══════════════════════════════════════════════════════════════
Piano: Billy Vance, Duke Pemberton, Thelonious Mink, Horace Sterling, Ahmad James, Red Garrison, Wynton Gray, Herbie Hartman
Trumpet: Chet Barker, Miles Davenport, Brownie Clifford, Blue Mitchell Jr., King Nat, Artie Farrow, Dizzy Gilmore
Sax: Dexter Goodman, Ben Webster Jr., Cannon Addison, Sonny Rawlins, Stan Gates, Joe Henderson Jr., Paul Desmond Jr., Hank Moberly
Guitar: Wes Morgan, Django Rivers, Grant Greene, Barney Castle, Jimmy Rainey, Kenny Burwell
Bass: Paul Chambers Jr., Ronnie Carson, Charlie Magnus, Ray Brownstone
Drums: Philly Joe Jonas, Max Richmond, Art Blakely
Vibes: Milt Jensen

═══════════════════════════════════════════════════════════════
YOUR TASK
═══════════════════════════════════════════════════════════════
Generate all 30 drops following the exact structure. Ensure:
1. Character arcs PROGRESS (Sandra's tabs should grow, Mike should trust more or less, Todd should get more confused)
2. Callbacks are used but not overused (1-2 recurring per episode)
3. Geographic listeners are acknowledged naturally
4. Artist variety across instruments
5. New pain points introduced (don't repeat recent ones)
6. At least 1 character ready for check-in gets featured
7. Subscriber count / growth is acknowledged in intro or station ID

Output format — exactly:

DROP 1 — INTRO
[Full text with all tags]

DROP 2 — STATIONID
[Full text with all tags]

...continue for all 30 drops`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 12000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }]
  });
  
  return parseStackResponse(response.content[0].text);
}

function parseStackResponse(text) {
  const drops = [];
  const dropRegex = /DROP (\d+) — (\w+)\n([\s\S]*?)(?=DROP \d+|$)/g;
  
  let match;
  while ((match = dropRegex.exec(text)) !== null) {
    const [_, number, type, content] = match;
    const artistMatch = content.match(/(\w+) —/);
    
    drops.push({
      number: parseInt(number),
      type: type,
      text: content.trim(),
      artist: artistMatch ? artistMatch[1].toLowerCase() : null,
      filename: `${number.padStart(2, '0')}_${type}${artistMatch ? '_' + artistMatch[1].toLowerCase() : ''}`
    });
  }
  
  return drops;
}
```

## ElevenLabs API (Voice Generation)

```javascript
// services/elevenlabs.js
const axios = require('axios');
const fs = require('fs');

async function generateVoice(text, outputPath, settings) {
  const response = await axios({
    method: 'post',
    url: `https://api.elevenlabs.io/v1/text-to-speech/${settings.voiceId}`,
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json'
    },
    data: {
      text: text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: settings.stability || 0.5,
        similarity_boost: settings.similarity || 0.75,
        style: settings.style || 0.4,
        use_speaker_boost: true
      }
    },
    responseType: 'arraybuffer'
  });
  
  fs.writeFileSync(outputPath, response.data);
  return outputPath;
}
```

## Gemini API (Voice QC)

```javascript
// services/gemini.js
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

async function evaluateVoice(audioPath, dropText) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
  
  const audioData = fs.readFileSync(audioPath);
  const base64Audio = audioData.toString('base64');
  
  const prompt = `Evaluate this voice recording for a tired late-night jazz DJ named Sonny Nix.

The script was:
"${dropText}"

Check for:
1. DELIVERY: Does it sound tired but present, not monotone or enthusiastic?
2. TAGS: Are emotional tags ([mischievously], [whispers], [sighs], [pause]) executed correctly?
3. PACING: Do pauses land naturally? Is there breathing room?
4. CHARACTER: Does it sound like a weathered former founder, not a podcast host?
5. TECHNICAL: Any glitches, artifacts, or unnatural speech?

Respond with exactly one of:
PASS
FAIL: [specific issue]`;

  const result = await model.generateContent([
    { text: prompt },
    {
      inlineData: {
        mimeType: 'audio/mpeg',
        data: base64Audio
      }
    }
  ]);
  
  const response = result.response.text().trim();
  return {
    passed: response.startsWith('PASS'),
    feedback: response
  };
}

// IMPORTANT: Gemini QC is OPTIONAL and disabled by default
// Enable in settings only after testing shows it adds value
// If disabled, all voice files pass automatically
async function evaluateVoiceWithFallback(audioPath, dropText, enableQC = false) {
  if (!enableQC) {
    return { passed: true, feedback: 'QC disabled — auto-pass' };
  }
  return evaluateVoice(audioPath, dropText);
}
```

## Audio Utility (Duration Reading)

```javascript
// utils/audio.js
const { parseFile } = require('music-metadata');
const path = require('path');

/**
 * Get duration of audio file in seconds
 * Uses music-metadata package (supports MP3, WAV, FLAC, etc.)
 */
async function getAudioDuration(filePath) {
  try {
    const metadata = await parseFile(filePath);
    return metadata.format.duration || 0;
  } catch (error) {
    console.error(`Error reading audio duration for ${filePath}:`, error);
    return 0;
  }
}

/**
 * Get durations for multiple files
 * Returns object: { filename: duration }
 */
async function getAudioDurations(filePaths) {
  const durations = {};
  for (const filePath of filePaths) {
    const filename = path.basename(filePath);
    durations[filename] = await getAudioDuration(filePath);
  }
  return durations;
}

/**
 * Format seconds as HH:MM:SS for timestamps
 */
function formatTimestamp(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

module.exports = { getAudioDuration, getAudioDurations, formatTimestamp };
```

---

# SETTINGS CONFIGURATION

```json
{
  "settings": {
    "apiKeys": {
      "anthropic": "",
      "elevenlabs": "",
      "gemini": ""
    },
    "voice": {
      "voiceId": "",
      "stability": 0.5,
      "similarity": 0.75,
      "style": 0.4
    },
    "paths": {
      "musicLibrary": "/path/to/library/songs",
      "episodes": "/path/to/episodes",
      "jingles": {
        "intro": "/path/to/jingles/intro.mp3",
        "outro": "/path/to/jingles/outro.mp3"
      }
    },
    "options": {
      "enableGeminiQC": false,
      "autoAdvanceSteps": true,
      "maxRetries": 3
    }
  }
}
```

**Note:** `enableGeminiQC` is **false by default**. Gemini audio QC is experimental. Enable only after testing shows it improves quality.

---

# EPISODE LOG (Complete History)

The episode log tracks EVERYTHING Claude needs to generate high-quality, continuity-aware stacks.

```json
{
  "episodeLog": {
    "currentVolume": 7,
    "totalEpisodes": 7,
    "launchDate": "2025-12-28",
    
    "stationStats": {
      "subscribers": 99,
      "continents": 3,
      "countries": ["USA", "Russia", "Australia"],
      "cities": ["Westerville", "Kazan", "Sydney"]
    },
    
    "characters": {
      "sandra": {
        "name": "Sandra",
        "department": "Design",
        "introduced": "Vol. 6",
        "lastAppeared": "Vol. 7",
        "arc": [
          {"vol": 6, "state": "47 tabs, 20-minute decks, concerned but impressed"},
          {"vol": 7, "state": "52 tabs, Chrome using 8GB RAM, 'under control'"}
        ],
        "currentState": {
          "tabCount": 52,
          "chromeRAM": "8GB",
          "claim": "says it's under control"
        },
        "sonnyLine": "We're still checking on Sandra",
        "nextBeats": ["Chrome crash?", "Hits 60 tabs?", "Teaches others?"]
      },
      "todd": {
        "name": "Todd",
        "department": "Accounting",
        "introduced": "Vol. 1",
        "lastAppeared": "Vol. 7",
        "arc": [
          {"vol": 1, "state": "Job taken by automation"},
          {"vol": 3, "state": "Promoted to Strategic Oversight"},
          {"vol": 4, "state": "VP of Strategic Operations, parking spot"},
          {"vol": 5, "state": "Meetings about meetings"},
          {"vol": 7, "state": "Has a direct report now, doesn't know what they do"}
        ],
        "currentState": {
          "title": "VP of Strategic Operations",
          "hasDirectReport": true,
          "understandsJob": false
        },
        "sonnyLine": "We should definitely check on Todd",
        "nextBeats": ["Team grows?", "Another promotion?", "Someone explains his job?"]
      },
      "mike": {
        "name": "Mike",
        "department": "Engineering",
        "introduced": "Vol. 2",
        "lastAppeared": "Vol. 7",
        "arc": [
          {"vol": 2, "state": "Workflow runs without him, doesn't trust it"},
          {"vol": 6, "state": "Checked it anyway, even though it ran through holidays"},
          {"vol": 7, "state": "7 days straight, 'thinking about trusting it'"}
        ],
        "currentState": {
          "workflowDaysRunning": 7,
          "trustLevel": "thinking about trusting it"
        },
        "sonnyLine": "Small, paranoid progress",
        "nextBeats": ["Finally trusts it?", "Stops checking?", "Something breaks?"]
      },
      "margaret": {
        "name": "Margaret",
        "department": "Operations",
        "introduced": "Vol. 3",
        "lastAppeared": "Vol. 6",
        "arc": [
          {"vol": 3, "state": "Cleared task list, started garden, optimized watering"},
          {"vol": 4, "state": "Garden dormant, puzzles (1000 pieces)"},
          {"vol": 5, "state": "Finished puzzle in 4 days, might buy another"},
          {"vol": 6, "state": "1500-piece puzzle, started from middle"}
        ],
        "currentState": {
          "puzzle": "1500-piece",
          "approach": "starting from middle"
        },
        "sonnyLine": "Inefficient, beautiful growth",
        "nextBeats": ["Finishes puzzle?", "Frames it?", "New hobby?"]
      },
      "sarah": {
        "name": "Sarah",
        "department": "Marketing",
        "introduced": "Vol. 2",
        "lastAppeared": "Vol. 2",
        "currentState": {
          "status": "Automated reporting, has free time, doesn't trust it"
        },
        "sonnyLine": "Sarah, thinking is hard",
        "readyForCheckin": true
      },
      "dave": {
        "name": "Dave",
        "introduced": "Vol. 2",
        "lastAppeared": "Vol. 2",
        "currentState": {
          "status": "Documented everything, realized he was wrong for 4 years"
        },
        "sonnyLine": "Painful, expensive growth",
        "readyForCheckin": true
      },
      "greg": {
        "name": "Greg",
        "department": "Sales",
        "introduced": "Vol. 1",
        "lastAppeared": "Vol. 4",
        "currentState": {
          "status": "Hit quota, thanks the algorithm"
        },
        "sonnyLine": "Welcome to six years ago",
        "readyForCheckin": true
      },
      "jessica": {
        "name": "Jessica",
        "department": "Ops",
        "introduced": "Vol. 1",
        "lastAppeared": "Vol. 1",
        "currentState": {
          "status": "Has free time, doesn't trust it"
        },
        "sonnyLine": "It gets easier. Maybe.",
        "readyForCheckin": true
      }
    },
    
    "callbacks": {
      "recurring": [
        {"phrase": "Hi mom", "origin": "Vol. 1", "usage": "Station ID aside"},
        {"phrase": "Nearly banned in 14 countries. We're not.", "origin": "Vol. 2", "usage": "Station ID brag"},
        {"phrase": "Here it's always 3 AM", "origin": "Vol. 1", "usage": "Intro, identity"},
        {"phrase": "Same problems, better jazz", "origin": "Vol. 1", "usage": "Intro, station ID"},
        {"phrase": "From everyone here. Which is just me.", "origin": "Vol. 1", "usage": "Outro"},
        {"phrase": "We're going to need a bigger booth", "origin": "Vol. 7", "usage": "Growth callback"},
        {"phrase": "We hired a translator", "origin": "Vol. 7", "usage": "International growth"}
      ],
      "available": [
        "Sydney listener — A/B testing spreadsheet colors",
        "Kazan Russian comment — каждый день с нетерпением жду новый выпуск",
        "The translator is confused. So are we.",
        "Sandra at 52 tabs / Chrome is sweating",
        "Todd has a direct report",
        "Mike thinking about trusting it",
        "Small is never small",
        "Meeting Recovery Therapy",
        "Internal Review Insurance",
        "Board approval means 3-6 months minimum",
        "Misc folder older than some employees"
      ]
    },
    
    "realListeners": [
      {
        "location": "Westerville, Ohio",
        "introduced": "Vol. 5",
        "details": "First geographic listener mentioned"
      },
      {
        "location": "Kazan, Russia",
        "introduced": "Vol. 6",
        "details": "каждый день с нетерпением жду новый выпуск — 'every day I wait for the new episode'",
        "hasTranslator": true
      },
      {
        "location": "Sydney, Australia",
        "introduced": "Vol. 7",
        "details": "A/B testing spreadsheet colors before contacting clients, 'here for the DJ'"
      }
    ],
    
    "sponsorBitsUsed": [
      {"name": "Scope Creep Insurance", "vol": 4},
      {"name": "Meeting Recovery Therapy", "vol": 7},
      {"name": "Internal Review Insurance", "vol": 7},
      {"name": "Tech Stack Gaslighting Hotline", "vol": 5}
    ],
    
    "milestones": [
      {"vol": 1, "event": "Launch — 'started for an audience of one'"},
      {"vol": 5, "event": "First geographic mention (Westerville)"},
      {"vol": 6, "event": "International — Kazan, Russia"},
      {"vol": 7, "event": "Three continents — Sydney, Australia"},
      {"vol": 7, "event": "99 subscribers — 'someone refusing to be #100'"}
    ],
    
    "artistsUsedRecently": {
      "vol7": ["billyvance", "chetbarker", "wesmorgan", "djangorivers", "benwebsterjr", "dextergoodman", "horacesterling", "ahmadjames", "theloniousmink", "joehendersonjr", "phillyjoejonas", "paulchambersjr", "ronniecarson", "miltjensen", "charliemagnus"]
    },
    
    "painPointsUsed": [
      "Meeting about meetings",
      "Small tweak becoming 6-week project",
      "Internal review limbo",
      "Final assets by end of day (4 days ago)",
      "Quick question (4 paragraphs)",
      "Rate request then silence",
      "Board approval = 3-6 months"
    ],
    
    "backstoryHints": [
      {"vol": 3, "hint": "Sonny had a startup once"},
      {"vol": 7, "hint": "We're not sure what we're building here. But people keep showing up."}
    ]
  }
}
```

**This log is fed to Claude when generating stacks.** It ensures:
- Character arcs continue properly (Sandra's tabs increment, Todd's confusion deepens)
- Callbacks are used but not overused
- Artist variety is maintained
- Pain points aren't repeated
- Milestones are acknowledged
- Geographic listeners are referenced appropriately

---

# IMPLEMENTATION NOTES

## Phase 1: Core Infrastructure
1. Set up Electron/Next.js project
2. Create settings panel with API key storage
3. Build file system utilities
4. Implement basic UI shell

## Phase 2: Stack Generator
1. Build Claude API integration
2. Create system prompt with full context
3. Implement stack parser
4. Build drop preview/edit UI

## Phase 3: Voice Generator
1. Integrate ElevenLabs API
2. Implement Gemini QC loop
3. Build progress tracking UI
4. Add retry logic and error handling

## Phase 4: Project Builder
1. Implement RPP file generator
2. Build timeline calculation logic
3. Add song selection with duplicate prevention
4. Create fade envelope generation

## Phase 5: Metadata & Polish
1. Build metadata generator
2. Add timestamp extraction
3. Implement "Run All" workflow
4. Add error recovery and logging

---

# TESTING CHECKLIST

- [ ] API connections work (Claude, ElevenLabs, Gemini)
- [ ] Stack generates valid 30-drop structure
- [ ] Voice files save correctly
- [ ] Gemini QC correctly evaluates voice
- [ ] RPP file opens in Reaper without errors
- [ ] Timeline positions are accurate
- [ ] Fades render correctly
- [ ] Song selection doesn't repeat within episode
- [ ] Metadata generates correct format
- [ ] Timestamps match actual audio positions
- [ ] Error states display correctly
- [ ] Settings persist between sessions

---

# CURSOR INSTRUCTIONS

1. **Start with Electron setup** — initialize project with electron-forge
2. **Use React + Tailwind** — don't use class components, functional only
3. **Store API keys securely** — use electron-store for encrypted storage
4. **Generate all JSON data files** — artists.json, characters.json, etc.
5. **Test incrementally** — each feature should work before moving to next
6. **Handle errors gracefully** — show user-friendly messages, log details
7. **Use async/await everywhere** — no callback hell
8. **Comment complex logic** — especially RPP generation and timeline math

---

*Nikolytics Radio Production Suite v1.0*
*"They're still in there. Waiting."*
