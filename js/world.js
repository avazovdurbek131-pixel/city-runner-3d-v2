// Cyber-Fantasy 3D Dunyosi: Dinamik Zonalar (Biomlar), Energiya To'siqlari, Kristallar va Jetpack
class WorldManager {
  constructor(scene) {
    this.scene = scene;
    this.laneWidth = 3.2;
    this.lanes = [-this.laneWidth, 0, this.laneWidth];

    this.roadSegments = [];
    this.buildings = [];
    this.floatingIslands = [];
    this.obstacles = [];
    this.coins = [];
    this.powerups = [];
    this.particles = [];

    this.spawnTimer = 0;
    this.segmentLength = 30;
    this.numSegments = 8;

    // 3 xil Fantastik Zona (Biom)
    this.zones = [
      {
        name: 'NEON METROPOLIS',
        sky: 0x060918,
        fog: 0x060918,
        line: 0x00f0ff,
        accent: 0xff2a85
      },
      {
        name: 'CRYSTAL AETHER',
        sky: 0x130826,
        fog: 0x130826,
        line: 0xc084fc,
        accent: 0x38bdf8
      },
      {
        name: 'SOLAR FORGE',
        sky: 0x1c0b08,
        fog: 0x1c0b08,
        line: 0xff9f1c,
        accent: 0xff3b5c
      }
    ];
    this.currentZoneIdx = 0;

    this.initMaterials();
    this.initEnvironment();
  }

