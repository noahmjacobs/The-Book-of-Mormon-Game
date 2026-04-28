import Phaser from 'phaser'

export interface JoystickState {
  x: number  // -1 to 1
  y: number  // -1 to 1
  active: boolean
}

export interface ButtonState {
  a: boolean
  b: boolean
  x: boolean
  y: boolean
  [key: string]: boolean
}

export class MobileControls {
  private scene: Phaser.Scene
  joystick: JoystickState = { x: 0, y: 0, active: false }
  buttons: ButtonState = { a: false, b: false, x: false, y: false }

  private joystickBase!: Phaser.GameObjects.Arc
  private joystickThumb!: Phaser.GameObjects.Arc
  private joystickCenter = { x: 0, y: 0 }
  private joystickRadius = 50
  private joystickPointerId: number | null = null

  private buttonObjects: Map<string, Phaser.GameObjects.Arc> = new Map()
  private container!: Phaser.GameObjects.Container

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  create(buttonCount: 2 | 3 | 4 = 2) {
    const { width, height } = this.scene.scale
    const bottomY = height - 100

    // Joystick (left side)
    const jx = 85
    const jy = bottomY
    this.joystickCenter = { x: jx, y: jy }

    this.joystickBase = this.scene.add.circle(jx, jy, this.joystickRadius, 0xffffff, 0.15)
    this.joystickBase.setStrokeStyle(2, 0xffffff, 0.4)
    this.joystickThumb = this.scene.add.circle(jx, jy, 22, 0xffffff, 0.35)
    this.joystickThumb.setStrokeStyle(2, 0xffffff, 0.7)

    // Action buttons (right side, grid layout)
    const buttonDefs = [
      { key: 'a', label: 'A', color: 0xe74c3c },
      { key: 'b', label: 'B', color: 0x2ecc71 },
      { key: 'x', label: 'X', color: 0x3498db },
      { key: 'y', label: 'Y', color: 0xf39c12 },
    ].slice(0, buttonCount)

    const btnRadius = 24
    const offsets = [
      { dx: 0, dy: -55 },   // A (top)
      { dx: 55, dy: 0 },    // B (right)
      { dx: -55, dy: 0 },   // X (left)
      { dx: 0, dy: 55 },    // Y (bottom)
    ]
    const btnCenterX = width - 95
    const btnCenterY = bottomY

    buttonDefs.forEach((def, i) => {
      const bx = btnCenterX + offsets[i].dx
      const by = btnCenterY + offsets[i].dy
      const circle = this.scene.add.circle(bx, by, btnRadius, def.color, 0.4)
      circle.setStrokeStyle(2, def.color, 0.9)
      const label = this.scene.add.text(bx, by, def.label, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#ffffff',
      }).setOrigin(0.5)
      this.buttonObjects.set(def.key, circle)

      circle.setInteractive()
      circle.on('pointerdown', () => {
        this.buttons[def.key] = true
        circle.setAlpha(0.9)
      })
      circle.on('pointerup', () => {
        this.buttons[def.key] = false
        circle.setAlpha(0.4)
      })
      circle.on('pointerout', () => {
        this.buttons[def.key] = false
        circle.setAlpha(0.4)
      })

      this.container = this.scene.add.container(0, 0, [circle, label])
    })

    // Joystick touch handling via scene input
    this.scene.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (ptr.x < this.scene.scale.width / 2) {
        this.joystickPointerId = ptr.id
        this.joystick.active = true
        this.updateJoystick(ptr.x, ptr.y)
      }
    })
    this.scene.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (ptr.id === this.joystickPointerId) {
        this.updateJoystick(ptr.x, ptr.y)
      }
    })
    this.scene.input.on('pointerup', (ptr: Phaser.Input.Pointer) => {
      if (ptr.id === this.joystickPointerId) {
        this.joystickPointerId = null
        this.joystick = { x: 0, y: 0, active: false }
        this.joystickThumb.setPosition(this.joystickCenter.x, this.joystickCenter.y)
      }
    })

    // Set depth so controls are always on top
    this.joystickBase.setDepth(50)
    this.joystickThumb.setDepth(51)
  }

  private updateJoystick(px: number, py: number) {
    const dx = px - this.joystickCenter.x
    const dy = py - this.joystickCenter.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    const clamped = Math.min(dist, this.joystickRadius)
    const angle = Math.atan2(dy, dx)

    const tx = this.joystickCenter.x + Math.cos(angle) * clamped
    const ty = this.joystickCenter.y + Math.sin(angle) * clamped
    this.joystickThumb.setPosition(tx, ty)

    this.joystick.x = Math.cos(angle) * (clamped / this.joystickRadius)
    this.joystick.y = Math.sin(angle) * (clamped / this.joystickRadius)
  }

  getSpeed(baseSpeed: number) {
    return {
      vx: this.joystick.x * baseSpeed,
      vy: this.joystick.y * baseSpeed,
    }
  }

  destroy() {
    this.joystickBase?.destroy()
    this.joystickThumb?.destroy()
    this.buttonObjects.forEach(b => b.destroy())
    this.container?.destroy()
  }
}
