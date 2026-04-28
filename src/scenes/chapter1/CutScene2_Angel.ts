import Phaser from 'phaser'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

export class CutScene2_Angel extends Phaser.Scene {
  constructor() {
    super({ key: 'CutScene2_Angel' })
  }

  create() {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x08081a)

    // Angel glow
    const glow = this.add.circle(GAME_WIDTH / 2, 180, 70, 0xffffff, 0.08)
    this.tweens.add({ targets: glow, alpha: 0.2, duration: 1000, yoyo: true, repeat: -1 })

    const chars = [
      { x: 80, y: 320, color: 0xc0392b, label: 'LAMAN' },
      { x: 140, y: 325, color: 0x922b21, label: 'LEMUEL' },
      { x: 240, y: 300, color: 0x3498db, label: 'NEPHI' },
      { x: GAME_WIDTH / 2, y: 180, color: 0xffffff, label: 'ANGEL' },
    ]
    chars.forEach(c => {
      const rect = this.add.rectangle(c.x, c.y, c.label === 'ANGEL' ? 28 : 32, c.label === 'ANGEL' ? 44 : 48, c.color)
      rect.setStrokeStyle(c.label === 'ANGEL' ? 3 : 2, c.label === 'ANGEL' ? 0xffffaa : 0xffffff)
      this.add.text(c.x, c.y - (c.label === 'ANGEL' ? 34 : 36), c.label, { fontFamily: 'monospace', fontSize: '9px', color: c.label === 'ANGEL' ? '#ffffaa' : '#ffffff' }).setOrigin(0.5)
    })

    const cutscene = new CutsceneSystem(this)
    cutscene.play([
      { speaker: 'Angel', text: 'Laman. Lemuel. Why do you smite your younger brother?' },
      { speaker: 'Laman', text: '...Because he\'s really annoying?' },
      { speaker: 'Lemuel', text: 'Yeah, very annoying.' },
      { speaker: 'Angel', text: 'The Lord has chosen Nephi to lead you. Stop hitting him.' },
      { speaker: 'Laman', text: 'An ANGEL?! Uh... hi.' },
      { speaker: 'Lemuel', text: 'We... we were just playing. It was a game.' },
      { speaker: 'Narrator', text: '*The angel stares at them for a long, uncomfortable moment*' },
      { speaker: 'Angel', text: 'Draw lots. Nephi returns to Jerusalem alone.' },
      { speaker: 'Laman', text: 'Aw man.' },
    ], () => {
      this.scene.start('Scene3_LabanStealth')
    })
  }
}
