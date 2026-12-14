window.MC = window.MC || {};

(function (MC) {
  const MOB_TYPES = {
    SHEEP:      { hostile: false, hp: 8,  speed: 2.3, color: 0xefefef, head: 0xd8c3b0, w: 0.7, h: 1.0, drops: [[MC.ITEM.RAW_MUTTON, 1, 2], [MC.BLOCK.WOOL_WHITE, 1, 1]] },
    COW:        { hostile: false, hp: 10, speed: 2.1, color: 0x5c3d28, head: 0x4a3120, w: 0.8, h: 1.2, drops: [[MC.ITEM.RAW_BEEF, 1, 3]] },
    PIG:        { hostile: false, hp: 10, speed: 2.4, color: 0xf09ea8, head: 0xe88b96, w: 0.7, h: 0.9, drops: [[MC.ITEM.RAW_MUTTON, 1, 2]] },
    VILLAGER:   { hostile: false, hp: 20, speed: 2.5, color: 0x6e472b, head: 0xc99674, w: 0.6, h: 1.8, drops: [[MC.ITEM.BREAD, 1, 2]] },
    IRON_GOLEM: { hostile: false, guardian: true, hp: 60, speed: 2.7, damage: 11, color: 0xd8d8d8, head: 0xc8c8c8, w: 1.1, h: 2.4, drops: [[MC.ITEM.IRON_INGOT, 3, 4]] },

    ZOMBIE:     { hostile: true,  hp: 20, speed: 3.1, damage: 3, sunBurn: true, color: 0x2b6b8c, head: 0x4b7d3b, w: 0.6, h: 1.8, drops: [[MC.ITEM.ROTTEN_FLESH, 1, 2]] },
    SKELETON:   { hostile: true,  hp: 20, speed: 2.8, damage: 3, ranged: true, sunBurn: true, color: 0xd4d4d4, head: 0xc2c2c2, w: 0.6, h: 1.8, drops: [[MC.ITEM.BONE, 1, 2], [MC.ITEM.ARROW, 1, 3]] },
    CREEPER:    { hostile: true,  hp: 20, speed: 3.0, creeper: true, color: 0x3b9e32, head: 0x47b53d, w: 0.6, h: 1.7, drops: [[MC.ITEM.GUNPOWDER, 1, 3]] },
    SPIDER:     { hostile: true,  hp: 16, speed: 3.9, damage: 2, color: 0x2e2626, head: 0x421414, w: 0.9, h: 0.8, drops: [[MC.ITEM.STRING, 1, 2]] }
  };

  class MobManager {
    constructor(scene, world) {
      this.scene = scene;
      this.world = world;
      this.mobs = [];
      this.arrows = [];
      this.spawnTimer = 0;
      this.onDrop = null;
    }

    createMesh(type) {
      const def = MOB_TYPES[type];
      const group = new THREE.Group();

      const bodyMat = new THREE.MeshLambertMaterial({ color: def.color });
      const headMat = new THREE.MeshLambertMaterial({ color: def.head });

      const bodyH = def.h * 0.62;
      const bodyGeo = new THREE.BoxGeometry(def.w, bodyH, def.w * 0.65);
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = def.h * 0.42;
      group.add(body);

      const headSize = def.w * 0.72;
      const headGeo = new THREE.BoxGeometry(headSize, headSize, headSize);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(0, def.h * 0.84, def.hostile && type === "SPIDER" ? 0.3 : 0);
      group.add(head);

      // Глаза
      const eyeMat = new THREE.MeshBasicMaterial({ color: def.hostile ? 0xff2222 : (def.guardian ? 0xffaa00 : 0x111111) });
      const eyeGeo = new THREE.BoxGeometry(headSize * 0.18, headSize * 0.14, 0.04);
      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(-headSize * 0.22, head.position.y, headSize * 0.51 + head.position.z);
      eyeR.position.set(headSize * 0.22, head.position.y, headSize * 0.51 + head.position.z);
      group.add(eyeL, eyeR);

      return { group, bodyMat, headMat };
    }

    spawnMob(type, x, y, z) {
      const def = MOB_TYPES[type];
      if (!def) return null;
      const { group, bodyMat, headMat } = this.createMesh(type);
      group.position.set(x, y, z);
      this.scene.add(group);

      const mob = {
        type,
        def,
        x, y, z,
        vx: 0, vy: 0, vz: 0,
        yaw: Math.random() * Math.PI * 2,
        hp: def.hp,
        maxHp: def.hp,
        hurtTimer: 0,
        attackCooldown: 0,
        fuseTimer: 0,
        panicTimer: 0,
        wanderTimer: 1 + Math.random() * 3,
        group,
        bodyMat,
        headMat
      };
      this.mobs.push(mob);
      return mob;
    }

    spawnArrow(x, y, z, vx, vy, vz, owner = "player", damage = 6) {
      const geo = new THREE.BoxGeometry(0.08, 0.08, 0.55);
      const mat = new THREE.MeshBasicMaterial({ color: 0x8c6239 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.arrows.push({ x, y, z, vx, vy, vz, owner, damage, life: 6, mesh });
    }

    damageMob(mob, amount, knockX = 0, knockZ = 0) {
      if (!mob || mob.hp <= 0) return;
      mob.hp -= amount;
      mob.hurtTimer = 0.28;
      mob.vx += knockX;
      mob.vz += knockZ;
      mob.vy = Math.max(mob.vy, 3.6);
      if (!mob.def.hostile && !mob.def.guardian) mob.panicTimer = 5.0;

      if (mob.hp <= 0) {
        if (this.onDrop && mob.def.drops) {
          for (const [itemId, minC, maxC] of mob.def.drops) {
            const count = minC + Math.floor(Math.random() * (maxC - minC + 1));
            if (count > 0) this.onDrop(mob.x, mob.y + 0.5, mob.z, itemId, count);
          }
        }
        this.removeMob(mob);
      }
    }

    removeMob(mob) {
      const idx = this.mobs.indexOf(mob);
      if (idx !== -1) this.mobs.splice(idx, 1);
      this.scene.remove(mob.group);
    }

    isSolidAt(x, y, z) {
      const id = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
      return Boolean(MC.BLOCK_DEF[id]?.solid);
    }

    moveEntity(m, dt) {
      m.vy -= 22 * dt;
      const r = m.def.w * 0.42;

      // X
      let nx = m.x + m.vx * dt;
      if (this.isSolidAt(nx - r, m.y + 0.2, m.z) || this.isSolidAt(nx + r, m.y + 0.2, m.z)) {
        if (!this.isSolidAt(nx - r, m.y + 1.15, m.z) && !this.isSolidAt(nx + r, m.y + 1.15, m.z)) {
          m.vy = Math.max(m.vy, 6.8); // Автопрыжок на 1 блок
        } else {
          nx = m.x;
        }
      }
      m.x = nx;

      // Z
      let nz = m.z + m.vz * dt;
      if (this.isSolidAt(m.x, m.y + 0.2, nz - r) || this.isSolidAt(m.x, m.y + 0.2, nz + r)) {
        if (!this.isSolidAt(m.x, m.y + 1.15, nz - r) && !this.isSolidAt(m.x, m.y + 1.15, nz + r)) {
          m.vy = Math.max(m.vy, 6.8);
        } else {
          nz = m.z;
        }
      }
      m.z = nz;

      // Y
      let ny = m.y + m.vy * dt;
      if (m.vy <= 0 && (this.isSolidAt(m.x - r, ny, m.z - r) || this.isSolidAt(m.x + r, ny, m.z + r))) {
        ny = Math.floor(ny) + 1;
        m.vy = 0;
      } else if (m.vy > 0 && this.isSolidAt(m.x, ny + m.def.h, m.z)) {
        m.vy = 0;
      }
      m.y = ny;

      // Плавание в воде
      const inWater = this.world.getBlock(Math.floor(m.x), Math.floor(m.y + 0.4), Math.floor(m.z)) === MC.BLOCK.WATER;
      if (inWater) m.vy = Math.max(m.vy, 2.8);

      m.vx *= 0.78;
      m.vz *= 0.78;
      m.group.position.set(m.x, m.y, m.z);
      m.group.rotation.y = m.yaw;
    }

    findSurfaceY(wx, wz) {
      for (let y = MC.WORLD_HEIGHT - 2; y > 1; y--) {
        const id = this.world.getBlock(wx, y, wz);
        if (MC.BLOCK_DEF[id]?.solid) return y + 1;
        if (id === MC.BLOCK.WATER) return -1;
      }
      return -1;
    }

    update(player, dt) {
      const isNight = this.world.timeOfDay > 0.52 && this.world.timeOfDay < 0.96;

      // Естественный спавн мобов вокруг игрока
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.mobs.length < 28) {
        this.spawnTimer = 3.2;
        const ang = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 20;
        const sx = Math.floor(player.x + Math.cos(ang) * dist);
        const sz = Math.floor(player.z + Math.sin(ang) * dist);
        const sy = this.findSurfaceY(sx, sz);

        if (sy > 2) {
          const r = Math.random();
          if (isNight) {
            const hostiles = ["ZOMBIE", "SKELETON", "CREEPER", "SPIDER"];
            this.spawnMob(hostiles[Math.floor(r * hostiles.length)], sx + 0.5, sy, sz + 0.5);
          } else {
            const passives = ["SHEEP", "COW", "PIG", "VILLAGER"];
            this.spawnMob(passives[Math.floor(r * passives.length)], sx + 0.5, sy, sz + 0.5);
          }
        }
      }

      // Обновление каждого моба
      for (let i = this.mobs.length - 1; i >= 0; i--) {
        const m = this.mobs[i];
        if (!m) continue;

        const distPlayer = Math.hypot(m.x - player.x, m.z - player.z);
        if (distPlayer > 68) {
          this.removeMob(m);
          continue;
        }

        if (m.hurtTimer > 0) {
          m.hurtTimer -= dt;
          m.bodyMat.emissive.setHex(0x881111);
          m.headMat.emissive.setHex(0x881111);
        } else {
          m.bodyMat.emissive.setHex(0x000000);
          m.headMat.emissive.setHex(0x000000);
        }

        if (m.attackCooldown > 0) m.attackCooldown -= dt;
        if (m.panicTimer > 0) m.panicTimer -= dt;

        // Горение нежити на дневном солнце
        if (m.def.sunBurn && !isNight) {
          let covered = false;
          for (let y = Math.floor(m.y + 1); y < MC.WORLD_HEIGHT; y++) {
            const bid = this.world.getBlock(Math.floor(m.x), y, Math.floor(m.z));
            if (bid !== MC.BLOCK.AIR) { covered = true; break; }
          }
          if (!covered) {
            m.hurtTimer = 0.2;
            m.hp -= 2.2 * dt;
            if (m.hp <= 0) { this.removeMob(m); continue; }
          }
        }

        // 1. Логика ВРАЖДЕБНЫХ мобов (атакуют игрока, жителей и мирных животных!)
        if (m.def.hostile) {
          let target = null;
          let bestDist = 18;

          // Проверяем игрока (в режиме Выживания)
          if (player.mode === "survival" && player.hp > 0 && distPlayer < bestDist) {
            bestDist = distPlayer;
            target = { isPlayer: true, x: player.x, y: player.y, z: player.z };
          }

          // Ищем ближайшего мирного моба или жителя!
          for (const other of this.mobs) {
            if (other === m || other.def.hostile) continue;
            const d = Math.hypot(other.x - m.x, other.z - m.z);
            if (d < bestDist) {
              bestDist = d;
              target = { isPlayer: false, mob: other, x: other.x, y: other.y, z: other.z };
            }
          }

          if (target) {
            const dx = target.x - m.x;
            const dz = target.z - m.z;
            const d = Math.hypot(dx, dz) || 0.001;
            m.yaw = Math.atan2(dx, dz);

            // Крипер шипит и взрывается
            if (m.def.creeper) {
              if (d < 2.4) {
                m.fuseTimer += dt;
                m.group.scale.setScalar(1 + Math.sin(m.fuseTimer * 25) * 0.08);
                if (m.fuseTimer >= 1.5) {
                  this.removeMob(m);
                  this.world.explode(m.x, m.y + 0.5, m.z, 3.0);
                  continue;
                }
              } else {
                m.fuseTimer = Math.max(0, m.fuseTimer - dt);
                m.group.scale.setScalar(1);
                m.vx += (dx / d) * m.def.speed * dt * 6;
                m.vz += (dz / d) * m.def.speed * dt * 6;
              }
            }
            // Скелет держит дистанцию и стреляет из лука
            else if (m.def.ranged) {
              if (d > 9) {
                m.vx += (dx / d) * m.def.speed * dt * 6;
                m.vz += (dz / d) * m.def.speed * dt * 6;
              }
              if (d < 15 && m.attackCooldown <= 0) {
                m.attackCooldown = 2.2;
                const dy = (target.y + 0.8) - (m.y + 1.3);
                this.spawnArrow(m.x, m.y + 1.3, m.z, (dx / d) * 18, (dy / d) * 18 + 2.2, (dz / d) * 18, "mob", m.def.damage);
              }
            }
            // Ближний бой (Зомби, Паук)
            else {
              if (d > 1.35) {
                m.vx += (dx / d) * m.def.speed * dt * 6;
                m.vz += (dz / d) * m.def.speed * dt * 6;
              } else if (m.attackCooldown <= 0) {
                m.attackCooldown = 1.1;
                if (target.isPlayer) {
                  player.takeDamage(m.def.damage, (dx / d) * 6, (dz / d) * 6);
                } else if (target.mob) {
                  const wasVillager = target.mob.type === "VILLAGER";
                  const vx = target.mob.x, vy = target.mob.y, vz = target.mob.z;
                  this.damageMob(target.mob, m.def.damage, (dx / d) * 5, (dz / d) * 5);
                  // Если зомби убил жителя — появляется новый зомби!
                  if (wasVillager && target.mob.hp <= 0 && m.type === "ZOMBIE") {
                    this.spawnMob("ZOMBIE", vx, vy, vz);
                  }
                }
              }
            }
          } else {
            this.wander(m, dt, 0.5);
          }
        }
        // 2. Железный голем — защищает жителей и мирных от врагов
        else if (m.def.guardian) {
          let enemy = null;
          let bestDist = 18;
          for (const other of this.mobs) {
            if (!other.def.hostile) continue;
            const d = Math.hypot(other.x - m.x, other.z - m.z);
            if (d < bestDist) { bestDist = d; enemy = other; }
          }
          if (enemy) {
            const dx = enemy.x - m.x, dz = enemy.z - m.z;
            const d = Math.hypot(dx, dz) || 0.001;
            m.yaw = Math.atan2(dx, dz);
            m.vx += (dx / d) * m.def.speed * dt * 6;
            m.vz += (dz / d) * m.def.speed * dt * 6;
            if (d < 2.1 && m.attackCooldown <= 0) {
              m.attackCooldown = 1.2;
              this.damageMob(enemy, m.def.damage, (dx / d) * 9, (dz / d) * 9);
              enemy.vy = 8.5;
            }
          } else {
            this.wander(m, dt, 0.45);
          }
        }
        // 3. Мирные животные и жители — убегают от ближайшего врага или в панике
        else {
          let threat = null;
          let minThreat = 9;
          for (const other of this.mobs) {
            if (!other.def.hostile) continue;
            const d = Math.hypot(other.x - m.x, other.z - m.z);
            if (d < minThreat) { minThreat = d; threat = other; }
          }
          if (threat) {
            const dx = m.x - threat.x, dz = m.z - threat.z;
            const d = Math.hypot(dx, dz) || 0.001;
            m.yaw = Math.atan2(dx, dz);
            m.vx += (dx / d) * m.def.speed * 1.45 * dt * 6;
            m.vz += (dz / d) * m.def.speed * 1.45 * dt * 6;
          } else if (m.panicTimer > 0) {
            this.wander(m, dt, 1.5);
          } else {
            this.wander(m, dt, 0.45);
          }
        }

        this.moveEntity(m, dt);
      }

      // Физика выпущенных стрел
      for (let i = this.arrows.length - 1; i >= 0; i--) {
        const a = this.arrows[i];
        a.life -= dt;
        a.vy -= 18 * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        a.z += a.vz * dt;
        a.mesh.position.set(a.x, a.y, a.z);
        a.mesh.lookAt(a.x + a.vx, a.y + a.vy, a.z + a.vz);

        let hit = false;
        if (this.isSolidAt(a.x, a.y, a.z) || a.life <= 0) {
          hit = true;
        } else {
          // Попадание по мобам
          for (const m of this.mobs) {
            if (a.owner === "mob" && m.def.hostile) continue;
            if (Math.abs(a.x - m.x) < m.def.w * 0.65 && Math.abs(a.z - m.z) < m.def.w * 0.65 && a.y >= m.y && a.y <= m.y + m.def.h) {
              this.damageMob(m, a.damage, a.vx * 0.25, a.vz * 0.25);
              hit = true;
              break;
            }
          }
          // Попадание по игроку от скелета
          if (!hit && a.owner === "mob" && player.mode === "survival") {
            if (Math.abs(a.x - player.x) < 0.5 && Math.abs(a.z - player.z) < 0.5 && a.y >= player.y && a.y <= player.y + 1.8) {
              player.takeDamage(a.damage, a.vx * 0.2, a.vz * 0.2);
              hit = true;
            }
          }
        }

        if (hit) {
          this.scene.remove(a.mesh);
          a.mesh.geometry.dispose();
          this.arrows.splice(i, 1);
        }
      }
    }

    wander(m, dt, mult) {
      m.wanderTimer -= dt;
      if (m.wanderTimer <= 0) {
        m.wanderTimer = 1.5 + Math.random() * 3.5;
        m.yaw += (Math.random() - 0.5) * 2.6;
        m.moving = Math.random() > 0.35;
      }
      if (m.moving || mult > 1) {
        m.vx += Math.sin(m.yaw) * m.def.speed * mult * dt * 6;
        m.vz += Math.cos(m.yaw) * m.def.speed * mult * dt * 6;
      }
    }

    raycastMob(origin, dir, maxDist = 4.2) {
      let best = null;
      let bestD = maxDist;
      for (const m of this.mobs) {
        const toM = new THREE.Vector3(m.x - origin.x, (m.y + m.def.h * 0.5) - origin.y, m.z - origin.z);
        const proj = toM.dot(dir);
        if (proj < 0 || proj > bestD) continue;
        const perp = toM.sub(dir.clone().multiplyScalar(proj)).length();
        if (perp < Math.max(0.55, m.def.w * 0.75)) {
          bestD = proj;
          best = m;
        }
      }
      return best;
    }
  }

  MC.MOB_TYPES = MOB_TYPES;
  MC.MobManager = MobManager;
})(window.MC);
