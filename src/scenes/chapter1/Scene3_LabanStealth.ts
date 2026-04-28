import Phaser from 'phaser'
import { MobileControls } from '../../systems/MobileControls'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

const PLAYER_SPEED = 110
const GUARD_SPEED = 55
const DETECTION_RADIUS = 90

interface Guard {
  body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  rect: Phaser.GameObjects.Rectangle
  torch: Phaser.GameObjects.Triangle
  dir: 1 | -1
  patrolMinX: number
  patrolMaxX: number
  patrolMinY: number
  patrolMaxY: number
  axis: 'x' | 'y'
}

export class Scene3_LabanStealth extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private playerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private guards: Guard[] = []
  private controls!: MobileControls
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private detectedText!: Phaser.GameObjects.Text
  private endReached = false
  private labanRect!: Phaser.GameObjects.Rectangle

  constructor() {
    super({ key: 'Scene3_LabanStealth' })
  }

  create() {
    this.endReached = false
    this.guards = []

    // Dark nighttime interior
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05050f)

    // Wall/room outlines
    const rooms = [
      { x: GAME_WIDTH / 2, y: 100, w: GAME_WIDTH - 20, h: 60 },
      { x: 80, y: 250, w: 120, h: 80 },
      { x: 280, y: 280, w: 120, h: 80 },
      { x: GAME_WIDTH / 2, y: 420, w: GAME_WIDTH - 40, h: 60 },
    ]
    rooms.forEach(r => {
      const rect = this.add.rectangle(r.x, r.y, r.w, r.h, 0x0a0a1a)
      rect.setStrokeStyle(1, 0x333355)
    })

    // Torch lights (decorative)
    const torchPositions = [{ x: 40, y: 160 }, { x: 320, y: 200 }, { x: 160, y: 350 }, { x: 280, y: 470 }]
    torchPositions.forEach(t => {
      const light = this.add.circle(t.x, t.y, 30, 0xff8800, 0.1)
      this.tweens.add({ targets: light, alpha: 0.2, duration: 600 + Math.random() * 400, yoyo: true, repeat: -1 })
      this.add.rectangle(t.x, t.y, 6, 14, 0x8b4513)
      this.add.circle(t.x, t.y - 10, 5, 0xffa500)
    })

    // Laban passed out at the bottom
    this.labanRect = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 80, 36, 20, 0x8b0000)
    this.labanRect.setStrokeStyle(1, 0xff0000)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 96, 'LABAN 💤', { fontFamily: 'monospace', fontSize: '9px', color: '#888888' }).setOrigin(0.5)
    const sword = this.add.rectangle(GAME_WIDTH / 2 + 30, GAME_HEIGHT - 80, 4, 24, 0xaaaaaa)
    sword.setStrokeStyle(1, 0xffffff)

    // Player
    this.playerBody = this.physics.add.image(GAME_WIDTH / 2, 80, '__DEFAULT').setVisible(false)
    this.playerBody.setCollideWorldBounds(true)
    this.playerBody.body.setSize(24, 36)
    this.player = this.add.rectangle(GAME_WIDTH / 2, 80, 24, 36, 0x3498db)
    this.player.setStrokeStyle(2, 0x85c1e9)
    this.add.text(GAME_WIDTH / 2, 56, 'NEPHI', { fontFamily: 'monospace', fontSize: '8px', color: '#85c1e9' }).setOrigin(0.5)

    // Guards
    this.spawnGuard(100, 200, 60, 200, 'x')
    this.spawnGuard(250, 320, 100, 320, 'x')
    this.spawnGuard(180, 300, 180, 480, 'y')

    // Controls
    this.controls = new MobileControls(this)
    this.controls.create(2)
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }

    this.detectedText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, '⚠ DETECTED!', {
      fontFamily: 'monospace', fontSize: '20px', color: '#ff0000',
    }).setOrigin(0.5).setAlpha(0).setDepth(200)

    this.add.text(GAME_WIDTH / 2, 20, 'Scene 3 — Laban\'s House', { fontFamily: 'monospace', fontSize: '10px', color: '#333366' }).setOrigin(0.5)
    this.add.text(GAME_WIDTH / 2, 34, 'Avoid the guards. Reach Laban.', { fontFamily: 'monospace', fontSize: '9px', color: '#333355' }).setOrigin(0.5)
  }

  update() {
    if (this.endReached) return
    this.syncPlayer()
    this.movePlayer()
    this.updateGuards()
    this.checkDetection()
    this.checkGoal()
  }

  private spawnGuard(startX: number, startY: number, minV: number, maxV: number, axis: 'x' | 'y') {
    const body = this.physics.add.image(startX, startY, '__DEFAULT').setVisible(false)
    body.body.setSize(28, 40)
    const rect = this.add.rectangle(startX, startY, 28, 40, 0x555555)
    rect.setStrokeStyle(2, 0xffa500)
    const torch = this.add.triangle(startX, startY, 0, 0, -20, 50, 20, 50, 0xffa500, 0.3)

    this.guards.push({
      body,
      rect,
      torch,
      dir: 1,
      patrolMinX: axis === 'x' ? minV : startX - 10,
      patrolMaxX: axis === 'x' ? maxV : startX + 10,
      patrolMinY: axis === 'y' ? minV : startY - 10,
      patrolMaxY: axis === 'y' ? maxV : startY + 10,
      axis,
    })
  }

  private updateGuards() {
    this.guards.forEach(g => {
      if (g.axis === 'x') {
        g.body.setVelocityX(g.dir * GUARD_SPEED)
        g.body.setVelocityY(0)
        if (g.body.x >= g.patrolMaxX) g.dir = -1
        if (g.body.x <= g.patrolMinX) g.dir = 1
      } else {
        g.body.setVelocityY(g.dir * GUARD_SPEED)
        g.body.setVelocityX(0)
        if (g.body.y >= g.patrolMaxY) g.dir = -1
        if (g.body.y <= g.patrolMinY) g.dir = 1
      }
      g.rect.setPosition(g.body.x, g.body.y)
      // Orient torch in movement direction
      const angle = g.axis === 'x' ? (g.dir > 0 ? 0 : Math.PI) : (g.dir > 0 ? Math.PI / 2 : -Math.PI / 2)
      g.torch.setPosition(g.body.x + Math.cos(angle) * 20, g.body.y + Math.sin(angle) * 20)
      g.torch.setRotation(angle - Math.PI / 2)
    })
  }

  private checkDetection() {
    for (const g of this.guards) {
      const dist = Phaser.Math.Distance.Between(g.body.x, g.body.y, this.playerBody.x, this.playerBody.y)
      if (dist < DETECTION_RADIUS) {
        this.triggerDetected()
        return
      }
    }
  }

  private triggerDetected() {
    this.endReached = true
    this.detectedText.setAlpha(1)
    this.tweens.add({
      targets: this.detectedText,
      alpha: 0,
      duration: 800,
      delay: 1000,
      onComplete: () => this.scene.restart(),
    })
  }

  private checkGoal() {
    const dist = Phaser.Math.Distance.Between(this.playerBody.x, this.playerBody.y, this.labanRect.x, this.labanRect.y)
    if (dist < 40) {
      this.endReached = true
      const cutscene = new CutsceneSystem(this)
      cutscene.play([
        { speaker: 'Spirit', text: 'Thou shouldst kill him, that the Lord\'s purposes may not be frustrated.' },
        { speaker: 'Nephi', text: '...Okay.' },
        { speaker: 'Narrator', text: '*Nephi takes Laban\'s sword... and then puts on his clothes.*' },
        { speaker: 'Nephi', text: 'If I wear his armor, no one will recognize me!' },
        { speaker: 'Narrator', text: '*Nephi now looks exactly like Laban — poorly.*' },
      ], () => {
        this.scene.start('CutScene3_PlatesAndZoram')
      })
    }
  }

  private movePlayer() {
    const { vx, vy } = this.controls.getSpeed(PLAYER_SPEED)
    let dx = vx, dy = vy
    if (this.cursors.left.isDown || this.wasd.left.isDown) dx = -PLAYER_SPEED
    else if (this.cursors.right.isDown || this.wasd.right.isDown) dx = PLAYER_SPEED
    if (this.cursors.up.isDown || this.wasd.up.isDown) dy = -PLAYER_SPEED
    else if (this.cursors.down.isDown || this.wasd.down.isDown) dy = PLAYER_SPEED
    this.playerBody.setVelocity(dx, dy)
  }

  private syncPlayer() {
    this.player.setPosition(this.playerBody.x, this.playerBody.y)
  }
}
