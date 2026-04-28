import Phaser from 'phaser'
import { TitleScene } from './scenes/TitleScene'
import { LevelSelectScene } from './scenes/LevelSelectScene'
import { CutScene0_Opening } from './scenes/chapter1/CutScene0_Opening'
import { Scene1_FleeingJerusalem } from './scenes/chapter1/Scene1_FleeingJerusalem'
import { CutScene1_GoldOffer } from './scenes/chapter1/CutScene1_GoldOffer'
import { Scene2_BossFight_Brothers } from './scenes/chapter1/Scene2_BossFight_Brothers'
import { CutScene2_Angel } from './scenes/chapter1/CutScene2_Angel'
import { Scene3_LabanStealth } from './scenes/chapter1/Scene3_LabanStealth'
import { CutScene3_PlatesAndZoram } from './scenes/chapter1/CutScene3_PlatesAndZoram'
import { Scene4_BossFight2 } from './scenes/chapter1/Scene4_BossFight2'
import { Scene5_DeerHunt } from './scenes/chapter1/Scene5_DeerHunt'
import { Scene6_BoatBuilding } from './scenes/chapter1/Scene6_BoatBuilding'
import { CutSceneFinal } from './scenes/chapter1/CutSceneFinal'

export const GAME_WIDTH = 360
export const GAME_HEIGHT = 640

export function createGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent,
    backgroundColor: '#1a1a2e',
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [
      TitleScene,
      LevelSelectScene,
      CutScene0_Opening,
      Scene1_FleeingJerusalem,
      CutScene1_GoldOffer,
      Scene2_BossFight_Brothers,
      CutScene2_Angel,
      Scene3_LabanStealth,
      CutScene3_PlatesAndZoram,
      Scene4_BossFight2,
      Scene5_DeerHunt,
      Scene6_BoatBuilding,
      CutSceneFinal,
    ],
  })
}
