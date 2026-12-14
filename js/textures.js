window.MC = window.MC || {};

(function (MC) {
  const BLOCK = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    COBBLESTONE: 4,
    OAK_LOG: 5,
    OAK_PLANKS: 6,
    OAK_LEAVES: 7,
    SAND: 8,
    GRAVEL: 9,
    COAL_ORE: 10,
    IRON_ORE: 11,
    GOLD_ORE: 12,
    DIAMOND_ORE: 13,
    GLASS: 14,
    WOOL_WHITE: 15,
    TALL_GRASS: 16,
    FLOWER_RED: 17,
    FLOWER_YELLOW: 18,
    WATER: 19,
    FARMLAND: 20,
    WHEAT: 21,
    CHEST: 22,
    CRAFTING_TABLE: 23,
    FURNACE: 24,
    TORCH: 25,
    BEDROCK: 26,
    DOOR_CLOSED: 27,
    DOOR_OPEN: 28,
    BED: 29,
    TNT: 30,
    LADDER: 31
  };

  const ITEM = {
    STICK: 101,
    COAL: 102,
    IRON_INGOT: 103,
    GOLD_INGOT: 104,
    DIAMOND: 105,
    APPLE: 106,
    BREAD: 107,
    WHEAT_ITEM: 108,
    RAW_MUTTON: 109,
    COOKED_MUTTON: 110,
    RAW_BEEF: 111,
    COOKED_BEEF: 112,
    ROTTEN_FLESH: 113,
    BONE: 114,
    GUNPOWDER: 115,
    STRING: 116,
    FEATHER: 117,
    GOLDEN_APPLE: 118,

    BOW: 160,
    ARROW: 161,
    FLINT_AND_STEEL: 162,
    BUCKET: 163,
    WATER_BUCKET: 164,
    GOLEM_SPAWN: 165,

    WOOD_PICKAXE: 120,
    WOOD_AXE: 121,
    WOOD_SHOVEL: 122,
    WOOD_SWORD: 123,

    STONE_PICKAXE: 130,
    STONE_AXE: 131,
    STONE_SHOVEL: 132,
    STONE_SWORD: 133,

    IRON_PICKAXE: 140,
    IRON_AXE: 141,
    IRON_SHOVEL: 142,
    IRON_SWORD: 143,

    DIAMOND_PICKAXE: 150,
    DIAMOND_AXE: 151,
    DIAMOND_SHOVEL: 152,
    DIAMOND_SWORD: 153
  };

  const T = {
    GRASS_TOP: 0,
    GRASS_SIDE: 1,
    DIRT: 2,
    STONE: 3,
    COBBLESTONE: 4,
    OAK_LOG_SIDE: 5,
    OAK_LOG_TOP: 6,
    OAK_PLANKS: 7,
    OAK_LEAVES: 8,
    SAND: 9,
    GRAVEL: 10,
    COAL_ORE: 11,
    IRON_ORE: 12,
    GOLD_ORE: 13,
    DIAMOND_ORE: 14,
    GLASS: 15,
    WOOL_WHITE: 16,
    TALL_GRASS: 17,
    FLOWER_RED: 18,
    FLOWER_YELLOW: 19,
    WATER: 20,
    FARMLAND: 21,
    WHEAT: 22,
    CHEST_SIDE: 23,
    CHEST_TOP: 24,
    CRAFT_TOP: 25,
    CRAFT_SIDE: 26,
    FURNACE_SIDE: 27,
    FURNACE_TOP: 28,
    TORCH: 29,
    BEDROCK: 30,
    DOOR: 31,
    BED_TOP: 32,
    BED_SIDE: 33,
    TNT_SIDE: 34,
    TNT_TOP: 35,
    LADDER: 36
  };

  const BLOCK_DEF = {
    [BLOCK.AIR]:            { name: "Воздух", solid: false, hardness: 0 },
    [BLOCK.GRASS]:          { name: "Дёрн", solid: true, hardness: 0.6, tool: "shovel", top: T.GRASS_TOP, side: T.GRASS_SIDE, bottom: T.DIRT, drop: BLOCK.DIRT },
    [BLOCK.DIRT]:           { name: "Земля", solid: true, hardness: 0.5, tool: "shovel", all: T.DIRT },
    [BLOCK.STONE]:          { name: "Камень", solid: true, hardness: 1.5, tool: "pickaxe", reqTier: 1, all: T.STONE, drop: BLOCK.COBBLESTONE },
    [BLOCK.COBBLESTONE]:    { name: "Булыжник", solid: true, hardness: 2.0, tool: "pickaxe", reqTier: 1, all: T.COBBLESTONE },
    [BLOCK.OAK_LOG]:        { name: "Дубовое бревно", solid: true, hardness: 2.0, tool: "axe", top: T.OAK_LOG_TOP, side: T.OAK_LOG_SIDE, bottom: T.OAK_LOG_TOP },
    [BLOCK.OAK_PLANKS]:     { name: "Дубовые доски", solid: true, hardness: 2.0, tool: "axe", all: T.OAK_PLANKS },
    [BLOCK.OAK_LEAVES]:     { name: "Листва дуба", solid: true, hardness: 0.2, tool: "axe", all: T.OAK_LEAVES, transparent: true },
    [BLOCK.SAND]:           { name: "Песок", solid: true, hardness: 0.5, tool: "shovel", all: T.SAND, gravity: true },
    [BLOCK.GRAVEL]:         { name: "Гравий", solid: true, hardness: 0.6, tool: "shovel", all: T.GRAVEL, gravity: true },
    [BLOCK.COAL_ORE]:       { name: "Угольная руда", solid: true, hardness: 3.0, tool: "pickaxe", reqTier: 1, all: T.COAL_ORE, drop: ITEM.COAL },
    [BLOCK.IRON_ORE]:       { name: "Железная руда", solid: true, hardness: 3.0, tool: "pickaxe", reqTier: 2, all: T.IRON_ORE },
    [BLOCK.GOLD_ORE]:       { name: "Золотая руда", solid: true, hardness: 3.0, tool: "pickaxe", reqTier: 3, all: T.GOLD_ORE },
    [BLOCK.DIAMOND_ORE]:    { name: "Алмазная руда", solid: true, hardness: 3.0, tool: "pickaxe", reqTier: 3, all: T.DIAMOND_ORE, drop: ITEM.DIAMOND },
    [BLOCK.GLASS]:          { name: "Стекло", solid: true, hardness: 0.3, all: T.GLASS, transparent: true },
    [BLOCK.WOOL_WHITE]:     { name: "Белая шерсть", solid: true, hardness: 0.8, all: T.WOOL_WHITE },
    [BLOCK.TALL_GRASS]:     { name: "Трава", solid: false, hardness: 0, all: T.TALL_GRASS, cross: true, transparent: true },
    [BLOCK.FLOWER_RED]:     { name: "Мак", solid: false, hardness: 0, all: T.FLOWER_RED, cross: true, transparent: true },
    [BLOCK.FLOWER_YELLOW]:  { name: "Одуванчик", solid: false, hardness: 0, all: T.FLOWER_YELLOW, cross: true, transparent: true },
    [BLOCK.WATER]:          { name: "Вода", solid: false, hardness: -1, all: T.WATER, transparent: true },
    [BLOCK.FARMLAND]:       { name: "Пашня", solid: true, hardness: 0.6, tool: "shovel", top: T.FARMLAND, side: T.DIRT, bottom: T.DIRT, drop: BLOCK.DIRT },
    [BLOCK.WHEAT]:          { name: "Пшеница", solid: false, hardness: 0, all: T.WHEAT, cross: true, transparent: true, drop: ITEM.WHEAT_ITEM },
    [BLOCK.CHEST]:          { name: "Сундук", solid: true, hardness: 2.5, tool: "axe", top: T.CHEST_TOP, side: T.CHEST_SIDE, bottom: T.CHEST_TOP },
    [BLOCK.CRAFTING_TABLE]: { name: "Верстак", solid: true, hardness: 2.5, tool: "axe", top: T.CRAFT_TOP, side: T.CRAFT_SIDE, bottom: T.OAK_PLANKS },
    [BLOCK.FURNACE]:        { name: "Печь", solid: true, hardness: 3.5, tool: "pickaxe", reqTier: 1, top: T.FURNACE_TOP, side: T.FURNACE_SIDE, bottom: T.FURNACE_TOP },
    [BLOCK.TORCH]:          { name: "Факел", solid: false, hardness: 0, all: T.TORCH, cross: true, transparent: true },
    [BLOCK.BEDROCK]:        { name: "Бедрок", solid: true, hardness: -1, all: T.BEDROCK },
    [BLOCK.DOOR_CLOSED]:    { name: "Дубовая дверь", solid: true, hardness: 1.8, tool: "axe", all: T.DOOR, transparent: true, isDoor: true },
    [BLOCK.DOOR_OPEN]:      { name: "Дубовая дверь (откр.)", solid: false, hardness: 1.8, tool: "axe", all: T.DOOR, transparent: true, isDoor: true, drop: BLOCK.DOOR_CLOSED },
    [BLOCK.BED]:            { name: "Кровать", solid: true, hardness: 0.5, top: T.BED_TOP, side: T.BED_SIDE, bottom: T.OAK_PLANKS },
    [BLOCK.TNT]:            { name: "Динамит (TNT)", solid: true, hardness: 0.1, top: T.TNT_TOP, side: T.TNT_SIDE, bottom: T.TNT_TOP },
    [BLOCK.LADDER]:         { name: "Лестница", solid: false, climbable: true, hardness: 0.4, tool: "axe", all: T.LADDER, cross: true, transparent: true }
  };

  const ITEM_DEF = {
    [ITEM.STICK]:           { name: "Палка", stack: 64 },
    [ITEM.COAL]:            { name: "Уголь", stack: 64 },
    [ITEM.IRON_INGOT]:      { name: "Железный слиток", stack: 64 },
    [ITEM.GOLD_INGOT]:      { name: "Золотой слиток", stack: 64 },
    [ITEM.DIAMOND]:         { name: "Алмаз", stack: 64 },
    [ITEM.APPLE]:           { name: "Яблоко", stack: 64, food: 4, saturation: 2.4 },
    [ITEM.GOLDEN_APPLE]:    { name: "Золотое яблоко", stack: 64, food: 6, saturation: 9.6, heal: 8 },
    [ITEM.BREAD]:           { name: "Хлеб", stack: 64, food: 5, saturation: 6 },
    [ITEM.WHEAT_ITEM]:      { name: "Пшеница", stack: 64 },
    [ITEM.RAW_MUTTON]:      { name: "Сырая баранина", stack: 64, food: 2, saturation: 1.2 },
    [ITEM.COOKED_MUTTON]:   { name: "Жареная баранина", stack: 64, food: 6, saturation: 9.6 },
    [ITEM.RAW_BEEF]:        { name: "Сырая говядина", stack: 64, food: 3, saturation: 1.8 },
    [ITEM.COOKED_BEEF]:     { name: "Стейк", stack: 64, food: 8, saturation: 12.8 },
    [ITEM.ROTTEN_FLESH]:    { name: "Гнилая плоть", stack: 64, food: 4, saturation: 0.8 },
    [ITEM.BONE]:            { name: "Кость", stack: 64 },
    [ITEM.GUNPOWDER]:       { name: "Порох", stack: 64 },
    [ITEM.STRING]:          { name: "Нить", stack: 64 },
    [ITEM.FEATHER]:         { name: "Перо", stack: 64 },

    [ITEM.BOW]:             { name: "Лук", stack: 1, maxDurability: 384, toolType: "bow", damage: 6 },
    [ITEM.ARROW]:           { name: "Стрела", stack: 64 },
    [ITEM.FLINT_AND_STEEL]: { name: "Огниво", stack: 1, maxDurability: 64, toolType: "lighter" },
    [ITEM.BUCKET]:          { name: "Пустое ведро", stack: 16 },
    [ITEM.WATER_BUCKET]:    { name: "Ведро воды", stack: 1 },
    [ITEM.GOLEM_SPAWN]:     { name: "Призыв Железного голема", stack: 16 },

    [ITEM.WOOD_PICKAXE]:    { name: "Деревянная кирка", stack: 1, maxDurability: 60, toolType: "pickaxe", tier: 1, speed: 2.2, damage: 2 },
    [ITEM.WOOD_AXE]:        { name: "Деревянный топор", stack: 1, maxDurability: 60, toolType: "axe", tier: 1, speed: 2.2, damage: 3 },
    [ITEM.WOOD_SHOVEL]:     { name: "Деревянная лопата", stack: 1, maxDurability: 60, toolType: "shovel", tier: 1, speed: 2.2, damage: 1 },
    [ITEM.WOOD_SWORD]:      { name: "Деревянный меч", stack: 1, maxDurability: 60, toolType: "sword", tier: 1, speed: 1.5, damage: 4 },

    [ITEM.STONE_PICKAXE]:   { name: "Каменная кирка", stack: 1, maxDurability: 132, toolType: "pickaxe", tier: 2, speed: 4.0, damage: 3 },
    [ITEM.STONE_AXE]:       { name: "Каменный топор", stack: 1, maxDurability: 132, toolType: "axe", tier: 2, speed: 4.0, damage: 4 },
    [ITEM.STONE_SHOVEL]:    { name: "Каменная лопата", stack: 1, maxDurability: 132, toolType: "shovel", tier: 2, speed: 4.0, damage: 2 },
    [ITEM.STONE_SWORD]:     { name: "Каменный меч", stack: 1, maxDurability: 132, toolType: "sword", tier: 2, speed: 1.5, damage: 5 },

    [ITEM.IRON_PICKAXE]:    { name: "Железная кирка", stack: 1, maxDurability: 251, toolType: "pickaxe", tier: 3, speed: 6.0, damage: 4 },
    [ITEM.IRON_AXE]:        { name: "Железный топор", stack: 1, maxDurability: 251, toolType: "axe", tier: 3, speed: 6.0, damage: 5 },
    [ITEM.IRON_SHOVEL]:     { name: "Железная лопата", stack: 1, maxDurability: 251, toolType: "shovel", tier: 3, speed: 6.0, damage: 3 },
    [ITEM.IRON_SWORD]:      { name: "Железный меч", stack: 1, maxDurability: 251, toolType: "sword", tier: 3, speed: 1.5, damage: 6 },

    [ITEM.DIAMOND_PICKAXE]: { name: "Алмазная кирка", stack: 1, maxDurability: 1562, toolType: "pickaxe", tier: 4, speed: 8.5, damage: 5 },
    [ITEM.DIAMOND_AXE]:     { name: "Алмазный топор", stack: 1, maxDurability: 1562, toolType: "axe", tier: 4, speed: 8.5, damage: 6 },
    [ITEM.DIAMOND_SHOVEL]:  { name: "Алмазная лопата", stack: 1, maxDurability: 1562, toolType: "shovel", tier: 4, speed: 8.5, damage: 4 },
    [ITEM.DIAMOND_SWORD]:   { name: "Алмазный меч", stack: 1, maxDurability: 1562, toolType: "sword", tier: 4, speed: 1.5, damage: 7 }
  };

  function getItemInfo(id) {
    if (BLOCK_DEF[id]) return { id, isBlock: true, stack: 64, ...BLOCK_DEF[id] };
    if (ITEM_DEF[id]) return { id, isBlock: false, ...ITEM_DEF[id] };
    return null;
  }

  function getTileUV(tileIndex) {
    const col = tileIndex % 16;
    const row = Math.floor(tileIndex / 16);
    const pad = 0.0012;
    return [col / 16 + pad, 1 - (row + 1) / 16 + pad, (col + 1) / 16 - pad, 1 - row / 16 - pad];
  }

  function hashP(x, y, s) {
    const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function fillNoise(ctx, ox, oy, palette, seed) {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = palette[Math.floor(hashP(x, y, seed) * palette.length)];
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }

  function buildTextureAtlas() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const tilePos = (idx) => [(idx % 16) * 16, Math.floor(idx / 16) * 16];

    // Трава, земля, камень, булыжник
    {
      const [ox, oy] = tilePos(T.GRASS_TOP);
      fillNoise(ctx, ox, oy, ["#528c30", "#5d9b37", "#487d29", "#65a63e"], 1);

      const [dx, dy] = tilePos(T.DIRT);
      fillNoise(ctx, dx, dy, ["#79553a", "#866043", "#6b4a32", "#91694b"], 2);

      const [sx, sy] = tilePos(T.GRASS_SIDE);
      fillNoise(ctx, sx, sy, ["#79553a", "#866043", "#6b4a32"], 2);
      const greens = ["#528c30", "#5d9b37", "#487d29"];
      for (let x = 0; x < 16; x++) {
        const drop = 2 + Math.floor(hashP(x, 0, 9) * 4);
        for (let y = 0; y < drop; y++) {
          ctx.fillStyle = greens[(x + y) % greens.length];
          ctx.fillRect(sx + x, sy + y, 1, 1);
        }
      }

      const [stx, sty] = tilePos(T.STONE);
      fillNoise(ctx, stx, sty, ["#7a7a7a", "#848484", "#6e6e6e", "#8e8e8e"], 3);

      const [cx, cy] = tilePos(T.COBBLESTONE);
      fillNoise(ctx, cx, cy, ["#686868", "#7a7a7a", "#585858", "#888888"], 4);
      ctx.fillStyle = "#484848";
      ctx.fillRect(cx, cy + 4, 16, 1);
      ctx.fillRect(cx, cy + 10, 16, 1);
      ctx.fillRect(cx + 6, cy, 1, 5);
      ctx.fillRect(cx + 11, cy + 5, 1, 6);
    }

    // Дерево, доски, листва
    {
      const [ox, oy] = tilePos(T.OAK_LOG_SIDE);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = (x % 4 === 0) ? "#4f3a20" : (hashP(x, y, 5) > 0.5 ? "#664c2c" : "#5b4326");
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
      const [tx, ty] = tilePos(T.OAK_LOG_TOP);
      ctx.fillStyle = "#5c4324"; ctx.fillRect(tx, ty, 16, 16);
      ctx.fillStyle = "#b5915b"; ctx.fillRect(tx + 2, ty + 2, 12, 12);
      ctx.fillStyle = "#8f6f42"; ctx.fillRect(tx + 4, ty + 4, 8, 8);

      const [px, py] = tilePos(T.OAK_PLANKS);
      fillNoise(ctx, px, py, ["#a8844c", "#b69258", "#9c7943"], 6);
      ctx.fillStyle = "#7a5c30";
      [3, 7, 11, 15].forEach(r => ctx.fillRect(px, py + r, 16, 1));

      const [lx, ly] = tilePos(T.OAK_LEAVES);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = hashP(x, y, 7);
          if (r < 0.22) continue;
          ctx.fillStyle = r < 0.5 ? "#35661d" : r < 0.8 ? "#417a25" : "#2b5417";
          ctx.fillRect(lx + x, ly + y, 1, 1);
        }
      }
    }

    // Песок и гравий
    {
      const [ox, oy] = tilePos(T.SAND);
      const sandPalette = ["#d2c588", "#c7b879", "#dcd096", "#beae6f", "#d7cb8f"];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const wave = Math.sin(x * 0.6 + y * 0.35) * 0.2;
          const v = Math.max(0, Math.min(0.99, hashP(x, y, 8) + wave));
          ctx.fillStyle = sandPalette[Math.floor(v * sandPalette.length)];
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
      const [gx, gy] = tilePos(T.GRAVEL);
      fillNoise(ctx, gx, gy, ["#7b7676", "#8c8787", "#676262", "#9a9595"], 10);
    }

    // Руды
    const drawOre = (tile, specks) => {
      const [ox, oy] = tilePos(tile);
      fillNoise(ctx, ox, oy, ["#7a7a7a", "#848484", "#6e6e6e"], 3);
      [[3,3],[4,3],[3,4],[10,4],[11,4],[11,5],[5,9],[6,9],[5,10],[11,11],[12,11],[11,12],[7,6]].forEach(([px, py], i) => {
        ctx.fillStyle = specks[i % specks.length];
        ctx.fillRect(ox + px, oy + py, 1, 1);
      });
    };
    drawOre(T.COAL_ORE, ["#222222", "#343434"]);
    drawOre(T.IRON_ORE, ["#d4a684", "#b88968"]);
    drawOre(T.GOLD_ORE, ["#f5d936", "#d9b318"]);
    drawOre(T.DIAMOND_ORE, ["#4ce3ed", "#2cb8c4"]);

    // Стекло и шерсть
    {
      const [ox, oy] = tilePos(T.GLASS);
      ctx.fillStyle = "#cdeef2";
      ctx.fillRect(ox, oy, 16, 1); ctx.fillRect(ox, oy + 15, 16, 1);
      ctx.fillRect(ox, oy, 1, 16); ctx.fillRect(ox + 15, oy, 1, 16);
      ctx.fillRect(ox + 3, oy + 3, 2, 1); ctx.fillRect(ox + 2, oy + 4, 1, 2);

      const [wx, wy] = tilePos(T.WOOL_WHITE);
      fillNoise(ctx, wx, wy, ["#e8e8e8", "#dcdcdc", "#f0f0f0"], 13);
    }

    // Растения и факел
    {
      const [ox, oy] = tilePos(T.TALL_GRASS);
      [2, 4, 6, 8, 10, 13].forEach((bx, i) => {
        ctx.fillStyle = i % 2 === 0 ? "#4f8c2d" : "#61a638";
        const h = 7 + (i % 4) * 2;
        ctx.fillRect(ox + bx, oy + 16 - h, 1, h);
      });

      const [rx, ry] = tilePos(T.FLOWER_RED);
      ctx.fillStyle = "#3e7a22"; ctx.fillRect(rx + 7, ry + 7, 2, 9);
      ctx.fillStyle = "#cc2222"; ctx.fillRect(rx + 5, ry + 3, 6, 5);
      ctx.fillStyle = "#222222"; ctx.fillRect(rx + 7, ry + 5, 2, 2);

      const [yx, yy] = tilePos(T.FLOWER_YELLOW);
      ctx.fillStyle = "#3e7a22"; ctx.fillRect(yx + 7, yy + 8, 2, 8);
      ctx.fillStyle = "#ebbf17"; ctx.fillRect(yx + 5, yy + 4, 6, 5);

      const [wx, wy] = tilePos(T.WHEAT);
      for (let x = 2; x <= 13; x += 3) {
        ctx.fillStyle = "#b59a32"; ctx.fillRect(wx + x, wy + 5, 1, 11);
        ctx.fillStyle = "#e0c248"; ctx.fillRect(wx + x, wy + 3, 2, 4);
      }

      const [tx, ty] = tilePos(T.TORCH);
      ctx.fillStyle = "#7a5832"; ctx.fillRect(tx + 7, ty + 6, 2, 10);
      ctx.fillStyle = "#ff9914"; ctx.fillRect(tx + 6, ty + 3, 4, 3);
      ctx.fillStyle = "#fff275"; ctx.fillRect(tx + 7, ty + 4, 2, 2);
    }

    // Вода, пашня, сундук, верстак, печь, бедрок
    {
      const [ox, oy] = tilePos(T.WATER);
      fillNoise(ctx, ox, oy, ["#2454c4", "#2a5fd6", "#1e49b0"], 15);

      const [fx, fy] = tilePos(T.FARMLAND);
      fillNoise(ctx, fx, fy, ["#543924", "#452e1c", "#63442c"], 16);
      ctx.fillStyle = "#332114"; ctx.fillRect(fx, fy + 4, 16, 2); ctx.fillRect(fx, fy + 11, 16, 2);

      const [cx, cy] = tilePos(T.CHEST_SIDE);
      ctx.fillStyle = "#9c6d33"; ctx.fillRect(cx, cy, 16, 16);
      ctx.fillStyle = "#4d3314"; ctx.strokeRect(cx + 0.5, cy + 0.5, 15, 15); ctx.fillRect(cx, cy + 6, 16, 1);
      ctx.fillStyle = "#d9d9d9"; ctx.fillRect(cx + 7, cy + 5, 2, 3);

      const [ctxX, ctxY] = tilePos(T.CHEST_TOP);
      ctx.fillStyle = "#9c6d33"; ctx.fillRect(ctxX, ctxY, 16, 16);
      ctx.fillStyle = "#4d3314"; ctx.strokeRect(ctxX + 0.5, ctxY + 0.5, 15, 15);

      const [crx, cry] = tilePos(T.CRAFT_TOP);
      ctx.fillStyle = "#9e7540"; ctx.fillRect(crx, cry, 16, 16);
      ctx.fillStyle = "#4a3219"; ctx.fillRect(crx + 2, cry + 2, 12, 12);
      ctx.fillStyle = "#b88c52";
      for (let gx = 0; gx < 3; gx++) for (let gy = 0; gy < 3; gy++) ctx.fillRect(crx + 3 + gx * 4, cry + 3 + gy * 4, 3, 3);

      const [crsx, crsy] = tilePos(T.CRAFT_SIDE);
      ctx.fillStyle = "#a8844c"; ctx.fillRect(crsx, crsy, 16, 16);
      ctx.fillStyle = "#5c4020"; ctx.fillRect(crsx, crsy, 16, 3);
      ctx.fillStyle = "#d0d0d0"; ctx.fillRect(crsx + 4, crsy + 5, 2, 6); ctx.fillRect(crsx + 10, crsy + 5, 2, 6);

      const [fux, fuy] = tilePos(T.FURNACE_SIDE);
      fillNoise(ctx, fux, fuy, ["#6e6e6e", "#7d7d7d", "#5c5c5c"], 17);
      ctx.fillStyle = "#222222"; ctx.fillRect(fux + 4, fuy + 3, 8, 3); ctx.fillRect(fux + 4, fuy + 9, 8, 5);
      ctx.fillStyle = "#ff7714"; ctx.fillRect(fux + 5, fuy + 11, 6, 2);

      const [futx, futy] = tilePos(T.FURNACE_TOP);
      fillNoise(ctx, futx, futy, ["#6e6e6e", "#7d7d7d", "#5c5c5c"], 18);

      const [bx, by] = tilePos(T.BEDROCK);
      fillNoise(ctx, bx, by, ["#242424", "#3d3d3d", "#141414", "#525252"], 19);
    }

    // Дверь, кровать, динамит, лестница
    {
      const [dx, dy] = tilePos(T.DOOR);
      ctx.fillStyle = "#9c743e"; ctx.fillRect(dx, dy, 16, 16);
      ctx.fillStyle = "#694b24";
      ctx.fillRect(dx, dy, 16, 2); ctx.fillRect(dx, dy + 14, 16, 2);
      ctx.fillRect(dx, dy, 2, 16); ctx.fillRect(dx + 14, dy, 2, 16);
      ctx.fillRect(dx, dy + 7, 16, 2);
      ctx.fillStyle = "#4d3517";
      ctx.fillRect(dx + 4, dy + 3, 3, 3); ctx.fillRect(dx + 9, dy + 3, 3, 3);
      ctx.fillStyle = "#f2c618"; ctx.fillRect(dx + 12, dy + 8, 2, 2);

      const [btx, bty] = tilePos(T.BED_TOP);
      ctx.fillStyle = "#b82828"; ctx.fillRect(btx, bty, 16, 16);
      ctx.fillStyle = "#eeeeee"; ctx.fillRect(btx + 1, bty + 1, 14, 5);
      ctx.fillStyle = "#8a1c1c"; ctx.fillRect(btx, bty + 6, 16, 2);

      const [bsx, bsy] = tilePos(T.BED_SIDE);
      ctx.fillStyle = "#b82828"; ctx.fillRect(bsx, bsy + 4, 16, 6);
      ctx.fillStyle = "#7a5328"; ctx.fillRect(bsx, bsy + 10, 16, 3);
      ctx.fillRect(bsx + 1, bsy + 13, 3, 3); ctx.fillRect(bsx + 12, bsy + 13, 3, 3);

      const [tx, ty] = tilePos(T.TNT_SIDE);
      ctx.fillStyle = "#c92a2a"; ctx.fillRect(tx, ty, 16, 16);
      ctx.fillStyle = "#ececec"; ctx.fillRect(tx, ty + 5, 16, 6);
      ctx.fillStyle = "#1a1a1a";
      ctx.fillRect(tx + 2, ty + 6, 3, 1); ctx.fillRect(tx + 3, ty + 7, 1, 3);
      ctx.fillRect(tx + 6, ty + 6, 1, 4); ctx.fillRect(tx + 7, ty + 7, 1, 2); ctx.fillRect(tx + 8, ty + 6, 1, 4);
      ctx.fillRect(tx + 11, ty + 6, 3, 1); ctx.fillRect(tx + 12, ty + 7, 1, 3);

      const [ttx, tty] = tilePos(T.TNT_TOP);
      ctx.fillStyle = "#9c2424"; ctx.fillRect(ttx, tty, 16, 16);
      ctx.fillStyle = "#333333"; ctx.fillRect(ttx + 6, tty + 6, 4, 4);

      const [lx, ly] = tilePos(T.LADDER);
      ctx.fillStyle = "#9c743e";
      ctx.fillRect(lx + 2, ly, 2, 16); ctx.fillRect(lx + 12, ly, 2, 16);
      [2, 6, 10, 14].forEach(ry => ctx.fillRect(lx + 2, ly + ry, 12, 2));
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;

    const iconUrls = {};
    Object.keys(BLOCK_DEF).forEach((k) => {
      const id = Number(k);
      if (id === BLOCK.AIR || id === BLOCK.DOOR_OPEN) return;
      const def = BLOCK_DEF[id];
      const tile = def.side !== undefined ? def.side : def.all;
      const [ox, oy] = tilePos(tile);
      const ic = document.createElement("canvas");
      ic.width = 16; ic.height = 16;
      ic.getContext("2d").drawImage(canvas, ox, oy, 16, 16, 0, 0, 16, 16);
      iconUrls[id] = ic.toDataURL();
    });

    const makeIcon = (drawFn) => {
      const ic = document.createElement("canvas");
      ic.width = 16; ic.height = 16;
      const c = ic.getContext("2d");
      c.imageSmoothingEnabled = false;
      drawFn(c);
      return ic.toDataURL();
    };

    iconUrls[ITEM.STICK] = makeIcon((c) => { c.fillStyle = "#7a5328"; for (let i = 3; i < 13; i++) c.fillRect(i, 15 - i, 2, 2); });
    iconUrls[ITEM.COAL] = makeIcon((c) => { c.fillStyle = "#262626"; c.fillRect(4, 4, 8, 8); c.fillStyle = "#3d3d3d"; c.fillRect(5, 5, 4, 3); });
    iconUrls[ITEM.IRON_INGOT] = makeIcon((c) => { c.fillStyle = "#d8d8d8"; c.fillRect(3, 6, 10, 5); c.fillStyle = "#ffffff"; c.fillRect(4, 6, 8, 2); });
    iconUrls[ITEM.GOLD_INGOT] = makeIcon((c) => { c.fillStyle = "#f2c618"; c.fillRect(3, 6, 10, 5); c.fillStyle = "#fff176"; c.fillRect(4, 6, 8, 2); });
    iconUrls[ITEM.DIAMOND] = makeIcon((c) => { c.fillStyle = "#3ce6f2"; c.fillRect(5, 3, 6, 10); c.fillRect(3, 5, 10, 6); c.fillStyle = "#b8fbff"; c.fillRect(5, 5, 3, 3); });
    iconUrls[ITEM.APPLE] = makeIcon((c) => { c.fillStyle = "#4d8a28"; c.fillRect(8, 2, 3, 2); c.fillStyle = "#cc2424"; c.fillRect(4, 4, 8, 8); c.fillRect(5, 12, 6, 1); });
    iconUrls[ITEM.GOLDEN_APPLE] = makeIcon((c) => { c.fillStyle = "#4d8a28"; c.fillRect(8, 2, 3, 2); c.fillStyle = "#f5c71a"; c.fillRect(4, 4, 8, 8); c.fillRect(5, 12, 6, 1); c.fillStyle = "#fff799"; c.fillRect(5, 5, 2, 2); });
    iconUrls[ITEM.BREAD] = makeIcon((c) => { c.fillStyle = "#b87a28"; c.fillRect(2, 6, 12, 5); c.fillStyle = "#e0a548"; c.fillRect(3, 5, 10, 3); });
    iconUrls[ITEM.WHEAT_ITEM] = makeIcon((c) => { c.fillStyle = "#d9b836"; for (let i = 3; i < 13; i++) c.fillRect(i, 15 - i, 2, 3); });
    iconUrls[ITEM.RAW_MUTTON] = makeIcon((c) => { c.fillStyle = "#c94a4a"; c.fillRect(4, 5, 8, 6); c.fillStyle = "#f0d8d8"; c.fillRect(3, 7, 3, 2); });
    iconUrls[ITEM.COOKED_MUTTON] = makeIcon((c) => { c.fillStyle = "#8a4822"; c.fillRect(4, 5, 8, 6); c.fillStyle = "#e6d8c8"; c.fillRect(3, 7, 3, 2); });
    iconUrls[ITEM.RAW_BEEF] = makeIcon((c) => { c.fillStyle = "#b83232"; c.fillRect(3, 4, 10, 8); c.fillStyle = "#e89090"; c.fillRect(5, 6, 5, 3); });
    iconUrls[ITEM.COOKED_BEEF] = makeIcon((c) => { c.fillStyle = "#6e3518"; c.fillRect(3, 4, 10, 8); c.fillStyle = "#964b24"; c.fillRect(5, 6, 5, 3); });
    iconUrls[ITEM.ROTTEN_FLESH] = makeIcon((c) => { c.fillStyle = "#6e4728"; c.fillRect(4, 4, 8, 8); c.fillStyle = "#4d7832"; c.fillRect(6, 6, 4, 3); });
    iconUrls[ITEM.BONE] = makeIcon((c) => { c.fillStyle = "#e6e2d3"; for (let i = 4; i < 12; i++) c.fillRect(i, 15 - i, 2, 2); c.fillRect(3, 11, 3, 3); c.fillRect(10, 2, 3, 3); });
    iconUrls[ITEM.GUNPOWDER] = makeIcon((c) => { c.fillStyle = "#595959"; c.fillRect(4, 5, 8, 7); c.fillStyle = "#808080"; c.fillRect(5, 6, 4, 4); });
    iconUrls[ITEM.STRING] = makeIcon((c) => { c.fillStyle = "#ededed"; c.fillRect(4, 3, 2, 10); c.fillRect(6, 5, 4, 2); c.fillRect(10, 7, 2, 6); });
    iconUrls[ITEM.FEATHER] = makeIcon((c) => { c.fillStyle = "#ffffff"; for (let i = 4; i < 13; i++) c.fillRect(i, 15 - i, 3, 3); });

    iconUrls[ITEM.BOW] = makeIcon((c) => {
      c.fillStyle = "#8c5d28";
      c.fillRect(4, 2, 4, 2); c.fillRect(8, 4, 3, 2); c.fillRect(10, 6, 2, 4); c.fillRect(8, 10, 3, 2); c.fillRect(4, 12, 4, 2);
      c.fillStyle = "#dddddd";
      c.fillRect(4, 4, 1, 8);
    });
    iconUrls[ITEM.ARROW] = makeIcon((c) => {
      c.fillStyle = "#7a5328";
      for (let i = 4; i < 12; i++) c.fillRect(i, 15 - i, 1, 1);
      c.fillStyle = "#b0b0b0"; c.fillRect(11, 2, 3, 3);
      c.fillStyle = "#ffffff"; c.fillRect(2, 12, 3, 3);
    });
    iconUrls[ITEM.FLINT_AND_STEEL] = makeIcon((c) => {
      c.fillStyle = "#d0d0d0"; c.fillRect(8, 3, 4, 7); c.fillRect(6, 3, 2, 2);
      c.fillStyle = "#3b3b3b"; c.fillRect(4, 8, 4, 5);
    });
    iconUrls[ITEM.BUCKET] = makeIcon((c) => {
      c.fillStyle = "#b8b8b8"; c.fillRect(4, 5, 8, 8);
      c.fillStyle = "#7a7a7a"; c.fillRect(5, 5, 6, 2);
    });
    iconUrls[ITEM.WATER_BUCKET] = makeIcon((c) => {
      c.fillStyle = "#b8b8b8"; c.fillRect(4, 5, 8, 8);
      c.fillStyle = "#2b68eb"; c.fillRect(5, 5, 6, 3);
    });
    iconUrls[ITEM.GOLEM_SPAWN] = makeIcon((c) => {
      c.fillStyle = "#dcdcdc"; c.fillRect(4, 3, 8, 10);
      c.fillStyle = "#4f8a28"; c.fillRect(5, 6, 2, 4);
      c.fillStyle = "#cc2222"; c.fillRect(10, 4, 2, 2);
    });

    const drawTool = (headCol, darkCol, kind) => makeIcon((c) => {
      c.fillStyle = "#6e4923";
      for (let i = 2; i < 11; i++) c.fillRect(i, 15 - i, 2, 2);
      c.fillStyle = headCol;
      if (kind === "pickaxe") {
        c.fillRect(5, 2, 7, 2); c.fillRect(12, 4, 2, 7);
        c.fillStyle = darkCol; c.fillRect(4, 3, 2, 2); c.fillRect(11, 11, 2, 2);
      } else if (kind === "axe") {
        c.fillRect(8, 2, 5, 6); c.fillRect(10, 8, 3, 2);
        c.fillStyle = darkCol; c.fillRect(12, 3, 2, 5);
      } else if (kind === "shovel") {
        c.fillRect(10, 2, 4, 4);
        c.fillStyle = darkCol; c.fillRect(11, 3, 2, 2);
      } else if (kind === "sword") {
        for (let i = 6; i < 14; i++) c.fillRect(i, 15 - i, 2, 2);
        c.fillStyle = "#54371a"; c.fillRect(4, 8, 5, 2); c.fillRect(6, 10, 2, 3);
      }
    });

    [
      [ITEM.WOOD_PICKAXE, ITEM.WOOD_AXE, ITEM.WOOD_SHOVEL, ITEM.WOOD_SWORD, "#9e7840", "#755628"],
      [ITEM.STONE_PICKAXE, ITEM.STONE_AXE, ITEM.STONE_SHOVEL, ITEM.STONE_SWORD, "#8c8c8c", "#636363"],
      [ITEM.IRON_PICKAXE, ITEM.IRON_AXE, ITEM.IRON_SHOVEL, ITEM.IRON_SWORD, "#e0e0e0", "#a8a8a8"],
      [ITEM.DIAMOND_PICKAXE, ITEM.DIAMOND_AXE, ITEM.DIAMOND_SHOVEL, ITEM.DIAMOND_SWORD, "#3ce6f2", "#1eb3bf"]
    ].forEach(([p, a, sh, sw, col, dark]) => {
      iconUrls[p] = drawTool(col, dark, "pickaxe");
      iconUrls[a] = drawTool(col, dark, "axe");
      iconUrls[sh] = drawTool(col, dark, "shovel");
      iconUrls[sw] = drawTool(col, dark, "sword");
    });

    return { texture, iconUrls };
  }

  MC.BLOCK = BLOCK;
  MC.ITEM = ITEM;
  MC.BLOCK_DEF = BLOCK_DEF;
  MC.ITEM_DEF = ITEM_DEF;
  MC.getItemInfo = getItemInfo;
  MC.getTileUV = getTileUV;
  MC.buildTextureAtlas = buildTextureAtlas;
})(window.MC);
