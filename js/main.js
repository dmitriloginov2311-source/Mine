window.MC = window.MC || {};

(function (MC) {
  const SAVE_KEY = "cubic_world_save_v1";

  const BIOME_NAMES = {
    PLAINS: "Равнины",
    FOREST: "Лес",
    DESERT: "Пустыня",
    MOUNTAINS: "Горы"
  };

  function makePixelPip(type, state) {
    const span = document.createElement("span");
    if (type === "heart") {
      span.className = "pip-heart";
      const fill = state === "full" ? "#e62e2e" : state === "half" ? "#e62e2e" : "#2c2f3a";
      span.innerHTML = `<svg viewBox="0 0 9 9" width="13" height="13"><path fill="#111" d="M1 1h3v1h1V1h3v3H7v2H5v2H4V6H2V4H1z"/><path fill="${fill}" d="M2 2h2v1h1V2h2v2H6v2H5v1H4V6H3V4H2z"/></svg>`;
    } else if (type === "food") {
      span.className = "pip-food";
      const fill = state === "full" ? "#c97a32" : "#2c2f3a";
      span.innerHTML = `<svg viewBox="0 0 9 9" width="13" height="13"><path fill="#111" d="M3 1h4v4H5v2H3v1H1V6h2V4z"/><path fill="${fill}" d="M4 2h2v2H4v2H2V6h2z"/></svg>`;
    } else {
      span.className = "pip-air";
      const fill = state === "full" ? "#4cc9f0" : "transparent";
      span.innerHTML = `<svg viewBox="0 0 9 9" width="13" height="13"><circle cx="4.5" cy="4.5" r="3.5" fill="${fill}" stroke="#1d6fa5" stroke-width="1"/></svg>`;
    }
    return span;
  }

  class Game {
    constructor() {
      this.renderer = new THREE.WebGLRenderer({ antialias: false });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      document.body.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x87ceeb);
      this.scene.fog = new THREE.Fog(0x87ceeb, 48, 125);

      this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 200);
      this.scene.add(this.camera);

      this.atlas = MC.buildTextureAtlas();
      this.world = null;
      this.player = null;
      this.mobs = null;
      this.effects = null;

      this.activeModal = "main-menu";
      this.usingTable = false;
      this.activeChest = null;
      this.activeFurnace = null;
      this.lastTime = performance.now();

      this.bindUI();
      this.updateSaveButtonState();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    updateSaveButtonState() {
      const btn = document.getElementById("load-save-btn");
      const raw = localStorage.getItem(SAVE_KEY);
      btn.disabled = !raw;
      btn.style.opacity = raw ? "1" : "0.45";
    }

    startNewWorld(mode, customSeed = null, savedPayload = null) {
      if (this.world) {
        while (this.scene.children.length > 0) {
          this.scene.remove(this.scene.children[0]);
        }
        this.scene.add(this.camera);
        while (this.camera.children.length > 0) {
          this.camera.remove(this.camera.children[0]);
        }
      }

      const seed = savedPayload ? savedPayload.seed : (customSeed || Math.floor(Math.random() * 900000) + 100000);
      this.world = new MC.World(this.scene, seed, this.atlas.texture, savedPayload ? savedPayload.world : null);
      this.effects = new MC.EffectsManager(this.scene, this.camera, this.atlas);
      this.world.effects = this.effects;

      this.player = new MC.Player(this.camera, this.scene, this.world, mode);
      if (savedPayload && savedPayload.player) {
        this.player.importState(savedPayload.player);
      } else {
        this.player.findSafeSpawn();
      }

      this.mobs = new MC.MobManager(this.scene, this.world);
      this.closeAllModals();
      this.renderHotbar();
      this.lockPointer();
    }

    saveGame() {
      if (!this.world || !this.player) return;
      const payload = {
        seed: this.world.seed,
        timeOfDay: this.world.timeOfDay,
        world: this.world.exportChanges(),
        player: this.player.exportState()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      this.updateSaveButtonState();
    }

    loadGame() {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      try {
        const data = JSON.parse(raw);
        this.startNewWorld(data.player?.mode || "survival", data.seed, data);
        if (typeof data.timeOfDay === "number") this.world.timeOfDay = data.timeOfDay;
      } catch (e) {
        console.error("Ошибка загрузки сохранения:", e);
      }
    }

    lockPointer() {
      if (this.activeModal) return;
      if (this.renderer.domElement.requestPointerLock) {
        this.renderer.domElement.requestPointerLock();
      }
    }

    openModal(id) {
      this.activeModal = id;
      if (this.player) {
        this.player.isMining = false;
        this.player.isEating = false;
      }
      if (document.pointerLockElement) document.exitPointerLock();

      ["main-menu", "pause-menu", "inv-modal", "chest-modal", "furnace-modal", "death-modal"].forEach((m) => {
        document.getElementById(m).classList.toggle("hidden", m !== id);
      });
    }

    closeAllModals() {
      this.activeModal = null;
      this.activeChest = null;
      this.activeFurnace = null;
      ["main-menu", "pause-menu", "inv-modal", "chest-modal", "furnace-modal", "death-modal"].forEach((m) => {
        document.getElementById(m).classList.add("hidden");
      });
    }

    handlePrimaryActionDown() {
      if (!this.player || this.activeModal) return;
      this.effects.sound.unlock();
      this.effects.hand.triggerSwing();

      if (this.mobs && this.mobs.tryHitFromPlayer(this.player)) {
        return;
      }
      this.player.isMining = true;
    }

    handleSecondaryActionDown() {
      if (!this.player || this.activeModal) return;
      this.effects.sound.unlock();

      const hit = this.player.raycastBlock(5.0);
      if (hit && !this.player.isSneaking) {
        if (hit.id === MC.BLOCK.CRAFTING_TABLE) {
          this.usingTable = true;
          this.openInventoryModal();
          return;
        }
        if (hit.id === MC.BLOCK.CHEST) {
          this.activeChest = this.world.getBlockEntity(hit.bx, hit.by, hit.bz);
          this.openChestModal();
          return;
        }
        if (hit.id === MC.BLOCK.FURNACE) {
          this.activeFurnace = this.world.getBlockEntity(hit.bx, hit.by, hit.bz);
          this.openFurnaceModal();
          return;
        }
      }

      // Начинаем есть при удержании ПКМ
      if (this.player.canStartEating()) {
        this.player.isEating = true;
        return;
      }

      // Ставим блок
      const held = this.player.getHeldItem();
      if (hit && held) {
        const info = MC.getItemInfo(held.id);
        if (info && info.isBlock) {
          const tx = hit.bx + hit.nx;
          const ty = hit.by + hit.ny;
          const tz = hit.bz + hit.nz;
          const targetBlock = this.world.getBlock(tx, ty, tz);
          if ((targetBlock === MC.BLOCK.AIR || targetBlock === MC.BLOCK.WATER) && !this.player.overlapsBlock(tx, ty, tz)) {
            this.world.setBlock(tx, ty, tz, held.id);
            this.player.onBlockChanged(tx, ty, tz);
            this.effects.sound.playPlace(held.id);
            this.effects.hand.triggerSwing();
            if (this.player.mode === "survival") {
              held.count--;
              if (held.count <= 0) this.player.hotbar[this.player.selectedSlot] = null;
              this.player.inventoryDirty = true;
            }
          }
        }
      }
    }

    createSlotElement(item, onLeftClick, onRightClick = null) {
      const div = document.createElement("div");
      div.className = "slot";
      if (item && this.atlas.iconUrls[item.id]) {
        const img = document.createElement("img");
        img.src = this.atlas.iconUrls[item.id];
        div.appendChild(img);

        if (item.count > 1) {
          const cnt = document.createElement("span");
          cnt.className = "count";
          cnt.textContent = item.count;
          div.appendChild(cnt);
        }
        const info = MC.getItemInfo(item.id);
        if (info && info.maxDurability && item.durability != null) {
          const pct = Math.max(0, Math.min(100, (item.durability / info.maxDurability) * 100));
          const bar = document.createElement("div");
          bar.className = "dur-bar";
          const fill = document.createElement("div");
          fill.className = "dur-fill";
          fill.style.width = `${pct}%`;
          if (pct < 30) fill.style.background = "#ef4444";
          bar.appendChild(fill);
          div.appendChild(bar);
        }
      }
      if (onLeftClick) div.addEventListener("click", (e) => onLeftClick(e));
      if (onRightClick) {
        div.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          onRightClick(e);
        });
      }
      return div;
    }

    renderHotbar() {
      if (!this.player) return;
      this.player.inventoryDirty = false;
      const bar = document.getElementById("hotbar");
      bar.innerHTML = "";
      this.player.hotbar.forEach((item, idx) => {
        const el = this.createSlotElement(item, () => {
          this.player.selectedSlot = idx;
          this.player.inventoryDirty = true;
        });
        if (idx === this.player.selectedSlot) el.classList.add("active");
        bar.appendChild(el);
      });

      const held = this.player.getHeldItem();
      const info = held ? MC.getItemInfo(held.id) : null;
      document.getElementById("held-label").textContent = info ? info.name : "";
    }

    movePartialOrFull(fromArr, idx, toArr, halfOnly = false) {
      const item = fromArr[idx];
      if (!item) return;
      const moveCount = halfOnly && item.count > 1 ? Math.ceil(item.count / 2) : item.count;
      const info = MC.getItemInfo(item.id);
      const maxStack = info ? (info.stack || 64) : 64;

      let remaining = moveCount;
      if (maxStack > 1) {
        for (let i = 0; i < toArr.length; i++) {
          const dst = toArr[i];
          if (dst && dst.id === item.id && dst.count < maxStack) {
            const add = Math.min(remaining, maxStack - dst.count);
            dst.count += add;
            remaining -= add;
            if (remaining <= 0) break;
          }
        }
      }

      if (remaining > 0) {
        const empty = toArr.findIndex((x) => !x);
        if (empty !== -1) {
          toArr[empty] = { id: item.id, count: remaining, durability: item.durability || null };
          remaining = 0;
        }
      }

      const actuallyMoved = moveCount - remaining;
      item.count -= actuallyMoved;
      if (item.count <= 0) fromArr[idx] = null;
      this.player.inventoryDirty = true;
    }

    openInventoryModal() {
      this.openModal("inv-modal");
      document.getElementById("inv-title").textContent = this.usingTable ? "Верстак (3×3)" : "Инвентарь и крафт";
      document.getElementById("craft-header").textContent = this.usingTable
        ? "Все рецепты доступны (ЛКМ — 1 шт., Shift+ЛКМ — всё)"
        : "Базовый крафт (открой верстак для инструментов и печи)";
      this.renderInventoryModal();
    }

    renderInventoryModal() {
      const rList = document.getElementById("recipe-list");
      rList.innerHTML = "";
      MC.RECIPES.forEach((rec) => {
        if (rec.table && !this.usingTable) return;
        const outInfo = MC.getItemInfo(rec.out.id);
        const can = this.player.canCraft(rec);
        const row = document.createElement("div");
        row.className = "recipe-item" + (can ? "" : " disabled");

        const img = document.createElement("img");
        img.src = this.atlas.iconUrls[rec.out.id];
        row.appendChild(img);

        const text = document.createElement("div");
        const reqStr = rec.in.map((i) => `${MC.getItemInfo(i.id).name} ×${i.count}`).join(", ");
        text.innerHTML = `<div style="font-weight:600;">${outInfo.name} ×${rec.out.count}</div><div style="color:#9aa4b5;font-size:11px;">${reqStr}</div>`;
        row.appendChild(text);

        row.addEventListener("click", (e) => {
          if (e.shiftKey) {
            while (this.player.canCraft(rec)) {
              if (!this.player.craft(rec)) break;
            }
          } else {
            this.player.craft(rec);
          }
          this.renderInventoryModal();
        });
        rList.appendChild(row);
      });

      const bpGrid = document.getElementById("backpack-grid");
      bpGrid.innerHTML = "";
      this.player.backpack.forEach((item, idx) => {
        bpGrid.appendChild(
          this.createSlotElement(
            item,
            () => {
              this.movePartialOrFull(this.player.backpack, idx, this.player.hotbar, false);
              this.renderInventoryModal();
            },
            () => {
              this.movePartialOrFull(this.player.backpack, idx, this.player.hotbar, true);
              this.renderInventoryModal();
            }
          )
        );
      });

      const hbGrid = document.getElementById("modal-hotbar-grid");
      hbGrid.innerHTML = "";
      this.player.hotbar.forEach((item, idx) => {
        hbGrid.appendChild(
          this.createSlotElement(
            item,
            () => {
              this.movePartialOrFull(this.player.hotbar, idx, this.player.backpack, false);
              this.renderInventoryModal();
            },
            () => {
              this.movePartialOrFull(this.player.hotbar, idx, this.player.backpack, true);
              this.renderInventoryModal();
            }
          )
        );
      });
    }

    openChestModal() {
      if (!this.activeChest) return;
      this.openModal("chest-modal");
      this.renderChestModal();
    }

    renderChestModal() {
      const cGrid = document.getElementById("chest-grid");
      cGrid.innerHTML = "";
      this.activeChest.slots.forEach((item, idx) => {
        cGrid.appendChild(
          this.createSlotElement(
            item,
            () => {
              if (!item) return;
              if (this.player.addItem(item.id, item.count, item.durability)) {
                this.activeChest.slots[idx] = null;
                this.renderChestModal();
              }
            },
            () => {
              if (!item) return;
              const half = item.count > 1 ? Math.ceil(item.count / 2) : 1;
              if (this.player.addItem(item.id, half, item.durability)) {
                item.count -= half;
                if (item.count <= 0) this.activeChest.slots[idx] = null;
                this.renderChestModal();
              }
            }
          )
        );
      });

      const pGrid = document.getElementById("chest-player-grid");
      pGrid.innerHTML = "";
      [...this.player.hotbar, ...this.player.backpack].forEach((item, idx) => {
        const srcArr = idx < 9 ? this.player.hotbar : this.player.backpack;
        const srcIdx = idx < 9 ? idx : idx - 9;
        pGrid.appendChild(
          this.createSlotElement(
            item,
            () => {
              this.movePartialOrFull(srcArr, srcIdx, this.activeChest.slots, false);
              this.renderChestModal();
            },
            () => {
              this.movePartialOrFull(srcArr, srcIdx, this.activeChest.slots, true);
              this.renderChestModal();
            }
          )
        );
      });
    }

    openFurnaceModal() {
      if (!this.activeFurnace) return;
      this.openModal("furnace-modal");
      this.renderFurnaceModal();
    }

    renderFurnaceModal() {
      if (!this.activeFurnace) return;
      const f = this.activeFurnace;

      const wrapIn = document.getElementById("furnace-in");
      wrapIn.replaceWith(
        this.createSlotElement(f.input, () => {
          if (f.input && this.player.addItem(f.input.id, f.input.count)) {
            f.input = null;
            this.renderFurnaceModal();
          }
        })
      );
      document.querySelectorAll("#furnace-modal .furnace-col")[0].children[1].id = "furnace-in";

      const wrapFuel = document.getElementById("furnace-fuel");
      wrapFuel.replaceWith(
        this.createSlotElement(f.fuel, () => {
          if (f.fuel && this.player.addItem(f.fuel.id, f.fuel.count)) {
            f.fuel = null;
            this.renderFurnaceModal();
          }
        })
      );
      document.querySelectorAll("#furnace-modal .furnace-col")[0].children[4].id = "furnace-fuel";

      const wrapOut = document.getElementById("furnace-out");
      wrapOut.replaceWith(
        this.createSlotElement(f.output, () => {
          if (f.output && this.player.addItem(f.output.id, f.output.count)) {
            f.output = null;
            this.renderFurnaceModal();
          }
        })
      );
      document.querySelectorAll("#furnace-modal .furnace-col")[2].children[1].id = "furnace-out";

      const pGrid = document.getElementById("furnace-player-grid");
      pGrid.innerHTML = "";
      const fuels = [MC.ITEM.COAL, MC.BLOCK.OAK_LOG, MC.BLOCK.OAK_PLANKS, MC.ITEM.STICK];
      [...this.player.hotbar, ...this.player.backpack].forEach((item, idx) => {
        const srcArr = idx < 9 ? this.player.hotbar : this.player.backpack;
        const srcIdx = idx < 9 ? idx : idx - 9;
        pGrid.appendChild(
          this.createSlotElement(item, () => {
            if (!item) return;
            const isFuel = fuels.includes(item.id);
            if (isFuel && !f.fuel) {
              f.fuel = item;
              srcArr[srcIdx] = null;
              this.player.inventoryDirty = true;
            } else if (isFuel && f.fuel && f.fuel.id === item.id) {
              const add = Math.min(item.count, 64 - f.fuel.count);
              f.fuel.count += add;
              item.count -= add;
              if (item.count <= 0) srcArr[srcIdx] = null;
              this.player.inventoryDirty = true;
            } else if (!isFuel && !f.input) {
              f.input = item;
              srcArr[srcIdx] = null;
              this.player.inventoryDirty = true;
            } else if (!isFuel && f.input && f.input.id === item.id) {
              const add = Math.min(item.count, 64 - f.input.count);
              f.input.count += add;
              item.count -= add;
              if (item.count <= 0) srcArr[srcIdx] = null;
              this.player.inventoryDirty = true;
            }
            this.renderFurnaceModal();
          })
        );
      });
    }

    updateHUD() {
      if (!this.player || !this.world) return;
      const p = this.player;

      document.getElementById("hud-coords").textContent =
        `XYZ: ${Math.floor(p.pos.x)} / ${Math.floor(p.pos.y)} / ${Math.floor(p.pos.z)}`;

      const biome = this.world.noise.getBiome(Math.floor(p.pos.x), Math.floor(p.pos.z));
      const dayFactor = Math.sin(this.world.timeOfDay * Math.PI * 2) * 0.5 + 0.5;
      const timeLabel = dayFactor > 0.65 ? "День" : dayFactor > 0.42 ? "Закат" : "Ночь";
      document.getElementById("hud-biome").textContent = `Биом: ${BIOME_NAMES[biome] || biome} · ${timeLabel}`;

      const bWrap = document.getElementById("break-bar-wrap");
      const bBar = document.getElementById("break-bar");
      if (p.isMining && p.miningProgress > 0.02) {
        bWrap.style.display = "block";
        bBar.style.width = `${Math.min(100, p.miningProgress * 100)}%`;
      } else {
        bWrap.style.display = "none";
      }

      document.getElementById("damage-flash").style.opacity = p.damageFlashTimer > 0 ? "1" : "0";
      document.getElementById("underwater-tint").style.opacity = p.headUnderWater ? "1" : "0";

      const statusBars = document.getElementById("status-bars");
      const oxyRow = document.getElementById("oxygen-row");
      if (p.mode === "creative") {
        statusBars.style.display = "none";
        oxyRow.style.display = "none";
      } else {
        statusBars.style.display = "flex";
        const heartsRow = document.getElementById("hearts-row");
        heartsRow.innerHTML = "";
        for (let i = 0; i < 10; i++) {
          const val = p.hp - i * 2;
          heartsRow.appendChild(makePixelPip("heart", val >= 2 ? "full" : val === 1 ? "half" : "empty"));
        }

        const hungerRow = document.getElementById("hunger-row");
        hungerRow.innerHTML = "";
        for (let i = 0; i < 10; i++) {
          const val = p.hunger - i * 2;
          hungerRow.appendChild(makePixelPip("food", val >= 1 ? "full" : "empty"));
        }

        if (p.headUnderWater || p.oxygen < p.maxOxygen) {
          oxyRow.style.display = "flex";
          oxyRow.innerHTML = "";
          for (let i = 0; i < 10; i++) {
            oxyRow.appendChild(makePixelPip("air", p.oxygen > i ? "full" : "empty"));
          }
        } else {
          oxyRow.style.display = "none";
        }
      }

      if (this.activeModal === "furnace-modal" && this.activeFurnace) {
        const burnPct = (this.activeFurnace.burnTime / Math.max(0.1, this.activeFurnace.maxBurn)) * 100;
        document.getElementById("furnace-burn-bar").style.width = `${Math.min(100, burnPct)}%`;
        document.getElementById("furnace-cook-bar").style.width = `${Math.min(100, this.activeFurnace.cookProgress * 100)}%`;
      }

      if (p.mode === "survival" && p.hp <= 0 && this.activeModal !== "death-modal") {
        this.openModal("death-modal");
      }
    }

    bindUI() {
      window.addEventListener("resize", () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });

      document.getElementById("start-survival").addEventListener("click", () => {
        const raw = document.getElementById("seed-input").value.trim();
        const seed = raw ? Math.abs(raw.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) : null;
        this.startNewWorld("survival", seed);
      });

      document.getElementById("start-creative").addEventListener("click", () => {
        const raw = document.getElementById("seed-input").value.trim();
        const seed = raw ? Math.abs(raw.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) : null;
        this.startNewWorld("creative", seed);
      });

      document.getElementById("load-save-btn").addEventListener("click", () => this.loadGame());

      document.getElementById("btn-inv").addEventListener("click", () => {
        this.usingTable = false;
        this.openInventoryModal();
      });

      document.getElementById("btn-pause").addEventListener("click", () => this.openModal("pause-menu"));

      document.getElementById("resume-btn").addEventListener("click", () => {
        this.closeAllModals();
        this.lockPointer();
      });

      document.getElementById("save-btn").addEventListener("click", () => {
        this.saveGame();
        const btn = document.getElementById("save-btn");
        btn.textContent = "Мир сохранён!";
        setTimeout(() => { btn.textContent = "Сохранить мир"; }, 1200);
      });

      document.getElementById("toggle-sound-btn").addEventListener("click", (e) => {
        if (!this.effects) return;
        this.effects.sound.muted = !this.effects.sound.muted;
        e.target.textContent = `Звук: ${this.effects.sound.muted ? "Выкл" : "Вкл"}`;
      });

      document.getElementById("toggle-touch-btn").addEventListener("click", (e) => {
        const tc = document.getElementById("touch-controls");
        const visible = tc.style.display === "block";
        tc.style.display = visible ? "none" : "block";
        e.target.textContent = `Сенсорные кнопки: ${visible ? "Выкл" : "Вкл"}`;
      });

      document.getElementById("exit-menu-btn").addEventListener("click", () => {
        this.saveGame();
        this.openModal("main-menu");
      });

      document.getElementById("close-inv-btn").addEventListener("click", () => {
        this.closeAllModals();
        this.lockPointer();
      });

      document.getElementById("close-chest-btn").addEventListener("click", () => {
        this.closeAllModals();
        this.lockPointer();
      });

      document.getElementById("close-furnace-btn").addEventListener("click", () => {
        this.closeAllModals();
        this.lockPointer();
      });

      document.getElementById("respawn-btn").addEventListener("click", () => {
        this.player.hp = 20;
        this.player.hunger = 20;
        this.player.oxygen = 10;
        this.player.findSafeSpawn();
        this.closeAllModals();
        this.lockPointer();
      });

      window.addEventListener("keydown", (e) => {
        if (!this.player) return;
        this.player.keys[e.code] = true;

        if (e.code.startsWith("Digit")) {
          const num = Number(e.code.replace("Digit", ""));
          if (num >= 1 && num <= 9) {
            this.player.selectedSlot = num - 1;
            this.player.isEating = false;
            this.player.inventoryDirty = true;
          }
        }
        if (e.code === "KeyE") {
          if (this.activeModal === "inv-modal") {
            this.closeAllModals();
            this.lockPointer();
          } else if (!this.activeModal) {
            this.usingTable = false;
            this.openInventoryModal();
          }
        }
        if (e.code === "Escape") {
          if (this.activeModal && this.activeModal !== "main-menu" && this.activeModal !== "death-modal") {
            this.closeAllModals();
          } else if (!this.activeModal) {
            this.openModal("pause-menu");
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        if (this.player) this.player.keys[e.code] = false;
      });

      this.renderer.domElement.addEventListener("mousedown", (e) => {
        if (this.activeModal) return;
        if (document.pointerLockElement !== this.renderer.domElement) {
          this.lockPointer();
          return;
        }
        if (e.button === 0) this.handlePrimaryActionDown();
        if (e.button === 2) this.handleSecondaryActionDown();
      });

      window.addEventListener("mouseup", (e) => {
        if (!this.player) return;
        if (e.button === 0) this.player.isMining = false;
        if (e.button === 2) this.player.isEating = false;
      });

      window.addEventListener("contextmenu", (e) => e.preventDefault());

      window.addEventListener("mousemove", (e) => {
        if (!this.player || this.activeModal) return;
        if (document.pointerLockElement === this.renderer.domElement) {
          this.player.yaw -= e.movementX * 0.0022;
          this.player.pitch = Math.max(-Math.PI / 2 + 0.02, Math.min(Math.PI / 2 - 0.02, this.player.pitch - e.movementY * 0.0022));
        }
      });

      window.addEventListener("wheel", (e) => {
        if (!this.player || this.activeModal) return;
        const dir = e.deltaY > 0 ? 1 : -1;
        this.player.selectedSlot = (this.player.selectedSlot + dir + 9) % 9;
        this.player.isEating = false;
        this.player.inventoryDirty = true;
      });

      if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
        document.getElementById("touch-controls").style.display = "block";
      }

      document.querySelectorAll(".t-btn[data-key]").forEach((btn) => {
        const code = btn.dataset.key;
        btn.addEventListener("touchstart", (e) => { e.preventDefault(); if (this.player) this.player.keys[code] = true; });
        btn.addEventListener("touchend", (e) => { e.preventDefault(); if (this.player) this.player.keys[code] = false; });
      });

      const tJump = document.getElementById("t-jump");
      tJump.addEventListener("touchstart", (e) => { e.preventDefault(); if (this.player) this.player.keys["Space"] = true; });
      tJump.addEventListener("touchend", (e) => { e.preventDefault(); if (this.player) this.player.keys["Space"] = false; });

      const tMine = document.getElementById("t-mine");
      tMine.addEventListener("touchstart", (e) => { e.preventDefault(); this.handlePrimaryActionDown(); });
      tMine.addEventListener("touchend", (e) => { e.preventDefault(); if (this.player) this.player.isMining = false; });

      const tUse = document.getElementById("t-use");
      tUse.addEventListener("touchstart", (e) => { e.preventDefault(); this.handleSecondaryActionDown(); });
      tUse.addEventListener("touchend", (e) => { e.preventDefault(); if (this.player) this.player.isEating = false; });

      let lastTouch = null;
      this.renderer.domElement.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      });
      this.renderer.domElement.addEventListener("touchmove", (e) => {
        if (!this.player || this.activeModal || !lastTouch || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - lastTouch.x;
        const dy = e.touches[0].clientY - lastTouch.y;
        lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        this.player.yaw -= dx * 0.0055;
        this.player.pitch = Math.max(-Math.PI / 2 + 0.02, Math.min(Math.PI / 2 - 0.02, this.player.pitch - dy * 0.0055));
      });
    }

    loop(now) {
      requestAnimationFrame(this.loop);
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;

      if (this.world && this.player) {
        if (!this.activeModal) {
          this.player.update(dt);
          this.mobs.update(this.player, dt);
        }
        this.world.update(this.player.pos.x, this.player.pos.z, dt, this.player.headUnderWater);
        this.effects.update(this.player, this.world, dt);
        this.updateHUD();
        if (this.player.inventoryDirty) {
          this.renderHotbar();
        }
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    new Game();
  });
})(window.MC);
