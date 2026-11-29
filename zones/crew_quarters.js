window.ZONES = window.ZONES || {};

window.ZONES.crew_quarters = {
  name: "USCSS PROMETHEUS-9 // CREW QUARTERS",
  mode: "ship",
  skyColor: 0x030407,
  spawn: { x: 0, y: 0, z: 18 },
  alien: null,
  keycard: null,
  exitDoor: null,
  hasKeycard: false,

  enter(scene) {
    window.COMBAT.init(scene);
    document.getElementById("objective").textContent = "Find the Reactor Keycard in Crew Quarters & survive!";
    document.getElementById("comms").innerHTML = "<span class='warn'>MOTION TRACKER: Unknown biological signature moving in the dark ahead! [SPACE/CLICK] to Fire!</span>";

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.8, metalness: 0.6 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.9, metalness: 0.7 });

    // Long Crew Deck Floor & Ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 46), floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(26, 46), wallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 5.5;
    scene.add(ceiling);

    // Outer Walls
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1, 5.5, 46), wallMat);
    leftWall.position.set(-13, 2.75, 0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1, 5.5, 46), wallMat);
    rightWall.position.set(13, 2.75, 0);
    scene.add(rightWall);

    // Interior Divider Walls creating spooky dark rooms
    [[-5, 2.75, 6], [5, 2.75, -4], [-5, 2.75, -12]].forEach(([x, y, z]) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(14, 5.5, 1), wallMat);
      divider.position.set(x, y, z);
      scene.add(divider);
    });

    // Glowing Yellow Reactor Keycard hidden in the back-left bunk room
    this.keycard = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.4, 0.1),
      new THREE.MeshBasicMaterial({ color: 0xffdd00 })
    );
    this.keycard.position.set(-9, 1.3, -16);
    scene.add(this.keycard);

    // Reactor Bulkhead Exit at the far north end
    this.exitDoor = new THREE.Mesh(
      new THREE.BoxGeometry(5, 4.5, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x442222, emissive: 0x331100 })
    );
    this.exitDoor.position.set(8, 2.25, -22.5);
    scene.add(this.exitDoor);

    // Construct the Xenomorph Stalker
    this.alien = new THREE.Group();
    const carapace = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.2, metalness: 0.9 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 2.4, 8), carapace);
    body.position.y = 1.2;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 1.5), carapace);
    head.position.set(0, 2.4, 0.3);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 2.2, 6), carapace);
    tail.rotation.x = -0.8;
    tail.position.set(0, 1.0, -0.9);
    this.alien.add(body, head, tail);

    this.alien.position.set(7, 0, -14);
    this.alien.userData = { hp: 140 };
    scene.add(this.alien);
    window.COMBAT.enemies.push(this.alien);
  },

  update(player) {
    window.COMBAT.update(scene, player);

    // Keep player inside outer walls
    player.position.x = Math.max(-11.5, Math.min(11.5, player.position.x));
    player.position.z = Math.max(-21.5, Math.min(21.5, player.position.z));

    // Collect Reactor Keycard
    if (!this.hasKeycard && this.keycard) {
      this.keycard.rotation.y += 0.04;
      if (player.position.distanceTo(this.keycard.position) < 2.2) {
        this.hasKeycard = true;
        this.keycard.visible = false;
        document.getElementById("objective").textContent = "Reach the Reactor Core Blast Door (North-East)";
        document.getElementById("comms").textContent = "ACQUIRED: Chief Engineer's Reactor Keycard! Head to the Reactor Core door.";
      }
    }

    // Alien AI Stalking & Attacking
    if (window.COMBAT.enemies.includes(this.alien) && window.COMBAT.health > 0) {
      const dist = this.alien.position.distanceTo(player.position);
      this.alien.lookAt(player.position.x, 0, player.position.z);

      if (dist < 26 && dist > 1.8) {
        this.alien.translateZ(0.085); // Relentless stalker speed
      } else if (dist <= 1.8) {
        window.COMBAT.damagePlayer(0.8);
      }
    }

    // Check Reactor Exit Door
    if (player.position.distanceTo(this.exitDoor.position) < 3) {
      if (!this.hasKeycard) {
        document.getElementById("comms").innerHTML = "<span class='warn'>LOCKED: Requires Reactor Keycard from Crew Quarters!</span>";
      } else {
        document.getElementById("comms").innerHTML = "<span class='warn'>KEYCARD ACCEPTED — Ready for Act 4: Reactor Core Demolition Charges & Escape Countdown!</span>";
      }
    }
  }
};
