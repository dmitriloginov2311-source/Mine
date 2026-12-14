window.MC = window.MC || {};

(function (MC) {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        const sr = this.ctx.sampleRate;
        this.noiseBuffer = this.ctx.createBuffer(1, sr * 1.5, sr);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    playNoise({ duration = 0.08, filterType = "bandpass", freq = 800, q = 1.2, gain = 0.15, endFreq = null }) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx || !this.noiseBuffer) return;

      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      if (endFreq) filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      filter.Q.value = q;

      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(amp);
      amp.connect(this.ctx.destination);

      src.start(now, Math.random() * 0.5, duration);
    }

    playTone({ type = "triangle", freq = 220, endFreq = 110, duration = 0.1, gain = 0.15, delay = 0 }) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);

      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(amp);
      amp.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    getBlockPitch(blockId) {
      const B = MC.BLOCK;
      if (blockId === B.STONE || blockId === B.COBBLESTONE || blockId === B.IRON_ORE || blockId === B.COAL_ORE || blockId === B.FURNACE) return 1100;
      if (blockId === B.OAK_LOG || blockId === B.OAK_PLANKS || blockId === B.CRAFTING_TABLE || blockId === B.CHEST) return 650;
      if (blockId === B.SAND || blockId === B.GRAVEL) return 1500;
      return 480;
    }

    playStep(blockId) {
      const f = this.getBlockPitch(blockId);
      this.playNoise({ duration: 0.055, filterType: "bandpass", freq: f, q: 1.5, gain: 0.06 });
    }

    playBreak(blockId) {
      const f = this.getBlockPitch(blockId);
      this.playNoise({ duration: 0.14, filterType: "bandpass", freq: f * 1.15, endFreq: f * 0.5, q: 1.0, gain: 0.22 });
      this.playTone({ type: "triangle", freq: 150, endFreq: 55, duration: 0.11, gain: 0.16 });
    }

    playPlace(blockId) {
      const f = this.getBlockPitch(blockId);
      this.playNoise({ duration: 0.07, filterType: "bandpass", freq: f * 1.3, q: 1.4, gain: 0.15 });
      this.playTone({ type: "sine", freq: 190, endFreq: 95, duration: 0.07, gain: 0.14 });
    }

    playPickup() {
      this.playTone({ type: "sine", freq: 540, endFreq: 1040, duration: 0.07, gain: 0.14 });
    }

    playHit(isCrit = false) {
      this.playNoise({ duration: 0.09, filterType: "highpass", freq: isCrit ? 1300 : 900, gain: 0.2 });
      this.playTone({ type: "sawtooth", freq: isCrit ? 260 : 170, endFreq: 50, duration: 0.12, gain: 0.2 });
    }

    playBow() {
      this.playTone({ type: "triangle", freq: 520, endFreq: 180, duration: 0.14, gain: 0.14 });
    }

    playExplosion() {
      this.playNoise({ duration: 0.75, filterType: "lowpass", freq: 380, endFreq: 55, q: 0.8, gain: 0.45 });
      this.playTone({ type: "sawtooth", freq: 95, endFreq: 28, duration: 0.55, gain: 0.3 });
    }

    playChew() {
      this.playNoise({ duration: 0.05, filterType: "bandpass", freq: 1250 + Math.random() * 350, q: 1.4, gain: 0.12 });
    }

    playBurp() {
      this.playTone({ type: "sawtooth", freq: 135, endFreq: 75, duration: 0.18, gain: 0.13 });
    }

    playHurt() {
      this.playTone({ type: "sawtooth", freq: 210, endFreq: 85, duration: 0.16, gain: 0.22 });
      this.playNoise({ duration: 0.1, filterType: "bandpass", freq: 600, gain: 0.14 });
    }
  }

  class SkyManager {
    constructor(scene) {
      this.scene = scene;
      this.group = new THREE.Group();
      this.scene.add(this.group);

      const sunGeo = new THREE.PlaneGeometry(14, 14);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff59e, side: THREE.DoubleSide, fog: false });
      this.sun = new THREE.Mesh(sunGeo, sunMat);
      this.group.add(this.sun);

      const moonGeo = new THREE.PlaneGeometry(11, 11);
      const moonMat = new THREE.MeshBasicMaterial({ color: 0xdce6ff, side: THREE.DoubleSide, fog: false });
      this.moon = new THREE.Mesh(moonGeo, moonMat);
      this.group.add(this.moon);

      const starCount = 350;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.48;
        const r = 135;
        starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
        starPos[i * 3 + 1] = Math.sin(phi) * r + 10;
        starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, transparent: true, opacity: 0, fog: false });
      this.stars = new THREE.Points(starGeo, this.starMat);
      this.group.add(this.stars);

      this.clouds = new THREE.Group();
      const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, fog: true });
      for (let i = 0; i < 24; i++) {
        const w = 10 + Math.floor(Math.random() * 14);
        const d = 6 + Math.floor(Math.random() * 10);
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.8, d), cloudMat);
        m.position.set((Math.random() - 0.5) * 240, 62 + (i % 3) * 1.5, (Math.random() - 0.5) * 240);
        this.clouds.add(m);
      }
      this.scene.add(this.clouds);
    }

    update(px, pz, timeOfDay, dt) {
      this.group.position.set(px, 0, pz);
      const angle = timeOfDay * Math.PI * 2;
      const dist = 130;

      this.sun.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, 15);
      this.sun.lookAt(px, 0, pz);

      this.moon.position.set(-Math.cos(angle) * dist, -Math.sin(angle) * dist, -15);
      this.moon.lookAt(px, 0, pz);

      const dayFactor = Math.sin(angle) * 0.5 + 0.5;
      this.starMat.opacity = dayFactor < 0.45 ? Math.min(0.9, (0.45 - dayFactor) * 2.5) : 0;

      for (const c of this.clouds.children) {
        c.position.x += dt * 1.4;
        if (c.position.x - px > 120) c.position.x -= 240;
        if (c.position.x - px < -120) c.position.x += 240;
        if (c.position.z - pz > 120) c.position.z -= 240;
        if (c.position.z - pz < -120) c.position.z += 240;
      }
    }
  }

  class ParticleSystem {
    constructor(scene) {
      this.scene = scene;
      this.particles = [];
    }

    getBlockColor(id) {
      const B = MC.BLOCK;
      const map = {
        [B.GRASS]: 0x568a32,
        [B.DIRT]: 0x866043,
        [B.STONE]: 0x7f7f7f,
        [B.COBBLESTONE]: 0x6e6e6e,
        [B.OAK_LOG]: 0x6b5130,
        [B.OAK_PLANKS]: 0xb6925c,
        [B.OAK_LEAVES]: 0x3b7021,
        [B.SAND]: 0xdfd69f,
        [B.GRAVEL]: 0x868282,
        [B.COAL_ORE]: 0x333333,
        [B.IRON_ORE]: 0xd8af93,
        [B.GOLD_ORE]: 0xfcee4b,
        [B.DIAMOND_ORE]: 0x5decf5,
        [B.GLASS]: 0xd8f2f5,
        [B.WOOL_WHITE]: 0xf5f5f5,
        [B.TALL_GRASS]: 0x54912d,
        [B.FLOWER_RED]: 0xcc1818,
        [B.FLOWER_YELLOW]: 0xf0c818
      };
      return map[id] || 0x999999;
    }

    spawnBlockBreak(bx, by, bz, blockId) {
      const col = this.getBlockColor(blockId);
      for (let i = 0; i < 14; i++) {
        const s = 0.08 + Math.random() * 0.08;
        const geo = new THREE.BoxGeometry(s, s, s);
        const mat = new THREE.MeshLambertMaterial({ color: col });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(
          bx + 0.2 + Math.random() * 0.6,
          by + 0.2 + Math.random() * 0.6,
          bz + 0.2 + Math.random() * 0.6
        );
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 4.2, 1.8 + Math.random() * 3.0, (Math.random() - 0.5) * 4.2),
          life: 0.45 + Math.random() * 0.25
        });
      }
    }

    spawnCritSparks(cx, cy, cz) {
      for (let i = 0; i < 14; i++) {
        const geo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
        const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffd166 : 0xffffff });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(cx, cy, cz);
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 5.5, 1.5 + Math.random() * 3.5, (Math.random() - 0.5) * 5.5),
          life: 0.35 + Math.random() * 0.15
        });
      }
    }

    spawnFoodCrumbs(px, py, pz, dir) {
      for (let i = 0; i < 4; i++) {
        const geo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
        const mat = new THREE.MeshBasicMaterial({ color: 0xc98a4b });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(px + dir.x * 0.45, py - 0.18, pz + dir.z * 0.45);
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 2.2, 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 2.2),
          life: 0.28
        });
      }
    }

    spawnExplosion(cx, cy, cz) {
      for (let i = 0; i < 28; i++) {
        const s = 0.22 + Math.random() * 0.25;
        const geo = new THREE.BoxGeometry(s, s, s);
        const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffaa33 : 0x555555 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(cx, cy, cz);
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 11, 2 + Math.random() * 7, (Math.random() - 0.5) * 11),
          life: 0.55 + Math.random() * 0.35
        });
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.vel.y -= 16 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 6;
        p.mesh.rotation.y += dt * 6;
        if (p.life <= 0) {
          this.scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          p.mesh.material.dispose();
          this.particles.splice(i, 1);
        }
      }
    }
  }

  class DropManager {
    constructor(scene, atlas, sound) {
      this.scene = scene;
      this.atlas = atlas;
      this.sound = sound;
      this.drops = [];
      this.itemTexCache = new Map();
    }

    createDropMesh(id) {
      const info = MC.getItemInfo(id);
      if (info && info.isBlock && !info.cross) {
        const geo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
        const uvAttr = geo.attributes.uv;
        const tiles = [
          info.side !== undefined ? info.side : info.all,
          info.side !== undefined ? info.side : info.all,
          info.top !== undefined ? info.top : info.all,
          info.bottom !== undefined ? info.bottom : info.all,
          info.side !== undefined ? info.side : info.all,
          info.side !== undefined ? info.side : info.all
        ];
        for (let f = 0; f < 6; f++) {
          const [u0, v0, u1, v1] = MC.getTileUV(tiles[f]);
          const base = f * 4;
          uvAttr.setXY(base,     u0, v1);
          uvAttr.setXY(base + 1, u1, v1);
          uvAttr.setXY(base + 2, u0, v0);
          uvAttr.setXY(base + 3, u1, v0);
        }
        uvAttr.needsUpdate = true;
        const mat = new THREE.MeshLambertMaterial({ map: this.atlas.texture });
        return new THREE.Mesh(geo, mat);
      }

      let tex = this.itemTexCache.get(id);
      if (!tex && this.atlas.iconUrls[id]) {
        const img = new Image();
        img.src = this.atlas.iconUrls[id];
        tex = new THREE.Texture(img);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        img.onload = () => { tex.needsUpdate = true; };
        this.itemTexCache.set(id, tex);
      }
      const geo = new THREE.PlaneGeometry(0.34, 0.34);
      const mat = new THREE.MeshBasicMaterial({
        map: tex || null,
        transparent: true,
        alphaTest: 0.1,
        side: THREE.DoubleSide
      });
      return new THREE.Mesh(geo, mat);
    }

    spawnDrop(x, y, z, id, count = 1, durability = null, throwDir = null) {
      if (!id || count <= 0) return;

      const info = MC.getItemInfo(id);
      const maxStack = info ? (info.stack || 64) : 64;
      if (maxStack > 1 && !throwDir) {
        for (const d of this.drops) {
          if (d.id === id && d.count < maxStack && d.pos.distanceToSquared(new THREE.Vector3(x, y, z)) < 1.4) {
            const add = Math.min(count, maxStack - d.count);
            d.count += add;
            d.life = 60.0;
            count -= add;
            if (count <= 0) return;
          }
        }
      }

      const mesh = this.createDropMesh(id);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);

      const vel = throwDir
        ? new THREE.Vector3(throwDir.x * 5.2, 2.6, throwDir.z * 5.2)
        : new THREE.Vector3((Math.random() - 0.5) * 2.6, 3.4, (Math.random() - 0.5) * 2.6);

      this.drops.push({
        id,
        count,
        durability,
        mesh,
        pos: new THREE.Vector3(x, y, z),
        vel,
        life: 60.0,
        age: Math.random() * 6,
        pickupDelay: throwDir ? 1.2 : 0.35
      });
    }

    removeDrop(index) {
      const d = this.drops[index];
      this.scene.remove(d.mesh);
      d.mesh.geometry.dispose();
      d.mesh.material.dispose();
      this.drops.splice(index, 1);
    }

    update(player, world, dt) {
      const targetPos = new THREE.Vector3(player.pos.x, player.pos.y + 0.85, player.pos.z);

      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        d.life -= dt;
        d.age += dt;
        if (d.pickupDelay > 0) d.pickupDelay -= dt;

        if (d.life <= 0) {
          this.removeDrop(i);
          continue;
        }

        if (d.life < 5.0) {
          d.mesh.visible = Math.floor(d.life * 8) % 2 === 0;
        } else {
          d.mesh.visible = true;
        }

        d.vel.y -= 18.0 * dt;

        const nx = d.pos.x + d.vel.x * dt;
        const blockX = world.getBlock(Math.floor(nx), Math.floor(d.pos.y), Math.floor(d.pos.z));
        if (!MC.BLOCK_DEF[blockX]?.solid) d.pos.x = nx;
        else d.vel.x *= -0.4;

        const nz = d.pos.z + d.vel.z * dt;
        const blockZ = world.getBlock(Math.floor(d.pos.x), Math.floor(d.pos.y), Math.floor(nz));
        if (!MC.BLOCK_DEF[blockZ]?.solid) d.pos.z = nz;
        else d.vel.z *= -0.4;

        const ny = d.pos.y + d.vel.y * dt;
        const blockBelow = world.getBlock(Math.floor(d.pos.x), Math.floor(ny - 0.14), Math.floor(d.pos.z));
        if (MC.BLOCK_DEF[blockBelow]?.solid && d.vel.y <= 0) {
          d.pos.y = Math.floor(ny - 0.14) + 1.14;
          d.vel.y = 0;
          d.vel.x *= 0.82;
          d.vel.z *= 0.82;
        } else {
          d.pos.y = ny;
        }

        if (d.pickupDelay <= 0 && player.hp > 0) {
          const dist = d.pos.distanceTo(targetPos);
          if (dist < 2.2) {
            d.pos.lerp(targetPos, Math.min(1, dt * 8.5));
          }
          if (dist < 0.78) {
            if (player.addItem(d.id, d.count, d.durability)) {
              if (this.sound) this.sound.playPickup();
              this.removeDrop(i);
              continue;
            }
          }
        }

        const hover = Math.sin(d.age * 3.4) * 0.055;
        d.mesh.position.set(d.pos.x, d.pos.y + hover, d.pos.z);
        d.mesh.rotation.y += dt * 2.2;
      }
    }
  }

  class FirstPersonHand {
    constructor(camera, atlas) {
      this.camera = camera;
      this.atlas = atlas;
      this.root = new THREE.Group();
      this.camera.add(this.root);

      this.currentItemId = -1;
      this.swingTimer = 0;
      this.walkBob = 0;
      this.voxelMeshes = new Map();

      const armGeo = new THREE.BoxGeometry(0.18, 0.18, 0.52);
      const armMat = new THREE.MeshBasicMaterial({ color: 0xd49b76 });
      this.armMesh = new THREE.Mesh(armGeo, armMat);
      this.armMesh.position.set(0.36, -0.32, -0.45);
      this.armMesh.rotation.set(0.25, -0.35, 0.15);
      this.root.add(this.armMesh);

      const blockGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
      this.blockMat = new THREE.MeshBasicMaterial({ map: atlas.texture });
      this.blockMesh = new THREE.Mesh(blockGeo, this.blockMat);
      this.blockMesh.position.set(0.38, -0.30, -0.52);
      this.blockMesh.rotation.set(0.2, 0.72, 0);
      this.blockMesh.visible = false;
      this.root.add(this.blockMesh);

      this.voxelHolder = new THREE.Group();
      this.voxelHolder.position.set(0.38, -0.25, -0.50);
      this.voxelHolder.rotation.set(0.15, -0.75, 0.25);
      this.root.add(this.voxelHolder);
    }

    setBlockUV(blockId) {
      const def = MC.BLOCK_DEF[blockId];
      if (!def) return;
      const uvAttr = this.blockMesh.geometry.attributes.uv;
      const tiles = [
        def.side !== undefined ? def.side : def.all,
        def.side !== undefined ? def.side : def.all,
        def.top !== undefined ? def.top : def.all,
        def.bottom !== undefined ? def.bottom : def.all,
        def.side !== undefined ? def.side : def.all,
        def.side !== undefined ? def.side : def.all
      ];
      for (let f = 0; f < 6; f++) {
        const [u0, v0, u1, v1] = MC.getTileUV(tiles[f]);
        const base = f * 4;
        uvAttr.setXY(base,     u0, v1);
        uvAttr.setXY(base + 1, u1, v1);
        uvAttr.setXY(base + 2, u0, v0);
        uvAttr.setXY(base + 3, u1, v0);
      }
      uvAttr.needsUpdate = true;
    }

    buildVoxelItemMesh(id, dataUrl) {
      const mesh = new THREE.Group();
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 16;
        c.height = 16;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, 16, 16);
        const pixels = ctx.getImageData(0, 0, 16, 16).data;

        const pos = [];
        const col = [];
        const idx = [];
        const pxSize = 0.022;
        const depth = 0.024;

        const faces = [
          { dir: [0,0,1],  s: 1.0,  c: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
          { dir: [0,0,-1], s: 0.85, c: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]] },
          { dir: [1,0,0],  s: 0.78, c: [[1,0,1],[1,0,0],[1,1,0],[1,1,1]] },
          { dir: [-1,0,0], s: 0.78, c: [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] },
          { dir: [0,1,0],  s: 0.95, c: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]] },
          { dir: [0,-1,0], s: 0.65, c: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] }
        ];

        const isOpaque = (x, y) => {
          if (x < 0 || x >= 16 || y < 0 || y >= 16) return false;
          return pixels[(y * 16 + x) * 4 + 3] > 128;
        };

        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (!isOpaque(x, y)) continue;
            const i4 = (y * 16 + x) * 4;
            const r = pixels[i4] / 255;
            const g = pixels[i4 + 1] / 255;
            const b = pixels[i4 + 2] / 255;

            const vx = (x - 8) * pxSize;
            const vy = (8 - y) * pxSize;

            for (const f of faces) {
              if (f.dir[2] === 0 && isOpaque(x + f.dir[0], y - f.dir[1])) continue;
              const base = pos.length / 3;
              for (let k = 0; k < 4; k++) {
                pos.push(
                  vx + f.c[k][0] * pxSize,
                  vy + (f.c[k][1] - 1) * pxSize,
                  (f.c[k][2] - 0.5) * depth
                );
                col.push(r * f.s, g * f.s, b * f.s);
              }
              idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
            }
          }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        geo.setIndex(idx);
        const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
        mesh.add(new THREE.Mesh(geo, mat));
      };
      img.src = dataUrl;
      return mesh;
    }

    syncHeldItem(item) {
      const id = item ? item.id : 0;
      if (id === this.currentItemId) return;
      this.currentItemId = id;

      this.armMesh.visible = false;
      this.blockMesh.visible = false;
      this.voxelHolder.clear();

      if (!id) {
        this.armMesh.visible = true;
        return;
      }

      const info = MC.getItemInfo(id);
      if (info && info.isBlock && !info.cross) {
        this.setBlockUV(id);
        this.blockMesh.visible = true;
      } else if (this.atlas.iconUrls[id]) {
        let vMesh = this.voxelMeshes.get(id);
        if (!vMesh) {
          vMesh = this.buildVoxelItemMesh(id, this.atlas.iconUrls[id]);
          this.voxelMeshes.set(id, vMesh);
        }
        this.voxelHolder.add(vMesh);
      } else {
        this.armMesh.visible = true;
      }
    }

    triggerSwing() {
      this.swingTimer = 0.24;
    }

    update(player, dt) {
      const held = player.hotbar[player.selectedSlot];
      this.syncHeldItem(held);

      const speed = Math.hypot(player.vel.x, player.vel.z);
      if (speed > 0.2 && player.onGround) {
        this.walkBob += dt * speed * 2.1;
      }

      const bobX = Math.cos(this.walkBob) * 0.018;
      const bobY = Math.abs(Math.sin(this.walkBob)) * 0.022;

      let swingRotX = 0;
      let swingPosZ = 0;
      let eatOffsetX = 0;
      let eatOffsetY = 0;

      // Анимация поедания (подносим еду к центру экрана и покачиваем)
      if (player.isEating && player.eatProgress > 0) {
        eatOffsetX = -0.22;
        eatOffsetY = 0.14 + Math.sin(player.eatProgress * 28) * 0.03;
      } else if (this.swingTimer > 0) {
        this.swingTimer = Math.max(0, this.swingTimer - dt);
        const phase = Math.sin((1 - this.swingTimer / 0.24) * Math.PI);
        swingRotX = -phase * 0.85;
        swingPosZ = -phase * 0.14;
      }

      this.root.position.set(bobX + eatOffsetX, -bobY + eatOffsetY, swingPosZ);
      this.root.rotation.set(swingRotX, 0, 0);
    }
  }

  class EffectsManager {
    constructor(scene, camera, atlas) {
      this.sound = new SoundEngine();
      this.sky = new SkyManager(scene);
      this.particles = new ParticleSystem(scene);
      this.drops = new DropManager(scene, atlas, this.sound);
      this.hand = new FirstPersonHand(camera, atlas);
    }

    update(player, world, dt) {
      this.sky.update(player.pos.x, player.pos.z, world.timeOfDay, dt);
      this.particles.update(dt);
      this.drops.update(player, world, dt);
      this.hand.update(player, dt);
    }
  }

  MC.EffectsManager = EffectsManager;
})(window.MC);
