window.COMBAT = {
  health: 100,
  ammo: 99,
  maxAmmo: 99,
  bullets: [],
  enemies: [],
  muzzleLight: null,
  lastShot: 0,

  init(scene) {
    this.bullets = [];
    this.enemies = [];
    this.muzzleLight = new THREE.PointLight(0xffaa33, 0, 15);
    scene.add(this.muzzleLight);
    this.updateHUD();
  },

  shoot(scene, player) {
    if (!window.PLAYER_HAS_RIFLE) return;
    const now = Date.now();
    if (now - this.lastShot < 140) return; // Rapid pulse rifle fire rate
    if (this.ammo <= 0) {
      document.getElementById("comms").innerHTML = "<span class='warn'>CLICK! Out of Pulse Rifle ammo! Press [R] to reload!</span>";
      return;
    }

    this.lastShot = now;
    this.ammo--;
    this.updateHUD();

    // Muzzle flash
    this.muzzleLight.position.copy(player.position).add(new THREE.Vector3(0, 1.4, 0));
    this.muzzleLight.intensity = 4;

    // Tracer round
    const bullet = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x00ffcc })
    );
    bullet.position.copy(player.position).add(new THREE.Vector3(0, 1.4, 0));
    bullet.rotation.copy(player.rotation);
    bullet.userData = { life: 60 };
    scene.add(bullet);
    this.bullets.push(bullet);
  },

  reload() {
    if (!window.PLAYER_HAS_RIFLE) return;
    this.ammo = this.maxAmmo;
    this.updateHUD();
    document.getElementById("comms").textContent = "M41A RELOADED: 99 rounds ready.";
  },

  damagePlayer(amount) {
    this.health = Math.max(0, this.health - amount);
    this.updateHUD();
    if (this.health <= 0) {
      document.getElementById("comms").innerHTML = "<span class='warn'>KIA — THE XENOMORPH GOT YOU. Refresh page to restart rescue mission.</span>";
    }
  },

  updateHUD() {
    const hpEl = document.getElementById("hp-val");
    const ammoEl = document.getElementById("ammo-val");
    if (hpEl) hpEl.textContent = this.health + "%";
    if (ammoEl) ammoEl.textContent = window.PLAYER_HAS_RIFLE ? this.ammo : "NONE";
  },

  update(scene, player) {
    if (this.muzzleLight && this.muzzleLight.intensity > 0) {
      this.muzzleLight.intensity *= 0.6;
    }

    // Move bullets and check hits on Aliens
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.translateZ(-1.6);
      b.userData.life--;

      let hit = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const alien = this.enemies[j];
        if (b.position.distanceTo(alien.position) < 1.8) {
          alien.userData.hp -= 20;
          hit = true;
          if (alien.userData.hp <= 0) {
            scene.remove(alien);
            this.enemies.splice(j, 1);
            document.getElementById("comms").textContent = "TARGET ELIMINATED: Acid blood sizzling on the deck plates!";
          }
          break;
        }
      }

      if (hit || b.userData.life <= 0) {
        scene.remove(b);
        this.bullets.splice(i, 1);
      }
    }

    // Update Motion Tracker Radar Dot
    const blip = document.getElementById("radar-blip");
    if (blip) {
      if (this.enemies.length > 0) {
        const nearest = this.enemies[0];
        const dist = player.position.distanceTo(nearest.position);
        blip.style.display = dist < 35 ? "block" : "none";
        const scale = Math.min(1, dist / 35);
        blip.style.top = (50 - scale * 38) + "%";
      } else {
        blip.style.display = "none";
      }
    }
  }
};

// Fire with Spacebar or Mouse Click; Reload with R inside the ship
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && currentZone && currentZone.mode === "ship") {
    window.COMBAT.shoot(scene, player);
  }
  if (e.key.toLowerCase() === "r" && currentZone && currentZone.mode === "ship") {
    window.COMBAT.reload();
  }
});
window.addEventListener("mousedown", () => {
  if (currentZone && currentZone.mode === "ship") {
    window.COMBAT.shoot(scene, player);
  }
});
