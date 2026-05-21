# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-009-webgl-threejs-bridge.md

---

# VOL-GSAP-009 â€” WebGL / Three.js bridge con GSAP

**Skills:** `frontend-ui-motion-2026`, `software-architecture-rigor`  
**Objetivo:** sincronizar animaciÃ³n DOM (GSAP) con escenas WebGL/Three.js sin degradar UX.

## CuÃ¡ndo aplicar

- Landing con hero 3D y texto overlay.
- Storytelling con cÃ¡mara animada por scroll.
- Dashboards con elementos 3D sutiles (no crÃ­ticos para negocio).

## Reglas no negociables

- WebGL no debe bloquear lectura del contenido.
- Fallback 2D si GPU baja / `prefers-reduced-motion`.
- Un loop de render principal; evitar loops duplicados no coordinados.

## Snippet largo â€” bridge bÃ¡sico GSAP + Three.js

```ts
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function mountThreeGsapBridge(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const geometry = new THREE.IcosahedronGeometry(1.2, 1);
  const material = new THREE.MeshStandardMaterial({ color: 0x4f46e5, metalness: 0.2, roughness: 0.4 });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const light = new THREE.DirectionalLight(0xffffff, 1.2);
  light.position.set(2, 3, 4);
  scene.add(light);

  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);

  const tick = () => {
    mesh.rotation.y += 0.003;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };

  let rafId = requestAnimationFrame(tick);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: canvas,
      start: "top top",
      end: "+=1600",
      scrub: true,
    },
  });

  tl.to(camera.position, { z: 3.5, x: 0.7, y: 0.2 }, 0)
    .to(mesh.rotation, { x: 1.4, y: 2.8 }, 0)
    .to(mesh.position, { y: -0.5 }, 0.3);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    ScrollTrigger.refresh();
  };
  window.addEventListener("resize", onResize);

  return () => {
    window.removeEventListener("resize", onResize);
    cancelAnimationFrame(rafId);
    tl.kill();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
```

## Riesgos y mitigaciÃ³n

- **GPU saturation:** limitar DPR a `<=2`, reducir geometrÃ­a/material.
- **Text readability:** overlay con contraste alto y capas semÃ¡nticas.
- **Safari issues:** probar antialias/transparency en dispositivos reales.

## Checklist

- [ ] Fallback sin WebGL funcional.
- [ ] Cleanup completo (`dispose`, `kill`, `cancelAnimationFrame`).
- [ ] Sin drift entre scroll y animaciÃ³n.

