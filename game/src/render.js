// render.js — all drawing for Gobble & Run. The whole game is canvas art
// painted in code: autumn sky, parallax farm backdrops that change with the
// stage, a feather-fanned turkey, Farmer Bramble with his catching net, the
// hazards (oven, carving knife, hay bale, fence), corn, the HUD, and the
// title / caught / escaped screens.

import {
  FARMER_MAX_GAP,
  GOAL_METRES,
  GROUND_Y,
  TURKEY_X,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  stageAt,
} from './config.js';
import { OBSTACLES, finalScore } from './world.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stage, scroll) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  // Sun, low and golden.
  ctx.fillStyle = 'rgba(255, 244, 190, 0.9)';
  ctx.beginPath();
  ctx.arc(1090, 118, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 190, 0.35)';
  ctx.beginPath();
  ctx.arc(1090, 118, 84, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 360 + 140 - scroll * 0.12) % (VIEW_WIDTH + 260)) - 130;
    const cy = 66 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 42, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far hill band.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    ctx.lineTo(x, GROUND_Y - 120 - Math.sin((x + scroll * 0.25) * 0.006) * 34);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, x, baseY, scale, colour) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = colour;
  ctx.fillRect(-70, -120, 140, 120);
  ctx.beginPath();
  ctx.moveTo(-84, -120);
  ctx.lineTo(0, -178);
  ctx.lineTo(84, -120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e8c9';
  ctx.fillRect(-22, -84, 44, 84);
  ctx.strokeStyle = 'rgba(60, 30, 10, 0.6)';
  ctx.lineWidth = 4;
  ctx.strokeRect(-22, -84, 44, 84);
  ctx.beginPath();
  ctx.moveTo(-22, -84);
  ctx.lineTo(22, 0);
  ctx.moveTo(22, -84);
  ctx.lineTo(-22, 0);
  ctx.stroke();
  ctx.restore();
}

function drawTree(ctx, x, baseY, scale, leaf) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6e4423';
  ctx.fillRect(-8, -90, 16, 90);
  ctx.fillStyle = leaf;
  for (const [dx, dy, r] of [[-30, -110, 34], [26, -122, 40], [0, -152, 36]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBackdrop(ctx, state, stage, scroll) {
  if (stage.id === 'kitchen') {
    // The farmhouse kitchen looms: wall, window, hanging pans, a door.
    ctx.fillStyle = 'rgba(122, 52, 30, 0.55)';
    ctx.fillRect(0, 210, VIEW_WIDTH, GROUND_Y - 210);
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(120, 250, 190, 150);
    ctx.strokeStyle = '#5a2d16';
    ctx.lineWidth = 8;
    ctx.strokeRect(120, 250, 190, 150);
    ctx.beginPath();
    ctx.moveTo(215, 250);
    ctx.lineTo(215, 400);
    ctx.moveTo(120, 325);
    ctx.lineTo(310, 325);
    ctx.stroke();
    ctx.fillStyle = '#3c3c44';
    for (let i = 0; i < 3; i += 1) {
      const px = 560 + i * 210 - (scroll * 0.4) % 210;
      ctx.beginPath();
      ctx.arc(px, 300, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(px - 4, 232, 8, 36);
    }
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(1020, 240, 130, 356);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(1062, 430, 9, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage.id === 'forest') {
    for (let i = 0; i < 6; i += 1) {
      const tx = ((i * 250 + 60 - scroll * 0.45) % (VIEW_WIDTH + 200)) - 100;
      drawTree(ctx, tx, GROUND_Y - 40, 1.25, i % 2 ? '#5d7a35' : '#7d9b4a');
    }
    // The freedom gate: two posts and a carved sign ahead.
    const gateX = VIEW_WIDTH - Math.max(0, (1000 - state.metres)) * 2.2;
    if (gateX > -200 && gateX < VIEW_WIDTH + 200) {
      ctx.fillStyle = '#5a3a1c';
      ctx.fillRect(gateX, GROUND_Y - 300, 18, 300);
      ctx.fillRect(gateX + 210, GROUND_Y - 300, 18, 300);
      ctx.fillRect(gateX - 14, GROUND_Y - 318, 256, 34);
      ctx.fillStyle = '#f7e8c9';
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('FREEDOM FOREST', gateX + 114, GROUND_Y - 294);
    }
    return;
  }
  // Farmyard and barnyard: barns, silo, trees, fence line.
  drawBarn(ctx, 240 - (scroll * 0.3) % 1600, GROUND_Y - 60, 1.1, '#a63d22');
  drawBarn(ctx, 1050 - (scroll * 0.3) % 1600, GROUND_Y - 46, 0.8, '#8c3b1d');
  ctx.fillStyle = '#c9c2b4';
  const siloX = 700 - (scroll * 0.3) % 1600;
  ctx.fillRect(siloX, GROUND_Y - 330, 74, 270);
  ctx.beginPath();
  ctx.arc(siloX + 37, GROUND_Y - 330, 37, Math.PI, 0);
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    const tx = ((i * 300 + 420 - scroll * 0.5) % (VIEW_WIDTH + 200)) - 100;
    drawTree(ctx, tx, GROUND_Y - 30, 0.95, i % 2 ? '#c96a2e' : '#d98a36');
  }
}

function drawGround(ctx, stage, scroll) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.dirt;
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 97 - scroll) % (VIEW_WIDTH + 60)) - 30;
    ctx.fillRect(x, GROUND_Y + 26 + (i % 4) * 22, 42, 7);
  }
  ctx.fillStyle = 'rgba(255, 230, 170, 0.5)';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 5);
}

