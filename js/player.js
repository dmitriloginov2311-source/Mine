window.MC = window.MC || {};

(function (MC) {
  const RECIPES = [
    { out: { id: MC.BLOCK.OAK_PLANKS, count: 4 }, in: [{ id: MC.BLOCK.OAK_LOG, count: 1 }], table: false },
    { out: { id: MC.ITEM.STICK, count: 4 }, in: [{ id: MC.BLOCK.OAK_PLANKS, count: 2 }], table: false },
    { out: { id: MC.BLOCK.CRAFTING_TABLE, count: 1 }, in: [{ id: MC.BLOCK.OAK_PLANKS, count: 4 }], table: false },
    { out: { id: MC.BLOCK.TORCH, count: 4 }, in: [{ id: MC.ITEM.COAL, count: 1 }, { id: MC.ITEM.STICK, count: 1 }], table: false },

    { out: { id: MC.BLOCK.FURNACE, count: 1 }, in: [{ id: MC.BLOCK.COBBLESTONE, count: 8 }], table: true },
    { out: { id: MC.BLOCK.CHEST, count: 1 }, in: [{ id: MC.BLOCK.OAK_PLANKS, count: 8 }], table: true },
    { out: { id: MC.ITEM.BREAD, count: 1 }, in: [{ id: MC.ITEM.WHEAT_ITEM, count: 3 }], table: true },

    { out: { id: MC.ITEM.WOOD_PICKAXE, count: 1 }, in: [{ id: MC.BLOCK.OAK_PLANKS, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.WOOD_AXE, count: 1 },     in: [{ id: MC.BLOCK.OAK_PLANKS, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.WOOD_SHOVEL, count: 1 },  in: [{ id: MC.BLOCK.OAK_PLANKS, count: 1 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.WOOD_SWORD, count: 1 },   in: [{ id: MC.BLOCK.OAK_PLANKS, count: 2 }, { id: MC.ITEM.STICK, count: 1 }], table: true },

    { out: { id: MC.ITEM.STONE_PICKAXE, count: 1 }, in: [{ id: MC.BLOCK.COBBLESTONE, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.STONE_AXE, count: 1 },     in: [{ id: MC.BLOCK.COBBLESTONE, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.STONE_SHOVEL, count: 1 },  in: [{ id: MC.BLOCK.COBBLESTONE, count: 1 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.STONE_SWORD, count: 1 },   in: [{ id: MC.BLOCK.COBBLESTONE, count: 2 }, { id: MC.ITEM.STICK, count: 1 }], table: true },

    { out: { id: MC.ITEM.IRON_PICKAXE, count: 1 }, in: [{ id: MC.ITEM.IRON_INGOT, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.IRON_AXE, count: 1 },     in: [{ id: MC.ITEM.IRON_INGOT, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.IRON_SHOVEL, count: 1 },  in: [{ id: MC.ITEM.IRON_INGOT, count: 1 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.IRON_SWORD, count: 1 },   in: [{ id: MC.ITEM.IRON_INGOT, count: 2 }, { id: MC.ITEM.STICK, count: 1 }], table: true },

    { out: { id: MC.ITEM.DIAMOND_PICKAXE, count: 1 }, in: [{ id: MC.ITEM.DIAMOND, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.DIAMOND_AXE, count: 1 },     in: [{ id: MC.ITEM.DIAMOND, count: 3 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.DIAMOND_SHOVEL, count: 1 },  in: [{ id: MC.ITEM.DIAMOND, count: 1 }, { id: MC.ITEM.STICK, count: 2 }], table: true },
    { out: { id: MC.ITEM.DIAMOND_SWORD, count: 1 },   in: [{ id: MC.ITEM.DIAMOND, count: 2 }, { id: MC.ITEM.STICK, count: 1 }], table: true }
  ];

  class Player {
    constructor(camera, scene, world, mode = "survival") {
      this.camera = camera;
      this.scene = scene;
      this.world = world;
      this.mode = mode;

      this.pos = new THREE.Vector3(0.5, 36, 0.5);
      this.vel = new THREE.Vector3(0, 0, 0);
      this.yaw = 0;
      this.pitch = 0;

      this.width = 0.6;
      this.height = 1.8;
      this.eyeHeight = 1.62;
      this.currentEyeHeight = 1.62;
      this.onGround = false;
      this.inWater = false;
      this.headUnderWater = false;
      this.fallPeakY = this.pos.y;

      this.isSprinting = false;
      this.isSneaking = false;
      this.lastWTap = 0;

      this.hp = 20;
      this.maxHp = 20;
      this.hunger = 20;
      this.maxHunger = 20;
      this.saturation = 5;
      this.oxygen = 10;
      this.maxOxygen = 10;

      this.hungerTimer = 0;
      this.regenTimer = 0;
      this.drownTimer = 0;
      this.stepDist = 0;
      this.damageFlashTimer = 0;
      this.hurtCooldown = 0;

      this.hotbar = new Array(9).fill(null);
      this.backpack = new Array(27).fill(null);
      this.selectedSlot = 0;
      this.inventoryDirty = true;

      this.miningTarget = null;
      this.miningProgress = 0;
      this.isMining = false;

      this.isEating = false;
      this.eatProgress = 0;
      this.chewTick = 0;

      this.keys = {};
      this.setupSelectionBox();
      this.initDefaultInventory();

      window.addEventListener("keydown", (e) => {
        if (e.code === "KeyQ" && document.pointerLockElement) {
          this.dropHeldItem();
        }
        if (e.code === "KeyW" && !e.repeat && document.pointerLockElement) {
          const now = performance.now();
          if (now - this.lastWTap < 280 && this.hunger > 6 && !this.isSneaking) {
            this.isSprinting = true;
          }
          this.lastWTap = now;
        }
      });
    }

    setupSelectionBox() {
      const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006, 1.006, 1.006));
      const mat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.65 });
      this.selectBox = new THREE.LineSegments(geo, mat);
      this.selectBox.visible = false;
      this.scene.add(this.selectBox);
    }

    initDefaultInventory() {
      if (this.mode === "creative") {
        const creativeBlocks = [
          MC.BLOCK.GRASS, MC.BLOCK.DIRT, MC.BLOCK.STONE, MC.BLOCK.COBBLESTONE,
          MC.BLOCK.OAK_PLANKS, MC.BLOCK.OAK_LOG, MC.BLOCK.GLASS, MC.BLOCK.TORCH,
          MC.ITEM.DIAMOND_SWORD
        ];
        creativeBlocks.forEach((id, i) => {
          const info = MC.getItemInfo(id);
          this.hotbar[i] = {
            id,
            count: info.stack === 1 ? 1 : 64,
            durability: info.maxDurability || null
          };
        });
      } else {
        this.hotbar[0] = { id: MC.ITEM.WOOD_PICKAXE, count: 1, durability: 60 };
        this.hotbar[1] = { id: MC.ITEM.WOOD_AXE, count: 1, durability: 60 };
        this.hotbar[2] = { id: MC.BLOCK.TORCH, count: 8 };
        this.hotbar[3] = { id: MC.ITEM.APPLE, count: 4 };
      }
      this.inventoryDirty = true;
    }

    findSafeSpawn() {
      for (let r = 0; r < 40; r++) {
        const x = 0;
        const z = r;
        const h = this.world.noise.getTerrainHeight(x, z);
        if (h > MC.SEA_LEVEL) {
          this.pos.set(x + 0.5, h + 1.5, z + 0.5);
          this.fallPeakY = this.pos.y;
          return;
        }
      }
      this.pos.set(0.5, 36, 0.5);
    }

    getLookDirection() {
      const dir = new THREE.Vector3(0, 0, -1);
      const euler = new THREE.Euler(this.pitch, this.yaw, 0, "YXZ");
      dir.applyEuler(euler).normalize();
      return dir;
    }

    dropHeldItem() {
      const held = this.getHeldItem();
      if (!held || !this.world.effects || !this.world.effects.drops) return;

      const dir = this.getLookDirection();
      const spawnX = this.pos.x + dir.x * 0.6;
      const spawnY = this.pos.y + this.currentEyeHeight - 0.25;
      const spawnZ = this.pos.z + dir.z * 0.6;

      this.world.effects.drops.spawnDrop(spawnX, spawnY, spawnZ, held.id, 1, held.durability, dir);
      this.world.effects.hand.triggerSwing();

      held.count--;
      if (held.count <= 0) {
        this.hotbar[this.selectedSlot] = null;
      }
      this.inventoryDirty = true;
    }

    raycastBlock(maxDist = 5.0) {
      const origin = new THREE.Vector3(this.pos.x, this.pos.y + this.currentEyeHeight, this.pos.z);
      const dir = this.getLookDirection();
      const step = 0.04;
      let prevBx = Math.floor(origin.x);
      let prevBy = Math.floor(origin.y);
      let prevBz = Math.floor(origin.z);

      for (let d = 0; d <= maxDist; d += step) {
        const px = origin.x + dir.x * d;
        const py = origin.y + dir.y * d;
        const pz = origin.z + dir.z * d;
        const bx = Math.floor(px);
        const by = Math.floor(py);
        const bz = Math.floor(pz);

        const id = this.world.getBlock(bx, by, bz);
        if (id !== MC.BLOCK.AIR && id !== MC.BLOCK.WATER) {
          return {
            bx, by, bz, id,
            nx: prevBx - bx,
            ny: prevBy - by,
            nz: prevBz - bz
          };
        }
        prevBx = bx;
        prevBy = by;
        prevBz = bz;
      }
      return null;
    }

    getHeldItem() {
      return this.hotbar[this.selectedSlot];
    }

    isCriticalHit() {
      return !this.onGround && !this.inWater && this.vel.y < -0.6;
    }

    getAttackDamage() {
      const held = this.getHeldItem();
      const info = held ? MC.getItemInfo(held.id) : null;
      const base = info && info.damage ? info.damage : 1;
      return this.isCriticalHit() ? Math.round(base * 1.5) : base;
    }

    damageHeldTool() {
      if (this.mode === "creative") return;
      const held = this.getHeldItem();
      if (!held || held.durability == null) return;
      held.durability--;
      if (held.durability <= 0) {
        this.hotbar[this.selectedSlot] = null;
      }
      this.inventoryDirty = true;
    }

    addItem(id, count = 1, customDurability = null) {
      const info = MC.getItemInfo(id);
      if (!info) return false;
      const maxStack = info.stack || 64;
      const allSlots = [this.hotbar, this.backpack];

      if (maxStack > 1) {
        for (const arr of allSlots) {
          for (let i = 0; i < arr.length; i++) {
            const s = arr[i];
            if (s && s.id === id && s.count < maxStack) {
              const add = Math.min(count, maxStack - s.count);
              s.count += add;
              count -= add;
              this.inventoryDirty = true;
              if (count <= 0) return true;
            }
          }
        }
      }

      for (const arr of allSlots) {
        for (let i = 0; i < arr.length; i++) {
          if (!arr[i]) {
            const add = Math.min(count, maxStack);
            arr[i] = {
              id,
              count: add,
              durability: customDurability !== null ? customDurability : (info.maxDurability || null)
            };
            count -= add;
            this.inventoryDirty = true;
            if (count <= 0) return true;
          }
        }
      }
      return count === 0;
    }

    countItem(id) {
      let total = 0;
      for (const s of [...this.hotbar, ...this.backpack]) {
        if (s && s.id === id) total += s.count;
      }
      return total;
    }

    consumeItem(id, amount) {
      for (const arr of [this.hotbar, this.backpack]) {
        for (let i = 0; i < arr.length; i++) {
          const s = arr[i];
          if (s && s.id === id) {
            const take = Math.min(amount, s.count);
            s.count -= take;
            amount -= take;
            if (s.count <= 0) arr[i] = null;
            this.inventoryDirty = true;
            if (amount <= 0) return true;
          }
        }
      }
      return amount === 0;
    }

    canCraft(recipe) {
      return recipe.in.every((req) => this.countItem(req.id) >= req.count);
    }

    craft(recipe) {
      if (!this.canCraft(recipe)) return false;
      for (const req of recipe.in) this.consumeItem(req.id, req.count);
      this.addItem(recipe.out.id, recipe.out.count);
      return true;
    }

    takeDamage(dmg, knockDir = null) {
      if (this.mode === "creative" || this.hp <= 0 || this.hurtCooldown > 0) return;
      this.hp = Math.max(0, this.hp - dmg);
      this.hurtCooldown = 0.5;
      this.damageFlashTimer = 0.35;

      if (knockDir) {
        this.vel.x += knockDir.x * 5.2;
        this.vel.z += knockDir.z * 5.2;
        if (this.onGround) {
          this.vel.y = 4.2;
          this.onGround = false;
        }
      }
      if (this.world.effects) this.world.effects.sound.playHurt();
    }

    canStartEating() {
      const held = this.getHeldItem();
      if (!held) return false;
      const info = MC.getItemInfo(held.id);
      if (!info || !info.food) return false;
      if (this.mode === "survival" && this.hunger >= this.maxHunger) return false;
      return true;
    }

    finishEating() {
      const held = this.getHeldItem();
      if (!held) return;
      const info = MC.getItemInfo(held.id);
      if (!info || !info.food) return;

      this.hunger = Math.min(this.maxHunger, this.hunger + info.food);
      this.saturation = Math.min(this.hunger, this.saturation + (info.saturation || 2));
      if (this.mode === "survival") {
        held.count--;
        if (held.count <= 0) this.hotbar[this.selectedSlot] = null;
        this.inventoryDirty = true;
      }
      if (this.world.effects) {
        this.world.effects.sound.playBurp();
      }
    }

    getBlockDrop(blockId) {
      const B = MC.BLOCK;
      const I = MC.ITEM;
      if (blockId === B.STONE) return { id: B.COBBLESTONE, count: 1 };
      if (blockId === B.GRASS) return { id: B.DIRT, count: 1 };
      if (blockId === B.COAL_ORE) return { id: I.COAL, count: 1 };
      if (blockId === B.DIAMOND_ORE) return { id: I.DIAMOND, count: 1 };
      if (blockId === B.WHEAT) return { id: I.WHEAT_ITEM, count: 1 + (Math.random() < 0.5 ? 1 : 0) };
      if (blockId === B.OAK_LEAVES) return Math.random() < 0.14 ? { id: I.APPLE, count: 1 } : null;
      if (blockId === B.TALL_GRASS || blockId === B.GLASS) return null;
      return { id: blockId, count: 1 };
    }

    isSolidAt(x, y, z) {
      const id = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
      const d = MC.BLOCK_DEF[id];
      return Boolean(d && d.solid);
    }

    collidesAt(nx, ny, nz) {
      const r = this.width * 0.5;
      const h = this.isSneaking ? 1.5 : this.height;
      const xs = [nx - r, nx + r];
      const zs = [nz - r, nz + r];
      const ys = [ny + 0.05, ny + 0.85, ny + h - 0.05];
      for (const x of xs) {
        for (const y of ys) {
          for (const z of zs) {
            if (this.isSolidAt(x, y, z)) return true;
          }
        }
      }
      return false;
    }

    overlapsBlock(bx, by, bz) {
      const r = this.width * 0.5;
      const h = this.isSneaking ? 1.5 : this.height;
      return (
        this.pos.x + r > bx && this.pos.x - r < bx + 1 &&
        this.pos.y + h > by && this.pos.y < by + 1 &&
        this.pos.z + r > bz && this.pos.z - r < bz + 1
      );
    }

    spawnWorldDrop(x, y, z, id, count = 1, durability = null) {
      if (this.world.effects && this.world.effects.drops) {
        this.world.effects.drops.spawnDrop(x, y, z, id, count, durability);
      } else {
        this.addItem(id, count, durability);
      }
    }

    // Физика сыпучих блоков (песок, гравий) и обрушение верхних растений
    onBlockChanged(bx, by, bz) {
      const B = MC.BLOCK;
      // 1. Проверяем верхний блок: если это растение/пшеница/факел без опоры — ломаем и дропаем
      const aboveId = this.world.getBlock(bx, by + 1, bz);
      const underAbove = this.world.getBlock(bx, by, bz);
      if (underAbove === B.AIR || underAbove === B.WATER) {
        if (aboveId === B.TALL_GRASS || aboveId === B.FLOWER_RED || aboveId === B.FLOWER_YELLOW || aboveId === B.WHEAT || aboveId === B.TORCH) {
          const drop = this.getBlockDrop(aboveId);
          if (drop && this.mode === "survival") {
            this.spawnWorldDrop(bx + 0.5, by + 1.3, bz + 0.5, drop.id, drop.count);
          }
          this.world.setBlock(bx, by + 1, bz, B.AIR);
          this.onBlockChanged(bx, by + 1, bz);
        }
      }

      // 2. Осыпание столба песка и гравия вверх от точки изменения
      for (let y = by + 1; y < MC.WORLD_HEIGHT - 1; y++) {
        const id = this.world.getBlock(bx, y, bz);
        if (id === B.SAND || id === B.GRAVEL) {
          let landY = y;
          while (landY > 1) {
            const below = this.world.getBlock(bx, landY - 1, bz);
            if (below === B.AIR || below === B.WATER) landY--;
            else break;
          }
          if (landY < y) {
            this.world.setBlock(bx, y, bz, B.AIR);
            this.world.setBlock(bx, landY, bz, id);
          }
        } else {
          break;
        }
      }
    }

    updateMining(dt, hit) {
      if (!this.isMining || !hit) {
        this.miningTarget = null;
        this.miningProgress = 0;
        return;
      }

      const key = `${hit.bx},${hit.by},${hit.bz}`;
      if (this.miningTarget !== key) {
        this.miningTarget = key;
        this.miningProgress = 0;
      }

      const def = MC.BLOCK_DEF[hit.id];
      if (!def || def.hardness < 0) return;

      if (this.mode === "creative" || def.hardness === 0) {
        this.miningProgress = 1;
      } else {
        const held = this.getHeldItem();
        const itemInfo = held ? MC.getItemInfo(held.id) : null;
        let speed = 1.0;
        if (itemInfo && itemInfo.toolType === def.tool) {
          speed = itemInfo.speed;
        }
        // Как в Minecraft: в воде и в прыжке копаем в 5 раз медленнее
        if (!this.onGround || this.headUnderWater) {
          speed *= 0.2;
        }
        const breakTime = Math.max(0.12, (def.hardness * 1.45) / speed);
        this.miningProgress += dt / breakTime;
      }

      if (this.miningProgress >= 1) {
        this.miningProgress = 0;
        this.miningTarget = null;

        if (hit.id === MC.BLOCK.CHEST || hit.id === MC.BLOCK.FURNACE) {
          const ent = this.world.removeBlockEntity(hit.bx, hit.by, hit.bz);
          if (ent && ent.type === "chest") {
            ent.slots.forEach((s) => {
              if (s) this.spawnWorldDrop(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5, s.id, s.count, s.durability);
            });
          } else if (ent && ent.type === "furnace") {
            if (ent.input) this.spawnWorldDrop(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5, ent.input.id, ent.input.count);
            if (ent.fuel) this.spawnWorldDrop(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5, ent.fuel.id, ent.fuel.count);
            if (ent.output) this.spawnWorldDrop(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5, ent.output.id, ent.output.count);
          }
        }

        if (this.mode === "survival") {
          const held = this.getHeldItem();
          const itemInfo = held ? MC.getItemInfo(held.id) : null;
          const canHarvest = !def.reqTier || (itemInfo && itemInfo.toolType === def.tool && itemInfo.tier >= def.reqTier);
          if (canHarvest) {
            const drop = this.getBlockDrop(hit.id);
            if (drop) {
              this.spawnWorldDrop(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5, drop.id, drop.count);
            }
          }
          if (def.hardness > 0.2) this.damageHeldTool();
        }

        if (this.world.effects) {
          this.world.effects.sound.playBreak(hit.id);
          this.world.effects.particles.spawnBlockBreak(hit.bx, hit.by, hit.bz, hit.id);
          this.world.effects.hand.triggerSwing();
        }
        this.world.setBlock(hit.bx, hit.by, hit.bz, MC.BLOCK.AIR);
        this.onBlockChanged(hit.bx, hit.by, hit.bz);
      }
    }

    updateEating(dt) {
      if (!this.isEating || !this.canStartEating()) {
        this.isEating = false;
        this.eatProgress = 0;
        this.chewTick = 0;
        return;
      }

      this.eatProgress += dt / 1.2;
      this.chewTick += dt;
      if (this.chewTick >= 0.26) {
        this.chewTick = 0;
        if (this.world.effects) {
          this.world.effects.sound.playChew();
          this.world.effects.particles.spawnFoodCrumbs(
            this.pos.x,
            this.pos.y + this.currentEyeHeight,
            this.pos.z,
            this.getLookDirection()
          );
        }
      }

      if (this.eatProgress >= 1.0) {
        this.finishEating();
        this.isEating = false;
        this.eatProgress = 0;
      }
    }

    update(dt) {
      dt = Math.min(dt, 0.05);
      if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      if (this.hurtCooldown > 0) this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);

      const feetBlock = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y + 0.2), Math.floor(this.pos.z));
      const headBlock = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y + this.currentEyeHeight), Math.floor(this.pos.z));
      this.inWater = feetBlock === MC.BLOCK.WATER;
      this.headUnderWater = headBlock === MC.BLOCK.WATER;

      // Присед (C / ControlLeft) и Спринт (ShiftLeft)
      this.isSneaking = Boolean(this.keys["KeyC"] || this.keys["ControlLeft"]);
      if (this.keys["ShiftLeft"] && this.keys["KeyW"] && !this.isSneaking && (this.mode === "creative" || this.hunger > 6)) {
        this.isSprinting = true;
      }
      if (!this.keys["KeyW"] || this.isSneaking || (this.mode === "survival" && this.hunger <= 6)) {
        this.isSprinting = false;
      }

      const targetEye = this.isSneaking ? 1.32 : 1.62;
      this.currentEyeHeight += (targetEye - this.currentEyeHeight) * Math.min(1, dt * 14);

      // Плавный FOV при спринте (как в оригинале)
      const targetFov = this.isSprinting ? 81 : 72;
      if (Math.abs(this.camera.fov - targetFov) > 0.1) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 10);
        this.camera.updateProjectionMatrix();
      }

      if (this.mode === "survival" && this.headUnderWater) {
        this.oxygen = Math.max(0, this.oxygen - dt * 0.85);
        if (this.oxygen <= 0) {
          this.drownTimer += dt;
          if (this.drownTimer >= 1.0) {
            this.drownTimer = 0;
            this.takeDamage(2);
          }
        }
      } else {
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + dt * 3.0);
        this.drownTimer = 0;
      }

      if (this.mode === "survival" && this.hp > 0) {
        const hungerDrainRate = this.isSprinting ? 2.4 : 1.0;
        this.hungerTimer += dt * hungerDrainRate;
        if (this.hungerTimer >= 18) {
          this.hungerTimer = 0;
          if (this.saturation > 0) this.saturation = Math.max(0, this.saturation - 1);
          else if (this.hunger > 0) this.hunger = Math.max(0, this.hunger - 1);
        }
        if (this.hunger >= 18 && this.hp < this.maxHp) {
          this.regenTimer += dt;
          if (this.regenTimer >= 2.2) {
            this.regenTimer = 0;
            this.hp = Math.min(this.maxHp, this.hp + 1);
            if (this.saturation > 0) this.saturation = Math.max(0, this.saturation - 1);
          }
        } else if (this.hunger === 0) {
          this.regenTimer += dt;
          if (this.regenTimer >= 4.0) {
            this.regenTimer = 0;
            this.takeDamage(1);
          }
        }
      }

      let forward = 0;
      let strafe = 0;
      if (this.keys["KeyW"]) forward += 1;
      if (this.keys["KeyS"]) forward -= 1;
      if (this.keys["KeyA"]) strafe -= 1;
      if (this.keys["KeyD"]) strafe += 1;

      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      let wishX = -sin * forward + cos * strafe;
      let wishZ = -cos * forward - sin * strafe;
      const len = Math.hypot(wishX, wishZ);
      if (len > 0) {
        wishX /= len;
        wishZ /= len;
      }

      let speed = 4.4;
      if (this.inWater) speed = 3.1;
      else if (this.isSneaking) speed = 1.6;
      else if (this.isSprinting) speed = 6.2;
      if (this.isEating) speed *= 0.45;

      this.vel.x = this.vel.x * 0.72 + wishX * speed * 0.28;
      this.vel.z = this.vel.z * 0.72 + wishZ * speed * 0.28;

      if (this.inWater) {
        this.vel.y = this.keys["Space"] ? 4.2 : Math.max(-2.5, this.vel.y - 9.0 * dt);
        this.fallPeakY = this.pos.y;
      } else {
        this.vel.y -= 25.0 * dt;
        if (this.keys["Space"] && this.onGround) {
          this.vel.y = 8.4;
          this.onGround = false;
        }
      }

      // Движение по X с защитой от падения с края блока в приседе (Safe-Walk)
      const nx = this.pos.x + this.vel.x * dt;
      if (!this.collidesAt(nx, this.pos.y, this.pos.z)) {
        if (this.isSneaking && this.onGround && !this.collidesAt(nx, this.pos.y - 0.6, this.pos.z)) {
          this.vel.x = 0;
        } else {
          this.pos.x = nx;
        }
      } else {
        this.vel.x = 0;
      }

      // Движение по Z с защитой от падения с края блока в приседе
      const nz = this.pos.z + this.vel.z * dt;
      if (!this.collidesAt(this.pos.x, this.pos.y, nz)) {
        if (this.isSneaking && this.onGround && !this.collidesAt(this.pos.x, this.pos.y - 0.6, nz)) {
          this.vel.z = 0;
        } else {
          this.pos.z = nz;
        }
      } else {
        this.vel.z = 0;
      }

      const ny = this.pos.y + this.vel.y * dt;
      if (!this.collidesAt(this.pos.x, ny, this.pos.z)) {
        this.pos.y = ny;
        if (this.vel.y > 0) this.fallPeakY = Math.max(this.fallPeakY, this.pos.y);
        this.onGround = false;
      } else {
        if (this.vel.y < 0) {
          const fallDist = this.fallPeakY - this.pos.y;
          if (fallDist > 3.6 && !this.inWater) {
            this.takeDamage(Math.floor(fallDist - 3));
          }
          this.onGround = true;
          this.fallPeakY = this.pos.y;
        }
        this.vel.y = 0;
      }

      const horizSpeed = Math.hypot(this.vel.x, this.vel.z);
      if (this.onGround && horizSpeed > 0.6 && !this.isSneaking) {
        this.stepDist += horizSpeed * dt;
        if (this.stepDist >= 2.2) {
          this.stepDist = 0;
          const underId = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y - 0.2), Math.floor(this.pos.z));
          if (this.world.effects) this.world.effects.sound.playStep(underId);
        }
      }

      this.camera.position.set(this.pos.x, this.pos.y + this.currentEyeHeight, this.pos.z);
      this.camera.rotation.order = "YXZ";
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;

      const hit = this.raycastBlock(5.0);
      if (hit) {
        this.selectBox.visible = true;
        this.selectBox.position.set(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5);
      } else {
        this.selectBox.visible = false;
      }

      this.updateMining(dt, hit);
      this.updateEating(dt);
    }

    exportState() {
      return {
        mode: this.mode,
        pos: [this.pos.x, this.pos.y, this.pos.z],
        yaw: this.yaw,
        pitch: this.pitch,
        hp: this.hp,
        hunger: this.hunger,
        saturation: this.saturation,
        hotbar: this.hotbar,
        backpack: this.backpack,
        selectedSlot: this.selectedSlot
      };
    }

    importState(st) {
      if (!st) return;
      this.mode = st.mode || this.mode;
      if (st.pos) this.pos.set(st.pos[0], st.pos[1], st.pos[2]);
      this.fallPeakY = this.pos.y;
      this.yaw = st.yaw || 0;
      this.pitch = st.pitch || 0;
      if (typeof st.hp === "number") this.hp = st.hp;
      if (typeof st.hunger === "number") this.hunger = st.hunger;
      if (typeof st.saturation === "number") this.saturation = st.saturation;
      if (Array.isArray(st.hotbar)) this.hotbar = st.hotbar;
      if (Array.isArray(st.backpack)) this.backpack = st.backpack;
      if (typeof st.selectedSlot === "number") this.selectedSlot = st.selectedSlot;
      this.inventoryDirty = true;
    }
  }

  MC.RECIPES = RECIPES;
  MC.Player = Player;
})(window.MC);
