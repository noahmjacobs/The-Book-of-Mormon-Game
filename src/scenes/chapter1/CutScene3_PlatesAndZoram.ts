import Phaser from 'phaser'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

export class CutScene3_PlatesAndZoram extends Phaser.Scene {
  constructor() {
    super({ key: 'CutScene3_PlatesAndZoram' })
  }

  create() {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x08081a)

    // Nephi disguised as Laban (red armor)
    this.add.rectangle(120, 280, 36, 52, 0x8b0000).setStrokeStyle(2, 0xffd700)
    this.add.text(120, 244, 'NEPHI\n(as Laban)', { fontFamily: 'monospace', fontSize: '8px', color: '#ffd700', align: 'center' }).setOrigin(0.5)

    // Brass plates
    this.add.rectangle(120, 320, 24, 18, 0xb8860b).setStrokeStyle(2, 0xffd700)
    this.add.text(120, 320, '📜', { fontSize: '10px' }).setOrigin(0.5)

    // Zoram
    this.add.rectangle(240, 290, 30, 46, 0x27ae60).setStrokeStyle(2, 0x2ecc71)
    this.add.text(240, 256, 'ZORAM', { fontFamily: 'monospace', fontSize: '8px', color: '#2ecc71' }).setOrigin(0.5)

    const cutscene = new CutsceneSystem(this)
    cutscene.play([
      { speaker: 'Nephi', text: 'Zoram! It is I, Laban. Bring me the brass plates. We go to my brothers.' },
      { speaker: 'Zoram', text: 'Yes, master Laban! Right away!' },
      { speaker: 'Narrator', text: '*Zoram hands over the brass plates. They walk outside.*' },
      { speaker: 'Zoram', text: '...Wait. Laban doesn\'t have brothers.' },
      { speaker: 'Zoram', text: 'And Laban doesn\'t smell like the wilderness.' },
      { speaker: 'Zoram', text: 'And Laban is definitely not this tall.' },
      { speaker: 'Nephi', text: 'Okay, you got me. I\'m Nephi. Please come with us to the promised land!' },
      { speaker: 'Zoram', text: '...Is there free food?' },
      { speaker: 'Nephi', text: 'The Lord will provide.' },
      { speaker: 'Zoram', text: 'Close enough. I\'m in.' },
      { speaker: 'Narrator', text: '*They return to the wilderness. The family reunites with much rejoicing.*' },
      { speaker: 'Lehi', text: 'MY SON! The PLATES! And... who\'s this?' },
      { speaker: 'Nephi', text: 'Zoram. He works for us now.' },
      { speaker: 'Lehi', text: 'Wonderful! ✨' },
    ], () => {
      this.scene.start('Scene4_BossFight2')
    })
  }
}
