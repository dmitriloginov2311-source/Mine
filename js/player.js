window.MC = window.MC || {};

(function (MC) {
  class Player {
    constructor(camera, world, scene) {
      this.camera = camera;
      this.world = world;
      this.scene = scene;

      this.x = 0.5;
      this.y = 32;
      this.z = 0.5;
      this.spawnPoint = { x: 0.5, y: 32, z: 0.5 };

      this.vx = 0;
      this.vy = 0;
      this.vz = 0;
      this.yaw = 0;
      this.pitch = 0;

      this.onGround = false;
      this.highestY = this.y;
      this.mode = "survival"; // "survival" | "creative"

      this.hp = 20;
      this.maxHp = 20;
      this.hunger = 20;
      this.maxHunger = 20;
      this.oxygen = 10;
      this.regenTimer = 0;
      this.hungerDrain = 0;
      this.invulnTimer = 0;

      this.slots = new Array(36).fill(null); // 0..8 хотбар, 9..35 рюкзак
      this.selectedSlot = 0;

      this.keys = {};
      this.mining = false;
      this.mineTarget = null;
      this.mineProgress = 0;
      this.swingTimer = 0;
      this.walkBob = 0;

      this.onInventoryChange = null;
      this.onOpenChest = null;
      this.onOpenFurnace = null;
      this.onOpenCrafting = null;
      this.onDropItem = null;
      this.onShootArrow = null;
      this.onSpawnGolem = null;
      this.onStatusMessage = null;

      // Рамка выделения блока (как в Minecraft)
      const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006, 1.006, 1.006));
      this.highlightBox = new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 }));
      this.highlightBox.visible = false;
      this.scene.add(this.highlightBox);

      // Рука / предмет от первого лица
      this.handGroup = new THREE.Group();
      const armGeo = new THREE.BoxGeometry(0.18, 0.18, 0.55);
      const armMat = new THREE.MeshLambertMaterial({ color: 0xc99674 });
      this.armMesh = new THREE.Mesh(armGeo, armMat);
      this.armMesh.position.set(0.42, -0.36, -0.58);
      this.armMesh.rotation.set(0.25, -0.25, 0);
      this.handGroup.add(this.armMesh);
      this.camera.add(this.handGroup);
    }

    initStarterKit() {
      this.slots.fill(null);
      if (this.mode === "creative") {
        const items = [
          MC.BLOCK.GRASS, MC.BLOCK.COBBLESTONE, MC.BLOCK.OAK_PLANKS,
          MC.BLOCK.DOOR_CLOSED, MC.BLOCK.BED, MC.BLOCK.TNT,
          MC.ITEM.FLINT_AND_STEEL, MC.ITEM.BOW, MC.ITEM.WATER_BUCKET,
          MC.BLOCK.LADDER, MC.BLOCK.GLASS, MC.BLOCK.TORCH,
          MC.BLOCK.CHEST, MC.BLOCK.CRAFTING_TABLE, MC.BLOCK.FURNACE,
          MC.ITEM.DIAMOND_SWORD, MC.ITEM.DIAMOND_PICKAXE, MC.ITEM.GOLEM_SPAWN
        ];
        items.forEach((id, i) => { if (i < 36) this.slots[i] = { id, count: MC.getItemInfo(id).stack }; });
      } else {
        this.slots[0] = { id: MC.ITEM.WOOD_SWORD, count: 1, durability: 60 };
        this.slots[1] = { id: MC.ITEM.WOOD_PICKAXE, count: 1, durability: 60 };
        this.slots[2] = { id: MC.ITEM.WOOD_AXE, count: 1, durability: 60 };
        this.slots[3] = { id: MC.BLOCK.OAK_PLANKS, count: 16 };
        this.slots[4] = { id: MC.BLOCK.DOOR_CLOSED, count: 2 };
        this.slots[5] = { id: MC.BLOCK.TORCH, count: 8 };
        this.slots[6] = { id: MC.ITEM.BREAD, count: 4 };
      }
      if (this.onInventoryChange) this.onInventoryChange();
    }

    getHeldItem() {
      return this.slots[this.selectedSlot];
    }

    addItem(id, count = 1) {
      const info = MC.getItemInfo(id);
      if (!info) return false;
      let left = count;

      if (info.stack > 1) {
        for (let i = 0; i < 36 && left > 0; i++) {
          const s = this.slots[i];
          if (s && s.id === id && s.count < info.stack) {
            const add = Math.min(info.stack - s.count, left);
            s.count += add;
            left -= add;
          }
        }
      }
      for (let i = 0; i < 36 && left > 0; i++) {
        if (!this.slots[i]) {
          const add = Math.min(info.stack, left);
          this.slots[i] = { id, count: add };
          if (info.maxDurability) this.slots[i].durability = info.maxDurability;
          left -= add;
        }
      }
      if (this.onInventoryChange) this.onInventoryChange();
      return left === 0;
    }

    consumeItem(id, count = 1) {
      let need = count;
      for (let i = 0; i < 36 && need > 0; i++) {
        const s = this.slots[i];
        if (s && s.id === id) {
          const take = Math.min(s.count, need);
          s.count -= take;
          need -= take;
          if (s.count <= 0) this.slots[i] = null;
        }
      }
      if (this.onInventoryChange) this.onInventoryChange();
      return need === 0;
    }

    countItem(id) {
      let sum = 0;
      for (const s of this.slots) if (s && s.id === id) sum += s.count;
      return sum;
    }

    damageHeldTool() {
      if (this.mode === "creative") return;
      const s = this.getHeldItem();
      if (!s) return;
      const info = MC.getItemInfo(s.id);
      if (info && info.maxDurability) {
        s.durability = (s.durability ?? info.maxDurability) - 1;
        if (s.durability <= 0) this.slots[this.selectedSlot] = null;
        if (this.onInventoryChange) this.onInventoryChange();
      }
    }

    dropSelected(dropAll = false) {
      const s = this.getHeldItem();
      if (!s || !this.onDropItem) return;
      const qty = dropAll ? s.count : 1;
      const dir = this.getLookDir();
      this.onDropItem(this.x + dir.x * 0.9, this.y + 1.3, this.z + dir.z * 0.9, s.id, qty, dir.x * 5, 2.5, dir.z * 5);
      s.count -= qty;
      if (s.count <= 0) this.slots[this.selectedSlot] = null;
      if (this.onInventoryChange) this.onInventoryChange();
    }

    getLookDir() {
      const dir = new THREE.Vector3(0, 0, -1);
      dir.applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));
      return dir.normalize();
    }

    takeDamage(amount, kx = 0, kz = 0) {
      if (this.mode === "creative" || this.invulnTimer > 0 || this.hp <= 0) return;
      this.hp = Math.max(0, this.hp - amount);
      this.invulnTimer = 0.55;
      this.vx += kx;
      this.vz += kz;
      this.vy = Math.max(this.vy, 4.2);

      const flash = document.getElementById("damage-flash");
      if (flash) {
        flash.style.opacity = "1";
        setTimeout(() => { flash.style.opacity = "0"; }, 180);
      }
    }

    respawn() {
      this.x = this.spawnPoint.x;
      this.y = this.spawnPoint.y;
      this.z = this.spawnPoint.z;
      this.vx = this.vy = this.vz = 0;
      this.hp = this.maxHp;
      this.hunger = this.maxHunger;
      this.oxygen = 10;
      this.highestY = this.y;
    }

    // Левая кнопка: удар по мобу или добыча блока
    leftClick(mobManager) {
      this.swingTimer = 0.24;
      const eye = new THREE.Vector3(this.x, this.y + 1.62, this.z);
      const dir = this.getLookDir();

      const hitMob = mobManager.raycastMob(eye, dir, 4.0);
      if (hitMob) {
        const held = this.getHeldItem();
        const info = held ? MC.getItemInfo(held.id) : null;
        const dmg = info && info.damage ? info.damage : 1.5;
        mobManager.damageMob(hitMob, dmg, dir.x * 6, dir.z * 6);
        this.damageHeldTool();
        return;
      }
    }

    // Правая кнопка: дверь, кровать, верстак, сундук, печь, еда, лук, огниво, ведро, установка блока
    rightClick(mobManager) {
      this.swingTimer = 0.22;
      const eye = new THREE.Vector3(this.x, this.y + 1.62, this.z);
      const dir = this.getLookDir();
      const hit = this.world.raycast(eye, dir, 5.2);
      const held = this.getHeldItem();
      const heldInfo = held ? MC.getItemInfo(held.id) : null;

      // 1. Взаимодействие с блоком (если не зажат присед C)
      if (hit && !this.keys["KeyC"]) {
        if (hit.id === MC.BLOCK.DOOR_CLOSED || hit.id === MC.BLOCK.DOOR_OPEN) {
          this.world.toggleDoor(hit.x, hit.y, hit.z);
          return;
        }
        if (hit.id === MC.BLOCK.CRAFTING_TABLE && this.onOpenCrafting) {
          this.onOpenCrafting();
          return;
        }
        if (hit.id === MC.BLOCK.CHEST && this.onOpenChest) {
          this.onOpenChest(hit.x, hit.y, hit.z);
          return;
        }
        if (hit.id === MC.BLOCK.FURNACE && this.onOpenFurnace) {
          this.onOpenFurnace(hit.x, hit.y, hit.z);
          return;
        }
        if (hit.id === MC.BLOCK.BED) {
          this.spawnPoint = { x: hit.x + 0.5, y: hit.y + 0.7, z: hit.z + 0.5 };
          const isNight = this.world.timeOfDay > 0.50 && this.world.timeOfDay < 0.96;
          if (isNight) {
            this.world.timeOfDay = 0.25;
            if (this.onStatusMessage) this.onStatusMessage("Вы поспали до утра · Точка возрождения сохранена");
          } else if (this.onStatusMessage) {
            this.onStatusMessage("Точка возрождения установлена");
          }
          return;
        }
        if (hit.id === MC.BLOCK.TNT && held && held.id === MC.ITEM.FLINT_AND_STEEL) {
          this.world.igniteTNT(hit.x, hit.y, hit.z);
          this.damageHeldTool();
          return;
        }
      }

      // 2. Использование предмета в руке (Еда, Лук, Ведро, Призыв голема)
      if (held && heldInfo) {
        if (heldInfo.food && (this.hunger < this.maxHunger || heldInfo.heal)) {
          this.hunger = Math.min(this.maxHunger, this.hunger + heldInfo.food);
          if (heldInfo.heal) this.hp = Math.min(this.maxHp, this.hp + heldInfo.heal);
          if (this.mode === "survival") {
            held.count--;
            if (held.count <= 0) this.slots[this.selectedSlot] = null;
            if (this.onInventoryChange) this.onInventoryChange();
          }
          return;
        }
        if (held.id === MC.ITEM.BOW) {
          if (this.mode === "creative" || this.consumeItem(MC.ITEM.ARROW, 1)) {
            if (this.onShootArrow) {
              this.onShootArrow(eye.x + dir.x * 0.6, eye.y - 0.1, eye.z + dir.z * 0.6, dir.x * 26, dir.y * 26 + 1.5, dir.z * 26);
            }
            this.damageHeldTool();
          }
          return;
        }
        if (held.id === MC.ITEM.GOLEM_SPAWN && hit && this.onSpawnGolem) {
          this.onSpawnGolem(hit.x + hit.normal[0] + 0.5, hit.y + hit.normal[1], hit.z + hit.normal[2] + 0.5);
          if (this.mode === "survival") {
            held.count--;
            if (held.count <= 0) this.slots[this.selectedSlot] = null;
            if (this.onInventoryChange) this.onInventoryChange();
          }
          return;
        }
        if (held.id === MC.ITEM.WATER_BUCKET && hit) {
          const px = hit.x + hit.normal[0], py = hit.y + hit.normal[1], pz = hit.z + hit.normal[2];
          if (this.world.getBlock(px, py, pz) === MC.BLOCK.AIR) {
            this.world.setBlock(px, py, pz, MC.BLOCK.WATER);
            if (this.mode === "survival") {
              this.slots[this.selectedSlot] = { id: MC.ITEM.BUCKET, count: 1 };
              if (this.onInventoryChange) this.onInventoryChange();
            }
          }
          return;
        }
        if (held.id === MC.ITEM.BUCKET) {
          const waterHit = this.raycastWater(eye, dir, 5.0);
          if (waterHit) {
            this.world.setBlock(waterHit.x, waterHit.y, waterHit.z, MC.BLOCK.AIR);
            if (this.mode === "survival") {
              this.slots[this.selectedSlot] = { id: MC.ITEM.WATER_BUCKET, count: 1 };
              if (this.onInventoryChange) this.onInventoryChange();
            }
          }
          return;
        }
      }

      // 3. Установка блока (включая 2-блочную дверь!)
      if (hit && held && heldInfo && heldInfo.isBlock) {
        const bx = hit.x + hit.normal[0];
        const by = hit.y + hit.normal[1];
        const bz = hit.z + hit.normal[2];

        const overlapsPlayer = Math.abs(bx + 0.5 - this.x) < 0.72 && Math.abs(bz + 0.5 - this.z) < 0.72 && by >= Math.floor(this.y) && by <= Math.floor(this.y + 1.75);
        if (overlapsPlayer && MC.BLOCK_DEF[held.id]?.solid) return;

        const targetBlock = this.world.getBlock(bx, by, bz);
        if (targetBlock === MC.BLOCK.AIR || targetBlock === MC.BLOCK.WATER || MC.BLOCK_DEF[targetBlock]?.cross) {
          if (held.id === MC.BLOCK.DOOR_CLOSED) {
            if (this.world.getBlock(bx, by + 1, bz) !== MC.BLOCK.AIR) return;
            this.world.setBlock(bx, by, bz, MC.BLOCK.DOOR_CLOSED);
            this.world.setBlock(bx, by + 1, bz, MC.BLOCK.DOOR_CLOSED);
          } else {
            this.world.setBlock(bx, by, bz, held.id);
          }

          if (this.mode === "survival") {
            held.count--;
            if (held.count <= 0) this.slots[this.selectedSlot] = null;
            if (this.onInventoryChange) this.onInventoryChange();
          }
        }
      }
    }

    raycastWater(origin, dir, maxDist) {
      for (let d = 0.5; d <= maxDist; d += 0.35) {
        const x = Math.floor(origin.x + dir.x * d);
        const y = Math.floor(origin.y + dir.y * d);
        const z = Math.floor(origin.z + dir.z * d);
        if (this.world.getBlock(x, y, z) === MC.BLOCK.WATER) return { x, y, z };
      }
      return null;
    }

    collidesAt(px, py, pz) {
      const r = 0.3;
      const minX = Math.floor(px - r), maxX = Math.floor(px + r);
      const minY = Math.floor(py), maxY = Math.floor(py + 1.75);
      const minZ = Math.floor(pz - r), maxZ = Math.floor(pz + r);

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          for (let z = minZ; z <= maxZ; z++) {
            const id = this.world.getBlock(x, y, z);
            if (MC.BLOCK_DEF[id]?.solid) return true;
          }
        }
      }
      return false;
    }

    update(dt) {
      if (this.invulnTimer > 0) this.invulnTimer -= dt;

      // Подсветка блока под прицелом и процесс добычи
      const eye = new THREE.Vector3(this.x, this.y + 1.62, this.z);
      const dir = this.getLookDir();
      const hit = this.world.raycast(eye, dir, 5.2);

      const breakWrap = document.getElementById("break-bar-wrap");
      const breakBar = document.getElementById("break-bar");

      if (hit) {
        this.highlightBox.visible = true;
        this.highlightBox.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
      } else {
        this.highlightBox.visible = false;
      }

      if (this.mining && hit) {
        this.swingTimer = 0.2;
        const def = MC.BLOCK_DEF[hit.id];
        if (def && def.hardness >= 0) {
          if (!this.mineTarget || this.mineTarget.x !== hit.x || this.mineTarget.y !== hit.y || this.mineTarget.z !== hit.z) {
            this.mineTarget = { x: hit.x, y: hit.y, z: hit.z };
            this.mineProgress = 0;
          }

          let speed = this.mode === "creative" ? 999 : 1.0;
          const held = this.getHeldItem();
          const heldInfo = held ? MC.getItemInfo(held.id) : null;
          if (heldInfo && heldInfo.toolType === def.tool) speed = heldInfo.speed || 2.0;

          const reqTime = Math.max(0.08, (def.hardness * 1.35) / speed);
          this.mineProgress += dt / reqTime;

          if (breakWrap && breakBar) {
            breakWrap.style.display = "block";
            breakBar.style.width = `${Math.min(100, this.mineProgress * 100)}%`;
          }

          if (this.mineProgress >= 1.0) {
            this.breakBlock(hit.x, hit.y, hit.z, hit.id);
            this.mineProgress = 0;
            this.mineTarget = null;
          }
        }
      } else {
        this.mineProgress = 0;
        this.mineTarget = null;
        if (breakWrap) breakWrap.style.display = "none";
      }

      // Движение WASD + бег + присед + лестница + плавание
      const forward = (this.keys["KeyW"] ? 1 : 0) - (this.keys["KeyS"] ? 1 : 0);
      const strafe = (this.keys["KeyD"] ? 1 : 0) - (this.keys["KeyA"] ? 1 : 0);
      const sprinting = Boolean(this.keys["ShiftLeft"] || this.keys["ShiftRight"]) && forward > 0 && this.hunger > 6;
      const sneaking = Boolean(this.keys["KeyC"]);

      const moveSpeed = (sneaking ? 2.4 : sprinting ? 6.4 : 4.4);
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const wishX = (-sin * forward + cos * strafe);
      const wishZ = (-cos * forward - sin * strafe);
      const len = Math.hypot(wishX, wishZ) || 1;

      if (forward !== 0 || strafe !== 0) {
        this.vx = (wishX / len) * moveSpeed;
        this.vz = (wishZ / len) * moveSpeed;
        this.walkBob += dt * (sprinting ? 13 : 9);
        if (sprinting && this.mode === "survival") this.hungerDrain += dt * 0.25;
      } else {
        this.vx *= 0.72;
        this.vz *= 0.72;
      }

      const feetBlock = this.world.getBlock(Math.floor(this.x), Math.floor(this.y + 0.2), Math.floor(this.z));
      const headBlock = this.world.getBlock(Math.floor(this.x), Math.floor(this.y + 1.62), Math.floor(this.z));
      const onLadder = feetBlock === MC.BLOCK.LADDER || headBlock === MC.BLOCK.LADDER;
      const inWater = feetBlock === MC.BLOCK.WATER || headBlock === MC.BLOCK.WATER;

      if (onLadder) {
        this.vy = this.keys["Space"] ? 4.2 : (this.keys["KeyS"] ? -3.5 : 0);
        this.highestY = this.y;
      } else if (inWater) {
        this.vy = this.keys["Space"] ? 4.4 : Math.max(this.vy - 6 * dt, -2.4);
        this.highestY = this.y;
      } else {
        this.vy -= 24 * dt;
        if (this.keys["Space"] && this.onGround) {
          this.vy = 8.4;
          this.onGround = false;
        }
      }

      // Применение скорости с проверкой коллизий
      if (!this.collidesAt(this.x + this.vx * dt, this.y, this.z)) this.x += this.vx * dt;
      else this.vx = 0;

      if (!this.collidesAt(this.x, this.y, this.z + this.vz * dt)) this.z += this.vz * dt;
      else this.vz = 0;

      const nextY = this.y + this.vy * dt;
      if (!this.collidesAt(this.x, nextY, this.z)) {
        this.y = nextY;
        this.onGround = false;
        if (this.y > this.highestY) this.highestY = this.y;
      } else {
        if (this.vy < 0) {
          // Урон от падения с высоты > 3.5 блоков
          const fallDist = this.highestY - this.y;
          if (fallDist > 3.6 && !inWater) {
            this.takeDamage(Math.floor(fallDist - 3.0));
          }
          this.onGround = true;
          this.highestY = this.y;
        }
        this.vy = 0;
      }

      // Кислород под водой
      const tint = document.getElementById("underwater-tint");
      if (headBlock === MC.BLOCK.WATER) {
        if (tint) tint.style.opacity = "1";
        if (this.mode === "survival") {
          this.oxygen = Math.max(0, this.oxygen - dt * 0.9);
          if (this.oxygen <= 0) this.takeDamage(2);
        }
      } else {
        if (tint) tint.style.opacity = "0";
        this.oxygen = Math.min(10, this.oxygen + dt * 3);
      }

      // Голод и регенерация здоровья
      if (this.mode === "survival" && this.hp > 0) {
        this.hungerDrain += dt * 0.035;
        if (this.hungerDrain >= 1.0) {
          this.hunger = Math.max(0, this.hunger - 1);
          this.hungerDrain = 0;
        }
        if (this.hunger >= 18 && this.hp < this.maxHp) {
          this.regenTimer += dt;
          if (this.regenTimer >= 2.5) {
            this.hp = Math.min(this.maxHp, this.hp + 1);
            this.hungerDrain += 0.4;
            this.regenTimer = 0;
          }
        } else if (this.hunger === 0) {
          this.regenTimer += dt;
          if (this.regenTimer >= 3.0) {
            this.takeDamage(1);
            this.regenTimer = 0;
          }
        }
      }

      // Позиция камеры и анимация руки
      const eyeOffset = sneaking ? 1.38 : 1.62;
      this.camera.position.set(this.x, this.y + eyeOffset + Math.sin(this.walkBob) * 0.035, this.z);
      this.camera.rotation.order = "YXZ";
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;

      if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dt);
      const swingAngle = Math.sin((this.swingTimer / 0.24) * Math.PI) * 0.85;
      this.armMesh.rotation.x = 0.25 - swingAngle;
      this.armMesh.position.y = -0.36 + Math.cos(this.walkBob) * 0.015;
    }

    breakBlock(wx, wy, wz, id) {
      const def = MC.BLOCK_DEF[id];
      if (!def) return;

      // Если сломана часть двери — ломаем обе половины
      if (def.isDoor) {
        if (MC.BLOCK_DEF[this.world.getBlock(wx, wy + 1, wz)]?.isDoor) this.world.setBlock(wx, wy + 1, wz, MC.BLOCK.AIR, false);
        if (MC.BLOCK_DEF[this.world.getBlock(wx, wy - 1, wz)]?.isDoor) this.world.setBlock(wx, wy - 1, wz, MC.BLOCK.AIR, false);
      }

      // Высыпаем содержимое сундука/печи
      const ent = this.world.removeBlockEntity(wx, wy, wz);
      if (ent && this.onDropItem) {
        if (ent.slots) ent.slots.forEach(s => { if (s) this.onDropItem(wx + 0.5, wy + 0.5, wz + 0.5, s.id, s.count); });
        if (ent.input) this.onDropItem(wx + 0.5, wy + 0.5, wz + 0.5, ent.input.id, ent.input.count);
        if (ent.fuel) this.onDropItem(wx + 0.5, wy + 0.5, wz + 0.5, ent.fuel.id, ent.fuel.count);
        if (ent.output) this.onDropItem(wx + 0.5, wy + 0.5, wz + 0.5, ent.output.id, ent.output.count);
      }

      this.world.setBlock(wx, wy, wz, MC.BLOCK.AIR, true);
      this.damageHeldTool();

      if (this.mode === "survival" && this.onDropItem) {
        const held = this.getHeldItem();
        const heldInfo = held ? MC.getItemInfo(held.id) : null;
        const canHarvest = !def.reqTier || (heldInfo && heldInfo.toolType === def.tool && (heldInfo.tier || 0) >= def.reqTier);
        if (canHarvest) {
          const dropId = def.drop !== undefined ? def.drop : id;
          if (dropId !== MC.BLOCK.AIR) this.onDropItem(wx + 0.5, wy + 0.4, wz + 0.5, dropId, 1);
          if (id === MC.BLOCK.OAK_LEAVES && Math.random() < 0.12) this.onDropItem(wx + 0.5, wy + 0.4, wz + 0.5, MC.ITEM.APPLE, 1);
        }
      }
    }
  }

  MC.Player = Player;
})(window.MC);