  initMaterials() {
    this.roadMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.75,
      metalness: 0.3
    });

    this.lineMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    this.sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

    this.barrierLowMat = new THREE.MeshStandardMaterial({
      color: 0xff3b5c,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.55,
      roughness: 0.25
    });

    this.barrierHighMat = new THREE.MeshStandardMaterial({
      color: 0xff9f1c,
      emissive: 0x9a3412,
      emissiveIntensity: 0.55,
      roughness: 0.25
    });

    this.trainMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x1e40af,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.2
    });

    this.crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffaa00,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.15
    });

    this.shieldPowerMat = new THREE.MeshStandardMaterial({
      color: 0x00ff88,
      emissive: 0x00cc66,
      emissiveIntensity: 0.8
    });

    this.magnetPowerMat = new THREE.MeshStandardMaterial({
      color: 0xff2a85,
      emissive: 0xcc1166,
      emissiveIntensity: 0.8
    });

    this.jetpackPowerMat = new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      emissive: 0xff6600,
      emissiveIntensity: 0.85
    });
  }

  initEnvironment() {
    for (let i = 0; i < this.numSegments; i++) {
      const zPos = 15 - i * this.segmentLength;
      this.createRoadSegment(zPos);
      this.createBuildingsForSegment(zPos);
    }

    // Osmonda suzib yuruvchi fantastik kristall orollar va halqalar
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.45,
      roughness: 0.4
    });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true });

    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const island = new THREE.Mesh(new THREE.OctahedronGeometry(2.6 + Math.random() * 2, 0), islandMat);
      island.position.set(side * (16 + Math.random() * 14), 16 + Math.random() * 12, -i * 24);
      this.scene.add(island);
      this.floatingIslands.push({
        mesh: island,
        baseY: island.position.y,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Uzoqdagi gigant kiber-portal halqasi
    this.portalRing = new THREE.Mesh(new THREE.TorusGeometry(24, 0.45, 12, 48), ringMat);
    this.portalRing.position.set(0, 14, -155);
    this.scene.add(this.portalRing);
  }

  createRoadSegment(zPos) {
    const group = new THREE.Group();

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(11.2, 0.4, this.segmentLength),
      this.roadMat
    );
    road.position.y = -0.2;
    road.receiveShadow = true;
    group.add(road);

    const linePositions = [-1.6, 1.6, -5.3, 5.3];
    linePositions.forEach((lx) => {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.06, this.segmentLength),
        this.lineMat
      );
      line.position.set(lx, 0.01, 0);
      group.add(line);
    });

    [-7.5, 7.5].forEach((sx) => {
      const walk = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.7, this.segmentLength),
        this.sidewalkMat
      );
      walk.position.set(sx, 0.15, 0);
      group.add(walk);
    });

    group.position.z = zPos;
    this.scene.add(group);
    this.roadSegments.push(group);
  }

  createBuildingsForSegment(zPos) {
    const colors = [0x0f172a, 0x172038, 0x131c36];
    const windowColors = [0x00f0ff, 0xff2a85, 0xc084fc, 0xffcc00];

    [-13.8, 13.8].forEach((bx) => {
      for (let offset = -8; offset <= 8; offset += 15) {
        const height = 14 + Math.random() * 24;
        const width = 6 + Math.random() * 2;
        const depth = 11;

        const bMat = new THREE.MeshStandardMaterial({
          color: colors[Math.floor(Math.random() * colors.length)],
          roughness: 0.6
        });

        const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), bMat);
        building.position.set(bx + (bx < 0 ? -Math.random() * 2 : Math.random() * 2), height / 2, zPos + offset);

        const stripColor = windowColors[Math.floor(Math.random() * windowColors.length)];
        const stripMat = new THREE.MeshBasicMaterial({ color: stripColor });
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.26, height * 0.78, 0.45), stripMat);
        strip.position.set(bx < 0 ? width / 2 + 0.05 : -width / 2 - 0.05, 0, 2);
        building.add(strip);

        this.scene.add(building);
        this.buildings.push(building);
      }
    });
  }

  setZone(zoneIndex) {
    const idx = zoneIndex % this.zones.length;
    if (idx === this.currentZoneIdx) return null;
    this.currentZoneIdx = idx;
    const z = this.zones[idx];
    this.scene.background.setHex(z.sky);
    this.scene.fog.color.setHex(z.fog);
    this.lineMat.color.setHex(z.line);
    this.portalRing.material.color.setHex(z.accent);
    return z.name;
  }

  reset() {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.coins.forEach((c) => this.scene.remove(c.mesh));
    this.powerups.forEach((p) => this.scene.remove(p.mesh));
    this.particles.forEach((pt) => this.scene.remove(pt.mesh));

    this.obstacles = [];
    this.coins = [];
    this.powerups = [];
    this.particles = [];
    this.spawnTimer = 0.45;

    this.currentZoneIdx = 0;
    const z0 = this.zones[0];
    this.scene.background.setHex(z0.sky);
    this.scene.fog.color.setHex(z0.fog);
    this.lineMat.color.setHex(z0.line);
  }

  spawnRow(hasJetpack) {
    const spawnZ = -165;

    // Agar o'yinchi Jetpackda uchayotgan bo'lsa, osmonda kristallar qatori yaratiladi
    if (hasJetpack) {
      const laneX = this.lanes[Math.floor(Math.random() * 3)];
      for (let c = 0; c < 6; c++) {
        this.createCrystal(laneX, 6.8, spawnZ - c * 2.5);
      }
      return;
    }

    const laneIndices = [0, 1, 2];
    for (let i = laneIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [laneIndices[i], laneIndices[j]] = [laneIndices[j], laneIndices[i]];
    }

    const obstacleCount = Math.random() < 0.48 ? 2 : 1;

    for (let i = 0; i < obstacleCount; i++) {
      const laneIdx = laneIndices[i];
      const x = this.lanes[laneIdx];
      const typeRoll = Math.random();

      if (typeRoll < 0.36) {
        this.createLowBarrier(x, spawnZ);
      } else if (typeRoll < 0.70) {
        this.createHighBarrier(x, spawnZ);
      } else {
        this.createTrainBlock(x, spawnZ);
      }
    }

    const freeLaneX = this.lanes[laneIndices[obstacleCount]];
    if (Math.random() < 0.16) {
      this.createPowerup(freeLaneX, spawnZ);
    } else {
      const coinCount = 3 + Math.floor(Math.random() * 4);
      for (let c = 0; c < coinCount; c++) {
        this.createCrystal(freeLaneX, 1.15, spawnZ - c * 2.6);
      }
    }
  }

  createLowBarrier(x, z) {
    const group = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 0.75), this.barrierLowMat);
    bar.position.y = 0.525;
    bar.castShadow = true;
    group.add(bar);

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.obstacles.push({
      mesh: group,
      minY: 0,
      maxY: 1.05,
      halfW: 1.1,
      halfD: 0.4
    });
  }

  createHighBarrier(x, z) {
    const group = new THREE.Group();

    const topBoard = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.35, 0.7), this.barrierHighMat);
    topBoard.position.y = 2.05;
    topBoard.castShadow = true;
    group.add(topBoard);

    const postGeo = new THREE.BoxGeometry(0.22, 2.7, 0.35);
    const leftPost = new THREE.Mesh(postGeo, this.sidewalkMat);
    leftPost.position.set(-1.15, 1.35, 0);
    group.add(leftPost);

    const rightPost = new THREE.Mesh(postGeo, this.sidewalkMat);
    rightPost.position.set(1.15, 1.35, 0);
    group.add(rightPost);

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.obstacles.push({
      mesh: group,
      minY: 1.32,
      maxY: 2.75,
      halfW: 1.15,
      halfD: 0.4
    });
  }

  createTrainBlock(x, z) {
    const group = new THREE.Group();
    const length = 9.5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.85, length), this.trainMat);
    body.position.y = 1.425;
    body.castShadow = true;
    group.add(body);

    const lightMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    [-0.75, 0.75].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.1), lightMat);
      lamp.position.set(lx, 0.75, length / 2 + 0.02);
      group.add(lamp);
    });

    group.position.set(x, 0, z - length * 0.35);
    this.scene.add(group);
    this.obstacles.push({
      mesh: group,
      minY: 0,
      maxY: 2.85,
      halfW: 1.18,
      halfD: length / 2 - 0.2
    });
  }

  createCrystal(x, y, z) {
    // 3D Sehrli Olmos / Kristall shakli
    const geo = new THREE.OctahedronGeometry(0.52, 0);
    geo.scale(0.85, 1.25, 0.85);
    const mesh = new THREE.Mesh(geo, this.crystalMat);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.coins.push({ mesh, baseY: y });
  }

  createPowerup(x, z) {
    const roll = Math.random();
    let type = 'shield';
    let mat = this.shieldPowerMat;
    if (roll < 0.36) {
      type = 'shield';
      mat = this.shieldPowerMat;
    } else if (roll < 0.72) {
      type = 'magnet';
      mat = this.magnetPowerMat;
    } else {
      type = 'jetpack';
      mat = this.jetpackPowerMat;
    }

    const geo = new THREE.IcosahedronGeometry(0.68, 0);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 1.35, z);
    this.scene.add(mesh);
    this.powerups.push({ mesh, type });
  }

  spawnBurst(pos, colorHex, count = 12) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 10,
        vy: Math.random() * 8 + 2,
        vz: (Math.random() - 0.5) * 10,
        life: 0.48
      });
    }
  }

  update(dt, speed, player, elapsedTime, callbacks) {
    const moveDist = speed * dt;
    const totalLength = this.segmentLength * this.numSegments;

    this.roadSegments.forEach((seg) => {
      seg.position.z += moveDist;
      if (seg.position.z > this.segmentLength) {
        seg.position.z -= totalLength;
      }
    });

    this.buildings.forEach((b) => {
      b.position.z += moveDist;
      if (b.position.z > 25) {
        b.position.z -= totalLength;
      }
    });

    // Suzuvchi fantastik orollar va portal animatsiyasi
    this.floatingIslands.forEach((isl) => {
      isl.mesh.position.z += moveDist * 0.45;
      isl.mesh.rotation.y += dt * 0.6;
      isl.mesh.position.y = isl.baseY + Math.sin(elapsedTime * 1.5 + isl.phase) * 1.4;
      if (isl.mesh.position.z > 20) {
        isl.mesh.position.z -= 240;
      }
    });

    if (this.portalRing) {
      this.portalRing.rotation.z += dt * 0.35;
    }

    // Yangi obyektlar yaratish
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnRow(player.hasJetpack);
      this.spawnTimer = player.hasJetpack ? 0.35 : Math.max(0.6, 22 / speed);
    }

    const pBox = player.getHitbox();

    // To'siqlar va to'qnashuv
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.mesh.position.z += moveDist;

      const ox = obs.mesh.position.x;
      const oz = obs.mesh.position.z;

      const hitX = pBox.maxX > ox - obs.halfW && pBox.minX < ox + obs.halfW;
      const hitY = pBox.maxY > obs.minY && pBox.minY < obs.maxY;
      const hitZ = pBox.maxZ > oz - obs.halfD && pBox.minZ < oz + obs.halfD;

      if (hitX && hitY && hitZ) {
        if (player.hasShield || player.hasJetpack) {
          if (player.hasShield && !player.hasJetpack) {
            player.hasShield = false;
            player.shieldTimer = 0;
            player.shieldMesh.visible = false;
          }
          this.spawnBurst(obs.mesh.position, 0x00ff88, 16);
          this.scene.remove(obs.mesh);
          this.obstacles.splice(i, 1);
          callbacks.onShieldBreak();
          continue;
        } else {
          this.spawnBurst(player.mesh.position, 0xff2a85, 22);
          callbacks.onCrash();
          return;
        }
      }

      if (oz - obs.halfD > 16) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Kristallar (tangalar)
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.mesh.position.z += moveDist;
      coin.mesh.rotation.y += dt * 4;
      coin.mesh.position.y = coin.baseY + Math.sin(elapsedTime * 5 + i) * 0.14;

      if (player.hasMagnet && coin.mesh.position.z > -32 && coin.mesh.position.z < 5) {
        coin.mesh.position.x += (player.mesh.position.x - coin.mesh.position.x) * Math.min(1, dt * 12);
        coin.mesh.position.y += (player.y + 1.1 - coin.mesh.position.y) * Math.min(1, dt * 12);
        coin.mesh.position.z += (0 - coin.mesh.position.z) * Math.min(1, dt * 9);
      }

      const dx = Math.abs(coin.mesh.position.x - player.mesh.position.x);
      const dy = Math.abs(coin.mesh.position.y - (player.y + 1.1));
      const dz = Math.abs(coin.mesh.position.z);

      if (dx < 1.1 && dy < 1.4 && dz < 1.1) {
        this.spawnBurst(coin.mesh.position, 0xffd700, 8);
        this.scene.remove(coin.mesh);
        this.coins.splice(i, 1);
        callbacks.onCoin();
        continue;
      }

      if (coin.mesh.position.z > 14) {
        this.scene.remove(coin.mesh);
        this.coins.splice(i, 1);
      }
    }

    // Power-uplar
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.mesh.position.z += moveDist;
      pu.mesh.rotation.y += dt * 3.2;
      pu.mesh.rotation.x += dt * 1.8;

      const dx = Math.abs(pu.mesh.position.x - player.mesh.position.x);
      const dy = Math.abs(pu.mesh.position.y - (player.y + 1.1));
      const dz = Math.abs(pu.mesh.position.z);

      if (dx < 1.2 && dy < 1.45 && dz < 1.2) {
        const burstColor = pu.type === 'shield' ? 0x00ff88 : (pu.type === 'jetpack' ? 0xffaa00 : 0xff2a85);
        this.spawnBurst(pu.mesh.position, burstColor, 16);
        this.scene.remove(pu.mesh);
        this.powerups.splice(i, 1);
        callbacks.onPowerup(pu.type);
        continue;
      }

      if (pu.mesh.position.z > 14) {
        this.scene.remove(pu.mesh);
        this.powerups.splice(i, 1);
      }
    }

    // Zarrachalar
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.vy -= 18 * dt;
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 2));
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }
  }
}
