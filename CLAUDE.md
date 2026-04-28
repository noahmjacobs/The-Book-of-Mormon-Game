# The Book of Mormon — Game Project

## What This Is
A top-down 2D retro 8-bit dungeon/adventure game built with Phaser 3, TypeScript, and Vite.
Deployed to Railway as a web app. See PRD.md for the full game design document.

## Tech Stack
- Phaser 3 (game engine)
- TypeScript
- Vite (build tool)
- React (minimal, just for mounting the Phaser canvas)
- Deployed via Railway (same as Fall Ball project)

## Project Rules
- Always use placeholder colored rectangles for sprites unless explicitly told otherwise
- Keep every scene as its own separate file inside /src/scenes/
- Chapter 1 scenes live in /src/scenes/chapter1/
- Future chapters get their own subfolder (chapter2, chapter3, etc.)
- Mobile first — virtual joystick on left side, 2–4 action buttons on right side
- Desktop fallback — WASD or Arrow Keys to move, keys 1234 for actions
- No audio for now — do not add sound or music until told to
- Cutscene system: Pokemon-style — freeze player input, show dialogue bubbles, advance on tap or click
- Health system: Zelda-style hearts displayed in HUD
- Sprite size: 32x32 pixels when real art is added

## Folder Structure
```
/src
  main.ts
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

## What's Been Built
- Nothing yet — project is being initialized

## Reference
- Full game design, scene breakdowns, mechanics, and story: see PRD.md
