window.WORLD_FX = {
  sharedTex: null,
  projectiles: [],

  getWastelanderTextures() {
    if (this.sharedTex) return this.sharedTex;

    const hullCanvas = document.createElement("canvas");
    hullCanvas.width = 512; hullCanvas.height = 512;
    const ctx = hullCanvas.getContext("2d");
    ctx.fillStyle = "#162b14";
    ctx.fillRect(0, 0, 512, 512);

    const camo = ["#23441e", "#2f5c27", "#0e1c0c", "#3d4538", "#4a3520"];
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = camo[i % camo.length];
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, Math.random() * 512, 24 + Math.random() * 62, 16 + Math.random() * 44, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#0a1209";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 492);
    ctx.fillStyle = "#d4a017";
    ctx.fillRect(14, 346, 484, 32);
    ctx.fillStyle = "#111";
    for (let sx = -40; sx < 540; sx += 36) {
      ctx.beginPath();
      ctx.moveTo(sx, 346); ctx.lineTo(sx + 18, 346); ctx.lineTo(sx + 38, 382); ctx.lineTo(sx + 20, 382);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#20C20E";
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText("PENUMBRA-07", 28, 72);

    const hullTex = new THREE.CanvasTexture(hullCanvas);
    const tireCanvas = document.createElement("canvas");
    tireCanvas.width = 256; tireCanvas.height = 256;
    const tCtx = tireCanvas.getContext("2d");
    tCtx.fillStyle = "#141514";
    tCtx.fillRect(0, 0, 256, 256);
    tCtx.fillStyle = "#262925";
    for (let y = 0; y < 256; y += 24) {
      tCtx.fillRect(10, y + 4, 105, 14);
      tCtx.fillRect(141, y + 14, 105, 14);
    }
    const tireTex = new THREE.CanvasTexture(tireCanvas);
    this.sharedTex = { hullTex, tireTex };
    return this.sharedTex;
  },

  createTarmacTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#181a1c";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "#232629" : "#101214";
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    ctx.strokeStyle = "#0d0e10";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(80, 80);
    return tex;
  },

  createVenueSignTexture(title, subtitle, accentHex) {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#070b08";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText(title, 256, 56);
    ctx.fillStyle = "#d9e3d5";
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(subtitle, 256, 94);
    return new THREE.CanvasTexture(canvas);
  },

  drawSecretReconPhotos(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#040807";
    ctx.fillRect(0, 0, 520, 220);

    // Photo 1 (Left): Colossal Lost Dreadnought USCSS Penumbra in Deep Space
    ctx.strokeStyle = "#00FFFF";
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 236, 196);
    ctx.fillStyle = "#020308";
    ctx.fillRect(14, 14, 232, 192);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(18 + Math.random() * 224, 18 + Math.random() * 184, 1.5, 1.5);
    }
    // Dreadnought silhouette
    ctx.fillStyle = "#1d2824";
    ctx.fillRect(34, 88, 192, 42);
    ctx.fillRect(65, 72, 110, 18);
    ctx.fillStyle = "#ff3344";
    ctx.fillRect(195, 96, 14, 8);
    ctx.fillStyle = "#00FFFF";
    ctx.font = 'bold 12px "Courier New"';
    ctx.fillText("IMG_01: USCSS PENUMBRA", 22, 32);
    ctx.fillStyle = "#ffaa00";
    ctx.fillText("CLASS: COLOSSAL ARK", 22, 198);

    // Photo 2 (Right): Forearm Close-Up with Identical Quantum-Serpent Tattoo
    ctx.strokeStyle = "#FFAA00";
    ctx.strokeRect(272, 12, 236, 196);
    ctx.fillStyle = "#121614";
    ctx.fillRect(274, 14, 232, 192);
    // Forearm & glowing green/cyan serpent-circuit tattoo
    ctx.fillStyle = "#8c6d56";
    ctx.fillRect(320, 55, 140, 115);
    ctx.strokeStyle = "#20C20E";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(340, 112); ctx.lineTo(375, 85); ctx.lineTo(405, 138); ctx.lineTo(440, 105);
    ctx.stroke();
    ctx.fillStyle = "#00FFFF";
    ctx.beginPath(); ctx.arc(440, 105, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 12px "Courier New"';
    ctx.fillText("IMG_02: CREW MATCH", 282, 32);
    ctx.fillStyle = "#ff3344";
    ctx.fillText("TATTOO ID: 99.8% YOU", 282, 198);
  },

  spawnProjectile(scene, originPos, aimPoint, speed, colorHex) {
    const dir = aimPoint.clone().sub(originPos).normalize();
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 2.1),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    mesh.position.copy(originPos);
    mesh.lookAt(originPos.clone().add(dir));
    mesh.userData = { velocity: dir.multiplyScalar(speed), life: 110 };
    scene.add(mesh);
    this.projectiles.push(mesh);
  },

  update(scene) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.position.add(p.userData.velocity);
      p.userData.life--;
      if (p.userData.life <= 0) {
        scene.remove(p);
        this.projectiles.splice(i, 1);
      }
    }
  }
};
