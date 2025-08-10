import * as Phaser from 'phaser';

export default class gameScene extends Phaser.Scene {
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  enterKey!: Phaser.Input.Keyboard.Key;
  escapeKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('gameScene');
  }

  preload() {
    // アセット読み込み
    this.load.image('seaside2','/assets/Pier-in-a-port-town4.jpg');
    this.load.image('startButton', '/assets/startbutton.png');
    this.load.image('wave', '/assets/wave.png');
    this.load.image('sea', '/assets/sea.jpg');
    this.load.image('ship', '/assets/ship.png');
    this.load.image('maptile', '/assets/maptile.png');
    this.load.image('barrel', '/assets/barrel.png');
    this.load.audio('海の見える広場', '/海の見える広場.mp3');
    this.load.audio('waterSplash', '/水バッシャ.mp3');
    this.load.audio('爆発音', '拳銃を撃つ.mp3');
    this.load.image('lightHouse', '/assets/lightHouse.png');
    this.load.spritesheet('explosion', 'assets/explosion_sprite_sheet.png', {
      frameWidth: 643,
      frameHeight: 750,
    })
  }

  create() {
    // 背景画像
    this.add.image(0, 0, 'seaside2').setOrigin(0, 0).setDisplaySize(1024, 768).setScale(0.73);
    this.add.image(512, 600, 'startButton').setOrigin(0.5, 0.5).setScale(0.5);
    //あかねbunbun
    const akane = this.add.sprite(800, 470, 'akane_nata').setScale(0.2);
    akane.play('bunbun');
    // キー入力設定
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.escapeKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    }

      // 既存BGMフェードアウト
    const existingBGM = this.sound.get('ripples');
    if (existingBGM && existingBGM.isPlaying) {
      this.tweens.add({
        targets: existingBGM,
        volume: 0,
        duration: 400,
        onComplete: () => existingBGM.stop()
      });
    }

    // 新BGM
    const bgm = this.sound.add('海の見える広場', { volume: 0 }); // 最初は音量0
    bgm.addMarker({
      name: 'loop2',
      start: 0,
      duration: 86,
      config: { loop: true, volume: 0.1 }
    });
    bgm.play('loop2');

    // フェードイン処理
    this.tweens.add({
      targets: { vol: 0 },
      vol: 0.2,
      duration: 5000,
      ease: 'Linear',
      onUpdate: tween => {
        const value = tween.getValue()!;
        bgm.setVolume(value);
      }
    });
  }

  update() {

    if (this.input.keyboard && this.input.keyboard.checkDown(this.enterKey , 500)) {
      this.scene.start('gameScene2');
    }
  }
}