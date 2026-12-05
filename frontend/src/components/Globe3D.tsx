'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Lead, SectorId, WorldLocation } from '@/types/lead';
import { getSectorMeta } from '@/components/GlassIcons';

export interface Globe3DProps {
  locations: WorldLocation[];
  selectedLocation: WorldLocation | null;
  activeSector: SectorId | 'all';
  leads: Lead[];
  onSelectLocation: (loc: WorldLocation) => void;
  className?: string;
}

const GLOBE_RADIUS = 1.28;
const MIN_ZOOM = 2.25;
const MAX_ZOOM = 5.0;
const DEFAULT_ZOOM = 3.35;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Computes Euler XYZ angles (rotX, rotY) so that a point at (lat, lng)
 * faces directly toward the camera on the +Z axis.
 */
function getTargetRotationForLocation(lat: number, lng: number): { rotX: number; rotY: number } {
  const p = latLngToVector3(lat, lng, 1);
  const rotY = Math.atan2(-p.x, p.z);
  const zAfterY = Math.sqrt(p.x * p.x + p.z * p.z);
  const rotX = Math.atan2(p.y, zAfterY);
  return { rotX, rotY };
}

/**
 * Procedural continent-like density mask on the unit sphere for dot-matrix aesthetics.
 */
function proceduralLandMask(x: number, y: number, z: number): number {
  const n1 = Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.7 - x * 1.6);
  const n2 = Math.sin(z * 5.2 - y * 3.8) * Math.cos(x * 4.1 + z * 2.9);
  const n3 = Math.cos(y * 7.3 + x * 5.5) * 0.5;
  const val = n1 * 0.55 + n2 * 0.3 + n3 * 0.15;
  return val;
}

interface MarkerRecord {
  location: WorldLocation;
  hitMesh: THREE.Mesh;
  coreMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  beamMesh: THREE.Mesh;
  surfacePos: THREE.Vector3;
  phaseOffset: number;
}

