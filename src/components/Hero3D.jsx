import { useEffect, useRef } from "react";

/*
  Real-time WebGL sculpture (three.js, loaded lazily on the client only).
  Glossy clear-coated objects float, follow the pointer, and spread apart
  as the page scrolls. Rendering pauses when offscreen or when the tab is
  hidden, and stays still for users who prefer reduced motion.
*/
export default function Hero3D({ variant = "hero", className = "" }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof window === "undefined") return undefined;

    let disposed = false;
    let teardown = () => {};

    const start = async () => {
      let THREE;
      let RoomEnvironment;
      try {
        THREE = await import("three");
        ({ RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js"));
      } catch {
        return;
      }
      if (disposed) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return;
      }

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0, variant === "auth" ? 12.5 : 11);

      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(4, 6, 6);
      scene.add(key);
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));

      const group = new THREE.Group();
      scene.add(group);

      const glossy = (color, extra = {}) =>
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: 0.2,
          metalness: 0.04,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          ...extra
        });

      const specs = [
        { geo: new THREE.TorusGeometry(1.1, 0.46, 64, 160), mat: glossy("#FF5B3A"), pos: [-1.55, 0.75, 0], rot: [0.7, 0.4, 0.1], spin: 0.0035 },
        { geo: new THREE.SphereGeometry(0.92, 64, 64), mat: glossy("#B6F03C"), pos: [1.85, 1.35, -0.6], rot: [0, 0, 0], spin: 0.002 },
        { geo: new THREE.CapsuleGeometry(0.52, 1.45, 16, 48), mat: glossy("#FFB21E"), pos: [1.35, -1.35, 0.5], rot: [0.2, 0.1, 0.95], spin: 0.003 },
        { geo: new THREE.TorusKnotGeometry(0.6, 0.21, 220, 32), mat: glossy("#151413", { roughness: 0.28 }), pos: [-1.85, -1.55, -0.3], rot: [0.3, 0.2, 0], spin: 0.004 },
        { geo: new THREE.IcosahedronGeometry(0.6, 0), mat: glossy("#FFE45C", { flatShading: true }), pos: [0.15, 2.3, -1.3], rot: [0.4, 0.3, 0.2], spin: 0.005 },
        { geo: new THREE.CylinderGeometry(0.82, 0.82, 0.2, 72), mat: glossy("#FFFFFF", { roughness: 0.12 }), pos: [0.15, -0.15, 1.1], rot: [1.15, 0.1, 0.35], spin: 0.0025 },
        {
          geo: new THREE.SphereGeometry(0.62, 64, 64),
          mat: new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.04, transmission: 1, thickness: 1.2, ior: 1.45, clearcoat: 1 }),
          pos: [-0.35, 0.05, 2.3],
          rot: [0, 0, 0],
          spin: 0.001
        }
      ];

      const meshes = specs.map((s, i) => {
        const mesh = new THREE.Mesh(s.geo, s.mat);
        mesh.position.set(...s.pos);
        mesh.rotation.set(...s.rot);
        mesh.userData = { base: new THREE.Vector3(...s.pos), spin: s.spin, phase: i * 1.37 };
        group.add(mesh);
        return mesh;
      });

      const state = { tx: 0, ty: 0, px: 0, py: 0, scroll: 0, visible: true, running: false };

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const narrow = w < 640;
        camera.position.z = (variant === "auth" ? 12.5 : 11) + (narrow ? 3 : 0);
        camera.updateProjectionMatrix();
        renderOnce();
      };

      const renderOnce = () => renderer.render(scene, camera);

      const clock = new THREE.Clock();
      let frame = 0;

      const tick = () => {
        frame = 0;
        if (!state.running) return;
        const t = clock.getElapsedTime();

        state.px += (state.tx - state.px) * 0.06;
        state.py += (state.ty - state.py) * 0.06;

        const spread = 1 + state.scroll * 0.85;
        meshes.forEach((m) => {
          const { base, spin, phase } = m.userData;
          m.position.set(base.x * spread, base.y * spread + Math.sin(t * 0.7 + phase) * 0.14, base.z);
          m.rotation.x += spin;
          m.rotation.y += spin * 1.3;
        });

        group.rotation.y = state.px * 0.55 + state.scroll * 0.9;
        group.rotation.x = state.py * 0.32 + state.scroll * 0.25;
        group.position.y = state.scroll * 1.4;

        renderOnce();
        frame = requestAnimationFrame(tick);
      };

      const play = () => {
        if (reduceMotion || state.running || !state.visible || document.hidden) return;
        state.running = true;
        frame = requestAnimationFrame(tick);
      };

      const pause = () => {
        state.running = false;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
      };

      const onPointer = (e) => {
        state.tx = e.clientX / window.innerWidth - 0.5;
        state.ty = e.clientY / window.innerHeight - 0.5;
      };

      const onScroll = () => {
        if (variant !== "hero") return;
        state.scroll = Math.min(1.4, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
      };

      const onVisibility = () => (document.hidden ? pause() : play());

      const io = new IntersectionObserver((entries) => {
        state.visible = entries[0]?.isIntersecting ?? true;
        if (state.visible) play();
        else pause();
      });
      io.observe(host);

      const ro = new ResizeObserver(resize);
      ro.observe(host);

      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      resize();
      play();

      teardown = () => {
        pause();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", onVisibility);
        meshes.forEach((m) => {
          m.geometry.dispose();
          m.material.dispose();
        });
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    };

    start();

    return () => {
      disposed = true;
      teardown();
    };
  }, [variant]);

  return <div ref={hostRef} className={`lx-3d ${className}`} aria-hidden="true" />;
}
