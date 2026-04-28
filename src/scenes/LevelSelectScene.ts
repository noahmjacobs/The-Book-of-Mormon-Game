import Phaser from 'phaser'
import { GAME_WIDTH } from '../game'

interface Level {
  label: string
  scene: string
  subtitle: string
}

const LEVELS: Level[] = [
  { label: '0. Opening', scene: 'CutScene0_Opening', subtitle: 'Cutscene — Lehi warns Jerusalem' },
  { label: '1. Fleeing Jerusalem', scene: 'Scene1_FleeingJerusalem', subtitle: 'Chase / Dodge' },
  { label: '2. The Gold Offer', scene: 'CutScene1_GoldOffer', subtitle: 'Cutscene — Laban takes the gold' },
  { label: '3. Boss: Brothers', scene: 'Scene2_BossFight_Brothers', subtitle: 'Boss Fight' },
  { label: '4. The Angel', scene: 'CutScene2_Angel', subtitle: 'Cutscene — Angel appears' },
  { label: '5. Stealth: Laban\'s House', scene: 'Scene3_LabanStealth', subtitle: 'Stealth' },
  { label: '6. Plates & Zoram', scene: 'CutScene3_PlatesAndZoram', subtitle: 'Cutscene — Disguise & deal' },
  { label: '7. Boss: Brothers II', scene: 'Scene4_BossFight2', subtitle: 'Multi-enemy Boss' },
  { label: '8. The Deer Hunt', scene: 'Scene5_DeerHunt', subtitle: 'Bow & Arrow Mini-game' },
  { label: '9. Building the Boat', scene: 'Scene6_BoatBuilding', subtitle: 'Collect + Final Boss' },
  { label: '10. Finale', scene: 'CutSceneFinal', subtitle: 'Cutscene — Set sail' },
]

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' })
  }

  create() {
    this.add.text(GAME_WIDTH / 2, 24, 'FREE PLAY', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#ffe066',
    }).setOrigin(0.5)

    this.add.text(GAME_WIDTH / 2, 44, 'Select a chapter', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#777777',
    }).setOrigin(0.5)

    // Back button
    const back = this.add.text(16, 16, '< Back', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#aaaaaa',
    }).setInteractive()
    back.on('pointerdown', () => this.scene.start('TitleScene'))

    LEVELS.forEach((lvl, i) => {
      const y = 80 + i * 50
      const bg = this.add.rectangle(GAME_WIDTH / 2, y, GAME_WIDTH - 32, 42, 0x1a1a2e)
      bg.setStrokeStyle(1, 0x333366)
      bg.setInteractive()

      this.add.text(24, y - 8, lvl.label, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#ffffff',
      })
      this.add.text(24, y + 6, lvl.subtitle, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#666699',
      })

      bg.on('pointerover', () => bg.setFillStyle(0x2a2a4e))
      bg.on('pointerout', () => bg.setFillStyle(0x1a1a2e))
      bg.on('pointerdown', () => this.scene.start(lvl.scene))
    })
  }
}
