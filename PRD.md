# PRD — The Book of Mormon (Game)

## Overview

**Title:** The Book of Mormon  
**Chapter 1:** Nephi  
**Genre:** Top-down 2D retro action/adventure with stealth and puzzle elements  
**Tone:** Funny but respectful — humor in the style of Lego Star Wars cutscenes  
**Engine:** Phaser 3 + TypeScript + Vite  
**Deployment:** Web app via Railway (same workflow as Fall Ball)  

---

## Platform & Controls

### Target
- Primary: Mobile web browser (vertical/portrait layout)
- Secondary: Desktop browser (same game, different controls)
- No app store needed — deployed as a web app on Railway

### Mobile Controls
- **Left side:** Virtual joystick for movement
- **Right side:** 2–4 action buttons (Gameboy style)
- Touch-optimized, no pinch/zoom

### Desktop Controls
- **Movement:** WASD or Arrow Keys
- **Actions:** Keys 1, 2, 3, 4

---

## Visual Style

- **View:** Top-down 2D
- **Art style:** 8-bit retro pixel art throughout — consistent across all scenes
- **Sprite size:** 32x32 pixels
- **Cutscene style:** Pokemon-style — screen stays static, character sprites shown, word bubbles appear, player cannot move. Lego Star Wars-style humor moments included.
- **Health display:** Zelda-style hearts (not a bar)
- **Audio:** None for now — gameplay first

### Color Palette by Scene
| Scene | Palette |
|---|---|
| Jerusalem (fleeing) | Bright, warm, colorful desert city |
| Wilderness / caves | Sandy warm tones, earthy |
| Laban's house (stealth) | Dark, nighttime, torchlit |
| Beach / boat building | Tropical, bright, lush greens and blues |

---

## Main Menu / Title Screen

- Title: **"THE BOOK OF MORMON"** in big blocky retro pixel letters
- Subtitle: **"Chapter I: Nephi"**
- Two menu options:
  - **Start** — plays from the beginning including the opening cutscene
  - **Free Play** — shows all levels/scenes as selectable chapters; each one starts with its intro cutscene for context before the gameplay begins
- Visual: Dark background, desert/starry sky silhouette

---

## Chapter 1: Nephi — Full Scene Breakdown

---

### CUTSCENE 0 — Opening / Context
- Pokemon-style intro
- Establishes Lehi's family in Jerusalem
- Lehi warns of destruction, the crowd turns on him
- Ends with Lehi yelling "RUN!"
- Transitions into Scene 1

---

### SCENE 1 — Fleeing Jerusalem (Chase/Dodge)
**Playable character:** Nephi  
**Mechanic:** Top-down chase/dodge  
**Goal:** Escape the Jerusalem crowd and reach the exit  
**Environment:** Bright colorful desert city — streets, market stalls, crowds  
**Enemies:** Angry Jerusalem mob  
**Ends:** Nephi escapes → triggers Cutscene 1

---

### CUTSCENE 1 — The Gold Offer
- Lehi's family goes back to Jerusalem
- They offer Laban their gold in exchange for the brass plates
- Laban takes the gold, laughs, kicks them out
- Humor moment (Lego Star Wars style)
- Transitions into Scene 2

---

### SCENE 2 — Boss Fight: Laman & Lemuel (Cave)
**Playable character:** Nephi  
**Mechanic:** Boss battle  
**Enemies:** Laman and Lemuel — each with a rod, different attack patterns  
**Twist:** Even after player beats them, a scripted moment plays where they overpower Nephi  
**Ends:** Scripted — brothers beat Nephi → Angel appears → Cutscene 2

---

### CUTSCENE 2 — The Angel
- Angel appears and talks to Laman and Lemuel
- Humorous reactions from the brothers
- Lots are drawn — Nephi goes back to Jerusalem alone
- Transitions into Scene 3

---

### SCENE 3 — Stealth: Laban's House (Night)
**Playable character:** Nephi  
**Mechanic:** Top-down stealth  
**Environment:** Dark, nighttime, torchlit castle/manor interior  
**Enemies:** Guards with torches patrolling  
**Rules:** Getting caught resets the level  
**Goal:** Navigate through Laban's house undetected  
**Ends:** Nephi finds Laban passed out drunk on the floor, sword stuck in the ground beside him