function drawCorn(ctx, corn, time) {
  const bobY = Math.sin(time * 3 + corn.bob) * 4;
  ctx.save();
  ctx.translate(corn.x, corn.y + bobY);
  ctx.rotate(0.5);
  ctx.fillStyle = '#ffd23e';
  roundedRect(ctx, -9, -17, 18, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#d9a41c';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-9, i * 9);
    ctx.lineTo(9, i * 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#7d9b4a';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(12, -28);
  ctx.lineTo(4, -12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOven(ctx, ob) {
  const spec = OBSTACLES.oven;
  const y = GROUND_Y - spec.h;
  ctx.save();
  ctx.translate(ob.x, y);
  ctx.fillStyle = '#3c3c44';
  roundedRect(ctx, 0, 0, spec.w, spec.h, 8);
  ctx.fill();
  ctx.fillStyle = '#23232a';
  roundedRect(ctx, 12, 30, spec.w - 24, 56, 6);
  ctx.fill();
  // The oven's hungry orange glow.
  const flicker = 0.75 + Math.sin(ob.wobble * 4) * 0.2;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 30, 0.95)`;
  roundedRect(ctx, 18, 40, spec.w - 36, 36, 4);
  ctx.fill();
  ctx.fillStyle = '#c9c2b4';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(16 + i * 20, 15, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8e3d8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROAST-O-MATIC', spec.w / 2, spec.h - 6);
  ctx.restore();
}

function drawKnife(ctx, ob, time) {
  const spec = OBSTACLES.knife;
  const y = GROUND_Y - 118 + Math.sin(ob.wobble) * 6;
  ctx.save();
  ctx.translate(ob.x + spec.w / 2, y + spec.h / 2);
  ctx.rotate(Math.sin(time * 9 + ob.wobble) * 0.14);
  // Blade.
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-52, -6);
  ctx.lineTo(22, -13);
  ctx.quadraticCurveTo(48, -8, 52, 4);
  ctx.lineTo(20, 10);
  ctx.lineTo(-52, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa7b4';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#6e4423';
  roundedRect(ctx, -78, -7, 28, 14, 6);
  ctx.fill();
  ctx.restore();
  // Motion streaks so the knife reads as thrown, not floating.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(ob.x + spec.w + 8, y + 6 + i * 9);
    ctx.lineTo(ob.x + spec.w + 34, y + 6 + i * 9);
    ctx.stroke();
  }
}

function drawBale(ctx, ob) {
  const spec = OBSTACLES.bale;
  const y = GROUND_Y - spec.h;
  ctx.save();
  ctx.translate(ob.x, y);
  ctx.fillStyle = '#e3b93e';
  roundedRect(ctx, 0, 0, spec.w, spec.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c1932a';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo((spec.w / 4) * i, 4);
    ctx.lineTo((spec.w / 4) * i, spec.h - 4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(160, 120, 30, 0.7)';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(8 + i * 15, 12 + (i % 2) * 22);
    ctx.lineTo(16 + i * 15, 18 + (i % 2) * 22);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFence(ctx, ob) {
  const spec = OBSTACLES.fence;
  const y = GROUND_Y - spec.h;
  ctx.save();
  ctx.translate(ob.x, y);
  ctx.fillStyle = '#8a5a30';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(6 + i * 46, 0, 12, spec.h);
  ctx.fillStyle = '#a06a38';
  ctx.fillRect(0, 16, spec.w, 12);
  ctx.fillRect(0, 44, spec.w, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(0, spec.h - 6, spec.w, 6);
  ctx.restore();
}

function drawObstacle(ctx, ob, time) {
  if (ob.kind === 'oven') drawOven(ctx, ob);
  else if (ob.kind === 'knife') drawKnife(ctx, ob, time);
  else if (ob.kind === 'bale') drawBale(ctx, ob);
  else drawFence(ctx, ob);
}

export function drawTurkey(ctx, state, x, feetY, scale, opts = {}) {
  const t = state.turkey;
  const ducking = opts.ducking ?? (t.ducking && t.grounded);
  const blink = t.stumble > 0 && Math.floor(state.time * 14) % 2 === 0;
  if (blink && !opts.still) return;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale * (ducking ? 0.68 : 1));
  if (opts.tilt) ctx.rotate(opts.tilt);
  const legSwing = opts.still ? 0 : Math.sin(t.runPhase * 6) * 12;
  // Legs.
  ctx.strokeStyle = '#e08a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(14, -26);
  ctx.lineTo(14 - legSwing, 0);
  ctx.stroke();
  // Tail fan.
  const fan = ['#8c4a22', '#a35a28', '#c96a2e', '#a35a28', '#8c4a22'];
  fan.forEach((colour, i) => {
    ctx.save();
    ctx.translate(-34, -52);
    ctx.rotate(-0.7 + i * 0.32);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(-16, 0, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // Body.
  ctx.fillStyle = '#7a4322';
  ctx.beginPath();
  ctx.ellipse(0, -48, 44, 30, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96602f';
  ctx.beginPath();
  ctx.ellipse(4, -54, 32, 21, -0.12, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping while airborne.
  const wingLift = t.grounded ? 0 : Math.sin(state.time * 26) * 0.5 - 0.3;
  ctx.save();
  ctx.translate(2, -52);
  ctx.rotate(wingLift);
  ctx.fillStyle = '#5f3319';
  ctx.beginPath();
  ctx.ellipse(-4, 4, 22, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head.
  ctx.strokeStyle = '#7a4322';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(30, -62);
  ctx.quadraticCurveTo(44, -78, 46, -88);
  ctx.stroke();
  ctx.fillStyle = '#8a4f27';
  ctx.beginPath();
  ctx.arc(48, -92, 14, 0, Math.PI * 2);
  ctx.fill();
  // Wattle and snood.
  ctx.fillStyle = '#c93a2e';
  ctx.beginPath();
  ctx.ellipse(52, -80, 5, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(56, -96, 4, 8, 0.7, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath();
  ctx.moveTo(58, -96);
  ctx.lineTo(76, -90);
  ctx.lineTo(58, -86);
  ctx.closePath();
  ctx.fill();
  // Eye, wide with purpose.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(50, -95, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(52, -95, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, state) {
  const gap = state.farmerGap;
  const x = TURKEY_X - 118 - gap * 1.55;
  const bob = Math.sin(state.time * 11) * 4;
  ctx.save();
  ctx.translate(x, GROUND_Y + bob * 0.3);
  const legSwing = Math.sin(state.time * 11) * 14;
  // Legs in boots.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(12, -52);
  ctx.lineTo(12 - legSwing, 0);
  ctx.stroke();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(-20 + legSwing, -6, 20, 7);
  ctx.fillRect(2 - legSwing, -6, 20, 7);
  // Overalls and shirt.
  ctx.fillStyle = '#3f5d8a';
  roundedRect(ctx, -26, -118, 54, 70, 8);
  ctx.fill();
  ctx.fillStyle = '#c93a2e';
  roundedRect(ctx, -32, -122, 66, 26, 8);
  ctx.fill();
  // Arm reaching with the catching net.
  ctx.strokeStyle = '#e8b08a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(24, -108);
  ctx.lineTo(58, -88 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(58, -88 + bob);
  ctx.lineTo(92, -76 + bob);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,240,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(104, -72 + bob, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(86, -86 + bob);
  ctx.lineTo(122, -58 + bob);
  ctx.moveTo(86, -58 + bob);
  ctx.lineTo(122, -86 + bob);
  ctx.stroke();
  // Head, moustache, hat.
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath();
  ctx.arc(2, -136, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e3d8';
  roundedRect(ctx, -12, -128, 28, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#e3b93e';
  ctx.fillRect(-24, -152, 52, 8);
  roundedRect(ctx, -15, -172, 34, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-3, -138, 2.4, 0, Math.PI * 2);
  ctx.arc(9, -138, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (gap < 34) {
    ctx.fillStyle = '#c93a2e';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + 4, GROUND_Y - 196 + bob);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(42, 26, 18, 0.72)';
  roundedRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 232, 201, 0.5)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x, y, w, h, 12);
  ctx.stroke();
}

function drawHud(ctx, state) {
  const stage = stageAt(state.metres);
  panel(ctx, 18, 16, 300, 96);
  ctx.fillStyle = '#f7e8c9';
  ctx.textAlign = 'left';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(`Score ${finalScore(state)}`, 36, 56);
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Corn × ${state.cornEaten}   Near misses × ${state.nearMisses}`, 36, 88);

  panel(ctx, 478, 16, 324, 96);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, 640, 50);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f7e8c9';
  ctx.fillText(`${Math.min(1000, Math.floor(state.metres))} m of ${GOAL_METRES} m`, 640, 80);
  // Progress to the forest gate.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundedRect(ctx, 500, 90, 280, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7dc95e';
  roundedRect(ctx, 500, 90, 280 * Math.min(1, state.metres / GOAL_METRES), 10, 5);
  ctx.fill();

  panel(ctx, 962, 16, 300, 96);
  ctx.fillStyle = '#f7e8c9';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Lives', 980, 46);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? '#ff6a55' : 'rgba(255,255,255,0.25)';
    const hx = 1058 + i * 36;
    const hy = 40;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 13);
    ctx.bezierCurveTo(hx - 17, hy - 2, hx - 11, hy - 15, hx, hy - 6);
    ctx.bezierCurveTo(hx + 11, hy - 15, hx + 17, hy - 2, hx, hy + 13);
    ctx.fill();
  }
  ctx.fillStyle = '#f7e8c9';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Farmer gap', 980, 80);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundedRect(ctx, 1096, 66, 146, 14, 7);
  ctx.fill();
  ctx.fillStyle = state.farmerGap < 34 ? '#c93a2e' : '#ffd23e';
  roundedRect(ctx, 1096, 66, 146 * (state.farmerGap / FARMER_MAX_GAP), 14, 7);
  ctx.fill();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(42, 26, 18, 0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 240, 80, 800, 512);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('GOBBLE & RUN', 640, 172);
  ctx.fillStyle = '#f7e8c9';
  ctx.font = 'italic 25px Georgia, serif';
  ctx.fillText('The Great Thanksgiving Breakout', 640, 214);
  drawTurkey(ctx, state, 640, 402, 1.7, { still: true });
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Thanksgiving morning. The oven is lit, the knife is out —', 640, 438);
  ctx.fillText('and Butterball has other plans. Outrun Farmer Bramble for', 640, 466);
  ctx.fillText('1,000 metres: jump the ovens, duck the carving knives,', 640, 494);
  ctx.fillText('grab corn, and reach the Freedom Forest gate.', 640, 522);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 24px Georgia, serif';
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press SPACE or click to break out!', 640, 566);
  ctx.globalAlpha = 1;
}

