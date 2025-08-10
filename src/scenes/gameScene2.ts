import * as Phaser from 'phaser';

export default class gameScene2 extends Phaser.Scene {
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  enterKey!: Phaser.Input.Keyboard.Key;
  escapeKey!: Phaser.Input.Keyboard.Key;
  waveTile!: Phaser.GameObjects.TileSprite;
  barrels!: Phaser.Physics.Arcade.Group;
  playerLight!: Phaser.GameObjects.Light;
  lighthouseLight!: Phaser.GameObjects.Light;
  timeElapsed: number = 0;

  playerShip!: Phaser.Physics.Arcade.Sprite;
  akane!: Phaser.GameObjects.Sprite;
  isJumping: boolean = false;
  damageCooldown: boolean = false;
  waterSplashSound!: Phaser.Sound.BaseSound;

  // HP 関連
  maxHP: number = 3;
  currentHP: number = 3;
  hpBarBg!: Phaser.GameObjects.Graphics;
  hpBar!: Phaser.GameObjects.Graphics;

  constructor() {
    super('gameScene2');
  }

  create() {
    this.lights.enable().setAmbientColor(0x555555);

    this.anims.create({
      key: 'explosion',
      frames: this.anims.generateFrameNumbers('explosion', { start: 0, end: 5 }),
      frameRate: 10,
      repeat: 0
    });

    this.add.image(0, 0, 'sea')
      .setOrigin(0, 0)
      .setDisplaySize(1024, 768)
      .setScale(0.73);

    const lighthouse = this.add.image(900, 460, 'lightHouse')
      .setOrigin(0.5, 0.5)
      .setScale(0.7)
      .setPipeline('Light2D');

    this.lighthouseLight = this.lights.addLight(
      lighthouse.x - 100,
      lighthouse.y - 150,
      300,
      0xffffcc,
      2
    );

    this.physics.world.setBounds(0, 0, 1024, 768);

    const ground = this.physics.add.staticGroup();
    ground.create(512, 700, 'maptile')
      .setDisplaySize(1024, 10)
      .refreshBody();

    this.playerShip = this.physics.add.sprite(100, 300, 'ship')
      .setOrigin(0, 0)
      .setScale(0.3)
      .setCollideWorldBounds(true)
      .setPipeline('Light2D');

    (this.playerShip.body as Phaser.Physics.Arcade.Body).setGravityY(500);
    (this.playerShip.body as Phaser.Physics.Arcade.Body).setBounce(0.3);

    this.akane = this.add.sprite(
      this.playerShip.x + 500,
      this.playerShip.y - 300,
      'akane_nata'
    ).setScale(0.17)
      .setPipeline('Light2D');
    this.akane.play('bunbun');

    this.waveTile = this.add.tileSprite(
      512, 700,
      1024, 80,
      'wave'
    ).setOrigin(0.5, 0.5).setScale(2).setDepth(10);

    this.physics.add.collider(this.playerShip, ground);

    this.playerLight = this.lights.addLight(
      this.playerShip.x + this.playerShip.width / 2,
      this.playerShip.y + this.playerShip.height / 2,
      150,
      0xffff66,
      1.0
    );

    this.barrels = this.physics.add.group();
    this.physics.add.overlap(this.playerShip, this.barrels, this.onPlayerHit, undefined, this);

    this.time.addEvent({
      delay: 5000,
      loop: true,
      callback: () => {
        const yPos = Phaser.Math.Between(640, 720);
        const barrel = this.barrels.create(1100, yPos, 'barrel')
          .setScale(0.1)
          .setVelocityX(-200)
          .setImmovable(true);

        (barrel.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        barrel.setDepth(5);
        barrel.checkWorldBounds = true;
        barrel.outOfBoundsKill = true;
      }
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.escapeKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    }

    this.waterSplashSound = this.sound.add('waterSplash', { volume: 0.2 });

    // HPバー作成
    this.createHPBar();
  }

  createHPBar() {
    const barWidth = 200;
    const barHeight = 20;

    this.hpBarBg = this.add.graphics();
    this.hpBarBg.fillStyle(0x000000, 0.5);
    this.hpBarBg.fillRect(20, 20, barWidth, barHeight);

    this.hpBar = this.add.graphics();
    this.updateHPBar();
  }

  updateHPBar() {
    const barWidth = 200;
    const barHeight = 20;
    const hpRatio = this.currentHP / this.maxHP;

    this.hpBar.clear();
    this.hpBar.fillStyle(0xff0000, 1);
    this.hpBar.fillRect(20, 20, barWidth * hpRatio, barHeight);
  }

  update(time: number, delta: number) {
    this.timeElapsed += delta / 1000;

    if (this.lighthouseLight) {
      this.lighthouseLight.intensity = 1.5 + Math.sin(this.timeElapsed * 2);
    }

    this.waveTile.tilePositionX += 2;

    const body = this.playerShip.body as Phaser.Physics.Arcade.Body;

    if (this.cursors.left?.isDown) {
      body.setAccelerationX(-300);
    } else if (this.cursors.right?.isDown) {
      body.setAccelerationX(300);
    } else {
      body.setAccelerationX(0);
      body.velocity.x *= 0.9;
    }

    if (this.cursors.up?.isDown && !this.isJumping) {
      this.playerShip.setVelocityY(-700);
      this.isJumping = true;
      this.waterSplashSound.play();
    }

    if (body.touching.down) {
      this.isJumping = false;
    }

    this.akane.x = this.playerShip.x + 200;
    this.akane.y = this.playerShip.y + 140;

    if (this.playerShip.width > 0 && this.playerShip.height > 0) {
      this.playerLight.x = this.playerShip.x + this.playerShip.displayWidth / 2;
      this.playerLight.y = this.playerShip.y + this.playerShip.displayHeight / 2;
    }

    if (this.input.keyboard && this.input.keyboard.checkDown(this.enterKey, 500)) {
      this.scene.start('akaneScene2');
    }
  }

  onPlayerHit(obj1: any, obj2: any) {
    const getGameObject = (obj: any): Phaser.GameObjects.GameObject | null => {
      if ('gameObject' in obj) return obj.gameObject;
      if ('tilemapLayer' in obj) return null;
      if ('body' in obj) return obj.body.gameObject ?? null;
      return obj;
    };

    const player = getGameObject(obj1) as Phaser.GameObjects.Sprite;
    const barrel = getGameObject(obj2) as Phaser.GameObjects.Sprite;

    if (!player || !barrel) return;
    if (this.damageCooldown) return;

    this.damageCooldown = true;
    console.log('ダメージを受けた！');

    const explosion = this.add.sprite(barrel.x, barrel.y, 'explosion')
      .setScale(0.5)
      .setDepth(15);
    explosion.play('explosion');
    this.sound.play('爆発音', { volume: 0.5 });
    explosion.on('animationcomplete', () => explosion.destroy());

    barrel.destroy();

    // HP減少
    this.currentHP--;
    this.updateHPBar();

    if (this.currentHP <= 0) {
      this.scene.start('gameOverScene');
      return;
    }

    this.time.delayedCall(1000, () => {
      this.damageCooldown = false;
    });
  }
}