**Mini Cutscene — The Choice:**
- Speech bubble appears: "Thou shouldst kill him..."
- Player is given a choice (interactive prompt)
- Player chooses to kill Laban
- Nephi puts on Laban's clothes and armor — visually becomes Laban's sprite
- Transitions into Cutscene 3

---

### CUTSCENE 3 — The Plates & Zoram
- Nephi (disguised as Laban) retrieves the brass plates
- Meets Zoram — humor moment when Zoram realizes what's happening
- Zoram agrees to come with them
- Everyone heads back to the wilderness
- Happy reunion cutscene with Lehi's family
- Humor moment (Lego Star Wars style)
- Transitions into Scene 4

---

### SCENE 4 — Boss Fight 2: The Brothers Return (Getting Wives)
**Playable character:** Nephi  
**Mechanic:** Multi-enemy boss battle  
**Enemies:** Laman, Lemuel, and others  
**Twist:** Scripted ending — Nephi gets tied up (not a failure state, it's part of the story)  
**Mini Cutscene mid-scene:** Nephi breaks his bonds  
**Ends:** Transitions into Scene 5

---

### SCENE 5 — The Deer Hunt
**Playable character:** Nephi  
**Mechanic:** Bow and arrow mini-game  
**Rules:**
- Nephi has 3 shots to hit a deer
- The deer runs around the screen
- If Nephi successfully kills it, he walks toward it — and it gets up and runs away (scripted gag)
- His bow breaks
- Humor cutscene moment  

**Environment:** Desert wilderness, daytime  
**Note:** Placed after Boss Fight 2, on the way to the beach  
**Ends:** Cutscene — the family prays, the Lord blesses their journey → transitions into Scene 6

---

### SCENE 6 — Building the Boat
**Playable character:** Nephi  
**Mechanic:** Resource collection + final boss  
**Environment:** Tropical beach, lush and bright  
**Part 1:** Cut down a certain number of trees, carry logs back to the boat  
**Part 2:** Brothers try to stop the building → Final Boss Fight  
**Special ability:** Nephi can shoot electricity at the brothers  
**Ends:** Brothers are defeated → final cutscene

---

### CUTSCENE — Final / Ending
- The family loads onto the boat
- They sail away toward the horizon
- Humor moment
- "Chapter I: Complete" screen
- Teaser or placeholder for Chapter II

---

## Architecture Notes

### Scene Structure
```
/src
  /scenes
    TitleScene.ts
    /chapter1
      CutScene0_Opening.ts
      Scene1_FleeingJerusalem.ts
      CutScene1_GoldOffer.ts
      Scene2_BossFight_Brothers.ts
      CutScene2_Angel.ts
      Scene3_LabanStealth.ts
      CutScene3_PlatesAndZoram.ts
      Scene4_BossFight2.ts
      Scene5_DeerHunt.ts
      Scene6_BoatBuilding.ts
      CutSceneFinal.ts
/assets
  /characters
  /tiles
  /enemies
  /ui
```

### Key Technical Requirements
- Modular scene system — future chapters added as new scene groups
- Responsive layout: portrait on mobile, landscape-friendly on desktop
- Virtual joystick + button overlay for mobile (rendered above game canvas)
- Placeholder colored rectangles used for all sprites during development
- Cutscene system: freeze player input, show dialogue bubbles, advance on tap/click
- Health system: Zelda hearts displayed in HUD
- Level select screen accessible from title menu (Free Play)

---

## Development Phases

| Phase | Goal |
|---|---|
| Phase 1 | Title screen + scene architecture scaffolded |
| Phase 2 | Scene 1 playable (movement, enemies, exit) |
| Phase 3 | Cutscene system working |
| Phase 4 | All scenes playable with placeholders |
| Phase 5 | Swap in real sprite art |
| Phase 6 | Polish, juice, deploy to Railway |

---

## Out of Scope (Chapter 1)
- Audio / music (added later)
- Leaderboard or scoring
- Character customization
- Multiplayer
- App store release (migrate later if successful)
