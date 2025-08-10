import * as Phaser from 'phaser';
import akaneGeminiInit from '../akaneSetup.ts';
import run from '../geminiSetup.ts';
import {state} from './mainmenu.ts';

// グローバル好感度
let akaneAffinity: number = 0;

// 全角→半角変換
function toHalfWidth(str: string) {
  return str.replace(/[！-～]/g, ch =>
    String.fromCharCode(ch.charCodeAt(0) - 0xFEE0)
  );
}

export default class akaneScene2 extends Phaser.Scene {
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  enterKey!: Phaser.Input.Keyboard.Key;
  escapeKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('akaneScene2');
  }

  preload() {
    this.load.image("seaside", "./assets/Pier-in-a-port-town1.jpg");
    this.load.audio("ripples", "砂浜の波の音.mp3");
    this.load.spritesheet('aoi_dash', '/assets/aoi_dash.png', {
      frameWidth: 1080,
      frameHeight: 1080
    })
    this.load.image('zenAkane02', '/新琴葉姉妹/琴葉茜_キャラ素材/全/02.png')
    this.load.image('zenAkane03', '/新琴葉姉妹/琴葉茜_キャラ素材/全/03.png')
    this.load.image('zenAkane04', '/新琴葉姉妹/琴葉茜_キャラ素材/全/04.png')
    this.load.image('zenAkane05', '/新琴葉姉妹/琴葉茜_キャラ素材/全/05.png')
    this.load.image('zenAkane09', '/新琴葉姉妹/琴葉茜_キャラ素材/全/09.png')
    this.load.image('zenAkane10', '/新琴葉姉妹/琴葉茜_キャラ素材/全/10.png')
    this.load.image('zenAkane12', '/新琴葉姉妹/琴葉茜_キャラ素材/全/12.png')
    this.load.image('zenAkane19', '/新琴葉姉妹/琴葉茜_キャラ素材/全/19.png')
    this.load.image('zenAkane28', '/新琴葉姉妹/琴葉茜_キャラ素材/全/28.png')
  }

  create() {
      // 背景
      this.add.image(0, 0, 'seaside').setOrigin(0, 0).setDisplaySize(1024, 768).setScale(0.73);
    if(state.aoi_kurukuru === 1){
    // あおいのアニメーション
          this.anims.create({
          key: 'dash',
          frames: this.anims.generateFrameNumbers('aoi_dash', {
          start: 0,   // 開始フレーム番号
          end: 7      // 終了フレーム番号（画像による）
      }),
        frameRate: 10,   // 毎秒フレーム数
        repeat: -1       // -1で無限ループ
      });
        const aoi = this.add.sprite(620, 280, 'aoi_dash').setScale(0.14);
        aoi.play('dash');
      }

    // 茜の立ち絵画像を管理
    const akaneSprites: { [key: string]: Phaser.GameObjects.Image } = {
      normal: this.add.image(800, 450, 'zenAkane01').setVisible(false), // 通常5
      smile: this.add.image(800, 450, 'zenAkane02').setVisible(false),  // 6
      angry: this.add.image(800, 450, 'zenAkane03').setVisible(false),  // 3
      sad: this.add.image(800, 450, 'zenAkane04').setVisible(false),    // 4
      happy: this.add.image(800, 450, 'zenAkane05').setVisible(false),  // 8
      love: this.add.image(800, 450, 'zenAkane10').setVisible(false),   // 9
      bigLove: this.add.image(800, 450, 'zenAkane09').setVisible(false),// 10
      teehee: this.add.image(800, 450, 'zenAkane12').setVisible(false), // 7
      bitterSmile: this.add.image(800, 450, 'zenAkane19').setVisible(false), // 2
      kill: this.add.image(800, 450, 'zenAkane28').setVisible(false),   // 1
    };
    // 初期は通常
    akaneSprites.normal.setVisible(true);

    // テキストボックス
    const boxWidth = 1000;
    const boxHeight = 200;
    const boxX = 12;
    const boxY = 520;

    const graphics = this.add.graphics();
    graphics.fillStyle(0x000000, 0.7);
    graphics.fillRoundedRect(boxX, boxY, boxWidth, boxHeight, 20);

    const replyText = this.add.text(boxX + 20, boxY + 20, '', {
      fontFamily: 'chunk',
      fontSize: '28px',
      color: '#ffffff',
      wordWrap: { width: boxWidth - 40 }
    });

    // 入力欄
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'ここに入力してください...';
    input.style.position = 'absolute';
    input.style.width = (boxWidth - 40) + 'px';
    input.style.height = '36px';
    input.style.fontSize = '24px';
    input.style.border = '1.5px solid #2196f3';
    input.style.borderRadius = '8px';
    input.style.padding = '6px 12px';
    input.style.background = 'rgba(255,255,255,0.95)';
    input.style.color = '#222';
    input.style.outline = 'none';
    input.style.zIndex = '10';
    input.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    document.body.appendChild(input);
    input.focus();

    const updateInputPosition = () => {
      input.style.left = `${boxX + 20}px`;
      input.style.top = `${boxY - 50}px`;
    };
    updateInputPosition();
    window.addEventListener('resize', updateInputPosition);

    // 初回フラグ
    let isFirst = this.registry.get('akane_isFirst');

    // 入力イベント
    input.addEventListener('keydown', async (e) => {
      if (e.key === 'Enter') {
        const userText = input.value;
        replyText.setText("あなた: " + userText + '\n茜: 考え中...');
        input.value = '';

        // 「ゲームしよう」と入力されたらゲーム画面に遷移
        if (userText.replace(/\s/g, '').includes('ゲームしよう')) {
          this.scene.start('gameScene');
          return;
        }

        let akaneReply: string;
        if (isFirst) {
          akaneReply = await akaneGeminiInit(userText);
          isFirst = false;
          this.registry.set('akane_isFirst', false);
        } else {
          akaneReply = await run(userText);
        }

        // 全角→半角＋trim
        const normalized = toHalfWidth(akaneReply).trim();

        // 「数字 & メッセージ」形式の抽出
        let affinity = akaneAffinity; // 現在の値をデフォルト
        let message = normalized;

        const match = normalized.match(/^(\d+)\s*&\s*(.+)$/);
        if (match) {
          affinity = Number(match[1]);
          message = match[2].trim();
        }

        // グローバル更新
        akaneAffinity = affinity;

        // === ここから立ち絵切り替え ===
        Object.values(akaneSprites).forEach(sprite => sprite.setVisible(false));
        if (akaneAffinity >= 10) {
          akaneSprites.bigLove.setVisible(true);
        } else if (akaneAffinity === 9) {
          akaneSprites.love.setVisible(true);
        } else if (akaneAffinity === 8) {
          akaneSprites.happy.setVisible(true);
        } else if (akaneAffinity === 7) {
          akaneSprites.teehee.setVisible(true);
        } else if (akaneAffinity === 6) {
          akaneSprites.smile.setVisible(true);
        } else if (akaneAffinity === 5) {
          akaneSprites.normal.setVisible(true);
        } else if (akaneAffinity === 4) {
          akaneSprites.sad.setVisible(true);
        } else if (akaneAffinity === 3) {
          akaneSprites.angry.setVisible(true);
        } else if (akaneAffinity === 2) {
          akaneSprites.bitterSmile.setVisible(true);
        } else if (akaneAffinity === 1) {
          akaneSprites.kill.setVisible(true);
        } else {
          akaneSprites.normal.setVisible(true);
        }
        // === ここまで立ち絵切り替え ===

        // 強制的に [好感度〇] メッセージ形式で表示
        replyText.setText(`あなた: ${userText}\n茜: [好感度${akaneAffinity}] ${message}`);
      }
    });

    // シーン終了時の片付け
    this.events.once('shutdown', () => {
      document.body.removeChild(input);
      window.removeEventListener('resize', updateInputPosition);
    });

    // キー設定
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.escapeKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    }

    // 既存BGMフェードアウト
    const existingBGM = this.sound.get('bgm_plologue');
    if (existingBGM && existingBGM.isPlaying) {
      this.tweens.add({
        targets: existingBGM,
        volume: 0,
        duration: 400,
        onComplete: () => existingBGM.stop()
      });
    }

    // 新BGM
    const bgm = this.sound.add('ripples');
    bgm.addMarker({
      name: 'loop2',
      start: 0,
      duration: 76,
      config: { loop: true, volume: 0.5 }
    });
    bgm.play('loop2');
  }

  update() {}
}
