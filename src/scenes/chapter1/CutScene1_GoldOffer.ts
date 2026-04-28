import Phaser from 'phaser'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

export class CutScene1_GoldOffer extends Phaser.Scene {
  constructor() {
    super({ key: 'CutScene1_GoldOffer' })
  }

  create() {
    // Interior of Laban's house — dark stone
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x0d0d1a)

    // Characters
    const chars = [
      { x: 80, y: 280, color: 0x3498db, label: 'NEPHI' },
      { x: 140, y: 290, color: 0x8b6914, label: 'LEHI' },
      { x: 240, y: 280, color: 0x8b0000, label: 'LABAN' },
    ]
    chars.forEach(c => {
      this.add.rectangle(c.x, c.y, 32, 48, c.color).setStrokeStyle(2, 0xffffff)
      this.add.text(c.x, c.y - 34, c.label, { fontFamily: 'monospace', fontSize: '9px', color: '#ffffff' }).setOrigin(0.5)
    })

    // Gold bag prop
    this.add.rectangle(190, 310, 20, 16, 0xffd700).setStrokeStyle(1, 0xb8860b)
    this.add.text(190, 295, '💰', { fontSize: '12px' }).setOrigin(0.5)

    const cutscene = new CutsceneSystem(this)
    cutscene.play([
      { speaker: 'Lehi', text: 'Sons, we must return to Jerusalem and obtain the brass plates from Laban.' },
      { speaker: 'Nephi', text: 'I will go. I know the Lord will prepare a way.' },
      { speaker: 'Laman', text: 'Fine. But I\'m not happy about it.' },
      { speaker: 'Nephi', text: 'Laban! We offer you all our gold and silver for the brass plates!' },
      { speaker: 'Laban', text: 'Ooooh, gold! Lovely gold...' },
      { speaker: 'Laban', text: '...MINE NOW. Guards, throw these beggar children OUT.' },
      { speaker: 'Nephi', text: '...He took all our stuff.' },
      { speaker: 'Narrator', text: '*Laban laughs maniacally and rolls around in the gold*' },
    ], () => {
      this.scene.start('Scene2_BossFight_Brothers')
    })
  }
}
