import Phaser from 'phaser'
import { MobileControls } from '../../systems/MobileControls'
import { CutsceneSystem } from '../../systems/CutsceneSystem'
import { GAME_WIDTH, GAME_HEIGHT } from '../../game'

const DEER_SPEED = 120
const ARROW_SPEED = 300
const MAX_SHOTS = 3

export class Scene5_DeerHunt extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private playerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private deer!: Phaser.GameObjects.Rectangle
  private deerBody!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  private arrows: Phaser.GameObjects.Rectangle[] = []
  private arrowBodies: Phaser.Types.Physics.Arcade.ImageWithDynamicBody[] = []
  private controls!: MobileControls
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private shootKey!: Phaser.Input.Keyboard.Key
  private shotsLeft = MAX_SHOTS
  private shotTexts: Phaser.GameObjects.Text[] = []
  private deerHit = false
  private done = false
  private deerChangeTimer!: Phaser.Time.TimerEvent

  constructor() {
    super({ key: 'Scene5_DeerHunt' })
  }

  create() {
    this.shotsLeft = MAX_SHOTS
    this.deerHit = false
    this.done = false
    this.arrows = []
    this.arrowBodies = []

    // Desert daytime
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xd4a017)
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 40, GAME_WIDTH, 80, 0xa08000)
    for (let i = 0; i < 8; i++) {
      this.add.ellipse(Phaser.Math.Between(10, GAME_WIDTH - 10), Phaser.Math.Between(100, GAME_HEIGHT - 80), Phaser.Math.Between(20, 60), 15, 0x8b7500)
    }

    // Player
    this.playerBody = this.physics.add.image(GAME_WIDTH / 2, GAME_HEIGHT - 120, '__DEFAULT').setVisible(false)
    this.playerBody.setCollideWorldBounds(true)
    this.playerBody.body.setSize(24, 40)
    this.player = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 120, 24, 40, 0x3498db)
    this.player.setStrokeStyle(2, 0x85c1e9)
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 148, 'NEPHI', { fontFamily: 'monospace', fontSize: '8px', color: '#85c1e9' }).setOrigin(0.5)

    // Deer
    this.deerBody = this.physics.add.image(180, 200, '__DEFAULT').setVisible(false)
    this.deerBody.body.setSize(32, 28)
    this.deer = this.add.rectangle(180, 200, 32, 28, 0xa0522d)
    this.deer.setStrokeStyle(2, 0xd2691e)
    this.add.text(180, 176, 'DEER', { fontFamily: 'monospace', fontSize: '8px', color: '#d2691e' }).setOrigin(0.5)

    // Deer randomly changes direction
    this.deerChangeTimer = this.time.addEvent({
      delay: 800,
      callback: this.changeDeerDir,
      callbackScope: this,
      loop: true,
    })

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
    this.shootKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE)

    // Shot counter UI
    this.add.text(GAME_WIDTH / 2, 20, 'Scene 5 — Deer Hunt', { fontFamily: 'monospace', fontSize: '11px', color: '#ffffff' }).setOrigin(0.5)
    this.add.text(GAME_WIDTH / 2, 34, '[1] or A to shoot', { fontFamily: 'monospace', fontSize: '9px', color: '#888888' }).setOrigin(0.5)
    this.updateShotUI()
  }

  update() {
    if (this.done) return
    this.syncPlayer()
    this.movePlayer()
    this.moveDeer()
    this.updateArrows()
    this.checkShoot()
    this.checkArrowHit()
  }

  private changeDeerDir() {
    if (this.deerHit) return
    const speed = DEER_SPEED + Phaser.Math.Between(-30, 40)
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
    this.deerBody.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed)
    this.deerBody.setCollideWorldBounds(true)
  }

  private checkShoot() {
    const pressed = Phaser.Input.Keyboard.JustDown(this.shootKey) || this.controls.buttons.a
    if (!pressed || this.shotsLeft <= 0) return
    this.shotsLeft--
    this.updateShotUI()

    const angle = Phaser.Math.Angle.Between(this.playerBody.x, this.playerBody.y, this.deerBody.x, this.deerBody.y)
    const arrowBody = this.physics.add.image(this.playerBody.x, this.playerBody.y, '__DEFAULT').setVisible(false)
    arrowBody.body.setSize(6, 6)
    arrowBody.setVelocity(Math.cos(angle) * ARROW_SPEED, Math.sin(angle) * ARROW_SPEED)

    const arrow = this.add.rectangle(this.playerBody.x, this.playerBody.y, 16, 3, 0x8b4513)
    arrow.setRotation(angle)
    this.arrows.push(arrow)
    this.arrowBodies.push(arrowBody)

    if (this.shotsLeft === 0 && !this.deerHit) {
      this.time.delayedCall(2000, () => this.triggerMiss())
    }
  }

  private updateArrows() {
    this.arrowBodies.forEach((body, i) => {
      if (this.arrows[i]) this.arrows[i].setPosition(body.x, body.y)
    })
  }

  private checkArrowHit() {
    if (this.deerHit) return
    for (let i = 0; i < this.arrowBodies.length; i++) {
      const dist = Phaser.Math.Distance.Between(this.arrowBodies[i].x, this.arrowBodies[i].y, this.deerBody.x, this.deerBody.y)
      if (dist < 24) {
        this.deerHit = true
        this.triggerHit()
        break
      }
    }
  }

  private triggerHit() {
    this.done = true
    this.deerChangeTimer.destroy()
    this.deerBody.setVelocity(0, 0)
    this.deer.setFillStyle(0x888888)

    this.time.delayedCall(800, () => {
      // Gag: deer gets up and runs
      this.deer.setFillStyle(0xa0522d)
      this.deerBody.setVelocity(300, -100)
      this.add.text(this.deer.x, this.deer.y - 40, '...*gets up*', { fontFamily: 'monospace', fontSize: '10px', color: '#ffffff' })
      this.time.delayedCall(1200, () => this.triggerEnd())
    })
  }

  private triggerMiss() {
    if (this.done) return
    this.done = true
    this.deerChangeTimer.destroy()
    this.triggerEnd()
  }

  private triggerEnd() {
    const cutscene = new CutsceneSystem(this)
    cutscene.play([
      { speaker: 'Narrator', text: 'Nephi hits the deer! It falls. He walks over...' },
      { speaker: 'Narrator', text: '...and it gets up and sprints away.' },
      { speaker: 'Nephi', text: 'ARE YOU KIDDING ME.' },
      { speaker: 'Narrator', text: '*Nephi\'s bow snaps in half.*' },
      { speaker: 'Nephi', text: 'Fine. I\'ll make a new bow. From a straight stick. BY HAND.' },
      { speaker: 'Narrator', text: '*The family prays. The Lord guides them to food.*' },
      { speaker: 'Narrator', text: 'Spoiler: they find deer.' },
    ], () => {
      this.scene.start('Scene6_BoatBuilding')
    })
  }

  private moveDeer() {
    this.deer.setPosition(this.deerBody.x, this.deerBody.y)
  }

  private movePlayer() {
    const { vx, vy } = this.controls.getSpeed(140)
    let dx = vx, dy = vy
    if (this.cursors.left.isDown || this.wasd.left.isDown) dx = -140
    else if (this.cursors.right.isDown || this.wasd.right.isDown) dx = 140
    if (this.cursors.up.isDown || this.wasd.up.isDown) dy = -140
    else if (this.cursors.down.isDown || this.wasd.down.isDown) dy = 140
    this.playerBody.setVelocity(dx, dy)
  }

  private syncPlayer() {
    this.player.setPosition(this.playerBody.x, this.playerBody.y)
  }

  private updateShotUI() {
    this.shotTexts.forEach(t => t.destroy())
    this.shotTexts = []
    for (let i = 0; i < MAX_SHOTS; i++) {
      const t = this.add.text(GAME_WIDTH - 20 - i * 18, 14, '🏹', { fontSize: '13px' })
      t.setAlpha(i < this.shotsLeft ? 1 : 0.2)
      this.shotTexts.push(t)
    }
  }
}
