window.MC = window.MC || {};

(function (MC) {
  class VillageManager {
    constructor(noise) {
      this.noise = noise;
      this.cache = new Map();
    }

    getVillageInSector(sx, sz) {
      const key = `${sx},${sz}`;
      if (this.cache.has(key)) return this.cache.get(key);

      const rand = MC.mulberry32((sx * 92837111) ^ (sz * 689287499) ^ this.noise.seed);
      // В стартовом секторе (0,0) деревня появляется гарантированно неподалёку от спавна
      const hasVillage = (sx === 0 && sz === 0) ? true : rand() < 0.65;
      if (!hasVillage) {
        this.cache.set(key, null);
        return null;
      }

      const cx = sx * 512 + (sx === 0 ? 48 : Math.floor((rand() - 0.5) * 320));
      const cz = sz * 512 + (sz === 0 ? 48 : Math.floor((rand() - 0.5) * 320));
      const baseY = Math.max(MC.SEA_LEVEL + 2, this.noise.getTerrainHeight(cx, cz));

      const buildings = [
        { dx: -10, dz: -8, w: 6, d: 6, h: 4, kind: "house" },
        { dx:   6, dz: -9, w: 7, d: 6, h: 4, kind: "blacksmith" },
        { dx:  -9, dz:  6, w: 6, d: 6, h: 4, kind: "house" },
        { dx:   6, dz:  6, w: 7, d: 5, h: 1, kind: "farm" }
      ];

      const village = { cx, cz, baseY, buildings };
      this.cache.set(key, village);
      return village;
    }

    applyToChunk(cx, cz, setLocal) {
      const size = MC.CHUNK_SIZE;
      const x0 = cx * size;
      const z0 = cz * size;

      const sx = Math.floor((x0 + 8) / 512);
      const sz = Math.floor((z0 + 8) / 512);
      const v = this.getVillageInSector(sx, sz);
      if (!v) return;

      if (Math.abs(x0 + 8 - v.cx) > 36 || Math.abs(z0 + 8 - v.cz) > 36) return;

      const B = MC.BLOCK;
      const setWorld = (wx, wy, wz, id) => {
        const lx = wx - x0;
        const lz = wz - z0;
        if (lx >= 0 && lx < size && lz >= 0 && lz < size) {
          setLocal(lx, wy, lz, id);
        }
      };

      // Гравийные дорожки крестом через центр деревни
      for (let d = -14; d <= 14; d++) {
        for (let w = -1; w <= 1; w++) {
          setWorld(v.cx + d, v.baseY, v.cz + w, B.GRAVEL);
          setWorld(v.cx + w, v.baseY, v.cz + d, B.GRAVEL);
        }
      }

      for (const b of v.buildings) {
        const bx = v.cx + b.dx;
        const bz = v.cz + b.dz;
        const by = v.baseY;

        if (b.kind === "farm") {
          for (let x = 0; x < b.w; x++) {
            for (let z = 0; z < b.d; z++) {
              setWorld(bx + x, by - 1, bz + z, B.DIRT);
              if (x === 0 || x === b.w - 1 || z === 0 || z === b.d - 1) {
                setWorld(bx + x, by, bz + z, B.OAK_LOG);
              } else if (x === 3) {
                setWorld(bx + x, by, bz + z, B.WATER);
              } else {
                setWorld(bx + x, by, bz + z, B.FARMLAND);
                setWorld(bx + x, by + 1, bz + z, B.WHEAT);
              }
            }
          }
          continue;
        }

        // Фундамент и выравнивание площадки
        for (let x = 0; x < b.w; x++) {
          for (let z = 0; z < b.d; z++) {
            for (let fy = by - 3; fy <= by; fy++) {
              setWorld(bx + x, fy, bz + z, B.COBBLESTONE);
            }
            for (let ay = by + 1; ay <= by + b.h + 2; ay++) {
              setWorld(bx + x, ay, bz + z, B.AIR);
            }
          }
        }

        // Стены, углы из брёвен, окна и крыша
        for (let y = 1; y <= b.h; y++) {
          for (let x = 0; x < b.w; x++) {
            for (let z = 0; z < b.d; z++) {
              const isEdgeX = x === 0 || x === b.w - 1;
              const isEdgeZ = z === 0 || z === b.d - 1;

              if (y === b.h) {
                setWorld(bx + x, by + y, bz + z, B.OAK_PLANKS);
              } else if (isEdgeX && isEdgeZ) {
                setWorld(bx + x, by + y, bz + z, B.OAK_LOG);
              } else if (isEdgeX || isEdgeZ) {
                const isDoor = z === 0 && x === Math.floor(b.w / 2) && (y === 1 || y === 2);
                const isWindow = y === 2 && ((isEdgeX && z === Math.floor(b.d / 2)) || (z === b.d - 1 && x === Math.floor(b.w / 2)));
                if (isDoor) setWorld(bx + x, by + y, bz + z, B.AIR);
                else if (isWindow) setWorld(bx + x, by + y, bz + z, B.GLASS);
                else setWorld(bx + x, by + y, bz + z, b.kind === "blacksmith" ? B.COBBLESTONE : B.OAK_PLANKS);
              }
            }
          }
        }

        // Интерьер: сундук с лутом, верстак, печь и факел
        setWorld(bx + 1, by + 1, bz + b.d - 2, B.CHEST);
        setWorld(bx + b.w - 2, by + 1, bz + b.d - 2, B.CRAFTING_TABLE);
        if (b.kind === "blacksmith") {
          setWorld(bx + b.w - 2, by + 1, bz + b.d - 3, B.FURNACE);
        }
        setWorld(bx + Math.floor(b.w / 2), by + 3, bz + Math.floor(b.d / 2), B.TORCH);
      }
    }
  }

  MC.VillageManager = VillageManager;
})(window.MC);
