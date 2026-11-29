window.ZONES = window.ZONES || {};

window.ZONES.space_approach = {
  name: "DEEP SPACE - SEARCH GRID 04",
  mode: "space",
  skyColor: 0x010206,
  spawn: { x: 0, y: 0, z: 120 },
  derelictShip: null,
  dockingBeacon: null,
  sparks: [],
  discovered: false,

  enter(scene, camera) {
    document.getElementById("objective").textContent = "Fly toward the distress signal ahead (Z-)";
    document.getElementById("comms").textContent = "COMMS: 'Rescue 4, lost contact with the Nostromo-Class cruiser 6 hours ago. Scan the sector.'";

    // 1. 2,000 Distant Stars
    const starGeo = new THREE.BufferGeometry();
    const starCoords = [];
    for (let i = 0; i < 2000; i++) {
      starCoords.push((Math.random() - 0.5) * 1500, (Math.random() - 0.5) * 1500, (Math.random() - 0.5) * 1500);
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starCoords, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2 })));

    // 2. Construct the Massive Derelict Alien/Human Ship in the distance
    this.derelictShip = new THREE.Group();
    this.derelictShip.position.set(0, 0, -140);
    this.derelictShip.rotation.set(0.08, 0.35, -0.12); // Drifting at an eerie tilt

    const hullMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.85, metalness: 0.7 });
    const darkArmor = new THREE.MeshStandardMaterial({ color: 0x0d0f13, roughness: 0.9, metalness: 0.5 });

    // Main Spine (Huge 140-unit long hull)
    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(26, 18, 140), hullMat);
    this.derelictShip.add(mainHull);

    // Command Bridge Tower (Damaged / Tilted)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 22), darkArmor);
    bridge.position.set(0, 14, 30);
    this.derelictShip.add(bridge);

    // 4 Massive Engine Nacelles (Power is dead - no engine glow!)
    const nacellePositions = [[-18, 6, 55], [18, 6, 55], [-18, -6, 55], [18, -6, 55]];
    nacellePositions.forEach(([x, y, z]) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 35, 8), darkArmor);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(x, y, z);
      this.derelictShip.add(pod);
    });

    // Hull Breach & Floating Debris (Signs of battle/damage)
    for (let i = 0; i < 18; i++) {
      const debris = new THREE.Mesh(
        new THREE.BoxGeometry(Math.random() * 4 + 1, Math.random() * 2 + 0.5, Math.random() * 4 + 1),
        hullMat
      );
      debris.position.set((Math.random() - 0.5) * 45, (Math.random() - 0.5) * 35, (Math.random() - 0.5) * 120);
      debris.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      this.derelictShip.add(debris);
    }

    // Electrical Sparking Light inside a torn hull breach
    const breachLight = new THREE.PointLight(0xff4400, 3, 45);
    breachLight.position.set(12, 3, 10);
    this.derelictShip.add(breachLight);
    this.sparks.push(breachLight);

    // Emergency Red Docking Bay Beacon on the underside/side
    this.dockingBeacon = new THREE.Mesh(
      new THREE.BoxGeometry(8, 5, 10),
      new THREE.MeshBasicMaterial({ color: 0xff2244 })
    );
    this.dockingBeacon.position.set(0, -10, 20);
    this.derelictShip.add(this.dockingBeacon);

    scene.add(this.derelictShip);

    // Faint cold starlight so you can see the silhouette of the dead ship
    const starLight = new THREE.DirectionalLight(0x5577aa, 0.7);
    starLight.position.set(50, 80, 100);
    scene.add(starLight);
  },

  update(player, loadZone) {
    // Slow eerie drift of the wreck
    this.derelictShip.rotation.z += 0.0003;

    // Flicker hull breach electrical sparks
    this.sparks.forEach(light => {
      light.intensity = Math.random() > 0.75 ? 4 : 0.2;
    });

    const dist = player.position.distanceTo(this.derelictShip.position);

    // Story trigger when you get close to the ship
    if (dist < 135 && !this.discovered) {
      this.discovered = true;
      document.getElementById("objective").innerHTML = "<span class='warn'>Fly into the RED Docking Bay Beacon!</span>";
      document.getElementById("comms").innerHTML = "<span class='warn'>ALERT: Visual confirmed. Main power offline, hull breached. No life signs... wait—getting faint movement inside. Approach red docking bay to board.</span>";
    }

    // Check if player reaches the Docking Bay
    const beaconWorldPos = new THREE.Vector3();
    this.dockingBeacon.getWorldPosition(beaconWorldPos);

    if (player.position.distanceTo(beaconWorldPos) < 18) {
      document.getElementById("comms").textContent = "DOCKING CLAMPS ENGAGED. AIRLOCK OPENING...";
      loadZone("hub"); // Transitions inside the ship! (Next we'll convert hub into Docking Bay 01)
    }
  }
};
