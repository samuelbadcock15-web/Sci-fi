const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Player Object (Acts as your Spacecraft in space, and your Body inside the ship)
const player = new THREE.Object3D();
scene.add(player);

const keys = {};
window.addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

// Resize handler
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let currentZone = null;

function loadZone(zoneKey) {
  while (scene.children.length > 0) {
    scene.remove(scene.children[0]);
  }
  scene.add(player);

  currentZone = window.ZONES[zoneKey];
  scene.background = new THREE.Color(currentZone.skyColor);
  player.position.set(currentZone.spawn.x, currentZone.spawn.y, currentZone.spawn.z);
  player.rotation.set(0, 0, 0);
  document.getElementById("zone-name").textContent = currentZone.name;

  // Add subtle ambient lighting for interior zones
  if (currentZone.mode !== "space") {
    scene.add(new THREE.AmbientLight(0x222833));
    const flashlight = new THREE.SpotLight(0xffffff, 1.5, 45, Math.PI / 5, 0.4);
    flashlight.position.set(0, 0, 0);
    flashlight.target.position.set(0, 0, -10);
    player.add(flashlight);
    player.add(flashlight.target);
  }

  currentZone.enter(scene, camera);
}

function animate() {
  requestAnimationFrame(animate);

  if (currentZone && currentZone.mode === "space") {
    // Space Shuttle Flight Controls (A/D & Left/Right Arrows both turn)
    const thrust = 0.65;
    const turnSpeed = 0.025;

    if (keys["a"] || keys["arrowleft"]) player.rotation.y += turnSpeed;
    if (keys["d"] || keys["arrowright"]) player.rotation.y -= turnSpeed;
    if (keys["arrowup"]) player.rotation.x += turnSpeed * 0.6;
    if (keys["arrowdown"]) player.rotation.x -= turnSpeed * 0.6;

    if (keys["w"]) player.translateZ(-thrust);
    if (keys["s"]) player.translateZ(thrust * 0.6);
    if (keys["q"]) player.translateX(-thrust * 0.6);
    if (keys["e"]) player.translateX(thrust * 0.6);
    if (keys["r"]) player.translateY(thrust * 0.6);
    if (keys["f"]) player.translateY(-thrust * 0.6);

    camera.position.copy(player.position);
    camera.rotation.copy(player.rotation);
  } else {
    // On-Foot First-Person Controls inside the ship (A/D turn left & right)
    const speed = 0.18;
    const turnSpeed = 0.04;

    if (keys["a"] || keys["arrowleft"]) player.rotation.y += turnSpeed;
    if (keys["d"] || keys["arrowright"]) player.rotation.y -= turnSpeed;
    if (keys["w"] || keys["arrowup"]) player.translateZ(-speed);
    if (keys["s"] || keys["arrowdown"]) player.translateZ(speed);
    if (keys["q"]) player.translateX(-speed);
    if (keys["e"]) player.translateX(speed);

    camera.position.set(player.position.x, player.position.y + 1.6, player.position.z);
    camera.rotation.copy(player.rotation);
  }

  if (currentZone) currentZone.update(player, loadZone);
  renderer.render(scene, camera);
}

// Launch straight into Deep Space!
loadZone("space_approach");
animate();
