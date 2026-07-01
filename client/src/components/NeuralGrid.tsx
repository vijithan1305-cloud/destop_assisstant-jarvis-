/**
 * NeuralGrid Component — Animated neural network background
 * Design: Neural Core — Holographic Sci-Fi HUD
 */

import { useEffect, useRef } from 'react';

export default function NeuralGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const nodes: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];
    const nodeCount = 50;
    const connectionDistance = 180;

    function resize() {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    }

    function initNodes() {
      nodes.length = 0;
      const w = canvasRef.current?.width ?? window.innerWidth;
      const h = canvasRef.current?.height ?? window.innerHeight;
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          size: Math.random() * 2 + 1,
          opacity: Math.random() * 0.3 + 0.1,
        });
      }
    }

    function animate() {
      const c = canvasRef.current;
      const context = c?.getContext('2d');
      if (!c || !context) return;
      context.clearRect(0, 0, c.width, c.height);

      // Update nodes
      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > c.width) node.vx *= -1;
        if (node.y < 0 || node.y > c.height) node.vy *= -1;
      }

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.08;
            context.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
            context.lineWidth = 0.5;
            context.beginPath();
            context.moveTo(nodes[i].x, nodes[i].y);
            context.lineTo(nodes[j].x, nodes[j].y);
            context.stroke();
          }
        }
      }

      // Draw nodes
      for (const node of nodes) {
        const gradient = context.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.size * 3);
        gradient.addColorStop(0, `rgba(0, 229, 255, ${node.opacity})`);
        gradient.addColorStop(1, 'transparent');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(node.x, node.y, node.size * 3, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = `rgba(0, 229, 255, ${node.opacity * 2})`;
        context.beginPath();
        context.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        context.fill();
      }

      animationId = requestAnimationFrame(animate);
    }

    resize();
    initNodes();
    animate();

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
