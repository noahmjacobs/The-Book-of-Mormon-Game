import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT } from '../game'

const MENU_ITEMS = ['Start', 'Free Play'] as const
type MenuItem = typeof MENU_ITEMS[number]

export class TitleScene extends Phaser.Scene {
  private selectedIndex = 0
  private menuTexts: Phaser.GameObjects.Text[] = []

  constructor() {
    super({ key: 'TitleScene' })
  }

  create() {
    this.selectedIndex = 0
    this.menuTexts = []

    // Starry background
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH)
      const y = Phaser.Math.Between(0, GAME_HEIGHT * 0.7)
      const size = Phaser.Math.FloatBetween(1, 2.5)
      this.add.circle(x, y, size, 0xffffff, Phaser.Math.FloatBetween(0.3, 1))
    }

    // Desert silhouette (simple rects)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 60, GAME_WIDTH, 120, 0x2c1810)
    // Dune shapes
    this.add.ellipse(80, GAME_HEIGHT - 80, 180, 80, 0x3d2415)
    this.add.ellipse(300, GAME_HEIGHT - 70, 220, 70, 0x3d2415)

    // Title
    this.add.text(GAME_WIDTH / 2, 120, 'THE BOOK\nOF MORMON', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#ffe066',
      align: 'center',
      stroke: '#8b6914',
      strokeThickness: 4,
    }).setOrigin(0.5)

    this.add.text(GAME_WIDTH / 2, 210, 'Chapter I: Nephi', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#ccaa44',
    }).setOrigin(0.5)

    // Menu
    MENU_ITEMS.forEach((label, i) => {
      const t = this.add.text(GAME_WIDTH / 2, 310 + i * 52, label, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#ffffff',
        padding: { x: 20, y: 10 },
      }).setOrigin(0.5).setInteractive()

      t.on('pointerdown', () => this.selectItem(i))
      t.on('pointerover', () => { this.selectedIndex = i; this.refreshMenu() })
      this.menuTexts.push(t)
    })

    this.refreshMenu()

    // Keyboard
    this.input.keyboard!.on('keydown-ENTER', this.confirmSelection, this)
    this.input.keyboard!.on('keydown-SPACE', this.confirmSelection, this)
    this.input.keyboard!.on('keydown-UP', () => { this.selectedIndex = (this.selectedIndex - 1 + MENU_ITEMS.length) % MENU_ITEMS.length; this.refreshMenu() })
    this.input.keyboard!.on('keydown-DOWN', () => { this.selectedIndex = (this.selectedIndex + 1) % MENU_ITEMS.length; this.refreshMenu() })

    // Flicker on title text
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 30, 'TAP TO SELECT', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#666666',
    }).setOrigin(0.5)
  }

  private refreshMenu() {
    this.menuTexts.forEach((t, i) => {
      const selected = i === this.selectedIndex
      t.setColor(selected ? '#ffe066' : '#aaaaaa')
      t.setText((selected ? '► ' : '  ') + MENU_ITEMS[i])
    })
  }

  private selectItem(index: number) {
    this.selectedIndex = index
    this.confirmSelection()
  }

  private confirmSelection = () => {
    const choice = MENU_ITEMS[this.selectedIndex] as MenuItem
    if (choice === 'Start') {
      this.scene.start('CutScene0_Opening')
    } else {
      this.scene.start('LevelSelectScene')
    }
  }
}
