window.MC = window.MC || {};

(function (MC) {
  const FACES = [
    // +X (восток) — лёгкая тень
    {
      dir: [1, 0, 0],
      shade: 0.72,
      tileKey: "side",
      corners: [
        { pos: [1, 0, 1], uv: [0, 0], ao: [[1,-1,0], [1,0,1], [1,-1,1]] },
        { pos: [1, 0, 0], uv: [1, 0], ao: [[1,-1,0], [1,0,-1], [1,-1,-1]] },
        { pos: [1, 1, 0], uv: [1, 1], ao: [[1,1,0], [1,0,-1], [1,1,-1]] },
        { pos: [1, 1, 1], uv: [0, 1], ao: [[1,1,0], [1,0,1], [1,1,1]] }
      ]
    },
    // -X (запад) — лёгкая тень
    {
      dir: [-1, 0, 0],
      shade: 0.72,
      tileKey: "side",
      corners: [
        { pos: [0, 0, 0], uv: [0, 0], ao: [[-1,-1,0], [-1,0,-1], [-1,-1,-1]] },
        { pos: [0, 0, 1], uv: [1, 0], ao: [[-1,-1,0], [-1,0,1], [-1,-1,1]] },
        { pos: [0, 1, 1], uv: [1, 1], ao: [[-1,1,0], [-1,0,1], [-1,1,1]] },
        { pos: [0, 1, 0], uv: [0, 1], ao: [[-1,1,0], [-1,0,-1], [-1,1,-1]] }
      ]
    },
    // +Y (верх) — естественный дневной свет без пересвета
    {
      dir: [0, 1, 0],
      shade: 0.96,
      tileKey: "top",
      corners: [
        { pos: [0, 1, 1], uv: [0, 0], ao: [[-1,1,0], [0,1,1], [-1,1,1]] },
        { pos: [1, 1, 1], uv: [1, 0], ao: [[1,1,0], [0,1,1], [1,1,1]] },
        { pos: [1, 1, 0], uv: [1, 1], ao: [[1,1,0], [0,1,-1], [1,1,-1]] },
        { pos: [0, 1, 0], uv: [0, 1], ao: [[-1,1,0], [0,1,-1], [-1,1,-1]] }
      ]
    },
    // -Y (низ)
    {
      dir: [0, -1, 0],
      shade: 0.50,
      tileKey: "bottom",
      corners: [
        { pos: [0, 0, 0], uv: [0, 0], ao: [[-1,-1,0], [0,-1,-1], [-1,-1,-1]] },
        { pos: [1, 0, 0], uv: [1, 0], ao: [[1,-1,0], [0,-1,-1], [1,-1,-1]] },
        { pos: [1, 0, 1], uv: [1, 1], ao: [[1,-1,0], [0,-1,1], [1,-1,1]] },
        { pos: [0, 0, 1], uv: [0, 1], ao: [[-1,-1,0], [0,-1,1], [-1,-1,1]] }
      ]
    },
    // +Z (юг)
    {
      dir: [0, 0, 1],
      shade: 0.84,
      tileKey: "side",
      corners: [
        { pos: [0, 0, 1], uv: [0, 0], ao: [[-1,0,1], [0,-1,1], [-1,-1,1]] },
        { pos: [1, 0, 1], uv: [1, 0], ao: [[1,0,1], [0,-1,1], [1,-1,1]] },
        { pos: [1, 1, 1], uv: [1, 1], ao: [[1,0,1], [0,1,1], [1,1,1]] },
        { pos: [0, 1, 1], uv: [0, 1], ao: [[-1,0,1], [0,1,1], [-1,1,1]] }
      ]
    },
    // -Z (север)
    {
      dir: [0, 0, -1],
      shade: 0.84,
      tileKey: "side",
      corners: [
        { pos: [1, 0, 0], uv: [0, 0], ao: [[1,0,-1], [0,-1,-1], [1,-1,-1]] },
        { pos: [0, 0, 0], uv: [1, 0], ao: [[-1,0,-1], [0,-1,-1], [-1,-1,-1]] },
        { pos: [0, 1, 0], uv: [1, 1], ao: [[-1,0,-1], [0,1,-1], [-1,1,-1]] },
        { pos: [1, 1, 0], uv: [0, 1], ao: [[1,0,-1], [0,1,-1], [1,1,-1]] }
      ]
    }
  ];

  const SMELT_RECIPES = {
    [MC.BLOCK.IRON_ORE]: MC.ITEM.IRON_INGOT,
    [MC.BLOCK.GOLD_ORE]: MC.ITEM.GOLD_INGOT,
    [MC.BLOCK.SAND]: MC.BLOCK.GLASS,
    [MC.BLOCK.COBBLESTONE]: MC.BLOCK.STONE,
    [MC.ITEM.RAW_MUTTON]: MC.ITEM.COOKED_MUTTON,
    [MC.ITEM.RAW_BEEF]: MC.ITEM.COOKED_BEEF
  };

  const FUEL_VALUES = {
    [MC.ITEM.COAL]: 40,
    [MC.BLOCK.OAK_LOG]: 15,
    [MC.BLOCK.OAK_PLANKS]: 12,
    [MC.ITEM.STICK]: 5
  };

  class World {
    constructor(scene, seed, atlasTexture, savedData = null) {
      this.scene = scene;
      this.seed = seed;
      this.noise = new MC.SeededNoise(seed);
      this.villages = new MC.VillageManager(this.noise);
      this.chunks = new Map();
      this.modifications = new Map();
      this.blockEntities = new Map();
      this.timeOfDay = 0.25;
      this.effects = null;

      // Сбалансированный свет как в оригинальном Minecraft (без выжигания песка)
      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
      this.scene.add(this.ambientLight);

      this.dirLight = new THREE.DirectionalLight(0xfff8eb, 0.34);
      this.dirLight.position.set(45, 90, 30);
      this.scene.add(this.dirLight);

      this.opaqueMat = new THREE.MeshLambertMaterial({
        map: atlasTexture,
        vertexColors: true
      });

      this.alphaMat = new THREE.MeshLambertMaterial({
        map: atlasTexture,
        vertexColors: true,
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide
      });

      this.waterMat = new THREE.MeshLambertMaterial({
        map: atlasTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.74,
        side: THREE.DoubleSide
      });

      if (savedData) {
        if (Array.isArray(savedData.mods)) {
          savedData.mods.forEach(([k, v]) => this.modifications.set(k, v));
        }
        if (Array.isArray(savedData.entities)) {
          savedData.entities.forEach(([k, v]) => this.blockEntities.set(k, v));
        }
      }
    }

    chunkKey(cx, cz) {
      return `${cx},${cz}`;
    }

    posKey(x, y, z) {
      return `${x},${y},${z}`;
    }

    generateChunkData(cx, cz) {
      const size = MC.CHUNK_SIZE;
      const height = MC.WORLD_HEIGHT;
      const data = new Uint8Array(size * height * size);
      const B = MC.BLOCK;

      const idx = (lx, y, lz) => (y * size + lz) * size + lx;
      const setLocal = (lx, y, lz, id) => {
        if (lx >= 0 && lx < size && y >= 0 && y < height && lz >= 0 && lz < size) {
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
            continue;
          }

          const biome = this.noise.getBiome(wx, wz);
          const topY = this.noise.getTerrainHeight(wx, wz);

          setLocal(lx, 0, lz, B.BEDROCK);

          for (let y = 1; y <= topY; y++) {
            if (y < topY - 4 && this.noise.isCave(wx, y, wz)) {
              setLocal(lx, y, lz, B.AIR);
              continue;
            }

            if (y === topY) {
              if (topY <= MC.SEA_LEVEL + 1 || biome === "DESERT") {
                setLocal(lx, y, lz, B.SAND);
              } else if (biome === "MOUNTAINS" && topY > 36) {
                setLocal(lx, y, lz, B.STONE);
              } else {
                setLocal(lx, y, lz, B.GRASS);
              }
            } else if (y >= topY - 3) {
              setLocal(lx, y, lz, biome === "DESERT" || topY <= MC.SEA_LEVEL + 1 ? B.SAND : B.DIRT);
            } else {
              // Руды под землёй
              const rOre = this.noise.hash3(wx, y, wz, 505);
              if (y < 14 && rOre < 0.008) setLocal(lx, y, lz, B.DIAMOND_ORE);
              else if (y < 24 && rOre < 0.015) setLocal(lx, y, lz, B.GOLD_ORE);
              else if (y < 38 && rOre < 0.032) setLocal(lx, y, lz, B.IRON_ORE);
              else if (rOre < 0.055) setLocal(lx, y, lz, B.COAL_ORE);
              else setLocal(lx, y, lz, B.STONE);
            }
          }

          // Заполнение водой до уровня моря
          if (topY < MC.SEA_LEVEL) {
            for (let y = topY + 1; y <= MC.SEA_LEVEL; y++) {
              setLocal(lx, y, lz, B.WATER);
            }
          } else if (biome !== "DESERT" && biome !== "MOUNTAINS" && topY > MC.SEA_LEVEL + 1) {
            const rPlant = this.noise.hash2(wx, wz, 777);
            if (rPlant < 0.09) setLocal(lx, topY + 1, lz, B.TALL_GRASS);
            else if (rPlant < 0.105) setLocal(lx, topY + 1, lz, B.FLOWER_RED);
            else if (rPlant < 0.12) setLocal(lx, topY + 1, lz, B.FLOWER_YELLOW);
          }
        }
      }

      // Генерация деревьев (с учётом соседних блоков чанка)
      for (let lx = -2; lx < size + 2; lx++) {
        for (let lz = -2; lz < size + 2; lz++) {
          const wx = x0 + lx;
          const wz = z0 + lz;
          const biome = this.noise.getBiome(wx, wz);
          const topY = this.noise.getTerrainHeight(wx, wz);
          if (topY <= MC.SEA_LEVEL + 1 || topY > height - 8) continue;
          if (!this.noise.shouldPlaceTree(wx, wz, biome)) continue;

          const trunkH = 4 + Math.floor(this.noise.hash2(wx, wz, 404) * 2);
          for (let ty = 1; ty <= trunkH; ty++) {
            setLocal(lx, topY + ty, lz, B.OAK_LOG);
          }
          for (let dy = trunkH - 1; dy <= trunkH + 1; dy++) {
            const rad = dy === trunkH + 1 ? 1 : 2;
            for (let dx = -rad; dx <= rad; dx++) {
              for (let dz = -rad; dz <= rad; dz++) {
                if (Math.abs(dx) === rad && Math.abs(dz) === rad && dy === trunkH + 1) continue;
                const bx = lx + dx;
                const bz = lz + dz;
                const by = topY + dy;
                if (bx >= 0 && bx < size && bz >= 0 && bz < size && by < height) {
                  if (data[idx(bx, by, bz)] === B.AIR) {
                    setLocal(bx, by, bz, B.OAK_LEAVES);
                  }
                }
              }
            }
          }
        }
      }

      // Деревни
      this.villages.applyToChunk(cx, cz, setLocal);

      // Применяем сохранённые изменения игрока в этом чанке
      for (let lx = 0; lx < size; lx++) {
        for (let lz = 0; lz < size; lz++) {
          const wx = x0 + lx;
          const wz = z0 + lz;
          for (let y = 0; y < height; y++) {
            const pk = this.posKey(wx, y, wz);
            if (this.modifications.has(pk)) {
              data[idx(lx, y, lz)] = this.modifications.get(pk);
            }
          }
        }
      }

      return data;
    }

    ensureChunk(cx, cz) {
      const key = this.chunkKey(cx, cz);
      if (this.chunks.has(key)) return this.chunks.get(key);
      const chunk = {
        cx,
        cz,
        data: this.generateChunkData(cx, cz),
        meshes: [],
        dirty: true
      };
      this.chunks.set(key, chunk);
      return chunk;
    }

    getBlock(wx, wy, wz) {
      if (wy < 0 || wy >= MC.WORLD_HEIGHT) return MC.BLOCK.AIR;
      const pk = this.posKey(wx, wy, wz);
      if (this.modifications.has(pk)) return this.modifications.get(pk);

      const cx = Math.floor(wx / MC.CHUNK_SIZE);
      const cz = Math.floor(wz / MC.CHUNK_SIZE);
      const chunk = this.chunks.get(this.chunkKey(cx, cz));
      if (!chunk) return MC.BLOCK.AIR;

      const lx = ((wx % MC.CHUNK_SIZE) + MC.CHUNK_SIZE) % MC.CHUNK_SIZE;
      const lz = ((wz % MC.CHUNK_SIZE) + MC.CHUNK_SIZE) % MC.CHUNK_SIZE;
      return chunk.data[(wy * MC.CHUNK_SIZE + lz) * MC.CHUNK_SIZE + lx];
    }

    setBlock(wx, wy, wz, id) {
      if (wy < 1 || wy >= MC.WORLD_HEIGHT) return;
      const pk = this.posKey(wx, wy, wz);
      this.modifications.set(pk, id);

      if (id === MC.BLOCK.CHEST && !this.blockEntities.has(pk)) {
        this.blockEntities.set(pk, { type: "chest", slots: new Array(27).fill(null) });
      } else if (id === MC.BLOCK.FURNACE && !this.blockEntities.has(pk)) {
        this.blockEntities.set(pk, { type: "furnace", input: null, fuel: null, output: null, burnTime: 0, maxBurn: 1, cookProgress: 0 });
      }

      const cx = Math.floor(wx / MC.CHUNK_SIZE);
      const cz = Math.floor(wz / MC.CHUNK_SIZE);
      const lx = ((wx % MC.CHUNK_SIZE) + MC.CHUNK_SIZE) % MC.CHUNK_SIZE;
      const lz = ((wz % MC.CHUNK_SIZE) + MC.CHUNK_SIZE) % MC.CHUNK_SIZE;

      const chunk = this.ensureChunk(cx, cz);
      chunk.data[(wy * MC.CHUNK_SIZE + lz) * MC.CHUNK_SIZE + lx] = id;
      chunk.dirty = true;

      if (lx === 0) this.markDirty(cx - 1, cz);
      if (lx === MC.CHUNK_SIZE - 1) this.markDirty(cx + 1, cz);
      if (lz === 0) this.markDirty(cx, cz - 1);
      if (lz === MC.CHUNK_SIZE - 1) this.markDirty(cx, cz + 1);
    }

    markDirty(cx, cz) {
      const c = this.chunks.get(this.chunkKey(cx, cz));
      if (c) c.dirty = true;
    }

    getBlockEntity(wx, wy, wz) {
      const pk = this.posKey(wx, wy, wz);
      if (!this.blockEntities.has(pk)) {
        const id = this.getBlock(wx, wy, wz);
        if (id === MC.BLOCK.CHEST) {
          // Сундук в деревне содержит стартовый лут
          const slots = new Array(27).fill(null);
          slots[0] = { id: MC.ITEM.BREAD, count: 3 };
          slots[1] = { id: MC.ITEM.APPLE, count: 4 };
          slots[2] = { id: MC.ITEM.IRON_INGOT, count: 2 };
          this.blockEntities.set(pk, { type: "chest", slots });
        } else if (id === MC.BLOCK.FURNACE) {
          this.blockEntities.set(pk, { type: "furnace", input: null, fuel: null, output: null, burnTime: 0, maxBurn: 1, cookProgress: 0 });
        }
      }
      return this.blockEntities.get(pk) || null;
    }

    removeBlockEntity(wx, wy, wz) {
      const pk = this.posKey(wx, wy, wz);
      const ent = this.blockEntities.get(pk) || null;
      this.blockEntities.delete(pk);
      return ent;
    }

    isOpaqueBlock(wx, wy, wz) {
      const id = this.getBlock(wx, wy, wz);
      const d = MC.BLOCK_DEF[id];
      return Boolean(d && d.solid && !d.transparent);
    }

    buildChunkMesh(chunk) {
      for (const m of chunk.meshes) {
        this.scene.remove(m);
        m.geometry.dispose();
      }
      chunk.meshes = [];
      chunk.dirty = false;

      const buckets = {
        opaque: { pos: [], norm: [], uv: [], col: [], idx: [] },
        alpha:  { pos: [], norm: [], uv: [], col: [], idx: [] },
        water:  { pos: [], norm: [], uv: [], col: [], idx: [] }
      };

      const size = MC.CHUNK_SIZE;
      const height = MC.WORLD_HEIGHT;
      const x0 = chunk.cx * size;
      const z0 = chunk.cz * size;
      const B = MC.BLOCK;

      const pushQuad = (b, corners, normal, u0, v0, u1, v1, shades) => {
        const base = b.pos.length / 3;
        const uvMap = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        for (let k = 0; k < 4; k++) {
          b.pos.push(corners[k][0], corners[k][1], corners[k][2]);
          b.norm.push(normal[0], normal[1], normal[2]);
          b.uv.push(uvMap[k][0], uvMap[k][1]);
          const s = shades[k];
          b.col.push(s, s, s);
        }
        b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      };

      for (let y = 0; y < height; y++) {
        for (let lz = 0; lz < size; lz++) {
          for (let lx = 0; lx < size; lx++) {
            const id = chunk.data[(y * size + lz) * size + lx];
            if (id === B.AIR) continue;

            const def = MC.BLOCK_DEF[id];
            if (!def) continue;
            const wx = x0 + lx;
            const wz = z0 + lz;

            // Крестообразные растения и факелы
            if (def.cross) {
              const [u0, v0, u1, v1] = MC.getTileUV(def.all);
              const s = 0.88;
              pushQuad(buckets.alpha,
                [[wx + 0.15, y, wz + 0.15], [wx + 0.85, y, wz + 0.85], [wx + 0.85, y + 0.9, wz + 0.85], [wx + 0.15, y + 0.9, wz + 0.15]],
                [0, 1, 0], u0, v0, u1, v1, [s, s, s, s]
              );
              pushQuad(buckets.alpha,
                [[wx + 0.85, y, wz + 0.15], [wx + 0.15, y, wz + 0.85], [wx + 0.15, y + 0.9, wz + 0.85], [wx + 0.85, y + 0.9, wz + 0.15]],
                [0, 1, 0], u0, v0, u1, v1, [s, s, s, s]
              );
              continue;
            }

            const targetBucket = id === B.WATER ? buckets.water : def.transparent ? buckets.alpha : buckets.opaque;

            for (const f of FACES) {
              const nx = wx + f.dir[0];
              const ny = y + f.dir[1];
              const nz = wz + f.dir[2];
              const neighborId = this.getBlock(nx, ny, nz);

              if (id === B.WATER) {
                if (neighborId === B.WATER || this.isOpaqueBlock(nx, ny, nz)) continue;
              } else if (def.transparent) {
                if (neighborId === id || this.isOpaqueBlock(nx, ny, nz)) continue;
              } else {
                if (this.isOpaqueBlock(nx, ny, nz)) continue;
              }

              const tileIdx = def[f.tileKey] !== undefined ? def[f.tileKey] : def.all;
              const [u0, v0, u1, v1] = MC.getTileUV(tileIdx);

              const corners = [];
              const shades = [];
              for (const c of f.corners) {
                const topWaterOffset = (id === B.WATER && c.pos[1] === 1 && this.getBlock(wx, y + 1, wz) !== B.WATER) ? -0.12 : 0;
                corners.push([wx + c.pos[0], y + c.pos[1] + topWaterOffset, wz + c.pos[2]]);

                // Классический Minecraft Ambient Occlusion в углах блоков
                let occ = 0;
                if (id !== B.WATER && !def.transparent) {
                  for (const [ox, oy, oz] of c.ao) {
                    if (this.isOpaqueBlock(wx + ox, y + oy, wz + oz)) occ++;
                  }
                }
                const aoFactor = 1 - occ * 0.085;
                shades.push(f.shade * aoFactor);
              }

              pushQuad(targetBucket, corners, f.dir, u0, v0, u1, v1, shades);
            }
          }
        }
      }

      const attachMesh = (b, mat) => {
        if (b.pos.length === 0) return;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
        geo.setAttribute("normal", new THREE.Float32BufferAttribute(b.norm, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
        geo.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
        geo.setIndex(b.idx);
        const mesh = new THREE.Mesh(geo, mat);
        this.scene.add(mesh);
        chunk.meshes.push(mesh);
      };

      attachMesh(buckets.opaque, this.opaqueMat);
      attachMesh(buckets.alpha, this.alphaMat);
      attachMesh(buckets.water, this.waterMat);
    }

    updateFurnaces(dt) {
      for (const ent of this.blockEntities.values()) {
        if (ent.type !== "furnace") continue;
        const resultId = ent.input ? SMELT_RECIPES[ent.input.id] : null;
        const canOutput = resultId && (!ent.output || (ent.output.id === resultId && ent.output.count < 64));

        if (ent.burnTime > 0) {
          ent.burnTime = Math.max(0, ent.burnTime - dt);
        }

        if (ent.burnTime <= 0 && canOutput && ent.fuel && FUEL_VALUES[ent.fuel.id]) {
          ent.maxBurn = FUEL_VALUES[ent.fuel.id];
          ent.burnTime = ent.maxBurn;
          ent.fuel.count--;
          if (ent.fuel.count <= 0) ent.fuel = null;
        }

        if (ent.burnTime > 0 && canOutput) {
          ent.cookProgress += dt / 5.0;
          if (ent.cookProgress >= 1.0) {
            ent.cookProgress = 0;
            ent.input.count--;
            if (ent.input.count <= 0) ent.input = null;
            if (!ent.output) ent.output = { id: resultId, count: 1 };
            else ent.output.count++;
          }
        } else {
          ent.cookProgress = 0;
        }
      }
    }

    update(px, pz, dt, headUnderWater = false) {
      // Цикл дня и ночи (полный оборот ~12 минут)
      this.timeOfDay = (this.timeOfDay + dt / 720) % 1.0;
      const angle = this.timeOfDay * Math.PI * 2;
      const dayFactor = Math.max(0.08, Math.sin(angle) * 0.5 + 0.5);

      // Естественные майнкрафтовские цвета неба и освещения
      const skyColor = new THREE.Color().setRGB(
        0.04 + 0.43 * dayFactor,
        0.06 + 0.62 * dayFactor,
        0.14 + 0.84 * dayFactor
      );
      if (headUnderWater) {
        skyColor.setRGB(0.08, 0.24, 0.58);
        this.scene.fog.near = 4;
        this.scene.fog.far = 26;
      } else {
        this.scene.fog.near = 48;
        this.scene.fog.far = 122;
      }
      this.scene.background.copy(skyColor);
      this.scene.fog.color.copy(skyColor);

      this.ambientLight.intensity = 0.22 + dayFactor * 0.50;
      this.dirLight.intensity = 0.06 + dayFactor * 0.28;
      this.dirLight.position.set(px + Math.cos(angle) * 60, Math.max(15, Math.sin(angle) * 90), pz + 30);

      // Прогрузка чанков вокруг игрока (радиус 4 чанка)
      const pcx = Math.floor(px / MC.CHUNK_SIZE);
      const pcz = Math.floor(pz / MC.CHUNK_SIZE);
      const radius = 4;

      let builtThisFrame = 0;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          const chunk = this.ensureChunk(pcx + dx, pcz + dz);
          if (chunk.dirty && builtThisFrame < 2) {
            this.buildChunkMesh(chunk);
            builtThisFrame++;
          }
        }
      }

      // Выгрузка дальних чанков
      for (const [key, chunk] of this.chunks.entries()) {
        if (Math.abs(chunk.cx - pcx) > radius + 2 || Math.abs(chunk.cz - pcz) > radius + 2) {
          for (const m of chunk.meshes) {
            this.scene.remove(m);
            m.geometry.dispose();
          }
          this.chunks.delete(key);
        }
      }

      this.updateFurnaces(dt);
    }

    exportChanges() {
      return {
        mods: Array.from(this.modifications.entries()),
        entities: Array.from(this.blockEntities.entries())
      };
    }
  }

  MC.World = World;
})(window.MC);
