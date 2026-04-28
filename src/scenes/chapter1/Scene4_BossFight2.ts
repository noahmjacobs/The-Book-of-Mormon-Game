import Phaser from 'phaser'
import { MobileControls } from '../../systems/MobileControls'
import { HUD } from '../../systems/HUD'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

const PLAYER_SPEED = 150
const ENEMY_SPEED = 65

export class Scene4_BossFight2 extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private playerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private enemies: Array<{ body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody; rect: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text; hp: number }> = []
  private controls!: MobileControls
  private hud!: HUD
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private attackKey!: Phaser.Input.Keyboard.Key
  private invincible = false
  private scriptedEnd = false
  private midCutscenePlayed = false

  constructor() {
    super({ key: 'Scene4_BossFight2' })
  }

  create() {
    this.scriptedEnd = false
    this.midCutscenePlayed = false
    this.enemies = []
    this.invincible = false

    // Wilderness background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x2c1a08)
    for (let i = 0; i < 12; i++) {
      this.add.ellipse(Phaser.Math.Between(10, GAME_WIDTH - 10), Phaser.Math.Between(50, GAME_HEIGHT - 100), Phaser.Math.Between(30, 80), 20, 0x3d2415)
    }

    // Player
    this.playerBody = this.physics.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, '__DEFAULT').setVisible(false)
    this.playerBody.setCollideWorldBounds(true)
    this.playerBody.body.setSize(28, 44)
    this.player = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 28, 44, 0x3498db)
    this.player.setStrokeStyle(2, 0x85c1e9)

    const names = ['LAMAN', 'LEMUEL', 'BROTHER\nIII']
    const positions = [{ x: 80, y: 150 }, { x: 280, y: 150 }, { x: GAME_WIDTH / 2, y: 100 }]
    const colors = [0xc0392b, 0x922b21, 0xa93226]
    names.forEach((name, i) => {
      const body = this.physics.add.image(positions[i].x, positions[i].y, '__DEFAULT').setVisible(false)
      body.body.setSize(32, 48)
      const rect = this.add.rectangle(positions[i].x, positions[i].y, 32, 48, colors[i])
      rect.setStrokeStyle(2, 0xff6b6b)
      const label = this.add.text(positions[i].x, positions[i].y - 38, name, { fontFamily: 'monospace', fontSize: '8px', color: '#ff6b6b', align: 'center' }).setOrigin(0.5)
      this.enemies.push({ body, rect, label, hp: 5 })
    })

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

    this.add.text(GAME_WIDTH / 2, 20, 'Scene 4 — Boss Fight II', { fontFamily: 'monospace', fontSize: '11px', color: '#ff6b6b' }).setOrigin(0.5)

    // Enemy attack loop
    this.time.addEvent({ delay: 1800, callback: this.enemyAttack, callbackScope: this, loop: true })
  }

  update() {
    if (this.scriptedEnd) return
    this.syncPlayer()
    this.movePlayer()
    this.updateEnemies()
    this.checkAttack()
    this.checkScriptedEnd()
    this.checkMidCutscene()
  }

  private enemyAttack() {
    if (this.invincible || this.scriptedEnd) return
    for (const e of this.enemies) {
      if (e.hp <= 0) continue
      const dist = Phaser.Math.Distance.Between(e.body.x, e.body.y, this.playerBody.x, this.playerBody.y)
      if (dist < 70) {
        const hp = this.hud.takeDamage(1)
        this.flashDamage()
        if (hp <= 0) this.scene.restart()
        break
      }
    }
  }

  private checkAttack() {
    if (!Phaser.Input.Keyboard.JustDown(this.attackKey) && !this.controls.buttons.a) return
    this.enemies.forEach(e => {
      if (e.hp <= 0) return
      const dist = Phaser.Math.Distance.Between(e.body.x, e.body.y, this.playerBody.x, this.playerBody.y)
      if (dist < 70) {
        e.hp--
        e.rect.setAlpha(0.4)
        this.time.delayedCall(100, () => e.rect.setAlpha(1))
      }
    })
  }

  private checkMidCutscene() {
    if (this.midCutscenePlayed) return
    const allAlmostDead = this.enemies.every(e => e.hp <= 2)
    if (allAlmostDead && this.enemies.some(e => e.hp > 0)) {
      this.midCutscenePlayed = true
      this.playerBody.setVelocity(0, 0)
      const cutscene = new CutsceneSystem(this)
      cutscene.play([
        { speaker: 'Narrator', text: 'The brothers, nearly beaten, summon their last strength and tie Nephi up!' },
        { speaker: 'Nephi', text: 'I... I cannot break free...' },
        { speaker: 'Narrator', text: '*Nephi prays. The ropes burst apart.*' },
        { speaker: 'Nephi', text: 'The Lord hath delivered me again!' },
      ], () => {
        this.hud.heal(2)
      })
    }
  }

  private checkScriptedEnd() {
    if (this.enemies.every(e => e.hp <= 0) && !this.scriptedEnd) {
      this.scriptedEnd = true
      this.time.delayedCall(600, () => this.scene.start('Scene5_DeerHunt'))
    }
  }

  private updateEnemies() {
    this.enemies.forEach(e => {
      if (e.hp <= 0) { e.body.setVelocity(0, 0); e.rect.setFillStyle(0x444444); return }
      const angle = Phaser.Math.Angle.Between(e.body.x, e.body.y, this.playerBody.x, this.playerBody.y)
      e.body.setVelocity(Math.cos(angle) * ENEMY_SPEED, Math.sin(angle) * ENEMY_SPEED)
      e.rect.setPosition(e.body.x, e.body.y)
      e.label.setPosition(e.body.x, e.body.y - 38)
    })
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

  private flashDamage() {
    if (this.invincible) return
    this.invincible = true
    this.player.setAlpha(0.3)
    this.time.delayedCall(1000, () => { this.invincible = false; this.player.setAlpha(1) })
  }
}
