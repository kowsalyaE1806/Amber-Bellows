// Airflow dynamics, heat transfer, and cooling rate physics
(function (global) {
  'use strict';

  const AmberBellows = (global.AmberBellows = global.AmberBellows || {});

  /**
   * 2D spring-damper vehicle physics & amber energy system for Amber Bellows MK-IV.
   */
  class Vehicle {
    constructor(level) {
      this.level = level;
      this.wheelBase = 86;
      this.wheelMountY = 18;
      this.wheelRadius = 21;
      this.restSus = 22;

      this.reset();
    }

    reset() {
      this.x = 0;
      const startGroundY = this.level.getHeightAt(this.x);
      this.y = startGroundY - (this.wheelMountY + this.restSus + this.wheelRadius - 2.7);
      this.vx = 0;
      this.vy = 0;
      this.angle = 0;
      this.angularVel = 0;

      this.energy = this.level.startingEnergy;
      this.hull = 100;
      this.invulnTimer = 0;
      this.outOfFuelTimer = 0;
      this.upsideDownTimer = 0;

      this.rearWheel = { x: 0, y: 0, comp: 0, angle: 0, grounded: false };
      this.frontWheel = { x: 0, y: 0, comp: 0, angle: 0, grounded: false };
      this.bellowsPhase = 0;
      this.bellowsCompression = 0;
      this.boosting = false;
      this.grounded = false;
      this.airTime = 0;
      this.maxSpeedPx = 435;

      this.score = 0;
      this.pickupsCount = 0;
      this.amberCollected = 0;
      this.maxDistanceM = 0;
      this.stuntBonus = 0;

      this._updateWheelTransforms();
    }

    _updateWheelTransforms() {
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      const halfWB = this.wheelBase * 0.5;

      const rearLocalY = this.wheelMountY + this.restSus - this.rearWheel.comp;
      const frontLocalY = this.wheelMountY + this.restSus - this.frontWheel.comp;

      this.rearWheel.x = this.x + (-halfWB * cos - rearLocalY * sin);
      this.rearWheel.y = this.y + (-halfWB * sin + rearLocalY * cos);

      this.frontWheel.x = this.x + (halfWB * cos - frontLocalY * sin);
      this.frontWheel.y = this.y + (halfWB * sin + frontLocalY * cos);
    }

    step(dt, input, elapsedSec, events) {
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

      const subSteps = 2;
      const h = dt / subSteps;

      for (let s = 0; s < subSteps; s++) {
        this._subStep(h, input, events);
      }

      // Track distance & score
      const distM = Math.max(0, this.x / AmberBellows.PIXELS_PER_METER);
      if (distM > this.maxDistanceM) {
        const deltaM = distM - this.maxDistanceM;
        this.score += deltaM * 2;
        this.maxDistanceM = distM;
      }

      // Airtime stunt bonus
      if (!this.grounded) {
        this.airTime += dt;
      } else {
        if (this.airTime > 0.72) {
          const bonus = Math.round(this.airTime * 90);
          this.stuntBonus += bonus;
          this.score += bonus;
          events.push({ type: 'stunt', x: this.x, y: this.y - 45, text: `AIRTIME +${bonus}` });
        }
        this.airTime = 0;
      }

      // Check pickups
      this._checkPickups(events);

      // Check obstacles
      this._checkObstacles(elapsedSec, dt, events);

      // Check finish line
      if (this.x >= this.level.lengthPx) {
        return 'victory';
      }

      // Check failure conditions
      if (this.hull <= 0) {
        return 'gameover_hull';
      }

      if (this.upsideDownTimer > 1.25) {
        return 'gameover_flip';
      }

      const speed = Math.hypot(this.vx, this.vy);
      if (this.energy <= 0) {
        if (speed < 18) {
          this.outOfFuelTimer += dt;
        } else {
          this.outOfFuelTimer = Math.max(0, this.outOfFuelTimer - dt * 0.5);
        }
        if (this.outOfFuelTimer > 2.2) {
          return 'gameover_fuel';
        }
      } else {
        this.outOfFuelTimer = 0;
      }

      return 'running';
    }

    _subStep(dt, input, events) {
      const gravity = 890;
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);

      let fx = 0;
      let fy = gravity;
      let torque = 0;

      const hasFuel = this.energy > 0.05;
      const throttle = hasFuel && input.right ? 1 : 0;
      const reverse = hasFuel && input.left ? 1 : 0;
      this.boosting = hasFuel && input.boost && (throttle > 0 || Math.abs(this.vx) > 20);

      // Energy consumption (zero idle burn while parked)
      if (hasFuel) {
        const slopeNorm = this.level.getNormalAt(this.x);
        const uphillLoad = slopeNorm.slope < 0 ? 1 + Math.min(0.65, -slopeNorm.slope * 1.4) : 0.75;
        const moving = Math.abs(this.vx) > 15 || Math.abs(this.vy) > 25;
        let burnRate = throttle || reverse || this.boosting || moving ? 0.14 : 0;
        if (throttle) burnRate += 1.95 * uphillLoad;
        else if (reverse) burnRate += 1.45;
        if (this.boosting) burnRate += 5.2;
        burnRate *= this.level.fuelBurnMultiplier;
        this.energy = Math.max(0, this.energy - burnRate * dt);
      }

      // Bellows animation
      const bellowsSpeed = this.boosting ? 18 : throttle ? 9.5 : 2.6;
      this.bellowsPhase += bellowsSpeed * dt;
      this.bellowsCompression = 0.5 + 0.5 * Math.sin(this.bellowsPhase);

      // Solve suspension for rear and front wheels
      const halfWB = this.wheelBase * 0.5;
      const wheelSpecs = [
        { w: this.rearWheel, localX: -halfWB, isDrive: true },
        { w: this.frontWheel, localX: halfWB, isDrive: true }
      ];

      let groundedCount = 0;
      const kSpring = 165;
      const kDamper = 21.5;
      const maxComp = 21;

      for (const spec of wheelSpecs) {
        const wheel = spec.w;
        const attachX = this.x + spec.localX * cos - this.wheelMountY * sin;
        const attachY = this.y + spec.localX * sin + this.wheelMountY * cos;

        // World velocity of wheel attachment point
        const rx = attachX - this.x;
        const ry = attachY - this.y;
        const ptVx = this.vx - this.angularVel * ry;
        const ptVy = this.vy + this.angularVel * rx;

        // Wheel hub at full extension
        const extX = this.x + (spec.localX * cos - (this.wheelMountY + this.restSus) * sin);
        const extY = this.y + (spec.localX * sin + (this.wheelMountY + this.restSus) * cos);

        const groundY = this.level.getHeightAt(extX);
        const norm = this.level.getNormalAt(extX);
        const wheelBottom = extY + this.wheelRadius;
        const pen = wheelBottom - groundY;

        if (pen > 0) {
          groundedCount++;
          wheel.grounded = true;
          const prevComp = wheel.comp;
          const targetComp = Math.min(maxComp, pen);
          wheel.comp = targetComp;

          // Impact thud sound when compressing rapidly on landing
          if (prevComp === 0 && ptVy > 220) {
            events.push({ type: 'land', intensity: Math.min(1, ptVy / 520) });
          }

          // Anti-sink clamp if suspension bottoms out
          if (pen > maxComp) {
            this.y -= (pen - maxComp) * 0.65;
            if (this.vy > 0) this.vy *= 0.72;
          }

          const velAlongNorm = ptVx * norm.nx + ptVy * norm.ny;
          const springMag = Math.max(0, targetComp * kSpring - velAlongNorm * kDamper);

          const sfx = norm.nx * springMag;
          const sfy = norm.ny * springMag;
          fx += sfx;
          fy += sfy;
          torque += (rx * sfy - ry * sfx) * 0.00028;

          // Traction & Drive along terrain tangent
          const velAlongTan = ptVx * norm.tx + ptVy * norm.ty;
          let driveForce = 0;

          if (throttle) {
            const boostMult = this.boosting ? 1.48 : 1.0;
            const targetMax = this.maxSpeedPx * (this.boosting ? 1.24 : 1.0);
            if (velAlongTan < targetMax) {
              driveForce = 395 * boostMult;
            }
          } else if (reverse) {
            if (velAlongTan > 25) {
              // Strong braking when moving forward
              driveForce = -560;
            } else if (velAlongTan > -210) {
              driveForce = -280;
            }
          } else {
            // Natural rolling resistance
            driveForce = -velAlongTan * 0.6;
          }

          // Extra surge thrust along vehicle heading
          if (this.boosting) {
            fx += cos * 140;
            fy += sin * 140;
          }

          const dfx = norm.tx * driveForce;
          const dfy = norm.ty * driveForce;
          fx += dfx;
          fy += dfy;

          // Spin wheel visually
          wheel.angle += (velAlongTan * dt) / this.wheelRadius;
        } else {
          wheel.grounded = false;
          wheel.comp = Math.max(0, wheel.comp - 95 * dt);
          wheel.angle += (throttle ? 12 : reverse ? -8 : this.vx * 0.03) * dt;
        }
      }

      this.grounded = groundedCount > 0;

      // Pitch / Balance control (dedicated W/S or Up/Down, gentle wheel reaction mid-air)
      let pitchInput = 0;
      if (input.tiltUp) pitchInput -= 1;
      if (input.tiltDown) pitchInput += 1;
      if (!this.grounded && this.airTime > 0.25 && pitchInput === 0) {
        // Gentle wheel-spin air trim: throttle slightly lifts nose, brake slightly lowers nose
        if (input.right) pitchInput -= 0.25;
        if (input.left) pitchInput += 0.28;
      }

      const pitchAuthority = this.grounded ? 1.5 : 4.4;
      torque += pitchInput * pitchAuthority;

      // Subtle throttle squat when launching from standstill
      if (groundedCount > 0 && throttle) {
        torque -= 0.7;
      }

      // Natural chassis upright stabilization when grounded or on small hops
      if (groundedCount === 2) {
        const groundNorm = this.level.getNormalAt(this.x);
        const terrainAngle = Math.atan2(groundNorm.ty, groundNorm.tx);
        let diff = terrainAngle - this.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        torque += diff * 3.2;
      } else if (pitchInput === 0 && Math.abs(this.angle) < 1.1) {
        // Gentle self-leveling stability during brief crests
        torque += -this.angle * 1.8;
      }

      // Linear and angular integration with gentle aerodynamic drag
      this.vx += (fx - this.vx * 0.22) * dt;
      this.vy += (fy - this.vy * 0.08) * dt;
      this.angularVel += (torque - this.angularVel * (this.grounded ? 4.5 : 3.2)) * dt;

      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.angle += this.angularVel * dt;

      // Normalize angle [-PI, PI]
      while (this.angle > Math.PI) this.angle -= Math.PI * 2;
      while (this.angle < -Math.PI) this.angle += Math.PI * 2;

      // Keep behind start boundary
      if (this.x < -30) {
        this.x = -30;
        if (this.vx < 0) this.vx = 0;
      }

      // Check chassis roof / cabin collision against terrain
      const roofX = this.x + 26 * Math.sin(this.angle);
      const roofY = this.y - 26 * Math.cos(this.angle);
      const roofGroundY = this.level.getHeightAt(roofX);

      const isInverted = Math.abs(this.angle) > 1.95;
      if (roofY > roofGroundY - 4) {
        this.y -= (roofY - (roofGroundY - 4));
        if (this.vy > 0) this.vy *= -0.2;
        this.vx *= 0.85;
        if (isInverted) {
          this.upsideDownTimer += dt;
          if (this.invulnTimer <= 0) {
            this._damageHull(16, events, 'Chassis scraped!');
          }
        }
      } else if (isInverted && Math.abs(this.vx) < 35 && this.grounded) {
        this.upsideDownTimer += dt;
      } else if (!isInverted) {
        this.upsideDownTimer = Math.max(0, this.upsideDownTimer - dt * 2);
      }

      this._updateWheelTransforms();
    }

    _damageHull(amount, events, label) {
      if (this.invulnTimer > 0) return;
      this.hull = Math.max(0, this.hull - amount);
      this.invulnTimer = 0.95;
      events.push({ type: 'hit', x: this.x, y: this.y, amount, label });
    }

    _checkPickups(events) {
      for (const pk of this.level.pickups) {
        if (pk.collected) continue;
        const dx = this.x - pk.x;
        const dy = this.y - pk.y;
        if (dx * dx + dy * dy < 48 * 48) {
          pk.collected = true;
          this.pickupsCount++;
          if (pk.type === 'amber') {
            this.energy = Math.min(100, this.energy + this.level.amberRestore);
            this.amberCollected++;
            this.score += 150;
            events.push({
              type: 'pickup',
              kind: 'amber',
              x: pk.x,
              y: pk.y,
              text: `+${this.level.amberRestore}% AMBER`
            });
          } else {
            this.score += 120;
            events.push({
              type: 'pickup',
              kind: 'cog',
              x: pk.x,
              y: pk.y,
              text: '+120 COG'
            });
          }
        }
      }
    }

    _checkObstacles(elapsedSec, dt, events) {
      const carRadius = 38;
      for (const ob of this.level.obstacles) {
        if (ob.type === 'crate') {
          if (ob.broken) continue;
          const st = this.level.getObstacleState(ob, elapsedSec);
          const dx = this.x - st.x;
          const dy = this.y - st.y;
          if (dx * dx + dy * dy < (carRadius + st.radius) * (carRadius + st.radius)) {
            ob.broken = true;
            const impactSpeed = Math.hypot(this.vx, this.vy);
            this.vx *= 0.72;
            if (impactSpeed > 320) {
              this._damageHull(8, events, 'Crate impact');
            }
            events.push({ type: 'crate_break', x: st.x, y: st.y });
          }
        } else if (ob.type === 'pendulum') {
          const st = this.level.getObstacleState(ob, elapsedSec);
          const dx = this.x - st.bobX;
          const dy = this.y - st.bobY;
          const hitR = carRadius + st.radius - 6;
          if (dx * dx + dy * dy < hitR * hitR && this.invulnTimer <= 0) {
            this.vx = -Math.sign(this.vx || 1) * 160;
            this.vy = -170;
            this._damageHull(26, events, 'Pendulum strike!');
          }
        } else if (ob.type === 'piston') {
          const st = this.level.getObstacleState(ob, elapsedSec);
          const dx = Math.abs(this.x - st.x);
          const headTop = st.headBottomY - st.headHeight;
          const inX = dx < st.width * 0.5 + 30;
          const inY = this.y + 22 > headTop && this.y - 24 < st.headBottomY;
          if (inX && inY && this.invulnTimer <= 0) {
            this.vx *= -0.45;
            this.vy = -140;
            this._damageHull(30, events, 'Piston crusher!');
          }
        } else if (ob.type === 'roller') {
          const st = this.level.getObstacleState(ob, elapsedSec);
          const dx = this.x - st.x;
          const dy = this.y - st.y;
          const hitR = carRadius + st.radius - 6;
          if (dx * dx + dy * dy < hitR * hitR && this.invulnTimer <= 0) {
            this.vx = (dx >= 0 ? 1 : -1) * 190;
            this.vy = -180;
            this._damageHull(22, events, 'Cog collision!');
          }
        } else if (ob.type === 'geyser') {
          const st = this.level.getObstacleState(ob, elapsedSec);
          if (st.erupting) {
            const dx = Math.abs(this.x - st.x);
            if (dx < 34 && this.y > st.y - st.height && this.y < st.y + 20) {
              this.vy -= 1350 * dt;
              if (this.invulnTimer <= 0) {
                this._damageHull(18, events, 'Steam scald!');
              }
            }
          }
        }
      }
    }
  }

  AmberBellows.Vehicle = Vehicle;
})(window);
// End of thermal simulation and airflow calculations