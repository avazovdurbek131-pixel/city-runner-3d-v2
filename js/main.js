// CITY RUNNER 3D: Cyber-Fantasy Edition — Asosiy O'yin Dvigateli
class CityRunnerGame {
  constructor() {
    this.container = document.getElementById('game-container');
    this.state = 'MENU';

    this.highScore = parseInt(localStorage.getItem('cr3d_highScore') || '0', 10);
    this.totalCoins = parseInt(localStorage.getItem('cr3d_totalCoins') || '0', 10);
    this.savedSkin = localStorage.getItem('cr3d_skin') || 'cyber';

    this.score = 0;
    this.runCoins = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.comboTimer = 0;

    this.baseSpeed = 24;
    this.maxSpeed = 58;
    this.currentSpeed = this.baseSpeed;
    this.shakeTime = 0;
    this.elapsedTime = 0;

    this.sound = new SoundEngine();
    this.initThree();
    this.player = new Player(this.scene);
    this.player.setSkin(this.savedSkin);
    this.world = new WorldManager(this.scene);

    this.initUI();
    this.controls = new InputController({
      onLeft: () => { if (this.state === 'PLAYING') this.player.moveLeft(this.sound); },
      onRight: () => { if (this.state === 'PLAYING') this.player.moveRight(this.sound); },
      onJump: () => { if (this.state === 'PLAYING') this.player.jump(this.sound); },
      onSlide: () => { if (this.state === 'PLAYING') this.player.slide(this.sound); },
      onPause: () => {
        if (this.state === 'PLAYING') this.pauseGame();
        else if (this.state === 'PAUSED') this.resumeGame();
      }
    });

    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060918);
    this.scene.fog = new THREE.FogExp2(0x060918, 0.009);

    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 210);
    this.cameraBasePos = new THREE.Vector3(0, 5.4, 9.2);
    this.camera.position.copy(this.cameraBasePos);
    this.camera.lookAt(0, 1.8, -12);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(12, 24, 14);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 70;
    const d = 18;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    this.scene.add(dirLight);

    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 72 : 62;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  initUI() {
    this.els = {
      hud: document.getElementById('hud'),
      startScreen: document.getElementById('start-screen'),
      pauseScreen: document.getElementById('pause-screen'),
      gameoverScreen: document.getElementById('gameover-screen'),
      scoreVal: document.getElementById('score-val'),
      highScoreVal: document.getElementById('high-score-val'),
      coinsVal: document.getElementById('coins-val'),
      comboBadge: document.getElementById('combo-badge'),
      comboVal: document.getElementById('combo-val'),
      zoneBanner: document.getElementById('zone-banner'),
      powerupBar: document.getElementById('powerup-bar'),
      menuHighScore: document.getElementById('menu-high-score'),
      menuTotalCoins: document.getElementById('menu-total-coins'),
      finalScore: document.getElementById('final-score'),
      finalCoins: document.getElementById('final-coins'),
      finalCombo: document.getElementById('final-combo'),
      finalBest: document.getElementById('final-best'),
      soundBtn: document.getElementById('sound-toggle-btn')
    };

    this.updateMenuStats();
    this.onResize();

    // Skin tanlash tugmalari
    const skinBtns = document.querySelectorAll('.skin-btn');
    skinBtns.forEach((btn) => {
      if (btn.dataset.skin === this.savedSkin) btn.classList.add('active');
      else btn.classList.remove('active');

      btn.addEventListener('click', () => {
        skinBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const skin = btn.dataset.skin;
        this.player.setSkin(skin);
        localStorage.setItem('cr3d_skin', skin);
        this.sound.playLaneSwitch();
      });
    });

    document.getElementById('start-btn').addEventListener('click', () => this.startGame());
    document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
    document.getElementById('restart-pause-btn').addEventListener('click', () => this.startGame());
    document.getElementById('pause-btn').addEventListener('click', () => this.pauseGame());
    document.getElementById('resume-btn').addEventListener('click', () => this.resumeGame());

    this.els.soundBtn.addEventListener('click', () => {
      const isOn = this.sound.toggle();
      this.els.soundBtn.textContent = isOn ? 'OVOZ VA MUSIQA: YOQILGAN' : 'OVOZ VA MUSIQA: O‘CHIRILGAN';
    });
  }

  updateMenuStats() {
    this.els.menuHighScore.textContent = Math.floor(this.highScore);
    this.els.menuTotalCoins.textContent = this.totalCoins;
    this.els.highScoreVal.textContent = Math.floor(this.highScore);
  }

  showZoneAnnouncement(zoneName) {
    if (!zoneName) return;
    this.sound.playZoneShift();
    const banner = this.els.zoneBanner;
    banner.textContent = `✦ ${zoneName} ✦`;
    banner.classList.remove('hidden');
    banner.style.animation = 'none';
    banner.offsetHeight; // reflow
    banner.style.animation = null;
  }

  startGame() {
    this.sound.init();
    this.sound.startMusic();

    this.score = 0;
    this.runCoins = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.comboTimer = 0;
    this.currentSpeed = this.baseSpeed;
    this.shakeTime = 0;

    this.player.reset();
    this.world.reset();

    this.els.startScreen.classList.add('hidden');
    this.els.pauseScreen.classList.add('hidden');
    this.els.gameoverScreen.classList.add('hidden');
    this.els.hud.classList.remove('hidden');
    this.showZoneAnnouncement('NEON METROPOLIS');

    this.state = 'PLAYING';
    this.lastTime = performance.now();
  }

  pauseGame() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.sound.stopMusic();
    this.els.pauseScreen.classList.remove('hidden');
  }

  resumeGame() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    this.sound.startMusic();
    this.els.pauseScreen.classList.add('hidden');
    this.lastTime = performance.now();
  }

  gameOver() {
    this.state = 'GAMEOVER';
    this.shakeTime = 0.38;
    this.sound.playCrash();

    const finalScoreInt = Math.floor(this.score);
    if (finalScoreInt > this.highScore) {
      this.highScore = finalScoreInt;
      localStorage.setItem('cr3d_highScore', String(this.highScore));
    }
    this.totalCoins += this.runCoins;
    localStorage.setItem('cr3d_totalCoins', String(this.totalCoins));

    this.els.finalScore.textContent = finalScoreInt;
    this.els.finalCoins.textContent = this.runCoins;
    this.els.finalCombo.textContent = `x${this.maxCombo}`;
    this.els.finalBest.textContent = this.highScore;
    this.updateMenuStats();

    this.els.hud.classList.add('hidden');
    this.els.gameoverScreen.classList.remove('hidden');
  }

  updateHUD() {
    const currentScoreInt = Math.floor(this.score);
    this.els.scoreVal.textContent = currentScoreInt;
    this.els.coinsVal.textContent = this.runCoins;
    if (currentScoreInt > this.highScore) {
      this.els.highScoreVal.textContent = currentScoreInt;
    }

    if (this.combo > 1) {
      this.els.comboBadge.classList.remove('hidden');
      this.els.comboVal.textContent = `x${this.combo}`;
    } else {
      this.els.comboBadge.classList.add('hidden');
    }

    let html = '';
    if (this.player.hasJetpack) {
      html += `<div class="powerup-pill jetpack"><span>🚀 JETPACK PARVOZ</span><span>${this.player.jetpackTimer.toFixed(1)}s</span></div>`;
    }
    if (this.player.hasShield) {
      html += `<div class="powerup-pill shield"><span>🛡 KIBER QALQON</span><span>${this.player.shieldTimer.toFixed(1)}s</span></div>`;
    }
    if (this.player.hasMagnet) {
      html += `<div class="powerup-pill magnet"><span>🧲 KRISTALL MAGNIT</span><span>${this.player.magnetTimer.toFixed(1)}s</span></div>`;
    }
    this.els.powerupBar.innerHTML = html;
  }

  animate(now) {
    requestAnimationFrame(this.animate);
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsedTime += dt;

    if (this.state === 'PLAYING') {
      const effectiveSpeed = this.player.hasJetpack ? this.currentSpeed * 1.32 : this.currentSpeed;
      this.currentSpeed = Math.min(this.maxSpeed, this.currentSpeed + dt * 0.45);
      this.score += effectiveSpeed * dt * 0.85;

      // Har 650 ochkoda fantastik zona (biom) almashishi
      const zoneIdx = Math.floor(this.score / 650);
      const changedZone = this.world.setZone(zoneIdx);
      if (changedZone) {
        this.showZoneAnnouncement(changedZone);
      }

      // Combo taymeri
      if (this.combo > 1) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 1;
        }
      }

      this.player.update(dt, effectiveSpeed, this.elapsedTime);
      this.world.update(dt, effectiveSpeed, this.player, this.elapsedTime, {
        onCoin: () => {
          this.runCoins += 1;
          this.combo = Math.min(10, this.combo + 1);
          this.maxCombo = Math.max(this.maxCombo, this.combo);
          this.comboTimer = 2.6;
          this.score += 25 * this.combo;
          this.sound.playCoin(this.combo);
        },
        onPowerup: (type) => {
          this.sound.playPowerup();
          if (type === 'shield') this.player.activateShield(10);
          if (type === 'magnet') this.player.activateMagnet(10);
          if (type === 'jetpack') this.player.activateJetpack(6.5);
        },
        onShieldBreak: () => {
          this.shakeTime = 0.22;
          this.sound.playShieldBreak();
        },
        onCrash: () => {
          this.gameOver();
        }
      });

      // Dinamik kamera (tezlikka qarab FOV kengayishi va silliq kuzatuv)
      const baseFov = window.innerWidth < window.innerHeight ? 72 : 62;
      const targetFov = baseFov + (effectiveSpeed - this.baseSpeed) * 0.28;
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 5);
      this.camera.updateProjectionMatrix();

      this.camera.position.x += (this.player.mesh.position.x * 0.45 - this.camera.position.x) * Math.min(1, dt * 7);
      this.camera.position.y += (this.cameraBasePos.y + this.player.y * 0.35 - this.camera.position.y) * Math.min(1, dt * 6);
      this.updateHUD();
    } else if (this.state === 'MENU') {
      // Bosh menyuda qahramon va ajdarho jonli turishi
      this.player.update(dt, 14, this.elapsedTime);
      this.world.update(dt, 14, this.player, this.elapsedTime, {
        onCoin: () => {},
        onPowerup: () => {},
        onShieldBreak: () => {},
        onCrash: () => {}
      });
    }

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      this.camera.position.x += (Math.random() - 0.5) * 0.48;
      this.camera.position.y += (Math.random() - 0.5) * 0.48;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new CityRunnerGame();
});
