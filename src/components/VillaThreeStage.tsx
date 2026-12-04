"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { FloorplanRoom } from "@/lib/seed-data";

export interface VillaThreeStageProps {
  atmosphere: "sunset" | "midnight";
  cutawayAmount: number; // 0 (closed) to 1 (exploded roof cutaway)
  wireframeMode?: boolean;
  focusLevel?: "all" | "Ground Level" | "Upper Level" | "Pavilion";
  rooms?: FloorplanRoom[];
  activeRoomId?: string | null;
  onSelectRoom?: (room: FloorplanRoom) => void;
  villaScaleSeed?: number;
  className?: string;
  interactive?: boolean;
}

interface ProjectedPin {
  id: string;
  name: string;
  level: string;
  x: number;
  y: number;
  visible: boolean;
}

export default function VillaThreeStage({
  atmosphere,
  cutawayAmount,
  wireframeMode = false,
  focusLevel = "all",
  rooms = [],
  activeRoomId = null,
  onSelectRoom,
  villaScaleSeed = 0,
  className = "",
  interactive = true,
}: VillaThreeStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pins, setPins] = useState<ProjectedPin[]>([]);
  const [webglError, setWebglError] = useState(false);

  // Store reactive props in refs for seamless 60fps reading without recreating scene
  const stateRef = useRef({
    atmosphere,
    cutawayAmount,
    wireframeMode,
    focusLevel,
    rooms,
    activeRoomId,
    villaScaleSeed,
  });

  useEffect(() => {
    stateRef.current = {
      atmosphere,
      cutawayAmount,
      wireframeMode,
      focusLevel,
      rooms,
      activeRoomId,
      villaScaleSeed,
    };
  }, [
    atmosphere,
    cutawayAmount,
    wireframeMode,
    focusLevel,
    rooms,
    activeRoomId,
    villaScaleSeed,
  ]);

  // Camera orbit control refs
  const orbitRef = useRef({
    theta: 0.72,
    phi: 0.96,
    targetTheta: 0.72,
    targetPhi: 0.96,
    radius: 11.4,
    targetRadius: 11.4,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100,
    );

    // Lighting rig
    const ambientLight = new THREE.AmbientLight(0xfaf4e8, 0.85);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfff6e9, 0xb8a890, 0.65);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff0d4, 2.2);
    sunLight.position.set(8, 12, 7);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 32;
    sunLight.shadow.camera.left = -7;
    sunLight.shadow.camera.right = 7;
    sunLight.shadow.camera.top = 7;
    sunLight.shadow.camera.bottom = -7;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xc2d5e8, 0.55);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    // Warm interior hearth & LED glow point lights
    const salonGlow = new THREE.PointLight(0xffb86c, 1.2, 7);
    salonGlow.position.set(0, 1.0, 0.2);
    scene.add(salonGlow);

    const upperGlow = new THREE.PointLight(0xffcb8c, 0.9, 6);
    upperGlow.position.set(-0.6, 2.1, 0.1);
    scene.add(upperGlow);

    const poolGlow = new THREE.PointLight(0x47d4e6, 0.75, 6);
    poolGlow.position.set(1.3, 0.45, 1.6);
    scene.add(poolGlow);

    // Materials
    const travertineMat = new THREE.MeshStandardMaterial({
      color: 0xe6dfd3,
      roughness: 0.72,
      metalness: 0.04,
    });
    const travertineDarkMat = new THREE.MeshStandardMaterial({
      color: 0xd0c6b6,
      roughness: 0.82,
      metalness: 0.05,
    });
    const oakMat = new THREE.MeshStandardMaterial({
      color: 0xb99a74,
      roughness: 0.68,
      metalness: 0.05,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x8f6f47,
      roughness: 0.35,
      metalness: 0.75,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcebf0,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.45,
      depthWrite: false,
    });
    const ledRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xf4b96a,
      emissive: 0xf29f46,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    const furnitureMat = new THREE.MeshStandardMaterial({
      color: 0xf5f1ea,
      roughness: 0.9,
    });
    const highlightMat = new THREE.MeshStandardMaterial({
      color: 0xc89b62,
      emissive: 0xb89362,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.55,
    });

    const wireframeOverlayGroup = new THREE.Group();
    const solidMeshes: THREE.Mesh[] = [];
    const wireMaterials: THREE.LineBasicMaterial[] = [];

    function addArchitecturalBox(
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      castShadow = true,
    ) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      solidMeshes.push(mesh);

      const edges = new THREE.EdgesGeometry(geo);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x6f6250,
        transparent: true,
        opacity: 0.25,
      });
      wireMaterials.push(lineMat);
      const line = new THREE.LineSegments(edges, lineMat);
      mesh.add(line);
      return mesh;
    }

    // Root architecture group
    const villaGroup = new THREE.Group();
    scene.add(villaGroup);

    // 1. Blueprint Drafting Grid & Radial CAD Rings
    const gridHelper = new THREE.GridHelper(18, 36, 0xb89362, 0xc9c1b2);
    gridHelper.position.y = -0.35;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.32;
    scene.add(gridHelper);

    const ringGeo = new THREE.RingGeometry(4.6, 4.63, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xb89362,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
    });
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -0.33;
    scene.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.42, 72),
      ringMat.clone(),
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -0.33;
    scene.add(innerRing);

    // 2. Plinth & Terrace Base
    const baseGroup = new THREE.Group();
    villaGroup.add(baseGroup);

    // Sub-cliff plinth
    addArchitecturalBox(baseGroup, 7.2, 0.55, 5.2, 0, -0.05, 0, travertineDarkMat);
    // Main terrace platform
    addArchitecturalBox(baseGroup, 6.8, 0.16, 4.8, 0, 0.3, 0, travertineMat);

    // Animated Infinity Pool (custom dynamic vertex wave surface)
    const poolGeo = new THREE.PlaneGeometry(3.1, 1.45, 28, 16);
    poolGeo.rotateX(-Math.PI / 2);
    const poolBasePos = Float32Array.from(poolGeo.attributes.position.array);
    const poolMat = new THREE.MeshPhysicalMaterial({
      color: 0x3ea8bd,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const poolMesh = new THREE.Mesh(poolGeo, poolMat);
    poolMesh.position.set(1.45, 0.4, 1.5);
    poolMesh.receiveShadow = true;
    baseGroup.add(poolMesh);

    // Pool glowing edge LED strip
    addArchitecturalBox(
      baseGroup,
      3.16,
      0.04,
      0.05,
      1.45,
      0.41,
      0.75,
      ledRibbonMat,
      false,
    );
    addArchitecturalBox(
      baseGroup,
      0.05,
      0.04,
      1.5,
      -0.12,
      0.41,
      1.5,
      ledRibbonMat,
      false,
    );

    // Olive courtyard water basin
    const courtPool = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.06, 1.1),
      poolMat,
    );
    courtPool.position.set(-1.6, 0.39, 1.35);
    baseGroup.add(courtPool);

    // 3. Ground Floor Pavilion
    const groundGroup = new THREE.Group();
    villaGroup.add(groundGroup);

    // Structural travertine back & side shear walls
    addArchitecturalBox(groundGroup, 5.6, 1.12, 0.22, -0.2, 0.94, -1.55, travertineMat);
    addArchitecturalBox(groundGroup, 0.24, 1.12, 2.5, -2.88, 0.94, -0.4, travertineMat);
    addArchitecturalBox(groundGroup, 0.24, 1.12, 2.1, 2.48, 0.94, -0.6, travertineMat);
    // Interior partition + fireplace hearth wall
    addArchitecturalBox(groundGroup, 0.16, 1.1, 1.4, -0.95, 0.94, -0.8, oakMat);
    addArchitecturalBox(groundGroup, 1.2, 0.28, 0.22, 1.5, 0.56, -1.35, bronzeMat);

    // Ground Floor Glass Facade
    addArchitecturalBox(groundGroup, 3.1, 1.08, 0.05, 0.7, 0.92, 0.65, glassMat, false);
    addArchitecturalBox(groundGroup, 0.05, 1.08, 1.8, -2.15, 0.92, -0.35, glassMat, false);

    // Minimalist Interior Living Salon Furniture
    addArchitecturalBox(groundGroup, 1.35, 0.24, 0.52, 0.35, 0.5, -0.2, furnitureMat);
    addArchitecturalBox(groundGroup, 0.55, 0.14, 0.75, 0.35, 0.45, 0.4, oakMat);
    addArchitecturalBox(groundGroup, 1.1, 0.26, 0.45, -1.85, 0.52, -0.45, travertineDarkMat);
    // Poolside sun loungers
    addArchitecturalBox(groundGroup, 0.38, 0.12, 0.95, -0.65, 0.44, 1.45, furnitureMat);
    addArchitecturalBox(groundGroup, 0.38, 0.12, 0.95, -1.15, 0.44, 1.45, furnitureMat);

    // Ground Floor Ceiling Slab / Upper Floor Deck
    addArchitecturalBox(groundGroup, 6.2, 0.16, 3.3, -0.2, 1.56, -0.25, travertineMat);
    // Warm underside soffit LED trim
    addArchitecturalBox(groundGroup, 5.8, 0.03, 0.04, -0.2, 1.47, 1.38, ledRibbonMat, false);

    // 4. Upper Level Cantilevered Suites
    const upperGroup = new THREE.Group();
    villaGroup.add(upperGroup);

    // Master wing walls
    addArchitecturalBox(upperGroup, 4.6, 1.02, 0.2, -0.5, 2.15, -1.35, travertineMat);
    addArchitecturalBox(upperGroup, 0.22, 1.02, 2.2, -2.7, 2.15, -0.35, travertineMat);
    addArchitecturalBox(upperGroup, 0.22, 1.02, 1.8, 1.7, 2.15, -0.55, travertineDarkMat);
    addArchitecturalBox(upperGroup, 0.14, 1.0, 1.6, -0.1, 2.15, -0.45, oakMat);

    // Upper panoramic glass walls
    addArchitecturalBox(upperGroup, 4.2, 0.98, 0.05, -0.5, 2.13, 0.72, glassMat, false);
    addArchitecturalBox(upperGroup, 0.05, 0.98, 2.0, 1.68, 2.13, -0.25, glassMat, false);

    // Upper bedroom beds & terrace balustrade
    addArchitecturalBox(upperGroup, 0.95, 0.22, 1.15, -1.45, 1.76, -0.3, furnitureMat);
    addArchitecturalBox(upperGroup, 0.82, 0.22, 1.05, 0.85, 1.76, -0.35, furnitureMat);
    addArchitecturalBox(upperGroup, 4.4, 0.34, 0.04, -0.45, 1.81, 1.32, glassMat, false);

    // 5. Explodable Cantilevered Roof + Architectural Louver Pergola
    const roofGroup = new THREE.Group();
    villaGroup.add(roofGroup);

    addArchitecturalBox(roofGroup, 5.4, 0.18, 2.9, -0.35, 2.75, -0.22, travertineMat);
    addArchitecturalBox(roofGroup, 3.2, 0.12, 1.6, 0.9, 2.9, -0.5, travertineDarkMat);
    // Bronze pergola slats
    for (let i = 0; i < 7; i++) {
      addArchitecturalBox(
        roofGroup,
        0.06,
        0.08,
        1.5,
        -2.2 + i * 0.32,
        2.74,
        0.95,
        bronzeMat,
      );
    }
    // Roof underside glowing LED strip
    addArchitecturalBox(roofGroup, 5.1, 0.03, 0.04, -0.35, 2.64, 1.18, ledRibbonMat, false);

    // 6. Floating Ambient Golden Dust Motes in 3D space
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 12;
      motePos[i * 3 + 1] = Math.random() * 4.8 - 0.2;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xdfb882,
      size: 0.055,
      transparent: true,
      opacity: 0.72,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // 7. Highlight Cube for Selected Room
    const roomHighlight = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.75, 1.2),
      highlightMat,
    );
    roomHighlight.visible = false;
    villaGroup.add(roomHighlight);

    scene.add(wireframeOverlayGroup);

    // Pointer Interaction Handlers
    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      orbitRef.current.isDragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.targetTheta -= dx * 0.007;
      orbitRef.current.targetPhi = Math.max(
        0.42,
        Math.min(1.32, orbitRef.current.targetPhi - dy * 0.006),
      );
    };
    const onPointerUp = () => {
      orbitRef.current.isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (!interactive) return;
      if (Math.abs(e.deltaY) > 0 && e.ctrlKey) {
        e.preventDefault();
        orbitRef.current.targetRadius = Math.max(
          7.5,
          Math.min(16, orbitRef.current.targetRadius + e.deltaY * 0.01),
        );
      }
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // 60FPS Continuous Motion Loop
    let rafId = 0;
    const clock = new THREE.Clock();
    let currentCutaway = stateRef.current.cutawayAmount;
    let currentWire = stateRef.current.wireframeMode ? 1 : 0;
    const projVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      // Subtle variation across Villa 01-08
      const scaleMod = 1 + (s.villaScaleSeed % 4) * 0.035;
      villaGroup.scale.set(scaleMod, 1, 1 + ((s.villaScaleSeed + 1) % 3) * 0.03);

      // Continuous autonomous gentle orbital drift when user isn't dragging
      if (!orbitRef.current.isDragging) {
        orbitRef.current.targetTheta += 0.0014;
      }

      orbitRef.current.theta +=
        (orbitRef.current.targetTheta - orbitRef.current.theta) * 0.06;
      orbitRef.current.phi +=
        (orbitRef.current.targetPhi - orbitRef.current.phi) * 0.06;
      orbitRef.current.radius +=
        (orbitRef.current.targetRadius - orbitRef.current.radius) * 0.06;

      // Vertical breathing elevation
      const hoverFloat = Math.sin(t * 0.9) * 0.045;
      villaGroup.position.y = hoverFloat;

      // Continuous rotating blueprint ring
      outerRing.rotation.z = t * 0.04;
      innerRing.rotation.z = -t * 0.065;

      // Animate infinity pool surface waves
      const posAttr = poolGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = poolBasePos[i * 3];
        const bz = poolBasePos[i * 3 + 2];
        const wave =
          Math.sin(bx * 3.1 + t * 2.1) * 0.012 +
          Math.cos(bz * 4.2 - t * 1.6) * 0.01;
        posAttr.setY(i, wave);
      }
      posAttr.needsUpdate = true;
      poolGeo.computeVertexNormals();

      // Drift ambient light particles slowly upward
      const mAttr = moteGeo.attributes.position;
      for (let i = 0; i < moteCount; i++) {
        let py = mAttr.getY(i) + 0.0025;
        if (py > 4.6) py = -0.2;
        mAttr.setY(i, py);
      }
      mAttr.needsUpdate = true;

      // Smooth Exploded Roof & Level Cutaway Interpolation
      const levelLiftBonus =
        s.focusLevel === "Ground Level" ? 1 : s.focusLevel === "Upper Level" ? 0.55 : 0;
      const targetCutaway = Math.max(s.cutawayAmount, levelLiftBonus);
      currentCutaway += (targetCutaway - currentCutaway) * 0.08;

      roofGroup.position.y = currentCutaway * 1.65;
      upperGroup.position.y =
        s.focusLevel === "Ground Level" ? currentCutaway * 0.95 : currentCutaway * 0.42;

      // Smooth Wireframe ("One Line") vs Solid Transition
      currentWire += ((s.wireframeMode ? 1 : 0) - currentWire) * 0.08;
      for (const m of solidMeshes) {
        if (m.material === glassMat || m.material === ledRibbonMat) continue;
        const std = m.material as THREE.MeshStandardMaterial;
        std.transparent = currentWire > 0.05;
        std.opacity = 1 - currentWire * 0.82;
      }
      for (const lm of wireMaterials) {
        lm.opacity = 0.2 + currentWire * 0.72;
        lm.color.setHex(
          s.atmosphere === "midnight" ? 0xd9b37c : currentWire > 0.5 ? 0x2f2a24 : 0x766854,
        );
      }

      // Dynamic Atmospheric Sunset vs Midnight Lighting
      const isNight = s.atmosphere === "midnight";
      const sunAngle = t * 0.18;
      sunLight.position.x = 7.5 + Math.sin(sunAngle) * 2.2;
      sunLight.position.z = 6.5 + Math.cos(sunAngle) * 1.8;

      sunLight.intensity += ((isNight ? 0.48 : 2.3) - sunLight.intensity) * 0.06;
      sunLight.color.lerp(new THREE.Color(isNight ? 0x6f8ec8 : 0xffeed0), 0.05);
      ambientLight.intensity +=
        ((isNight ? 0.34 : 0.88) - ambientLight.intensity) * 0.06;
      salonGlow.intensity += ((isNight ? 2.6 : 0.85) - salonGlow.intensity) * 0.06;
      upperGlow.intensity += ((isNight ? 2.1 : 0.65) - upperGlow.intensity) * 0.06;
      poolGlow.intensity += ((isNight ? 2.2 : 0.65) - poolGlow.intensity) * 0.06;
      ledRibbonMat.emissiveIntensity +=
        ((isNight ? 2.4 : 0.75) - ledRibbonMat.emissiveIntensity) * 0.06;
      poolMat.color.lerp(new THREE.Color(isNight ? 0x166d85 : 0x3ba9be), 0.05);

      // Selected Room 3D Highlight Volume
      const activeRoom = s.rooms.find((r) => r.id === s.activeRoomId);
      if (activeRoom) {
        roomHighlight.visible = true;
        roomHighlight.position.set(
          activeRoom.coords3d[0],
          activeRoom.coords3d[1] +
            (activeRoom.level === "Upper Level" ? upperGroup.position.y : 0),
          activeRoom.coords3d[2],
        );
        highlightMat.opacity = 0.38 + Math.sin(t * 3.5) * 0.14;
      } else {
        roomHighlight.visible = false;
      }

      // Camera orbit positioning
      const r = orbitRef.current.radius;
      const th = orbitRef.current.theta;
      const ph = orbitRef.current.phi;
      camera.position.set(
        r * Math.sin(ph) * Math.sin(th),
        r * Math.cos(ph) + 0.5,
        r * Math.sin(ph) * Math.cos(th),
      );
      camera.lookAt(0, 1.05, 0);

      renderer.render(scene, camera);

      // Project 3D room hotspots to 2D overlay every ~2 frames
      if (s.rooms.length > 0 && Math.floor(t * 60) % 2 === 0) {
        const width = container.clientWidth;
        const height = container.clientHeight;
        const nextPins: ProjectedPin[] = s.rooms.map((rm) => {
          const yOffset =
            rm.level === "Upper Level" ? upperGroup.position.y : 0;
          projVec.set(
            rm.coords3d[0],
            rm.coords3d[1] + yOffset + hoverFloat,
            rm.coords3d[2],
          );
          projVec.project(camera);
          return {
            id: rm.id,
            name: rm.name,
            level: rm.level,
            x: (projVec.x * 0.5 + 0.5) * width,
            y: (-projVec.y * 0.5 + 0.5) * height,
            visible: projVec.z < 1,
          };
        });
        setPins(nextPins);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("wheel", onWheel);
      renderer.dispose();
    };
  }, [interactive]);

  if (webglError) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
      >
        <img
          src="/images/hero-blueprint-villa.jpg"
          alt="Auren 3D Architectural Villa Model"
          className="h-full w-full object-cover animate-ken-burns"
        />
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full select-none ${className}`}>
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Projected 3D Room Hotspots */}
      {pins.map((pin) => {
        if (!pin.visible) return null;
        const isActive = pin.id === activeRoomId;
        const matchedRoom = rooms.find((r) => r.id === pin.id);
        return (
          <button
            key={pin.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (matchedRoom && onSelectRoom) onSelectRoom(matchedRoom);
            }}
            style={{
              left: `${pin.x}px`,
              top: `${pin.y}px`,
              transform: "translate(-50%, -50%)",
            }}
            className="group absolute z-20 flex items-center gap-2 focus:outline-none"
          >
            <span className="relative flex h-4 w-4 items-center justify-center">
              <span
                className={`animate-pulse-ring absolute inline-flex h-full w-full rounded-full ${
                  isActive ? "bg-[#E5B87D]" : "bg-[#B89362]"
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full border border-white/80 transition-transform duration-300 group-hover:scale-125 ${
                  isActive ? "bg-[#E5B87D] scale-125" : "bg-[#B89362]"
                }`}
              />
            </span>
            <span
              className={`pointer-events-none whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] uppercase backdrop-blur-md transition-all duration-300 ${
                isActive
                  ? "bg-[#B89362] text-white opacity-100 shadow-lg"
                  : atmosphere === "midnight"
                    ? "bg-black/60 text-[#ECE7DC] opacity-75 group-hover:opacity-100 border border-white/15"
                    : "bg-white/80 text-[#221F1B] opacity-75 group-hover:opacity-100 border border-black/10 shadow-sm"
              }`}
            >
              {pin.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
