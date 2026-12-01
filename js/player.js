// Cyber-Fantasy Qahramon, Skini, Jetpack parvozi, 2x Sakrash va Uchar Ajdarho hamrohi
class Player {
  constructor(scene) {
    this.scene = scene;
    this.laneWidth = 3.2;
    this.currentLane = 0;
    this.targetX = 0;

    // Fizika
    this.y = 0;
    this.vy = 0;
    this.gravity = -46;
    this.jumpForce = 16.2;
    this.isGrounded = true;
    this.jumpCount = 0;
    this.maxJumps = 2; // Ikki marta sakrash (Double Jump)
    this.flipAngle = 0;

    // Sirpanish
    this.isSliding = false;
    this.slideTimer = 0;
    this.slideDuration = 0.65;

    // Power-up holatlari
    this.hasShield = false;
    this.shieldTimer = 0;
    this.hasMagnet = false;
    this.magnetTimer = 0;
    this.hasJetpack = false;
    this.jetpackTimer = 0;

    this.runCycle = 0;
    this.trailParticles = [];

    this.skins = {
      cyber: { primary: 0x00f0ff, secondary: 0xff2a85, body: 0x0f172a },
      phoenix: { primary: 0xff9f1c, secondary: 0xff2a2a, body: 0x1f110d },
      void: { primary: 0xc084fc, secondary: 0x38bdf8, body: 0x120b24 }
    };
    this.activeSkin = 'cyber';

    this.mesh = this.createMesh();
    this.scene.add(this.mesh);

    this.dragon = this.createDragonCompanion();
    this.scene.add(this.dragon.group);
  }

