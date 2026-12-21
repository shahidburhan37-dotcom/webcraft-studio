/* ==========================================================================
   SCENES-3D.JS — 13 Meaningful Interactive Three.js 3D Visualizations
   Aesthetic: SILICON NOIR — THE FUTURE OF COMPUTING
   Optimized for integrated laptop GPUs (reused geometries, clean disposal)
   ========================================================================== */

(function () {
  const C = {
    bg: 0x080b12,
    navy: 0x101827,
    metalDark: 0x182236,
    metalMid: 0x26344f,
    metalLight: 0x45587a,
    cyan: 0x00d9ff,
    cyanDeep: 0x0b5d7a,
    violet: 0x8855ff,
    violetDeep: 0x3b2478,
    white: 0xf3f6fc,
    muted: 0x6d788b,
    // Semantic-only thermal accents used exclusively for Slide 6 heat/battery contrast
    heatWarm: 0xff6b4a,
    coolGood: 0x2de39f
  };

  // Shared lightweight geometries (reused across scenes for smooth iGPU performance)
  const SHARED_GEO = {
    particle: new THREE.SphereGeometry(0.055, 8, 8),
    smallNode: new THREE.SphereGeometry(0.085, 10, 10),
    dotTiny: new THREE.SphereGeometry(0.04, 6, 6)
  };

  function tagExplode(obj, dx, dy, dz) {
    obj.userData.basePos = obj.position.clone();
    obj.userData.explodeOffset = new THREE.Vector3(dx || 0, dy || 0, dz || 0);
    return obj;
  }

  function tagInteractive(obj, id) {
    obj.userData.componentId = id;
    obj.traverse((child) => {
      child.userData.componentId = id;
    });
    return obj;
  }

  function addEdges(mesh, colorHex, opacity) {
    const geo = new THREE.EdgesGeometry(mesh.geometry);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex || C.cyan,
      transparent: true,
      opacity: opacity !== undefined ? opacity : 0.42
    });
    const wire = new THREE.LineSegments(geo, mat);
    wire.userData.isEdgeLine = true;
    mesh.add(wire);
    return wire;
  }

  function matMetal(colorHex, extra) {
    return new THREE.MeshStandardMaterial(
      Object.assign(
        {
          color: colorHex || C.metalDark,
          metalness: 0.78,
          roughness: 0.24
        },
        extra
      )
    );
  }

  function matGlow(colorHex, intensity, opacity) {
    return new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: intensity !== undefined ? intensity : 1.0,
      metalness: 0.25,
      roughness: 0.22,
      transparent: opacity !== undefined && opacity < 1,
      opacity: opacity !== undefined ? opacity : 1
    });
  }

  // Smooth highlight helper for selectable groups
  function applyGroupHighlight(groupsMap, activeId) {
    Object.keys(groupsMap).forEach((key) => {
      const grp = groupsMap[key];
      const isSelected = activeId && key === activeId;
      const isDimmed = activeId && key !== activeId;
      grp.userData.targetLift = isSelected ? 0.22 : 0;
      grp.traverse((obj) => {
        if (obj.isMesh && obj.material && obj.material.emissiveIntensity !== undefined) {
          if (obj.userData.origEmissive === undefined) {
            obj.userData.origEmissive = obj.material.emissiveIntensity;
          }
          obj.material.emissiveIntensity = isSelected
            ? Math.max(0.85, obj.userData.origEmissive * 1.9)
            : isDimmed
            ? obj.userData.origEmissive * 0.45
            : obj.userData.origEmissive;
        }
      });
    });
  }

  // ========================================================================
  // 13 BESPOKE COMPUTER ARCHITECTURE 3D SCENE BUILDERS
  // ========================================================================
  const SCENES = {
    // ----------------------------------------------------------------------
    // SLIDE 01 — COVER: Detailed Metallic 3D Processor Chip
    // ----------------------------------------------------------------------
    cover_processor() {
      const root = new THREE.Group();

      // PCB Base Substrate
      const substrate = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.22, 3.4),
        matMetal(0x111a2c, { metalness: 0.65, roughness: 0.3 })
      );
      substrate.position.y = -0.36;
      addEdges(substrate, C.cyan, 0.45);
      tagExplode(substrate, 0, -0.9, 0);
      root.add(substrate);

      // Subtle Silicon Interposer
      const interposer = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 0.14, 2.7),
        matMetal(0x18253d, { metalness: 0.85, roughness: 0.18 })
      );
      interposer.position.y = -0.16;
      addEdges(interposer, C.violet, 0.45);
      tagExplode(interposer, 0, -0.25, 0);
      root.add(interposer);

      // Brushed Metallic Central Processor Die with Cyan Circuit Traces
      const coreGroup = new THREE.Group();
      const mainDie = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.24, 1.9),
        matMetal(0x23324d, { metalness: 0.92, roughness: 0.16 })
      );
      mainDie.position.y = 0.05;
      addEdges(mainDie, C.cyan, 0.8);
      coreGroup.add(mainDie);

      // Glowing cyan micro-circuit grid etched on the surface
      for (let i = -2; i <= 2; i++) {
        const lineH = new THREE.Mesh(
          new THREE.BoxGeometry(1.65, 0.02, 0.03),
          matGlow(C.cyan, 1.15)
        );
        lineH.position.set(0, 0.18, i * 0.34);
        coreGroup.add(lineH);

        const lineV = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.02, 1.65),
          matGlow(i === 0 ? C.violet : C.cyan, 1.05)
        );
        lineV.position.set(i * 0.34, 0.18, 0);
        coreGroup.add(lineV);
      }

      // Central jewel core block
      const centerCore = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.1, 0.62),
        matGlow(C.cyan, 0.85, 0.92)
      );
      centerCore.position.y = 0.21;
      addEdges(centerCore, C.white, 0.75);
      coreGroup.add(centerCore);
      tagExplode(coreGroup, 0, 0.45, 0);
      root.add(coreGroup);

      // Metallic Heat Spreader Bevel Frame hovering cleanly above
      const frameGroup = new THREE.Group();
      const fMat = matMetal(0x364766, { metalness: 0.94, roughness: 0.18 });
      const bH = new THREE.BoxGeometry(2.55, 0.1, 0.2);
      const bV = new THREE.BoxGeometry(0.2, 0.1, 2.15);
      [
        [bH, 0, 0.42, -1.18],
        [bH, 0, 0.42, 1.18],
        [bV, -1.18, 0.42, 0],
        [bV, 1.18, 0.42, 0]
      ].forEach(([g, x, y, z]) => {
        const m = new THREE.Mesh(g, fMat);
        m.position.set(x, y, z);
        addEdges(m, C.cyan, 0.35);
        frameGroup.add(m);
      });
      tagExplode(frameGroup, 0, 1.15, 0);
      root.add(frameGroup);

      // Floating Electronic Components (SMD micro-capacitors & modules around chip)
      const floaters = [];
      const smdGeo = new THREE.BoxGeometry(0.22, 0.1, 0.12);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const smd = new THREE.Mesh(
          smdGeo,
          matMetal(i % 2 === 0 ? 0x2d3f5e : 0x3a2d5e, {
            emissive: i % 2 === 0 ? C.cyan : C.violet,
            emissiveIntensity: 0.32
          })
        );
        const r = 2.08;
        smd.position.set(Math.cos(a) * r, -0.05 + (i % 2) * 0.22, Math.sin(a) * r);
        smd.rotation.y = -a;
        addEdges(smd, i % 2 === 0 ? C.cyan : C.violet, 0.6);
        tagExplode(smd, Math.cos(a) * 0.75, 0.3, Math.sin(a) * 0.75);
        root.add(smd);
        floaters.push({ mesh: smd, baseY: smd.position.y, phase: i * 0.8 });
      }

      // Precision Halo Ring + Animated Data Particles
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.55, 0.018, 10, 80),
        matGlow(C.cyan, 1.0, 0.45)
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.32;
      tagExplode(ring, 0, -0.7, 0);
      root.add(ring);

      const particles = [];
      const pMatC = matGlow(C.cyan, 1.7);
      const pMatV = matGlow(C.violet, 1.7);
      for (let i = 0; i < 12; i++) {
        const p = new THREE.Mesh(SHARED_GEO.particle, i % 2 === 0 ? pMatC : pMatV);
        root.add(p);
        particles.push({ mesh: p, angle: (i / 12) * Math.PI * 2, radius: 1.9 + (i % 3) * 0.35, speed: 0.55 + (i % 2) * 0.25, y: -0.25 + (i % 3) * 0.26 });
      }

      return {
        group: root,
        update(t) {
          floaters.forEach((f) => {
            f.mesh.position.y = f.mesh.userData.basePos.y + Math.sin(t * 1.8 + f.phase) * 0.08 + (f.mesh.userData.explodeOffset.y * (this._explode || 0));
          });
          particles.forEach((p) => {
            const a = p.angle + t * p.speed;
            p.mesh.position.set(Math.cos(a) * p.radius, p.y + Math.sin(t * 2 + p.angle) * 0.08, Math.sin(a) * p.radius);
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 02 — WHAT IS COMPUTER ARCHITECTURE? (Interactive Exploded System)
    // ----------------------------------------------------------------------
    architecture_exploded() {
      const root = new THREE.Group();
      const parts = {};

      // Motherboard Reference Plane
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.1, 3.2),
        matMetal(0x0d1626, { metalness: 0.6, roughness: 0.4 })
      );
      board.position.y = -1.1;
      addEdges(board, C.cyan, 0.28);
      tagExplode(board, 0, -0.65, 0);
      root.add(board);

      // 1. CPU (Center Hero Component)
      const cpu = new THREE.Group();
      const cpuBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.32, 1.15),
        matMetal(0x1f3352, { emissive: C.cyan, emissiveIntensity: 0.28 })
      );
      addEdges(cpuBody, C.cyan, 0.9);
      cpu.add(cpuBody);
      for (let ix = -1; ix <= 1; ix += 2) {
        for (let iz = -1; iz <= 1; iz += 2) {
          const sub = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), matGlow(C.cyan, 0.9));
          sub.position.set(ix * 0.26, 0.18, iz * 0.26);
          cpu.add(sub);
        }
      }
      cpu.position.set(-0.2, 0.65, -0.2);
      tagExplode(cpu, 0, 0.85, 0);
      tagInteractive(cpu, 'cpu');
      root.add(cpu);
      parts.cpu = cpu;

      // 2. Cache (High-Speed Layer Directly Beneath/Beside CPU)
      const cache = new THREE.Group();
      const cacheBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.14, 0.38),
        matMetal(0x1b2d4c, { emissive: C.cyan, emissiveIntensity: 0.55 })
      );
      addEdges(cacheBar, C.white, 0.7);
      cache.add(cacheBar);
      cache.position.set(-0.2, 0.12, 0.62);
      tagExplode(cache, 0, 0.35, 0.55);
      tagInteractive(cache, 'cache');
      root.add(cache);
      parts.cache = cache;

      // 3. RAM (Twin Vertical Memory Modules on Right)
      const ram = new THREE.Group();
      [-0.22, 0.22].forEach((offset) => {
        const stick = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.72, 1.75),
          matMetal(0x1e2245, { emissive: C.violet, emissiveIntensity: 0.35 })
        );
        stick.position.set(offset, 0, 0);
        addEdges(stick, C.violet, 0.85);
        ram.add(stick);
      });
      ram.position.set(1.35, 0.05, -0.15);
      tagExplode(ram, 0.75, 0.35, 0);
      tagInteractive(ram, 'ram');
      root.add(ram);
      parts.ram = ram;

      // 4. Storage (SSD Drive Block on Left-Lower)
      const storage = new THREE.Group();
      const ssd = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.16, 0.72),
        matMetal(0x18253a, { emissive: C.cyanDeep, emissiveIntensity: 0.4 })
      );
      addEdges(ssd, C.cyan, 0.65);
      storage.add(ssd);
      const chip1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.38), matGlow(C.violet, 0.65));
      chip1.position.set(-0.25, 0.1, 0);
      storage.add(chip1);
      storage.position.set(-1.25, -0.58, 0.55);
      tagExplode(storage, -0.75, -0.2, 0.45);
      tagInteractive(storage, 'storage');
      root.add(storage);
      parts.storage = storage;

      // 5. I/O Component Manifold (Front-Left Ports Block)
      const io = new THREE.Group();
      const ioBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.32, 0.42),
        matMetal(0x283652, { emissive: C.violet, emissiveIntensity: 0.25 })
      );
      addEdges(ioBox, C.white, 0.55);
      io.add(ioBox);
      [-0.3, 0, 0.3].forEach((px) => {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), matGlow(C.cyan, 1.1));
        port.position.set(px, 0, 0.22);
        io.add(port);
      });
      io.position.set(-1.35, -0.45, -0.85);
      tagExplode(io, -0.75, 0.1, -0.55);
      tagInteractive(io, 'io');
      root.add(io);
      parts.io = io;

      // Animated Data Pathways Connecting All Components
      const routes = [
        [new THREE.Vector3(-0.2, 0.55, -0.2), new THREE.Vector3(-0.2, 0.12, 0.62), C.cyan],
        [new THREE.Vector3(-0.2, 0.12, 0.62), new THREE.Vector3(1.25, 0.05, -0.15), C.violet],
        [new THREE.Vector3(1.25, -0.15, 0.2), new THREE.Vector3(-1.2, -0.55, 0.55), C.cyan],
        [new THREE.Vector3(-0.35, 0.5, -0.35), new THREE.Vector3(-1.35, -0.45, -0.85), C.violet]
      ];
      const pulses = [];
      routes.forEach(([a, b, col], idx) => {
        const mid = a.clone().lerp(b, 0.5);
        mid.y -= 0.18;
        const curve = new THREE.CatmullRomCurve3([a, mid, b]);
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(20)),
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
        );
        root.add(line);
        const p = new THREE.Mesh(SHARED_GEO.particle, matGlow(col, 1.9));
        root.add(p);
        pulses.push({ mesh: p, curve, phase: idx * 0.27, speed: 0.52 });
      });

      return {
        group: root,
        selectComponent(id) {
          applyGroupHighlight(parts, id);
        },
        update(t) {
          pulses.forEach((p) => {
            const u = (t * p.speed + p.phase) % 1;
            p.mesh.position.copy(p.curve.getPointAt(u));
          });
          Object.values(parts).forEach((grp) => {
            const lift = grp.userData.targetLift || 0;
            grp.userData.currLift = (grp.userData.currLift || 0) + (lift - (grp.userData.currLift || 0)) * 0.12;
            grp.position.y += grp.userData.currLift;
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 03 — WHY EVOLVING? (Traditional -> Modern Processor Transformation)
    // ----------------------------------------------------------------------
    evolution_morph() {
      const root = new THREE.Group();
      let mode = 'auto';
      let morph = 0;

      // Base Substrate (smoothly widens and slims during transformation)
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.26, 2.6),
        matMetal(0x162236, { metalness: 0.72, roughness: 0.28 })
      );
      base.position.y = -0.4;
      addEdges(base, C.cyan, 0.45);
      tagExplode(base, 0, -0.75, 0);
      root.add(base);

      // Traditional Chunky Single-Core Block (fades & shrinks as modern tiles emerge)
      const oldBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.85, 1.55),
        matMetal(0x3a4254, { emissive: C.heatWarm, emissiveIntensity: 0.35, transparent: true, opacity: 1 })
      );
      oldBlock.position.y = 0.2;
      addEdges(oldBlock, C.heatWarm, 0.65);
      tagExplode(oldBlock, 0, 0.5, 0);
      root.add(oldBlock);

      // Modern Multi-Engine Cluster (emerges seamlessly into place!)
      const modernGroup = new THREE.Group();
      const modernTiles = [];
      const layout = [
        [-0.78, -0.72, 0.62, 0.24, 0.62, C.cyan],
        [0.0, -0.72, 0.62, 0.24, 0.62, C.cyan],
        [0.78, -0.72, 0.62, 0.24, 0.62, C.cyan],
        [-0.78, 0.08, 0.62, 0.24, 0.62, C.cyan],
        [0.0, 0.08, 0.62, 0.28, 0.62, C.violet],
        [0.78, 0.08, 0.62, 0.28, 0.62, C.violet],
        [-0.4, 0.82, 1.35, 0.2, 0.45, C.cyan],
        [0.78, 0.82, 0.62, 0.22, 0.45, C.violet]
      ];
      layout.forEach(([x, z, w, h, d, col]) => {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          matMetal(0x162944, { emissive: col, emissiveIntensity: 0.55, transparent: true, opacity: 0 })
        );
        m.position.set(x, 0.05, z);
        addEdges(m, col, 0.8);
        modernGroup.add(m);
        modernTiles.push({ mesh: m, targetPos: new THREE.Vector3(x, 0.05, z) });
      });
      tagExplode(modernGroup, 0, 0.75, 0);
      root.add(modernGroup);

      // Surrounding energy ring showing efficiency shift
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.025, 10, 64),
        matGlow(C.cyan, 1.2, 0.6)
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -0.25;
      root.add(halo);

      return {
        group: root,
        selectComponent(id) {
          mode = id || 'auto';
        },
        update(t) {
          const targetMorph =
            mode === 'before' ? 0 : mode === 'after' ? 1 : (Math.sin(t * 0.75 - Math.PI / 2) + 1) * 0.5;
          morph += (targetMorph - morph) * 0.08;

          // Base expands into modern thin wide substrate
          base.scale.set(1 + morph * 0.32, 1 - morph * 0.35, 1 + morph * 0.25);

          // Traditional block scales down and fades cleanly
          oldBlock.scale.setScalar(Math.max(0.01, 1 - morph * 0.92));
          oldBlock.material.opacity = Math.max(0, 1 - morph * 1.25);
          oldBlock.visible = morph < 0.88;

          // Modern multi-unit silicon tiles slide outward & illuminate
          modernTiles.forEach((tile) => {
            const s = Math.max(0.01, morph);
            tile.mesh.scale.set(s, s, s);
            tile.mesh.position.set(tile.targetPos.x * morph, 0.04 + (1 - morph) * 0.45, tile.targetPos.z * morph);
            tile.mesh.material.opacity = Math.min(1, morph * 1.2);
          });
          modernGroup.visible = morph > 0.06;

          halo.material.color.setHex(morph > 0.5 ? C.cyan : C.heatWarm);
          halo.material.emissive.setHex(morph > 0.5 ? C.cyan : C.heatWarm);
          halo.scale.setScalar(0.82 + morph * 0.25);
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 04 — MULTI-CORE PROCESSORS (Single-Core vs. 8-Core Comparison)
    // ----------------------------------------------------------------------
    multicore_compare() {
      const root = new THREE.Group();
      let focusMode = 'compare';

      // LEFT: Single-Core Processor (Sequential Queue)
      const singleGroup = new THREE.Group();
      singleGroup.position.set(-1.85, -0.1, 0);
      const sSub = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 1.45), matMetal(0x151e30));
      addEdges(sSub, C.muted, 0.6);
      singleGroup.add(sSub);

      const sCoreMat = matMetal(0x222e47, { emissive: C.violet, emissiveIntensity: 0.45 });
      const sCore = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.26, 0.75), sCoreMat);
      sCore.position.y = 0.2;
      addEdges(sCore, C.violet, 0.9);
      singleGroup.add(sCore);

      // Queue of tasks waiting one-by-one behind the single core
      const singleQueue = [];
      for (let i = 0; i < 4; i++) {
        const q = new THREE.Mesh(SHARED_GEO.smallNode, matGlow(C.violet, 1.5));
        singleGroup.add(q);
        singleQueue.push({ mesh: q, idx: i });
      }
      tagExplode(singleGroup, -0.75, 0, 0);
      root.add(singleGroup);

      // RIGHT: 8-Core Processor (2x4 Parallel Grid)
      const multiGroup = new THREE.Group();
      multiGroup.position.set(1.05, -0.1, 0);
      const mSub = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.2, 2.05), matMetal(0x111d32));
      addEdges(mSub, C.cyan, 0.65);
      multiGroup.add(mSub);

      const cores = [];
      const taskStreams = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const idx = r * 4 + c;
          const x = -0.9 + c * 0.6;
          const z = (r - 0.5) * 0.78;
          const cMat = matMetal(0x162d47, { emissive: C.cyan, emissiveIntensity: 0.25 });
          const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.54), cMat);
          coreMesh.position.set(x, 0.22, z);
          addEdges(coreMesh, C.cyan, 0.85);
          tagExplode(coreMesh, (c - 1.5) * 0.16, 0.55, (r - 0.5) * 0.25);
          multiGroup.add(coreMesh);
          cores.push({ mesh: coreMesh, mat: cMat, phase: idx * 0.75 });

          // Parallel task orb dropping into each core
          const orb = new THREE.Mesh(SHARED_GEO.particle, matGlow(idx % 2 === 0 ? C.cyan : C.violet, 1.8));
          multiGroup.add(orb);
          taskStreams.push({ mesh: orb, x, z, phase: idx * 0.31 });
        }
      }
      tagExplode(multiGroup, 0.5, 0, 0);
      root.add(multiGroup);

      return {
        group: root,
        selectComponent(id) {
          focusMode = id || 'compare';
        },
        update(t) {
          // Smooth focus toggle
          const targetMultiX = focusMode === 'focus8' ? 0 : 1.05;
          multiGroup.userData.basePos.x += (targetMultiX - multiGroup.userData.basePos.x) * 0.1;
          singleGroup.visible = focusMode !== 'focus8';

          // Single-core sequential pulse (slow bottlenecked processing)
          singleQueue.forEach((q) => {
            const u = ((t * 0.45 + q.idx * 0.25) % 1);
            q.mesh.position.set(0, 1.45 - u * 1.2, 0.8 - u * 0.8);
          });
          sCoreMat.emissiveIntensity = 0.35 + Math.abs(Math.sin(t * 2.2)) * 0.75;

          // All 8 cores lighting up independently & processing tasks in parallel!
          cores.forEach((core) => {
            const act = (Math.sin(t * 3.1 + core.phase) + 1) * 0.5;
            core.mat.emissiveIntensity = 0.2 + act * 1.15;
          });
          taskStreams.forEach((ts) => {
            const u = (t * 0.95 + ts.phase) % 1;
            ts.mesh.position.set(ts.x, 1.35 - u * 1.08, ts.z);
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 05 — AI ACCELERATORS (3 Distinct Processors: CPU, GPU, NPU)
    // ----------------------------------------------------------------------
    ai_accelerators() {
      const root = new THREE.Group();
      const parts = {};
      const particles = [];

      // 1. CPU (Left): Few large cores + control block
      const cpu = new THREE.Group();
      cpu.position.set(-2.15, 0, 0);
      const cpuBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 1.45), matMetal(0x162238));
      addEdges(cpuBase, C.white, 0.55);
      cpu.add(cpuBase);
      for (let i = 0; i < 4; i++) {
        const core = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.24, 0.5),
          matMetal(0x213554, { emissive: C.cyan, emissiveIntensity: 0.32 })
        );
        core.position.set((i % 2 - 0.5) * 0.62, 0.2, (Math.floor(i / 2) - 0.5) * 0.62);
        addEdges(core, C.cyan, 0.75);
        cpu.add(core);
      }
      // Sequential CPU logic stream
      for (let i = 0; i < 3; i++) {
        const p = new THREE.Mesh(SHARED_GEO.particle, matGlow(C.white, 1.6));
        cpu.add(p);
        particles.push({ type: 'cpu', mesh: p, phase: i * 0.33 });
      }
      tagExplode(cpu, -0.75, 0.25, 0);
      tagInteractive(cpu, 'cpu');
      root.add(cpu);
      parts.cpu = cpu;

      // 2. GPU (Center): Wide grid of many parallel cores
      const gpu = new THREE.Group();
      gpu.position.set(0, 0, 0);
      const gpuBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 1.75), matMetal(0x111f35));
      addEdges(gpuBase, C.cyan, 0.75);
      gpu.add(gpuBase);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const tile = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.16, 0.22),
            matMetal(0x14314a, { emissive: C.cyan, emissiveIntensity: 0.45 })
          );
          tile.position.set(-0.64 + c * 0.32, 0.16, -0.6 + r * 0.3);
          gpu.add(tile);
        }
      }
      // Wide parallel wave of GPU particles
      for (let i = 0; i < 10; i++) {
        const p = new THREE.Mesh(SHARED_GEO.dotTiny, matGlow(C.cyan, 1.9));
        gpu.add(p);
        particles.push({ type: 'gpu', mesh: p, lane: (i % 5 - 2) * 0.3, phase: (i >= 5 ? 0.5 : 0) + (i % 5) * 0.06 });
      }
      tagExplode(gpu, 0, 0.55, 0);
      tagInteractive(gpu, 'gpu');
      root.add(gpu);
      parts.gpu = gpu;

      // 3. NPU (Right): Compact 3D Neural Matrix Engine (Violet + Cyan)
      const npu = new THREE.Group();
      npu.position.set(2.15, 0, 0);
      const npuBase = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.35), matMetal(0x1b1636));
      addEdges(npuBase, C.violet, 0.8);
      npu.add(npuBase);

      // 3x3x3 compact neural tensor matrix
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = 0; iy < 3; iy++) {
          for (let iz = -1; iz <= 1; iz++) {
            const cell = new THREE.Mesh(
              new THREE.BoxGeometry(0.22, 0.22, 0.22),
              matMetal(0x281c52, { emissive: (ix + iy + iz) % 2 === 0 ? C.violet : C.cyan, emissiveIntensity: 0.55 })
            );
            cell.position.set(ix * 0.34, 0.26 + iy * 0.34, iz * 0.34);
            npu.add(cell);
          }
        }
      }
      // Swirling matrix pulses inside NPU
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(SHARED_GEO.particle, matGlow(C.violet, 2.0));
        npu.add(p);
        particles.push({ type: 'npu', mesh: p, phase: (i / 6) * Math.PI * 2, layer: (i % 3) * 0.34 + 0.26 });
      }
      tagExplode(npu, 0.75, 0.25, 0);
      tagInteractive(npu, 'npu');
      root.add(npu);
      parts.npu = npu;

      return {
        group: root,
        selectComponent(id) {
          applyGroupHighlight(parts, id === 'all' ? null : id);
        },
        update(t) {
          particles.forEach((p) => {
            if (p.type === 'cpu') {
              const u = (t * 0.75 + p.phase) % 1;
              p.mesh.position.set(Math.cos(u * Math.PI * 2) * 0.32, 0.55, Math.sin(u * Math.PI * 2) * 0.32);
            } else if (p.type === 'gpu') {
              const u = (t * 1.1 + p.phase) % 1;
              p.mesh.position.set(-0.8 + u * 1.6, 0.42, p.lane);
            } else {
              const a = t * 1.6 + p.phase;
              p.mesh.position.set(Math.cos(a) * 0.62, p.layer, Math.sin(a) * 0.62);
            }
          });
          Object.values(parts).forEach((grp) => {
            const lift = grp.userData.targetLift || 0;
            grp.userData.currLift = (grp.userData.currLift || 0) + (lift - (grp.userData.currLift || 0)) * 0.12;
            grp.position.y += grp.userData.currLift;
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 06 — ENERGY-EFFICIENT ARCHITECTURE (Heat Waves + Battery + Temp)
    // ----------------------------------------------------------------------
    energy_efficiency() {
      const root = new THREE.Group();
      let mode = 'both';

      // LEFT: High-Power Chip (Warm Heat Waves + High Temp + Draining Battery)
      const hotGroup = new THREE.Group();
      hotGroup.position.set(-1.45, -0.35, 0);

      const hotChip = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.24, 1.5),
        matMetal(0x2b1a22, { emissive: C.heatWarm, emissiveIntensity: 0.65 })
      );
      addEdges(hotChip, C.heatWarm, 0.9);
      hotGroup.add(hotChip);

      // Rising Heat Wave Rings
      const heatRings = [];
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.45 + i * 0.12, 0.025, 8, 36),
          matGlow(C.heatWarm, 1.3, 0.65)
        );
        ring.rotation.x = Math.PI / 2;
        hotGroup.add(ring);
        heatRings.push({ mesh: ring, phase: i * 0.25 });
      }

      // High Thermometer Gauge beside hot chip
      const hotThermBg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 1.4, 14),
        matMetal(0x161d2b, { transparent: true, opacity: 0.4 })
      );
      hotThermBg.position.set(-1.05, 0.6, 0);
      hotGroup.add(hotThermBg);
      const hotThermFill = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.18, 12), matGlow(C.heatWarm, 1.4));
      hotThermFill.position.set(-1.05, 0.48, 0);
      hotGroup.add(hotThermFill);

      // Draining Battery Indicator (front of hot chip)
      const hotBatShell = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.28, 0.28),
        matMetal(0x182133, { transparent: true, opacity: 0.35 })
      );
      hotBatShell.position.set(0, -0.02, 1.15);
      addEdges(hotBatShell, C.heatWarm, 0.65);
      hotGroup.add(hotBatShell);
      const hotBatFill = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.2, 0.2), matGlow(C.heatWarm, 1.3));
      hotBatFill.position.set(0, -0.02, 1.15);
      hotGroup.add(hotBatFill);

      tagExplode(hotGroup, -0.65, 0, 0);
      root.add(hotGroup);

      // RIGHT: Energy-Efficient Chip (Cool Cyan + Low Temp + Full Battery)
      const coolGroup = new THREE.Group();
      coolGroup.position.set(1.45, -0.35, 0);

      const coolChip = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.2, 1.5),
        matMetal(0x11253b, { emissive: C.cyan, emissiveIntensity: 0.45 })
      );
      addEdges(coolChip, C.cyan, 0.9);
      coolGroup.add(coolChip);

      // Subtle cool air wave
      const coolRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.018, 8, 40),
        matGlow(C.cyan, 1.0, 0.42)
      );
      coolRing.rotation.x = Math.PI / 2;
      coolRing.position.y = 0.35;
      coolGroup.add(coolRing);

      // Low Cool Thermometer Gauge
      const coolThermBg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 1.4, 14),
        matMetal(0x161d2b, { transparent: true, opacity: 0.4 })
      );
      coolThermBg.position.set(1.05, 0.6, 0);
      coolGroup.add(coolThermBg);
      const coolThermFill = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 12), matGlow(C.cyan, 1.3));
      coolThermFill.position.set(1.05, 0.12, 0);
      coolGroup.add(coolThermFill);

      // High Full Battery Indicator
      const coolBatShell = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.28, 0.28),
        matMetal(0x182133, { transparent: true, opacity: 0.35 })
      );
      coolBatShell.position.set(0, -0.02, 1.15);
      addEdges(coolBatShell, C.coolGood, 0.75);
      coolGroup.add(coolBatShell);
      const coolBatFill = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.2), matGlow(C.coolGood, 1.2));
      coolBatFill.position.set(0, -0.02, 1.15);
      coolGroup.add(coolBatFill);

      tagExplode(coolGroup, 0.65, 0, 0);
      root.add(coolGroup);

      return {
        group: root,
        selectComponent(id) {
          mode = id || 'both';
        },
        update(t) {
          hotGroup.visible = mode !== 'efficient';
          const targetCoolX = mode === 'efficient' ? 0 : 1.45;
          coolGroup.userData.basePos.x += (targetCoolX - coolGroup.userData.basePos.x) * 0.1;

          // Animate heat waves rising steadily from high-power chip
          heatRings.forEach((hr) => {
            const u = (t * 0.55 + hr.phase) % 1;
            hr.mesh.position.y = 0.2 + u * 1.45;
            hr.mesh.scale.setScalar(0.8 + u * 0.55);
            hr.mesh.material.opacity = (1 - u) * 0.75;
          });

          // Animate high-power battery draining repeatedly vs. efficient battery staying high
          const drain = 1 - ((t * 0.28) % 0.78);
          hotBatFill.scale.x = Math.max(0.12, drain);
          hotBatFill.position.x = -0.41 * (1 - hotBatFill.scale.x);

          coolRing.position.y = 0.3 + Math.sin(t * 1.5) * 0.08;
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 07 — CHIPLET-BASED ARCHITECTURE (Exploded -> Assembled Chiplets)
    // ----------------------------------------------------------------------
    chiplet_assembly() {
      const root = new THREE.Group();
      const parts = {};

      // Shared Base Substrate / Interposer
      const interposer = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.5), matMetal(0x111c30));
      base.position.y = -0.52;
      addEdges(base, C.cyan, 0.55);
      interposer.add(base);

      // Internal glowing interconnect traces on substrate
      [-0.45, 0, 0.45].forEach((z) => {
        const bus = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.03, 0.05), matGlow(C.cyan, 1.1));
        bus.position.set(0, -0.39, z);
        interposer.add(bus);
      });
      tagExplode(interposer, 0, -0.85, 0);
      tagInteractive(interposer, 'interposer');
      root.add(interposer);
      parts.interposer = interposer;

      // Compute Chiplet A (Left)
      const computeA = new THREE.Group();
      const cA = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.26, 1.5),
        matMetal(0x162d49, { emissive: C.cyan, emissiveIntensity: 0.35 })
      );
      addEdges(cA, C.cyan, 0.9);
      computeA.add(cA);
      computeA.position.set(-1.02, -0.22, 0);
      tagExplode(computeA, -0.85, 0.55, 0);
      tagInteractive(computeA, 'computeA');
      root.add(computeA);
      parts.computeA = computeA;

      // I/O & Memory Die (Center)
      const iodie = new THREE.Group();
      const ioMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.28, 1.75),
        matMetal(0x211a44, { emissive: C.violet, emissiveIntensity: 0.45 })
      );
      addEdges(ioMesh, C.violet, 0.9);
      iodie.add(ioMesh);
      iodie.position.set(0, -0.21, 0);
      tagExplode(iodie, 0, 0.9, 0);
      tagInteractive(iodie, 'iodie');
      root.add(iodie);
      parts.iodie = iodie;

      // Compute Chiplet B (Right)
      const computeB = new THREE.Group();
      const cB = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.26, 1.5),
        matMetal(0x162d49, { emissive: C.cyan, emissiveIntensity: 0.35 })
      );
      addEdges(cB, C.cyan, 0.9);
      computeB.add(cB);
      computeB.position.set(1.02, -0.22, 0);
      tagExplode(computeB, 0.85, 0.55, 0);
      tagInteractive(computeB, 'computeB');
      root.add(computeB);
      parts.computeB = computeB;

      // Animated data orbs shuttling across chiplets
      const shuttles = [];
      for (let i = 0; i < 6; i++) {
        const s = new THREE.Mesh(SHARED_GEO.particle, matGlow(i % 2 === 0 ? C.cyan : C.violet, 1.9));
        interposer.add(s);
        shuttles.push({ mesh: s, z: ((i % 3) - 1) * 0.45, phase: i * 0.4 });
      }

      return {
        group: root,
        selectComponent(id) {
          applyGroupHighlight(parts, id);
        },
        update(t) {
          // Gentle breathing assembly animation when user hasn't manually forced Explode
          const autoBreath = (Math.sin(t * 0.85) + 1) * 0.22;
          if (!this._manualExplode) {
            computeA.position.x = computeA.userData.basePos.x - autoBreath * 0.85;
            computeA.position.y = computeA.userData.basePos.y + autoBreath * 0.55;
            computeB.position.x = computeB.userData.basePos.x + autoBreath * 0.85;
            computeB.position.y = computeB.userData.basePos.y + autoBreath * 0.55;
            iodie.position.y = iodie.userData.basePos.y + autoBreath * 0.85;
          }
          shuttles.forEach((s) => {
            s.mesh.position.set(Math.sin(t * 1.9 + s.phase) * 1.1, -0.35, s.z);
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 08 — 3D CHIP & MEMORY STACKING (Flat 2D vs. 3D Vertically Stacked)
    // ----------------------------------------------------------------------
    stacking_3d() {
      const root = new THREE.Group();
      let mode = 'compare';

      // LEFT: Flat 2D Spread-Out Design (Long horizontal travel distance)
      const flatGroup = new THREE.Group();
      flatGroup.position.set(-1.55, -0.65, 0);
      const flatBoard = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 2.2), matMetal(0x11192b));
      addEdges(flatBoard, C.muted, 0.5);
      flatGroup.add(flatBoard);

      const flatCoords = [
        [-0.65, -0.58],
        [0.65, -0.58],
        [-0.65, 0.58],
        [0.65, 0.58]
      ];
      flatCoords.forEach(([x, z]) => {
        const chip = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.14, 0.65),
          matMetal(0x1c2840, { emissive: C.violet, emissiveIntensity: 0.25 })
        );
        chip.position.set(x, 0.14, z);
        addEdges(chip, C.violet, 0.7);
        flatGroup.add(chip);
      });

      // Long slow horizontal signal trace on flat board
      const flatLine = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.025, 0.04), matGlow(C.violet, 0.9));
      flatLine.position.set(0, 0.1, 0);
      flatGroup.add(flatLine);
      const slowPulse = new THREE.Mesh(SHARED_GEO.particle, matGlow(C.violet, 1.9));
      flatGroup.add(slowPulse);
      tagExplode(flatGroup, -0.65, 0, 0);
      root.add(flatGroup);

      // RIGHT: 3D Vertically Stacked Memory Tower (Compact footprint, vertical TSVs)
      const stackGroup = new THREE.Group();
      stackGroup.position.set(1.45, -0.65, 0);
      const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.16, 1.55), matMetal(0x13223b));
      addEdges(sBase, C.cyan, 0.8);
      stackGroup.add(sBase);

      // 6 Stacked Memory Layers
      for (let i = 0; i < 6; i++) {
        const layer = new THREE.Mesh(
          new THREE.BoxGeometry(1.18, 0.12, 1.18),
          matMetal(0x132e47, { emissive: i === 0 ? C.violet : C.cyan, emissiveIntensity: 0.28 + i * 0.08 })
        );
        layer.position.set(0, 0.22 + i * 0.26, 0);
        addEdges(layer, i === 0 ? C.violet : C.cyan, 0.85);
        tagExplode(layer, 0, i * 0.22, 0);
        stackGroup.add(layer);
      }

      // Vertical Through-Silicon Via (TSV) columns + high-speed vertical pulses
      const fastPulses = [];
      [-0.32, 0.32].forEach((vx) => {
        [-0.32, 0.32].forEach((vz, idx) => {
          const tsv = new THREE.Mesh(
            new THREE.CylinderGeometry(0.024, 0.024, 1.75, 8),
            matGlow(C.cyan, 1.2, 0.7)
          );
          tsv.position.set(vx, 0.95, vz);
          stackGroup.add(tsv);

          const fp = new THREE.Mesh(SHARED_GEO.dotTiny, matGlow(C.white, 2.2));
          stackGroup.add(fp);
          fastPulses.push({ mesh: fp, x: vx, z: vz, phase: (vx + vz + idx) * 0.45 });
        });
      });
      tagExplode(stackGroup, 0.35, 0, 0);
      root.add(stackGroup);

      return {
        group: root,
        selectComponent(id) {
          mode = id || 'compare';
        },
        update(t) {
          flatGroup.visible = mode !== 'stack';
          const targetStackX = mode === 'stack' ? 0 : 1.45;
          stackGroup.userData.basePos.x += (targetStackX - stackGroup.userData.basePos.x) * 0.1;

          // Slow long horizontal travel on flat board
          slowPulse.position.set(Math.sin(t * 1.1) * 0.82, 0.18, Math.cos(t * 0.55) * 0.55);

          // Rapid vertical data travel straight up & down the 3D memory tower
          fastPulses.forEach((fp) => {
            const u = (t * 1.85 + fp.phase) % 1;
            fp.mesh.position.set(fp.x, 0.15 + u * 1.65, fp.z);
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 09 — CLOUD & DISTRIBUTED COMPUTING (Laptop <-> Cloud <-> Servers)
    // ----------------------------------------------------------------------
    cloud_distributed() {
      const root = new THREE.Group();
      const parts = {};

      // 1. User Laptop (Left)
      const laptop = new THREE.Group();
      laptop.position.set(-2.25, -0.45, 0.25);
      const kb = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.8), matMetal(0x273552));
      addEdges(kb, C.cyan, 0.65);
      laptop.add(kb);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.72, 0.05),
        matMetal(0x16243d, { emissive: C.cyan, emissiveIntensity: 0.35 })
      );
      screen.position.set(0, 0.36, -0.38);
      screen.rotation.x = -0.18;
      addEdges(screen, C.cyan, 0.9);
      laptop.add(screen);
      tagExplode(laptop, -0.65, 0, 0);
      tagInteractive(laptop, 'laptop');
      root.add(laptop);
      parts.laptop = laptop;

      // 2. Cloud / Internet Relay Node (Center-Top)
      const cloud = new THREE.Group();
      cloud.position.set(-0.2, 0.65, 0);
      const cloudCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.52, 1),
        matMetal(0x1a2847, { emissive: C.cyan, emissiveIntensity: 0.45, wireframe: true })
      );
      cloud.add(cloudCore);
      const cloudRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.022, 10, 48),
        matGlow(C.violet, 1.3, 0.75)
      );
      cloudRing.rotation.x = Math.PI / 2.3;
      cloud.add(cloudRing);
      tagExplode(cloud, 0, 0.75, 0);
      tagInteractive(cloud, 'cloud');
      root.add(cloud);
      parts.cloud = cloud;

      // 3. Connected Remote Server Racks (Right)
      const servers = new THREE.Group();
      servers.position.set(1.85, -0.15, 0);
      const rackOffsets = [
        [0, -0.95],
        [0.45, 0],
        [0, 0.95]
      ];
      rackOffsets.forEach(([rx, rz]) => {
        const rack = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 1.75, 0.68),
          matMetal(0x131d32, { emissive: C.violet, emissiveIntensity: 0.14 })
        );
        rack.position.set(rx, 0, rz);
        addEdges(rack, C.cyan, 0.65);
        servers.add(rack);

        // Glowing server blade LEDs
        for (let b = 0; b < 5; b++) {
          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.05, 0.04),
            matGlow(b % 2 === 0 ? C.cyan : C.violet, 1.3)
          );
          led.position.set(rx - 0.12, -0.58 + b * 0.28, rz + 0.35);
          servers.add(led);
        }
      });
      tagExplode(servers, 0.75, 0, 0);
      tagInteractive(servers, 'servers');
      root.add(servers);
      parts.servers = servers;

      // Animated Request (Cyan) -> Server -> Response (Violet) Curves
      const reqCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.85, -0.1, 0.15),
        new THREE.Vector3(-0.9, 0.55, 0.15),
        new THREE.Vector3(-0.2, 0.65, 0),
        new THREE.Vector3(1.5, 0.15, 0)
      ]);
      const resCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.5, -0.25, 0.55),
        new THREE.Vector3(0.15, 0.15, 0.4),
        new THREE.Vector3(-1.0, -0.25, 0.35),
        new THREE.Vector3(-1.85, -0.3, 0.25)
      ]);

      root.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(reqCurve.getPoints(32)),
          new THREE.LineBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.42 })
        )
      );
      root.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(resCurve.getPoints(32)),
          new THREE.LineBasicMaterial({ color: C.violet, transparent: true, opacity: 0.42 })
        )
      );

      // Extra fan-out links from cloud to top & bottom racks
      [-0.95, 0.95].forEach((rz) => {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-0.2, 0.65, 0),
          new THREE.Vector3(1.55, 0.1, rz)
        ]);
        root.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.3 })));
      });

      const reqPulses = [0, 0.5].map((ph) => {
        const m = new THREE.Mesh(SHARED_GEO.smallNode, matGlow(C.cyan, 2.0));
        root.add(m);
        return { mesh: m, phase: ph };
      });
      const resPulses = [0.25, 0.75].map((ph) => {
        const m = new THREE.Mesh(SHARED_GEO.smallNode, matGlow(C.violet, 2.0));
        root.add(m);
        return { mesh: m, phase: ph };
      });

      return {
        group: root,
        selectComponent(id) {
          applyGroupHighlight(parts, id);
        },
        update(t) {
          cloudCore.rotation.y = t * 0.5;
          cloudRing.rotation.z = -t * 0.65;
          reqPulses.forEach((p) => {
            p.mesh.position.copy(reqCurve.getPointAt((t * 0.48 + p.phase) % 1));
          });
          resPulses.forEach((p) => {
            p.mesh.position.copy(resCurve.getPointAt((t * 0.48 + p.phase) % 1));
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 10 — RISC-V ARCHITECTURE (Fixed Design vs. Customizable Modules)
    // ----------------------------------------------------------------------
    riscv_custom() {
      const root = new THREE.Group();

      // LEFT: Fixed Sealed Architecture Block (Visual Contrast)
      const fixedGroup = new THREE.Group();
      fixedGroup.position.set(-2.05, 0, 0);
      const fixedBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 1.3, 1.3),
        matMetal(0x232a38, { roughness: 0.45 })
      );
      addEdges(fixedBox, C.muted, 0.55);
      fixedGroup.add(fixedBox);
      tagExplode(fixedGroup, -0.65, 0, 0);
      root.add(fixedGroup);

      // RIGHT: Customizable Modular RISC-V Processor
      const riscGroup = new THREE.Group();
      riscGroup.position.set(1.05, 0, 0);

      // Base RISC-V Core (always present)
      const baseCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.68, 0),
        matMetal(0x152c47, { emissive: C.cyan, emissiveIntensity: 0.55 })
      );
      addEdges(baseCore, C.white, 0.85);
      riscGroup.add(baseCore);

      // 4 Toggleable Extension Modules (appear & dock smoothly!)
      const modSpecs = [
        { id: 'vector', dir: [1, 0, 0], col: C.cyan, size: 0.48 },
        { id: 'security', dir: [0, 1, 0], col: C.violet, size: 0.44 },
        { id: 'ai', dir: [-1, 0, 0], col: C.violet, size: 0.48 },
        { id: 'float', dir: [0, -1, 0], col: C.cyan, size: 0.44 }
      ];
      const modState = { vector: true, security: true, ai: true, float: false };
      const modMeshes = {};

      modSpecs.forEach((spec) => {
        const [dx, dy, dz] = spec.dir;
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(spec.size, spec.size, spec.size),
          matMetal(0x162440, { emissive: spec.col, emissiveIntensity: 0.65 })
        );
        const dist = 1.25;
        m.position.set(dx * dist, dy * dist, dz * dist);
        addEdges(m, spec.col, 0.95);
        tagExplode(m, dx * 0.75, dy * 0.75, dz * 0.75);
        tagInteractive(m, spec.id);
        riscGroup.add(m);

        // Guide rail connecting core to module
        const railGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(dx * 1.35, dy * 1.35, dz * 1.35)
        ]);
        const rail = new THREE.Line(railGeo, new THREE.LineBasicMaterial({ color: spec.col, transparent: true, opacity: 0.45 }));
        riscGroup.add(rail);

        modMeshes[spec.id] = { mesh: m, rail, currScale: modState[spec.id] ? 1 : 0.001 };
      });

      tagExplode(riscGroup, 0.35, 0, 0);
      root.add(riscGroup);

      return {
        group: root,
        isToggleGroup: true,
        getModuleStates() {
          return Object.assign({}, modState);
        },
        selectComponent(id) {
          if (id && modState[id] !== undefined) {
            modState[id] = !modState[id];
          }
        },
        update(t) {
          baseCore.rotation.y = t * 0.55;
          Object.keys(modMeshes).forEach((id, idx) => {
            const item = modMeshes[id];
            const target = modState[id] ? 1 : 0.001;
            item.currScale += (target - item.currScale) * 0.14;
            item.mesh.scale.setScalar(item.currScale);
            item.mesh.visible = item.currScale > 0.02;
            item.rail.visible = item.currScale > 0.05;
            item.mesh.rotation.y = t * 0.45 + idx;
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 11 — QUANTUM COMPUTING (Qubits + Entanglement + Quantum States)
    // ----------------------------------------------------------------------
    quantum_processor() {
      const root = new THREE.Group();
      const parts = {};

      // 1. Sleek Multi-Stage Cooling Structure (Top)
      const cryo = new THREE.Group();
      const stageMat = matMetal(0x3a4d70, { metalness: 0.92, roughness: 0.16, emissive: C.violetDeep, emissiveIntensity: 0.25 });
      [
        { y: 1.48, r: 1.15 },
        { y: 1.08, r: 0.92 },
        { y: 0.72, r: 0.7 }
      ].forEach((s) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 0.07, 36), stageMat);
        disc.position.y = s.y;
        addEdges(disc, C.cyan, 0.35);
        cryo.add(disc);
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.85, 8), stageMat);
        rod.position.set(Math.cos(a) * 0.5, 1.1, Math.sin(a) * 0.5);
        cryo.add(rod);
      }
      tagExplode(cryo, 0, 0.85, 0);
      tagInteractive(cryo, 'cryo');
      root.add(cryo);
      parts.cryo = cryo;

      // 2. Quantum State Spheres with Orbiting State Particles (Middle)
      const states = new THREE.Group();
      states.position.y = -0.25;
      const outerSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.74, 22, 16),
        new THREE.MeshBasicMaterial({ color: C.cyan, wireframe: true, transparent: true, opacity: 0.24 })
      );
      states.add(outerSphere);

      const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.018, 10, 56), matGlow(C.cyan, 1.4));
      eqRing.rotation.x = Math.PI / 2;
      states.add(eqRing);

      const vRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.016, 10, 56), matGlow(C.violet, 1.3, 0.75));
      states.add(vRing);

      const qOrbs = [];
      for (let i = 0; i < 4; i++) {
        const o = new THREE.Mesh(SHARED_GEO.smallNode, matGlow(i % 2 === 0 ? C.cyan : C.violet, 2.0));
        states.add(o);
        qOrbs.push({ mesh: o, phase: (i / 4) * Math.PI * 2, tilt: (i % 2 === 0 ? 1 : -1) * 0.7 });
      }
      tagExplode(states, 0, 0.1, 0);
      tagInteractive(states, 'states');
      root.add(states);
      parts.states = states;

      // 3. Interconnected Glowing Qubit Lattice (Bottom)
      const qubits = new THREE.Group();
      const qBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 2.3), matMetal(0x0f192d));
      qBase.position.y = -1.38;
      addEdges(qBase, C.cyan, 0.55);
      qubits.add(qBase);

      const qNodes = [];
      for (let ix = -1; ix <= 1; ix++) {
        for (let iz = -1; iz <= 1; iz++) {
          const isEven = (ix + iz) % 2 === 0;
          const q = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 14, 14),
            matGlow(isEven ? C.cyan : C.violet, 1.25)
          );
          q.position.set(ix * 0.68, -1.2, iz * 0.68);
          qubits.add(q);
          qNodes.push(q);
        }
      }
      // Entanglement network lines connecting neighboring qubits
      for (let i = 0; i < qNodes.length; i++) {
        for (let j = i + 1; j < qNodes.length; j++) {
          if (qNodes[i].position.distanceTo(qNodes[j].position) < 0.75) {
            const lGeo = new THREE.BufferGeometry().setFromPoints([qNodes[i].position, qNodes[j].position]);
            qubits.add(new THREE.Line(lGeo, new THREE.LineBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.45 })));
          }
        }
      }
      tagExplode(qubits, 0, -0.75, 0);
      tagInteractive(qubits, 'qubits');
      root.add(qubits);
      parts.qubits = qubits;

      return {
        group: root,
        selectComponent(id) {
          applyGroupHighlight(parts, id);
        },
        update(t) {
          outerSphere.rotation.y = t * 0.28;
          vRing.rotation.y = -t * 0.55;
          qOrbs.forEach((o) => {
            const a = t * 1.45 + o.phase;
            o.mesh.position.set(
              Math.cos(a) * 0.74,
              Math.sin(a) * 0.74 * Math.sin(o.tilt),
              Math.sin(a) * 0.74 * Math.cos(o.tilt)
            );
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 12 — NEUROMORPHIC COMPUTING (Interactive Brain-Inspired Network)
    // ----------------------------------------------------------------------
    neuromorphic_brain() {
      const root = new THREE.Group();
      const neurons = [];
      const spikes = [];
      let burstBoost = 0;

      // Create dual-hemisphere brain-shaped 3D node constellation (36 lightweight nodes)
      const nGeo = new THREE.IcosahedronGeometry(0.11, 1);
      for (let hemi = -1; hemi <= 1; hemi += 2) {
        for (let i = 0; i < 18; i++) {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          // Ellipsoidal hemisphere shape resembling left & right brain lobes
          const x = hemi * (0.28 + Math.abs(Math.sin(phi) * Math.cos(theta)) * 0.92);
          const y = Math.cos(phi) * 0.88 + 0.1;
          const z = Math.sin(phi) * Math.sin(theta) * 1.32;

          const mat = matMetal(0x162742, { emissive: C.cyan, emissiveIntensity: 0.22 });
          const mesh = new THREE.Mesh(nGeo, mat);
          mesh.position.set(x, y, z);
          tagExplode(mesh, hemi * 0.65, y * 0.35, z * 0.25);
          tagInteractive(mesh, 'pulse');
          root.add(mesh);
          neurons.push({ mesh, mat, pos: new THREE.Vector3(x, y, z) });
        }
      }

      // Connect nearby neurons with synaptic pathways + traveling electrical signals
      const linePositions = [];
      for (let i = 0; i < neurons.length; i++) {
        for (let j = i + 1; j < neurons.length; j++) {
          const d = neurons[i].pos.distanceTo(neurons[j].pos);
          if (d < 0.88) {
            linePositions.push(
              neurons[i].pos.x, neurons[i].pos.y, neurons[i].pos.z,
              neurons[j].pos.x, neurons[j].pos.y, neurons[j].pos.z
            );
            if ((i + j) % 3 === 0 && spikes.length < 24) {
              const col = spikes.length % 2 === 0 ? C.cyan : C.violet;
              const sMesh = new THREE.Mesh(SHARED_GEO.dotTiny, matGlow(col, 2.2));
              root.add(sMesh);
              spikes.push({
                mesh: sMesh,
                a: neurons[i],
                b: neurons[j],
                col,
                period: 1.7 + ((i * 5 + j) % 5) * 0.4,
                offset: (i * 0.29) % 2.0
              });
            }
          }
        }
      }

      const synGeo = new THREE.BufferGeometry();
      synGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      const synLines = new THREE.LineSegments(
        synGeo,
        new THREE.LineBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.24 })
      );
      root.add(synLines);

      return {
        group: root,
        selectComponent(id) {
          if (id === 'pulse' || id === 'neurons') {
            burstBoost = 1.0;
            neurons.forEach((n, idx) => {
              n.mat.emissive.setHex(idx % 2 === 0 ? C.cyan : C.violet);
              n.mat.emissiveIntensity = 1.65;
            });
          } else if (id === 'synapses') {
            synLines.material.opacity = 0.65;
          }
        },
        update(t) {
          synLines.material.opacity += (0.24 - synLines.material.opacity) * 0.04;
          burstBoost *= 0.96;

          neurons.forEach((n) => {
            n.mat.emissiveIntensity = Math.max(0.2, n.mat.emissiveIntensity * 0.94);
          });

          spikes.forEach((s) => {
            const speed = 1 + burstBoost * 1.4;
            const cycle = ((t * speed + s.offset) % s.period) / s.period;
            if (cycle < 0.44) {
              s.mesh.visible = true;
              const u = cycle / 0.44;
              s.mesh.position.lerpVectors(s.a.mesh.position, s.b.mesh.position, u);
              if (u > 0.85) {
                s.b.mat.emissive.setHex(s.col);
                s.b.mat.emissiveIntensity = 1.9;
              }
            } else {
              s.mesh.visible = false;
            }
          });
        }
      };
    },

    // ----------------------------------------------------------------------
    // SLIDE 13 — FUTURE & CONCLUSION (Converged Next-Gen Computing System)
    // ----------------------------------------------------------------------
    future_convergence() {
      const root = new THREE.Group();

      // Hexagonal Silicon Platform
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.75, 1.92, 0.24, 6),
        matMetal(0x101c31, { metalness: 0.86, roughness: 0.18 })
      );
      base.position.y = -0.45;
      addEdges(base, C.cyan, 0.7);
      tagExplode(base, 0, -0.85, 0);
      root.add(base);

      // Central Converged AI-Quantum Core
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.62, 0),
        matGlow(C.cyan, 1.05, 0.92)
      );
      core.position.y = 0.35;
      addEdges(core, C.white, 0.85);
      tagExplode(core, 0, 0.65, 0);
      root.add(core);

      // 6 Surrounding Modular Chiplets & Stacked Memory Towers
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const isTower = i % 2 === 0;
        const col = isTower ? C.cyan : C.violet;
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, isTower ? 0.56 : 0.26, 0.48),
          matMetal(0x162642, { emissive: col, emissiveIntensity: 0.45 })
        );
        block.position.set(Math.cos(a) * 1.12, isTower ? -0.05 : -0.2, Math.sin(a) * 1.12);
        block.rotation.y = -a;
        addEdges(block, col, 0.85);
        tagExplode(block, Math.cos(a) * 0.85, 0.35, Math.sin(a) * 0.85);
        root.add(block);
      }

      // Two Elegant Orbital Convergence Rings (Cloud + Neural + Quantum)
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.022, 10, 72), matGlow(C.cyan, 1.25, 0.72));
      ringA.rotation.set(Math.PI / 2.5, 0.2, 0.25);
      tagExplode(ringA, 0, 0.45, 0);
      root.add(ringA);

      const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.02, 10, 72), matGlow(C.violet, 1.25, 0.68));
      ringB.rotation.set(-Math.PI / 2.9, -0.25, -0.35);
      tagExplode(ringB, 0, -0.35, 0);
      root.add(ringB);

      // Orbiting data nodes
      const orbs = [];
      for (let i = 0; i < 8; i++) {
        const o = new THREE.Mesh(SHARED_GEO.particle, matGlow(i % 2 === 0 ? C.cyan : C.violet, 1.9));
        root.add(o);
        orbs.push({ mesh: o, angle: (i / 8) * Math.PI * 2, r: 2.25 });
      }

      return {
        group: root,
        update(t) {
          core.rotation.y = t * 0.65;
          core.rotation.x = t * 0.25;
          ringA.rotation.z = t * 0.25;
          ringB.rotation.y = -t * 0.22;
          orbs.forEach((o) => {
            const a = o.angle + t * 0.6;
            o.mesh.position.set(Math.cos(a) * o.r, Math.sin(a * 2) * 0.45, Math.sin(a) * o.r);
          });
        }
      };
    }
  };

  // ========================================================================
  // MAIN SILICON NOIR 3D ENGINE
  // ========================================================================
  class SiliconNoirEngine {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.onSelectComponent = (opts && opts.onSelectComponent) || function () {};

      // Cap DPR to 1.5 for crisp visuals + smooth performance on integrated laptop GPUs
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'default'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
      this.camera.position.set(0, 0.72, 7.6);
      this.camera.lookAt(0, 0, 0);

      // Clean Controlled Lighting (Apple / NVIDIA studio key-fill-rim)
      this.scene.add(new THREE.AmbientLight(0x9fb8db, 0.78));

      const keyLight = new THREE.DirectionalLight(0xeef6ff, 1.35);
      keyLight.position.set(4.5, 6.5, 5.5);
      this.scene.add(keyLight);

      const cyanRim = new THREE.DirectionalLight(C.cyan, 1.15);
      cyanRim.position.set(-5.5, 2.5, 4);
      this.scene.add(cyanRim);

      const violetFill = new THREE.PointLight(C.violet, 1.2, 22);
      violetFill.position.set(2, -3.5, -5);
      this.scene.add(violetFill);

      // Subtle low-cost ambient dust field (140 points — light on iGPU)
      const count = 140;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 16;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.dust = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ color: C.cyan, size: 0.036, transparent: true, opacity: 0.3 })
      );
      this.scene.add(this.dust);

      this.stagePivot = new THREE.Group();
      this.scene.add(this.stagePivot);

      // State
      this.currentModel = null;
      this.explodeTarget = 0;
      this.explodeCurrent = 0;
      this.xray = false;
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.autoRotate = !this.reducedMotion;
      this.paused = false;
      this.focusMode = false;
      this.wideMode = false;

      // Camera & orbit controls
      this.rotY = -0.42;
      this.rotX = 0.28;
      this.targetRotY = -0.42;
      this.targetRotX = 0.28;
      this.zoomTarget = 7.6;
      this.zoomCurrent = 7.6;
      this.transitionScale = 1;

      this.isDragging = false;
      this.dragMoved = false;
      this.downX = 0;
      this.downY = 0;
      this.lastX = 0;
      this.lastY = 0;

      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();

      this._bindEvents();
      this.clock = new THREE.Clock();
      this.simTime = 0;
      this._loop();
    }

    _bindEvents() {
      window.addEventListener('resize', () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.downX = this.lastX = e.clientX;
        this.downY = this.lastY = e.clientY;
      });

      window.addEventListener('pointerup', (e) => {
        if (this.isDragging && !this.dragMoved) {
          this._handleCanvasClick(e.clientX, e.clientY);
        }
        this.isDragging = false;
      });

      window.addEventListener('pointermove', (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 5) {
          this.dragMoved = true;
        }
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.targetRotY += dx * 0.008;
        this.targetRotX = Math.max(-0.9, Math.min(1.1, this.targetRotX + dy * 0.006));
      });

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          this.zoomTarget = Math.max(4.4, Math.min(10.5, this.zoomTarget + e.deltaY * 0.0035));
        },
        { passive: false }
      );
    }

    _handleCanvasClick(clientX, clientY) {
      if (!this.currentModel) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const hits = this.raycaster.intersectObjects(this.currentModel.group.children, true);
      for (let i = 0; i < hits.length; i++) {
        const compId = hits[i].object.userData && hits[i].object.userData.componentId;
        if (compId) {
          this.selectComponent(compId);
          this.onSelectComponent(compId);
          return;
        }
      }
    }

    _disposeGroup(group) {
      const sharedSet = new Set(Object.values(SHARED_GEO));
      group.traverse((obj) => {
        if (obj.geometry && !sharedSet.has(obj.geometry)) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }

    loadScene(sceneKey, isWideLayout) {
      if (this.currentModel) {
        this.stagePivot.remove(this.currentModel.group);
        this._disposeGroup(this.currentModel.group);
      }
      this.wideMode = !!isWideLayout;
      const builder = SCENES[sceneKey] || SCENES.cover_processor;
      this.currentModel = builder();
      this.stagePivot.add(this.currentModel.group);
      this.transitionScale = this.reducedMotion ? 1 : 0.04;
      this.explodeCurrent = 0;
      this.explodeTarget = 0;
      this.applyXRay(this.xray);
      this.resetCamera();
    }

    selectComponent(id) {
      if (this.currentModel && this.currentModel.selectComponent) {
        this.currentModel.selectComponent(id);
      }
    }

    getModuleStates() {
      if (this.currentModel && this.currentModel.getModuleStates) {
        return this.currentModel.getModuleStates();
      }
      return null;
    }

    setExplode(enabled) {
      this.explodeTarget = enabled ? 1 : 0;
      if (this.currentModel) {
        this.currentModel._manualExplode = enabled;
      }
    }

    setXRay(enabled) {
      this.xray = enabled;
      this.applyXRay(enabled);
    }

    applyXRay(enabled) {
      if (!this.currentModel) return;
      this.currentModel.group.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material.wireframe = enabled;
        }
      });
    }

    setAutoRotate(enabled) {
      this.autoRotate = enabled;
    }

    setPaused(paused) {
      this.paused = paused;
    }

    setFocusMode(focused) {
      this.focusMode = focused;
      this.resetCamera();
    }

    resetCamera() {
      const isMobile = window.innerWidth <= 820;
      this.targetRotY = this.wideMode ? -0.26 : -0.44;
      this.targetRotX = 0.28;
      if (isMobile) {
        this.zoomTarget = this.focusMode ? 8.2 : this.wideMode ? 10.2 : 9.0;
      } else {
        this.zoomTarget = this.focusMode ? 6.8 : this.wideMode ? 8.2 : 7.5;
      }
    }

    _loop() {
      requestAnimationFrame(() => this._loop());
      const rawDt = Math.min(this.clock.getDelta(), 0.05);
      const dt = this.paused ? 0 : rawDt;
      this.simTime += dt;

      if (this.autoRotate && !this.isDragging && !this.paused) {
        this.targetRotY += dt * 0.22;
      }

      // Smooth damped camera & stage framing
      this.rotY += (this.targetRotY - this.rotY) * 0.1;
      this.rotX += (this.targetRotX - this.rotX) * 0.1;
      this.zoomCurrent += (this.zoomTarget - this.zoomCurrent) * 0.1;
      this.camera.position.z = this.zoomCurrent;
      this.camera.lookAt(0, 0, 0);

      // Position 3D centerpiece: right half on desktop, upper-center on mobile portrait, dead-center in 3D Focus
      const isMobile = window.innerWidth <= 820;
      const rightOffset = this.wideMode
        ? Math.min(1.52, window.innerWidth / 960)
        : Math.min(1.75, window.innerWidth / 880);
      const targetX = this.focusMode || isMobile ? 0 : rightOffset;
      const baseY = isMobile && !this.focusMode ? 1.15 : 0;
      const floatY = this.reducedMotion ? 0 : Math.sin(this.simTime * 0.9) * 0.06;
      this.stagePivot.position.x += (targetX - this.stagePivot.position.x) * 0.1;
      this.stagePivot.position.y += (baseY + floatY - this.stagePivot.position.y) * 0.12;

      this.transitionScale += (1 - this.transitionScale) * 0.13;
      this.stagePivot.scale.setScalar(this.transitionScale);
      this.stagePivot.rotation.set(this.rotX, this.rotY, 0);

      // Spring-interpolated explode transform
      this.explodeCurrent += (this.explodeTarget - this.explodeCurrent) * 0.1;
      if (this.currentModel) {
        this.currentModel._explode = this.explodeCurrent;
        this.currentModel.group.traverse((obj) => {
          if (obj.userData && obj.userData.basePos && obj.userData.explodeOffset) {
            obj.position
              .copy(obj.userData.basePos)
              .addScaledVector(obj.userData.explodeOffset, this.explodeCurrent);
          }
        });
        if (!this.paused && this.currentModel.update) {
          this.currentModel.update(this.simTime, dt);
        }
      }

      this.dust.rotation.y = this.simTime * 0.015;
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.SiliconNoirEngine = SiliconNoirEngine;
})();
