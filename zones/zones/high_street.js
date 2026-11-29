window.HIGH_STREET_ZONE = {
  colliders: [],
  buildableMeshes: [],
  contractorPos: new THREE.Vector3(38, 0, -135),
  photosPos: new THREE.Vector3(38, 0, -131),
  rocketPadPos: new THREE.Vector3(-170, 0, 40),
  rocketGroup: null,
  rocketAvailable: false,
  contractAccepted: false,
  photosInspected: false,

  build(scene) {
    const tarmacMat = new THREE.MeshStandardMaterial({
      map: window.WORLD_FX.createTarmacTexture(),
      roughness: 0.85,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), tarmacMat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    this.buildableMeshes.push(ground);

    // High Street Road & Neon Dashes (exact layout from your Quantum Sandbox)
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 860),
      new THREE.MeshStandardMaterial({ color: 0x0f1214, roughness: 0.88 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.04, 50);
    scene.add(road);
    this.buildableMeshes.push(road);

    const dashMat = new THREE.MeshBasicMaterial({ color: 0x20C20E });
    for (let z = -360; z <= 460; z += 34) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 14), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.08, z);
      scene.add(dash);
    }

    // High Street Facade Wall & Outpost
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x141c18, roughness: 0.72, metalness: 0.45 });
    const facade = new THREE.Mesh(new THREE.BoxGeometry(72, 28, 820), wallMat);
    facade.position.set(86, 14, 60);
    scene.add(facade);
    this.colliders.push(facade);

    const bays = [
      { z: -220, title: "QUANTUM OUTPOST", sub: "CONTRACTOR BRIEFING", accent: "#00FFFF" },
      { z: -135, title: "SALVAGE BROKER",  sub: "800,000 CR BOUNTY",   accent: "#FFAA00" },
      { z:  -45, title: "PENUMBRA ARCHIVE",sub: "DEEP SPACE DIVISION", accent: "#20C20E" },
      { z:   45, title: "ORBITAL CONTROL", sub: "PAD ALPHA // CORNER",  accent: "#FF00FF" }
    ];
    bays.forEach(b => {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 4.8, 34),
        new THREE.MeshBasicMaterial({ map: window.WORLD_FX.createVenueSignTexture(b.title, b.sub, b.accent) })
      );
      sign.position.set(49.5, 22, b.z);
      scene.add(sign);
    });

    // Street Lamps
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x222624, metalness: 0.8 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xdfffe0 });
    for (let lz = -320; lz <= 420; lz += 70) {
      [-26, 26].forEach(lx => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.35, 12, 8), poleMat);
        pole.position.set(lx, 6, lz);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.9), bulbMat);
        bulb.position.set(lx + (lx < 0 ? 0.45 : -0.45), 12.1, lz);
        scene.add(pole, bulb);
      });
    }

    // Briefing Table, Secret Recon Photos & Vance (Contractor NPC)
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.4, 7.5),
      new THREE.MeshStandardMaterial({ color: 0x1b2622, metalness: 0.7 })
    );
    desk.position.set(41, 0.7, -133);
    scene.add(desk);
    this.colliders.push(desk);

    // Glowing Amber Recon Photo Folder on the Desk
    const photoFolder = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.12, 1.6),
      new THREE.MeshBasicMaterial({ color: 0xFFAA00 })
    );
    photoFolder.position.set(40.5, 1.46, -131);
    scene.add(photoFolder);

    // Contractor Vance NPC
    const vance = new THREE.Group();
    vance.position.set(43.2, 0, -135);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x2a3b30 }));
    torso.position.y = 2.1;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: 0xd4b499 }));
    head.position.y = 3.5;
    vance.add(torso, head);
    scene.add(vance);

    // Corner Launch Pad (X = -170, Z = 40)
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 160),
      new THREE.MeshStandardMaterial({ color: 0x131618, roughness: 0.9 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(-170, 0.03, 40);
    scene.add(pad);

    const padTrim = new THREE.Mesh(
      new THREE.BoxGeometry(64, 0.5, 64),
      new THREE.MeshStandardMaterial({ color: 0x1e2428, metalness: 0.7 })
    );
    padTrim.position.set(-170, 0.25, 40);
    scene.add(padTrim);

    // Build Orbital Heavy Rocket (Hidden until you speak with Vance!)
    this.rocketGroup = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xd8e2dc, roughness: 0.35, metalness: 0.7 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x181e1c, roughness: 0.5, metalness: 0.8 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x00FFFF });

    const coreStage = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 44, 16), hullMat);
    coreStage.position.y = 26;
    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 12, 16), darkMat);
    noseCone.position.y = 54;
    const viewport = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 1.2), glowMat);
    viewport.position.set(0, 42, 4.1);

    this.rocketGroup.add(coreStage, noseCone, viewport);

    // 4 Side Boosters & Landing Legs
    [[-5.2, 0], [5.2, 0], [0, -5.2], [0, 5.2]].forEach(([bx, bz]) => {
      const booster = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 28, 12), darkMat);
      booster.position.set(bx, 18, bz);
      const thruster = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.8, 3, 12), new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
      thruster.position.set(bx, 2.5, bz);
      this.rocketGroup.add(booster, thruster);
    });

    this.rocketGroup.position.set(-170, 0, 40);
    this.rocketGroup.visible = false;
    scene.add(this.rocketGroup);
  },

  spawnRocketAtCorner() {
    if (this.rocketAvailable) return;
    this.rocketAvailable = true;
    this.rocketGroup.visible = true;
    showBanner(
      "ORBITAL ROCKET READY ON PAD ALPHA",
      "HEAD TO THE CORNER LAUNCH PAD (-170, 40) & PRESS [R] TO BOARD"
    );
    document.getElementById("objective-hud").innerText = "OBJECTIVE: BOARD THE ORBITAL ROCKET IN THE CORNER OF THE MAP [R]";
  }
};
