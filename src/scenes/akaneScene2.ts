import * as Phaser from 'phaser';
import akaneGeminiInit from '../akaneSetup.ts';
import run from '../geminiSetup.ts';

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
  }

  create() {
    // 背景
    this.add.image(0, 0, 'seaside').setOrigin(0, 0).setDisplaySize(1024, 768).setScale(0.73);
    this.add.image(800, 450, 'zenAkane01');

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
