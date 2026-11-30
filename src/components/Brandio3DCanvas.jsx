import { useEffect, useRef } from "react";

// Precompute 3D geometries cleanly without external libraries (zero SSR overhead)
function buildDealsPrism() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ];
  const outer = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len, 0];
  });
  const edges = [];
  for (let i = 0; i < outer.length; i += 1) {
    for (let j = i + 1; j < outer.length; j += 1) {
      const d = Math.hypot(
        outer[i][0] - outer[j][0],
        outer[i][1] - outer[j][1],
        outer[i][2] - outer[j][2]
      );
      if (d < 1.15) edges.push([i, j, 0]);
    }
  }
  // Inner nested octahedron
  const base = outer.length;
  const inner = [
    [0.54, 0, 0, 1], [-0.54, 0, 0, 1],
    [0, 0.54, 0, 1], [0, -0.54, 0, 1],
    [0, 0, 0.54, 1], [0, 0, -0.54, 1]
  ];
  const innerEdges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ].map(([a, b]) => [base + a, base + b, 1]);

  return {
    vertices: [...outer, ...inner],
    edges: [...edges, ...innerEdges],
    primary: "#0052FF",
    secondary: "#FF4D00"
  };
}

function buildCashflowHelix() {
  const vertices = [];
  const edges = [];
  const steps = 26;
  for (let i = 0; i < steps; i += 1) {
    const t = (i / (steps - 1)) * Math.PI * 3 - Math.PI * 1.5;
    const y = (i / (steps - 1)) * 1.9 - 0.95;
    const r = 0.68;
    const a = vertices.length;
    vertices.push([Math.cos(t) * r, y, Math.sin(t) * r, 0]);
    const b = vertices.length;
    vertices.push([Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r, 1]);
    if (i % 2 === 0) edges.push([a, b, 1]);
    if (i > 0) {
      edges.push([a - 2, a, 0]);
      edges.push([b - 2, b, 1]);
    }
  }
  return {
    vertices,
    edges,
    primary: "#00A86B",
    secondary: "#0052FF"
  };
}

function buildContractShield() {
  const vertices = [];
  const edges = [];
  const segs = 44;
  for (let i = 0; i < segs; i += 1) {
    const u = (i / segs) * Math.PI * 2;
    const p = 2;
    const q = 3;
    const r = 0.62 + 0.28 * Math.cos(q * u);
    const x = r * Math.cos(p * u);
    const y = r * Math.sin(p * u);
    const z = 0.34 * Math.sin(q * u);
    vertices.push([x, y, z, i % 3 === 0 ? 1 : 0]);
    const next = (i + 1) % segs;
    edges.push([i, next, i % 2]);
    const cross = (i + 11) % segs;
    if (i % 4 === 0) edges.push([i, cross, 1]);
  }
  return {
    vertices,
    edges,
    primary: "#FF4D00",
    secondary: "#E4E4E7"
  };
}

const GEOMETRIES = {
  deals: buildDealsPrism(),
  cashflow: buildCashflowHelix(),
  contracts: buildContractShield()
};

function rotatePoint([x, y, z], ax, ay, az) {
  // Rotate X
  const cy = Math.cos(ax);
  const sy = Math.sin(ax);
  const y1 = y * cy - z * sy;
  const z1 = y * sy + z * cy;
  // Rotate Y
  const cx = Math.cos(ay);
  const sx = Math.sin(ay);
  const x2 = x * cx + z1 * sx;
  const z2 = -x * sx + z1 * cx;
  // Rotate Z
  const cz = Math.cos(az);
  const sz = Math.sin(az);
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;
  return [x3, y3, z2];
}

export default function Brandio3DCanvas({
  mode = "deals",
  paused = false,
  height = 340,
  className = ""
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    rotX: 0.42,
    rotY: 0.55,
    velX: 0.0032,
    velY: 0.0068,
    dragging: false,
    lastX: 0,
    lastY: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const geom = GEOMETRIES[mode] || GEOMETRIES.deals;

    let rafId = 0;

    const renderFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(rect.width, 220);
      const h = Math.max(rect.height, 200);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Soft ambient volumetric glow behind 3D sculpture
      const cx = w / 2;
      const cy = h / 2;
      const glowRadius = Math.min(w, h) * 0.48;
      const bgGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, glowRadius);
      bgGlow.addColorStop(0, mode === "cashflow" ? "rgba(0,168,107,0.22)" : mode === "contracts" ? "rgba(255,77,0,0.2)" : "rgba(0,82,255,0.24)");
      bgGlow.addColorStop(1, "rgba(9,9,11,0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      // Perspective orbital reference ellipse
      ctx.beginPath();
      ctx.ellipse(cx, cy + glowRadius * 0.62, glowRadius * 0.68, glowRadius * 0.16, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const st = stateRef.current;
      if (!st.dragging && !paused && !reducedMotion) {
        st.rotX += st.velX;
        st.rotY += st.velY;
        st.velX += (0.0022 - st.velX) * 0.03;
        st.velY += (0.0058 - st.velY) * 0.03;
      }

      const scale = Math.min(w, h) * 0.36;
      const camDist = 3.2;

      const projected = geom.vertices.map((v) => {
        const [rx, ry, rz] = rotatePoint(v, st.rotX, st.rotY, 0.18);
        const factor = camDist / (camDist - rz);
        return {
          x: cx + rx * scale * factor,
          y: cy + ry * scale * factor,
          z: rz,
          factor,
          group: v[3]
        };
      });

      // Depth-sort edges back-to-front
      const sortedEdges = geom.edges
        .map(([a, b, kind]) => ({
          p1: projected[a],
          p2: projected[b],
          kind,
          depth: (projected[a].z + projected[b].z) / 2
        }))
        .sort((e1, e2) => e1.depth - e2.depth);

      for (const edge of sortedEdges) {
        const alpha = Math.max(0.16, Math.min(0.95, 0.45 + edge.depth * 0.45));
        ctx.beginPath();
        ctx.moveTo(edge.p1.x, edge.p1.y);
        ctx.lineTo(edge.p2.x, edge.p2.y);
        ctx.strokeStyle = edge.kind === 1 ? geom.secondary : geom.primary;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = edge.kind === 1 ? 1.8 : 1.35;
        ctx.stroke();
      }

      // Draw depth-sorted vertices
      const sortedPts = [...projected].sort((a, b) => a.z - b.z);
      for (const pt of sortedPts) {
        const alpha = Math.max(0.28, Math.min(1, 0.55 + pt.z * 0.45));
        const r = (pt.group === 1 ? 3.8 : 3.0) * pt.factor;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fillStyle = pt.group === 1 ? geom.secondary : "#FFFFFF";
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!paused && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    const onResize = () => renderFrame();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mode, paused]);

  const onPointerDown = (e) => {
    const st = stateRef.current;
    st.dragging = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.rotY += dx * 0.011;
    st.rotX += dy * 0.011;
    st.velY = dx * 0.004;
    st.velX = dy * 0.004;
  };

  const onPointerUp = (e) => {
    stateRef.current.dragging = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <canvas
      ref={canvasRef}
      className={`bm-3d-canvas ${className}`.trim()}
      style={{ width: "100%", height: `${height}px`, display: "block", cursor: "grab", touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-label="Interactive 3D Brandio sculpture. Drag horizontally or vertically to rotate."
    />
  );
}
