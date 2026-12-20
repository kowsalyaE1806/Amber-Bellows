// 2D Canvas rendering for bellows animation, embers, and furnace glow
(function (global) {
  'use strict';

  const AmberBellows = (global.AmberBellows = global.AmberBellows || {});

  /**
   * Layered Canvas 2D steampunk renderer with parallax clockwork backdrops,
   * dynamic hazards, glowing amber canisters, particle bursts, and articulated vehicle.
   */
  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.popups = [];
      this.ambientMotes = this._createAmbientMotes(48);
      this.cameraX = 0;
      this.cameraY = 0;
      this.shakeTimer = 0;
      this.shakeAmp = 0;
    }

    _createAmbientMotes(count) {
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({
          x: Math.random(),
          y: Math.random(),
          r: 1 + Math.random() * 2.4,
          speedY: 0.015 + Math.random() * 0.035,
          speedX: (Math.random() - 0.5) * 0.02,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
      return list;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewW = w;
      this.viewH = h;
    }

    resetEffects(vehicle) {
      this.particles = [];
      this.popups = [];
      this.shakeTimer = 0;
      if (vehicle) {
        this.cameraX = vehicle.x - this.viewW * 0.3;
        this.cameraY = vehicle.y - this.viewH * 0.55;
      }
    }

    triggerShake(amp, duration) {
      this.shakeAmp = Math.max(this.shakeAmp, amp);
      this.shakeTimer = Math.max(this.shakeTimer, duration);
    }

    spawnParticles(x, y, count, opts) {
      for (let i = 0; i < count; i++) {
        const angle = opts.angle !== undefined
          ? opts.angle + (Math.random() - 0.5) * (opts.spread || 1.2)
          : Math.random() * Math.PI * 2;
        const speed = (opts.minSpeed || 30) + Math.random() * ((opts.maxSpeed || 140) - (opts.minSpeed || 30));
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: (opts.minSize || 3) + Math.random() * ((opts.maxSize || 8) - (opts.minSize || 3)),
          life: 0,
          maxLife: (opts.minLife || 0.35) + Math.random() * ((opts.maxLife || 0.9) - (opts.minLife || 0.35)),
          color: opts.color || '#ffb703',
          gravity: opts.gravity !== undefined ? opts.gravity : 120,
          grow: opts.grow || 0
        });
      }
    }

    spawnPopup(x, y, text, color) {
      this.popups.push({
        x,
        y,
        text,
        color: color || '#ffe082',
        life: 0,
        maxLife: 1.15
      });
    }

    updateEffects(dt, vehicle, elapsedSec) {
      // Smooth camera tracking with subtle forward look-ahead
      const lookAhead = Math.max(-60, Math.min(180, vehicle.vx * 0.28));
      const targetCamX = vehicle.x + lookAhead - this.viewW * 0.32;
      const targetCamY = vehicle.y - this.viewH * 0.56;
      const lerp = 1 - Math.exp(-6.5 * dt);
      this.cameraX += (targetCamX - this.cameraX) * lerp;
      this.cameraY += (targetCamY - this.cameraY) * lerp;

      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer === 0) this.shakeAmp = 0;
      }

      // Smokestack steam puffs
      if (vehicle.energy > 0.05 && Math.random() < (vehicle.boosting ? 0.9 : 0.35)) {
        const cos = Math.cos(vehicle.angle);
        const sin = Math.sin(vehicle.angle);
        const stackX = vehicle.x + 22 * cos + 36 * sin;
        const stackY = vehicle.y + 22 * sin - 36 * cos;
        this.spawnParticles(stackX, stackY, 1, {
          angle: -Math.PI / 2 - 0.3,
          spread: 0.5,
          minSpeed: 28,
          maxSpeed: 65,
          minSize: 5,
          maxSize: 10,
          minLife: 0.45,
          maxLife: 0.9,
          color: vehicle.boosting ? 'rgba(255, 183, 3, 0.72)' : 'rgba(235, 224, 208, 0.45)',
          gravity: -55,
          grow: 10
        });
      }

      // Rear bellows steam surge exhaust
      if (vehicle.boosting) {
        const cos = Math.cos(vehicle.angle);
        const sin = Math.sin(vehicle.angle);
        const tailX = vehicle.x - 58 * cos;
        const tailY = vehicle.y - 58 * sin;
        this.spawnParticles(tailX, tailY, 2, {
          angle: vehicle.angle + Math.PI,
          spread: 0.45,
          minSpeed: 90,
          maxSpeed: 220,
          minSize: 4,
          maxSize: 8,
          minLife: 0.2,
          maxLife: 0.42,
          color: '#ff9f1c',
          gravity: -20
        });
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.size += p.grow * dt;
      }

      // Update floating popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life += dt;
        pop.y -= 36 * dt;
        if (pop.life >= pop.maxLife) {
          this.popups.splice(i, 1);
        }
      }

      // Ambient motes
      for (const m of this.ambientMotes) {
        m.x = (m.x + m.speedX * dt + 1) % 1;
        m.y = (m.y - m.speedY * dt + 1) % 1;
      }
      this._elapsed = elapsedSec;
    }

    render(level, vehicle, elapsedSec) {
      this.resize();
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const theme = level.theme;

      // Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, theme.skyTop);
      skyGrad.addColorStop(0.55, theme.skyMid);
      skyGrad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun / Furnace Glow
      const sunX = w * 0.72 - (this.cameraX * 0.015) % 240;
      const sunY = h * theme.sunYRatio;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 175);
      sunGlow.addColorStop(0, theme.sunColor);
      sunGlow.addColorStop(0.35, 'rgba(255, 165, 40, 0.32)');
      sunGlow.addColorStop(1, 'rgba(255, 140, 0, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 175, 0, Math.PI * 2);
      ctx.fill();

      // Parallax Giant Clockwork Gears
      this._drawParallaxGears(ctx, w, h, theme, elapsedSec);

      // Parallax Hills / Silos
      this._drawParallaxRidge(ctx, w, h, 0.14, h * 0.58, 70, 0.0032, theme.farHillColor);
      this._drawParallaxRidge(ctx, w, h, 0.28, h * 0.7, 55, 0.0052, theme.midHillColor);

      // Ambient floating dust / embers
      ctx.fillStyle = theme.particleColor;
      for (const m of this.ambientMotes) {
        ctx.globalAlpha = m.alpha;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // World Transform with optional camera shake
      const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeAmp : 0;
      const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeAmp : 0;

      ctx.save();
      ctx.translate(-this.cameraX + sx, -this.cameraY + sy);

      const minWorldX = this.cameraX - 180;
      const maxWorldX = this.cameraX + w + 180;

      // Level 3 Molten Furnace Glow under valleys
      if (level.id === 3) {
        this._drawFurnaceGlow(ctx, minWorldX, maxWorldX, this.cameraY + h);
      }

      // Terrain
      this._drawTerrain(ctx, level, minWorldX, maxWorldX, this.cameraY + h + 120);

      // Start & Finish Arches
      this._drawStationGate(ctx, 0, level.getHeightAt(0), 'START DEPOT', false, elapsedSec);
      this._drawStationGate(
        ctx,
        level.lengthPx,
        level.getHeightAt(level.lengthPx),
        level.id === 3 ? 'FINAL FURNACE GATE' : 'STATION FINISH',
        true,
        elapsedSec
      );

      // Obstacles
      for (const ob of level.obstacles) {
        if (ob.x < minWorldX - 180 || ob.x > maxWorldX + 180) continue;
        this._drawObstacle(ctx, level, ob, elapsedSec);
      }

      // Pickups
      for (const pk of level.pickups) {
        if (pk.collected || pk.x < minWorldX || pk.x > maxWorldX) continue;
        this._drawPickup(ctx, pk, elapsedSec);
      }

      // Vehicle
      this._drawVehicle(ctx, vehicle);

      // Particles
      for (const p of this.particles) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.size), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Popups
      ctx.font = 'bold 14px Consolas, monospace';
      ctx.textAlign = 'center';
      for (const pop of this.popups) {
        const alpha = 1 - pop.life / pop.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = '#000';
        ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // Atmospheric Vignette
      if (theme.ambientDarkness > 0) {
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, `rgba(10,4,2,${theme.ambientDarkness + 0.26})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
    }

    _drawParallaxGears(ctx, w, h, theme, t) {
      const specs = [
        { x: 0.18, y: 0.36, r: 92, speed: 0.14, teeth: 14, px: 0.05 },
        { x: 0.27, y: 0.45, r: 58, speed: -0.22, teeth: 10, px: 0.05 },
        { x: 0.82, y: 0.44, r: 110, speed: -0.1, teeth: 16, px: 0.04 }
      ];
      ctx.save();
      ctx.fillStyle = theme.gearColor;
      ctx.strokeStyle = theme.gearColor;
      for (const g of specs) {
        const gx = ((g.x * w - this.cameraX * g.px) % (w + 260) + (w + 260)) % (w + 260) - 130;
        const gy = g.y * h;
        this._drawGearShape(ctx, gx, gy, g.r, g.teeth, t * g.speed);
      }
      ctx.restore();
    }

    _drawGearShape(ctx, cx, cy, r, teeth, rot) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.25;
        const a2 = a0 + step * 0.5;
        const a3 = a0 + step * 0.75;
        const rIn = r * 0.82;
        const rOut = r;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
        else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
        ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
        ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
        ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    _drawParallaxRidge(ctx, w, h, factor, baseY, amp, freq, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      const step = 28;
      for (let sx = 0; sx <= w + step; sx += step) {
        const wx = sx + this.cameraX * factor;
        const y = baseY + Math.sin(wx * freq) * amp + Math.cos(wx * freq * 0.45) * (amp * 0.55);
        ctx.lineTo(sx, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }

    _drawFurnaceGlow(ctx, minX, maxX, bottomY) {
      const grad = ctx.createLinearGradient(0, bottomY - 210, 0, bottomY);
      grad.addColorStop(0, 'rgba(255, 85, 0, 0)');
      grad.addColorStop(1, 'rgba(255, 70, 0, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(minX, bottomY - 210, maxX - minX, 210);
    }

    _drawTerrain(ctx, level, minX, maxX, bottomY) {
      const theme = level.theme;
      const step = 14;
      const startX = Math.floor(minX / step) * step;

      // Subsoil Fill
      const groundGrad = ctx.createLinearGradient(0, this.cameraY, 0, bottomY);
      groundGrad.addColorStop(0, theme.groundMid);
      groundGrad.addColorStop(0.55, theme.groundDeep);
      groundGrad.addColorStop(1, '#090604');

      ctx.beginPath();
      ctx.moveTo(startX, bottomY);
      for (let x = startX; x <= maxX + step; x += step) {
        ctx.lineTo(x, level.getHeightAt(x));
      }
      ctx.lineTo(maxX + step, bottomY);
      ctx.closePath();
      ctx.fillStyle = groundGrad;
      ctx.fill();

      // Mechanical Riveted Girder Struts below road every 260 px
      ctx.strokeStyle = 'rgba(200, 122, 52, 0.22)';
      ctx.lineWidth = 3;
      const firstBeam = Math.floor(startX / 260) * 260;
      for (let bx = firstBeam; bx <= maxX; bx += 260) {
        const by = level.getHeightAt(bx);
        ctx.beginPath();
        ctx.moveTo(bx, by + 8);
        ctx.lineTo(bx, bottomY);
        ctx.stroke();
      }

      // Top Road Crust
      ctx.beginPath();
      for (let x = startX; x <= maxX + step; x += step) {
        const y = level.getHeightAt(x);
        if (x === startX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 9;
      ctx.strokeStyle = theme.groundTop;
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffe082';
      ctx.globalAlpha = 0.45;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    _drawStationGate(ctx, x, groundY, label, isFinish, t) {
      ctx.save();
      ctx.translate(x, groundY);

      // Iron Pillars
      ctx.fillStyle = '#3b2416';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.fillRect(-10, -145, 16, 145);
      ctx.strokeRect(-10, -145, 16, 145);

      // Crossbar Sign
      ctx.fillStyle = isFinish ? '#78350f' : '#291a10';
      ctx.fillRect(-58, -172, 116, 30);
      ctx.strokeRect(-58, -172, 116, 30);

      // Glowing Amber Lantern
      const pulse = 0.7 + 0.3 * Math.sin(t * 4);
      ctx.fillStyle = isFinish ? `rgba(255, 196, 36, ${pulse})` : '#ffb703';
      ctx.beginPath();
      ctx.arc(0, -184, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, -153);

      // Checkered Brass Banner on Finish
      if (isFinish) {
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 6; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#ffb703' : '#1b1109';
            ctx.fillRect(10 + c * 9, -142 + r * 9, 9, 9);
          }
        }
      }

      ctx.restore();
    }

    _drawObstacle(ctx, level, ob, t) {
      const st = level.getObstacleState(ob, t);
      if (!st.active) return;

      if (ob.type === 'crate') {
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.fillStyle = '#7c4318';
        ctx.strokeStyle = '#e09f3e';
        ctx.lineWidth = 2;
        ctx.fillRect(-ob.width / 2, -ob.height / 2, ob.width, ob.height);
        ctx.strokeRect(-ob.width / 2, -ob.height / 2, ob.width, ob.height);
        ctx.beginPath();
        ctx.moveTo(-ob.width / 2, -ob.height / 2);
        ctx.lineTo(ob.width / 2, ob.height / 2);
        ctx.moveTo(ob.width / 2, -ob.height / 2);
        ctx.lineTo(-ob.width / 2, ob.height / 2);
        ctx.stroke();
        ctx.restore();
      } else if (ob.type === 'pendulum') {
        // Overhead mount beam
        ctx.fillStyle = '#2d1c12';
        ctx.fillRect(st.pivotX - 18, st.pivotY - 12, 36, 16);
        ctx.strokeStyle = '#b46927';
        ctx.lineWidth = 2;
        ctx.strokeRect(st.pivotX - 18, st.pivotY - 12, 36, 16);

        // Rod
        ctx.strokeStyle = '#c87a34';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(st.pivotX, st.pivotY);
        ctx.lineTo(st.bobX, st.bobY);
        ctx.stroke();

        // Heavy Spiked Brass Ball
        ctx.save();
        ctx.translate(st.bobX, st.bobY);
        ctx.fillStyle = '#9a521d';
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, st.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fb8500';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ob.type === 'piston') {
        // Gantry Housing
        ctx.fillStyle = '#2a1b12';
        ctx.strokeStyle = '#c87a34';
        ctx.lineWidth = 2;
        ctx.fillRect(st.x - 16, st.topY - 36, 32, 40);
        ctx.strokeRect(st.x - 16, st.topY - 36, 32, 40);

        // Shaft
        ctx.fillStyle = '#7c5335';
        ctx.fillRect(st.x - 8, st.topY, 16, st.headBottomY - st.headHeight - st.topY);

        // Piston Crusher Head
        ctx.fillStyle = '#4a2611';
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 2.5;
        ctx.fillRect(st.x - st.width / 2, st.headBottomY - st.headHeight, st.width, st.headHeight);
        ctx.strokeRect(st.x - st.width / 2, st.headBottomY - st.headHeight, st.width, st.headHeight);

        // Hazard Stripes
        ctx.fillStyle = '#ffb703';
        for (let sx = -st.width / 2 + 4; sx < st.width / 2 - 6; sx += 12) {
          ctx.fillRect(st.x + sx, st.headBottomY - 8, 6, 6);
        }
      } else if (ob.type === 'roller') {
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.fillStyle = '#5c2d0c';
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 2.5;
        this._drawGearShape(ctx, 0, 0, st.radius, 10, st.spin);
        ctx.stroke();
        ctx.fillStyle = '#fb8500';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ob.type === 'geyser') {
        // Vent Nozzle
        ctx.fillStyle = '#3b2010';
        ctx.strokeStyle = '#ff7b00';
        ctx.lineWidth = 2;
        ctx.fillRect(st.x - 18, st.y - 8, 36, 12);
        ctx.strokeRect(st.x - 18, st.y - 8, 36, 12);

        if (st.warning) {
          ctx.fillStyle = 'rgba(255, 140, 0, 0.45)';
          ctx.beginPath();
          ctx.arc(st.x, st.y - 16, 16, 0, Math.PI * 2);
          ctx.fill();
        } else if (st.erupting) {
          const h = st.height * Math.max(0.35, st.intensity);
          const jetGrad = ctx.createLinearGradient(0, st.y, 0, st.y - h);
          jetGrad.addColorStop(0, 'rgba(255, 120, 0, 0.92)');
          jetGrad.addColorStop(0.6, 'rgba(255, 200, 90, 0.72)');
          jetGrad.addColorStop(1, 'rgba(255, 240, 210, 0)');
          ctx.fillStyle = jetGrad;
          ctx.beginPath();
          ctx.moveTo(st.x - 14, st.y - 6);
          ctx.lineTo(st.x - 28, st.y - h);
          ctx.lineTo(st.x + 28, st.y - h);
          ctx.lineTo(st.x + 14, st.y - 6);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    _drawPickup(ctx, pk, t) {
      const bob = Math.sin(t * 3.5 + pk.id) * 5;
      ctx.save();
      ctx.translate(pk.x, pk.y + bob);

      if (pk.type === 'amber') {
        // Glowing Aura
        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
        glow.addColorStop(0, 'rgba(255, 195, 36, 0.7)');
        glow.addColorStop(1, 'rgba(255, 140, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();

        // Brass Canister Frame
        ctx.fillStyle = '#3d220e';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.fillRect(-11, -15, 22, 30);
        ctx.strokeRect(-11, -15, 22, 30);

        // Glowing Amber Core Diamond
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(7, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(-7, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff7cc';
        ctx.beginPath();
        ctx.arc(-2, -3, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Spinning Brass Cog Pickup
        ctx.fillStyle = '#f5c542';
        ctx.strokeStyle = '#5c2d0c';
        ctx.lineWidth = 1.5;
        this._drawGearShape(ctx, 0, 0, 14, 8, t * 2.4 + pk.id);
        ctx.fillStyle = '#241307';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawVehicle(ctx, v) {
      // Flash during brief hit invulnerability
      if (v.invulnTimer > 0 && Math.floor(v.invulnTimer * 16) % 2 === 0) {
        ctx.globalAlpha = 0.55;
      }

      // Draw Suspension Struts connecting chassis to wheels
      const cos = Math.cos(v.angle);
      const sin = Math.sin(v.angle);
      const halfWB = v.wheelBase * 0.5;
      const rearMountX = v.x - halfWB * cos - v.wheelMountY * sin;
      const rearMountY = v.y - halfWB * sin + v.wheelMountY * cos;
      const frontMountX = v.x + halfWB * cos - v.wheelMountY * sin;
      const frontMountY = v.y + halfWB * sin + v.wheelMountY * cos;

      ctx.strokeStyle = '#d49b35';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rearMountX, rearMountY);
      ctx.lineTo(v.rearWheel.x, v.rearWheel.y);
      ctx.moveTo(frontMountX, frontMountY);
      ctx.lineTo(v.frontWheel.x, v.frontWheel.y);
      ctx.stroke();

      // Chassis Body
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(v.angle);

      // Headlamp Warm Cone
      const beam = ctx.createLinearGradient(44, -6, 220, 12);
      beam.addColorStop(0, 'rgba(255, 224, 130, 0.36)');
      beam.addColorStop(1, 'rgba(255, 190, 50, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(46, -8);
      ctx.lineTo(220, -48);
      ctx.lineTo(220, 38);
      ctx.lineTo(46, 2);
      ctx.closePath();
      ctx.fill();

      // Animated Leather & Brass Bellows on Rear
      const bellowsW = 20 + v.bellowsCompression * 9;
      ctx.fillStyle = '#5c2410';
      ctx.strokeStyle = '#c87a34';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, -14);
      ctx.lineTo(-36 - bellowsW, -20);
      ctx.lineTo(-36 - bellowsW, 10);
      ctx.lineTo(-36, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Smokestack
      ctx.fillStyle = '#362114';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.fillRect(16, -38, 12, 22);
      ctx.strokeRect(16, -38, 12, 22);
      ctx.fillRect(13, -42, 18, 6);

      // Main Bronze Armored Hull
      const hullGrad = ctx.createLinearGradient(0, -22, 0, 20);
      hullGrad.addColorStop(0, '#c87a34');
      hullGrad.addColorStop(0.5, '#6e3b14');
      hullGrad.addColorStop(1, '#2b1608');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = '#f5c542';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      this._roundRect(ctx, -44, -18, 92, 34, 8);
      ctx.fill();
      ctx.stroke();

      // Brass Cabin Dome
      ctx.fillStyle = '#3b2313';
      ctx.beginPath();
      this._roundRect(ctx, -22, -32, 38, 18, 8);
      ctx.fill();
      ctx.stroke();

      // Cabin Goggle Window
      ctx.fillStyle = '#ffe8a3';
      ctx.beginPath();
      ctx.arc(0, -23, 6, 0, Math.PI * 2);
      ctx.fill();

      // Amber Energy Sight-Glass Core on Side
      const fuelRatio = Math.max(0, v.energy / 100);
      ctx.fillStyle = '#140c06';
      ctx.fillRect(-30, -8, 36, 13);
      ctx.fillStyle = fuelRatio > 0.25 ? '#ffb703' : '#ef4444';
      ctx.fillRect(-28, -6, 32 * fuelRatio, 9);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-30, -8, 36, 13);

      // Front Brass Headlamp
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(47, -5, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Wheels
      this._drawWheel(ctx, v.rearWheel.x, v.rearWheel.y, v.wheelRadius, v.rearWheel.angle);
      this._drawWheel(ctx, v.frontWheel.x, v.frontWheel.y, v.wheelRadius, v.frontWheel.angle);

      ctx.globalAlpha = 1;
    }

    _roundRect(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    _drawWheel(ctx, x, y, r, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);

      // Rubber Tire
      ctx.fillStyle = '#18120e';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Brass Rim
      ctx.strokeStyle = '#d49b35';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
      ctx.stroke();

      // Spokes
      ctx.strokeStyle = '#b46927';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
        ctx.stroke();
      }

      // Hubcap
      ctx.fillStyle = '#f5c542';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  AmberBellows.Renderer = Renderer;
})(window);
// End of furnace lighting and particle drawing routines