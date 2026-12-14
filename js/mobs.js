window.MC = window.MC || {};

(function (MC) {
  const MAX_PASSIVE = 12;
  const MAX_HOSTILE = 10;

  const MOB_DEFS = {
    sheep:    { hostile: false, hp: 8,  speed: 2.1, height: 1.25, radius: 0.55 },
    cow:      { hostile: false, hp: 10, speed: 2.0, height: 1.4,  radius: 0.6 },
    villager: { hostile: false, hp: 20, speed: 1.8, height: 1.85, radius: 0.45 },
    zombie:   { hostile: true,  hp: 20, speed: 2.7, height: 1.85, radius: 0.45, dmg: 3 },
    skeleton: { hostile: true,  hp: 20, speed: 2.5, height: 1.85, radius: 0.45, dmg: 3 },
    creeper:  { hostile: true,  hp: 20, speed: 2.6, height: 1.7,  radius: 0.45, dmg: 12 }
  };

  function makeBox(w, h, d, color, x, y, z) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshLambertMaterial({ color });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.userData.baseColor = color;
    return mesh;
  }

  function buildMobMesh(type) {
    const g = new THREE.Group();
    const parts = { legs: [], arms: [], meshes: [] };
    const add = (m, isLeg = false, isArm = false) => {
      g.add(m);
      parts.meshes.push(m);
      if (isLeg) parts.legs.push(m);
      if (isArm) parts.arms.push(m);
      return m;
    };

    if (type === "sheep") {
      add(makeBox(0.78, 0.68, 1.12, 0xf4f4f4, 0, 0.72, 0));
      add(makeBox(0.56, 0.54, 0.25, 0xeaeaea, 0, 0.84, 0.48));
      add(makeBox(0.44, 0.44, 0.48, 0xd8b89e, 0, 0.85, 0.70));
      add(makeBox(0.24, 0.16, 0.06, 0xebb9aa, 0, 0.74, 0.94));
      add(makeBox(0.09, 0.07, 0.04, 0xffffff, -0.15, 0.89, 0.94));
      add(makeBox(0.05, 0.06, 0.05, 0x1a1a1a, -0.17, 0.89, 0.945));
      add(makeBox(0.09, 0.07, 0.04, 0xffffff,  0.15, 0.89, 0.94));
      add(makeBox(0.05, 0.06, 0.05, 0x1a1a1a,  0.17, 0.89, 0.945));
      add(makeBox(0.18, 0.42, 0.18, 0xd8b89e, -0.22, 0.21,  0.34), true);
      add(makeBox(0.18, 0.42, 0.18, 0xd8b89e,  0.22, 0.21,  0.34), true);
      add(makeBox(0.18, 0.42, 0.18, 0xd8b89e, -0.22, 0.21, -0.34), true);
      add(makeBox(0.18, 0.42, 0.18, 0xd8b89e,  0.22, 0.21, -0.34), true);
    } else if (type === "cow") {
      add(makeBox(0.80, 0.75, 1.20, 0x4a3222, 0, 0.82, 0));
      add(makeBox(0.82, 0.36, 0.45, 0xe3e3e3, 0, 0.92, -0.12));
      add(makeBox(0.82, 0.28, 0.32, 0xe3e3e3, 0, 0.68,  0.28));
      add(makeBox(0.50, 0.50, 0.48, 0x4a3222, 0, 1.00, 0.72));
      add(makeBox(0.08, 0.18, 0.08, 0xd4d4d4, -0.27, 1.28, 0.68));
      add(makeBox(0.08, 0.18, 0.08, 0xd4d4d4,  0.27, 1.28, 0.68));
      add(makeBox(0.32, 0.20, 0.07, 0xd6a99a, 0, 0.86, 0.96));
      add(makeBox(0.05, 0.06, 0.08, 0x3b2618, -0.09, 0.88, 0.965));
      add(makeBox(0.05, 0.06, 0.08, 0x3b2618,  0.09, 0.88, 0.965));
      add(makeBox(0.08, 0.07, 0.04, 0xffffff, -0.19, 1.05, 0.96));
      add(makeBox(0.05, 0.06, 0.05, 0x111111, -0.20, 1.05, 0.965));
      add(makeBox(0.08, 0.07, 0.04, 0xffffff,  0.19, 1.05, 0.96));
      add(makeBox(0.05, 0.06, 0.05, 0x111111,  0.20, 1.05, 0.965));
      add(makeBox(0.20, 0.48, 0.20, 0x3b2618, -0.24, 0.24,  0.38), true);
      add(makeBox(0.20, 0.48, 0.20, 0x3b2618,  0.24, 0.24,  0.38), true);
      add(makeBox(0.20, 0.48, 0.20, 0x3b2618, -0.24, 0.24, -0.38), true);
      add(makeBox(0.20, 0.48, 0.20, 0x3b2618,  0.24, 0.24, -0.38), true);
    } else if (type === "villager") {
      add(makeBox(0.54, 0.86, 0.34, 0x6e472b, 0, 0.92, 0));
      add(makeBox(0.38, 0.62, 0.04, 0xd8cbb8, 0, 0.84, 0.17));
      add(makeBox(0.46, 0.56, 0.46, 0xd49b76, 0, 1.63, 0));
      add(makeBox(0.34, 0.05, 0.04, 0x4a2e1b, 0, 1.71, 0.235));
      add(makeBox(0.09, 0.06, 0.04, 0xffffff, -0.11, 1.65, 0.235));
      add(makeBox(0.05, 0.06, 0.05, 0x2e7d32, -0.10, 1.65, 0.24));
      add(makeBox(0.09, 0.06, 0.04, 0xffffff,  0.11, 1.65, 0.235));
      add(makeBox(0.05, 0.06, 0.05, 0x2e7d32,  0.10, 1.65, 0.24));
      add(makeBox(0.12, 0.22, 0.16, 0xc28661, 0, 1.50, 0.28));
      add(makeBox(0.64, 0.26, 0.30, 0x5c3a21, 0, 1.06, 0.22));
      add(makeBox(0.22, 0.52, 0.24, 0x4a2e1b, -0.14, 0.26, 0), true);
      add(makeBox(0.22, 0.52, 0.24, 0x4a2e1b,  0.14, 0.26, 0), true);
    } else if (type === "zombie") {
      add(makeBox(0.52, 0.72, 0.28, 0x2c8c99, 0, 1.06, 0));
      add(makeBox(0.46, 0.46, 0.46, 0x4e7c38, 0, 1.65, 0));
      add(makeBox(0.10, 0.06, 0.04, 0x14240e, -0.11, 1.66, 0.235));
      add(makeBox(0.10, 0.06, 0.04, 0x14240e,  0.11, 1.66, 0.235));
      add(makeBox(0.22, 0.22, 0.65, 0x4e7c38, -0.37, 1.28, 0.28), false, true);
      add(makeBox(0.22, 0.22, 0.65, 0x4e7c38,  0.37, 1.28, 0.28), false, true);
      add(makeBox(0.22, 0.70, 0.24, 0x383c8c, -0.14, 0.35, 0), true);
      add(makeBox(0.22, 0.70, 0.24, 0x383c8c,  0.14, 0.35, 0), true);
    } else if (type === "skeleton") {
      add(makeBox(0.48, 0.72, 0.24, 0xd6d6d6, 0, 1.06, 0));
      add(makeBox(0.44, 0.44, 0.44, 0xe3e3e3, 0, 1.64, 0));
      add(makeBox(0.10, 0.08, 0.04, 0x1e1e1e, -0.11, 1.66, 0.225));
      add(makeBox(0.10, 0.08, 0.04, 0x1e1e1e,  0.11, 1.66, 0.225));
      add(makeBox(0.24, 0.05, 0.04, 0x2b2b2b,  0,    1.51, 0.225));
      add(makeBox(0.14, 0.14, 0.62, 0xd6d6d6, -0.32, 1.28, 0.26), false, true);
      add(makeBox(0.14, 0.14, 0.62, 0xd6d6d6,  0.32, 1.28, 0.26), false, true);
      add(makeBox(0.06, 0.72, 0.06, 0x6b4c28,  0.32, 1.28, 0.60));
      add(makeBox(0.02, 0.68, 0.02, 0xeeeeee,  0.32, 1.28, 0.50));
      add(makeBox(0.14, 0.70, 0.14, 0xd6d6d6, -0.14, 0.35, 0), true);
      add(makeBox(0.14, 0.70, 0.14, 0xd6d6d6,  0.14, 0.35, 0), true);
    } else if (type === "creeper") {
      add(makeBox(0.50, 0.88, 0.28, 0x3ba832, 0, 0.86, 0));
      add(makeBox(0.46, 0.46, 0.46, 0x45bd3b, 0, 1.53, 0));
      add(makeBox(0.10, 0.10, 0.04, 0x111111, -0.11, 1.59, 0.235));
      add(makeBox(0.10, 0.10, 0.04, 0x111111,  0.11, 1.59, 0.235));
      add(makeBox(0.12, 0.12, 0.04, 0x111111,  0,    1.46, 0.235));
      add(makeBox(0.06, 0.14, 0.04, 0x111111, -0.09, 1.40, 0.235));
      add(makeBox(0.06, 0.14, 0.04, 0x111111,  0.09, 1.40, 0.235));
      add(makeBox(0.22, 0.42, 0.22, 0x2e8a27, -0.15, 0.21,  0.22), true);
      add(makeBox(0.22, 0.42, 0.22, 0x2e8a27,  0.15, 0.21,  0.22), true);
      add(makeBox(0.22, 0.42, 0.22, 0x2e8a27, -0.15, 0.21, -0.22), true);
      add(makeBox(0.22, 0.42, 0.22, 0x2e8a27,  0.15, 0.21, -0.22), true);
    }

    return { group: g, parts };
  }

  class MobManager {
    constructor(scene, world) {
      this.scene = scene;
      this.world = world;
      this.mobs = [];
      this.arrows = [];
      this.spawnTimer = 0;
    }

    spawnMob(type, x, y, z) {
      const def = MOB_DEFS[type];
      if (!def) return null;
      const { group, parts } = buildMobMesh(type);
      group.position.set(x, y, z);
      this.scene.add(group);

      const mob = {
        type,
        def,
        group,
        parts,
        pos: new THREE.Vector3(x, y, z),
        vel: new THREE.Vector3(0, 0, 0),
        yaw: Math.random() * Math.PI * 2,
        hp: def.hp,
        onGround: false,
        fallPeakY: y,
        wanderTimer: Math.random() * 3,
        wanderDir: new THREE.Vector2(0, 0),
        panicTimer: 0,
        hurtTimer: 0,
        deadTimer: 0,
        attackCooldown: 0,
        fuseTimer: 0,
        animPhase: Math.random() * 6
      };
      this.mobs.push(mob);
      return mob;
    }

    removeMob(mob) {
      this.scene.remove(mob.group);
      mob.parts.meshes.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
    }

    isSolid(x, y, z) {
      const id = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
      const d = MC.BLOCK_DEF[id];
      return Boolean(d && d.solid);
    }

    collides(mob, nx, ny, nz) {
      const r = mob.def.radius * 0.8;
      const h = mob.def.height;
      const xs = [nx - r, nx + r];
      const zs = [nz - r, nz + r];
      const ys = [ny + 0.05, ny + h * 0.5, ny + h - 0.05];
      for (const px of xs) {
        for (const py of ys) {
          for (const pz of zs) {
            if (this.isSolid(px, py, pz)) return true;
          }
        }
      }
      return false;
    }

    explodeAt(cx, cy, cz, player) {
      if (this.world.effects) {
        this.world.effects.sound.playExplosion();
        this.world.effects.particles.spawnExplosion(cx, cy, cz);
      }

      const rad = 2.6;
      const bx0 = Math.floor(cx);
      const by0 = Math.floor(cy);
      const bz0 = Math.floor(cz);

      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dz = -3; dz <= 3; dz++) {
            if (dx * dx + dy * dy + dz * dz <= rad * rad) {
              const id = this.world.getBlock(bx0 + dx, by0 + dy, bz0 + dz);
              if (id !== MC.BLOCK.AIR && id !== MC.BLOCK.BEDROCK && id !== MC.BLOCK.WATER) {
                this.world.setBlock(bx0 + dx, by0 + dy, bz0 + dz, MC.BLOCK.AIR);
              }
            }
          }
        }
      }

      const diff = player.pos.clone().sub(new THREE.Vector3(cx, cy, cz));
      const dist = diff.length();
      if (dist < 5.5) {
        const dmg = Math.max(2, Math.round((1 - dist / 5.5) * 14));
        const kb = diff.setY(0).normalize();
        player.takeDamage(dmg, kb);
      }
    }

    shootArrow(fromPos, targetPos) {
      if (this.world.effects) this.world.effects.sound.playBow();

      const geo = new THREE.BoxGeometry(0.08, 0.08, 0.65);
      const mat = new THREE.MeshBasicMaterial({ color: 0xf5f5f5 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(fromPos);
      mesh.position.y += 1.4;

      const dir = targetPos.clone().add(new THREE.Vector3(0, 1.1, 0)).sub(mesh.position).normalize();
      mesh.lookAt(mesh.position.clone().add(dir));
      this.scene.add(mesh);

      this.arrows.push({ mesh, vel: dir.multiplyScalar(17), life: 3.5 });
    }

    tryHitFromPlayer(player) {
      const origin = new THREE.Vector3(player.pos.x, player.pos.y + player.currentEyeHeight, player.pos.z);
      const dir = player.getLookDirection();
      const maxReach = 4.2;

      let bestMob = null;
      let bestDist = maxReach;

      for (const m of this.mobs) {
        if (m.deadTimer > 0) continue;
        const center = new THREE.Vector3(m.pos.x, m.pos.y + m.def.height * 0.5, m.pos.z);
        const toMob = center.clone().sub(origin);
        const proj = toMob.dot(dir);
        if (proj < 0 || proj > bestDist) continue;

        const closest = origin.clone().addScaledVector(dir, proj);
        const horizDist = Math.hypot(closest.x - center.x, closest.z - center.z);
        const vertDist = Math.abs(closest.y - center.y);

        if (horizDist <= m.def.radius + 0.25 && vertDist <= m.def.height * 0.55 + 0.2) {
          bestDist = proj;
          bestMob = m;
        }
      }

      if (!bestMob || bestMob.hurtTimer > 0.1) return false;

      const isCrit = player.isCriticalHit();
      if (this.world.effects) {
        this.world.effects.sound.playHit(isCrit);
        this.world.effects.hand.triggerSwing();
        if (isCrit) {
          this.world.effects.particles.spawnCritSparks(bestMob.pos.x, bestMob.pos.y + bestMob.def.height * 0.6, bestMob.pos.z);
        }
      }

      const dmg = player.getAttackDamage();
      bestMob.hp -= dmg;
      bestMob.hurtTimer = 0.35;
      bestMob.panicTimer = 3.0;

      const knockPower = player.isSprinting ? 10.5 : 6.5;
      const kb = new THREE.Vector3(dir.x, 0, dir.z).normalize();
      bestMob.vel.x = kb.x * knockPower;
      bestMob.vel.z = kb.z * knockPower;
      if (bestMob.onGround) {
        bestMob.vel.y = 4.6;
        bestMob.onGround = false;
      }

      player.damageHeldTool();

      if (bestMob.hp <= 0) {
        bestMob.deadTimer = 0.35; // Запускаем анимацию опрокидывания на бок
        this.dropMobLoot(bestMob, player);
      }

      return true;
    }

    dropMobLoot(mob, player) {
      const I = MC.ITEM;
      const B = MC.BLOCK;
      const drop = (id, count) => {
        if (this.world.effects && this.world.effects.drops) {
          this.world.effects.drops.spawnDrop(mob.pos.x, mob.pos.y + 0.5, mob.pos.z, id, count);
        } else {
          player.addItem(id, count);
        }
      };

      if (mob.type === "sheep") {
        drop(B.WOOL_WHITE, 1);
        drop(I.RAW_MUTTON, 1 + (Math.random() < 0.5 ? 1 : 0));
      } else if (mob.type === "cow") {
        drop(I.RAW_BEEF, 1 + (Math.random() < 0.6 ? 1 : 0));
      } else if (mob.type === "zombie") {
        drop(I.ROTTEN_FLESH, 1 + (Math.random() < 0.4 ? 1 : 0));
      } else if (mob.type === "skeleton") {
        drop(I.BONE, 1 + (Math.random() < 0.5 ? 1 : 0));
      } else if (mob.type === "creeper") {
        drop(I.GUNPOWDER, 1 + (Math.random() < 0.5 ? 1 : 0));
      }
    }

    handleSpawning(player, isNight) {
      const passiveCount = this.mobs.filter((m) => !m.def.hostile).length;
      const hostileCount = this.mobs.filter((m) => m.def.hostile).length;

      if (this.world.villages && passiveCount < MAX_PASSIVE) {
        const sx = Math.floor(player.pos.x / 512);
        const sz = Math.floor(player.pos.z / 512);
        const v = this.world.villages.getVillageInSector(sx, sz);
        if (v) {
          const distToV = Math.hypot(player.pos.x - v.cx, player.pos.z - v.cz);
          const villagersAlive = this.mobs.filter((m) => m.type === "villager").length;
          if (distToV < 45 && villagersAlive < 3) {
            const vx = v.cx + (Math.random() - 0.5) * 14;
            const vz = v.cz + (Math.random() - 0.5) * 14;
            const vy = this.world.noise.getTerrainHeight(Math.floor(vx), Math.floor(vz)) + 1.2;
            this.spawnMob("villager", vx, vy, vz);
            return;
          }
        }
      }

      const angle = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 18;
      const sx = Math.floor(player.pos.x + Math.cos(angle) * dist);
      const sz = Math.floor(player.pos.z + Math.sin(angle) * dist);
      if (Math.abs(sx) >= MC.WORLD_HALF - 5 || Math.abs(sz) >= MC.WORLD_HALF - 5) return;

      const sy = this.world.noise.getTerrainHeight(sx, sz);
      if (sy <= MC.SEA_LEVEL) return;

      if (!isNight && passiveCount < MAX_PASSIVE) {
        const biome = this.world.noise.getBiome(sx, sz);
        if (biome === "PLAINS" || biome === "FOREST") {
          this.spawnMob(Math.random() < 0.55 ? "sheep" : "cow", sx + 0.5, sy + 1.2, sz + 0.5);
        }
      } else if (isNight && hostileCount < MAX_HOSTILE) {
        const r = Math.random();
        const type = r < 0.45 ? "zombie" : r < 0.78 ? "skeleton" : "creeper";
        this.spawnMob(type, sx + 0.5, sy + 1.2, sz + 0.5);
      }
    }

    update(player, dt) {
      dt = Math.min(dt, 0.05);
      const sunAngle = this.world.timeOfDay * Math.PI * 2;
      const dayFactor = Math.sin(sunAngle) * 0.5 + 0.5;
      const isNight = dayFactor < 0.42;

      this.spawnTimer += dt;
      if (this.spawnTimer >= 2.5) {
        this.spawnTimer = 0;
        this.handleSpawning(player, isNight);
      }

      for (let i = this.arrows.length - 1; i >= 0; i--) {
        const a = this.arrows[i];
        a.life -= dt;
        a.vel.y -= 12 * dt;
        a.mesh.position.addScaledVector(a.vel, dt);

        const hitBlock = this.isSolid(a.mesh.position.x, a.mesh.position.y, a.mesh.position.z);
        const hitPlayer =
          Math.abs(a.mesh.position.x - player.pos.x) < 0.45 &&
          Math.abs(a.mesh.position.z - player.pos.z) < 0.45 &&
          a.mesh.position.y >= player.pos.y &&
          a.mesh.position.y <= player.pos.y + player.height;

        if (hitPlayer) {
          const kb = new THREE.Vector3(a.vel.x, 0, a.vel.z).normalize();
          player.takeDamage(3, kb);
          a.life = 0;
        }
        if (hitBlock || a.life <= 0) {
          this.scene.remove(a.mesh);
          a.mesh.geometry.dispose();
          a.mesh.material.dispose();
          this.arrows.splice(i, 1);
        }
      }

      for (let i = this.mobs.length - 1; i >= 0; i--) {
        const m = this.mobs[i];

        // Анимация смерти (падение на бок за 0.35 сек)
        if (m.deadTimer > 0) {
          m.deadTimer -= dt;
          m.parts.meshes.forEach((mesh) => mesh.material.color.setHex(0xff3333));
          const progress = 1 - Math.max(0, m.deadTimer / 0.35);
          m.group.rotation.z = progress * (Math.PI / 2);
          if (m.deadTimer <= 0) {
            this.removeMob(m);
            this.mobs.splice(i, 1);
          }
          continue;
        }

        const dist = m.pos.distanceTo(player.pos);
        if (dist > 68) {
          this.removeMob(m);
          this.mobs.splice(i, 1);
          continue;
        }

        if (m.attackCooldown > 0) m.attackCooldown -= dt;
        if (m.panicTimer > 0) m.panicTimer -= dt;

        // Взаимное расталкивание между игроком и мобом
        const minSpace = m.def.radius + player.width * 0.5;
        const dxP = m.pos.x - player.pos.x;
        const dzP = m.pos.z - player.pos.z;
        const horizDistP = Math.hypot(dxP, dzP);
        if (horizDistP < minSpace && horizDistP > 0.001 && Math.abs(m.pos.y - player.pos.y) < 1.5) {
          const push = (minSpace - horizDistP) * 4.5 * dt;
          m.vel.x += (dxP / horizDistP) * push * 10;
          m.vel.z += (dzP / horizDistP) * push * 10;
        }

        if ((m.type === "zombie" || m.type === "skeleton") && dayFactor > 0.78) {
          m.hp -= dt * 2.5;
          m.hurtTimer = 0.15;
          if (m.hp <= 0) {
            m.deadTimer = 0.35;
            continue;
          }
        }

        if (m.hurtTimer > 0) {
          m.hurtTimer -= dt;
          m.parts.meshes.forEach((mesh) => mesh.material.color.setHex(0xff3333));
        } else if (m.type === "creeper" && m.fuseTimer > 0) {
          const flash = Math.floor(m.fuseTimer * 12) % 2 === 0;
          m.parts.meshes.forEach((mesh) => mesh.material.color.setHex(flash ? 0xffffff : mesh.userData.baseColor));
          const s = 1 + (m.fuseTimer / 1.5) * 0.28;
          m.group.scale.set(s, 1 + (m.fuseTimer / 1.5) * 0.12, s);
        } else {
          m.parts.meshes.forEach((mesh) => mesh.material.color.setHex(mesh.userData.baseColor));
          m.group.scale.set(1, 1, 1);
        }

        let moveX = 0;
        let moveZ = 0;
        const canAggro = m.def.hostile && player.mode === "survival" && dist < 20;

        if (canAggro) {
          const dx = player.pos.x - m.pos.x;
          const dz = player.pos.z - m.pos.z;
          m.yaw = Math.atan2(dx, dz);

          if (m.type === "creeper") {
            if (dist < 2.7) {
              m.fuseTimer += dt;
              if (m.fuseTimer >= 1.5) {
                this.explodeAt(m.pos.x, m.pos.y + 0.8, m.pos.z, player);
                this.removeMob(m);
                this.mobs.splice(i, 1);
                continue;
              }
            } else {
              m.fuseTimer = Math.max(0, m.fuseTimer - dt * 2);
              moveX = Math.sin(m.yaw) * m.def.speed;
              moveZ = Math.cos(m.yaw) * m.def.speed;
            }
          } else if (m.type === "skeleton") {
            if (dist > 9.5) {
              moveX = Math.sin(m.yaw) * m.def.speed;
              moveZ = Math.cos(m.yaw) * m.def.speed;
            }
            if (m.attackCooldown <= 0 && dist < 18) {
              this.shootArrow(m.pos, player.pos);
              m.attackCooldown = 2.3;
            }
          } else {
            if (dist > 1.35) {
              moveX = Math.sin(m.yaw) * m.def.speed;
              moveZ = Math.cos(m.yaw) * m.def.speed;
            } else if (m.attackCooldown <= 0) {
              const kb = new THREE.Vector3(Math.sin(m.yaw), 0, Math.cos(m.yaw));
              player.takeDamage(m.def.dmg, kb);
              m.attackCooldown = 1.2;
            }
          }
        } else {
          m.wanderTimer -= dt;
          if (m.wanderTimer <= 0) {
            m.wanderTimer = 1.5 + Math.random() * 3.5;
            if (Math.random() < 0.65 || m.panicTimer > 0) {
              const a = Math.random() * Math.PI * 2;
              m.wanderDir.set(Math.sin(a), Math.cos(a));
              m.yaw = a;
            } else {
              m.wanderDir.set(0, 0);
            }
          }
          const spd = m.panicTimer > 0 ? m.def.speed * 1.7 : m.def.speed * 0.65;
          moveX = m.wanderDir.x * spd;
          moveZ = m.wanderDir.y * spd;
        }

        m.vel.x = m.vel.x * 0.8 + moveX * 0.2;
        m.vel.z = m.vel.z * 0.8 + moveZ * 0.2;

        // Плавание мобов в воде
        const inWater = this.world.getBlock(Math.floor(m.pos.x), Math.floor(m.pos.y + 0.4), Math.floor(m.pos.z)) === MC.BLOCK.WATER;
        if (inWater) {
          m.vel.y = 3.2;
          m.fallPeakY = m.pos.y;
        } else {
          m.vel.y -= 24.0 * dt;
        }

        const nx = m.pos.x + m.vel.x * dt;
        if (!this.collides(m, nx, m.pos.y, m.pos.z)) {
          m.pos.x = nx;
        } else if (m.onGround) {
          m.vel.y = 7.4;
          m.onGround = false;
        }

        const nz = m.pos.z + m.vel.z * dt;
        if (!this.collides(m, m.pos.x, m.pos.y, nz)) {
          m.pos.z = nz;
        } else if (m.onGround) {
          m.vel.y = 7.4;
          m.onGround = false;
        }

        const ny = m.pos.y + m.vel.y * dt;
        if (!this.collides(m, m.pos.x, ny, m.pos.z)) {
          m.pos.y = ny;
          if (m.vel.y > 0) m.fallPeakY = Math.max(m.fallPeakY, m.pos.y);
          m.onGround = false;
        } else {
          if (m.vel.y < 0) {
            const fallDist = m.fallPeakY - m.pos.y;
            if (fallDist > 3.6 && !inWater) {
              m.hp -= Math.floor(fallDist - 3);
              m.hurtTimer = 0.25;
              if (m.hp <= 0) {
                m.deadTimer = 0.35;
                this.dropMobLoot(m, player);
              }
            }
            m.onGround = true;
            m.fallPeakY = m.pos.y;
          }
          m.vel.y = 0;
        }

        const horizSpeed = Math.hypot(m.vel.x, m.vel.z);
        if (horizSpeed > 0.3) {
          m.animPhase += dt * horizSpeed * 3.5;
          const swing = Math.sin(m.animPhase) * 0.55;
          m.parts.legs.forEach((leg, idx) => {
            leg.rotation.x = idx % 2 === 0 ? swing : -swing;
          });
        } else {
          m.parts.legs.forEach((leg) => { leg.rotation.x = 0; });
        }

        m.group.position.copy(m.pos);
        m.group.rotation.y = m.yaw;
      }
    }
  }

  MC.MobManager = MobManager;
})(window.MC);
