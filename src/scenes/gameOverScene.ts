    import * as Phaser from 'phaser';
    import { setAoiKurukuru } from './mainmenu.ts';

    export default class GameOverScene extends Phaser.Scene {
    enterKey!: Phaser.Input.Keyboard.Key;

    constructor() {
        super('gameOverScene');
    }

    preload() {
        // 必要なアセットをプリロード
        this.load.image('gameOverBackground', '/assets/Pier-in-a-port-town3.jpg');
        this.load.spritesheet('akane_kurukuru', '/assets/akane_kurukuru.png', {
        frameWidth: 1080,
        frameHeight: 1080
    });
    }

    init(data: { previousScene: string }) {
        // 前シーンの要素を保持
        this.scene.bringToTop(); // 自分を最前面へ
        this.scene.moveAbove(data.previousScene, this.scene.key);
    }

    create() {
        // 背景画像の設定
        this.add.image(0, 0, 'gameOverBackground')
            .setOrigin(0, 0)
            .setDisplaySize(1024, 768)
            .setScale(0.73);

    this.anims.create({
        key: 'kurukuru',
        frames: this.anims.generateFrameNumbers('akane_kurukuru', {
        start: 0,   // 開始フレーム番号
        end: 11      // 終了フレーム番号（画像による）
    }),
      frameRate: 10,   // 毎秒フレーム数
      repeat: -1       // -1で無限ループ
    });

        const akane = this.add.sprite(800, 600, 'akane_kurukuru').setScale(0.2);
    akane.play('kurukuru');

        // キー入力設定
        if (this.input.keyboard) {
            this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        }
    // Enterキー設定
    if (this.input.keyboard) {
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    const { width, height } = this.scale;

        // 中央に「ゲームオーバー」テキスト
        this.add.text(width / 2, height / 2, 'ゲームオーバー', {
        fontFamily: 'Arial',
        fontSize: '80px',
        color: '#ff0000',
        stroke: '#000000',
        strokeThickness: 8
        })
        .setOrigin(0.5)
        .setDepth(100);

        // 赤いビネット風エフェクト
        const vignette = this.add.graphics();
        vignette.fillStyle(0xff0000, 0.3);
        vignette.fillRect(0, 0, width, height);

        // 中央部分を透明にして縁だけ赤く見せる
        vignette.setBlendMode(Phaser.BlendModes.MULTIPLY);

        this.tweens.add({
        targets: vignette,
        alpha: { from: 0.3, to: 0.5 },
        duration: 1000,
        yoyo: true,
        repeat: -1
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
        setAoiKurukuru(1); // あおいのアニメーションを有効にする
        this.scene.start('akaneScene2');
        }
    }
    }