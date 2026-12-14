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
    WATER: 9,
    GRAVEL: 10,
    COAL_ORE: 11,
    IRON_ORE: 12,
    GOLD_ORE: 13,
    DIAMOND_ORE: 14,
    GLASS: 15,
    FARMLAND: 16,
    WHEAT: 17,
    BEDROCK: 18,
    TORCH: 19,
    CRAFTING_TABLE: 20,
    FURNACE: 21,
    CHEST: 22,
    WOOL_WHITE: 23,
    TALL_GRASS: 24,
    FLOWER_RED: 25,
    FLOWER_YELLOW: 26
  };

  const ITEM = {
    STICK: 101,
    COAL: 102,
    IRON_INGOT: 103,
    GOLD_INGOT: 104,
    DIAMOND: 105,
    WHEAT_ITEM: 106,
    BREAD: 107,
    APPLE: 108,
    RAW_BEEF: 109,
    COOKED_BEEF: 150,
    RAW_MUTTON: 151,
    COOKED_MUTTON: 152,
    ROTTEN_FLESH: 153,
    BONE: 154,
    GUNPOWDER: 155,

    WOOD_PICKAXE: 110,
    WOOD_AXE: 111,
    WOOD_SHOVEL: 112,
    WOOD_SWORD: 113,

    STONE_PICKAXE: 120,
    STONE_AXE: 121,
    STONE_SHOVEL: 122,
    STONE_SWORD: 123,

    IRON_PICKAXE: 130,
    IRON_AXE: 131,
    IRON_SHOVEL: 132,
    IRON_SWORD: 133,

    DIAMOND_PICKAXE: 140,
    DIAMOND_AXE: 141,
    DIAMOND_SHOVEL: 142,
    DIAMOND_SWORD: 143
  };

  const TILE = {
    GRASS_TOP: 0,
    GRASS_SIDE: 1,
    DIRT: 2,
    STONE: 3,
    COBBLESTONE: 4,
    OAK_LOG_TOP: 5,
    OAK_LOG_SIDE: 6,
    OAK_PLANKS: 7,
    OAK_LEAVES: 8,
    SAND: 9,
    WATER: 10,
    GRAVEL: 11,
    COAL_ORE: 12,
    IRON_ORE: 13,
    GOLD_ORE: 14,
    DIAMOND_ORE: 15,
    GLASS: 16,
    FARMLAND: 17,
    WHEAT: 18,
    BEDROCK: 19,
    TORCH: 20,
    CRAFTING_TOP: 21,
    CRAFTING_SIDE: 22,
    FURNACE_FRONT: 23,
    FURNACE_SIDE: 24,
    CHEST_FRONT: 25,
    CHEST_SIDE: 26,
    CHEST_TOP: 27,
    WOOL_WHITE: 28,
    TALL_GRASS: 29,
    FLOWER_RED: 30,
    FLOWER_YELLOW: 31
  };

  const BLOCK_DEF = {
    [BLOCK.AIR]:            { name: "Воздух",        solid: false, transparent: true,  hardness: 0 },
    [BLOCK.GRASS]:          { name: "Дёрн",          solid: true,  transparent: false, hardness: 0.6, tool: "shovel", top: TILE.GRASS_TOP, side: TILE.GRASS_SIDE, bottom: TILE.DIRT },
    [BLOCK.DIRT]:           { name: "Земля",         solid: true,  transparent: false, hardness: 0.5, tool: "shovel", all: TILE.DIRT },
    [BLOCK.STONE]:          { name: "Камень",        solid: true,  transparent: false, hardness: 1.5, tool: "pickaxe", reqTier: 1, all: TILE.STONE },
    [BLOCK.COBBLESTONE]:    { name: "Булыжник",      solid: true,  transparent: false, hardness: 2.0, tool: "pickaxe", reqTier: 1, all: TILE.COBBLESTONE },
    [BLOCK.OAK_LOG]:        { name: "Бревно дуба",   solid: true,  transparent: false, hardness: 2.0, tool: "axe", top: TILE.OAK_LOG_TOP, side: TILE.OAK_LOG_SIDE, bottom: TILE.OAK_LOG_TOP },
    [BLOCK.OAK_PLANKS]:     { name: "Доски дуба",    solid: true,  transparent: false, hardness: 2.0, tool: "axe", all: TILE.OAK_PLANKS },
    [BLOCK.OAK_LEAVES]:     { name: "Листва дуба",   solid: true,  transparent: true,  hardness: 0.2, all: TILE.OAK_LEAVES },
    [BLOCK.SAND]:           { name: "Песок",         solid: true,  transparent: false, hardness: 0.5, tool: "shovel", all: TILE.SAND },
    [BLOCK.WATER]:          { name: "Вода",          solid: false, transparent: true,  hardness: 100, all: TILE.WATER, liquid: true },
    [BLOCK.GRAVEL]:         { name: "Гравий",        solid: true,  transparent: false, hardness: 0.6, tool: "shovel", all: TILE.GRAVEL },
    [BLOCK.COAL_ORE]:       { name: "Угольная руда", solid: true,  transparent: false, hardness: 3.0, tool: "pickaxe", reqTier: 1, all: TILE.COAL_ORE },
    [BLOCK.IRON_ORE]:       { name: "Железная руда", solid: true,  transparent: false, hardness: 3.0, tool: "pickaxe", reqTier: 2, all: TILE.IRON_ORE },
    [BLOCK.GOLD_ORE]:       { name: "Золотая руда",  solid: true,  transparent: false, hardness: 3.0, tool: "pickaxe", reqTier: 3, all: TILE.GOLD_ORE },
    [BLOCK.DIAMOND_ORE]:    { name: "Алмазная руда", solid: true,  transparent: false, hardness: 3.0, tool: "pickaxe", reqTier: 3, all: TILE.DIAMOND_ORE },
    [BLOCK.GLASS]:          { name: "Стекло",        solid: true,  transparent: true,  hardness: 0.3, all: TILE.GLASS },
    [BLOCK.FARMLAND]:       { name: "Пашня",         solid: true,  transparent: false, hardness: 0.6, tool: "shovel", top: TILE.FARMLAND, side: TILE.DIRT, bottom: TILE.DIRT },
    [BLOCK.WHEAT]:          { name: "Пшеница",       solid: false, transparent: true,  hardness: 0.1, all: TILE.WHEAT, cross: true },
    [BLOCK.BEDROCK]:        { name: "Бедрок",        solid: true,  transparent: false, hardness: -1,  all: TILE.BEDROCK },
    [BLOCK.TORCH]:          { name: "Факел",         solid: false, transparent: true,  hardness: 0.1, all: TILE.TORCH, cross: true, light: true },
    [BLOCK.CRAFTING_TABLE]: { name: "Верстак",       solid: true,  transparent: false, hardness: 2.5, tool: "axe", top: TILE.CRAFTING_TOP, side: TILE.CRAFTING_SIDE, bottom: TILE.OAK_PLANKS },
    [BLOCK.FURNACE]:        { name: "Печь",          solid: true,  transparent: false, hardness: 3.5, tool: "pickaxe", reqTier: 1, top: TILE.FURNACE_SIDE, side: TILE.FURNACE_FRONT, bottom: TILE.FURNACE_SIDE },
    [BLOCK.CHEST]:          { name: "Сундук",        solid: true,  transparent: false, hardness: 2.5, tool: "axe", top: TILE.CHEST_TOP, side: TILE.CHEST_FRONT, bottom: TILE.CHEST_TOP },
    [BLOCK.WOOL_WHITE]:     { name: "Белая шерсть",  solid: true,  transparent: false, hardness: 0.8, all: TILE.WOOL_WHITE },
    [BLOCK.TALL_GRASS]:     { name: "Трава",         solid: false, transparent: true,  hardness: 0.05, all: TILE.TALL_GRASS, cross: true },
    [BLOCK.FLOWER_RED]:     { name: "Мак",           solid: false, transparent: true,  hardness: 0.05, all: TILE.FLOWER_RED, cross: true },
    [BLOCK.FLOWER_YELLOW]:  { name: "Одуванчик",     solid: false, transparent: true,  hardness: 0.05, all: TILE.FLOWER_YELLOW, cross: true }
  };

  const ITEM_DEF = {
    [ITEM.STICK]:           { name: "Палка",             stack: 64 },
    [ITEM.COAL]:            { name: "Уголь",             stack: 64 },
    [ITEM.IRON_INGOT]:      { name: "Железный слиток",   stack: 64 },
    [ITEM.GOLD_INGOT]:      { name: "Золотой слиток",    stack: 64 },
    [ITEM.DIAMOND]:         { name: "Алмаз",             stack: 64 },
    [ITEM.WHEAT_ITEM]:      { name: "Пшеница",           stack: 64 },
    [ITEM.BREAD]:           { name: "Хлеб",              stack: 64, food: 5, saturation: 6.0 },
    [ITEM.APPLE]:           { name: "Яблоко",            stack: 64, food: 4, saturation: 2.4 },
    [ITEM.RAW_BEEF]:        { name: "Сырая говядина",    stack: 64, food: 3, saturation: 1.8 },
    [ITEM.COOKED_BEEF]:     { name: "Стейк",             stack: 64, food: 8, saturation: 12.8 },
    [ITEM.RAW_MUTTON]:      { name: "Сырая баранина",    stack: 64, food: 2, saturation: 1.2 },
    [ITEM.COOKED_MUTTON]:   { name: "Жареная баранина",  stack: 64, food: 6, saturation: 9.6 },
    [ITEM.ROTTEN_FLESH]:    { name: "Гнилая плоть",      stack: 64, food: 2, saturation: 0.8 },
    [ITEM.BONE]:            { name: "Кость",             stack: 64 },
    [ITEM.GUNPOWDER]:       { name: "Порох",             stack: 64 },

    [ITEM.WOOD_PICKAXE]:    { name: "Деревянная кирка",  stack: 1, toolType: "pickaxe", tier: 1, speed: 2.2, damage: 2, maxDurability: 60 },
    [ITEM.WOOD_AXE]:        { name: "Деревянный топор",  stack: 1, toolType: "axe",     tier: 1, speed: 2.2, damage: 3, maxDurability: 60 },
    [ITEM.WOOD_SHOVEL]:     { name: "Деревянная лопата", stack: 1, toolType: "shovel",  tier: 1, speed: 2.2, damage: 2, maxDurability: 60 },
    [ITEM.WOOD_SWORD]:      { name: "Деревянный меч",    stack: 1, toolType: "sword",   tier: 1, speed: 1.5, damage: 5, maxDurability: 60 },

    [ITEM.STONE_PICKAXE]:   { name: "Каменная кирка",    stack: 1, toolType: "pickaxe", tier: 2, speed: 4.0, damage: 3, maxDurability: 132 },
    [ITEM.STONE_AXE]:       { name: "Каменный топор",    stack: 1, toolType: "axe",     tier: 2, speed: 4.0, damage: 4, maxDurability: 132 },
    [ITEM.STONE_SHOVEL]:    { name: "Каменная лопата",   stack: 1, toolType: "shovel",  tier: 2, speed: 4.0, damage: 2, maxDurability: 132 },
    [ITEM.STONE_SWORD]:     { name: "Каменный меч",      stack: 1, toolType: "sword",   tier: 2, speed: 1.5, damage: 6, maxDurability: 132 },

    [ITEM.IRON_PICKAXE]:    { name: "Железная кирка",    stack: 1, toolType: "pickaxe", tier: 3, speed: 6.0, damage: 4, maxDurability: 251 },
    [ITEM.IRON_AXE]:        { name: "Железный топор",    stack: 1, toolType: "axe",     tier: 3, speed: 6.0, damage: 5, maxDurability: 251 },
    [ITEM.IRON_SHOVEL]:     { name: "Железная лопата",   stack: 1, toolType: "shovel",  tier: 3, speed: 6.0, damage: 3, maxDurability: 251 },
    [ITEM.IRON_SWORD]:      { name: "Железный меч",      stack: 1, toolType: "sword",   tier: 3, speed: 1.5, damage: 7, maxDurability: 251 },

    [ITEM.DIAMOND_PICKAXE]: { name: "Алмазная кирка",    stack: 1, toolType: "pickaxe", tier: 4, speed: 8.5, damage: 5, maxDurability: 1562 },
    [ITEM.DIAMOND_AXE]:     { name: "Алмазный топор",    stack: 1, toolType: "axe",     tier: 4, speed: 8.5, damage: 6, maxDurability: 1562 },
    [ITEM.DIAMOND_SHOVEL]:  { name: "Алмазная лопата",   stack: 1, toolType: "shovel",  tier: 4, speed: 8.5, damage: 4, maxDurability: 1562 },
    [ITEM.DIAMOND_SWORD]:   { name: "Алмазный меч",      stack: 1, toolType: "sword",   tier: 4, speed: 1.5, damage: 8, maxDurability: 1562 }
  };

  function getItemInfo(id) {
    if (BLOCK_DEF[id]) return { ...BLOCK_DEF[id], isBlock: true, stack: 64 };
    if (ITEM_DEF[id]) return { ...ITEM_DEF[id], isBlock: false };
    return null;
  }

  function hash2(x, y, s) {
    let n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function drawItemIcon(id, colorHead, colorLight, colorDark) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext("2d");
    const px = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };

    if (id === ITEM.STICK) {
      for (let i = 3; i <= 12; i++) {
        px(i, 15 - i, "#5c3f1e"); px(i, 14 - i, "#8f6838");
      }
    } else if (id === ITEM.COAL) {
      for (let y = 4; y <= 11; y++) {
        for (let x = 4; x <= 11; x++) {
          if ((x - 7.5) ** 2 + (y - 7.5) ** 2 <= 14) {
            px(x, y, (x < 7 && y < 7) ? "#3b3b3b" : (x + y) % 2 === 0 ? "#222222" : "#121212");
          }
        }
      }
    } else if (id === ITEM.IRON_INGOT || id === ITEM.GOLD_INGOT) {
      const cTop = id === ITEM.IRON_INGOT ? "#ffffff" : "#fff78a";
      const cMid = id === ITEM.IRON_INGOT ? "#d8d8d8" : "#f5cf27";
      const cBot = id === ITEM.IRON_INGOT ? "#969696" : "#b8870b";
      for (let y = 5; y <= 10; y++) {
        for (let x = 3; x <= 12; x++) {
          if ((y === 5 || y === 10) && (x === 3 || x === 12)) continue;
          px(x, y, y <= 6 ? cTop : y <= 8 ? cMid : cBot);
        }
      }
    } else if (id === ITEM.DIAMOND) {
      const pts = [
        [6,4],[7,4],[8,4],[9,4],[5,5],[6,5],[7,5],[8,5],[9,5],[10,5],
        [4,6],[5,6],[6,6],[7,6],[8,6],[9,6],[10,6],[11,6],
        [5,7],[6,7],[7,7],[8,7],[9,7],[10,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9]
      ];
      pts.forEach(([x, y]) => px(x, y, y <= 5 && x <= 8 ? "#d4fdff" : y <= 6 ? "#5cf0f7" : "#24b8c2"));
    } else if (id === ITEM.WHEAT_ITEM) {
      for (let i = 3; i <= 12; i++) {
        px(i, 15 - i, "#c9a11e"); px(i - 1, 15 - i, "#f5d442"); px(i, 14 - i, "#ffe46b");
      }
    } else if (id === ITEM.BREAD) {
      for (let y = 6; y <= 10; y++) {
        for (let x = 2; x <= 13; x++) {
          if ((y === 6 || y === 10) && (x === 2 || x === 13)) continue;
          px(x, y, y === 6 ? "#f0b654" : y <= 8 ? "#cc8c29" : "#8a5715");
        }
      }
    } else if (id === ITEM.APPLE) {
      px(7, 3, "#6b4c28"); px(8, 2, "#4b8b2b"); px(9, 2, "#63ab3c");
      for (let y = 5; y <= 12; y++) {
        for (let x = 4; x <= 11; x++) {
          if ((x === 4 || x === 11) && (y === 5 || y === 12)) continue;
          px(x, y, (x === 5 && y <= 7) ? "#ff9494" : (x < 8 && y < 10) ? "#e82c2c" : "#ad1111");
        }
      }
    } else if (id === ITEM.RAW_BEEF || id === ITEM.COOKED_BEEF || id === ITEM.RAW_MUTTON || id === ITEM.COOKED_MUTTON) {
      const isCooked = id === ITEM.COOKED_BEEF || id === ITEM.COOKED_MUTTON;
      const col = isCooked ? "#7d4522" : "#c93838";
      const hi = isCooked ? "#9e5a30" : "#e35454";
      const fat = isCooked ? "#b5764a" : "#f7c6c6";
      for (let y = 5; y <= 11; y++) {
        for (let x = 3; x <= 12; x++) {
          px(x, y, (y === 6 || x === 11) ? fat : y <= 7 ? hi : col);
        }
      }
    } else if (id === ITEM.ROTTEN_FLESH) {
      for (let y = 5; y <= 11; y++) {
        for (let x = 4; x <= 11; x++) px(x, y, (x + y) % 3 === 0 ? "#4e6e2e" : "#8c4a27");
      }
    } else if (id === ITEM.BONE) {
      for (let i = 4; i <= 11; i++) {
        px(i, 15 - i, "#dcdcdc"); px(i, 14 - i, "#ffffff");
      }
      px(3, 11, "#ffffff"); px(4, 12, "#dcdcdc");
      px(11, 3, "#ffffff"); px(12, 4, "#dcdcdc");
    } else if (id === ITEM.GUNPOWDER) {
      for (let y = 5; y <= 11; y++) {
        for (let x = 4; x <= 11; x++) {
          if ((x - 7.5) ** 2 + (y - 8) ** 2 <= 12) px(x, y, (x + y) % 2 === 0 ? "#4d4d4d" : "#787878");
        }
      }
    } else {
      const isSword = [ITEM.WOOD_SWORD, ITEM.STONE_SWORD, ITEM.IRON_SWORD, ITEM.DIAMOND_SWORD].includes(id);
      const isPick = [ITEM.WOOD_PICKAXE, ITEM.STONE_PICKAXE, ITEM.IRON_PICKAXE, ITEM.DIAMOND_PICKAXE].includes(id);
      const isAxe = [ITEM.WOOD_AXE, ITEM.STONE_AXE, ITEM.IRON_AXE, ITEM.DIAMOND_AXE].includes(id);
      const isShovel = [ITEM.WOOD_SHOVEL, ITEM.STONE_SHOVEL, ITEM.IRON_SHOVEL, ITEM.DIAMOND_SHOVEL].includes(id);

      if (isSword) {
        for (let i = 2; i <= 5; i++) px(i, 15 - i, "#6b4c28");
        px(5, 9, "#4a3319"); px(6, 10, "#4a3319"); px(4, 8, "#4a3319"); px(7, 11, "#4a3319");
        for (let i = 6; i <= 13; i++) {
          px(i, 15 - i, colorDark);
          px(i - 1, 15 - i, colorHead);
          if (i < 13) px(i, 14 - i, colorLight);
        }
      } else {
        for (let i = 3; i <= 10; i++) {
          px(i, 15 - i, "#5c3f1e"); px(i, 14 - i, "#855e30");
        }
        if (isPick) {
          for (let x = 5; x <= 12; x++) { px(x, 3, colorLight); px(x, 4, colorHead); }
          for (let y = 3; y <= 10; y++) { px(12, y, colorHead); px(11, y, colorDark); }
          px(4, 4, colorHead); px(11, 11, colorDark);
        } else if (isAxe) {
          for (let y = 2; y <= 7; y++) {
            for (let x = 8; x <= 13; x++) px(x, y, y <= 3 ? colorLight : x >= 12 ? colorDark : colorHead);
          }
          px(7, 4, colorHead); px(7, 5, colorDark);
        } else if (isShovel) {
          for (let y = 2; y <= 6; y++) {
            for (let x = 9; x <= 13; x++) px(x, y, (x <= 10 && y <= 3) ? colorLight : colorHead);
          }
        }
      }
    }

    const out = document.createElement("canvas");
    out.width = 32;
    out.height = 32;
    const octx = out.getContext("2d");
    octx.imageSmoothingEnabled = false;
    octx.drawImage(c, 0, 0, 32, 32);
    return out.toDataURL();
  }

  function buildTextureAtlas() {
    const tileSize = 16;
    const grid = 16;
    const canvas = document.createElement("canvas");
    canvas.width = tileSize * grid;
    canvas.height = tileSize * grid;
    const ctx = canvas.getContext("2d");

    function setPx(tileIdx, x, y, color) {
      if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
      const tx = (tileIdx % grid) * tileSize;
      const ty = Math.floor(tileIdx / grid) * tileSize;
      ctx.fillStyle = color;
      ctx.fillRect(tx + x, ty + y, 1, 1);
    }

    function fillNoise(tileIdx, palette, seed) {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = hash2(x, y, seed);
          setPx(tileIdx, x, y, palette[Math.floor(r * palette.length)]);
        }
      }
    }

    // 0: Дёрн верх (многослойные травинки)
    fillNoise(TILE.GRASS_TOP, ["#589133", "#4e822c", "#66a33d", "#457526", "#70b045"], 1);
    for (let i = 0; i < 18; i++) {
      const gx = Math.floor(hash2(i, 1, 11) * 15);
      const gy = Math.floor(hash2(i, 2, 11) * 14);
      setPx(TILE.GRASS_TOP, gx, gy, "#78bd4a");
      setPx(TILE.GRASS_TOP, gx, gy + 1, "#3f6b22");
    }

    // 1-2: Земля и бок дёрна с объёмным свисающим краем
    fillNoise(TILE.DIRT, ["#866043", "#79553a", "#936a4b", "#6c4b32", "#5e402a"], 2);
    fillNoise(TILE.GRASS_SIDE, ["#866043", "#79553a", "#936a4b", "#6c4b32"], 2);
    for (let x = 0; x < 16; x++) {
      const drop = 2 + Math.floor(hash2(x, 0, 9) * 4);
      for (let y = 0; y < drop; y++) {
        if (y === 0) setPx(TILE.GRASS_SIDE, x, y, "#6aa83f");
        else if (y === drop - 1) setPx(TILE.GRASS_SIDE, x, y, "#3f6b22");
        else setPx(TILE.GRASS_SIDE, x, y, "#568a32");
      }
      setPx(TILE.GRASS_SIDE, x, drop, "#523723"); // тень под травой
    }

    // 3: Камень с горизонтальными слоями
    fillNoise(TILE.STONE, ["#828282", "#767676", "#8d8d8d", "#6c6c6c"], 3);
    for (let y = 2; y < 16; y += 4) {
      for (let x = 0; x < 16; x++) {
        if (hash2(x, y, 31) > 0.35) setPx(TILE.STONE, x, y, "#636363");
      }
    }

    // 4: Объёмный булыжник (блик сверху-слева каждого камня, тень снизу)
    fillNoise(TILE.COBBLESTONE, ["#787878", "#6b6b6b", "#858585"], 4);
    const stones = [
      [1,1,6,4], [8,1,7,5], [0,6,5,5], [6,7,6,4], [13,6,3,5], [1,12,7,3], [9,12,6,3]
    ];
    for (const [sx, sy, sw, sh] of stones) {
      for (let y = sy; y < sy + sh; y++) {
        for (let x = sx; x < sx + sw; x++) {
          if (y === sy || x === sx) setPx(TILE.COBBLESTONE, x, y, "#9c9c9c");
          else if (y === sy + sh - 1 || x === sx + sw - 1) setPx(TILE.COBBLESTONE, x, y, "#474747");
        }
      }
    }

    // 5-6: Бревно дуба (глубокая кора и годовые кольца)
    fillNoise(TILE.OAK_LOG_SIDE, ["#6b5130", "#5d4528", "#785c37"], 5);
    for (let x = 0; x < 16; x += 3) {
      for (let y = 0; y < 16; y++) {
        setPx(TILE.OAK_LOG_SIDE, x, y, "#453119");
        if (x + 1 < 16 && hash2(x, y, 51) > 0.4) setPx(TILE.OAK_LOG_SIDE, x + 1, y, "#82643d");
      }
    }
    fillNoise(TILE.OAK_LOG_TOP, ["#b89460", "#a68250", "#c49f6a"], 6);
    for (let i = 0; i < 16; i++) {
      setPx(TILE.OAK_LOG_TOP, i, 0, "#523b1f"); setPx(TILE.OAK_LOG_TOP, i, 15, "#523b1f");
      setPx(TILE.OAK_LOG_TOP, 0, i, "#523b1f"); setPx(TILE.OAK_LOG_TOP, 15, i, "#523b1f");
    }
    for (let r = 3; r <= 6; r += 3) {
      for (let i = r; i < 16 - r; i++) {
        setPx(TILE.OAK_LOG_TOP, i, r, "#7c5e35"); setPx(TILE.OAK_LOG_TOP, i, 15 - r, "#7c5e35");
        setPx(TILE.OAK_LOG_TOP, r, i, "#7c5e35"); setPx(TILE.OAK_LOG_TOP, 15 - r, i, "#7c5e35");
      }
    }

    // 7: Доски дуба с бликом под швом и вертикальными стыками
    fillNoise(TILE.OAK_PLANKS, ["#b6925c", "#a88551", "#c29d66"], 7);
    for (let y = 0; y < 16; y += 4) {
      for (let x = 0; x < 16; x++) {
        setPx(TILE.OAK_PLANKS, x, y, "#75572f");
        if (y + 1 < 16) setPx(TILE.OAK_PLANKS, x, y + 1, "#cfa970");
      }
      const joint = ((y / 4) * 7 + 3) % 15;
      for (let dy = 0; dy < 4; dy++) setPx(TILE.OAK_PLANKS, joint, y + dy, "#75572f");
    }

    // 8: Листва дуба (сочная с тенями и просветами)
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = hash2(x, y, 8);
        if (r > 0.2) {
          setPx(TILE.OAK_LEAVES, x, y, r > 0.72 ? "#4c8a2b" : r > 0.42 ? "#386b1e" : "#264d13");
        }
      }
    }

    // 9-11: Песок, Вода с рябью, Гравий
    fillNoise(TILE.SAND, ["#e3da9e", "#d6cc8f", "#ede5ad", "#c7bc7f"], 9);
    for (let y = 2; y < 16; y += 5) {
      for (let x = 1; x < 15; x += 2) setPx(TILE.SAND, x, y, "#cfc486");
    }

    fillNoise(TILE.WATER, ["rgba(38,108,224,0.74)", "rgba(30,96,210,0.74)", "rgba(48,120,235,0.74)"], 10);
    for (let y = 2; y < 16; y += 4) {
      for (let x = 2; x < 14; x += 5) {
        setPx(TILE.WATER, x, y, "rgba(145,205,255,0.82)");
        setPx(TILE.WATER, x + 1, y, "rgba(145,205,255,0.82)");
      }
    }

    fillNoise(TILE.GRAVEL, ["#878282", "#736e6e", "#999393", "#615c5c", "#a6a0a0"], 11);

    // 12-15: Объёмные руды (вкрапление + светлый блик + тёмная каёмка)
    const ores = [
      [TILE.COAL_ORE, "#242424", "#424242", "#121212", 12],
      [TILE.IRON_ORE, "#d8af93", "#f5d4bc", "#9c765c", 13],
      [TILE.GOLD_ORE, "#fcee4b", "#fff9a6", "#bd9615", 14],
      [TILE.DIAMOND_ORE, "#4ce8f2", "#b8fcff", "#1fa3ad", 15]
    ];
    for (const [tile, colMid, colHi, colLow, seed] of ores) {
      fillNoise(tile, ["#828282", "#767676", "#8d8d8d", "#6c6c6c"], 3);
      for (let y = 2; y < 13; y++) {
        for (let x = 2; x < 13; x++) {
          if (hash2(x, y, seed) > 0.85) {
            setPx(tile, x, y, colHi);
            setPx(tile, x + 1, y, colMid);
            setPx(tile, x, y + 1, colMid);
            setPx(tile, x + 1, y + 1, colLow);
          }
        }
      }
    }

    // 16: Стекло
    for (let i = 0; i < 16; i++) {
      setPx(TILE.GLASS, i, 0, "#d8f2f5"); setPx(TILE.GLASS, i, 15, "#d8f2f5");
      setPx(TILE.GLASS, 0, i, "#d8f2f5"); setPx(TILE.GLASS, 15, i, "#d8f2f5");
    }
    setPx(TILE.GLASS, 3, 3, "#ffffff"); setPx(TILE.GLASS, 4, 2, "#ffffff"); setPx(TILE.GLASS, 2, 4, "#ffffff");
    setPx(TILE.GLASS, 11, 12, "#ffffff"); setPx(TILE.GLASS, 12, 11, "#ffffff");

    // 17-20: Пашня, Пшеница, Бедрок, Факел
    fillNoise(TILE.FARMLAND, ["#573923", "#492f1c", "#66442a"], 17);
    for (let y = 1; y < 16; y += 3) {
      for (let x = 0; x < 16; x++) setPx(TILE.FARMLAND, x, y, "#362112");
    }
    for (let x = 2; x < 15; x += 3) {
      for (let y = 4; y < 16; y++) setPx(TILE.WHEAT, x, y, y < 8 ? "#edd04c" : "#7ca832");
    }
    fillNoise(TILE.BEDROCK, ["#2c2c2c", "#1b1b1b", "#454545", "#111111"], 19);
    for (let y = 5; y < 16; y++) {
      setPx(TILE.TORCH, 7, y, "#856338"); setPx(TILE.TORCH, 8, y, "#5e4524");
    }
    setPx(TILE.TORCH, 7, 2, "#ff7b00"); setPx(TILE.TORCH, 8, 2, "#ff7b00");
    setPx(TILE.TORCH, 7, 3, "#ffae00"); setPx(TILE.TORCH, 8, 3, "#ffae00");
    setPx(TILE.TORCH, 7, 4, "#fff77a"); setPx(TILE.TORCH, 8, 4, "#fff77a");

    // 21-27: Верстак, Печь, Сундук
    fillNoise(TILE.CRAFTING_TOP, ["#b8844c", "#a6743f"], 21);
    for (let i = 0; i < 16; i++) {
      setPx(TILE.CRAFTING_TOP, i, 0, "#4e3318"); setPx(TILE.CRAFTING_TOP, i, 15, "#4e3318");
      setPx(TILE.CRAFTING_TOP, 0, i, "#4e3318"); setPx(TILE.CRAFTING_TOP, 15, i, "#4e3318");
      if (i > 1 && i < 14) {
        setPx(TILE.CRAFTING_TOP, i, 5, "#4e3318"); setPx(TILE.CRAFTING_TOP, i, 10, "#4e3318");
        setPx(TILE.CRAFTING_TOP, 5, i, "#4e3318"); setPx(TILE.CRAFTING_TOP, 10, i, "#4e3318");
      }
    }
    fillNoise(TILE.CRAFTING_SIDE, ["#b6925c", "#a88551"], 7);
    for (let i = 0; i < 16; i++) {
      setPx(TILE.CRAFTING_SIDE, i, 0, "#5c3c1e"); setPx(TILE.CRAFTING_SIDE, i, 15, "#5c3c1e");
      setPx(TILE.CRAFTING_SIDE, 0, i, "#5c3c1e"); setPx(TILE.CRAFTING_SIDE, 15, i, "#5c3c1e");
    }
    for (let y = 4; y <= 11; y++) {
      setPx(TILE.CRAFTING_SIDE, 4, y, "#9ea4ab"); setPx(TILE.CRAFTING_SIDE, 5, y, "#cfd4da");
      setPx(TILE.CRAFTING_SIDE, 11, y, "#6b4c28");
    }

    fillNoise(TILE.FURNACE_SIDE, ["#7a7a7a", "#656565", "#8c8c8c"], 4);
    fillNoise(TILE.FURNACE_FRONT, ["#7a7a7a", "#656565", "#8c8c8c"], 4);
    for (let y = 3; y <= 6; y++) {
      for (let x = 4; x <= 11; x++) setPx(TILE.FURNACE_FRONT, x, y, "#242424");
    }
    for (let y = 9; y <= 14; y++) {
      for (let x = 4; x <= 11; x++) setPx(TILE.FURNACE_FRONT, x, y, y >= 12 ? "#ff7722" : "#1c1c1c");
    }

    fillNoise(TILE.CHEST_TOP, ["#a8742a", "#966520", "#ba8334"], 25);
    fillNoise(TILE.CHEST_SIDE, ["#a8742a", "#966520", "#ba8334"], 25);
    fillNoise(TILE.CHEST_FRONT, ["#a8742a", "#966520", "#ba8334"], 25);
    for (let i = 0; i < 16; i++) {
      setPx(TILE.CHEST_TOP, i, 0, "#3b260b"); setPx(TILE.CHEST_TOP, i, 15, "#3b260b");
      setPx(TILE.CHEST_TOP, 0, i, "#3b260b"); setPx(TILE.CHEST_TOP, 15, i, "#3b260b");
      setPx(TILE.CHEST_FRONT, i, 0, "#3b260b"); setPx(TILE.CHEST_FRONT, i, 15, "#3b260b");
      setPx(TILE.CHEST_FRONT, 0, i, "#3b260b"); setPx(TILE.CHEST_FRONT, 15, i, "#3b260b");
      setPx(TILE.CHEST_FRONT, i, 6, "#3b260b");
    }
    setPx(TILE.CHEST_FRONT, 7, 5, "#d8d8d8"); setPx(TILE.CHEST_FRONT, 8, 5, "#d8d8d8");
    setPx(TILE.CHEST_FRONT, 7, 6, "#ffffff"); setPx(TILE.CHEST_FRONT, 8, 6, "#ffffff");
    setPx(TILE.CHEST_FRONT, 7, 7, "#9e9e9e"); setPx(TILE.CHEST_FRONT, 8, 7, "#9e9e9e");

    // 28: Белая шерсть
    fillNoise(TILE.WOOL_WHITE, ["#f5f5f5", "#eaeaea", "#ffffff", "#dfdfdf"], 28);

    // 29: Высокая трава (стебли с тёмным низом и светлыми верхушками)
    const blades = [[2,6,15], [5,4,15], [7,7,15], [10,5,15], [13,8,15]];
    for (const [bx, yTop, yBot] of blades) {
      for (let y = yTop; y <= yBot; y++) {
        const col = y < yTop + 2 ? "#7ec74c" : y < 12 ? "#54912d" : "#3a691d";
        setPx(TILE.TALL_GRASS, bx, y, col);
        if (y > yTop + 1 && bx + 1 < 16) setPx(TILE.TALL_GRASS, bx + 1, y, "#498026");
      }
    }

    // 30: Красный мак
    for (let y = 7; y <= 15; y++) setPx(TILE.FLOWER_RED, 7, y, "#3c751e");
    setPx(TILE.FLOWER_RED, 6, 11, "#4e9428"); setPx(TILE.FLOWER_RED, 8, 12, "#4e9428");
    for (let y = 4; y <= 7; y++) {
      for (let x = 6; x <= 9; x++) setPx(TILE.FLOWER_RED, x, y, y === 4 ? "#ff5252" : "#cc1818");
    }
    setPx(TILE.FLOWER_RED, 7, 5, "#222222"); setPx(TILE.FLOWER_RED, 8, 6, "#222222");

    // 31: Жёлтый одуванчик
    for (let y = 8; y <= 15; y++) setPx(TILE.FLOWER_YELLOW, 8, y, "#428021");
    setPx(TILE.FLOWER_YELLOW, 7, 12, "#569e2e");
    for (let y = 5; y <= 8; y++) {
      for (let x = 6; x <= 9; x++) setPx(TILE.FLOWER_YELLOW, x, y, y === 5 ? "#fff77a" : "#f0c818");
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;

    const iconUrls = {};
    for (const [idStr, def] of Object.entries(BLOCK_DEF)) {
      const id = Number(idStr);
      if (id === BLOCK.AIR) continue;
      const tileIdx = def.side !== undefined ? def.side : def.all;
      const c = document.createElement("canvas");
      c.width = 32;
      c.height = 32;
      const cctx = c.getContext("2d");
      cctx.imageSmoothingEnabled = false;
      const sx = (tileIdx % grid) * tileSize;
      const sy = Math.floor(tileIdx / grid) * tileSize;
      cctx.drawImage(canvas, sx, sy, 16, 16, 0, 0, 32, 32);
      iconUrls[id] = c.toDataURL();
    }

    const tierPalettes = {
      11: ["#9c7848", "#bd955e", "#70532c"],
      12: ["#8a8a8a", "#b0b0b0", "#5e5e5e"],
      13: ["#e2e2e2", "#ffffff", "#9e9e9e"],
      14: ["#4ee8f2", "#b5fcff", "#1ea3ad"]
    };
    for (const idStr of Object.keys(ITEM_DEF)) {
      const id = Number(idStr);
      const prefix = Math.floor(id / 10);
      const pal = tierPalettes[prefix] || ["#cccccc", "#ffffff", "#888888"];
      iconUrls[id] = drawItemIcon(id, pal[0], pal[1], pal[2]);
    }

    return { texture, iconUrls };
  }

  function getTileUV(tileIdx) {
    const grid = 16;
    const pad = 0.001;
    const tx = tileIdx % grid;
    const ty = Math.floor(tileIdx / grid);
    const u0 = tx / grid + pad;
    const u1 = (tx + 1) / grid - pad;
    const v1 = 1 - ty / grid - pad;
    const v0 = 1 - (ty + 1) / grid + pad;
    return [u0, v0, u1, v1];
  }

  MC.BLOCK = BLOCK;
  MC.ITEM = ITEM;
  MC.TILE = TILE;
  MC.BLOCK_DEF = BLOCK_DEF;
  MC.ITEM_DEF = ITEM_DEF;
  MC.getItemInfo = getItemInfo;
  MC.buildTextureAtlas = buildTextureAtlas;
  MC.getTileUV = getTileUV;
})(window.MC);
