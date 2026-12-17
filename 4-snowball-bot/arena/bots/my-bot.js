// Snowball Arena - Switchback
// Roles follow Permafrost's attention. The decoy holds open ground while
// the two free attackers close from different angles on a single opponent.
// Distances are in pixels. The reload estimate and dodge paths use 30 Hz ticks.
(() => {
  'use strict';
  const {sqrt, abs, cos, sin, atan2, PI} = Math;
  const min = (x, y) => x < y ? x : y;
  const max = (x, y) => x > y ? x : y;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const len = (x, y) => sqrt(x*x + y*y);
  const dist = (a, b) => len(a.x - b.x, a.y - b.y);
  const dirs = [[0, 0]];
  for (let i = 0; i < 48; ++i) dirs.push([cos(i*PI/24), sin(i*PI/24)]);

  // First intersection with a padded box, as a fraction of the segment.
  function entry(a, b, w, r) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const x0 = w.x - r - a.x, x1 = x0 + w.w + 2*r;
    const y0 = w.y - r - a.y, y1 = y0 + w.h + 2*r;
    let lo = 0, hi = 1;
    if (dx > 0) { lo = max(lo, x0/dx); hi = min(hi, x1/dx); }
    else if (dx < 0) { lo = max(lo, x1/dx); hi = min(hi, x0/dx); }
    else if (x0 > 0 || x1 < 0) return 2;
    if (dy > 0) { lo = max(lo, y0/dy); hi = min(hi, y1/dy); }
    else if (dy < 0) { lo = max(lo, y1/dy); hi = min(hi, y0/dy); }
    else if (y0 > 0 || y1 < 0) return 2;
    return lo <= hi ? lo : 2;
  }
  function clear(a, b, walls, r) {
    for (const w of walls) if (entry(a, b, w, r) <= 1) return false;
    return true;
  }

  function waypoint(u, g, walls) {
    let hit, t = 1;
    for (const w of walls) {
      const k = entry(u, g, w, 17);
      if (k < t) { hit = w; t = k; }
    }
    if (!hit) return g;
    let best = 1e6, next = g;
    for (let x of [hit.x - 23, hit.x + hit.w + 23]) {
      for (let y of [hit.y - 23, hit.y + hit.h + 23]) {
        const p = {x, y};
        if (dist(u, p) < 6) continue;
        const cost = dist(u, p) + dist(p, g) + (entry(u, p, hit, 15) <= 1 ? 200 : 0)
          + (entry(p, g, hit, 15) <= 1 ? 32 : 0);
        if (cost < best) { best = cost; next = p; }
      }
    }
    return next;
  }

  // Keep a running estimate of the opponent's focus and volley clock.
  function scout(s, m, us, them) {
    const c = {x: 0, y: 0};
    for (const e of them) { c.x += e.x / them.length; c.y += e.y / them.length; }
    // Reconstruct Permafrost's target ranking from visible units and walls.
    let bait, high = -1e6;
    for (const u of us) {
      let score = -300*u.hp - 0.55*dist(u, c) + (u.id === m.bait ? 120 : 0) + (u.big ? 25 : 0);
      for (const e of them) {
        if (dist(u, e) <= 638 && clear(u, e, s.walls, e.big ? 12 : 6)) score += 340;
      }
      if (score > high) { bait = u; high = score; }
    }
    m.bait = bait.id;
    // A fresh enemy ball reveals the start of their synchronized reload.
    // The first tick of its 36-tick cooldown has already elapsed.
    if (!m.balls) { m.balls = []; m.reload = 0; }
    m.reload = max(0, m.reload-1);
    for (const b of s.balls) {
      const old = m.balls.find(o => o.vx === b.vx && o.vy === b.vy && dist(o,b) < 16);
      if (!old && !b.mine) m.reload = 35;
      b.age = old ? old.age+1 : 1;
    }
    m.balls = s.balls;
    for (const e of them) {
      const p = m.prev && m.prev[e.id];
      e.vx = p ? (e.x-p.x)*30 : 0;
      e.vy = p ? (e.y-p.y)*30 : 0;
    }
    m.prev = s.enemies;
    return bait;
  }

  // Weight the two shortest approaches most. Finish a wounded target
  // unless a wall or a long chase makes someone else much easier to reach.
  function focus(s, m, us, them) {
    let best = 1e6, chosen;
    for (const e of them) {
      let cost = e.hp*43 - (e.id === m.target ? 75 : 0) - (e.big ? 36 : 0);
      const ds = us.map(u => dist(u, e) + (clear(u, e, s.walls, 8) ? 0 : 72));
      ds.sort((a,b) => a-b);
      cost += (ds[0] + (ds[1] || ds[0]))*0.4 + ds[ds.length-1]*0.2;
      if (cost < best) { best = cost; chosen = e; }
    }
    m.target = chosen.id;
    return chosen;
  }

  // They have already committed to their next step when we throw.
  // After that, sample 24 full-speed escape headings and standing still.
  const escapes = dirs.filter((_,i) => i === 0 || i%2 === 1);
  function options(s, us, target, lane) {
    const {u,d,dx,dy} = lane;
    const speed = u.big ? 340 : 420, r = u.big ? 30 : 24;
    const tx = target.x+target.vx/30, ty = target.y+target.vy/30;
    const list = [];
    for (let k = -4; k <= 4; ++k) {
      if (d < 91 && k !== 0) continue;
      const aim = {x:tx - dy*k*8, y:ty + dx*k*8};
      const l = dist(aim, u), nx = (aim.x-u.x)/l, ny = (aim.y-u.y)/l;
      if (!clear(u, aim, s.walls, r-18)) continue;
      if (us.some(a => {
        const x = a.x-u.x, y = a.y-u.y, t = x*nx+y*ny;
        return a !== u && t > 0 && t < d && abs(x*ny-y*nx) < r+3+t*0.08;
      })) continue;
      const rx = tx-u.x - nx*(22+speed/30), ry = ty-u.y - ny*(22+speed/30);
      const hits = [];
      for (const [ex,ey] of escapes) {
        const vx = speed*nx-110*ex, vy = speed*ny-110*ey;
        const t = max(0,(rx*vx+ry*vy)/(vx*vx+vy*vy));
        const miss = len(rx-t*vx,ry-t*vy);
        // Convert the projected spread (+/-4 degrees) into hit probability.
        const error = 2+0.07*(22+speed*(t+1/30));
        hits.push(clamp(0.5+0.5*(r-miss)/error,0,1)*(u.big ? 2 : 1));
      }
      list.push({aim:[aim.x,aim.y],hits});
    }
    return list;
  }

  // Choose the volley as a whole. A gap in one lane is fine as long
  // as another snowball catches the opponent trying to use it.
  function crossfire(s, us, target, lanes, cmd) {
    const choices = lanes.map(l => options(s, us, target, l));
    const skip = {hits: escapes.map(() => 0)};
    for (let i=0; i<3; i++) if (!choices[i] || !choices[i].length) choices[i]=[skip];
    let high = -1;
    for (const a of choices[0]) for (const b of choices[1]) for (const c of choices[2]) {
      let floor = 6, total = 0;
      for (let j=0; j<escapes.length; ++j) {
        const damage = a.hits[j]+b.hits[j]+c.hits[j];
        floor = min(floor,damage);
        total += damage - 2*max(0,1-damage);
      }
      const score = 2*floor + total/escapes.length;
      if (score > high) {
        high = score;
        const shots = [a,b,c];
        for (let i=0; i<lanes.length; ++i) if (shots[i].aim) cmd[lanes[i].u.id].throw = shots[i].aim;
      }
    }
  }

  function attack(s, us, target, cmd) {
    const lanes = [];
    for (const u of us) {
      if (u.reload > 0) continue;
      const d = dist(u, target), radius = u.big ? 12 : 6;
      if (d > 211 || !clear(u, target, s.walls, radius)) continue;
      const dx = (target.x-u.x)/d, dy = (target.y-u.y)/d;
      if (us.some(a => {
        const x = a.x-u.x, y = a.y-u.y, t = x*dx+y*dy;
        return t > 0 && t < d && abs(x*dy-y*dx) < 23+radius;
      })) continue;
      lanes.push({u, d, dx, dy});
    }
    lanes.sort((a,b) => a.d-b.d);
    if (!lanes.length) return;
    // More lanes can cut off a wider dodge. Hold lone shots for close range.
    const closest = lanes[0];
    if (closest.d > 174) return;
    if (lanes.length === 2 && (closest.d > 151 || lanes[1].d > 181)) lanes.pop();
    if (lanes.length === 1 && closest.d > (closest.u.big ? 115 : 110)) return;
    crossfire(s, us, target, lanes, cmd);
  }

  // Sample each incoming flight at the same two substeps as the arena.
  function threats(s, u) {
    const threats = [];
    for (const b of s.balls) {
      const dx = b.vx/60, dy = b.vy/60, step = b.big ? 340/60 : 7;
      const r = b.big ? 12 : 6;
      const rx = u.x-b.x, ry = u.y-b.y;
      if (rx*dx+ry*dy < 0 || abs(rx*dy-ry*dx) > 115*step) continue;
      const seq = [];
      for (let i = 1; i <= 42; ++i) {
        const x = b.x+dx*i, y = b.y+dy*i, f = (i+1)>>1;
        const d = len(u.x-x,u.y-y);
        if (d < 42 + f*110/30) seq.push({x,y,f});
        if ((2*b.age+i)*step > 650 || s.walls.some(w => {
          const cx = x-clamp(x,w.x,w.x+w.w), cy = y-clamp(y,w.y,w.y+w.h);
          return cx*cx+cy*cy < r*r;
        })) break;
      }
      if (seq.length) threats.push({seq, r: r+18, dmg: b.big ? 2 : 1});
    }
    return threats;
  }

  // Project sliding along walls. A dodge that would require running
  // through the end of a wall is especially dangerous near a corner.
  function slide(u, vx, vy, walls, pathX, pathY, horizon) {
    let x = u.x, y = u.y;
    for (let f=1; f<=horizon; ++f) {
      x += vx; y += vy;
      for (const w of walls) {
        const dx = x-clamp(x,w.x,w.x+w.w), dy = y-clamp(y,w.y,w.y+w.h);
        const d2 = dx*dx+dy*dy;
        if (d2 < 324 && d2 > 0) {
          const k = 18/sqrt(d2)-1;
          x += dx*k; y += dy*k;
        }
      }
      pathX[f] = x = clamp(x,18,1182);
      pathY[f] = y = clamp(y,18,682);
    }
  }

  function steer(s, m, u, us, them, bait, goal) {
    const g = waypoint(u, goal, s.walls), danger = threats(s, u);
    const near = s.walls.filter(w => u.x >= w.x-100 && u.x <= w.x+w.w+100 &&
      u.y >= w.y-100 && u.y <= w.y+w.h+100);
    const zone = min(540, max(0,(s.t+0.75-25)*21.6));
    // Move in during their reload. A lone survivor has to do both jobs.
    let buffer = 48;
    if (us.length === 1) buffer = u.reload > 0.4 ? 154 : 67;
    else if (u === bait) buffer = clamp(188-1.2*m.reload, 135, 188);
    const ahead = clamp(dist(u,g)*30/110, 2, 13);
    const juke = u === bait && m.reload < 10;
    const last = m.moves && m.moves[u.id];
    const pathX = [], pathY = [];
    let horizon = 0;
    for (const b of danger) horizon = max(horizon,b.seq[b.seq.length-1].f);
    const canReachWall = near.some(w => {
      const dx = u.x-clamp(u.x,w.x,w.x+w.w), dy = u.y-clamp(u.y,w.y,w.y+w.h);
      return len(dx,dy) < 19+horizon*110/30;
    });
    const watch = u !== bait && m.reload < 16;
    const fireLines = [];
    if (watch) for (const e of them) {
      const d = dist(e,bait);
      if (dist(e,u) < 220 && d < 638 && clear(e,bait,s.walls,6))
        fireLines.push({e,d,dx:(bait.x-e.x)/d,dy:(bait.y-e.y)/d});
    }
    let best = 1e9, move;
    for (const dir of dirs) {
      const vx = dir[0]*110/30, vy = dir[1]*110/30;
      let x = clamp(u.x+vx*ahead,18,1182), y = clamp(u.y+vy*ahead,18,682);
      let cost = 0;
      for (const w of near) {
        const dx = x-clamp(x,w.x,w.x+w.w), dy = y-clamp(y,w.y,w.y+w.h);
        const d = len(dx,dy);
        if (d < 18) {
          if (d > 0) { x += dx*(18/d-1); y += dy*(18/d-1); }
          cost += 18-d;
        }
        if (juke) cost += 0.8*max(0,60-d);
      }
      cost += len(x-g.x,y-g.y);
      if (juke && last) cost -= 14*(dir[0]*last[0]+dir[1]*last[1]);
      for (const a of us) {
        if (a === u) continue;
        const d = len(x-a.x,y-a.y);
        cost += 1.25*max(0,58-d);
      }
      for (const e of them) {
        const d = len(x-e.x,y-e.y);
        cost += 1.75*max(0,buffer-d);
        // Losing sight of the decoy invites them to turn on a close attacker.
        if (u === bait && d < 350 && !clear({x,y},e,s.walls,11)) cost += 70;
      }
      // The other two need space to throw without running into the
      // enemy's volley on its way out to the decoy.
      for (const line of fireLines) {
        const rx = x-line.e.x, ry = y-line.e.y;
        const along = rx*line.dx+ry*line.dy;
        if (along > 0 && along < line.d && along < 160) {
          const side = abs(rx*line.dy-ry*line.dx);
          cost += max(0,33+along*0.21-side)*1.85*(1-m.reload/16);
        }
      }
      cost += max(0,zone+8-min(x,1200-x))*4 + max(0,48-min(y,700-y))*1.4;
      if (canReachWall && horizon) slide(u,vx,vy,near,pathX,pathY,horizon);
      for (const b of danger) {
        let d2 = 1e6;
        for (const p of b.seq) {
          const dx = (canReachWall ? pathX[p.f] : clamp(u.x+vx*p.f,18,1182))-p.x;
          const dy = (canReachWall ? pathY[p.f] : clamp(u.y+vy*p.f,18,682))-p.y;
          d2 = min(d2, dx*dx+dy*dy);
        }
        const gap = sqrt(d2)-b.r;
        if (gap < 0) cost += (20000 - gap*80)*b.dmg;
        cost += 3*max(0,7-gap)**2*b.dmg;
      }
      if (cost < best) { best = cost; move = dir; }
    }
    return move;
  }

  function think(s, m) {
    const us = s.me.filter(a => a.alive), them = s.enemies.filter(a => a.alive);
    const cmd = s.me.map(() => ({}));
    if (!us.length || !them.length) return cmd;
    const bait = scout(s, m, us, them);
    const target = focus(s, m, us, them);
    attack(s, us, target, cmd);
    // Assign slots in the order we already occupy around the target.
    let dx = 0, dy = 0;
    for (const a of us) { dx += a.x-target.x; dy += a.y-target.y; }
    const angle = atan2(dy,dx);
    const cross = u => dx*(u.y-target.y)-dy*(u.x-target.x);
    us.sort((a,b) => cross(a)-cross(b));
    for (let i = 0; i < us.length; ++i) {
      const u = us[i];
      const a = angle + (i-(us.length-1)/2)*0.64;
      const reach = u === bait && us.length > 1 ? clamp(193-1.2*m.reload, 140, 193) : 71;
      let goal = {x: target.x + target.vx*0.18 + reach*cos(a), y: target.y + target.vy*0.18 + reach*sin(a)};
      // If the flanking spot is inside the wall, route to the enemy instead.
      if (u !== bait && !clear(goal,goal,s.walls,19)) goal = target;
      cmd[u.id].move = steer(s, m, u, us, them, bait, goal);
    }
    m.moves = cmd.map(c => c.move);
    return cmd;
  }
  registerBot({
    name: 'Switchback',
    plan: 'One draws the volley. Two rush in and cover both dodges.',
    think
  });
})();
