import Phaser from 'phaser'
import { MobileControls } from '../../systems/MobileControls'
import { HUD } from '../../systems/HUD'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

const PLAYER_SPEED = 160
const ENEMY_SPEED = 80
const SPAWN_INTERVAL = 2000

export class Scene1_FleeingJerusalem extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private playerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private enemies!: Phaser.Physics.Arcade.Group
  private exitZone!: Phaser.GameObjects.Rectangle
  private controls!: MobileControls
  private hud!: HUD
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private spawnTimer!: Phaser.Time.TimerEvent
  private invincible = false

  constructor() {
    super({ key: 'Scene1_FleeingJerusalem' })
  }

  create() {
    // Background — warm desert city
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xd4923a)

    // Market stalls (decorative)
    const stalls = [
      { x: 60, y: 200 }, { x: 290, y: 150 }, { x: 180, y: 350 },
      { x: 60, y: 480 }, { x: 300, y: 420 },
    ]
    stalls.forEach(s => {
      this.add.rectangle(s.x, s.y, 50, 30, 0x8b4513)
      this.add.rectangle(s.x, s.y - 20, 60, 12, 0xe74c3c)
    })

    // Exit zone at top
    this.exitZone = this.add.rectangle(GAME_WIDTH / 2, 30, GAME_WIDTH - 40, 24, 0x2ecc71, 0.6)
    this.add.text(GAME_WIDTH / 2, 30, '► ESCAPE ►', {
      fontFamily: 'monospace', fontSize: '11px', color: '#ffffff',
    }).setOrigin(0.5)

    // Player (Nephi) — blue rect
    this.playerBody = this.physics.add.image(GAME_WIDTH / 2, GAME_HEIGHT - 120, '__DEFAULT')
      .setVisible(false)
    this.playerBody.setCollideWorldBounds(true)
    this.playerBody.body.setSize(28, 44)

    this.player = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 120, 28, 44, 0x3498db)
    this.player.setStrokeStyle(2, 0x85c1e9)
    this.add.text(0, -30, 'NEPHI', {
      fontFamily: 'monospace', fontSize: '8px', color: '#85c1e9',
    }).setOrigin(0.5)

    // Enemies group
    this.enemies = this.physics.add.group()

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

    // HUD
    this.hud = new HUD(this, 3)
    this.hud.create()

    // Scene label
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 20, 'Scene 1 — Fleeing Jerusalem', {
      fontFamily: 'monospace', fontSize: '10px', color: '#00000066',
    }).setOrigin(0.5)

    this.spawnTimer = this.time.addEvent({
      delay: SPAWN_INTERVAL,
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true,
    })

    this.spawnEnemy()
  }

  update() {
    this.syncPlayerRect()
    this.movePlayer()
    this.moveEnemies()
    this.checkExit()
    this.checkEnemyCollisions()
  }

  private syncPlayerRect() {
    this.player.setPosition(this.playerBody.x, this.playerBody.y)
  }

  private movePlayer() {
    const { vx, vy } = this.controls.getSpeed(PLAYER_SPEED)
    let dx = vx
    let dy = vy

    if (this.cursors.left.isDown || this.wasd.left.isDown) dx = -PLAYER_SPEED
    else if (this.cursors.right.isDown || this.wasd.right.isDown) dx = PLAYER_SPEED
    if (this.cursors.up.isDown || this.wasd.up.isDown) dy = -PLAYER_SPEED
    else if (this.cursors.down.isDown || this.wasd.down.isDown) dy = PLAYER_SPEED

    this.playerBody.setVelocity(dx, dy)
  }

  private spawnEnemy() {
    const side = Phaser.Math.Between(0, 1)
    const x = side === 0 ? Phaser.Math.Between(20, GAME_WIDTH / 2 - 20) : Phaser.Math.Between(GAME_WIDTH / 2 + 20, GAME_WIDTH - 20)
    const y = GAME_HEIGHT - 40

    const body = this.physics.add.image(x, y, '__DEFAULT').setVisible(false)
    body.body.setSize(24, 36)

    const rect = this.add.rectangle(x, y, 24, 36, 0xe74c3c)
    rect.setStrokeStyle(2, 0xff6b6b)

    const label = this.add.text(x, y - 24, 'MOB', { fontFamily: 'monospace', fontSize: '8px', color: '#ff6b6b' }).setOrigin(0.5)

    this.enemies.add(body)
    ;(body as Phaser.Types.Physics.Arcade.ImageWithDynamicBody).setData('rect', rect)
    ;(body as Phaser.Types.Physics.Arcade.ImageWithDynamicBody).setData('label', label)
  }

  private moveEnemies() {
    this.enemies.getChildren().forEach(obj => {
      const enemy = obj as Phaser.Types.Physics.Arcade.ImageWithDynamicBody
      const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.playerBody.x, this.playerBody.y)
      enemy.setVelocity(Math.cos(angle) * ENEMY_SPEED, Math.sin(angle) * ENEMY_SPEED)
      const rect = enemy.getData('rect') as Phaser.GameObjects.Rectangle
      const label = enemy.getData('label') as Phaser.GameObjects.Text
      rect.setPosition(enemy.x, enemy.y)
      label.setPosition(enemy.x, enemy.y - 24)
    })
  }

  private checkExit() {
    const exitBounds = this.exitZone.getBounds()
    const playerBounds = new Phaser.Geom.Rectangle(
      this.playerBody.x - 14, this.playerBody.y - 22, 28, 44
    )
    if (Phaser.Geom.Rectangle.Overlaps(exitBounds, playerBounds)) {
      this.spawnTimer.destroy()
      this.scene.start('CutScene1_GoldOffer')
    }
  }

  private checkEnemyCollisions() {
    if (this.invincible) return
    this.enemies.getChildren().forEach(obj => {
      const enemy = obj as Phaser.Types.Physics.Arcade.ImageWithDynamicBody
      const dist = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.playerBody.x, this.playerBody.y)
      if (dist < 30) {
        const hp = this.hud.takeDamage(1)
        this.invincible = true
        this.player.setAlpha(0.4)
        this.time.delayedCall(1000, () => {
          this.invincible = false
          this.player.setAlpha(1)
        })
        if (hp <= 0) {
          this.scene.restart()
        }
      }
    })
  }
}
