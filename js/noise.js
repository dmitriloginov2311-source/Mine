window.MC = window.MC || {};

(function (MC) {
  MC.CHUNK_SIZE = 16;
  MC.WORLD_HEIGHT = 64;
  MC.WORLD_HALF = 512;
  MC.SEA_LEVEL = 22;

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class SeededNoise {
    constructor(seed) {
      this.seed = seed || 202605;
    }

    hash2(x, z, salt = 0) {
      let n = Math.sin(x * 127.1 + z * 311.7 + (this.seed + salt) * 74.7) * 43758.5453123;
      return n - Math.floor(n);
    }

    hash3(x, y, z, salt = 0) {
      let n = Math.sin(x * 127.1 + y * 269.5 + z * 311.7 + (this.seed + salt) * 74.7) * 43758.5453123;
      return n - Math.floor(n);
    }

    smoothstep(t) {
      return t * t * (3 - 2 * t);
    }

    valueNoise2D(x, z, scale, salt = 0) {
      const sx = x / scale;
      const sz = z / scale;
      const x0 = Math.floor(sx);
      const z0 = Math.floor(sz);
      const fx = this.smoothstep(sx - x0);
      const fz = this.smoothstep(sz - z0);

      const v00 = this.hash2(x0, z0, salt);
      const v10 = this.hash2(x0 + 1, z0, salt);
      const v01 = this.hash2(x0, z0 + 1, salt);
      const v11 = this.hash2(x0 + 1, z0 + 1, salt);

      const ix0 = v00 + (v10 - v00) * fx;
      const ix1 = v01 + (v11 - v01) * fx;
      return ix0 + (ix1 - ix0) * fz;
    }

    fbm2D(x, z, baseScale, octaves = 3, salt = 0) {
      let total = 0;
      let amp = 1;
      let freq = 1;
      let maxAmp = 0;
      for (let i = 0; i < octaves; i++) {
        total += this.valueNoise2D(x * freq, z * freq, baseScale, salt + i * 19) * amp;
        maxAmp += amp;
        amp *= 0.5;
        freq *= 2;
      }
      return total / maxAmp;
    }

    getBiome(wx, wz) {
      const temp = this.fbm2D(wx, wz, 140, 2, 101);
      const rough = this.fbm2D(wx, wz, 110, 2, 202);
      if (rough > 0.68) return "MOUNTAINS";
      if (temp > 0.66) return "DESERT";
      if (temp < 0.44) return "FOREST";
      return "PLAINS";
    }

    getTerrainHeight(wx, wz) {
      const biome = this.getBiome(wx, wz);
      const base = this.fbm2D(wx, wz, 64, 3, 11);
      const detail = this.fbm2D(wx, wz, 18, 2, 37);

      let h = 20 + base * 14 + detail * 4;
      if (biome === "MOUNTAINS") {
        const peak = this.fbm2D(wx, wz, 42, 3, 55);
        h += Math.pow(peak, 1.6) * 24;
      } else if (biome === "DESERT") {
        h = 21 + base * 8 + detail * 2;
      }

      return Math.max(4, Math.min(MC.WORLD_HEIGHT - 12, Math.floor(h)));
    }

    isCave(wx, y, wz) {
      if (y <= 2 || y >= 48) return false;
      const n1 = this.valueNoise2D(wx + y * 0.7, wz - y * 0.7, 14, 71);
      const n2 = this.valueNoise2D(wx - y * 0.5, y * 1.4 + wz * 0.5, 11, 89);
      return Math.abs(n1 - 0.5) < 0.065 && Math.abs(n2 - 0.5) < 0.075;
    }

    shouldPlaceTree(wx, wz, biome) {
      if (biome === "DESERT" || biome === "MOUNTAINS") return false;
      const chance = biome === "FOREST" ? 0.032 : 0.005;
      const r = this.hash2(wx, wz, 333);
      if (r >= chance) return false;
      // Не ставим деревья вплотную друг к другу
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (dx === 0 && dz === 0) continue;
          if (this.hash2(wx + dx, wz + dz, 333) < chance) return false;
        }
      }
      return true;
    }
  }

  MC.mulberry32 = mulberry32;
  MC.SeededNoise = SeededNoise;
})(window.MC);
