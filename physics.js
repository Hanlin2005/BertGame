// Simple 2D Physics Engine for Angry Birds
class Vec2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(v) { return new Vec2(this.x + v.x, this.y + v.y); }
    sub(v) { return new Vec2(this.x - v.x, this.y - v.y); }
    scale(s) { return new Vec2(this.x * s, this.y * s); }
    dot(v) { return this.x * v.x + this.y * v.y; }
    length() { return Math.sqrt(this.x * this.x + this.y * this.y); }
    normalize() {
        const len = this.length();
        return len > 0 ? this.scale(1 / len) : new Vec2();
    }
    clone() { return new Vec2(this.x, this.y); }
}

class Body {
    constructor(x, y, width, height, options = {}) {
        this.pos = new Vec2(x, y);
        this.vel = new Vec2();
        this.acc = new Vec2();
        this.width = width;
        this.height = height;
        this.mass = options.mass || 1;
        this.restitution = options.restitution || 0.3;
        this.friction = options.friction || 0.4;
        this.isStatic = options.isStatic || false;
        this.isCircle = options.isCircle || false;
        this.radius = options.radius || 0;
        this.angle = 0;
        this.angularVel = 0;
        this.type = options.type || 'default';
        this.health = options.health || 100;
        this.maxHealth = options.health || 100;
        this.destroyed = false;
        this.color = options.color || '#8B4513';
        this.damping = 0.99;
    }

    applyForce(force) {
        if (this.isStatic) return;
        this.acc = this.acc.add(force.scale(1 / this.mass));
    }

    update(dt) {
        if (this.isStatic || this.destroyed) return;

        // Gravity
        this.acc = this.acc.add(new Vec2(0, 980));

        // Update velocity
        this.vel = this.vel.add(this.acc.scale(dt));
        this.vel = this.vel.scale(this.damping);

        // Update position
        this.pos = this.pos.add(this.vel.scale(dt));

        // Angular velocity
        this.angle += this.angularVel * dt;
        this.angularVel *= 0.98;

        // Reset acceleration
        this.acc = new Vec2();
    }

    getBounds() {
        return {
            left: this.pos.x - this.width / 2,
            right: this.pos.x + this.width / 2,
            top: this.pos.y - this.height / 2,
            bottom: this.pos.y + this.height / 2
        };
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.destroyed = true;
        }
    }
}

