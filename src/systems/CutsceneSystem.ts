import Phaser from 'phaser'

export interface DialogueLine {
  speaker: string
  text: string
}

export class CutsceneSystem {
  private scene: Phaser.Scene
  private container!: Phaser.GameObjects.Container
  private bg!: Phaser.GameObjects.Rectangle
  private speakerText!: Phaser.GameObjects.Text
  private bodyText!: Phaser.GameObjects.Text
  private promptText!: Phaser.GameObjects.Text
  private lines: DialogueLine[] = []
  private currentIndex = 0
  private onComplete: () => void = () => {}
  private active = false

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  play(lines: DialogueLine[], onComplete: () => void) {
    this.lines = lines
    this.currentIndex = 0
    this.onComplete = onComplete
    this.active = true
    this.buildUI()
    this.showLine(0)
    this.scene.input.on('pointerdown', this.advance, this)
  }

  private buildUI() {
    const { width, height } = this.scene.scale
    const boxH = 160
    const boxY = height - boxH - 10
    const padding = 14

    this.bg = this.scene.add.rectangle(width / 2, boxY + boxH / 2, width - 20, boxH, 0x000000, 0.88)
    this.bg.setStrokeStyle(2, 0xffffff, 1)

    this.speakerText = this.scene.add.text(padding + 10, boxY + padding, '', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#ffe066',
    })

    this.bodyText = this.scene.add.text(padding + 10, boxY + padding + 22, '', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#ffffff',
      wordWrap: { width: width - 40 - padding * 2 },
    })

    this.promptText = this.scene.add.text(width - 30, boxY + boxH - 20, '▼', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#aaaaaa',
    })

    this.scene.tweens.add({
      targets: this.promptText,
      alpha: 0.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
    })

    this.container = this.scene.add.container(0, 0, [
      this.bg,
      this.speakerText,
      this.bodyText,
      this.promptText,
    ])
    this.container.setDepth(100)
  }

  private showLine(index: number) {
    const line = this.lines[index]
    this.speakerText.setText(line.speaker)
    this.bodyText.setText(line.text)
  }

  private advance = () => {
    if (!this.active) return
    this.currentIndex++
    if (this.currentIndex >= this.lines.length) {
      this.cleanup()
      this.onComplete()
    } else {
      this.showLine(this.currentIndex)
    }
  }

  private cleanup() {
    this.active = false
    this.scene.input.off('pointerdown', this.advance, this)
    this.container.destroy()
  }

  isActive() {
    return this.active
  }
}