function drawEnd(ctx, state) {
  const escaped = state.mode === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(30, 60, 24, 0.5)' : 'rgba(60, 18, 12, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 290, 110, 700, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#a8e07a' : '#ff9a7a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 198);
  ctx.fillStyle = '#f7e8c9';
  ctx.font = 'italic 23px Georgia, serif';
  if (escaped) {
    ctx.fillText('Butterball bursts through the Freedom Forest gate —', 640, 246);
    ctx.fillText('free, feathery and very much not dinner.', 640, 276);
  } else {
    ctx.fillText('Farmer Bramble’s net comes down. The table is set…', 640, 246);
    ctx.fillText('but every great escape deserves a second run.', 640, 276);
  }
  ctx.font = '24px Georgia, serif';
  ctx.fillText(`Final score  ${finalScore(state)}`, 640, 330);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(
    `Distance ${Math.min(1000, Math.floor(state.metres))} m · Corn ${state.cornEaten} · Near misses ${state.nearMisses}`,
    640,
    364,
  );
  if (escaped) drawTurkey(ctx, state, 640, 512, 1.25, { still: true });
  else drawFarmerSceneEnd(ctx, state);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Press R or click to run again', 640, 578);
}

function drawFarmerSceneEnd(ctx, state) {
  // Caught: the turkey sits in the net beside a very pleased farmer.
  ctx.save();
  ctx.translate(560, 470);
  ctx.strokeStyle = 'rgba(240,240,240,0.9)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -70);
    ctx.lineTo(i * 10, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-52, -50 + i * 11);
    ctx.lineTo(52, -50 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
  drawTurkey(ctx, state, 566, 486, 0.95, { still: true, ducking: true });
  const saved = state.farmerGap;
  state.farmerGap = 26;
  const savedTime = state.time;
  state.time = 1.2;
  ctx.save();
  ctx.translate(190, 0);
  drawFarmer(ctx, state);
  ctx.restore();
  state.time = savedTime;
  state.farmerGap = saved;
}

export function drawScene(ctx, state) {
  const stage = stageAt(state.metres);
  const scroll = state.metres * 9;
  ctx.save();
  if (state.shake > 0) {
    ctx.translate(Math.sin(state.time * 70) * state.shake * 14, 0);
  }
  drawSky(ctx, stage, scroll);
  drawBackdrop(ctx, state, stage, scroll);
  drawGround(ctx, stage, scroll);
  for (const corn of state.corns) drawCorn(ctx, corn, state.time);
  for (const ob of state.obstacles) drawObstacle(ctx, ob, state.time);
  const inPlay = state.mode === 'playing' || state.mode === 'paused';
  if (inPlay) {
    drawFarmer(ctx, state);
    drawTurkey(ctx, state, TURKEY_X + 48, state.turkey.y, 1, {});
  }
  // Feather / crumb particles.
  for (const p of state.particles) {
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (state.mode === 'playing' || state.mode === 'paused') {
    drawHud(ctx, state);
    if (state.bannerTime > 0 && state.banner) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(42, 26, 18, 0.7)';
      roundedRect(ctx, 390, 140, 500, 54, 12);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.font = 'bold 27px Georgia, serif';
      ctx.fillText(state.banner, 640, 177);
    }
    if (state.mode === 'paused') {
      ctx.fillStyle = 'rgba(42, 26, 18, 0.55)';
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      ctx.fillStyle = '#f7e8c9';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED — press P to keep running', 640, 380);
    }
  }
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'caught' || state.mode === 'escaped') drawEnd(ctx, state);
}
