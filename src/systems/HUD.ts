import Phaser from 'phaser'

export class HUD {
  private scene: Phaser.Scene
  private hearts: Phaser.GameObjects.Rectangle[] = []
  private maxHearts: number
  private currentHearts: number

  private readonly HEART_SIZE = 18
  private readonly HEART_GAP = 6
  private readonly HEART_X = 12
  private readonly HEART_Y = 12
  private readonly COLOR_FULL = 0xe74c3c
  private readonly COLOR_EMPTY = 0x555555

  constructor(scene: Phaser.Scene, maxHearts = 3) {
    this.scene = scene
    this.maxHearts = maxHearts
    this.currentHearts = maxHearts
  }

  create() {
    for (let i = 0; i < this.maxHearts; i++) {
      const x = this.HEART_X + i * (this.HEART_SIZE + this.HEART_GAP) + this.HEART_SIZE / 2
      const y = this.HEART_Y + this.HEART_SIZE / 2
      const heart = this.scene.add.rectangle(x, y, this.HEART_SIZE, this.HEART_SIZE, this.COLOR_FULL)
      heart.setStrokeStyle(1, 0xff6b6b)
      heart.setDepth(100)
      heart.setScrollFactor(0)
      this.hearts.push(heart)
    }
  }

  setHealth(current: number) {
    this.currentHearts = Phaser.Math.Clamp(current, 0, this.maxHearts)
    this.hearts.forEach((heart, i) => {
      heart.setFillStyle(i < this.currentHearts ? this.COLOR_FULL : this.COLOR_EMPTY)
    })
  }

  takeDamage(amount = 1) {
    this.setHealth(this.currentHearts - amount)
    return this.currentHearts
  }

  heal(amount = 1) {
    this.setHealth(this.currentHearts + amount)
  }

  isDead() {
    return this.currentHearts <= 0
  }

  getHealth() {
    return this.currentHearts
  }
}
