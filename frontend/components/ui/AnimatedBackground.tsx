'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedBackgroundProps {
  className?: string;
  variant?: 'mesh' | 'grid' | 'dots' | 'orb' | 'aurora';
  intensity?: 'subtle' | 'medium' | 'strong';
  interactive?: boolean;
}

export function AnimatedBackground({
  className,
  variant = 'mesh',
  intensity = 'medium',
  interactive = false,
}: AnimatedBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let time = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const count = Math.floor((width * height) / (intensity === 'subtle' ? 15000 : intensity === 'strong' ? 5000 : 10000));

      for (let i = 0; i < count; i++) {
        particles.push(new Particle(width, height, variant));
      }
    };

    class Particle {
      x!: number;
      y!: number;
      vx!: number;
      vy!: number;
      size!: number;
      opacity!: number;
      color!: string;
      type: string;
      angle!: number;
      speed!: number;
      orbitRadius!: number;
      orbitSpeed!: number;
      orbitAngle!: number;

      constructor(w: number, h: number, variant: string) {
        this.type = variant;
        this.reset(w, h);
      }

      reset(w: number, h: number) {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.size = Math.random() * 2 + 0.5;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 0.5 + 0.1;
        this.orbitRadius = Math.random() * 50 + 20;
        this.orbitSpeed = (Math.random() - 0.5) * 0.01;
        this.orbitAngle = Math.random() * Math.PI * 2;

        const colors = [
          '37, 99, 235',    // primary-600
          '6, 182, 212',    // cyan-500
          '168, 85, 247',   // purple-500
          '236, 72, 153',   // pink-500
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update(w: number, h: number, mouseX: number, mouseY: number, deltaTime: number) {
        time += deltaTime * 0.001;

        switch (this.type) {
          case 'mesh':
          case 'orb':
            this.x += this.vx * deltaTime * 0.1;
            this.y += this.vy * deltaTime * 0.1;

            if (interactive) {
              const dx = mouseX - this.x;
              const dy = mouseY - this.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 200) {
                const force = (200 - dist) / 200 * 0.5;
                this.vx -= (dx / dist) * force * deltaTime * 0.01;
                this.vy -= (dy / dist) * force * deltaTime * 0.01;
              }
            }

            this.vx *= 0.999;
            this.vy *= 0.999;
            break;

          case 'grid':
            this.angle += this.speed * deltaTime * 0.001;
            this.x = (this.x + Math.cos(this.angle) * 0.5) % w;
            this.y = (this.y + Math.sin(this.angle) * 0.5) % h;
            if (this.x < 0) this.x += w;
            if (this.y < 0) this.y += h;
            break;

          case 'dots':
            this.orbitAngle += this.orbitSpeed * deltaTime;
            const centerX = w * mouseRef.current.x;
            const centerY = h * mouseRef.current.y;
            this.x = centerX + Math.cos(this.orbitAngle) * this.orbitRadius;
            this.y = centerY + Math.sin(this.orbitAngle) * this.orbitRadius;
            break;

          case 'aurora':
            this.x += Math.sin(time * 0.5 + this.y * 0.01) * 0.5 * deltaTime * 0.1;
            this.y += Math.cos(time * 0.3 + this.x * 0.01) * 0.5 * deltaTime * 0.1;
            break;
        }

        // Wrap around
        if (this.x < -50) this.x = w + 50;
        if (this.x > w + 50) this.x = -50;
        if (this.y < -50) this.y = h + 50;
        if (this.y > h + 50) this.y = -50;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
        ctx.fill();
      }
    }

    const drawConnections = () => {
      if (variant !== 'mesh' && variant !== 'orb') return;

      const maxDist = variant === 'orb' ? 150 : 120;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    };

    let lastTime = 0;
    const animate = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.update(width, height, mouseRef.current.x * width, mouseRef.current.y * height, deltaTime);
        particle.draw(ctx);
      });

      drawConnections();

      animationRef.current = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = (e.clientX - rect.left) / rect.width;
      mouseRef.current.y = (e.clientY - rect.top) / rect.height;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      mouseRef.current.x = (touch.clientX - rect.left) / rect.width;
      mouseRef.current.y = (touch.clientY - rect.top) / rect.height;
    };

    resize();
    window.addEventListener('resize', resize);
    if (interactive) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('touchmove', handleTouchMove);
    }

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [variant, intensity, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={cn('fixed inset-0 -z-10 pointer-events-none', className)}
      aria-hidden="true"
    />
  );
}

interface FloatingOrbsProps {
  className?: string;
  count?: number;
  colors?: string[];
}

export function FloatingOrbs({ className, count = 5, colors }: FloatingOrbsProps) {
  const defaultColors = [
    'rgba(37, 99, 235, 0.15)',
    'rgba(6, 182, 212, 0.15)',
    'rgba(168, 85, 247, 0.15)',
    'rgba(236, 72, 153, 0.15)',
  ];

  return (
    <div className={cn('fixed inset-0 -z-10 pointer-events-none overflow-hidden', className)} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full blur-3xl animate-float"
          style={{
            width: `${Math.random() * 400 + 200}px`,
            height: `${Math.random() * 400 + 200}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            background: colors?.[i % colors.length] || defaultColors[i % defaultColors.length],
            animationDelay: `${Math.random() * -20}s`,
            animationDuration: `${Math.random() * 10 + 15}s`,
            opacity: Math.random() * 0.5 + 0.3,
          }}
        />
      ))}
    </div>
  );
}

interface GridPatternProps {
  className?: string;
  size?: number;
  color?: string;
  opacity?: number;
}

export function GridPattern({ className, size = 60, color = 'currentColor', opacity = 0.03 }: GridPatternProps) {
  return (
    <div
      className={cn('fixed inset-0 -z-10 pointer-events-none', className)}
      aria-hidden="true"
      style={{
        backgroundImage: `
          linear-gradient(${color} 1px, transparent 1px),
          linear-gradient(90deg, ${color} 1px, transparent 1px)
        `,
        backgroundSize: `${size}px ${size}px`,
        opacity,
      }}
    />
  );
}

interface NoiseTextureProps {
  className?: string;
  opacity?: number;
}

export function NoiseTexture({ className, opacity = 0.02 }: NoiseTextureProps) {
  return (
    <div
      className={cn('fixed inset-0 -z-10 pointer-events-none', className)}
      aria-hidden="true"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        opacity,
      }}
    />
  );
}

interface RadialGradientProps {
  className?: string;
  colors?: string[];
  position?: 'center' | 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export function RadialGradient({
  className,
  colors = ['rgba(37, 99, 235, 0.1)', 'rgba(6, 182, 212, 0.08)', 'transparent'],
  position = 'center'
}: RadialGradientProps) {
  const positions = {
    center: '50% 50%',
    top: '50% 0%',
    bottom: '50% 100%',
    'top-left': '0% 0%',
    'top-right': '100% 0%',
    'bottom-left': '0% 100%',
    'bottom-right': '100% 100%',
  };

  return (
    <div
      className={cn('fixed inset-0 -z-10 pointer-events-none', className)}
      aria-hidden="true"
      style={{
        background: `radial-gradient(ellipse at ${positions[position]}, ${colors.join(', ')})`,
      }}
    />
  );
}