class PhysicsWorld {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.bodies = [];
        this.groundY = height - 60;
    }

    addBody(body) {
        this.bodies.push(body);
        return body;
    }

    removeBody(body) {
        const idx = this.bodies.indexOf(body);
        if (idx !== -1) this.bodies.splice(idx, 1);
    }

    update(dt) {
        const steps = 4;
        const stepDt = dt / steps;

        for (let s = 0; s < steps; s++) {
            for (const body of this.bodies) {
                body.update(stepDt);
            }
            this.resolveCollisions();
            this.resolveGroundCollisions();
        }

        // Remove destroyed bodies
        this.bodies = this.bodies.filter(b => !b.destroyed || b.type === 'bird');
    }

    resolveGroundCollisions() {
        for (const body of this.bodies) {
            if (body.isStatic || body.destroyed) continue;

            if (body.isCircle) {
                if (body.pos.y + body.radius > this.groundY) {
                    body.pos.y = this.groundY - body.radius;
                    body.vel.y *= -body.restitution;
                    body.vel.x *= (1 - body.friction);
                    if (Math.abs(body.vel.y) < 10) body.vel.y = 0;
                }
            } else {
                const bounds = body.getBounds();
                if (bounds.bottom > this.groundY) {
                    body.pos.y = this.groundY - body.height / 2;
                    body.vel.y *= -body.restitution;
                    body.vel.x *= (1 - body.friction);
                    if (Math.abs(body.vel.y) < 10) body.vel.y = 0;
                }
            }

            // Side walls
            if (body.pos.x < body.width / 2) {
                body.pos.x = body.width / 2;
                body.vel.x *= -body.restitution;
            }
            if (body.pos.x > this.width - body.width / 2) {
                body.pos.x = this.width - body.width / 2;
                body.vel.x *= -body.restitution;
            }
        }
    }

    resolveCollisions() {
        for (let i = 0; i < this.bodies.length; i++) {
            for (let j = i + 1; j < this.bodies.length; j++) {
                const a = this.bodies[i];
                const b = this.bodies[j];

                if (a.destroyed || b.destroyed) continue;
                if (a.isStatic && b.isStatic) continue;

                if (a.isCircle && b.isCircle) {
                    this.resolveCircleCircle(a, b);
                } else if (a.isCircle && !b.isCircle) {
                    this.resolveCircleRect(a, b);
                } else if (!a.isCircle && b.isCircle) {
                    this.resolveCircleRect(b, a);
                } else {
                    this.resolveRectRect(a, b);
                }
            }
        }
    }

    resolveCircleCircle(a, b) {
        const diff = b.pos.sub(a.pos);
        const dist = diff.length();
        const minDist = a.radius + b.radius;

        if (dist < minDist && dist > 0) {
            const normal = diff.normalize();
            const overlap = minDist - dist;

            // Separate
            if (!a.isStatic && !b.isStatic) {
                a.pos = a.pos.sub(normal.scale(overlap / 2));
                b.pos = b.pos.add(normal.scale(overlap / 2));
            } else if (a.isStatic) {
                b.pos = b.pos.add(normal.scale(overlap));
            } else {
                a.pos = a.pos.sub(normal.scale(overlap));
            }

            // Impulse
            const relVel = b.vel.sub(a.vel);
            const velAlongNormal = relVel.dot(normal);
            if (velAlongNormal > 0) return;

            const e = Math.min(a.restitution, b.restitution);
            let impulse = -(1 + e) * velAlongNormal;
            impulse /= (a.isStatic ? 0 : 1 / a.mass) + (b.isStatic ? 0 : 1 / b.mass);

            const impulseVec = normal.scale(impulse);
            if (!a.isStatic) a.vel = a.vel.sub(impulseVec.scale(1 / a.mass));
            if (!b.isStatic) b.vel = b.vel.add(impulseVec.scale(1 / b.mass));

            // Damage
            const impactSpeed = Math.abs(velAlongNormal);
            if (impactSpeed > 100) {
                const damage = impactSpeed * 0.3;
                a.takeDamage(damage);
                b.takeDamage(damage);
            }
        }
    }

    resolveCircleRect(circle, rect) {
        const bounds = rect.getBounds();
        const closestX = Math.max(bounds.left, Math.min(circle.pos.x, bounds.right));
        const closestY = Math.max(bounds.top, Math.min(circle.pos.y, bounds.bottom));

        const diff = new Vec2(circle.pos.x - closestX, circle.pos.y - closestY);
        const dist = diff.length();

        if (dist < circle.radius && dist > 0) {
            const normal = diff.normalize();
            const overlap = circle.radius - dist;

            if (!circle.isStatic && !rect.isStatic) {
                circle.pos = circle.pos.add(normal.scale(overlap / 2));
                rect.pos = rect.pos.sub(normal.scale(overlap / 2));
            } else if (circle.isStatic) {
                rect.pos = rect.pos.sub(normal.scale(overlap));
            } else {
                circle.pos = circle.pos.add(normal.scale(overlap));
            }

            const relVel = circle.vel.sub(rect.vel);
            const velAlongNormal = relVel.dot(normal);
            if (velAlongNormal > 0) return;

            const e = Math.min(circle.restitution, rect.restitution);
            let impulse = -(1 + e) * velAlongNormal;
            impulse /= (circle.isStatic ? 0 : 1 / circle.mass) + (rect.isStatic ? 0 : 1 / rect.mass);

            const impulseVec = normal.scale(impulse);
            if (!circle.isStatic) circle.vel = circle.vel.add(impulseVec.scale(1 / circle.mass));
            if (!rect.isStatic) rect.vel = rect.vel.sub(impulseVec.scale(1 / rect.mass));

            // Damage and angular velocity
            const impactSpeed = Math.abs(velAlongNormal);
            if (impactSpeed > 80) {
                const damage = impactSpeed * 0.4;
                circle.takeDamage(damage);
                rect.takeDamage(damage);
                rect.angularVel += (Math.random() - 0.5) * impactSpeed * 0.01;
            }
        }
    }

    resolveRectRect(a, b) {
        const aBounds = a.getBounds();
        const bBounds = b.getBounds();

        const overlapX = Math.min(aBounds.right - bBounds.left, bBounds.right - aBounds.left);
        const overlapY = Math.min(aBounds.bottom - bBounds.top, bBounds.bottom - aBounds.top);

        if (overlapX > 0 && overlapY > 0) {
            let normal;
            let overlap;

            if (overlapX < overlapY) {
                overlap = overlapX;
                normal = new Vec2(a.pos.x < b.pos.x ? -1 : 1, 0);
            } else {
                overlap = overlapY;
                normal = new Vec2(0, a.pos.y < b.pos.y ? -1 : 1);
            }

            if (!a.isStatic && !b.isStatic) {
                a.pos = a.pos.add(normal.scale(overlap / 2));
                b.pos = b.pos.sub(normal.scale(overlap / 2));
            } else if (a.isStatic) {
                b.pos = b.pos.sub(normal.scale(overlap));
            } else {
                a.pos = a.pos.add(normal.scale(overlap));
            }

            const relVel = a.vel.sub(b.vel);
            const velAlongNormal = relVel.dot(normal);
            if (velAlongNormal < 0) return;

            const e = Math.min(a.restitution, b.restitution);
            let impulse = -(1 + e) * velAlongNormal;
            impulse /= (a.isStatic ? 0 : 1 / a.mass) + (b.isStatic ? 0 : 1 / b.mass);

            const impulseVec = normal.scale(impulse);
            if (!a.isStatic) a.vel = a.vel.add(impulseVec.scale(1 / a.mass));
            if (!b.isStatic) b.vel = b.vel.sub(impulseVec.scale(1 / b.mass));

            const impactSpeed = Math.abs(velAlongNormal);
            if (impactSpeed > 60) {
                const damage = impactSpeed * 0.3;
                a.takeDamage(damage);
                b.takeDamage(damage);
            }
        }
    }
}
