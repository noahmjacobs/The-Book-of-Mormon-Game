import Phaser from 'phaser'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

export class CutScene0_Opening extends Phaser.Scene {
  constructor() {
    super({ key: 'CutScene0_Opening' })
  }

  create() {
    // Background: warm Jerusalem desert sky
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1a0a00)
    // Simple cityscape silhouette
    const cityXPositions = [40, 80, 120, 160, 200, 240, 280, 320]
    cityXPositions.forEach((x, i) => {
      const h = 60 + (i % 3) * 30
      this.add.rectangle(x, GAME_HEIGHT - h / 2 - 60, 30, h, 0x2a1505)
    })
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 60, GAME_WIDTH, 120, 0x1a0a00)

    // Character placeholders
    const lehi = this.add.rectangle(GAME_WIDTH / 2 - 60, GAME_HEIGHT / 2, 32, 48, 0x8b6914)
    lehi.setStrokeStyle(2, 0xffe066)
    this.add.text(GAME_WIDTH / 2 - 60, GAME_HEIGHT / 2 - 36, 'LEHI', {
      fontFamily: 'monospace', fontSize: '9px', color: '#ffe066',
    }).setOrigin(0.5)

    const crowd = this.add.rectangle(GAME_WIDTH / 2 + 80, GAME_HEIGHT / 2 + 10, 60, 40, 0x555555)
    crowd.setStrokeStyle(1, 0x888888)
    this.add.text(GAME_WIDTH / 2 + 80, GAME_HEIGHT / 2 - 16, 'CROWD', {
      fontFamily: 'monospace', fontSize: '9px', color: '#aaaaaa',
    }).setOrigin(0.5)

    const cutscene = new CutsceneSystem(this)
    cutscene.play([
      { speaker: 'Narrator', text: 'Jerusalem. 600 BC.\nA city on the edge of destruction.' },
      { speaker: 'Lehi', text: 'Hear me, O Jerusalem! The Lord commands you to repent, lest ye be destroyed!' },
      { speaker: 'Crowd Member', text: 'He\'s at it AGAIN?!' },
      { speaker: 'Crowd Member', text: 'SEIZE HIM!' },
      { speaker: 'Lehi', text: '...RUN!' },
    ], () => {
      this.scene.start('Scene1_FleeingJerusalem')
    })
  }
}