  createMesh() {
    const group = new THREE.Group();

    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.3,
      metalness: 0.75
    });
    this.neonMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    this.visorMat = new THREE.MeshStandardMaterial({
      color: 0xff2a85,
      emissive: 0xff2a85,
      emissiveIntensity: 0.95
    });

    // Ichki konteyner (salto/flip animatsiyasi uchun)
    this.rig = new THREE.Group();
    group.add(this.rig);

    // Gavda
    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.05, 0.5), this.bodyMat);
    this.torso.position.y = 1.35;
    this.torso.castShadow = true;
    this.rig.add(this.torso);

    // Energetik Jetpack qanotlari
    this.leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.35), this.neonMat);
    this.leftWing.position.set(-0.68, 1.55, 0.28);
    this.leftWing.rotation.z = 0.35;
    this.rig.add(this.leftWing);

    this.rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.35), this.neonMat);
    this.rightWing.position.set(0.68, 1.55, 0.28);
    this.rightWing.rotation.z = -0.35;
    this.rig.add(this.rightWing);

    // Bosh va Vizor
    this.head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), this.bodyMat);
    this.head.position.y = 2.25;
    this.head.castShadow = true;
    this.rig.add(this.head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.1), this.visorMat);
    visor.position.set(0, 2.27, -0.31);
    this.rig.add(visor);

    // Oyoqlar
    const legGeo = new THREE.BoxGeometry(0.28, 0.85, 0.32);
    this.leftLeg = new THREE.Mesh(legGeo, this.neonMat);
    this.leftLeg.position.set(-0.24, 0.425, 0);
    this.leftLeg.castShadow = true;
    this.rig.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, this.neonMat);
    this.rightLeg.position.set(0.24, 0.425, 0);
    this.rightLeg.castShadow = true;
    this.rig.add(this.rightLeg);

    // Qo'llar
    const armGeo = new THREE.BoxGeometry(0.22, 0.8, 0.25);
    this.leftArm = new THREE.Mesh(armGeo, this.bodyMat);
    this.leftArm.position.set(-0.6, 1.35, 0);
    this.rig.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeo, this.bodyMat);
    this.rightArm.position.set(0.6, 1.35, 0);
    this.rig.add(this.rightArm);

    // Qalqon sferasi
    const shieldGeo = new THREE.SphereGeometry(1.6, 20, 20);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      transparent: true,
      opacity: 0.26,
      wireframe: true
    });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldMesh.position.y = 1.3;
    this.shieldMesh.visible = false;
    group.add(this.shieldMesh);

    return group;
  }

  // Fantastik Uchar Mini-Ajdarho hamrohi (qahramon yonida uchib yuradi)
  createDragonCompanion() {
    const group = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.85
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xff2a85,
      emissive: 0xff2a85,
      emissiveIntensity: 0.75,
      side: THREE.DoubleSide
    });

    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
    body.scale.set(0.8, 0.8, 1.8);
    group.add(body);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 5), coreMat);
    head.rotation.x = -Math.PI / 2;
    head.position.set(0, 0.08, -0.55);
    group.add(head);

    const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.35), wingMat);
    leftWing.position.set(-0.42, 0.05, 0);
    group.add(leftWing);

    const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.35), wingMat);
    rightWing.position.set(0.42, 0.05, 0);
    group.add(rightWing);

    group.position.set(-1.35, 2.7, 0.4);
    return { group, leftWing, rightWing, coreMat, wingMat };
  }

  setSkin(skinKey) {
    const s = this.skins[skinKey] || this.skins.cyber;
    this.activeSkin = skinKey;
    this.bodyMat.color.setHex(s.body);
    this.neonMat.color.setHex(s.primary);
    this.neonMat.emissive.setHex(s.primary);
    this.visorMat.color.setHex(s.secondary);
    this.visorMat.emissive.setHex(s.secondary);

    this.dragon.coreMat.color.setHex(s.primary);
    this.dragon.coreMat.emissive.setHex(s.primary);
    this.dragon.wingMat.color.setHex(s.secondary);
    this.dragon.wingMat.emissive.setHex(s.secondary);
  }

  reset() {
    this.currentLane = 0;
    this.targetX = 0;
    this.mesh.position.set(0, 0, 0);
    this.mesh.rotation.set(0, 0, 0);
    this.mesh.scale.set(1, 1, 1);
    this.rig.rotation.set(0, 0, 0);

    this.y = 0;
    this.vy = 0;
    this.isGrounded = true;
    this.jumpCount = 0;
    this.flipAngle = 0;

    this.isSliding = false;
    this.slideTimer = 0;

    this.hasShield = false;
    this.shieldTimer = 0;
    this.hasMagnet = false;
    this.magnetTimer = 0;
    this.hasJetpack = false;
    this.jetpackTimer = 0;
    this.shieldMesh.visible = false;

    this.trailParticles.forEach((p) => this.scene.remove(p.mesh));
    this.trailParticles = [];
  }

  moveLeft(sound) {
    if (this.currentLane > -1) {
      this.currentLane--;
      this.targetX = this.currentLane * this.laneWidth;
      if (sound) sound.playLaneSwitch();
    }
  }

  moveRight(sound) {
    if (this.currentLane < 1) {
      this.currentLane++;
      this.targetX = this.currentLane * this.laneWidth;
      if (sound) sound.playLaneSwitch();
    }
  }

  jump(sound) {
    if (this.hasJetpack) return;
    if (this.jumpCount < this.maxJumps) {
      const isSecondJump = this.jumpCount === 1;
      this.vy = isSecondJump ? this.jumpForce * 0.92 : this.jumpForce;
      this.isGrounded = false;
      this.jumpCount++;
      this.endSlide();
      if (isSecondJump) {
        this.flipAngle = Math.PI * 2; // 360 daraja salto animatsiyasi
      }
      if (sound) sound.playJump(isSecondJump);
    }
  }

  slide(sound) {
    if (this.hasJetpack) return;
    if (!this.isGrounded) {
      this.vy = -34;
    }
    if (!this.isSliding) {
      this.isSliding = true;
      this.slideTimer = this.slideDuration;
      this.mesh.scale.y = 0.48;
      if (sound) sound.playSlide();
    } else {
      this.slideTimer = this.slideDuration;
    }
  }

  endSlide() {
    if (this.isSliding) {
      this.isSliding = false;
      this.slideTimer = 0;
      this.mesh.scale.y = 1;
    }
  }

  activateShield(duration = 10) {
    this.hasShield = true;
    this.shieldTimer = duration;
    this.shieldMesh.visible = true;
  }

  activateMagnet(duration = 10) {
    this.hasMagnet = true;
    this.magnetTimer = duration;
  }

  activateJetpack(duration = 6.5) {
    this.hasJetpack = true;
    this.jetpackTimer = duration;
    this.endSlide();
    this.isGrounded = false;
    this.jumpCount = 0;
  }

  spawnTrail(dt, speed) {
    if (Math.random() > 0.65) return;
    const color = this.hasJetpack ? 0xffaa00 : this.skins[this.activeSkin].primary;
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.35), mat);
    mesh.position.set(
      this.mesh.position.x + (Math.random() - 0.5) * 0.5,
      this.y + (this.hasJetpack ? 1.3 : 0.35),
      0.45
    );
    this.scene.add(mesh);
    this.trailParticles.push({ mesh, life: 0.28, speed });
  }

  update(dt, gameSpeed, elapsedTime) {
    // Yo'lak bo'ylab silliq harakat
    const prevX = this.mesh.position.x;
    this.mesh.position.x += (this.targetX - this.mesh.position.x) * Math.min(1, dt * 16);
    const vx = (this.mesh.position.x - prevX) / Math.max(dt, 0.001);
    this.mesh.rotation.z = -vx * 0.026;

    // Jetpack parvozi yoki normal gravitatsiya
    if (this.hasJetpack) {
      this.jetpackTimer -= dt;
      const targetJetY = 6.8 + Math.sin(elapsedTime * 6) * 0.25;
      this.y += (targetJetY - this.y) * Math.min(1, dt * 8);
      this.vy = 0;
      this.rig.rotation.x = -0.85; // Supermen uslubida oldinga engashib uchish
      this.leftWing.scale.x = 1.65;
      this.rightWing.scale.x = 1.65;
      if (this.jetpackTimer <= 0) {
        this.hasJetpack = false;
        this.rig.rotation.x = 0;
        this.leftWing.scale.x = 1;
        this.rightWing.scale.x = 1;
      }
    } else {
      if (!this.isGrounded) {
        this.y += this.vy * dt;
        this.vy += this.gravity * dt;
        if (this.y <= 0) {
          this.y = 0;
          this.vy = 0;
          this.isGrounded = true;
          this.jumpCount = 0;
          this.flipAngle = 0;
          this.rig.rotation.x = 0;
        }
      }
    }
    this.mesh.position.y = this.y;

    // 2x Sakrashda 360° salto animatsiyasi
    if (this.flipAngle > 0 && !this.hasJetpack) {
      const step = dt * 14;
      this.flipAngle = Math.max(0, this.flipAngle - step);
      this.rig.rotation.x = -this.flipAngle;
    }

    // Sirpanish taymeri
    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.endSlide();
      }
    }

    // Qalqon va Magnit taymerlari
    if (this.hasShield) {
      this.shieldTimer -= dt;
      this.shieldMesh.rotation.y += dt * 2.8;
      if (this.shieldTimer <= 0) {
        this.hasShield = false;
        this.shieldMesh.visible = false;
      }
    }

    if (this.hasMagnet) {
      this.magnetTimer -= dt;
      if (this.magnetTimer <= 0) {
        this.hasMagnet = false;
      }
    }

    // Yugurish animatsiyasi
    if (this.isGrounded && !this.isSliding && !this.hasJetpack) {
      this.runCycle += dt * gameSpeed * 0.65;
      const swing = Math.sin(this.runCycle) * 0.78;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.85;
      this.rightArm.rotation.x = swing * 0.85;
      this.torso.position.y = 1.35 + Math.abs(Math.cos(this.runCycle)) * 0.08;
      this.head.position.y = 2.25 + Math.abs(Math.cos(this.runCycle)) * 0.08;
    } else if (!this.isGrounded && !this.hasJetpack) {
      this.leftLeg.rotation.x = 0.45;
      this.rightLeg.rotation.x = -0.35;
      this.leftArm.rotation.x = -0.6;
      this.rightArm.rotation.x = -0.6;
    }

    // Uchar Ajdarho hamrohini yangilash
    const targetDragonX = this.mesh.position.x - 1.35;
    const targetDragonY = this.y + 2.6 + Math.sin(elapsedTime * 5) * 0.25;
    this.dragon.group.position.x += (targetDragonX - this.dragon.group.position.x) * Math.min(1, dt * 8);
    this.dragon.group.position.y += (targetDragonY - this.dragon.group.position.y) * Math.min(1, dt * 8);
    const flap = Math.sin(elapsedTime * 16) * 0.55;
    this.dragon.leftWing.rotation.z = flap;
    this.dragon.rightWing.rotation.z = -flap;

    // Neon izlar (Trail)
    this.spawnTrail(dt, gameSpeed);
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const p = this.trailParticles[i];
      p.life -= dt;
      p.mesh.position.z += p.speed * dt * 0.8;
      p.mesh.scale.setScalar(Math.max(0.01, p.life * 3));
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.trailParticles.splice(i, 1);
      }
    }
  }

  getHitbox() {
    const height = this.isSliding ? 1.05 : 2.35;
    return {
      minX: this.mesh.position.x - 0.36,
      maxX: this.mesh.position.x + 0.36,
      minY: this.y,
      maxY: this.y + height,
      minZ: -0.32,
      maxZ: 0.32
    };
  }
}
