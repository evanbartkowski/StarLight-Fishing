import {
  HOLLOW_NAME,
  HOLLOW_FISH,
  HOLLOW_RELICS,
  HOLLOW_LORE,
  HOLLOW_MERCHANT,
  HOLLOW_EGG_SPECIES,
  HOLLOW_EVENTS,
} from "../../functions/shared/HollowCatalog.js";
import { specimenThumbnail } from "../ui/SpecimenArtwork.js";
import {
  beginHollowExpedition,
  endHollowExpedition,
  generateHollow,
  hollowRandom,
  hollowSeed,
  isHollowWater,
  findHollowPath,
  hollowSegmentClear,
  hollowEvent,
} from "../../functions/shared/HollowModel.js";
import { HollowRenderer } from "../rendering/HollowRenderer.js";
import { HollowAudio } from "../audio/HollowAudio.js";
import { Fish } from "../entities/Fish.js";
import {
  SANCTUARY_DECOR,
  SANCTUARY_BACKGROUNDS,
} from "../../functions/shared/SanctuaryCatalog.js";
import { sanctuaryPreview } from "../rendering/SanctuaryArtwork.js";
import { hollowBlockedCells } from "../../functions/shared/HollowModel.js";
import { createHollowLife, updateHollowLife, prepareHollowFish, hollowFishIntent,
  clamOpenness, hollowLifeReward, HOLLOW_LIFE_NAMES } from './HollowEcosystem.js';
import "../ui/Hollow.css";
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  add = (a, v) => {
    if (!a.includes(v)) a.push(v);
  };
