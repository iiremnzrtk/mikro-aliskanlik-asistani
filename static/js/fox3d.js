/**
 * LumiFlow 3D Mor Tilki Sahnesi (Three.js + Çevrimdışı Canvas Yedeği)
 * Kullanıcının sürükleyerek döndürebildiği, nefes alan, kuyruk sallayan,
 * zıplayan, yemek yiyen ve duygulara tepki veren 3 boyutlu mor tilki.
 */

class Fox3DStage {
  constructor(containerEl, initialSpecies = "fox") {
    this.containerEl = containerEl;
    this.species = initialSpecies || "fox";
    this.mood = "calm";
    this.dragRotY = 0;
    this.dragRotX = 0;
    this.targetDragRotY = 0;
    this.targetDragRotX = 0;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    this.actionState = null; // "pet" | "play" | "spin" | "eat"
    this.actionTimer = 0;
    this.breakActivity = null; // "breath" | "eye-rest" | "stretch" | null
    this.breathPhase = "inhale"; // "inhale" | "hold" | "exhale"
    this.breathProgress = 0;
    this.breathScale = 1;
    this.blinkTimer = 0;
    this.clock = 0;
    this._rafId = null;

    if (!this.containerEl) return;

    if (window.THREE) {
      this._initThree();
    } else {
      this._initFallbackCanvas();
    }
    this._bindInteractions();
    this._animate();
  }

  _bindInteractions() {
    const el = this.containerEl;
    el.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    el.addEventListener("pointermove", (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.targetDragRotY += dx * 0.012;
      this.targetDragRotX = Math.max(-0.45, Math.min(0.45, this.targetDragRotX + dy * 0.008));
    });

    const endDrag = () => {
      this.isDragging = false;
    };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  }

  _initThree() {
    const THREE = window.THREE;
    const width = this.containerEl.clientWidth || 320;
    const height = this.containerEl.clientHeight || 272;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    this.camera.position.set(0, 1.35, 4.35);
    this.camera.lookAt(0, 0.65, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.containerEl.innerHTML = "";
    this.containerEl.appendChild(this.renderer.domElement);

    // Stüdyo Işıkları
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5ff, 1.05);
    keyLight.position.set(3, 5, 4);
    this.scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf7a8c4, 0.9, 12);
    rimLight.position.set(-3, 2.5, -2);
    this.scene.add(rimLight);

