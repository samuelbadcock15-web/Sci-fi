window.ZONES = window.ZONES || {};

window.ZONES.docking_bay = {
  name: "USCSS PROMETHEUS-9 // DOCKING BAY 01",
  mode: "ship",
  skyColor: 0x05070a,
  spawn: { x: 0, y: 0, z: 12 },
  airlockDoor: null,
  warningLight: null,
  riflePickup: null,
  terminal: null,
  hasRifle: false,
  doorUnlocked: false,
  doorOpenProgress: 0,

  enter(scene) {
    document.getElementById("objective").textContent = "Search Docking Bay 01 for supplies and unlock the Main Airlock";
    document.getElementById("comms").textContent = "COMMS: 'Airlock sealed. Power is on emergency backup. Find a weapon and override the blast door.'";

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.7, metalness: 0.6 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.8, metalness: 0.7 });

    // Metal Grate Floor & Ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 34), floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(24, 34), wallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 6;
    scene.add(ceiling);

    // Left, Right & Back Bulkhead Walls
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1, 6, 34), wallMat);
    leftWall.position.set(-12, 3, 0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1, 6, 34), wallMat);
    rightWall.position.set(12, 3, 0);
    scene.add(rightWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 6, 1), wallMat);
    backWall.position.set(0, 3, 17);
    scene.add(backWall);

    // Cargo Crates scattered in the dark bay
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x2b333d, metalness: 0.5 });
    [[-5, 1, 2], [6, 1, -4], [-4, 1, -9]].forEach(([x, y, z]) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2, 2.5), crateMat);
      crate.position.set(x, y, z);
      scene.add(crate);
    });

    // M41A Pulse Rifle Pickup on the left crate
    this.riflePickup = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.35, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x44aa77, emissive: 0x114422 })
    );
    this.riflePickup.position.set(-5, 2.5, 2);
    scene.add(this.riflePickup);

    // Security Override Terminal on the right wall
    this.terminal = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 2.2, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x00aaff, emissive: 0x004488 })
    );
    this.terminal.position.set(10.5, 1.1, -10);
    scene.add(this.terminal);

    // Red Emergency Strobe Light by the far bulkhead
    this.warningLight = new THREE.PointLight(0xff2233, 2.5, 25);
    this.warningLight.position.set(0, 4.5, -14);
    scene.add(this.warningLight);

    // Heavy Blast Door leading deeper into the ship
    this.airlockDoor = new THREE.Mesh(
      new THREE.BoxGeometry(6, 4.5, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x3a424e, emissive: 0x330508 })
    );
    this.airlockDoor.position.set(0, 2.25, -16.5);
    scene.add(this.airlockDoor);
  },

  update(player, loadZone) {
    // Keep player inside bay walls
    player.position.x = Math.max(-10.5, Math.min(10.5, player.position.x));
    player.position.z = Math.max(-16.5, Math.min(15.5, player.position.z));

    // Pulse the emergency warning light
    this.warningLight.intensity = 1.5 + Math.sin(Date.now() * 0.006) * 1.2;

    // Spin and collect Pulse Rifle
    if (!this.hasRifle && this.riflePickup) {
      this.riflePickup.rotation.y += 0.03;
      if (player.position.distanceTo(this.riflePickup.position) < 2.8) {
        this.hasRifle = true;
        window.PLAYER_HAS_RIFLE = true;
        this.riflePickup.visible = false;
        document.getElementById("comms").textContent = "ACQUIRED: M41A Pulse Rifle (99 rounds). Now find the blue Security Terminal.";
      }
    }

    // Unlock Blast Door at Security Terminal
    if (!this.doorUnlocked && player.position.distanceTo(this.terminal.position) < 2.8) {
      this.doorUnlocked = true;
      this.terminal.material.emissive.setHex(0x00ff44);
      this.airlockDoor.material.emissive.setHex(0x003311);
      document.getElementById("objective").textContent = "Proceed through the open Main Airlock into Crew Deck";
      document.getElementById("comms").textContent = "TERMINAL: Security override accepted. Main Airlock opening...";
    }

    // Slide Blast Door open smoothly
    if (this.doorUnlocked && this.doorOpenProgress < 5.5) {
      this.doorOpenProgress += 0.05;
      this.airlockDoor.position.x = this.doorOpenProgress;
    }

    // Check Blast Door interaction / transition
    if (player.position.distanceTo(new THREE.Vector3(0, 0, -16.5)) < 2.5) {
      if (!this.doorUnlocked) {
        document.getElementById("comms").innerHTML = "<span class='warn'>BLAST DOOR LOCKED: Activate the glowing blue Security Terminal on the east wall.</span>";
      } else {
        document.getElementById("comms").innerHTML = "<span class='warn'>AIRLOCK BREACHED — Ready to build Act 3: Crew Quarters + Working Pulse Rifle + Alien Stalker!</span>";
      }
    }
  }
};
