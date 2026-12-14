window.MC = window.MC || {};

(function (MC) {
  const RECIPES = [
    { out: MC.BLOCK.OAK_PLANKS, count: 4, req: [[MC.BLOCK.OAK_LOG, 1]], table: false },
    { out: MC.ITEM.STICK, count: 4, req: [[MC.BLOCK.OAK_PLANKS, 2]], table: false },
    { out: MC.BLOCK.CRAFTING_TABLE, count: 1, req: [[MC.BLOCK.OAK_PLANKS, 4]], table: false },
    { out: MC.BLOCK.TORCH, count: 4, req: [[MC.ITEM.COAL, 1], [MC.ITEM.STICK, 1]], table: false },

    { out: MC.BLOCK.DOOR_CLOSED, count: 3, req: [[MC.BLOCK.OAK_PLANKS, 6]], table: true },
    { out: MC.BLOCK.BED, count: 1, req: [[MC.BLOCK.WOOL_WHITE, 3], [MC.BLOCK.OAK_PLANKS, 3]], table: true },
    { out: MC.BLOCK.CHEST, count: 1, req: [[MC.BLOCK.OAK_PLANKS, 8]], table: true },
    { out: MC.BLOCK.FURNACE, count: 1, req: [[MC.BLOCK.COBBLESTONE, 8]], table: true },
    { out: MC.BLOCK.LADDER, count: 3, req: [[MC.ITEM.STICK, 7]], table: true },

    { out: MC.ITEM.WOOD_PICKAXE, count: 1, req: [[MC.BLOCK.OAK_PLANKS, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.WOOD_AXE, count: 1, req: [[MC.BLOCK.OAK_PLANKS, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.WOOD_SHOVEL, count: 1, req: [[MC.BLOCK.OAK_PLANKS, 1], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.WOOD_SWORD, count: 1, req: [[MC.BLOCK.OAK_PLANKS, 2], [MC.ITEM.STICK, 1]], table: true },

    { out: MC.ITEM.STONE_PICKAXE, count: 1, req: [[MC.BLOCK.COBBLESTONE, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.STONE_AXE, count: 1, req: [[MC.BLOCK.COBBLESTONE, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.STONE_SHOVEL, count: 1, req: [[MC.BLOCK.COBBLESTONE, 1], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.STONE_SWORD, count: 1, req: [[MC.BLOCK.COBBLESTONE, 2], [MC.ITEM.STICK, 1]], table: true },

    { out: MC.ITEM.IRON_PICKAXE, count: 1, req: [[MC.ITEM.IRON_INGOT, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.IRON_AXE, count: 1, req: [[MC.ITEM.IRON_INGOT, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.IRON_SHOVEL, count: 1, req: [[MC.ITEM.IRON_INGOT, 1], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.IRON_SWORD, count: 1, req: [[MC.ITEM.IRON_INGOT, 2], [MC.ITEM.STICK, 1]], table: true },

    { out: MC.ITEM.DIAMOND_PICKAXE, count: 1, req: [[MC.ITEM.DIAMOND, 3], [MC.ITEM.STICK, 2]], table: true },
    { out: MC.ITEM.DIAMOND_SWORD, count: 1, req: [[MC.ITEM.DIAMOND, 2], [MC.ITEM.STICK, 1]], table: true },

    { out: MC.ITEM.BOW, count: 1, req: [[MC.ITEM.STICK, 3], [MC.ITEM.STRING, 3]], table: true },
    { out: MC.ITEM.ARROW, count: 4, req: [[MC.ITEM.STICK, 1], [MC.ITEM.FEATHER, 1]], table: true },
    { out: MC.ITEM.FLINT_AND_STEEL, count: 1, req: [[MC.ITEM.IRON_INGOT, 1], [MC.BLOCK.GRAVEL, 1]], table: true },
    { out: MC.ITEM.BUCKET, count: 1, req: [[MC.ITEM.IRON_INGOT, 3]], table: true },
    { out: MC.BLOCK.TNT, count: 1, req: [[MC.ITEM.GUNPOWDER, 5], [MC.BLOCK.SAND, 4]], table: true },
    { out: MC.ITEM.BREAD, count: 1, req: [[MC.ITEM.WHEAT_ITEM, 3]], table: true },
    { out: MC.ITEM.GOLDEN_APPLE, count: 1, req: [[MC.ITEM.APPLE, 1], [MC.ITEM.GOLD_INGOT, 8]], table: true },
    { out: MC.ITEM.GOLEM_SPAWN, count: 1, req: [[MC.ITEM.IRON_INGOT, 12], [MC.BLOCK.FLOWER_RED, 1]], table: true }
  ];

  const SAVE_KEY = "cubic_mc_save_v2";
  let scene, camera, renderer, world, player, mobManager, atlas;
  let running = false;
  let paused = false;
  let activeModal = null;
  let usingCraftingTable = false;
  let activeChestPos = null;
  let activeFurnacePos = null;
  let droppedItems = [];
  let statusBannerTimer = 0;

  function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);
    scene.fog = new THREE.Fog(0x78a7ff, 48, 122);

    camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 180);
    scene.add(camera);

    renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.body.appendChild(renderer.domElement);

    atlas = MC.buildTextureAtlas();
    bindUI();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let lastTime = performance.now();
    function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!running || paused || activeModal) return;

      player.update(dt);
      const headWater = world.getBlock(Math.floor(player.x), Math.floor(player.y + 1.62), Math.floor(player.z)) === MC.BLOCK.WATER;
      world.update(player.x, player.z, dt, headWater);
      mobManager.update(player, dt);
      updateDrops(dt);
      updateHUD(dt);

      if (player.hp <= 0 && !activeModal) {
        openModal("death-modal");
        document.exitPointerLock?.();
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  }

  function startGame(mode, saved = null) {
    if (world) {
      for (const c of world.chunks.values()) c.meshes.forEach(m => scene.remove(m));
    }
    droppedItems.forEach(d => scene.remove(d.mesh));
    droppedItems = [];
    if (mobManager) mobManager.mobs.slice().forEach(m => mobManager.removeMob(m));

    const seedInput = document.getElementById("seed-input").value.trim();
    const seed = saved?.seed || (seedInput ? hashStr(seedInput) : Math.floor(Math.random() * 999999));

    world = new MC.World(scene, seed, atlas.texture, saved?.world || null);
    player = new MC.Player(camera, world, scene);
    player.mode = saved?.mode || mode;
    mobManager = new MC.MobManager(scene, world);

    // Прогружаем стартовую область и ставим игрока на поверхность
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) world.ensureChunk(dx, dz);
    if (saved?.player) {
      Object.assign(player, saved.player);
    } else {
      const sy = mobManager.findSurfaceY(0, 0);
      player.y = sy > 2 ? sy + 0.5 : 32;
      player.spawnPoint = { x: player.x, y: player.y, z: player.z };
      player.highestY = player.y;
      player.initStarterKit();

      // Стартовые мобы вокруг
      ["SHEEP", "COW", "PIG", "VILLAGER", "IRON_GOLEM"].forEach((t, idx) => {
        const mx = 6 + idx * 3, mz = 5 - idx * 2;
        const my = mobManager.findSurfaceY(mx, mz);
        if (my > 2) mobManager.spawnMob(t, mx + 0.5, my, mz + 0.5);
      });
    }

    world.onExplosion = (ex, ey, ez, rad) => {
      const distP = Math.hypot(player.x - ex, player.y - ey, player.z - ez);
      if (distP < rad) player.takeDamage(Math.ceil((1 - distP / rad) * 14));
      mobManager.mobs.slice().forEach(m => {
        const d = Math.hypot(m.x - ex, m.y - ey, m.z - ez);
        if (d < rad) mobManager.damageMob(m, Math.ceil((1 - d / rad) * 18), (m.x - ex) * 3, (m.z - ez) * 3);
      });
    };

    mobManager.onDrop = (x, y, z, id, count) => spawnDrop(x, y, z, id, count);
    player.onDropItem = (x, y, z, id, count, vx, vy, vz) => spawnDrop(x, y, z, id, count, vx, vy, vz);
    player.onShootArrow = (x, y, z, vx, vy, vz) => mobManager.spawnArrow(x, y, z, vx, vy, vz, "player", 7);
    player.onSpawnGolem = (x, y, z) => mobManager.spawnMob("IRON_GOLEM", x, y, z);
    player.onInventoryChange = renderHotbar;
    player.onOpenCrafting = () => openInventory(true);
    player.onOpenChest = (x, y, z) => openChest(x, y, z);
    player.onOpenFurnace = (x, y, z) => openFurnace(x, y, z);
    player.onStatusMessage = (msg) => {
      document.getElementById("held-label").textContent = msg;
      statusBannerTimer = 2.6;
    };

    document.getElementById("main-menu").classList.add("hidden");
    running = true;
    paused = false;
    activeModal = null;
    renderHotbar();
    lockPointer();
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }

  function spawnDrop(x, y, z, id, count, vx = (Math.random() - 0.5) * 2.5, vy = 3.2, vz = (Math.random() - 0.5) * 2.5) {
    const tex = new THREE.TextureLoader().load(atlas.iconUrls[id]);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshLambertMaterial({ map: tex }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
    droppedItems.push({ x, y, z, vx, vy, vz, id, count, age: 0, mesh });
  }

  function updateDrops(dt) {
    for (let i = droppedItems.length - 1; i >= 0; i--) {
      const d = droppedItems[i];
      d.age += dt;
      d.vy -= 18 * dt;
      d.x += d.vx * dt;
      d.z += d.vz * dt;
      d.vx *= 0.88;
      d.vz *= 0.88;

      const ny = d.y + d.vy * dt;
      const below = world.getBlock(Math.floor(d.x), Math.floor(ny - 0.14), Math.floor(d.z));
      if (MC.BLOCK_DEF[below]?.solid && d.vy < 0) {
        d.y = Math.floor(ny - 0.14) + 1.14;
        d.vy = 0;
      } else {
        d.y = ny;
      }

      d.mesh.rotation.y += dt * 2.4;
      d.mesh.position.set(d.x, d.y + Math.sin(d.age * 4) * 0.05, d.z);

      // Подбор игроком
      const dist = Math.hypot(d.x - player.x, (d.y - 0.8) - player.y, d.z - player.z);
      if (d.age > 0.45 && dist < 1.65 && player.hp > 0) {
        if (player.addItem(d.id, d.count)) {
          scene.remove(d.mesh);
          d.mesh.geometry.dispose();
          droppedItems.splice(i, 1);
          continue;
        }
      }
      if (d.age > 180) {
        scene.remove(d.mesh);
        droppedItems.splice(i, 1);
      }
    }
  }

  function renderSlotEl(el, item, onClick, onRightClick) {
    el.innerHTML = "";
    if (item) {
      const img = document.createElement("img");
      img.src = atlas.iconUrls[item.id] || "";
      el.appendChild(img);
      if (item.count > 1) {
        const c = document.createElement("span");
        c.className = "count";
        c.textContent = item.count;
        el.appendChild(c);
      }
      const info = MC.getItemInfo(item.id);
      if (info && info.maxDurability && item.durability !== undefined && item.durability < info.maxDurability) {
        const bar = document.createElement("div");
        bar.className = "dur-bar";
        const fill = document.createElement("div");
        fill.className = "dur-fill";
        fill.style.width = `${Math.max(5, (item.durability / info.maxDurability) * 100)}%`;
        bar.appendChild(fill);
        el.appendChild(bar);
      }
    }
    el.onclick = onClick || null;
    el.oncontextmenu = (e) => { e.preventDefault(); if (onRightClick) onRightClick(); };
  }

  function renderHotbar() {
    const hb = document.getElementById("hotbar");
    hb.innerHTML = "";
    for (let i = 0; i < 9; i++) {
      const slot = document.createElement("div");
      slot.className = "slot" + (player.selectedSlot === i ? " active" : "");
      renderSlotEl(slot, player.slots[i], () => {
        player.selectedSlot = i;
        renderHotbar();
      });
      hb.appendChild(slot);
    }
    if (statusBannerTimer <= 0) {
      const held = player.getHeldItem();
      document.getElementById("held-label").textContent = held ? MC.getItemInfo(held.id)?.name || "" : "";
    }
  }

  function updateHUD(dt) {
    if (statusBannerTimer > 0) statusBannerTimer -= dt;
    document.getElementById("hud-coords").textContent = `XYZ: ${Math.floor(player.x)} / ${Math.floor(player.y)} / ${Math.floor(player.z)}`;
    const isNight = world.timeOfDay > 0.52 && world.timeOfDay < 0.96;
    const biome = world.noise.getBiome(Math.floor(player.x), Math.floor(player.z));
    document.getElementById("hud-biome").textContent = `Биом: ${biome} · ${isNight ? "Ночь" : "День"}`;

    const hearts = document.getElementById("hearts-row");
    const hunger = document.getElementById("hunger-row");
    const oxygen = document.getElementById("oxygen-row");

    if (player.mode === "creative") {
      hearts.innerHTML = "";
      hunger.innerHTML = "";
      oxygen.style.display = "none";
      return;
    }

    hearts.innerHTML = "";
    for (let i = 0; i < 10; i++) {
      const p = document.createElement("span");
      p.className = "pip-heart";
      p.style.background = player.hp >= (i + 1) * 2 ? "#e62222" : (player.hp === i * 2 + 1 ? "#ff7777" : "#3a1a1a");
      p.style.border = "1px solid #000";
      hearts.appendChild(p);
    }
    hunger.innerHTML = "";
    for (let i = 0; i < 10; i++) {
      const p = document.createElement("span");
      p.className = "pip-food";
      p.style.background = player.hunger >= (i + 1) * 2 ? "#c97a28" : "#382410";
      p.style.border = "1px solid #000";
      hunger.appendChild(p);
    }
    if (player.oxygen < 10) {
      oxygen.style.display = "flex";
      oxygen.innerHTML = "";
      for (let i = 0; i < Math.ceil(player.oxygen); i++) {
        const b = document.createElement("span");
        b.className = "pip-air";
        b.style.background = "#38b6ff";
        b.style.border = "1px solid #000";
        oxygen.appendChild(b);
      }
    } else {
      oxygen.style.display = "none";
    }
  }

  function openModal(id) {
    activeModal = id;
    document.getElementById(id).classList.remove("hidden");
    document.exitPointerLock?.();
  }

  function closeAllModals() {
    ["inv-modal", "chest-modal", "furnace-modal", "pause-menu", "death-modal"].forEach(id => document.getElementById(id).classList.add("hidden"));
    activeModal = null;
    paused = false;
    renderHotbar();
    lockPointer();
  }

  function openInventory(withTable = false) {
    usingCraftingTable = withTable;
    document.getElementById("inv-title").textContent = withTable ? "Верстак (3×3)" : "Инвентарь";
    document.getElementById("craft-header").textContent = withTable ? "Все рецепты верстака" : "Базовый крафт (открой верстак для всех рецептов)";
    openModal("inv-modal");
    refreshInventoryUI();
  }

  function refreshInventoryUI() {
    const rList = document.getElementById("recipe-list");
    rList.innerHTML = "";
    RECIPES.filter(r => usingCraftingTable || !r.table).forEach(rec => {
      const canCraft = player.mode === "creative" || rec.req.every(([id, cnt]) => player.countItem(id) >= cnt);
      const div = document.createElement("div");
      div.className = "recipe-item" + (canCraft ? "" : " disabled");
      const info = MC.getItemInfo(rec.out);
      const reqText = rec.req.map(([id, cnt]) => `${MC.getItemInfo(id)?.name}×${cnt}`).join(", ");
      div.innerHTML = `<img src="${atlas.iconUrls[rec.out] || ""}"/><div><b>${info?.name} ×${rec.count}</b><div style="font-size:10px;color:#ddd;">${reqText}</div></div>`;
      div.onclick = () => {
        if (!canCraft) return;
        if (player.mode === "survival") rec.req.forEach(([id, cnt]) => player.consumeItem(id, cnt));
        player.addItem(rec.out, rec.count);
        refreshInventoryUI();
      };
      rList.appendChild(div);
    });

    const bp = document.getElementById("backpack-grid");
    const mh = document.getElementById("modal-hotbar-grid");
    bp.innerHTML = ""; mh.innerHTML = "";
    for (let i = 9; i < 36; i++) {
      const s = document.createElement("div");
      s.className = "slot";
      renderSlotEl(s, player.slots[i], () => swapWithHotbar(i));
      bp.appendChild(s);
    }
    for (let i = 0; i < 9; i++) {
      const s = document.createElement("div");
      s.className = "slot" + (player.selectedSlot === i ? " active" : "");
      renderSlotEl(s, player.slots[i], () => { player.selectedSlot = i; refreshInventoryUI(); });
      mh.appendChild(s);
    }
  }

  function swapWithHotbar(idx) {
    const tmp = player.slots[player.selectedSlot];
    player.slots[player.selectedSlot] = player.slots[idx];
    player.slots[idx] = tmp;
    refreshInventoryUI();
  }

  function openChest(x, y, z) {
    activeChestPos = { x, y, z };
    openModal("chest-modal");
    refreshChestUI();
  }

  function refreshChestUI() {
    const ent = world.getBlockEntity(activeChestPos.x, activeChestPos.y, activeChestPos.z);
    if (!ent) return;
    const cg = document.getElementById("chest-grid");
    const pg = document.getElementById("chest-player-grid");
    cg.innerHTML = ""; pg.innerHTML = "";
    ent.slots.forEach((item, idx) => {
      const s = document.createElement("div");
      s.className = "slot";
      renderSlotEl(s, item, () => {
        if (!item) return;
        if (player.addItem(item.id, item.count)) { ent.slots[idx] = null; refreshChestUI(); }
      });
      cg.appendChild(s);
    });
    player.slots.forEach((item, idx) => {
      const s = document.createElement("div");
      s.className = "slot";
      renderSlotEl(s, item, () => {
        if (!item) return;
        const empty = ent.slots.findIndex(x => !x);
        if (empty !== -1) { ent.slots[empty] = item; player.slots[idx] = null; refreshChestUI(); }
      });
      pg.appendChild(s);
    });
  }

  function openFurnace(x, y, z) {
    activeFurnacePos = { x, y, z };
    openModal("furnace-modal");
    refreshFurnaceUI();
  }

  function refreshFurnaceUI() {
    const ent = world.getBlockEntity(activeFurnacePos.x, activeFurnacePos.y, activeFurnacePos.z);
    if (!ent) return;
    renderSlotEl(document.getElementById("furnace-in"), ent.input, () => { if (ent.input && player.addItem(ent.input.id, ent.input.count)) { ent.input = null; refreshFurnaceUI(); } });
    renderSlotEl(document.getElementById("furnace-fuel"), ent.fuel, () => { if (ent.fuel && player.addItem(ent.fuel.id, ent.fuel.count)) { ent.fuel = null; refreshFurnaceUI(); } });
    renderSlotEl(document.getElementById("furnace-out"), ent.output, () => { if (ent.output && player.addItem(ent.output.id, ent.output.count)) { ent.output = null; refreshFurnaceUI(); } });

    const pg = document.getElementById("furnace-player-grid");
    pg.innerHTML = "";
    player.slots.forEach((item, idx) => {
      const s = document.createElement("div");
      s.className = "slot";
      renderSlotEl(s, item, () => {
        if (!item) return;
        if ([MC.ITEM.COAL, MC.BLOCK.OAK_LOG, MC.BLOCK.OAK_PLANKS, MC.ITEM.STICK].includes(item.id) && !ent.fuel) {
          ent.fuel = item; player.slots[idx] = null;
        } else if (!ent.input) {
          ent.input = item; player.slots[idx] = null;
        }
        refreshFurnaceUI();
      });
      pg.appendChild(s);
    });
  }

  function lockPointer() {
    renderer.domElement.requestPointerLock?.();
  }

  function bindUI() {
    document.getElementById("start-survival").onclick = () => startGame("survival");
    document.getElementById("start-creative").onclick = () => startGame("creative");
    document.getElementById("load-save-btn").onclick = () => {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) startGame("survival", JSON.parse(raw));
      else startGame("survival");
    };

    document.getElementById("btn-inv").onclick = () => openInventory(false);
    document.getElementById("btn-pause").onclick = () => { paused = true; openModal("pause-menu"); };
    document.getElementById("resume-btn").onclick = closeAllModals;
    document.getElementById("close-inv-btn").onclick = closeAllModals;
    document.getElementById("close-chest-btn").onclick = closeAllModals;
    document.getElementById("close-furnace-btn").onclick = closeAllModals;
    document.getElementById("respawn-btn").onclick = () => { player.respawn(); closeAllModals(); };

    document.getElementById("save-btn").onclick = () => {
      const data = {
        seed: world.seed,
        mode: player.mode,
        player: { x: player.x, y: player.y, z: player.z, hp: player.hp, hunger: player.hunger, slots: player.slots, spawnPoint: player.spawnPoint },
        world: world.exportChanges()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      alert("Мир сохранён!");
    };
    document.getElementById("exit-menu-btn").onclick = () => {
      document.getElementById("save-btn").click();
      closeAllModals();
      running = false;
      document.getElementById("main-menu").classList.remove("hidden");
    };

    window.addEventListener("keydown", (e) => {
      if (!running) return;
      if (e.code === "KeyE") {
        if (activeModal) closeAllModals();
        else openInventory(false);
        return;
      }
      if (e.code === "Escape") {
        if (activeModal) closeAllModals();
        else { paused = true; openModal("pause-menu"); }
        return;
      }
      if (activeModal) return;

      player.keys[e.code] = true;
      if (e.code.startsWith("Digit")) {
        const n = Number(e.code.replace("Digit", "")) - 1;
        if (n >= 0 && n < 9) { player.selectedSlot = n; renderHotbar(); }
      }
      if (e.code === "KeyQ") player.dropSelected(e.ctrlKey);
    });

    window.addEventListener("keyup", (e) => { if (player) player.keys[e.code] = false; });

    renderer.domElement.addEventListener("mousedown", (e) => {
      if (!running || activeModal) return;
      if (document.pointerLockElement !== renderer.domElement) {
        lockPointer();
        return;
      }
      if (e.button === 0) { player.mining = true; player.leftClick(mobManager); }
      if (e.button === 2) { player.rightClick(mobManager); }
    });

    window.addEventListener("mouseup", (e) => { if (player && e.button === 0) player.mining = false; });
    window.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("mousemove", (e) => {
      if (!running || activeModal || document.pointerLockElement !== renderer.domElement) return;
      player.yaw -= e.movementX * 0.0022;
      player.pitch = Math.max(-Math.PI / 2 + 0.02, Math.min(Math.PI / 2 - 0.02, player.pitch - e.movementY * 0.0022));
    });

    window.addEventListener("wheel", (e) => {
      if (!running || activeModal) return;
      player.selectedSlot = (player.selectedSlot + (e.deltaY > 0 ? 1 : 8)) % 9;
      renderHotbar();
    });
  }

  window.addEventListener("DOMContentLoaded", init);
})(window.MC);
