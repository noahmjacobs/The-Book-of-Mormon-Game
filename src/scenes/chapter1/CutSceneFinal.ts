import Phaser from 'phaser'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

export class CutSceneFinal extends Phaser.Scene {
  constructor() {
    super({ key: 'CutSceneFinal' })
  }

  create() {
    // Ocean sunset
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 3, GAME_WIDTH, GAME_HEIGHT * 0.67, 0x1a6b9a)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 6, GAME_WIDTH, GAME_HEIGHT / 3, 0xff8c00)
    this.add.circle(GAME_WIDTH / 2, GAME_HEIGHT / 4, 40, 0xffd700)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 60, GAME_WIDTH, 120, 0x0a4a7a)

    // Boat moving across
    const boat = this.add.rectangle(-60, GAME_HEIGHT - 120, 100, 36, 0x5c3d11)
    boat.setStrokeStyle(2, 0x8b6914)
    const sail = this.add.triangle(-60, GAME_HEIGHT - 155, 0, 0, 20, 70, -20, 70, 0xffffff, 0.9)

    // Family aboard (colored rects)
    const familyColors = [0x8b6914, 0x3498db, 0xc0392b, 0x27ae60, 0xf39c12]
    const familyNames = ['LEHI', 'NEPHI', 'LAMAN', 'ZORAM', 'SARIAH']
    familyColors.forEach((color, i) => {
      const person = this.add.rectangle(-60 + (i - 2) * 16, GAME_HEIGHT - 138, 10, 18, color)
      this.add.text(-60 + (i - 2) * 16, GAME_HEIGHT - 154, familyNames[i], { fontFamily: 'monospace', fontSize: '6px', color: '#ffffff' }).setOrigin(0.5)
      this.tweens.add({ targets: [boat, sail, person], x: `+=${GAME_WIDTH + 120}`, duration: 8000, ease: 'Linear' })
    })
    this.tweens.add({ targets: [boat, sail], x: `+=${GAME_WIDTH + 120}`, duration: 8000, ease: 'Linear' })

    const cutscene = new CutsceneSystem(this)
    cutscene.play([
      { speaker: 'Narrator', text: 'And so, Lehi\'s family sailed from the shores of Arabia toward the promised land.' },
      { speaker: 'Laman', text: 'This boat is way too small.' },
      { speaker: 'Nephi', text: 'I BUILT it with my HANDS, Laman.' },
      { speaker: 'Lemuel', text: 'There\'s no bathroom.' },
      { speaker: 'Nephi', text: 'It\'s a BOAT.' },
      { speaker: 'Sariah', text: 'Boys, look at the horizon. We\'re going to a promised land!' },
      { speaker: 'Laman', text: '...Fine. It\'s a pretty good boat.' },
      { speaker: 'Nephi', text: 'Thank you.' },
      { speaker: 'Lehi', text: 'I\'m so proud of all of you. Even Laman.' },
      { speaker: 'Laman', text: 'Even me?!' },
      { speaker: 'Narrator', text: '★  CHAPTER I: NEPHI — COMPLETE  ★' },
      { speaker: 'Narrator', text: 'Chapter II coming soon...' },
    ], () => {
      this.showEndScreen()
    })
  }

  private showEndScreen() {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.85)

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, '★', { fontFamily: 'monospace', fontSize: '40px', color: '#ffd700' }).setOrigin(0.5)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'CHAPTER I: NEPHI\nCOMPLETE', {
      fontFamily: 'monospace', fontSize: '22px', color: '#ffe066', align: 'center',
    }).setOrigin(0.5)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 80, 'Chapter II: Coming Soon', {
      fontFamily: 'monospace', fontSize: '13px', color: '#777777',
    }).setOrigin(0.5)

    const btn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 130, '[ Return to Title ]', {
      fontFamily: 'monospace', fontSize: '14px', color: '#aaaaaa',
    }).setOrigin(0.5).setInteractive()
    btn.on('pointerdown', () => this.scene.start('TitleScene'))
    btn.on('pointerover', () => btn.setColor('#ffffff'))
    btn.on('pointerout', () => btn.setColor('#aaaaaa'))

    this.input.keyboard!.on('keydown-ENTER', () => this.scene.start('TitleScene'))
    this.input.keyboard!.on('keydown-SPACE', () => this.scene.start('TitleScene'))
  }
}