    // Zemin Gölgesi
    const shadowGeo = new THREE.CircleGeometry(0.95, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x5b37a6,
      transparent: true,
      opacity: 0.16,
    });
    this.groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.groundShadow.rotation.x = -Math.PI / 2;
    this.groundShadow.position.y = -0.02;
    this.scene.add(this.groundShadow);

    // Malzemeler (türe göre palet _buildCharacterMesh içinde oluşturulur)

    this.foxRoot = new THREE.Group();
    this.scene.add(this.foxRoot);
    this._buildCharacterMesh(this.species);

    // Pencere yeniden boyutlandırma
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver(() => {
        if (!this.renderer || !this.containerEl) return;
        const w = this.containerEl.clientWidth || 320;
        const h = this.containerEl.clientHeight || 272;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });
      this._ro.observe(this.containerEl);
    }
  }

  setSpecies(species) {
    const valid = ["fox", "monkey", "bear", "squirrel", "panda", "rabbit"];
    const next = valid.includes(species) ? species : "fox";
    if (this.species === next && this.foxRoot && this.foxRoot.children.length > 0) return;
    this.species = next;
    if (this.foxRoot && window.THREE) {
      this._buildCharacterMesh(next);
    }
  }

  _buildCharacterMesh(species) {
    const THREE = window.THREE;
    while (this.foxRoot.children.length > 0) {
      this.foxRoot.remove(this.foxRoot.children[0]);
    }

    const palettes = {
      fox: { main: 0x7e4df2, dark: 0x592ec2, cream: 0xf7efff, inner: 0xf7a8c4 },
      monkey: { main: 0x8d5524, dark: 0x5c3310, cream: 0xf1c27d, inner: 0xe6a87c },
      bear: { main: 0x9c6644, dark: 0x6f4528, cream: 0xf3d5b5, inner: 0xdba882 },
      squirrel: { main: 0xd96b27, dark: 0xa64611, cream: 0xfff1e0, inner: 0xf7b288 },
      panda: { main: 0xfafafa, dark: 0x222228, cream: 0xffffff, inner: 0xf7a8c4 },
      rabbit: { main: 0xf5eef8, dark: 0xdccce8, cream: 0xffffff, inner: 0xf7a8c4 },
    };
    const pal = palettes[species] || palettes.fox;

    const mainMat = new THREE.MeshStandardMaterial({ color: pal.main, roughness: 0.58 });
    const darkMat = new THREE.MeshStandardMaterial({ color: pal.dark, roughness: 0.62 });
    const creamMat = new THREE.MeshStandardMaterial({ color: pal.cream, roughness: 0.65 });
    const innerMat = new THREE.MeshStandardMaterial({ color: pal.inner, roughness: 0.5 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1333, roughness: 0.15, metalness: 0.1 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });

    // Gövde
    this.bodyGroup = new THREE.Group();
    this.foxRoot.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 24), mainMat);
    torso.scale.set(
      species === "bear" || species === "panda" ? 1.04 : 0.92,
      1.05,
      species === "bear" || species === "panda" ? 1.15 : 1.12
    );
    torso.position.set(0, 0.58, 0);
    this.bodyGroup.add(torso);

    // Panda omuz şeridi
    if (species === "panda") {
      const band = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 18), darkMat);
      band.scale.set(1.12, 0.34, 1.08);
      band.position.set(0, 0.94, 0.02);
      this.bodyGroup.add(band);
    }

    // Göğüs / Karın
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), creamMat);
    chest.scale.set(0.95, 1.08, 0.72);
    chest.position.set(0, 0.56, 0.36);
    this.bodyGroup.add(chest);

    // 4 Pati
    const pawGeo = new THREE.SphereGeometry(0.16, 16, 14);
    [
      [-0.3, 0.14, 0.36],
      [0.3, 0.14, 0.36],
      [-0.34, 0.14, -0.3],
      [0.34, 0.14, -0.3],
    ].forEach(([x, y, z]) => {
      const paw = new THREE.Mesh(pawGeo, darkMat);
      paw.scale.set(0.9, 0.78, 1.15);
      paw.position.set(x, y, z);
      this.bodyGroup.add(paw);
    });

    // Kuyruk Grubu (türe göre şekillenir)
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.44, -0.58);
    this.bodyGroup.add(this.tailGroup);

    if (species === "monkey") {
      const tail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.72, 14), mainMat);
      tail1.rotation.x = -0.9;
      tail1.position.set(0, 0.22, -0.26);
      const tail2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.54, 14), mainMat);
      tail2.rotation.x = 0.25;
      tail2.position.set(0, 0.62, -0.56);
      const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), creamMat);
      tailTip.position.set(0, 0.88, -0.52);
      this.tailGroup.add(tail1, tail2, tailTip);
    } else if (species === "bear" || species === "panda" || species === "rabbit") {
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(species === "rabbit" ? 0.22 : 0.18, 18, 16),
        species === "panda" ? darkMat : creamMat
      );
      pom.position.set(0, 0.04, -0.1);
      this.tailGroup.add(pom);
    } else if (species === "squirrel") {
      const sqBase = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), mainMat);
      sqBase.scale.set(0.82, 1.38, 1.25);
      sqBase.position.set(0, 0.36, -0.34);
      sqBase.rotation.x = 0.35;
      const sqTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), creamMat);
      sqTop.scale.set(0.85, 1.1, 0.95);
      sqTop.position.set(0, 0.78, -0.44);
      this.tailGroup.add(sqBase, sqTop);
    } else {
      const tailBase = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), mainMat);
      tailBase.scale.set(0.85, 0.85, 1.55);
      tailBase.position.set(0, 0.18, -0.38);
      tailBase.rotation.x = 0.55;
      const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), creamMat);
      tailTip.scale.set(0.88, 0.88, 1.18);
      tailTip.position.set(0, 0.38, -0.74);
      this.tailGroup.add(tailBase, tailTip);
    }

    // Kafa Grubu
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.24, 0.24);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 24), mainMat);
    skull.scale.set(1.12, 0.94, 1.0);
    this.headGroup.add(skull);

    // Yanaklar / Yüz Maskesi
    [-0.34, 0.34].forEach((x) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), creamMat);
      cheek.scale.set(1.15, 0.78, 0.82);
      cheek.position.set(x, -0.1, 0.24);
      this.headGroup.add(cheek);
    });

    if (species === "monkey") {
      const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), creamMat);
      faceMask.scale.set(1.06, 0.82, 0.55);
      faceMask.position.set(0, -0.02, 0.32);
      this.headGroup.add(faceMask);
    }

    // Burun / Ağızlık
    if (species === "fox" || species === "squirrel") {
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.46, 20), creamMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, -0.11, 0.54);
      this.headGroup.add(snout);
    } else {
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), creamMat);
      muzzle.scale.set(1.15, 0.82, 0.88);
      muzzle.position.set(0, -0.12, 0.5);
      this.headGroup.add(muzzle);
    }

    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 12),
      species === "rabbit" ? innerMat : eyeMat
    );
    nose.position.set(0, -0.07, species === "fox" || species === "squirrel" ? 0.77 : 0.67);
    this.headGroup.add(nose);

    // Gözler
    this.leftEyeGroup = new THREE.Group();
    this.rightEyeGroup = new THREE.Group();
    this.leftEyeGroup.position.set(-0.22, 0.08, 0.46);
    this.rightEyeGroup.position.set(0.22, 0.08, 0.46);

    [this.leftEyeGroup, this.rightEyeGroup].forEach((eg) => {
      if (species === "panda") {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), darkMat);
        patch.scale.set(1.1, 1.25, 0.45);
        patch.position.set(0, -0.01, -0.02);
        eg.add(patch);
      }
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 14), eyeMat);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), whiteMat);
      shine.position.set(0.025, 0.03, 0.062);
      eg.add(eye, shine);
      this.headGroup.add(eg);
    });

    // Kulaklar (türe göre şekillenir)
    this.leftEar = new THREE.Group();
    this.rightEar = new THREE.Group();

    if (species === "monkey") {
      this.leftEar.position.set(-0.56, 0.06, 0.02);
      this.rightEar.position.set(0.56, 0.06, 0.02);
      [this.leftEar, this.rightEar].forEach((group) => {
        const outer = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 16), mainMat);
        outer.scale.set(0.95, 1.0, 0.48);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), creamMat);
        inner.scale.set(0.9, 0.95, 0.4);
        inner.position.set(0, 0, 0.04);
        group.add(outer, inner);
        this.headGroup.add(group);
      });
    } else if (species === "bear" || species === "panda") {
      this.leftEar.position.set(-0.38, 0.4, 0.02);
      this.rightEar.position.set(0.38, 0.4, 0.02);
      const earMat = species === "panda" ? darkMat : mainMat;
      [this.leftEar, this.rightEar].forEach((group) => {
        const outer = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 16), earMat);
        outer.scale.set(1.0, 1.0, 0.55);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), innerMat);
        inner.scale.set(0.9, 0.9, 0.45);
        inner.position.set(0, -0.02, 0.05);
        group.add(outer, inner);
        this.headGroup.add(group);
      });
    } else if (species === "rabbit") {
      this.leftEar.position.set(-0.22, 0.58, 0.02);
      this.rightEar.position.set(0.22, 0.58, 0.02);
      [
        { group: this.leftEar, rz: 0.14 },
        { group: this.rightEar, rz: -0.14 },
      ].forEach(({ group, rz }) => {
        const outer = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 16), mainMat);
        outer.scale.set(0.85, 2.55, 0.55);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), innerMat);
        inner.scale.set(0.75, 2.1, 0.45);
        inner.position.set(0, -0.02, 0.045);
        group.add(outer, inner);
        group.rotation.z = rz;
        this.headGroup.add(group);
      });
    } else {
      this.leftEar.position.set(-0.33, 0.42, 0.02);
      this.rightEar.position.set(0.33, 0.42, 0.02);
      [
        { group: this.leftEar, rz: 0.26 },
        { group: this.rightEar, rz: -0.26 },
      ].forEach(({ group, rz }) => {
        const outer = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.54, 18), mainMat);
        const inner = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 14), innerMat);
        inner.position.set(0, -0.03, 0.07);
        group.add(outer, inner);
        group.rotation.z = rz;
        this.headGroup.add(group);
      });
    }
  }

  _initFallbackCanvas() {
    const canvas = document.createElement("canvas");
    canvas.width = 340;
    canvas.height = 270;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    this.containerEl.innerHTML = "";
    this.containerEl.appendChild(canvas);
    this.fallbackCtx = canvas.getContext("2d");
    this.fallbackCanvas = canvas;
  }

  setMood(mood) {
    this.mood = mood || "calm";
  }

  setBreakActivity(activity, breathPhase = "inhale", breathProgress = 0) {
    this.breakActivity = activity || null;
    this.breathPhase = breathPhase || "inhale";
    this.breathProgress = Math.max(0, Math.min(1, Number(breathProgress) || 0));
  }

  resize() {
    if (!this.renderer || !this.containerEl) return;
    const w = this.containerEl.clientWidth || 320;
    const h = this.containerEl.clientHeight || 272;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  triggerPet() {
    this.actionState = "pet";
    this.actionTimer = 1.4;
  }

  triggerPlay() {
    this.actionState = "play";
    this.actionTimer = 1.3;
  }

  triggerSpin() {
    this.actionState = "spin";
    this.actionTimer = 1.0;
  }

  triggerEat() {
    this.actionState = "eat";
    this.actionTimer = 1.4;
  }

  _animate() {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.clock += dt;

      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - dt);
        if (this.actionTimer === 0) this.actionState = null;
      }

      if (!this.isDragging) {
        this.targetDragRotY *= 0.94;
        this.targetDragRotX *= 0.94;
      }
      this.dragRotY += (this.targetDragRotY - this.dragRotY) * 0.14;
      this.dragRotX += (this.targetDragRotX - this.dragRotX) * 0.14;

      if (this.renderer && this.foxRoot) {
        this._updateThreePose(dt);
        this.renderer.render(this.scene, this.camera);
      } else if (this.fallbackCtx) {
        this._drawFallbackFox();
      }

      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _updateThreePose(dt) {
    const t = this.clock;
    let bodyY = Math.sin(t * 2.4) * 0.03;
    let bodyRotZ = 0;
    let targetBreathScale = 1;
    let headRotX = Math.sin(t * 1.6) * 0.03;
    let headRotY = 0;
    let headRotZ = Math.sin(t * 1.1) * 0.04;
    let tailSpeed = 3.2;
    let tailAmp = 0.28;
    let earPitch = 0;
    let spinY = 0;
    let forceSoftEyes = false;

    if (this.breakActivity === "breath") {
      forceSoftEyes = true;
      tailSpeed = 1.6;
      tailAmp = 0.14;
      if (this.breathPhase === "inhale") {
        const ease = 0.5 - 0.5 * Math.cos(this.breathProgress * Math.PI);
        targetBreathScale = 1 + ease * 0.14;
        bodyY = ease * 0.1;
        headRotX = -0.12 * ease;
        earPitch = -0.12 * ease;
      } else if (this.breathPhase === "hold") {
        targetBreathScale = 1.14;
        bodyY = 0.1 + Math.sin(t * 1.8) * 0.015;
        headRotX = -0.12;
        earPitch = -0.12;
      } else {
        const ease = 0.5 - 0.5 * Math.cos(this.breathProgress * Math.PI);
        targetBreathScale = 1.14 - ease * 0.14;
        bodyY = (1 - ease) * 0.1;
        headRotX = -0.12 + ease * 0.18;
        earPitch = 0.1 * ease;
      }
    } else if (this.breakActivity === "eye-rest") {
      bodyY = Math.sin(t * 1.8) * 0.025;
      headRotY = Math.sin(t * 0.65) * 0.48;
      headRotX = -0.14 + Math.sin(t * 0.45) * 0.05;
      headRotZ = Math.sin(t * 0.5) * 0.04;
      tailSpeed = 2.0;
      tailAmp = 0.18;
      if (Math.sin(t * 1.3) > 0.72) {
        forceSoftEyes = true;
      }
    } else if (this.breakActivity === "stretch") {
      bodyY = 0.03 + Math.abs(Math.sin(t * 1.1)) * 0.05;
      bodyRotZ = Math.sin(t * 1.1) * 0.07;
      headRotZ = Math.sin(t * 1.1) * 0.34;
      headRotX = Math.sin(t * 0.6) * 0.14;
      earPitch = Math.sin(t * 2.2) * 0.14;
      tailSpeed = 3.8;
    } else if (this.mood === "happy" || this.mood === "celebrate") {
      bodyY = Math.abs(Math.sin(t * 5.2)) * 0.18;
      tailSpeed = 7.5;
      tailAmp = 0.48;
      if (this.mood === "celebrate") spinY = Math.sin(t * 2.2) * 0.45;
    } else if (this.mood === "sad") {
      bodyY = -0.05 + Math.sin(t * 1.4) * 0.015;
      headRotX = 0.26;
      earPitch = 0.45;
      tailSpeed = 1.2;
      tailAmp = 0.08;
    } else if (this.mood === "angry") {
      headRotY = -0.35 + Math.sin(t * 14) * 0.04;
      headRotX = 0.16;
      earPitch = 0.35;
      tailSpeed = 5.5;
    } else if (this.mood === "focused") {
      bodyY = 0.02 + Math.sin(t * 2.0) * 0.015;
      headRotX = -0.06;
      earPitch = -0.15;
      tailSpeed = 2.0;
    } else if (this.mood === "eating") {
      headRotX = 0.18 + Math.abs(Math.sin(t * 10)) * 0.2;
      tailSpeed = 6.0;
    }

    // Etkileşim aksiyonları
    if (this.actionState === "pet") {
      headRotZ = Math.sin(t * 8) * 0.16;
      bodyY += Math.abs(Math.sin(t * 6)) * 0.08;
      tailSpeed = 9.0;
      tailAmp = 0.52;
    } else if (this.actionState === "play") {
      bodyY = Math.abs(Math.sin(t * 8)) * 0.32;
      headRotZ = Math.sin(t * 8) * 0.18;
      tailSpeed = 9.5;
    } else if (this.actionState === "spin") {
      spinY = (1 - this.actionTimer) * Math.PI * 2;
      bodyY += Math.sin((1 - this.actionTimer) * Math.PI) * 0.24;
    } else if (this.actionState === "eat") {
      headRotX = 0.22 + Math.abs(Math.sin(t * 12)) * 0.22;
      tailSpeed = 7.0;
    }

    this.breathScale += (targetBreathScale - this.breathScale) * 0.12;
    this.bodyGroup.scale.setScalar(this.breathScale);
    this.bodyGroup.rotation.z += (bodyRotZ - this.bodyGroup.rotation.z) * 0.12;

    this.foxRoot.position.y = bodyY;
    this.foxRoot.rotation.y = this.dragRotY + spinY;
    this.foxRoot.rotation.x = this.dragRotX;

    this.headGroup.rotation.set(headRotX, headRotY, headRotZ);
    this.tailGroup.rotation.y = Math.sin(t * tailSpeed) * tailAmp;
    this.tailGroup.rotation.x = Math.cos(t * tailSpeed * 0.5) * 0.08;

    this.leftEar.rotation.x = earPitch + Math.sin(t * 2.8) * 0.04;
    this.rightEar.rotation.x = earPitch + Math.cos(t * 2.8) * 0.04;

    // Göz kırpma
    this.blinkTimer += dt;
    const isBlinking = this.blinkTimer > 3.6 && this.blinkTimer < 3.74;
    if (this.blinkTimer >= 3.74) this.blinkTimer = 0;
    const eyeScaleY = isBlinking || forceSoftEyes || this.actionState === "pet" ? 0.18 : 1;
    this.leftEyeGroup.scale.y = eyeScaleY;
    this.rightEyeGroup.scale.y = eyeScaleY;

    if (this.groundShadow) {
      const s = Math.max(0.68, 1 - bodyY * 0.8);
      this.groundShadow.scale.set(s, s, 1);
    }
  }

  _drawFallbackFox() {
    const ctx = this.fallbackCtx;
    const w = this.fallbackCanvas.width;
    const h = this.fallbackCanvas.height;
    const t = this.clock;
    ctx.clearRect(0, 0, w, h);

    const bounce = this.actionState === "play" ? Math.abs(Math.sin(t * 7)) * 22 : Math.sin(t * 2.5) * 5;
    let scale = 1;
    if (this.breakActivity === "breath") {
      if (this.breathPhase === "inhale") scale = 1 + this.breathProgress * 0.12;
      else if (this.breathPhase === "hold") scale = 1.12;
      else scale = 1.12 - this.breathProgress * 0.12;
    }
    const cx = w / 2 + Math.sin(this.dragRotY) * 20;
    const cy = h / 2 + 22 - bounce;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    if (this.breakActivity === "stretch") {
      ctx.rotate(Math.sin(t * 1.1) * 0.08);
    }
    ctx.translate(-cx, -cy);

    // Zemin gölgesi
    ctx.fillStyle = "rgba(91, 55, 166, 0.16)";
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 32, 54, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    const fallbackColors = {
      fox: { main: "#7E4DF2", inner: "#F7A8C4" },
      monkey: { main: "#8D5524", inner: "#F1C27D" },
      bear: { main: "#9C6644", inner: "#F3D5B5" },
      squirrel: { main: "#D96B27", inner: "#FFF1E0" },
      panda: { main: "#FAFAFA", inner: "#222228" },
      rabbit: { main: "#F5EEF8", inner: "#F7A8C4" },
    };
    const fc = fallbackColors[this.species] || fallbackColors.fox;

    // Kuyruk
    ctx.save();
    ctx.translate(cx + 38, cy + 28);
    ctx.rotate(Math.sin(t * 4) * 0.25);
    ctx.fillStyle = fc.main;
    ctx.beginPath();
    ctx.ellipse(24, -10, 32, 16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F7EFFF";
    ctx.beginPath();
    ctx.arc(48, -22, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gövde
    ctx.fillStyle = fc.main;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26, 40, 44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kafa
    ctx.beginPath();
    ctx.ellipse(cx, cy - 28, 44, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kulaklar
    [
      [-28, -56, -0.3],
      [28, -56, 0.3],
    ].forEach(([dx, dy, rot]) => {
      ctx.save();
      ctx.translate(cx + dx, cy + dy);
      ctx.rotate(rot);
      ctx.fillStyle = fc.main;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-16, 12);
      ctx.lineTo(16, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fc.inner;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-8, 8);
      ctx.lineTo(8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Gözler
    ctx.fillStyle = "#1E1333";
    ctx.beginPath();
    ctx.arc(cx - 16, cy - 30, 5, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy - 30, 5, 0, Math.PI * 2);
    ctx.fill();

    // Burun
    ctx.fillStyle = "#F7EFFF";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 16, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1E1333";
    ctx.beginPath();
    ctx.arc(cx, cy - 18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

window.Fox3DStage = Fox3DStage;
