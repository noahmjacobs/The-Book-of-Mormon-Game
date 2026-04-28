import Phaser from 'phaser'
import { MobileControls } from '../../systems/MobileControls'
import { HUD } from '../../systems/HUD'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

const PLAYER_SPEED = 150
const BOSS_SPEED = 60

interface Boss {
  body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  rect: Phaser.GameObjects.Rectangle
  label: Phaser.GameObjects.Text
  hp: number
  hpBar: Phaser.GameObjects.Rectangle
  hpBg: Phaser.GameObjects.Rectangle
  attackTimer: Phaser.Time.TimerEvent
}

export class Scene2_BossFight_Brothers extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private playerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private bosses: Boss[] = []
  private controls!: MobileControls
  private hud!: HUD
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private attackKey!: Phaser.Input.Keyboard.Key
  private invincible = false
  private scriptedEnd = false

  constructor() {
    super({ key: 'Scene2_BossFight_Brothers' })
  }

  create() {
    this.scriptedEnd = false
    this.bosses = []

    // Cave background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1a0f08)
    // Rock formations
    const rockPositions = [30, 330, 60, 300, 180]
    rockPositions.forEach((x, i) => {
      this.add.ellipse(x, 80 + i * 120, 70, 40, 0x2c1a0e)
    })

    // Player
    this.playerBody = this.physics.add.image(GAME_WIDTH / 2, GAME_HEIGHT - 100, '__DEFAULT').setVisible(false)
    this.playerBody.setCollideWorldBounds(true)
    this.playerBody.body.setSize(28, 44)
    this.player = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 100, 28, 44, 0x3498db)
    this.player.setStrokeStyle(2, 0x85c1e9)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 130, 'NEPHI', { fontFamily: 'monospace', fontSize: '8px', color: '#85c1e9' }).setOrigin(0.5)

    // Spawn bosses: Laman and Lemuel
    this.spawnBoss(90, 160, 0xc0392b, 'LAMAN', 0)
    this.spawnBoss(270, 160, 0x922b21, 'LEMUEL', 1)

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
    this.attackKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE)

    this.hud = new HUD(this, 3)
    this.hud.create()

    this.add.text(GAME_WIDTH / 2, 20, 'Boss Fight — Laman & Lemuel', { fontFamily: 'monospace', fontSize: '11px', color: '#ff6b6b' }).setOrigin(0.5)
    this.add.text(GAME_WIDTH / 2, 36, '[1] or A button to attack nearby', { fontFamily: 'monospace', fontSize: '9px', color: '#888888' }).setOrigin(0.5)

    // Mobile attack
    this.controls.buttons.a = false
  }

  update() {
    if (this.scriptedEnd) return
    this.syncPlayer()
    this.movePlayer()
    this.updateBosses()
    this.checkAttack()
    this.checkScriptedEnd()
  }

  private spawnBoss(x: number, y: number, color: number, name: string, index: number) {
    const body = this.physics.add.image(x, y, '__DEFAULT').setVisible(false)
    body.body.setSize(36, 52)
    const rect = this.add.rectangle(x, y, 36, 52, color)
    rect.setStrokeStyle(2, 0xff6b6b)
    const label = this.add.text(x, y - 38, name, { fontFamily: 'monospace', fontSize: '9px', color: '#ff6b6b' }).setOrigin(0.5)

    const hpBg = this.add.rectangle(GAME_WIDTH / 2 + (index - 0.5) * 120, GAME_HEIGHT - 40, 80, 10, 0x333333)
    const hpBar = this.add.rectangle(GAME_WIDTH / 2 + (index - 0.5) * 120, GAME_HEIGHT - 40, 80, 10, color)
    hpBar.setStrokeStyle(1, 0xffffff)
    this.add.text(GAME_WIDTH / 2 + (index - 0.5) * 120, GAME_HEIGHT - 52, name, { fontFamily: 'monospace', fontSize: '8px', color: '#aaaaaa' }).setOrigin(0.5)

    const attackTimer = this.time.addEvent({
      delay: 2000 + index * 500,
      callback: () => this.bossAttack(boss),
      loop: true,
    })

    const boss: Boss = { body, rect, label, hp: 6, hpBar, hpBg, attackTimer }
    this.bosses.push(boss)
  }

  private bossAttack(boss: Boss) {
    if (this.invincible || this.scriptedEnd) return
    const dist = Phaser.Math.Distance.Between(boss.body.x, boss.body.y, this.playerBody.x, this.playerBody.y)
    if (dist < 80) {
      const hp = this.hud.takeDamage(1)
      this.flashDamage()
      if (hp <= 0) this.scene.restart()
    }
  }

  private checkAttack() {
    const pressed = Phaser.Input.Keyboard.JustDown(this.attackKey) || this.controls.buttons.a
    if (!pressed) return
    this.bosses.forEach(boss => {
      if (boss.hp <= 0) return
      const dist = Phaser.Math.Distance.Between(boss.body.x, boss.body.y, this.playerBody.x, this.playerBody.y)
      if (dist < 70) {
        boss.hp--
        boss.hpBar.setScale(boss.hp / 6, 1)
        boss.rect.setAlpha(0.5)
        this.time.delayedCall(120, () => boss.rect.setAlpha(1))
      }
    })
  }

  private checkScriptedEnd() {
    const allDefeated = this.bosses.every(b => b.hp <= 0)
    if (allDefeated) {
      this.scriptedEnd = true
      this.bosses.forEach(b => {
        b.attackTimer.destroy()
        b.body.setVelocity(0, 0)
      })
      // Scripted twist: brothers rally and overpower Nephi
      this.time.delayedCall(500, () => {
        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, 'The brothers rally!\n...And overpower Nephi.', {
          fontFamily: 'monospace', fontSize: '13px', color: '#ff6b6b', align: 'center',
        }).setOrigin(0.5)
        this.time.delayedCall(2000, () => this.scene.start('CutScene2_Angel'))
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

  private updateBosses() {
    this.bosses.forEach(boss => {
      if (boss.hp <= 0) { boss.body.setVelocity(0, 0); return }
      const angle = Phaser.Math.Angle.Between(boss.body.x, boss.body.y, this.playerBody.x, this.playerBody.y)
      boss.body.setVelocity(Math.cos(angle) * BOSS_SPEED, Math.sin(angle) * BOSS_SPEED)
      boss.rect.setPosition(boss.body.x, boss.body.y)
      boss.label.setPosition(boss.body.x, boss.body.y - 38)
    })
  }

  private syncPlayer() {
    this.player.setPosition(this.playerBody.x, this.playerBody.y)
  }

  private flashDamage() {
    if (this.invincible) return
    this.invincible = true
    this.player.setAlpha(0.3)
    this.time.delayedCall(1000, () => { this.invincible = false; this.player.setAlpha(1) })
  }
}
