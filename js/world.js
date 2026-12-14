window.MC = window.MC || {};

(function (MC) {
  const RENDER_DISTANCE = 5;

  const FACES = [
    {
      dir: [1, 0, 0], shade: 0.78, type: "side",
      corners: [[1,0,1],[1,0,0],[1,1,0],[1,1,1]],
      aoDirs: [
        [[1,-1,0],[1,0,1],[1,-1,1]],
        [[1,-1,0],[1,0,-1],[1,-1,-1]],
        [[1,1,0],[1,0,-1],[1,1,-1]],
        [[1,1,0],[1,0,1],[1,1,1]]
      ]
    },
    {
      dir: [-1, 0, 0], shade: 0.78, type: "side",
      corners: [[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
      aoDirs: [
        [[-1,-1,0],[-1,0,-1],[-1,-1,-1]],
        [[-1,-1,0],[-1,0,1],[-1,-1,1]],
        [[-1,1,0],[-1,0,1],[-1,1,1]],
        [[-1,1,0],[-1,0,-1],[-1,1,-1]]
      ]
    },
    {
      dir: [0, 1, 0], shade: 1.00, type: "top",
      corners: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]],
      aoDirs: [
        [[-1,1,0],[0,1,1],[-1,1,1]],
        [[1,1,0],[0,1,1],[1,1,1]],
        [[1,1,0],[0,1,-1],[1,1,-1]],
        [[-1,1,0],[0,1,-1],[-1,1,-1]]
      ]
    },
    {
      dir: [0, -1, 0], shade: 0.55, type: "bottom",
      corners: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]],
      aoDirs: [
        [[-1,-1,0],[0,-1,-1],[-1,-1,-1]],
        [[1,-1,0],[0,-1,-1],[1,-1,-1]],
        [[1,-1,0],[0,-1,1],[1,-1,1]],
        [[-1,-1,0],[0,-1,1],[-1,-1,1]]
      ]
    },
    {
      dir: [0, 0, 1], shade: 0.88, type: "side",
      corners: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]],
      aoDirs: [
        [[0,-1,1],[-1,0,1],[-1,-1,1]],
        [[0,-1,1],[1,0,1],[1,-1,1]],
        [[0,1,1],[1,0,1],[1,1,1]],
        [[0,1,1],[-1,0,1],[-1,1,1]]
      ]
    },
    {
      dir: [0, 0, -1], shade: 0.88, type: "side",
      corners: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]],
      aoDirs: [
        [[0,-1,-1],[1,0,-1],[1,-1,-1]],
        [[0,-1,-1],[-1,0,-1],[-1,-1,-1]],
        [[0,1,-1],[-1,0,-1],[-1,1,-1]],
        [[0,1,-1],[1,0,-1],[1,1,-1]]
      ]
    }
  ];

  const SMELT_RECIPES = {
    [MC.BLOCK.IRON_ORE]:  MC.ITEM.IRON_INGOT,
    [MC.BLOCK.GOLD_ORE]:  MC.ITEM.GOLD_INGOT,
    [MC.BLOCK.SAND]:      MC.BLOCK.GLASS,
    [MC.ITEM.RAW_BEEF]:   MC.ITEM.COOKED_BEEF,
    [MC.ITEM.RAW_MUTTON]: MC.ITEM.COOKED_MUTTON
  };

  const FUEL_VALUES = {
    [MC.ITEM.COAL]:        40,
    [MC.BLOCK.OAK_LOG]:    10,
    [MC.BLOCK.OAK_PLANKS]: 10,
    [MC.ITEM.STICK]:       3
  };

  class World {
    constructor(scene, seed, atlasTexture, savedData = null) {
      this.scene = scene;
      this.seed = seed || 202605;
      this.noise = new MC.SeededNoise(this.seed);
      this.villages = MC.VillageManager ? new MC.VillageManager(this.noise) : null;

      this.chunks = new Map();
      this.mods = new Map();
      this.blockEntities = new Map();
      this.torches = new Set();

      if (savedData) {
        const modsObj = savedData.mods || savedData;
        for (const [k, v] of Object.entries(modsObj)) {
          if (typeof v === "number") {
            this.mods.set(k, v);
            if (v === MC.BLOCK.TORCH) this.torches.add(k);
          }
        }
        if (savedData.entities) {
          for (const [k, v] of Object.entries(savedData.entities)) {
            this.blockEntities.set(k, v);
          }
        }
      }

      this.opaqueMat = new THREE.MeshLambertMaterial({
        map: atlasTexture,
        vertexColors: true
      });

      this.transMat = new THREE.MeshLambertMaterial({
        map: atlasTexture,
        vertexColors: true,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide
      });

      this.waterAnimTimer = 0;
      this.timeOfDay = 0.25;
      this.setupLighting();
      this.update(0, 0, 0.016);
    }

    setupLighting() {
      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.62);
      this.scene.add(this.ambientLight);

      this.sunLight = new THREE.DirectionalLight(0xfff5e0, 0.85);
      this.sunLight.position.set(60, 120, 40);
      this.scene.add(this.sunLight);

      // Пул тёплых точечных источников света для ближайших факелов
      this.torchLights = [];
      for (let i = 0; i < 6; i++) {
        const pl = new THREE.PointLight(0xff9b3d, 0, 11, 1.6);
        this.scene.add(pl);
        this.torchLights.push(pl);
      }
    }

    updateTorchLights(px, pz) {
      if (!this.torchLights) return;
      const nearby = [];
      for (const key of this.torches) {
        const parts = key.split(",");
        const tx = Number(parts[0]) + 0.5;
        const ty = Number(parts[1]) + 0.75;
        const tz = Number(parts[2]) + 0.5;
        const d2 = (tx - px) * (tx - px) + (tz - pz) * (tz - pz);
        if (d2 < 900) nearby.push({ tx, ty, tz, d2 });
      }
      nearby.sort((a, b) => a.d2 - b.d2);

      const flicker = 1.15 + Math.sin(performance.now() * 0.012) * 0.08;
      for (let i = 0; i < this.torchLights.length; i++) {
        const light = this.torchLights[i];
        if (i < nearby.length) {
          light.position.set(nearby[i].tx, nearby[i].ty, nearby[i].tz);
          light.intensity = flicker;
        } else {
          light.intensity = 0;
        }
      }
    }

    chunkKey(cx, cz) {
      return `${cx},${cz}`;
    }

    getBlockEntity(wx, wy, wz) {
      const key = `${wx},${wy},${wz}`;
      if (this.blockEntities.has(key)) return this.blockEntities.get(key);

      const id = this.getBlock(wx, wy, wz);
      if (id === MC.BLOCK.CHEST) {
        const slots = new Array(27).fill(null);
        if (!this.mods.has(key)) {
          const rand = MC.mulberry32((wx * 73856093) ^ (wy * 19349663) ^ (wz * 83492791) ^ this.seed);
          const pool = [
            { id: MC.ITEM.BREAD, min: 2, max: 5 },
            { id: MC.ITEM.APPLE, min: 1, max: 4 },
            { id: MC.ITEM.IRON_INGOT, min: 1, max: 4 },
            { id: MC.ITEM.COAL, min: 2, max: 6 },
            { id: MC.BLOCK.OAK_PLANKS, min: 4, max: 12 },
            { id: MC.ITEM.STICK, min: 3, max: 8 }
          ];
          for (const item of pool) {
            if (rand() < 0.65) {
              const slotIdx = Math.floor(rand() * 27);
              const count = item.min + Math.floor(rand() * (item.max - item.min + 1));
              slots[slotIdx] = { id: item.id, count };
            }
          }
          if (rand() < 0.18) {
            slots[13] = { id: MC.ITEM.DIAMOND, count: 1 };
          }
        }
        const ent = { type: "chest", slots };
        this.blockEntities.set(key, ent);
        return ent;
      }

      if (id === MC.BLOCK.FURNACE) {
        const ent = {
          type: "furnace",
          input: null,
          fuel: null,
          output: null,
          burnTime: 0,
          maxBurn: 1,
          cookProgress: 0
        };
        this.blockEntities.set(key, ent);
        return ent;
      }

      return null;
    }

    removeBlockEntity(wx, wy, wz) {
      const key = `${wx},${wy},${wz}`;
      const ent = this.blockEntities.get(key);
      this.blockEntities.delete(key);
      return ent;
    }

    generateChunkData(cx, cz) {
      const size = MC.CHUNK_SIZE;
      const height = MC.WORLD_HEIGHT;
      const data = new Uint8Array(size * height * size);
      const B = MC.BLOCK;

      const idx = (lx, y, lz) => (y * size + lz) * size + lx;
      const setLocal = (lx, y, lz, id) => {
        if (lx >= 0 && lx < size && lz >= 0 && lz < size && y >= 0 && y < height) {
          data[idx(lx, y, lz)] = id;
        }
      };

      const x0 = cx * size;
      const z0 = cz * size;

      for (let lx = 0; lx < size; lx++) {
        for (let lz = 0; lz < size; lz++) {
          const wx = x0 + lx;
          const wz = z0 + lz;

          if (Math.abs(wx) > MC.WORLD_HALF || Math.abs(wz) > MC.WORLD_HALF) {
            for (let y = 0; y < height; y++) setLocal(lx, y, lz, B.BEDROCK);
            continue;
          }

          const biome = this.noise.getBiome(wx, wz);
          const h = this.noise.getTerrainHeight(wx, wz);

          setLocal(lx, 0, lz, B.BEDROCK);

          for (let y = 1; y <= h; y++) {
            if (this.noise.isCave(wx, y, wz) && y < h - 2) {
              setLocal(lx, y, lz, B.AIR);
              continue;
            }

            if (y === h) {
              if (h <= MC.SEA_LEVEL + 1 || biome === "DESERT") setLocal(lx, y, lz, B.SAND);
              else if (biome === "MOUNTAINS" && h > 42) setLocal(lx, y, lz, B.STONE);
              else setLocal(lx, y, lz, B.GRASS);
            } else if (y >= h - 3) {
              setLocal(lx, y, lz, biome === "DESERT" || h <= MC.SEA_LEVEL + 1 ? B.SAND : B.DIRT);
            } else {
              const oreHash = Math.abs(Math.sin(wx * 19.19 + y * 47.7 + wz * 13.13 + this.seed) * 10000) % 1;
              if (y < 14 && oreHash < 0.008) setLocal(lx, y, lz, B.DIAMOND_ORE);
              else if (y < 24 && oreHash < 0.015) setLocal(lx, y, lz, B.GOLD_ORE);
              else if (y < 36 && oreHash < 0.032) setLocal(lx, y, lz, B.IRON_ORE);
              else if (oreHash < 0.05) setLocal(lx, y, lz, B.COAL_ORE);
              else setLocal(lx, y, lz, B.STONE);
            }
          }

          if (h < MC.SEA_LEVEL) {
            for (let y = h + 1; y <= MC.SEA_LEVEL; y++) setLocal(lx, y, lz, B.WATER);
          } else if (lx >= 2 && lx <= size - 3 && lz >= 2 && lz <= size - 3 && this.noise.shouldPlaceTree(wx, wz, biome)) {
            const trunkH = 4 + ((Math.abs(wx * 7 + wz * 13) % 2));
            for (let ty = 1; ty <= trunkH; ty++) setLocal(lx, h + ty, lz, B.OAK_LOG);
            for (let dy = trunkH - 1; dy <= trunkH + 1; dy++) {
              const rad = dy === trunkH + 1 ? 1 : 2;
              for (let dx = -rad; dx <= rad; dx++) {
                for (let dz = -rad; dz <= rad; dz++) {
                  if (Math.abs(dx) === rad && Math.abs(dz) === rad && dy === trunkH + 1) continue;
                  const ly = h + dy;
                  if (data[idx(lx + dx, ly, lz + dz)] === B.AIR) setLocal(lx + dx, ly, lz + dz, B.OAK_LEAVES);
                }
              }
            }
          } else if (data[idx(lx, h, lz)] === B.GRASS && h + 1 < height && data[idx(lx, h + 1, lz)] === B.AIR) {
            // Высокая трава и полевые цветы на лугах и в лесу
            if (biome === "PLAINS" || biome === "FOREST") {
              const floraRoll = Math.abs(Math.sin(wx * 91.3 + wz * 47.9 + this.seed) * 10000) % 1;
              if (floraRoll < 0.14) setLocal(lx, h + 1, lz, B.TALL_GRASS);
              else if (floraRoll < 0.155) setLocal(lx, h + 1, lz, B.FLOWER_RED);
              else if (floraRoll < 0.17) setLocal(lx, h + 1, lz, B.FLOWER_YELLOW);
            }
          }
        }
      }

      if (this.villages) {
        this.villages.applyToChunk(cx, cz, setLocal);
      }

      for (let lx = 0; lx < size; lx++) {
        for (let lz = 0; lz < size; lz++) {
          const wx = x0 + lx;
          const wz = z0 + lz;
          for (let y = 0; y < height; y++) {
            const mKey = `${wx},${y},${wz}`;
            if (this.mods.has(mKey)) {
              const mid = this.mods.get(mKey);
              data[idx(lx, y, lz)] = mid;
              if (mid === B.TORCH) this.torches.add(mKey);
            }
          }
        }
      }

      return data;
    }

    ensureChunk(cx, cz) {
      const key = this.chunkKey(cx, cz);
      if (this.chunks.has(key)) return this.chunks.get(key);
      const data = this.generateChunkData(cx, cz);
      const chunk = { cx, cz, data, opaqueMesh: null, transMesh: null, dirty: true };
      this.chunks.set(key, chunk);
      return chunk;
    }

    getBlock(wx, wy, wz) {
      if (wy < 0) return MC.BLOCK.BEDROCK;
      if (wy >= MC.WORLD_HEIGHT) return MC.BLOCK.AIR;
      if (Math.abs(wx) > MC.WORLD_HALF || Math.abs(wz) > MC.WORLD_HALF) return MC.BLOCK.BEDROCK;

      const mKey = `${wx},${wy},${wz}`;
      if (this.mods.has(mKey)) return this.mods.get(mKey);

      const cx = Math.floor(wx / MC.CHUNK_SIZE);
      const cz = Math.floor(wz / MC.CHUNK_SIZE);
      const chunk = this.chunks.get(this.chunkKey(cx, cz));
      if (!chunk) return MC.BLOCK.AIR;

      const lx = wx - cx * MC.CHUNK_SIZE;
      const lz = wz - cz * MC.CHUNK_SIZE;
      return chunk.data[(wy * MC.CHUNK_SIZE + lz) * MC.CHUNK_SIZE + lx];
    }

    isOpaqueBlock(wx, wy, wz) {
      const id = this.getBlock(wx, wy, wz);
      const def = MC.BLOCK_DEF[id];
      return Boolean(def && def.solid && !def.transparent);
    }

    setBlock(wx, wy, wz, id) {
      if (wy < 1 || wy >= MC.WORLD_HEIGHT - 1) return;
      if (Math.abs(wx) > MC.WORLD_HALF || Math.abs(wz) > MC.WORLD_HALF) return;

      const key = `${wx},${wy},${wz}`;
      this.mods.set(key, id);

      if (id === MC.BLOCK.TORCH) this.torches.add(key);
      else this.torches.delete(key);

      const cx = Math.floor(wx / MC.CHUNK_SIZE);
      const cz = Math.floor(wz / MC.CHUNK_SIZE);
      const lx = wx - cx * MC.CHUNK_SIZE;
      const lz = wz - cz * MC.CHUNK_SIZE;

      const chunk = this.ensureChunk(cx, cz);
      chunk.data[(wy * MC.CHUNK_SIZE + lz) * MC.CHUNK_SIZE + lx] = id;
      chunk.dirty = true;

      if (lx === 0) this.markDirty(cx - 1, cz);
      if (lx === MC.CHUNK_SIZE - 1) this.markDirty(cx + 1, cz);
      if (lz === 0) this.markDirty(cx, cz - 1);
      if (lz === MC.CHUNK_SIZE - 1) this.markDirty(cx, cz + 1);
    }

    markDirty(cx, cz) {
      const ch = this.chunks.get(this.chunkKey(cx, cz));
      if (ch) ch.dirty = true;
    }

    computeVertexAO(wx, y, wz, aoOffsets) {
      const s1 = this.isOpaqueBlock(wx + aoOffsets[0][0], y + aoOffsets[0][1], wz + aoOffsets[0][2]) ? 1 : 0;
      const s2 = this.isOpaqueBlock(wx + aoOffsets[1][0], y + aoOffsets[1][1], wz + aoOffsets[1][2]) ? 1 : 0;
      const c  = this.isOpaqueBlock(wx + aoOffsets[2][0], y + aoOffsets[2][1], wz + aoOffsets[2][2]) ? 1 : 0;
      const occ = (s1 && s2) ? 3 : (s1 + s2 + c);
      return 1.0 - occ * 0.14; // Мягкое затенение в углах
    }

    buildChunkMesh(chunk) {
      const size = MC.CHUNK_SIZE;
      const height = MC.WORLD_HEIGHT;
      const x0 = chunk.cx * size;
      const z0 = chunk.cz * size;

      const op = { pos: [], norm: [], uv: [], col: [], idx: [] };
      const tr = { pos: [], norm: [], uv: [], col: [], idx: [] };

      const pushQuad = (buf, corners, normal, uvRect, cornerShades, tint = [1, 1, 1]) => {
        const base = buf.pos.length / 3;
        const [u0, v0, u1, v1] = uvRect;
        const uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        for (let i = 0; i < 4; i++) {
          const s = cornerShades[i];
          buf.pos.push(corners[i][0], corners[i][1], corners[i][2]);
          buf.norm.push(normal[0], normal[1], normal[2]);
          buf.uv.push(uvs[i][0], uvs[i][1]);
          buf.col.push(s * tint[0], s * tint[1], s * tint[2]);
        }
        buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      };

      for (let y = 0; y < height; y++) {
        for (let lz = 0; lz < size; lz++) {
          for (let lx = 0; lx < size; lx++) {
            const id = chunk.data[(y * size + lz) * size + lx];
            if (id === MC.BLOCK.AIR) continue;

            const def = MC.BLOCK_DEF[id];
            if (!def) continue;

            const wx = x0 + lx;
            const wz = z0 + lz;
            const buf = def.transparent ? tr : op;

            if (def.cross) {
              const uvRect = MC.getTileUV(def.all);
              const hTop = id === MC.BLOCK.TALL_GRASS ? 0.85 : id === MC.BLOCK.TORCH ? 0.78 : 0.75;
              const c1 = [[wx + 0.15, y, wz + 0.15], [wx + 0.85, y, wz + 0.85], [wx + 0.85, y + hTop, wz + 0.85], [wx + 0.15, y + hTop, wz + 0.15]];
              const c2 = [[wx + 0.85, y, wz + 0.15], [wx + 0.15, y, wz + 0.85], [wx + 0.15, y + hTop, wz + 0.85], [wx + 0.85, y + hTop, wz + 0.15]];
              const shades = def.light ? [1.2, 1.2, 1.2, 1.2] : [0.85, 0.85, 1.0, 1.0];
              pushQuad(buf, c1, [0, 1, 0], uvRect, shades);
              pushQuad(buf, c2, [0, 1, 0], uvRect, shades);
              continue;
            }

            for (const f of FACES) {
              const nx = wx + f.dir[0];
              const ny = y + f.dir[1];
              const nz = wz + f.dir[2];
              const nId = this.getBlock(nx, ny, nz);
              const nDef = MC.BLOCK_DEF[nId];

              if (nId === id) continue;
              if (nDef && !nDef.transparent) continue;

              const tileIdx =
                f.type === "top" && def.top !== undefined ? def.top :
                f.type === "bottom" && def.bottom !== undefined ? def.bottom :
                f.type === "side" && def.side !== undefined ? def.side :
                def.all;

              const uvRect = MC.getTileUV(tileIdx);
              const yOffset = def.liquid && f.type === "top" ? -0.14 : 0;
              const corners = f.corners.map((c) => [
                wx + c[0],
                y + c[1] + (c[1] === 1 ? yOffset : 0),
                wz + c[2]
              ]);

              const cornerShades = def.liquid
                ? [f.shade, f.shade, f.shade, f.shade]
                : f.aoDirs.map((aoOff) => f.shade * this.computeVertexAO(wx, y, wz, aoOff));

              const tint = def.liquid ? [0.88, 0.96, 1.12] : [1, 1, 1];
              pushQuad(buf, corners, f.dir, uvRect, cornerShades, tint);
            }
          }
        }
      }

      if (chunk.opaqueMesh) {
        this.scene.remove(chunk.opaqueMesh);
        chunk.opaqueMesh.geometry.dispose();
        chunk.opaqueMesh = null;
      }
      if (chunk.transMesh) {
        this.scene.remove(chunk.transMesh);
        chunk.transMesh.geometry.dispose();
        chunk.transMesh = null;
      }

      const makeMesh = (buf, mat) => {
        if (buf.idx.length === 0) return null;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(buf.pos, 3));
        geo.setAttribute("normal", new THREE.Float32BufferAttribute(buf.norm, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(buf.uv, 2));
        geo.setAttribute("color", new THREE.Float32BufferAttribute(buf.col, 3));
        geo.setIndex(buf.idx);
        const mesh = new THREE.Mesh(geo, mat);
        this.scene.add(mesh);
        return mesh;
      };

      chunk.opaqueMesh = makeMesh(op, this.opaqueMat);
      chunk.transMesh = makeMesh(tr, this.transMat);
      chunk.dirty = false;
    }

    updateFurnaces(dt) {
      for (const ent of this.blockEntities.values()) {
        if (ent.type !== "furnace") continue;

        const outId = ent.input ? SMELT_RECIPES[ent.input.id] : null;
        const canSmelt =
          outId &&
          (!ent.output || (ent.output.id === outId && ent.output.count < 64));

        if (ent.burnTime > 0) {
          ent.burnTime = Math.max(0, ent.burnTime - dt);
        }

        if (canSmelt) {
          if (ent.burnTime <= 0 && ent.fuel && FUEL_VALUES[ent.fuel.id]) {
            const fuelVal = FUEL_VALUES[ent.fuel.id];
            ent.burnTime = fuelVal;
            ent.maxBurn = fuelVal;
            ent.fuel.count--;
            if (ent.fuel.count <= 0) ent.fuel = null;
          }

          if (ent.burnTime > 0) {
            ent.cookProgress += dt / 5.0;
            if (ent.cookProgress >= 1) {
              ent.cookProgress = 0;
              ent.input.count--;
              if (ent.input.count <= 0) ent.input = null;

              if (!ent.output) ent.output = { id: outId, count: 1 };
              else ent.output.count++;
            }
          } else {
            ent.cookProgress = 0;
          }
        } else {
          ent.cookProgress = 0;
        }
      }
    }

    update(px, pz, dt, headUnderWater = false) {
      this.updateFurnaces(dt);
      this.updateTorchLights(px, pz);

      // Лёгкая анимация ряби воды
      this.waterAnimTimer += dt;
      if (this.opaqueMat && this.opaqueMat.map) {
        this.transMat.opacity = 0.86 + Math.sin(this.waterAnimTimer * 2.4) * 0.05;
      }

      this.timeOfDay = (this.timeOfDay + dt / 600) % 1;
      const sunAngle = this.timeOfDay * Math.PI * 2;
      const dayFactor = Math.max(0.15, Math.sin(sunAngle) * 0.5 + 0.5);

      let skyR = Math.round(15 + 120 * dayFactor);
      let skyG = Math.round(22 + 184 * dayFactor);
      let skyB = Math.round(45 + 190 * dayFactor);

      // Подводный синий фильтр и густой туман при нырянии
      if (headUnderWater) {
        skyR = 18;
        skyG = 62;
        skyB = 135;
        if (this.scene.fog) {
          this.scene.fog.near = 4;
          this.scene.fog.far = 26;
        }
      } else if (this.scene.fog) {
        this.scene.fog.near = 48;
        this.scene.fog.far = 125;
      }

      const skyHex = (skyR << 16) | (skyG << 8) | skyB;
      this.scene.background.setHex(skyHex);
      if (this.scene.fog) this.scene.fog.color.setHex(skyHex);
      this.ambientLight.intensity = 0.28 + 0.44 * dayFactor;
      this.sunLight.intensity = 0.1 + 0.85 * dayFactor;
      this.sunLight.position.set(px + Math.cos(sunAngle) * 80, Math.sin(sunAngle) * 100 + 20, pz + 40);

      const pcx = Math.floor(px / MC.CHUNK_SIZE);
      const pcz = Math.floor(pz / MC.CHUNK_SIZE);

      let builtThisFrame = 0;
      for (let r = 0; r <= RENDER_DISTANCE; r++) {
        for (let dx = -r; dx <= r; dx++) {
          for (let dz = -r; dz <= r; dz++) {
            if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
            const cx = pcx + dx;
            const cz = pcz + dz;
            const chunk = this.ensureChunk(cx, cz);
            if (chunk.dirty && builtThisFrame < 3) {
              this.buildChunkMesh(chunk);
              builtThisFrame++;
            }
          }
        }
      }

      for (const [key, chunk] of this.chunks.entries()) {
        if (Math.abs(chunk.cx - pcx) > RENDER_DISTANCE + 2 || Math.abs(chunk.cz - pcz) > RENDER_DISTANCE + 2) {
          if (chunk.opaqueMesh) {
            this.scene.remove(chunk.opaqueMesh);
            chunk.opaqueMesh.geometry.dispose();
          }
          if (chunk.transMesh) {
            this.scene.remove(chunk.transMesh);
            chunk.transMesh.geometry.dispose();
          }
          this.chunks.delete(key);
        }
      }
    }

    exportChanges() {
      const mods = {};
      for (const [k, v] of this.mods.entries()) mods[k] = v;
      const entities = {};
      for (const [k, v] of this.blockEntities.entries()) entities[k] = v;
      return { mods, entities };
    }
  }

  MC.World = World;
})(window.MC);