export function Globe3D({
  locations,
  selectedLocation,
  activeSector,
  leads,
  onSelectLocation,
  className = '',
}: Globe3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const [hoveredLocId, setHoveredLocId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs synced with latest props for the animation loop & pointer handlers
  const onSelectRef = useRef(onSelectLocation);
  const selectedLocRef = useRef(selectedLocation);
  const hoveredLocIdRef = useRef<string | null>(null);
  const locationsRef = useRef(locations);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
    selectedLocRef.current = selectedLocation;
    hoveredLocIdRef.current = hoveredLocId;
    locationsRef.current = locations;
  }, [onSelectLocation, selectedLocation, hoveredLocId, locations]);

  // Scene object refs for dynamic updates
  const markersGroupRef = useRef<THREE.Group | null>(null);
  const arcsGroupRef = useRef<THREE.Group | null>(null);
  const markerRecordsRef = useRef<MarkerRecord[]>([]);
  const rotationTargetRef = useRef<{
    rotX: number;
    rotY: number;
    currentRotX: number;
    currentRotY: number;
    zoom: number;
    currentZoom: number;
    isDragging: boolean;
    lastInteractionTime: number;
  }>({
    rotX: 0.35,
    rotY: -0.6,
    currentRotX: 0.35,
    currentRotY: -0.6,
    zoom: DEFAULT_ZOOM,
    currentZoom: DEFAULT_ZOOM,
    isDragging: false,
    lastInteractionTime: 0,
  });

  // Precompute lead stats per city for tooltips and marker sizing
  const cityStats = useMemo(() => {
    const stats = new Map<string, { total: number; hot: number }>();
    for (const loc of locations) {
      const cityLower = loc.city.toLowerCase();
      const matching = leads.filter((lead) => {
        const sectorMatch = activeSector === 'all' || lead.sector === activeSector;
        const cityMatch =
          lead.city.toLowerCase() === cityLower ||
          (Math.abs(lead.lat - loc.lat) < 0.8 && Math.abs(lead.lng - loc.lng) < 0.8);
        return sectorMatch && cityMatch;
      });
      stats.set(loc.id, {
        total: matching.length,
        hot: matching.filter((l) => l.tier === 'HOT').length,
      });
    }
    return stats;
  }, [locations, leads, activeSector]);

  const activeSectorMeta = useMemo(() => getSectorMeta(activeSector), [activeSector]);

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => {
        setWebglError('WebGL is unavailable in this browser environment.');
      });
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, rotationTargetRef.current.currentZoom);

    // Subtle spatial lighting
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.9);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.9);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    // Background starfield
    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 12 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Main rotating globe group
    const globeGroup = new THREE.Group();
    globeGroup.rotation.order = 'XYZ';
    scene.add(globeGroup);

    // 1. Dark obsidian inner core sphere (occludes back-side markers cleanly)
    const coreGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 0.992, 64, 64);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x050b18,
      emissive: 0x071329,
      emissiveIntensity: 0.55,
      specular: 0x1e3a5f,
      shininess: 22,
      transparent: true,
      opacity: 0.96,
    });
    const coreSphere = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreSphere);

    // 2. Subtle glowing wireframe geodesic shell
    const wireGeo = new THREE.IcosahedronGeometry(GLOBE_RADIUS * 1.001, 4);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1e3a5f,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const wireSphere = new THREE.Mesh(wireGeo, wireMat);
    globeGroup.add(wireSphere);

    // 3. Latitude & Longitude grid lines
    const gridPoints: THREE.Vector3[] = [];
    const gridRadius = GLOBE_RADIUS * 1.003;
    // Parallels every 30 deg
    for (let lat = -60; lat <= 60; lat += 30) {
      const segments = 96;
      for (let i = 0; i < segments; i++) {
        const lng1 = (i / segments) * 360 - 180;
        const lng2 = ((i + 1) / segments) * 360 - 180;
        gridPoints.push(latLngToVector3(lat, lng1, gridRadius));
        gridPoints.push(latLngToVector3(lat, lng2, gridRadius));
      }
    }
    // Meridians every 30 deg
    for (let lng = -180; lng < 180; lng += 30) {
      const segments = 64;
      for (let i = 0; i < segments; i++) {
        const lat1 = (i / segments) * 180 - 90;
        const lat2 = ((i + 1) / segments) * 180 - 90;
        gridPoints.push(latLngToVector3(lat1, lng, gridRadius));
        gridPoints.push(latLngToVector3(lat2, lng, gridRadius));
      }
    }
    const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
    const gridMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
    });
    const gridLines = new THREE.LineSegments(gridGeo, gridMat);
    globeGroup.add(gridLines);

    // 4. Procedural dot-matrix sphere (Fibonacci distribution + land mask)
    const dotCount = 2600;
    const dotPositions: number[] = [];
    const dotColors: number[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const landColor = new THREE.Color(0x38bdf8);
    const oceanColor = new THREE.Color(0x1e293b);

    for (let i = 0; i < dotCount; i++) {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const rAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * rAtY;
      const z = Math.sin(theta) * rAtY;

      const mask = proceduralLandMask(x, y, z);
      const isLand = mask > -0.05;
      if (!isLand && i % 2 === 0) continue; // sparser ocean dots

      const r = GLOBE_RADIUS * 1.006;
      dotPositions.push(x * r, y * r, z * r);
      const c = isLand ? landColor : oceanColor;
      const brightness = isLand ? 0.65 + Math.min(0.35, Math.max(0, mask)) : 0.4;
      dotColors.push(c.r * brightness, c.g * brightness, c.b * brightness);
    }

    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dotPositions, 3));
    dotGeo.setAttribute('color', new THREE.Float32BufferAttribute(dotColors, 3));
    const dotMat = new THREE.PointsMaterial({
      size: 0.022,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const dotMatrix = new THREE.Points(dotGeo, dotMat);
    globeGroup.add(dotMatrix);

    // 5. Atmospheric Fresnel rim glow shader
    const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.15, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.22, 0.74, 0.97, 1.0) * intensity * 0.85;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    scene.add(atmosMesh);

    // Groups for dynamic city beacons & connection arcs
    const markersGroup = new THREE.Group();
    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);
    globeGroup.add(markersGroup);
    markersGroupRef.current = markersGroup;
    arcsGroupRef.current = arcsGroup;

    // Pointer interaction state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointerPos = { x: 0, y: 0 };
    const worldVec = new THREE.Vector3();
    const normalVec = new THREE.Vector3();
    const camDirVec = new THREE.Vector3();

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickMarker = (clientX: number, clientY: number): MarkerRecord | null => {
      updatePointerNdc(clientX, clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hitMeshes = markerRecordsRef.current.map((m) => m.hitMesh);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length === 0) return null;

      // Only pick markers on the camera-facing side of the globe
      for (const hit of hits) {
        const rec = markerRecordsRef.current.find((m) => m.hitMesh === hit.object);
        if (!rec) continue;
        rec.hitMesh.getWorldPosition(worldVec);
        normalVec.copy(worldVec).normalize();
        camDirVec.copy(camera.position).sub(worldVec).normalize();
        if (normalVec.dot(camDirVec) > 0.02) {
          return rec;
        }
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      rotationTargetRef.current.isDragging = true;
      rotationTargetRef.current.lastInteractionTime = performance.now();
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointerPos = { x: e.clientX, y: e.clientY };
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (rotationTargetRef.current.isDragging) {
        const dx = e.clientX - lastPointerPos.x;
        const dy = e.clientY - lastPointerPos.y;
        lastPointerPos = { x: e.clientX, y: e.clientY };
        rotationTargetRef.current.rotY += dx * 0.0055;
        rotationTargetRef.current.rotX = Math.max(
          -Math.PI / 2.2,
          Math.min(Math.PI / 2.2, rotationTargetRef.current.rotX + dy * 0.0055)
        );
        rotationTargetRef.current.lastInteractionTime = performance.now();
        return;
      }

      const hovered = pickMarker(e.clientX, e.clientY);
      const nextId = hovered ? hovered.location.id : null;
      if (nextId !== hoveredLocIdRef.current) {
        hoveredLocIdRef.current = nextId;
        setHoveredLocId(nextId);
      }
      renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      const wasDragging = rotationTargetRef.current.isDragging;
      rotationTargetRef.current.isDragging = false;
      rotationTargetRef.current.lastInteractionTime = performance.now();

      if (wasDragging) {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (dist < 6) {
          const clicked = pickMarker(e.clientX, e.clientY);
          if (clicked) {
            onSelectRef.current(clicked.location);
          }
        }
      }
    };

    const handlePointerLeave = () => {
      if (hoveredLocIdRef.current !== null) {
        hoveredLocIdRef.current = null;
        setHoveredLocId(null);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      rotationTargetRef.current.lastInteractionTime = performance.now();
      const nextZoom = rotationTargetRef.current.zoom + e.deltaY * 0.0018;
      rotationTargetRef.current.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointercancel', handlePointerUp);
    domEl.addEventListener('pointerleave', handlePointerLeave);
    domEl.addEventListener('wheel', handleWheel, { passive: false });

    // ResizeObserver for fluid responsive canvas
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const now = performance.now();
      const rt = rotationTargetRef.current;

      // Gentle auto-rotation when idle and not hovering a marker
      const idleMs = now - rt.lastInteractionTime;
      if (!rt.isDragging && !hoveredLocIdRef.current && idleMs > 2400) {
        rt.rotY += 0.0015;
      }

      // Smooth damping
      rt.currentRotX += (rt.rotX - rt.currentRotX) * 0.085;
      rt.currentRotY += (rt.rotY - rt.currentRotY) * 0.085;
      rt.currentZoom += (rt.zoom - rt.currentZoom) * 0.1;

      globeGroup.rotation.x = rt.currentRotX;
      globeGroup.rotation.y = rt.currentRotY;
      camera.position.z = rt.currentZoom;
      starField.rotation.y = elapsed * 0.012;

      // Animate pulsing 3D rings on hotspots
      const selectedId = selectedLocRef.current?.id;
      const hoveredId = hoveredLocIdRef.current;

      for (const rec of markerRecordsRef.current) {
        const isSelected = rec.location.id === selectedId;
        const isHovered = rec.location.id === hoveredId;
        const pulse = (elapsed * 1.4 + rec.phaseOffset) % 1;
        const baseScale = isSelected ? 1.45 : isHovered ? 1.25 : 0.85;
        const ringScale = baseScale + pulse * (isSelected ? 1.9 : 1.2);
        rec.ringMesh.scale.setScalar(ringScale);
        const ringMat = rec.ringMesh.material as THREE.MeshBasicMaterial;
        ringMat.opacity = (1 - pulse) * (isSelected ? 0.85 : isHovered ? 0.7 : 0.42);
      }

      // Project active/hovered marker position to 2D for floating glassmorphic label
      const labelEl = labelRef.current;
      if (labelEl) {
        const targetId = hoveredId || selectedId;
        const targetRec = targetId
          ? markerRecordsRef.current.find((m) => m.location.id === targetId)
          : null;

        if (targetRec) {
          targetRec.coreMesh.getWorldPosition(worldVec);
          normalVec.copy(worldVec).normalize();
          camDirVec.copy(camera.position).sub(worldVec).normalize();
          const isFront = normalVec.dot(camDirVec) > 0.05;

          if (isFront) {
            worldVec.project(camera);
            const cw = container.clientWidth;
            const ch = container.clientHeight;
            const px = (worldVec.x * 0.5 + 0.5) * cw;
            const py = (-worldVec.y * 0.5 + 0.5) * ch;
            labelEl.style.opacity = '1';
            labelEl.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -125%)`;
          } else {
            labelEl.style.opacity = '0';
          }
        } else {
          labelEl.style.opacity = '0';
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointercancel', handlePointerUp);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
      domEl.removeEventListener('wheel', handleWheel);

      // Dispose base geometries and materials
      starGeo.dispose();
      starMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();

      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
      markersGroupRef.current = null;
      arcsGroupRef.current = null;
      markerRecordsRef.current = [];
    };
  }, []);

  // Rebuild city beacons and glowing arcs when locations, selectedLocation, activeSector, or leads change
  useEffect(() => {
    const markersGroup = markersGroupRef.current;
    const arcsGroup = arcsGroupRef.current;
    if (!markersGroup || !arcsGroup) return;

    // Clear previous markers & dispose
    for (const rec of markerRecordsRef.current) {
      rec.hitMesh.geometry.dispose();
      (rec.hitMesh.material as THREE.Material).dispose();
      rec.coreMesh.geometry.dispose();
      (rec.coreMesh.material as THREE.Material).dispose();
      rec.ringMesh.geometry.dispose();
      (rec.ringMesh.material as THREE.Material).dispose();
      rec.beamMesh.geometry.dispose();
      (rec.beamMesh.material as THREE.Material).dispose();
    }
    markersGroup.clear();
    markerRecordsRef.current = [];

    // Clear previous arcs & dispose
    while (arcsGroup.children.length > 0) {
      const child = arcsGroup.children[0] as THREE.Line;
      child.geometry?.dispose();
      (child.material as THREE.Material)?.dispose();
      arcsGroup.remove(child);
    }

    const accentHex = new THREE.Color(activeSectorMeta.accentColor);
    const hotHex = new THREE.Color('#38bdf8');
    const up = new THREE.Vector3(0, 1, 0);

    locations.forEach((loc, idx) => {
      const stats = cityStats.get(loc.id) ?? { total: 0, hot: 0 };
      const isSelected = selectedLocation?.id === loc.id;
      const hasMatches = stats.total > 0;
      const surfacePos = latLngToVector3(loc.lat, loc.lng, GLOBE_RADIUS * 1.008);
      const normal = surfacePos.clone().normalize();

      const markerColor = isSelected
        ? new THREE.Color('#ffffff')
        : hasMatches
          ? accentHex
          : hotHex.clone().multiplyScalar(0.65);

      // Invisible hit sphere for effortless raycast clicking
      const hitGeo = new THREE.SphereGeometry(0.065, 10, 10);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.copy(surfacePos);
      markersGroup.add(hitMesh);

      // Glowing beacon core
      const coreSize = isSelected ? 0.032 : hasMatches ? 0.023 : 0.016;
      const coreGeo = new THREE.SphereGeometry(coreSize, 16, 16);
      const coreMat = new THREE.MeshBasicMaterial({ color: markerColor });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.copy(surfacePos);
      markersGroup.add(coreMesh);

      // Pulsing 3D ring tangent to globe surface
      const ringGeo = new THREE.RingGeometry(0.026, 0.038, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isSelected ? 0xffffff : accentHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(surfacePos).addScaledVector(normal, 0.004);
      ringMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      markersGroup.add(ringMesh);

      // Vertical beacon light beam for active/selected hotspots
      const beamHeight = isSelected ? 0.22 : hasMatches ? 0.11 : 0.05;
      const beamGeo = new THREE.CylinderGeometry(0.003, 0.01, beamHeight, 8);
      const beamMat = new THREE.MeshBasicMaterial({
        color: isSelected ? 0xffffff : accentHex,
        transparent: true,
        opacity: isSelected ? 0.85 : hasMatches ? 0.55 : 0.25,
        depthWrite: false,
      });
      const beamMesh = new THREE.Mesh(beamGeo, beamMat);
      beamMesh.position.copy(surfacePos).addScaledVector(normal, beamHeight / 2);
      beamMesh.quaternion.setFromUnitVectors(up, normal);
      markersGroup.add(beamMesh);

      markerRecordsRef.current.push({
        location: loc,
        hitMesh,
        coreMesh,
        ringMesh,
        beamMesh,
        surfacePos,
        phaseOffset: (idx * 0.23) % 1,
      });
    });

    // Glowing 3D Bezier arcs connecting hubs
    const hubSource = selectedLocation ?? locations[0];
    if (hubSource && locations.length > 1) {
      const startVec = latLngToVector3(hubSource.lat, hubSource.lng, GLOBE_RADIUS * 1.01);
      const targets = selectedLocation
        ? locations.filter((l) => l.id !== hubSource.id).slice(0, 6)
        : locations.slice(1, 7);

      for (const target of targets) {
        const endVec = latLngToVector3(target.lat, target.lng, GLOBE_RADIUS * 1.01);
        const dist = startVec.distanceTo(endVec);
        const midVec = startVec
          .clone()
          .add(endVec)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(GLOBE_RADIUS + Math.min(0.65, dist * 0.36));

        const curve = new THREE.QuadraticBezierCurve3(startVec, midVec, endVec);
        const arcPoints = curve.getPoints(44);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
        const arcMat = new THREE.LineBasicMaterial({
          color: accentHex,
          transparent: true,
          opacity: selectedLocation ? 0.48 : 0.24,
        });
        const arcLine = new THREE.Line(arcGeo, arcMat);
        arcsGroup.add(arcLine);
      }
    }
  }, [locations, selectedLocation, activeSectorMeta, cityStats]);

  // Smoothly rotate globe to face selectedLocation when it changes
  useEffect(() => {
    if (!selectedLocation) return;
    const { rotX, rotY } = getTargetRotationForLocation(selectedLocation.lat, selectedLocation.lng);
    const rt = rotationTargetRef.current;
    const diffY = Math.atan2(Math.sin(rotY - rt.currentRotY), Math.cos(rotY - rt.currentRotY));
    rt.rotY = rt.currentRotY + diffY;
    rt.rotX = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotX));
    rt.lastInteractionTime = performance.now();
  }, [selectedLocation]);

  const activeTooltipLoc = useMemo(() => {
    const id = hoveredLocId ?? selectedLocation?.id;
    if (!id) return null;
    return locations.find((l) => l.id === id) ?? selectedLocation ?? null;
  }, [hoveredLocId, selectedLocation, locations]);

  const activeTooltipStats = activeTooltipLoc
    ? cityStats.get(activeTooltipLoc.id) ?? { total: 0, hot: 0 }
    : { total: 0, hot: 0 };

  if (webglError) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-3xl border border-slate-700/50 bg-slate-950/70 p-8 text-center ${className}`}
      >
        <p className="text-sm text-slate-300">{webglError}</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative w-full h-full overflow-hidden select-none ${className}`}>
      {/* Floating glassmorphic hover/selected city label */}
      <div
        ref={labelRef}
        className="pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-150"
        style={{ opacity: 0 }}
      >
        {activeTooltipLoc && (
          <div className="glass-panel rounded-2xl px-3.5 py-2 text-xs shadow-2xl border border-white/20 backdrop-blur-xl whitespace-nowrap">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{
                  backgroundColor: activeSectorMeta.accentColor,
                  boxShadow: `0 0 10px ${activeSectorMeta.accentColor}`,
                }}
              />
              <span className="font-semibold text-white">{activeTooltipLoc.city}</span>
              <span className="text-slate-400">{activeTooltipLoc.country}</span>
            </div>
            <div className="mt-1 flex items-center gap-2.5 text-[11px] text-slate-300">
              <span>{activeTooltipStats.total} leads</span>
              {activeTooltipStats.hot > 0 && (
                <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-medium text-rose-300 border border-rose-400/30">
                  {activeTooltipStats.hot} HOT
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Subtle interaction hint */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-2 rounded-full bg-slate-950/50 px-3 py-1 text-[11px] text-slate-400 backdrop-blur-md border border-white/10">
        <span>Drag to rotate</span>
        <span className="text-slate-600">•</span>
        <span>Scroll to zoom</span>
        <span className="text-slate-600">•</span>
        <span>Click a beacon to discover leads</span>
      </div>
    </div>
  );
}
