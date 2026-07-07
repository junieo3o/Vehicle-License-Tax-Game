import { Howl, Howler } from 'howler';

class SoundManager {
  private bgm: Howl | null = null;
  private matchSound: Howl | null = null;
  private winSound: Howl | null = null;
  private grandWinSound: Howl | null = null;
  private gameOverSound: Howl | null = null;

  private isMuted: boolean = false;
  private volume: number = 0.5; // 0.0 to 1.0
  private bgmShouldPlay: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const mutedSaved = localStorage.getItem('tax_game_muted');
      const volumeSaved = localStorage.getItem('tax_game_volume');
      this.isMuted = mutedSaved === 'true';
      this.volume = volumeSaved ? parseFloat(volumeSaved) : 0.5;

      // 監聽各種使用者互動事件，全方位解鎖 iOS / Android 與 iframe 的音訊播放限制
      const unlock = () => {
        this.unlockAudio();
        
        // 如果 AudioContext 已經成功運行，則可以安全地移除事件監聽
        if (Howler && Howler.ctx && Howler.ctx.state === 'running') {
          document.removeEventListener('click', unlock);
          document.removeEventListener('touchstart', unlock);
          document.removeEventListener('touchend', unlock);
          document.removeEventListener('pointerdown', unlock);
          document.removeEventListener('pointerup', unlock);
        }
      };

      document.addEventListener('click', unlock);
      document.addEventListener('touchstart', unlock);
      document.addEventListener('touchend', unlock);
      document.addEventListener('pointerdown', unlock);
      document.addEventListener('pointerup', unlock);
    }

    this.initSounds();
  }

  unlockAudio() {
    try {
      if (Howler && Howler.ctx) {
        if (Howler.ctx.state === 'suspended') {
          Howler.ctx.resume().then(() => {
            console.log('AudioContext successfully resumed via user gesture');
            if (this.bgmShouldPlay) {
              this.playBGM();
            }
          }).catch((err) => {
            console.warn('AudioContext resume failed:', err);
          });
        } else if (Howler.ctx.state === 'running') {
          if (this.bgmShouldPlay) {
            this.playBGM();
          }
        }
      }
    } catch (e) {
      console.warn('Error resuming AudioContext:', e);
    }

    // 預先載入所有音效，以利於在行動裝置上隨時播放
    const sounds = [this.bgm, this.matchSound, this.winSound, this.grandWinSound, this.gameOverSound];
    sounds.forEach(sound => {
      if (sound) {
        try {
          if (sound.state() === 'unloaded') {
            sound.load();
          }
        } catch (e) {
          console.warn('Error preloading sound:', e);
        }
      }
    });
  }

  private initSounds() {
    const handleError = (name: string) => (id: number, error: any) => {
      console.warn(`[SoundManager] ${name} play/load error:`, error);
      // 嘗試重新解鎖與加載
      if (typeof window !== 'undefined') {
        this.unlockAudio();
      }
    };

    // 支援 cache-buster 與直連兩種路徑，防止部分瀏覽器快取或伺服器解析問題
    this.bgm = new Howl({
      src: ['/sounds/bgm.wav?v=2', '/sounds/bgm.wav'],
      loop: true,
      html5: false, // 改為 Web Audio，可配合 AudioContext 解鎖機制
      volume: this.isMuted ? 0 : this.volume * 0.35, // Ambient BGM is softer
      preload: true,
      onloaderror: handleError('bgm'),
      onplayerror: handleError('bgm'),
    });

    // 註冊 BGM 的結束事件，若 loop 設定失效或有間隙，自動強制循環播放
    this.bgm.on('end', () => {
      if (this.bgmShouldPlay && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch (e) {
          console.warn('Error replaying BGM on end event:', e);
        }
      }
    });

    this.matchSound = new Howl({
      src: ['/sounds/match.wav?v=2', '/sounds/match.wav'],
      volume: this.isMuted ? 0 : this.volume * 0.75,
      preload: true,
      onloaderror: handleError('match'),
      onplayerror: handleError('match'),
    });

    this.winSound = new Howl({
      src: ['/sounds/win.wav?v=2', '/sounds/win.wav'],
      volume: this.isMuted ? 0 : this.volume * 0.9,
      preload: true,
      onloaderror: handleError('win'),
      onplayerror: handleError('win'),
    });

    this.grandWinSound = new Howl({
      src: ['/sounds/grandwin.wav?v=2', '/sounds/grandwin.wav'],
      volume: this.isMuted ? 0 : this.volume * 0.95,
      preload: true,
      onloaderror: handleError('grandWin'),
      onplayerror: handleError('grandWin'),
    });

    this.gameOverSound = new Howl({
      src: ['/sounds/gameover.wav?v=2', '/sounds/gameover.wav'],
      volume: this.isMuted ? 0 : this.volume * 0.9,
      preload: true,
      onloaderror: handleError('gameOver'),
      onplayerror: handleError('gameOver'),
    });
  }

  playBGM() {
    this.bgmShouldPlay = true;
    if (!this.bgm) return;
    try {
      if (this.bgm.state() === 'unloaded') {
        this.bgm.load();
      }
      this.bgm.loop(true); // 確保設定為循環播放
      if (!this.bgm.playing()) {
        this.bgm.play();
      }
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }

  stopBGM() {
    this.bgmShouldPlay = false;
    if (this.bgm) {
      try {
        this.bgm.stop();
      } catch (e) {}
    }
  }

  playMatch() {
    if (this.matchSound) {
      try {
        if (this.matchSound.state() === 'unloaded') {
          this.matchSound.load();
        }
        this.matchSound.play();
      } catch (e) {}
    }
  }

  playWin() {
    if (this.winSound) {
      try {
        if (this.winSound.state() === 'unloaded') {
          this.winSound.load();
        }
        this.winSound.play();
      } catch (e) {}
    }
  }

  playGrandWin() {
    if (this.grandWinSound) {
      try {
        if (this.grandWinSound.state() === 'unloaded') {
          this.grandWinSound.load();
        }
        this.grandWinSound.play();
      } catch (e) {}
    }
  }

  playGameOver() {
    if (this.gameOverSound) {
      try {
        if (this.gameOverSound.state() === 'unloaded') {
          this.gameOverSound.load();
        }
        this.gameOverSound.play();
      } catch (e) {}
    }
  }

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (typeof window !== 'undefined') {
      localStorage.setItem('tax_game_muted', String(mute));
    }
    
    const actualVolume = mute ? 0 : this.volume;
    if (this.bgm) this.bgm.volume(actualVolume * 0.35);
    if (this.matchSound) this.matchSound.volume(actualVolume * 0.75);
    if (this.winSound) this.winSound.volume(actualVolume * 0.9);
    if (this.grandWinSound) this.grandWinSound.volume(actualVolume * 0.95);
    if (this.gameOverSound) this.gameOverSound.volume(actualVolume * 0.9);
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (typeof window !== 'undefined') {
      localStorage.setItem('tax_game_volume', String(volume));
    }

    if (!this.isMuted) {
      if (this.bgm) this.bgm.volume(volume * 0.35);
      if (this.matchSound) this.matchSound.volume(volume * 0.75);
      if (this.winSound) this.winSound.volume(volume * 0.9);
      if (this.grandWinSound) this.grandWinSound.volume(volume * 0.95);
      if (this.gameOverSound) this.gameOverSound.volume(volume * 0.9);
    }
  }

  getMuted() {
    return this.isMuted;
  }

  getVolume() {
    return this.volume;
  }
}

export const soundManager = new SoundManager();
export default soundManager;

