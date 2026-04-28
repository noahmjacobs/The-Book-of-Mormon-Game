import Phaser from 'phaser'
import { MobileControls } from '../../systems/MobileControls'
import { HUD } from '../../systems/HUD'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

const PLAYER_SPEED = 145
const ENEMY_SPEED = 60
const TREES_NEEDED = 6

export class Scene6_BoatBuilding extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private playerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private controls!: MobileControls
  private hud!: HUD
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private actionKey!: Phaser.Input.Keyboard.Key
  private lightningKey!: Phaser.Input.Keyboard.Key
  private trees: Phaser.GameObjects.Rectangle[] = []
  private logs: Array<{ rect: Phaser.GameObjects.Rectangle; delivered: boolean }> = []
  private logsDelivered = 0
  private carryingLog = false
  private boat!: Phaser.GameObjects.Rectangle
  private boatZone!: Phaser.Geom.Rectangle
  private phase: 'collect' | 'boss' = 'collect'
  private enemies: Array<{ body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody; rect: Phaser.GameObjects.Rectangle; hp: number }> = []
  private invincible = false
  private done = false
  private progressText!: Phaser.GameObjects.Text
  private lightningCooldown = false

  constructor() {
    super({ key: 'Scene6_BoatBuilding' })
  }

  create() {
    this.phase = 'collect'
    this.logsDelivered = 0
    this.carryingLog = false
    this.trees = []
    this.logs = []
    this.enemies = []
    this.invincible = false
    this.done = false
    this.lightningCooldown = false

    // Tropical beach
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 3, GAME_WIDTH, GAME_HEIGHT * 0.67, 0x228b22)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 80, GAME_WIDTH, 160, 0x1a6b9a)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 160, GAME_WIDTH, 30, 0xf4e19c)

    // Boat skeleton (construction site)
    this.boat = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 180, 100, 40, 0x5c3d11)
    this.boat.setStrokeStyle(2, 0x8b6914)
    this.boatZone = new Phaser.Geom.Rectangle(GAME_WIDTH / 2 - 50, GAME_HEIGHT - 200, 100, 40)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 196, 'BOAT', { fontFamily: 'monospace', fontSize: '9px', color: '#ffe066' }).setOrigin(0.5)

    // Trees to chop
    const treePositions = [
      { x: 50, y: 140 }, { x: 130, y: 200 }, { x: 60, y: 300 },
      { x: 290, y: 160 }, { x: 310, y: 280 }, { x: 200, y: 100 },
    ]
    treePositions.forEach(p => {
      const trunk = this.add.rectangle(p.x, p.y, 14, 50, 0x5c3d11)
      trunk.setStrokeStyle(1, 0x8b6914)
      this.add.ellipse(p.x, p.y - 30, 40, 40, 0x228b22).setStrokeStyle(2, 0x1a6b1a)
      this.trees.push(trunk)
    })

    // Player
    this.playerBody = this.physics.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, '__DEFAULT').setVisible(false)
    this.playerBody.setCollideWorldBounds(true)
    this.playerBody.body.setSize(26, 42)
    this.player = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 26, 42, 0x3498db)
    this.player.setStrokeStyle(2, 0x85c1e9)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 32, 'NEPHI', { fontFamily: 'monospace', fontSize: '8px', color: '#85c1e9' }).setOrigin(0.5)

    this.controls = new MobileControls(this)
    this.controls.create(4)
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }
    this.actionKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE)
    this.lightningKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO)

    this.hud = new HUD(this, 5)
    this.hud.create()

    this.progressText = this.add.text(GAME_WIDTH / 2, 20, '', { fontFamily: 'monospace', fontSize: '11px', color: '#ffe066' }).setOrigin(0.5)
    this.updateProgressText()
    this.add.text(GAME_WIDTH / 2, 34, '[1] Chop/Pick up  [2] Lightning (boss phase)', { fontFamily: 'monospace', fontSize: '8px', color: '#888888' }).setOrigin(0.5)
  }

  update() {
    if (this.done) return
    this.syncPlayer()
    this.movePlayer()
    if (this.phase === 'collect') {
      this.checkChop()
      this.checkDropOff()
    } else {
      this.checkLightning()
      this.updateEnemies()
      this.checkEnemyDamage()
      this.checkBossWin()
    }
  }

  private checkChop() {
    if (!Phaser.Input.Keyboard.JustDown(this.actionKey) && !this.controls.buttons.a) return
    if (this.carryingLog) {
      // Drop log at boat
      this.checkDropOff()
      return
    }
    // Check near a tree
    this.trees.forEach((tree) => {
      if (!tree.visible) return
      const dist = Phaser.Math.Distance.Between(this.playerBody.x, this.playerBody.y, tree.x, tree.y)
      if (dist < 50) {
        tree.setVisible(false)
        const log = this.add.rectangle(this.playerBody.x, this.playerBody.y - 20, 18, 10, 0x8b4513)
        log.setStrokeStyle(1, 0xc0895a)
        this.logs.push({ rect: log, delivered: false })
        this.carryingLog = true
      }
    })
  }

  private checkDropOff() {
    if (!this.carryingLog) return
    const px = this.playerBody.x, py = this.playerBody.y
    if (Phaser.Geom.Rectangle.Contains(this.boatZone, px, py)) {
      this.carryingLog = false
      this.logsDelivered++
      this.logs[this.logs.length - 1].delivered = true
      this.logs[this.logs.length - 1].rect.setPosition(this.boat.x + Phaser.Math.Between(-30, 30), this.boat.y)
      this.updateProgressText()
      if (this.logsDelivered >= TREES_NEEDED) {
        this.startBossPhase()
      }
    }
  }

  private updateProgressText() {
    this.progressText.setText(
      this.phase === 'collect'
        ? `Logs delivered: ${this.logsDelivered} / ${TREES_NEEDED}`
        : 'Drive off the brothers!'
    )
  }

  private startBossPhase() {
    this.phase = 'boss'
    this.updateProgressText()
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, 'THE BROTHERS ARRIVE!\nUse lightning [2]!', {
      fontFamily: 'monospace', fontSize: '14px', color: '#ff6b6b', align: 'center',
    }).setOrigin(0.5).setDepth(90)

    const bossData = [
      { x: 60, y: 200, name: 'LAMAN' },
      { x: 300, y: 200, name: 'LEMUEL' },
    ]
    bossData.forEach(b => {
      const body = this.physics.add.image(b.x, b.y, '__DEFAULT').setVisible(false)
      body.body.setSize(34, 50)
      const rect = this.add.rectangle(b.x, b.y, 34, 50, 0xc0392b)
      rect.setStrokeStyle(2, 0xff6b6b)
      this.add.text(b.x, b.y - 38, b.name, { fontFamily: 'monospace', fontSize: '9px', color: '#ff6b6b' }).setOrigin(0.5)
      this.enemies.push({ body, rect, hp: 6 })
    })
  }

  private checkLightning() {
    if (this.lightningCooldown) return
    if (!Phaser.Input.Keyboard.JustDown(this.lightningKey) && !this.controls.buttons.b) return
    this.lightningCooldown = true
    this.time.delayedCall(1500, () => { this.lightningCooldown = false })

    this.enemies.forEach(e => {
      if (e.hp <= 0) return
      const bolt = this.add.rectangle(e.body.x, e.body.y, 8, 80, 0xffff00, 0.9)
      bolt.setDepth(80)
      this.time.delayedCall(200, () => bolt.destroy())
      e.hp -= 2
      if (e.hp <= 0) { e.rect.setFillStyle(0x444444); e.body.setVelocity(0, 0) }
    })
  }

  private checkEnemyDamage() {
    if (this.invincible) return
    this.enemies.forEach(e => {
      if (e.hp <= 0) return
      const dist = Phaser.Math.Distance.Between(e.body.x, e.body.y, this.playerBody.x, this.playerBody.y)
      if (dist < 40) {
        const hp = this.hud.takeDamage(1)
        this.invincible = true
        this.player.setAlpha(0.3)
        this.time.delayedCall(1000, () => { this.invincible = false; this.player.setAlpha(1) })
        if (hp <= 0) this.scene.restart()
      }
    })
  }

  private checkBossWin() {
    if (this.enemies.length > 0 && this.enemies.every(e => e.hp <= 0)) {
      this.done = true
      this.time.delayedCall(600, () => this.scene.start('CutSceneFinal'))
    }
  }

  private updateEnemies() {
    this.enemies.forEach(e => {
      if (e.hp <= 0) return
      const angle = Phaser.Math.Angle.Between(e.body.x, e.body.y, this.playerBody.x, this.playerBody.y)
      e.body.setVelocity(Math.cos(angle) * ENEMY_SPEED, Math.sin(angle) * ENEMY_SPEED)
      e.rect.setPosition(e.body.x, e.body.y)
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
    if (this.carryingLog && this.logs.length > 0) {
      const last = this.logs[this.logs.length - 1]
      if (!last.delivered) last.rect.setPosition(this.playerBody.x, this.playerBody.y - 28)
    }
  }

  private syncPlayer() {
    this.player.setPosition(this.playerBody.x, this.playerBody.y)
  }
}
