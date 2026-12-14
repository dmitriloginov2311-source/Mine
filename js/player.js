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
      this.onGround = false;
      this.inWater = false;
      this.headUnderWater = false;
      this.fallPeakY = this.pos.y;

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

      this.hotbar = new Array(9).fill(null);
      this.backpack = new Array(27).fill(null);
      this.selectedSlot = 0;

      this.miningTarget = null;
      this.miningProgress = 0;
      this.isMining = false;

      this.keys = {};
      this.setupSelectionBox();
      this.initDefaultInventory();

      window.addEventListener("keydown", (e) => {
        if (e.code === "KeyQ" && document.pointerLockElement) {
          this.dropHeldItem();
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
      const spawnY = this.pos.y + this.eyeHeight - 0.25;
      const spawnZ = this.pos.z + dir.z * 0.6;

      this.world.effects.drops.spawnDrop(spawnX, spawnY, spawnZ, held.id, 1, held.durability, dir);
      this.world.effects.hand.triggerSwing();

      held.count--;
      if (held.count <= 0) {
        this.hotbar[this.selectedSlot] = null;
      }
    }

    raycastBlock(maxDist = 5.0) {
      const origin = new THREE.Vector3(this.pos.x, this.pos.y + this.eyeHeight, this.pos.z);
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

    getAttackDamage() {
      const held = this.getHeldItem();
      if (!held) return 1;
      const info = MC.getItemInfo(held.id);
      return info && info.damage ? info.damage : 1;
    }

    damageHeldTool() {
      if (this.mode === "creative") return;
      const held = this.getHeldItem();
      if (!held || held.durability == null) return;
      held.durability--;
      if (held.durability <= 0) {
        this.hotbar[this.selectedSlot] = null;
      }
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

    takeDamage(dmg) {
      if (this.mode === "creative" || this.hp <= 0) return;
      this.hp = Math.max(0, this.hp - dmg);
      this.damageFlashTimer = 0.35;
      if (this.world.effects) this.world.effects.sound.playHurt();
    }

    tryEatHeld() {
      const held = this.getHeldItem();
      if (!held) return false;
      const info = MC.getItemInfo(held.id);
      if (!info || !info.food) return false;
      if (this.mode === "survival" && this.hunger >= this.maxHunger) return false;

      this.hunger = Math.min(this.maxHunger, this.hunger + info.food);
      this.saturation = Math.min(this.hunger, this.saturation + (info.saturation || 2));
      if (this.mode === "survival") {
        held.count--;
        if (held.count <= 0) this.hotbar[this.selectedSlot] = null;
      }
      if (this.world.effects) {
        this.world.effects.sound.playEat();
        this.world.effects.hand.triggerSwing();
      }
      return true;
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
      const xs = [nx - r, nx + r];
      const zs = [nz - r, nz + r];
      const ys = [ny + 0.05, ny + 0.9, ny + this.height - 0.05];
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
      return (
        this.pos.x + r > bx && this.pos.x - r < bx + 1 &&
        this.pos.y + this.height > by && this.pos.y < by + 1 &&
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
        const breakTime = Math.max(0.12, (def.hardness * 1.45) / speed);
        this.miningProgress += dt / breakTime;
      }

      if (this.miningProgress >= 1) {
        this.miningProgress = 0;
        this.miningTarget = null;

        // Выбрасываем содержимое сундука или печи на землю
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

        // Дроп самого блока на землю в режиме выживания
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
      }
    }

    update(dt) {
      dt = Math.min(dt, 0.05);
      if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);

      const feetBlock = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y + 0.2), Math.floor(this.pos.z));
      const headBlock = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y + this.eyeHeight), Math.floor(this.pos.z));
      this.inWater = feetBlock === MC.BLOCK.WATER;
      this.headUnderWater = headBlock === MC.BLOCK.WATER;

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
        this.hungerTimer += dt;
        if (this.hungerTimer >= 18) {
          this.hungerTimer = 0;
          if (this.saturation > 0) this.saturation = Math.max(0, this.saturation - 1);
          else if (this.hunger > 0) this.hunger = Math.max(0, this.hunger - 1);
        }
        if (this.hunger >= 17 && this.hp < this.maxHp) {
          this.regenTimer += dt;
          if (this.regenTimer >= 2.5) {
            this.regenTimer = 0;
            this.hp = Math.min(this.maxHp, this.hp + 1);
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

      const speed = this.inWater ? 3.2 : (this.keys["ShiftLeft"] ? 6.4 : 4.7);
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

      const nx = this.pos.x + this.vel.x * dt;
      if (!this.collidesAt(nx, this.pos.y, this.pos.z)) this.pos.x = nx;
      else this.vel.x = 0;

      const nz = this.pos.z + this.vel.z * dt;
      if (!this.collidesAt(this.pos.x, this.pos.y, nz)) this.pos.z = nz;
      else this.vel.z = 0;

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
      if (this.onGround && horizSpeed > 0.6) {
        this.stepDist += horizSpeed * dt;
        if (this.stepDist >= 2.2) {
          this.stepDist = 0;
          const underId = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y - 0.2), Math.floor(this.pos.z));
          if (this.world.effects) this.world.effects.sound.playStep(underId);
        }
      }

      this.camera.position.set(this.pos.x, this.pos.y + this.eyeHeight, this.pos.z);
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
    }
  }

  MC.RECIPES = RECIPES;
  MC.Player = Player;
})(window.MC);