const names = {
  ...HOLLOW_LIFE_NAMES,
  treasure: "Salt-sealed chest",
  crystal: "Living crystal deposit",
  relic: "An old keepsake",
  shrine: "Wishing shrine",
  mirror: "Celestial mirror",
  journal: "A water-worn notebook",
  merchant: "The Lampkeeper",
  egg: "A luminous egg",
  bottle: "A poem in glass",
  crack: "A breathing fissure",
  crystals: "Three singing stones",
  statue: "A weathered statue",
  relic_door: "The keeper’s door",
  spirit: "A lantern in the dark",
  celestial: "A sky without a surface",
};
const treasureNames = [
  "Ancient tide coins",
  "Amethyst cluster",
  "Moonstone pendant",
  "Petrified star coral",
  "Explorer’s silver compass",
  "Celestial fragment",
  "A drowned astronomer’s tablet",
  "Pearl-inlaid bracelet",
];
export class HollowController {
  constructor({ save, ui, hook, world, sound, onExit, onRecorded }) {
    Object.assign(this, { save, ui, hook, world, onExit, onRecorded });
    this.audio = new HollowAudio(sound);
    this.active = false;
    this.timer = 0;
    this.haul = [];
    this.tether = [];
    this.pointer = null;
    this.status = "";
    window.addEventListener("pagehide", () => this.persist());
    document.addEventListener("visibilitychange", () => {
      this.persist();
      this.audio.update(0);
    });
  }
  get state() {
    return this.save.data.hollow;
  }
  get trip() {
    return this.state.expedition;
  }
  level(id) {
    return this.save.getUpgradeLevel(id) || 0;
  }
  begin() {
    const trip = beginHollowExpedition(this.state, {
      sea: this.save.getCurrentSea(),
      hookDepth: Math.min(45, this.hook.maxDepthMeters || 45),
    });
    this.save.save();
    this.loadTrip();
    return trip;
  }
  spawnEntrance() {
    if (this.save.getCurrentSea() !== 1) return false;
    // Reuse the current expedition so repeating the command cannot reset claims.
    if (!this.trip) this.begin();
    this.trip.present = true;
    if (!this.active) this.loadTrip();
    this.save.save();
    return true;
  }
  loadTrip() {
    if (!this.trip?.present) {
      this.cave = null;
      this.renderer = null;
      this.loadedTrip = null;
      return;
    }
    if (this.loadedTrip === this.trip && this.cave && this.renderer) return;
    this.cave = generateHollow(this.trip.seed);
    this.renderer = new HollowRenderer(this.cave);
    this.loadedTrip = this.trip;
    this.rebuildBlocked();
  }
  rebuildBlocked() {
    this.blocked = hollowBlockedCells(this.cave, this.trip.opened);
  }
  reset() {
    this.active = false;
    this.audio.stop();
    this.root?.remove();
    this.enterButton?.remove();
    this.enterButton = null;
    document.body.classList.remove("hollow-exploring");
    this.cave = null;
    this.renderer = null;
    this.loadedTrip = null;
    this.entryFrame = null;
    this.fish = [];
    this.life = [];
    this.hazards = [];
    this.root = null;
    this.target = null;
  }
  resume() {
    this.reset();
    if (this.save.getCurrentSea() !== 1) return;
    this.loadTrip();
    if (this.trip?.inCave) this.enter(true);
  }
  end() {
    if (this.active) this.leave();
    endHollowExpedition(this.state);
    this.enterButton?.remove();
    this.enterButton = null;
    this.cave = null;
    this.renderer = null;
    this.entryFrame = null;
    this.fish = [];
    this.save.save();
  }
  outside(dt, gameState, w, cameraY) {
    if (
      !this.trip?.present ||
      this.save.getCurrentSea() !== 1 ||
      !["DESCENDING", "REELING"].includes(gameState)
    ) {
      this.enterButton?.remove();
      this.enterButton = null;
      return;
    }
    if (!this.cave) this.loadTrip();
    this.timer += dt / 1000;
    const mouth = {
        x: this.trip.xFraction * w,
        y: this.world.surfaceY + this.trip.depth * 15,
      },
      near = distance(this.hook, mouth) < 83;
    if (near && !this.enterButton) {
      const b = document.createElement("button");
      b.className = "hollow-enter";
      b.textContent = "Follow the light · E";
      b.onclick = () => this.enter();
      document.body.append(b);
      this.enterButton = b;
      this.audio.chime(329.63, 0.4);
    } else if (!near) {
      this.enterButton?.remove();
      this.enterButton = null;
    }
  }
  enter(resume = false) {
    if (this.active || !this.trip?.present) return;
    this.enterButton?.remove();
    this.enterButton = null;
    this.active = true;
    this.reveal =
      resume || globalThis.__starlightSettings?.reducedMotion ? 0 : 0.65;
    const source = document.querySelector("#game-canvas");
    if (this.reveal && source) {
      this.entryFrame = document.createElement("canvas");
      this.entryFrame.width = source.width;
      this.entryFrame.height = source.height;
      this.entryFrame.getContext("2d").drawImage(source, 0, 0);
    }
    this.trip.inCave = true;
    this.target = null;
    this.recalling = false;
    this.snag = 0;
    this.lastSave = 0;
    this.pathTime = 0;
    this.trip.outer ||= { x: this.hook.x, y: this.hook.y };
    this.player =
      this.trip.player &&
      isHollowWater(this.cave, this.trip.player.x, this.trip.player.y, 5)
        ? { ...this.trip.player }
        : { ...this.cave.start };
    this.tether = [{ ...this.cave.start }, this.player];
    this.seenCells = new Set(this.trip.mapCells || []);
    if (!this.trip.entered) {
      this.trip.entered = true;
      this.state.stats.visits++;
      this.trip.explored = ["entrance"];
      add(this.state.discoveredRooms, "entrance");
    }
    this.trip.haulIds ||= [];
    this.haul = this.hook.caughtItems;
    if (resume) {
      this.haul.length = 0;
      for (const id of this.trip.haulIds) {
        const inv = this.save.getInventory().find((i) => i.instanceId === id),
          meta = HOLLOW_FISH.find((f) => f.id === inv?.speciesId);
        if (!inv || !meta) continue;
        const f = new Fish(meta, this.hook.x, this.hook.y, {
          disableSpecialRolls: true,
        });
        Object.assign(f, inv);
        f.species = meta;
        f.hookTo(this.hook, this.haul.length);
        f._recordedInInventory = true;
        f.scale = f.scaleFactor || 1;
        this.haul.push(f);
      }
    }
    this.save.mutateAtomically(() => {
      for (const item of this.haul)
        if (!item._recordedInInventory && !this.save.isInventoryFull()) {
          const inv = this.save.addItemToInventory(item);
          if (inv) {
            this.save.recordCatchItem(item);
            this.onRecorded?.(item);
            item._recordedInInventory = true;
            item.inventoryRef = inv;
            add(this.trip.haulIds, inv.instanceId);
          }
        }
    });
    this.createPopulation();
    this.createHud();
    this.discoverRoom();
    this.audio.start();
    this.persist();
    this.save.checkAchievements();
  }
  createPopulation() {
    const cave = this.cave,
      rng = hollowRandom(hollowSeed(cave.seed, "population"));
    this.fish = [];
    for (const room of cave.rooms) {
      const pool = HOLLOW_FISH.filter(
        (s) =>
          s.hollowRoom ===
            (room.optional ? cave.rooms[room.deep].id : room.id) &&
          (!s.isMythic || cave.specialStar),
      );
      const weights = {
        common: 20,
        uncommon: 13,
        rare: 5,
        epic: 1.4,
        legendary: 0.22,
      };
      for (let index = 0; index < (room.optional ? 3 : 8); index++) {
        let species;
        if (index === 0 && room.id === "heart" && cave.specialStar)
          species = HOLLOW_FISH.find((f) => f.isMythic);
        else {
          const total = pool.reduce((sum, s) => sum + weights[s.rarity], 0);
          let roll = rng() * total;
          species =
            pool.find((s) => (roll -= weights[s.rarity]) <= 0) || pool[0];
        }
        if (!species) continue;
        let p = { x: room.x, y: room.y };
        for (let tries = 0; tries < 30; tries++) {
          const x = room.x + (rng() - 0.5) * room.rx * 1.5,
            y = room.y + (rng() - 0.5) * room.ry * 1.4;
          if (isHollowWater(cave, x, y, 10)) {
            p = { x, y };
            break;
          }
        }
        const size =
            Math.round(
              (species.sizeRange[0] +
                rng() * (species.sizeRange[1] - species.sizeRange[0])) *
                10,
            ) / 10,
          isShiny = rng() < 0.008,
          crown = rng() < 0.002 ? "silver" : null;
        const item = {
          speciesId: species.id,
          id: species.id,
          name: species.name,
          type: "fish",
          rarity: species.rarity,
          size,
          weight:
            Math.round(
              species.baseWeight *
                (size / ((species.sizeRange[0] + species.sizeRange[1]) / 2)) **
                  2 *
                100,
            ) / 100,
          value: Math.round(
            species.baseValue * (0.8 + rng() * 0.4) * (isShiny ? 2 : 1),
          ),
          isShiny,
          crown,
          isMythic: species.isMythic,
          primaryColor: species.primaryColor,
          finColor: species.finColor,
          lore: species.lore,
          scaleFactor: species.scaleFactor,
          zone: 1,
        };
        this.fish.push({
          ...p,
          home: { ...p },
          room: room.id,
          species,
          item,
          slot: `${room.id}:fish:${index}`,
          phase: rng() * 6,
          angle: rng() * 6,
          vx: rng() < 0.5 ? -1 : 1,
          artScale: Math.min(2, species.scaleFactor || 1),
        });
      }
    }
    for (const wave of HOLLOW_EVENTS)
      for (const id of wave.fish) {
        const species = HOLLOW_FISH.find((f) => f.id === "hollow_" + id);
        if (!species || (species.isMythic && !cave.specialStar)) continue;
        const room = cave.rooms.find((r) => r.id === species.hollowRoom);
        if (!room) continue;
        const base =
          this.fish.find((f) => f.species.id === species.id) ||
          this.fish.find((f) => f.room === room.id);
        if (!base) continue;
        this.fish.push({
          ...base,
          species,
          item: {
            ...base.item,
            id: species.id,
            speciesId: species.id,
            name: species.name,
            rarity: species.rarity,
            size:
              Math.round(
                ((species.sizeRange[0] + species.sizeRange[1]) / 2) * 10,
              ) / 10,
            weight: species.baseWeight,
            value: species.baseValue,
            isMythic: species.isMythic,
            isShiny: false,
            crown: null,
            primaryColor: species.primaryColor,
            finColor: species.finColor,
            lore: species.lore,
          },
          slot: `wave:${wave.id}:${species.id}`,
          wave: wave.id,
          home: { ...base.home },
          x: room.x,
          y: room.y,
          artScale: species.scaleFactor,
        });
      }
    this.life = createHollowLife(cave);
    for (const f of this.fish) prepareHollowFish(f,cave,this.life);
    this.hookSpeed = 0;
    this.hazards = cave.rooms
      .filter((r) => !r.optional && r.id !== "entrance")
      .flatMap((r, i) => [
        {
          id: `${r.id}:current`,
          kind: "current",
          x: r.x - 100,
          y: r.y + 40,
          phase: rng(),
          room: r.id,
        },
        {
          id: `${r.id}:danger`,
          kind: ["falling", "thorns", "collapse", "falling"][i],
          x: r.x + 85,
          y: r.y + 65,
          phase: rng(),
          room: r.id,
        },
      ]);
    const guideTarget =
      cave.gates.find((g) => g.id === "spirit") ||
      cave.nodes.find(
        (n) => n.kind === "treasure" && !this.trip.claimed.includes(n.id),
      ) ||
      cave.start;
    this.spirit = {
      x: this.player.x,
      y: this.player.y,
      target: guideTarget,
      path: [],
      progress: this.trip.spiritProgress || 0,
    };
  }
  createHud() {
    this.currentRoom = null;
    this.root?.remove();
    const root = document.createElement("div");
    root.className = "hollow-hud";
    root.innerHTML =
      '<div class="hollow-heading"><small>' +
      HOLLOW_NAME +
      '</small><strong></strong><p></p></div><div class="hollow-tools"><button data-stow hidden>Stow catches</button><button data-map>Field notes</button><button data-recall>Recall · R</button></div><div class="hollow-bottom"><span class="hollow-status" role="status" aria-live="polite"></span><button class="hollow-interact" hidden></button><span class="hollow-controls">WASD / arrows to guide · click or drag to follow · E to touch · R to return</span></div><div class="hollow-hover" hidden></div>';
    document.body.append(root);
    this.root = root;
    root.querySelector("[data-stow]").onclick = () => this.stowHaul();
    root.querySelector("[data-map]").onclick = () => this.journal();
    root.querySelector("[data-recall]").onclick = () => this.recall();
    root.querySelector(".hollow-interact").onclick = () => this.interact();
    document.body.classList.add("hollow-exploring");
  }
  persist() {
    if (!this.active || !this.trip) return;
    this.trip.player = { ...this.player };
    this.trip.spiritProgress = this.spirit?.progress || 0;
    this.save.save();
  }
  stowHaul() {
    this.save.mutateAtomically(() => {
      for (let i = this.haul.length - 1; i >= 0; i--) {
        const item = this.haul[i];
        if (!item._recordedInInventory) {
          if (this.save.isInventoryFull()) continue;
          const inv = this.save.addItemToInventory(item);
          if (!inv) continue;
          this.save.recordCatchItem(item);
          this.onRecorded?.(item);
          item._recordedInInventory = true;
          item.inventoryRef = inv;
        }
        this.haul.splice(i, 1);
      }
      this.trip.haulIds = this.haul
        .map((f) => f.inventoryRef?.instanceId)
        .filter(Boolean);
      this.hook.diveCombo = 0;
    });
    this.say(
      this.haul.length
        ? "The tackle box is full. These catches stay on the line."
        : "Your catches are safely stowed. The hook is free.",
    );
  }
  say(message) {
    this.status = message;
    this.statusUntil = this.trip.elapsed + 5;
    this.root
      ?.querySelector(".hollow-status")
      ?.replaceChildren(document.createTextNode(message));
  }
  roomAt(p) {
    return this.cave.rooms.find(
      (r) => ((p.x - r.x) / r.rx) ** 2 + ((p.y - r.y) / r.ry) ** 2 < 1,
    );
  }
  discoverRoom() {
    const room = this.roomAt(this.player);
    if (!room) return;
    if (!this.trip.explored.includes(room.id)) {
      add(this.trip.explored, room.id);
      add(this.state.discoveredRooms, room.id);
      this.state.stats.deepest = Math.max(this.state.stats.deepest, room.deep);
      if (room.id === "heart") add(this.state.unlocks, "hollow_grotto");
      this.persist();
      this.save.checkAchievements();
      this.audio.chime(220 + room.deep * 55, 0.6);
    }
    if (this.currentRoom !== room.id) {
      this.currentRoom = room.id;
      const heading = this.root?.querySelector(".hollow-heading");
      if (heading) {
        heading.querySelector("strong").textContent = room.name;
        heading.querySelector("p").textContent =
          room.description || "The water carries a different kind of silence.";
      }
    }
  }
  lockedRoom(p) {
    return this.cave.rooms.find(
      (r) =>
        r.optional &&
        !this.trip.opened.includes(r.id) &&
        ((p.x - r.x) / (r.rx + 6)) ** 2 + ((p.y - r.y) / (r.ry + 6)) ** 2 < 1,
    );
  }
  water(p, r = 7) {
    return isHollowWater(this.cave, p.x, p.y, r) && !this.lockedRoom(p);
  }
  navigate(to) {
    if (!to || !this.water(to, 4)) return false;
    const path = findHollowPath(this.cave, this.player, to, this.blocked);
    if (!path.length) return false;
    this.target = { ...to };
    this.route = path.slice(1);
    return true;
  }
  pointerAt(x, y, pressed = false) {
    if (!this.active) return;
    const cam = this.renderer.camera,
      p = { x: x / cam.zoom + cam.x, y: y / cam.zoom + cam.y };
    this.pointer = { ...p, sx: x, sy: y };
    if (pressed && !this.ui.activeModal && !this.recalling) {
      this.navigate(p);
      if (
        this.nearest &&
        distance(p, this.nearest) < 38 &&
        distance(this.player, this.nearest) < 90
      )
        this.interact();
    }
  }
  key(k) {
    if (!this.active) {
      if (k === "e" && this.enterButton) this.enter();
      return false;
    }
    if (["r", "escape"].includes(k)) {
      this.recall();
      return true;
    }
    if (["e", " "].includes(k)) {
      this.interact();
      return true;
    }
    if (k === "m") {
      this.journal();
      return true;
    }
    return true;
  }
  recall() {
    if (!this.active) return;
    this.recalling = true;
    this.snag = 0;
    this.target = null;
    this.route = findHollowPath(
      this.cave,
      this.player,
      this.cave.start,
      this.blocked,
    ).slice(1);
    this.say("The line remembers the way home.");
    if (!this.route.length) this.leave();
  }
  leave() {
    if (!this.active) return;
    this.trip.player = { ...this.cave.start };
    this.trip.inCave = false;
    this.active = false;
    this.root?.remove();
    this.root = null;
    document.body.classList.remove("hollow-exploring");
    this.audio.stop();
    const p = this.trip.outer;
    this.hook.x = this.trip.xFraction * this.world.worldWidth;
    this.hook.y = this.world.surfaceY + this.trip.depth * 15;
    this.hook.prevX = this.hook.x;
    this.hook.prevY = this.hook.y;
    this.hook.state = "DESCENDING";
    this.hook.startReel();
    this.save.save();
    this.onExit?.();
  }
  hazardPhase(h) {
    return (this.trip.elapsed / (h.kind === "vent" ? 13 : 18) + h.phase) % 1;
  }
  depositReady(n) {
    return (
      n.kind !== "crystal" ||
      this.trip.elapsed >= (this.trip.deposits[n.id]?.next || 0)
    );
  }
  nearestObject() {
    let best = null,
      range = 83;
    for (const n of [...this.cave.nodes, ...(this.life || []).filter(n=>['clam','crevice'].includes(n.kind))]) {
      const room = this.cave.rooms.find((r) => r.id === n.room);
      if (room?.optional && !this.trip.opened.includes(room.id)) continue;
      if (
        this.trip.claimed.includes(n.id) &&
        ![
          "crystal",
          "shrine",
          "mirror",
          "merchant",
          "journal",
          "bottle",
        ].includes(n.kind)
      )
        continue;
      if (!this.depositReady(n)) continue;
      const d = distance(n, this.player);
      if (d < range) {
        best = n;
        range = d;
      }
    }
    for (const gate of this.cave.gates) {
      if (this.trip.opened.includes(gate.id)) continue;
      const room = this.cave.rooms.find((r) => r.id === gate.id);
      const d = distance(gate, this.player),
        edge =
          Math.abs(
            Math.sqrt(
              ((this.player.x - room.x) / room.rx) ** 2 +
                ((this.player.y - room.y) / room.ry) ** 2,
            ) - 1,
          ) * Math.min(room.rx, room.ry);
      if (d < 95 || (edge < 55 && distance(this.player, room) < room.rx + 80)) {
        const p = { ...gate, kind: "gate" };
        if (Math.min(d, edge) < range) {
          best = p;
          range = Math.min(d, edge);
        }
      }
    }
    return best;
  }
  update(dt, keys = {}) {
    if (!this.active) return;
    const sec = dt / 1000;
    this.audio.update(sec);
    if (this.ui.activeModal) return;
    this.trip.elapsed += sec;
    this.reveal = Math.max(0, (this.reveal || 0) - sec);
    this.event = hollowEvent(this.cave, this.trip.elapsed);
    this.lastSave += sec;
    this.pathTime += sec;
    this.snag = Math.max(0, this.snag - sec);
    this.hitCooldown = Math.max(0, (this.hitCooldown || 0) - sec);
    let dx =
        Number(!!(keys.d || keys.arrowright)) -
        Number(!!(keys.a || keys.arrowleft)),
      dy =
        Number(!!(keys.s || keys.arrowdown)) -
        Number(!!(keys.w || keys.arrowup));
    if (!this.recalling && (dx || dy)) {
      this.target = null;
      this.route = [];
    } else if (this.route?.length) {
      const to = this.route[0],
        d = distance(to, this.player);
      if (d < 12) {
        this.route.shift();
      } else {
        dx = (to.x - this.player.x) / d;
        dy = (to.y - this.player.y) / d;
      }
    } else if (this.recalling) {
      this.leave();
      return;
    }
    const l = Math.hypot(dx, dy);
    if (l > 1) {
      dx /= l;
      dy /= l;
    }
    const current =
        this.event?.id === "moon"
          ? null
          : this.hazards.find(
              (h) => h.kind === "current" && distance(h, this.player) < 85,
            ),
      speed =
        (this.recalling ? 260 : 150 + this.level("hollowReel") * 22) *
        (this.snag > 0 ? 0.35 : 1);
    let vx = dx * speed,
      vy = dy * speed;
    const environment = updateHollowLife(this.life, {player:this.player,time:this.trip.elapsed,dt:sec,
      recalling:this.recalling,water:p=>this.water(p)});
    if (!this.recalling) {
      vx += environment.vx; vy += environment.vy;
      this.snag = Math.max(this.snag,environment.snag / (1 + this.level('hollowPressure') * .3));
      if (environment.message) this.say(environment.message);
    }
    if (current && !this.recalling)
      vx +=
        Math.max(24,90 - this.level("hollowReel") * 16) * (current.phase < 0.5 ? -1 : 1);
    if (this.currentRoom === "celestial" && !this.recalling)
      vy += Math.sin(this.trip.elapsed * 0.7) * 12;
    if (environment.held && !this.recalling) vx = vy = 0;
    this.trackCurrents(dx, current);
    const previous = { ...this.player };
    for (let i = 0; i < 3; i++) {
      const p = { x: this.player.x + (vx * sec) / 3, y: this.player.y };
      if (
        this.recalling ? isHollowWater(this.cave, p.x, p.y, 3) : this.water(p)
      )
        this.player.x = p.x;
      const q = { x: this.player.x, y: this.player.y + (vy * sec) / 3 };
      if (
        this.recalling ? isHollowWater(this.cave, q.x, q.y, 3) : this.water(q)
      )
        this.player.y = q.y;
    }
    if (l && distance(previous, this.player) < 0.1 && !this.recalling) {
      if (!this.bumped) {
        this.snag = 1.7 / (1 + this.level("hollowLine"));
        this.say("Stone catches the braid. Ease away or recall.");
        this.bumped = true;
      }
    } else this.bumped = false;
    if (
      this.recalling &&
      distance(previous, this.player) < 0.1 &&
      this.route?.length
    ) {
      this.route = findHollowPath(
        this.cave,
        this.player,
        this.cave.start,
        this.blocked,
      ).slice(1);
      if (this.route.length && distance(this.player, this.route[0]) < 35) {
        this.player = { ...this.route.shift() };
      }
    }
    this.discoverRoom();
    this.hookSpeed = distance(previous,this.player) / Math.max(sec,.001);
    this.updateFish(sec);
    this.updateSpirit(sec);
    for (const h of this.hazards)
      if (
        h.kind !== "current" &&
        distance(h, this.player) < (h.kind === "thorns" ? 28 : 34) &&
        this.hazardPhase(h) > 0.9 &&
        !this.hitCooldown &&
        !this.recalling &&
        this.event?.id !== "moon"
      ) {
        this.hitCooldown = 3;
        this.snag = 2 / (1 + this.level("hollowPressure"));
        this.hook.tookDamage = true;
        this.say(
          h.kind === "vent"
            ? "A warm surge rocks the line."
            : "Stone shifts. The braid holds.",
        );
        this.audio.chime(65, 0.6);
        this.player = { ...previous };
      }
    if (this.pathTime > 0.35) {
      this.pathTime = 0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const x = Math.floor(this.player.x / 32) + dx,
            y = Math.floor(this.player.y / 32) + dy;
          if (this.water({ x: (x + 0.5) * 32, y: (y + 0.5) * 32 }, 0))
            this.seenCells.add(String(y * this.cave.cols + x));
        }
      this.trip.mapCells = [...this.seenCells];
      const path = findHollowPath(this.cave, this.cave.start, this.player);
      this.tether = this.simplify(path);
      this.nearest = this.nearestObject();
      this.root.querySelector("[data-stow]").hidden = !this.haul.length;
      const button = this.root.querySelector(".hollow-interact");
      button.hidden = !this.nearest || this.recalling;
      button.textContent = this.nearest
        ? `${names[this.nearest.kind === "gate" ? this.nearest.id : this.nearest.kind]}${this.nearest.kind==='clam'?(clamOpenness(this.nearest,this.trip.elapsed)>.75?' · open':' · wait for opening'):''} · E`
        : "";
      this.root.querySelector(".hollow-controls").textContent = this.recalling
        ? "Following the line back to open water…"
        : `${this.haul.length} / ${this.hook.capacity} on the line · WASD / arrows · tap to guide · E touch · R recall`;
      if (this.trip.elapsed > this.statusUntil) {
        this.root.querySelector(".hollow-status").textContent = this.event
          ? this.event.name + " · " + this.eventAtmosphere()
          : "";
      }
      this.hover();
    }
    if (this.life.some(n=>n.kind==='guardian'&&n.awareness>.4) && !this.state.stats.guardian) {
      this.state.stats.guardian = 1;
      add(this.state.lore, "guardian");
      this.audio.chime(49, 0.35);
    }
    if (this.lastSave > 2) {
      this.lastSave = 0;
      this.persist();
    }
  }
  updateFish(sec) {
    const time=this.trip.elapsed;
    const population=this.fish.filter(f=>!this.trip.fishClaimed.includes(f.slot)&&
      (!f.wave||f.wave===this.event?.id)&&!this.lockedRoom(f));
    let pathBudget=3;
    for(const f of population) {
      const intent=hollowFishIntent(f,{fish:population,life:this.life,player:this.player,
        hookSpeed:this.hookSpeed,time,dt:sec,visible:(a,b)=>hollowSegmentClear(this.cave,a,b,5)});
      f.activity=intent.state;f.opacity=intent.opacity;f.catchable=intent.catchable;
      if(intent.teleport&&this.water(intent.teleport,7)) {
        Object.assign(f,intent.teleport);f.home={...intent.teleport};f.swimPath=[];
      }
      if(!f.catchable&&f.opacity===0) continue;
      let to=intent.target;
      const b=f.species.behavior,lure=this.level(b==='echo'?'echoLure':b==='lure'?'crystalLure':'hollowLantern');
      if(lure&&['light','lure','echo'].includes(b)&&distance(f,this.player)<100+lure*55&&
        intent.state==='wandering'&&hollowSegmentClear(this.cave,f,this.player,5)) to=this.player;
      if(!this.water(to,7)) to=f.home;
      if(!hollowSegmentClear(this.cave,f,to,7)) {
        if(pathBudget>0&&time>=(f.nextPathAt||0)) {
          f.swimPath=findHollowPath(this.cave,f,to,this.blocked).slice(1);
          f.nextPathAt=time+.8+(f.phase%1)*.3;pathBudget--;
        }
        if(f.swimPath?.length) {
          if(distance(f,f.swimPath[0])<Math.max(12,intent.speed*sec)) f.swimPath.shift();
          to=f.swimPath?.[0]||f.home;
        } else to=f.home;
      } else f.swimPath=[];
      const d=distance(f,to),v=intent.speed*(this.event?.id==='migration'?1.3:1),step=Math.min(d,v*sec);
      if(d>2) {
        const before={x:f.x,y:f.y},next={x:f.x+(to.x-f.x)/d*step,y:f.y+(to.y-f.y)/d*step};
        if(this.water(next,7)) Object.assign(f,next);
        else {
          if(this.water({x:next.x,y:f.y},7)) f.x=next.x;
          if(this.water({x:f.x,y:next.y},7)) f.y=next.y;
        }
        f.vx=f.x-before.x||f.vx;f.angle=Math.atan2(to.y-f.y,to.x-f.x);
        f.stuckFor=distance(f,before)<.02?(f.stuckFor||0)+sec:0;
        if(f.stuckFor>2) {f.home={x:f.x,y:f.y};f.nextPathAt=0;f.stuckFor=0;}
      }
      if(f.catchable&&!f.disguised&&distance(f,this.player)<(this.state.wishLuckUntil>Date.now()?34:24)&&!this.recalling)
        this.catchFish(f);
    }
  }
  simplify(path) {
    if (path.length < 3) return path;
    const result = [path[0]];
    let i = 0;
    while (i < path.length - 1) {
      let j = Math.min(i + 30, path.length - 1);
      while (j > i + 1 && !hollowSegmentClear(this.cave, path[i], path[j], 3))
        j--;
      result.push(path[j]);
      i = j;
    }
    return result;
  }
  trackCurrents(dx, current) {
    if (this.recalling) return;
    for (const h of this.hazards.filter((h) => h.kind === "current")) {
      const d = distance(h, this.player),
        record = (this.trip.hazards[h.id] ||= {});
      if (current === h && !record.side) {
        record.side = Math.sign(this.player.x - h.x) || 1;
        record.resisted = false;
      }
      if (current === h && dx * (h.phase < 0.5 ? -1 : 1) < 0)
        record.resisted = true;
      if (d > 96 && record.side) {
        if (
          record.resisted &&
          Math.sign(this.player.x - h.x) !== record.side &&
          !record.completed
        ) {
          record.completed = true;
          this.state.stats.currents++;
          this.save.checkAchievements();
          this.persist();
        }
        record.side = 0;
        record.resisted = false;
      }
    }
  }
  updateSpirit(sec) {
    const s = this.spirit;
    if (!s) return;
    const d = distance(s, this.player);
    if (d < 150) {
      s.progress += sec;
      this.trip.spiritProgress = s.progress;
      if (!s.path.length)
        s.path = findHollowPath(this.cave, s, s.target).slice(1);
      if (s.path.length) {
        const to = s.path[0],
          dd = distance(s, to);
        if (dd < 8) s.path.shift();
        else {
          const speed = 25;
          s.x += ((to.x - s.x) / dd) * speed * sec;
          s.y += ((to.y - s.y) / dd) * speed * sec;
        }
      }
      if (
        distance(s, s.target) < 60 &&
        s.progress > 15 &&
        this.cave.gates.some((g) => g.id === "spirit") &&
        !this.trip.opened.includes("spirit")
      )
        this.openGate("spirit");
    }
  }
  eventAtmosphere() {
    return (
      {
        bloom: "Crystal veins awaken.",
        ghost: "Pale shapes drift through the stillness.",
        starlight: "Silver dust falls upwards.",
        tremor: "A low note moves through the stone.",
        moon: "Even the small currents grow quiet.",
        migration: "The passage fills with travelers.",
      }[this.event?.id] || ""
    );
  }
  catchFish(entry) {
    if (this.haul.length >= this.hook.capacity || this.save.isInventoryFull())
      return;
    let inv;
    this.save.mutateAtomically(() => {
      if (this.trip.fishClaimed.includes(entry.slot)) return;
      const canonical = this.save.createInventoryItem(entry.item);
      canonical.instanceId = `hollow_${this.trip.seed}_${entry.slot}`;
      inv = this.save.addItemToInventory(canonical);
      if (!inv) return;
      add(this.trip.fishClaimed, entry.slot);
      add(this.trip.haulIds, inv.instanceId);
      add(this.state.fishCaught, entry.species.id);
      this.save.recordCatchItem({ ...entry.item, species: entry.species });
      this.onRecorded?.({ ...entry.item, species: entry.species });
      this.save.checkAchievements();
    });
    if (!inv) return;
    const f = new Fish(entry.species, this.hook.x, this.hook.y, {
      disableSpecialRolls: true,
    });
    Object.assign(f, entry.item);
    f.isAberration = false;
    f.isCloudkissed = false;
    f.species = entry.species;
    f.inventoryRef = inv;
    f.scale = entry.artScale;
    f._recordedInInventory = true;
    f.hookTo(this.hook, this.haul.length);
    this.haul.push(f);
    this.hook.diveCombo = (this.hook.diveCombo || 0) + 1;
    this.say(entry.species.name + " settles onto the line.");
    this.audio.chime(entry.species.rarity === "common" ? 392 : 659, 0.8);
  }
  interact() {
    if (!this.active || this.ui.activeModal || this.recalling) return;
    this.nearest = this.nearestObject();
    const n = this.nearest;
    if (!n) return;
    if (n.kind === 'clam' || n.kind === 'crevice') {
      if(n.kind==='clam'&&clamOpenness(n,this.trip.elapsed)<.75) {
        this.say('The clam closes over its prize. Wait for the shell to open wide.');
        return;
      }
      if(this.trip.claimed.includes(n.id)) return;
      if(this.save.isInventoryFull()) {this.say('Your tackle box is full. The treasure can wait.');return;}
      let claimed=false;
      const reward=hollowLifeReward(n);
      this.save.mutateAtomically(()=>{
        if(this.trip.claimed.includes(n.id)) return;
        const item=this.save.createInventoryItem(reward);
        item.instanceId=`hollow_${this.trip.seed}_${n.id}`;
        if(!this.save.addItemToInventory(item)) return;
        add(this.trip.claimed,n.id);this.state.stats.treasures++;
        this.save.recordCatchItem(item);this.onRecorded?.(item);claimed=true;
      });
      if(claimed) {this.say(reward.name+' kept in your tackle box.');this.audio.chime(587,.8);}
      return;
    }
    if (n.kind === "gate") {
      this.touchGate(n);
      return;
    }
    if (n.kind === "merchant") {
      this.merchant();
      return;
    }
    if (n.kind === "mirror") {
      add(this.state.lore, "mirror");
      this.showLore("mirror");
      return;
    }
    if (n.kind === "journal") {
      add(this.state.lore, "grandfather");
      this.showLore("grandfather");
      return;
    }
    if (n.kind === "bottle") {
      add(this.state.lore, "bottle");
      this.showLore("bottle");
      return;
    }
    if (n.kind === "shrine") {
      this.wish();
      return;
    }
    if (n.kind === "crystal") {
      this.harvest(n);
      return;
    }
    if (this.trip.claimed.includes(n.id)) return;
    if (n.kind === "relic") {
      const r = HOLLOW_RELICS.find((r) => r.room === n.relic);
      this.save.mutateAtomically(() => {
        add(this.trip.claimed, n.id);
        add(this.state.relics, r.id);
        add(this.state.lore, r.id);
        if (this.state.relics.length === 5) {
          add(this.state.unlocks, "hollow_keeper_statue");
          add(this.state.unlocks, "hollow_memory_shrine");
        }
        this.save.checkAchievements();
      });
      this.showText(r.name, r.text);
      return;
    }
    if (n.kind === "egg") {
      this.save.mutateAtomically(() => {
        add(this.trip.claimed, n.id);
        const rng = hollowRandom(n.seed);
        this.state.eggs.push({
          id: `hollow_egg_${this.trip.seed}`,
          speciesId:
            HOLLOW_EGG_SPECIES[Math.floor(rng() * HOLLOW_EGG_SPECIES.length)],
          seconds: 0,
          hatched: false,
        });
        this.state.stats.eggs++;
      });
      this.say("A living light. It will wake in the aquarium.");
      return;
    }
    if (n.kind === "treasure") {
      if (this.save.isInventoryFull()) {
        this.say("Your tackle box is full. The chest can wait.");
        return;
      }
      const rng = hollowRandom(n.seed),
        index = Math.floor(rng() * treasureNames.length);
      this.save.mutateAtomically(() => {
        if (this.trip.claimed.includes(n.id)) return;
        const item = this.save.createInventoryItem({
          id: `hollow_treasure_${index}`,
          name: treasureNames[index],
          isTreasure: true,
          category: "treasure",
          rarity: index > 4 ? "rare" : "uncommon",
          value: 18 + Math.floor(rng() * 35),
          lore: "Recovered beneath the first sea.",
        });
        item.instanceId = `hollow_${this.trip.seed}_${n.id}`;
        if (!this.save.addItemToInventory(item)) return;
        this.save.recordCatchItem({ ...item, isTreasure: true });
        this.onRecorded?.({ ...item, isTreasure: true });
        add(this.trip.claimed, n.id);
        this.state.stats.treasures++;
        if (index === 5) this.state.fragments++;
      });
      this.say(treasureNames[index] + " kept in your tackle box.");
      this.audio.chime(523, 0.7);
    }
  }
  harvest(n) {
    if (!this.depositReady(n)) return;
    const record = this.trip.deposits[n.id] || { count: 0, next: 0 };
    const rng = hollowRandom(hollowSeed(n.seed, record.count));
    const gem =
      rng() < 0.035 &&
      Object.values(this.trip.deposits).reduce((s, d) => s + (d.gems || 0), 0) <
        2;
    this.save.mutateAtomically(() => {
      this.trip.deposits[n.id] = {
        count: record.count + 1,
        next: this.trip.elapsed + (this.event?.id === "bloom" ? 60 : 120),
        gems: (record.gems || 0) + (gem ? 1 : 0),
      };
      add(this.state.crystals, n.crystal);
      this.state.stats.crystals++;
      if (record.count === 0) this.state.fragments++;
      this.save.addCoins(4 + Math.floor(rng() * 6));
      if (gem) this.save.addGems(1);
      if (this.state.crystals.length === 3)
        add(this.state.unlocks, "hollow_crystal_garden");
      this.save.checkAchievements();
    });
    this.say(
      gem
        ? "A small star-gem rests within the crystal."
        : n.crystal[0].toUpperCase() +
            n.crystal.slice(1) +
            " gathered. A faint glow remains.",
    );
    this.audio.chime(n.crystal === "amethyst" ? 493.88 : 587.33, 0.65);
  }
  touchGate(g) {
    const id = g.id;
    if (id === "crystals") {
      this.crystalPuzzle();
      return;
    }
    if (id === "relic_door" && this.state.relics.length < 3) {
      this.say("Three empty shapes wait in the stone.");
      return;
    }
    if (id === "spirit") {
      this.say("A pale fish waits for someone to follow.");
      return;
    }
    if (id === "celestial" && !["starlight", "moon"].includes(this.event?.id)) {
      this.say("Beyond the stone, the stars have not yet risen.");
      return;
    }
    this.openGate(id);
  }
  openGate(id) {
    if (this.trip.opened.includes(id)) return;
    this.save.mutateAtomically(() => {
      add(this.trip.opened, id);
      add(this.state.secrets, id);
      this.save.checkAchievements();
    });
    this.rebuildBlocked();
    this.say("A little more of the dark becomes water.");
    this.audio.chime(349.23, 0.8);
  }
  crystalPuzzle() {
    const order = this.cave.puzzleOrder,
      progress = this.trip.puzzle.length;
    this.showText(
      "The threefold echo",
      "In the rock, three veins answer one another. A low blue note, a violet breath, a fading amber chime.",
      `<div class="hollow-crystal-clue" aria-label="The veins pulse in a repeating sequence"><svg viewBox="0 0 300 44" role="img" aria-label="${order.map((i) => ["Blue", "Violet", "Amber"][i]).join(", ")}">${order.map((n, i) => `<circle cx="${50 + i * 100}" cy="22" r="8" fill="${["#74dce9", "#bca1e8", "#e2cb95"][n]}"/><path d="M${60 + i * 100} 22h65" stroke="#819cb633"/>`).join("")}</svg></div><div class="hollow-collection">${["Blue", "Violet", "Amber"].map((v, i) => `<button data-tone="${i}" style="color:${["#74dce9", "#bca1e8", "#e2cb95"][i]}">${v} stone</button>`).join("")}</div><p id="hollow-tone-status">${progress ? "A note still lingers." : "The stones are listening."}</p>`,
    );
    document.querySelectorAll("[data-tone]").forEach(
      (b) =>
        (b.onclick = () => {
          const n = Number(b.dataset.tone);
          this.audio.chime([261.63, 329.63, 392][n], 0.8);
          if (n === order[this.trip.puzzle.length]) this.trip.puzzle.push(n);
          else this.trip.puzzle = [];
          this.save.save();
          document.querySelector("#hollow-tone-status").textContent = this.trip
            .puzzle.length
            ? "The stone holds the echo."
            : "The echo fades. The veins begin again.";
          if (this.trip.puzzle.length === 3) {
            this.ui.closeModal();
            this.openGate("crystals");
          }
        }),
    );
  }
  wish() {
    this.showText(
      "The quiet wishing well",
      "An old inscription reads: “Give only what you can let go.”",
      `<p>Offer 75 gold. The well remembers one offering each day.</p><button id="hollow-wish">Leave an offering</button>`,
    );
    document.querySelector("#hollow-wish").onclick = async () => {
      const { offerHollowWish } = await import(
        "../../functions/shared/HollowModel.js"
      );
      let gift;
      this.save.mutateAtomically(() => {
        gift = offerHollowWish(this.state, this.save.data);
        if (gift?.kind === "message") add(this.state.lore, "mirror");
        if (gift?.kind === "item") {
          if (!this.save.isInventoryFull()) {
            this.save.addItemToInventory({
              instanceId: `hollow_wish_${this.state.lastWishDay}`,
              id: gift.id,
              name: gift.name,
              type: "trinket",
              value: gift.value,
              rarity: "rare",
            });
          } else {
            this.save.addCoins(gift.value);
          }
        }
      });
      document.querySelector("#hollow-wish").disabled = true;
      this.showText(
        "The quiet wishing well",
        !gift
          ? "The water is still. Another offering must wait, or your purse is too light."
          : gift.kind === "luck"
            ? "For a while, every small light seems closer."
            : gift.kind === "item"
              ? "A pearl rises from the water. It carries the warmth of someone else’s wish."
              : HOLLOW_LORE.find((l) => l.id === "mirror").lines.join("\n"),
      );
    };
  }
  merchant() {
    const h = this.state;
    this.showText(
      "The Lampkeeper",
      "“Nothing is lost down here. Some things are simply waiting for a different pair of hands.”",
      `<p>${h.fragments} crystal fragments · ${this.save.data.coins} gold</p><div class="hollow-collection">${HOLLOW_MERCHANT.map((o) => `<div class="hollow-entry"><strong>${o.name}</strong><small>${o.coins} gold · ${o.fragments} fragments</small><p><button data-hollow-buy="${o.id}" ${h.unlocks.includes(o.id) || (o.kind === "upgrade" && this.level(o.upgrade) > 0) ? "disabled" : ""}>Trade</button></p></div>`).join("")}</div>`,
    );
    document.querySelectorAll("[data-hollow-buy]").forEach(
      (b) =>
        (b.onclick = () => {
          const o = HOLLOW_MERCHANT.find((o) => o.id === b.dataset.hollowBuy);
          if (this.save.data.coins < o.coins || h.fragments < o.fragments) {
            this.ui.showToast(
              "The Lampkeeper waits. Bring gold and crystal fragments.",
            );
            return;
          }
          if (o.kind === 'trinket' && this.save.isInventoryFull()) {
            this.ui.showToast('Your tackle box is full. Make room before trading for the lantern.');
            return;
          }
          this.save.mutateAtomically(() => {
            if (h.unlocks.includes(o.id)) return;
            this.save.data.coins -= o.coins;
            h.fragments -= o.fragments;
            add(h.unlocks, o.id);
            if (o.kind === "upgrade")
              this.save.data.upgrades[o.upgrade] = Math.max(
                1,
                this.level(o.upgrade),
              );
            if (o.kind === "trinket") {
              this.save.addItemToInventory({
                instanceId: "hollow_lampkeeper_lantern",
                id: o.id,
                speciesId: o.id,
                type: "trinket",
                name: o.name,
                rarity: "rare",
                value: 160,
                isLocked: true,
                lore: "A tiny lantern whose flame brightens near the Hollow.",
              });
              add(h.unlocks, "hollow_lantern_aura");
            }
            if (SANCTUARY_DECOR[o.id] && this.save.data.sanctuary)
              this.save.data.sanctuary.ownedDecor[o.id] = 1;
          });
          this.merchant();
        }),
    );
  }
  showText(title, text, extra = "") {
    this.ui.activeModal = "hollow";
    this.ui.openModal(
      title,
      `<article class="hollow-panel"><blockquote>${text}</blockquote>${extra}</article>`,
    );
  }
  showLore(id) {
    const l = HOLLOW_LORE.find((l) => l.id === id);
    this.save.save();
    if (l) {
      const realm =
          2 +
          (hollowSeed(
            this.trip?.seed || this.state.seed,
            Math.floor((this.trip?.elapsed || 0) / 45),
          ) %
            6),
        bg = Object.values(SANCTUARY_BACKGROUNDS).find(
          (b) => b.realm === realm,
        );
      this.showText(
        l.title,
        l.lines.join("\n"),
        id === "mirror"
          ? `<img src="${sanctuaryPreview(bg, true)}" alt="A fleeting vision of an unfamiliar sea" style="width:100%;border-radius:18px;opacity:.8;filter:drop-shadow(0 0 22px #96b5e333)">`
          : "",
      );
    }
  }
  journal() {
    const h = this.state;
    this.showText(
      HOLLOW_NAME,
      "Some places are remembered by the things we bring back.",
      `<canvas id="hollow-map" aria-label="Your discovered passages in this expedition"></canvas><p>${h.discoveredRooms.length} chambers remembered · ${h.fishCaught.length} / 21 creatures · ${h.relics.length} / 5 keepsakes · ${h.crystals.length} / 3 crystals · ${h.secrets.length} / 6 secrets</p><div class="hollow-collection">${HOLLOW_RELICS.map((r) => `<div class="hollow-entry ${h.relics.includes(r.id) ? "" : "hollow-mysterious"}"><strong>${h.relics.includes(r.id) ? r.name : "A missing keepsake"}</strong><p>${h.relics.includes(r.id) ? r.text : "There is still a shape the water has not given back."}</p></div>`).join("")}</div>${HOLLOW_LORE.filter(
        (l) => h.lore.includes(l.id),
      )
        .map(
          (l) =>
            `<h3>${l.title}</h3><blockquote>${l.lines.join("\n")}</blockquote>`,
        )
        .join("")}`,
    );
    document
      .querySelector(".hollow-panel")
      .insertAdjacentHTML(
        "beforeend",
        '<h3>Reading the living water</h3><p>Ride a vent when its bubbles surge upward. Wait for a clam to open wide before touching its prize. Flowers draw small fish into their spores; a slow approach keeps shy fish from hiding. Watch for raised claws and opening jaws. Recall frees the line from a trap.</p><h3>The lives beneath the stone</h3><div class="hollow-collection">' +
          HOLLOW_FISH.map(
            (f) =>
              '<div class="hollow-entry ' +
              (h.fishCaught.includes(f.id) ? "" : "hollow-mysterious") +
              '">' +
              (h.fishCaught.includes(f.id)
                ? specimenThumbnail({ speciesId: f.id })
                : '<span aria-hidden="true">✧</span>') +
              "<strong>" +
              (h.fishCaught.includes(f.id) ? f.name : "An unwritten page") +
              "</strong><small>" +
              (h.fishCaught.includes(f.id) ? f.rarity : "Unseen") +
              "</small><p>" +
              (h.fishCaught.includes(f.id)
                ? f.description
                : "There are lives the lantern has not met.") +
              "</p></div>",
          ).join("") +
          "</div>",
      );
    const map = document.querySelector("#hollow-map");
    if (this.cave && this.trip) this.renderer.map(map, this);
    else map.remove();
  }
  hover() {
    const tip = this.root.querySelector(".hollow-hover");
    if (
      !this.pointer ||
      globalThis.__starlightSettings?.showHoverNames === false
    ) {
      tip.hidden = true;
      return;
    }
    const fish = this.fish.find(
        (f) =>
          !this.trip.fishClaimed.includes(f.slot) &&
          (!f.wave || f.wave === this.event?.id) &&
          !this.lockedRoom(f) &&
          (f.opacity??1) > .2 &&
          distance(f, this.pointer) < 25,
      ),
      node = [...this.cave.nodes,...(this.life||[])].find(
        (n) =>
          distance(n, this.pointer) < 25 &&
          !this.lockedRoom(n) &&
          !this.trip.claimed.includes(n.id),
      ),
      hazard = this.hazards.find((n) => distance(n, this.pointer) < 25);
    tip.hidden = !(fish || node || hazard);
    tip.textContent =
      (fish ? (fish.disguised?'A loose amethyst':`${fish.species.name}${fish.activity?' · '+fish.activity:''}`) : '') ||
      (node
        ? names[node.kind]
        : hazard?.kind === "current"
          ? "A crossing current"
          : hazard
            ? "Restless stone"
            : "");
    tip.style.left = this.pointer.sx + "px";
    tip.style.top = this.pointer.sy - 22 + "px";
  }
  render(c, w, h) {
    this.renderer.render(c, this, w, h);
    if (this.entryFrame && this.reveal > 0) {
      c.save();
      c.globalAlpha = this.reveal / 0.65;
      c.drawImage(this.entryFrame, 0, 0, w, h);
      c.restore();
    } else this.entryFrame = null;
  }
  renderBoatLantern(c, cameraY) {
    if (!this.state.unlocks.includes("hollow_lantern_trinket")) return;
    const b = this.world.boat;
    c.save();
    c.translate(b.x + 42, b.y - cameraY - 22);
    c.strokeStyle = "#a6c1c9";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, -10);
    c.lineTo(0, 3);
    c.stroke();
    c.shadowColor = "#99e0dd";
    c.shadowBlur = 14;
    c.fillStyle = "#a1e4d388";
    c.fillRect(-5, 3, 10, 12);
    c.shadowBlur = 0;
    c.strokeStyle = "#ceb995";
    c.strokeRect(-6, 2, 12, 14);
    c.restore();
  }
  renderEntrance(c, cameraY, w) {
    if (this.trip?.present && this.cave && this.save.getCurrentSea() === 1)
      this.renderer.entrance(
        c,
        this.trip,
        this.world.surfaceY,
        cameraY,
        w,
        this.timer,
      );
  }
}
