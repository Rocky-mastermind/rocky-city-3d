import * as THREE from "three";

/* ============================================================
   ROCKY CITY 3D — by ALVEE EVAN
   Anime neon city driving game. Free: GitHub + Vercel only.
   ============================================================ */
const $ = (id) => document.getElementById(id);
const CITY = 224;            // city half-size (metres)
const STEP = 56;             // distance between roads
const ROAD_W = 15;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- Renderer / Scene ---------------- */
const renderer = new THREE.WebGLRenderer({ canvas: $("game"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x2a1145, 90, 420);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 900);
camera.position.set(0, 8, -16);

const hemi = new THREE.HemisphereLight(0xffb3d9, 0x1b0f38, 0.95);
scene.add(hemi);
const sunLight = new THREE.DirectionalLight(0xff9a5c, 1.9);
sunLight.position.set(-90, 110, -140);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -70; sunLight.shadow.camera.right = 70;
sunLight.shadow.camera.top = 70; sunLight.shadow.camera.bottom = -70;
scene.add(sunLight, sunLight.target);
scene.add(new THREE.AmbientLight(0x6040a0, 0.55));

/* Sunset sky dome */
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(760, 24, 14),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP;
      void main(){
        float h = normalize(vP).y;
        vec3 top = vec3(0.10,0.05,0.32);
        vec3 mid = vec3(0.55,0.16,0.55);
        vec3 low = vec3(1.00,0.45,0.22);
        vec3 c = h > 0.22 ? mix(mid, top, smoothstep(0.22,0.75,h))
                          : mix(low, mid, smoothstep(-0.05,0.22,h));
        gl_FragColor = vec4(c,1.0);
      }`
  })
);
scene.add(sky);

/* Glowing sun sprite */
function glowTexture(inner, outer) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, inner); grad.addColorStop(0.35, outer); grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTexture("rgba(255,240,200,1)", "rgba(255,110,60,.55)"),
  transparent: true, depthWrite: false, fog: false
}));
sunSprite.scale.set(340, 340, 1);
sunSprite.position.set(-260, 95, -560);
scene.add(sunSprite);

/* Stars */
{
  const n = 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), e = rand(0.25, 1.4), r = 700;
    pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));
}

/* ---------------- Canvas textures ---------------- */
function buildingTexture(base, lit) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  for (let y = 10; y < 246; y += 17) for (let x = 9; x < 116; x += 17) {
    const on = Math.random() < 0.62;
    g.fillStyle = on ? pick(lit) : "rgba(12,14,34,.92)";
    g.globalAlpha = on ? rand(0.65, 1) : 1;
    g.fillRect(x, y, 10, 12);
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function signTexture(text, color) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(8,2,24,.92)"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = color; g.lineWidth = 5; g.strokeRect(8, 8, 496, 112);
  g.font = "italic 900 58px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = color; g.shadowBlur = 26; g.fillStyle = "#ffffff";
  g.fillText(text, 256, 68); g.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function roadTexture() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#23202e"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${rand(0.02, 0.09)})`; g.fillRect(rand(0, 128), rand(0, 128), 2, 2); }
  g.fillStyle = "#f8fafc"; g.fillRect(4, 0, 4, 128); g.fillRect(120, 0, 4, 128);
  g.fillStyle = "#ffd166"; g.fillRect(61, 6, 6, 52);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ---------------- City ---------------- */
const colliders = []; // {x,z,hx,hz}
{
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(CITY * 2 + 160, CITY * 2 + 160),
    new THREE.MeshStandardMaterial({ color: 0x2d2440, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const roadTex = roadTexture();
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.55, metalness: 0.15 });
  for (let i = -4; i <= 4; i++) {
    for (const vertical of [true, false]) {
      const tex = roadTex.clone(); tex.needsUpdate = true;
      tex.repeat.set(1, (CITY * 2) / STEP);
      const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, CITY * 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.2 }));
      road.rotation.x = -Math.PI / 2;
      if (!vertical) road.rotation.z = Math.PI / 2;
      road.position.set(vertical ? i * STEP : 0, 0.02, vertical ? 0 : i * STEP);
      road.receiveShadow = true;
      scene.add(road);
    }
  }

  const palettes = [
    ["#1b2340", ["#ffe9a8", "#a5f3fc", "#fbcfe8"]],
    ["#2a1745", ["#ffd166", "#f9a8d4", "#c4b5fd"]],
    ["#12283d", ["#bae6fd", "#fef3c7", "#67e8f9"]],
    ["#33182e", ["#fda4af", "#fde68a", "#f0abfc"]],
    ["#1e293b", ["#e0f2fe", "#fde68a", "#a7f3d0"]]
  ];
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x171126, roughness: 1 });
  const signs = [
    ["ROCKY", "#ff2e63"], ["ALVEE EVAN", "#00e5ff"], ["ROCKY CITY", "#ffd166"],
    ["EVAN", "#a855f7"], ["ALVEE", "#22c55e"], ["ROCKY 3D", "#ff8a00"]
  ].map(([t, col]) => new THREE.MeshBasicMaterial({ map: signTexture(t, col) }));

  for (let bx = -3.5; bx <= 3.5; bx++) for (let bz = -3.5; bz <= 3.5; bz++) {
    const cx = bx * STEP, cz = bz * STEP;
    // sidewalk block
    const walk = new THREE.Mesh(new THREE.BoxGeometry(STEP - ROAD_W, 0.35, STEP - ROAD_W),
      new THREE.MeshStandardMaterial({ color: 0x453a5e, roughness: 1 }));
    walk.position.set(cx, 0.17, cz); walk.receiveShadow = true;
    scene.add(walk);

    for (const [ox, oz] of [[-11, -11], [11, 11], [-11, 11], [11, -11]]) {
      if (Math.random() < 0.3) continue;
      const w = rand(14, 19), d = rand(14, 19);
      const h = rand(16, 58) * (1.25 - Math.hypot(cx, cz) / (CITY * 1.7));
      const [base, lit] = pick(palettes);
      const side = new THREE.MeshStandardMaterial({ map: buildingTexture(base, lit), roughness: 0.75, emissive: 0xffffff, emissiveIntensity: 0.16, emissiveMap: null });
      side.emissiveMap = side.map;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roofMat, roofMat, side, side]);
      b.position.set(cx + ox, h / 2 + 0.3, cz + oz);
      b.castShadow = true; b.receiveShadow = true;
      scene.add(b);
      colliders.push({ x: b.position.x, z: b.position.z, hx: w / 2, hz: d / 2 });

      if (Math.random() < 0.34) { // neon sign facing a road
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w + 3, 20), 4.6), pick(signs));
        const face = Math.floor(rand(0, 4));
        const y = rand(7, Math.max(9, h - 3));
        if (face === 0) sign.position.set(b.position.x, y, b.position.z + d / 2 + 0.12);
        if (face === 1) { sign.position.set(b.position.x, y, b.position.z - d / 2 - 0.12); sign.rotation.y = Math.PI; }
        if (face === 2) { sign.position.set(b.position.x + w / 2 + 0.12, y, b.position.z); sign.rotation.y = Math.PI / 2; }
        if (face === 3) { sign.position.set(b.position.x - w / 2 - 0.12, y, b.position.z); sign.rotation.y = -Math.PI / 2; }
        scene.add(sign);
      }
      if (Math.random() < 0.4) { // rooftop beacon
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xff3355 }));
        beacon.position.set(b.position.x, h + 1.1, b.position.z);
        scene.add(beacon);
      }
    }
  }

  // Sakura trees + street lights along roads
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2c2a, roughness: 1 });
  const sakuraMats = [0xff9ecb, 0xffb7d5, 0xf472b6].map(c =>
    new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, emissive: c, emissiveIntensity: 0.14 }));
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x222238, roughness: 0.6, metalness: 0.6 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffe6b0 });
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    if (Math.random() < 0.55) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 3.2, 7), trunkMat);
      trunk.position.y = 1.6; trunk.castShadow = true; tree.add(trunk);
      for (let k = 0; k < 3; k++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(rand(1.7, 2.5), 12, 10), pick(sakuraMats));
        puff.position.set(rand(-1, 1), 4 + k * 0.9, rand(-1, 1)); puff.castShadow = true; tree.add(puff);
      }
      tree.position.set(i * STEP + ROAD_W / 2 + 2.6, 0, j * STEP + rand(-16, 16));
      scene.add(tree);
    }
    if ((i + j) % 2 !== 0) continue;
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6, 6), poleMat);
    pole.position.y = 3; lamp.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 10), lampMat);
    bulb.position.y = 6.05; lamp.add(bulb);
    lamp.position.set(i * STEP - ROAD_W / 2 - 1.4, 0, j * STEP + 14);
    scene.add(lamp);
  }
}

/* Falling sakura petals */
const PETALS = 650;
const petalGeo = new THREE.BufferGeometry();
const petalPos = new Float32Array(PETALS * 3);
for (let i = 0; i < PETALS; i++) petalPos.set([rand(-70, 70), rand(0, 42), rand(-70, 70)], i * 3);
petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({
  color: 0xffb7d5, size: 0.42, transparent: true, opacity: 0.9, depthWrite: false
}));
scene.add(petals);

/* ---------------- Cars ---------------- */
function makeCar(color, { police = false, hero = false } = {}) {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.22, metalness: 0.75 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0b14, roughness: 0.35, metalness: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.08, metalness: 0.9, emissive: 0x164e63, emissiveIntensity: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.62, 4.7), paint);
  body.position.y = 0.62; body.castShadow = true; car.add(body);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 1.15), paint);
  nose.position.set(0, 0.5, 2.55); nose.rotation.x = 0.16; nose.castShadow = true; car.add(nose);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 2.15), glass);
  cabin.position.set(0, 1.18, -0.25); cabin.castShadow = true; car.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.7), paint);
  roof.position.set(0, 1.54, -0.35); car.add(roof);

  // racing stripes / police livery
  const stripeMat = new THREE.MeshBasicMaterial({ color: police ? 0x2563eb : 0xff2e63 });
  for (const x of [-0.42, 0.42]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 4.72), stripeMat);
    stripe.position.set(x, 0.95, 0); car.add(stripe);
  }
  if (police) {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.55),
      new THREE.MeshBasicMaterial({ map: signTexture("POLICE · ROCKY", "#3b82f6") }));
    door.position.set(1.09, 0.66, 0); door.rotation.y = Math.PI / 2; car.add(door);
    const door2 = door.clone(); door2.position.x = -1.09; door2.rotation.y = -Math.PI / 2; car.add(door2);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.5), dark);
    bar.position.set(0, 1.72, -0.35); car.add(bar);
    car.userData.lights = [];
    for (const [x, c] of [[-0.4, 0xff2244], [0.4, 0x2266ff]]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.42), new THREE.MeshBasicMaterial({ color: c }));
      l.position.set(x, 1.74, -0.35); car.add(l); car.userData.lights.push(l);
    }
  }
  if (hero) { // spoiler + neon underglow + plate
    for (const x of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.3), dark);
      leg.position.set(x, 1.12, -2.25); car.add(leg);
    }
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x11111c, roughness: 0.3, metalness: 0.7, emissive: 0xff2e63, emissiveIntensity: 0.35 }));
    wing.position.set(0, 1.45, -2.3); wing.rotation.x = -0.12; car.add(wing);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6),
      new THREE.MeshBasicMaterial({ map: glowTexture("rgba(255,46,99,.85)", "rgba(124,58,237,.35)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.06; car.add(glow);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.36),
      new THREE.MeshBasicMaterial({ map: signTexture("ROCKY", "#ffd166") }));
    plate.position.set(0, 0.62, -2.37); plate.rotation.y = Math.PI; car.add(plate);
  }

  // headlights / taillights
  for (const x of [-0.72, 0.72]) {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
    head.position.set(x, 0.68, 3.1); car.add(head);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0xff2244 }));
    tail.position.set(x, 0.74, -2.37); car.add(tail);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 20);
  const rimGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.36, 12);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd7dde8, roughness: 0.25, metalness: 0.9 });
  car.userData.wheels = []; car.userData.frontWheels = [];
  for (const [x, z, front] of [[-1.02, 1.62, 1], [1.02, 1.62, 1], [-1.02, -1.62, 0], [1.02, -1.62, 0]]) {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.42, z);
    const wheel = new THREE.Mesh(wheelGeo, dark);
    wheel.rotation.z = Math.PI / 2; wheel.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.z = Math.PI / 2;
    pivot.add(wheel, rim); car.add(pivot);
    car.userData.wheels.push(wheel, rim);
    if (front) car.userData.frontWheels.push(pivot);
  }
  return car;
}

const player = makeCar(0x14101f, { hero: true });
scene.add(player);
const headlight = new THREE.SpotLight(0xffe9b0, 260, 70, 0.55, 0.45, 1.6);
headlight.position.set(0, 1, 2.6);
headlight.target.position.set(0, 0, 26);
player.add(headlight, headlight.target);

const police = makeCar(0xf8fafc, { police: true });
scene.add(police);

/* Anime hero character (ROCKY) standing at the start */
const heroChar = new THREE.Group();
{
  const skin = new THREE.MeshStandardMaterial({ color: 0xf2c49b, roughness: 0.65 });
  const jacket = new THREE.MeshStandardMaterial({ color: 0x17121f, roughness: 0.7, emissive: 0x3b0a1e, emissiveIntensity: 0.5 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1d2fa8, roughness: 0.45, emissive: 0x101d6e, emissiveIntensity: 0.6 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), skin);
  head.position.y = 2.55; head.scale.set(0.88, 1.08, 0.94); heroChar.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.39, 24, 18), hairMat);
  hair.position.set(0, 2.78, -0.06); hair.scale.set(1, 0.82, 1); heroChar.add(hair);
  for (let i = 0; i < 9; i++) { // spiky anime hair
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.13, rand(0.45, 0.8), 7), hairMat);
    const a = (i / 9) * Math.PI * 2;
    spike.position.set(Math.cos(a) * 0.3, 3.05, Math.sin(a) * 0.3);
    spike.rotation.set(Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75);
    heroChar.add(spike);
  }
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 1.05, 14), jacket);
  torso.position.y = 1.72; torso.castShadow = true; heroChar.add(torso);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 8, 24), new THREE.MeshBasicMaterial({ color: 0xff2e63 }));
  trim.position.y = 2.18; trim.rotation.x = Math.PI / 2; heroChar.add(trim);
  heroChar.userData.armR = new THREE.Group();
  for (const side of [-1, 1]) {
    const armPivot = side === 1 ? heroChar.userData.armR : new THREE.Group();
    armPivot.position.set(side * 0.46, 2.12, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.95, 10), jacket);
    arm.position.y = -0.45; armPivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skin);
    hand.position.y = -0.95; armPivot.add(hand);
    armPivot.rotation.z = side * 0.18;
    heroChar.add(armPivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 1.18, 10), pants);
    leg.position.set(side * 0.2, 0.62, 0); leg.castShadow = true; heroChar.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff2e63, emissiveIntensity: 0.35 }));
    shoe.position.set(side * 0.2, 0.07, 0.1); heroChar.add(shoe);
  }
  const nameTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture("ROCKY ★ ALVEE EVAN", "#ff2e63"), transparent: true, depthWrite: false }));
  nameTag.scale.set(4.6, 1.15, 1); nameTag.position.y = 3.95;
  heroChar.add(nameTag);
  heroChar.position.set(5.2, 0, 7);
  heroChar.rotation.y = -0.5;
  scene.add(heroChar);
}

/* Traffic */
const traffic = [];
const trafficColors = [0x2563eb, 0xdc2626, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899, 0xe2e8f0, 0x06b6d4];
for (let i = 0; i < 16; i++) {
  const car = makeCar(pick(trafficColors));
  const vertical = Math.random() < 0.5;
  const laneRoad = Math.floor(rand(-4, 5)) * STEP;
  const dir = Math.random() < 0.5 ? 1 : -1;
  const t = { car, vertical, dir, speed: rand(8, 15), pos: rand(-CITY, CITY) };
  car.userData.lane = laneRoad + (vertical ? -dir * 3.6 : dir * 3.6);
  scene.add(car);
  traffic.push(t);
}
function placeTraffic(t) {
  if (t.vertical) {
    t.car.position.set(t.car.userData.lane, 0, t.pos);
    t.car.rotation.y = t.dir > 0 ? 0 : Math.PI;
  } else {
    t.car.position.set(t.pos, 0, t.car.userData.lane);
    t.car.rotation.y = t.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
}
traffic.forEach(placeTraffic);

/* Coins */
const coins = [];
const coinGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.16, 26);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffc21c, roughness: 0.2, metalness: 0.9, emissive: 0x996a00, emissiveIntensity: 0.75 });
function roadPoint() {
  const onVertical = Math.random() < 0.5;
  const road = Math.floor(rand(-4, 5)) * STEP + rand(-3.5, 3.5);
  const along = rand(-CITY + 12, CITY - 12);
  return onVertical ? new THREE.Vector3(road, 1.15, along) : new THREE.Vector3(along, 1.15, road);
}
for (let i = 0; i < 42; i++) {
  const coin = new THREE.Mesh(coinGeo, coinMat);
  coin.rotation.x = Math.PI / 2;
  coin.position.copy(roadPoint());
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), new THREE.MeshBasicMaterial({ color: 0xfff2b0 }));
  coin.add(star);
  scene.add(coin);
  coins.push(coin);
}

/* Mission checkpoint */
const checkpoint = new THREE.Group();
const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.28, 14, 42),
  new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
ring.position.y = 3.4;
const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 46, 24, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
beam.position.y = 23;
const cpSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture("ROCKY MISSION", "#00e5ff"), transparent: true, depthWrite: false }));
cpSign.scale.set(7, 1.75, 1); cpSign.position.y = 8.4;
checkpoint.add(ring, beam, cpSign);
scene.add(checkpoint);

/* ---------------- Game state ---------------- */
const MISSION_NAMES = [
  "Checkpoint e jao, ROCKY!", "Neon checkpoint dhoro!", "ALVEE EVAN er mission sesh koro!",
  "Druto checkpoint e pouchao!", "Cityr onno prante jao!", "ROCKY style e checkpoint nao!"
];
const state = {};
function resetGame() {
  Object.assign(state, {
    playing: false, paused: false, over: false,
    heading: 0, speed: 0, steer: 0, nitro: 100, health: 100,
    coins: 0, missions: 0, distance: 0, wanted: 0, busted: 0,
    policeHeading: Math.PI, policeSpeed: 0, hitCooldown: 0, cameraMode: 0, time: 0
  });
  player.position.set(0, 0, 0); player.rotation.set(0, 0, 0);
  police.position.set(10, 0, -34); police.rotation.y = 0;
  coins.forEach(c => { c.visible = true; c.position.copy(roadPoint()); });
  newCheckpoint(true);
  updateHUD();
}
function newCheckpoint(first = false) {
  let p;
  do { p = roadPoint(); } while (p.distanceTo(player.position) < (first ? 55 : 85));
  checkpoint.position.set(p.x, 0, p.z);
  $("missionText").textContent = pick(MISSION_NAMES);
}
const score = () => state.coins * 100 + state.missions * 500 + Math.floor(state.distance / 8);

/* ---------------- Sound (WebAudio, no files) ---------------- */
let audio = null, muted = false;
function beep(freq, dur = 0.12, type = "sine", vol = 0.14) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound optional */ }
}
const sfx = {
  coin: () => { beep(1180, 0.09); setTimeout(() => beep(1560, 0.14), 70); },
  mission: () => [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.16, "triangle", 0.16), i * 95)),
  crash: () => beep(95, 0.28, "sawtooth", 0.2),
  siren: () => beep(720, 0.16, "square", 0.045)
};

/* ---------------- Input ---------------- */
const keys = {};
addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (e.code === "KeyP" || e.code === "Escape") togglePause();
  if (e.code === "KeyC" && state.playing) cycleCamera();
  if (e.code === "Enter" && !state.playing) startGame();
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
const touchKeys = {};
document.querySelectorAll("#touch button").forEach(btn => {
  const k = btn.dataset.key;
  const on = (e) => { e.preventDefault(); touchKeys[k] = true; btn.classList.add("on"); };
  const off = (e) => { e.preventDefault(); touchKeys[k] = false; btn.classList.remove("on"); };
  btn.addEventListener("pointerdown", on);
  btn.addEventListener("pointerup", off);
  btn.addEventListener("pointerleave", off);
  btn.addEventListener("pointercancel", off);
});
const input = () => ({
  gas: keys.KeyW || keys.ArrowUp || touchKeys.gas,
  brake: keys.KeyS || keys.ArrowDown || touchKeys.brake,
  left: keys.KeyA || keys.ArrowLeft || touchKeys.left,
  right: keys.KeyD || keys.ArrowRight || touchKeys.right,
  handbrake: keys.Space,
  nitro: keys.ShiftLeft || keys.ShiftRight || touchKeys.nitro
});

/* ---------------- UI ---------------- */
let toastTimer = null;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1700);
}
function updateHUD() {
  $("score").textContent = score().toLocaleString();
  $("coins").textContent = state.coins;
  $("missions").textContent = state.missions;
  const w = Math.round(state.wanted);
  $("stars").textContent = "★".repeat(w) + "☆".repeat(5 - w);
  $("speed").textContent = Math.round(Math.abs(state.speed) * 3.6);
  $("nitroBar").style.width = `${state.nitro}%`;
  $("healthBar").style.width = `${Math.max(0, state.health)}%`;
  const d = Math.round(player.position.distanceTo(checkpoint.position));
  $("missionDist").textContent = `${d} m`;
  $("bustedMeter").classList.toggle("hidden", state.busted <= 0.02);
  $("bustedBar").style.width = `${state.busted * 100}%`;
}
function showGameUI(show) {
  for (const id of ["hud", "missionBox", "speedBox", "minimap"]) $(id).classList.toggle("hidden", !show);
  $("touch").classList.toggle("hidden", !(show && matchMedia("(pointer: coarse)").matches));
}
function startGame() {
  resetGame();
  state.playing = true;
  $("startScreen").classList.add("hidden");
  $("overScreen").classList.add("hidden");
  $("pauseScreen").classList.add("hidden");
  showGameUI(true);
  toast("🏁 GO, ROCKY!");
  beep(880, 0.18, "triangle", 0.18);
}
function togglePause() {
  if (!state.playing || state.over) return;
  state.paused = !state.paused;
  $("pauseScreen").classList.toggle("hidden", !state.paused);
}
function cycleCamera() {
  state.cameraMode = (state.cameraMode + 1) % 3;
  toast(["🎥 Chase camera", "🎥 Close camera", "🎥 Top camera"][state.cameraMode]);
}
function gameOver(title) {
  state.over = true; state.playing = false;
  const best = Math.max(score(), Number(localStorage.getItem("rockyCityBest") || 0));
  localStorage.setItem("rockyCityBest", best);
  $("overTitle").textContent = title;
  $("finalScore").textContent = score().toLocaleString();
  $("finalDist").textContent = `${Math.round(state.distance)} m`;
  $("finalCoins").textContent = state.coins;
  $("finalMissions").textContent = state.missions;
  $("bestLine").textContent = `🏆 Best score: ${best.toLocaleString()} · ROCKY CITY 3D by ALVEE EVAN`;
  showGameUI(false);
  $("overScreen").classList.remove("hidden");
  sfx.crash();
}
$("playBtn").onclick = startGame;
$("resumeBtn").onclick = togglePause;
$("restartBtn1").onclick = startGame;
$("restartBtn2").onclick = startGame;
$("pauseBtn").onclick = togglePause;
$("cameraBtn").onclick = cycleCamera;
$("soundBtn").onclick = () => { muted = !muted; $("soundBtn").textContent = muted ? "🔇" : "🔊"; };

/* API status (Vercel serverless function; local file e offline dekhabe) */
fetch("/api/rocky").then(r => r.json()).then(d => {
  $("apiStatus").textContent = d && d.ok ? "ROCKY API online ✓" : "offline mode";
}).catch(() => { $("apiStatus").textContent = "local mode (deploy korle online hobe)"; });

/* ---------------- Minimap ---------------- */
const mm = $("minimap").getContext("2d");
function drawMinimap() {
  const S = 150, mid = S / 2, scale = mid / (CITY + 20);
  mm.clearRect(0, 0, S, S);
  mm.strokeStyle = "rgba(148,163,255,.5)"; mm.lineWidth = 3;
  for (let i = -4; i <= 4; i++) {
    mm.beginPath(); mm.moveTo(mid + i * STEP * scale, 0); mm.lineTo(mid + i * STEP * scale, S); mm.stroke();
    mm.beginPath(); mm.moveTo(0, mid + i * STEP * scale); mm.lineTo(S, mid + i * STEP * scale); mm.stroke();
  }
  const dot = (x, z, color, r) => {
    mm.fillStyle = color; mm.beginPath();
    mm.arc(mid + x * scale, mid + z * scale, r, 0, Math.PI * 2); mm.fill();
  };
  coins.forEach(c => { if (c.visible) dot(c.position.x, c.position.z, "#ffd166", 2); });
  dot(checkpoint.position.x, checkpoint.position.z, "#00e5ff", 5);
  if (state.wanted >= 1) dot(police.position.x, police.position.z, "#ff3355", 4.5);
  // player arrow
  mm.save();
  mm.translate(mid + player.position.x * scale, mid + player.position.z * scale);
  mm.rotate(Math.atan2(Math.sin(state.heading), -Math.cos(state.heading)) + Math.PI);
  mm.fillStyle = "#ffffff";
  mm.beginPath(); mm.moveTo(0, -7); mm.lineTo(4.5, 5); mm.lineTo(-4.5, 5); mm.closePath(); mm.fill();
  mm.restore();
}

/* ---------------- Physics helpers ---------------- */
function collideBuildings(pos, radius, onHit) {
  for (const c of colliders) {
    const dx = pos.x - c.x, dz = pos.z - c.z;
    if (Math.abs(dx) < c.hx + radius && Math.abs(dz) < c.hz + radius) {
      const pushX = c.hx + radius - Math.abs(dx);
      const pushZ = c.hz + radius - Math.abs(dz);
      if (pushX < pushZ) pos.x = c.x + Math.sign(dx || 1) * (c.hx + radius);
      else pos.z = c.z + Math.sign(dz || 1) * (c.hz + radius);
      onHit();
    }
  }
}

/* ---------------- Main loop ---------------- */
const clock = new THREE.Clock();
const camPos = new THREE.Vector3(10, 6, -16);
let sirenTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // ambient animation (menu teo city jibonto thakbe)
  ring.rotation.y += dt * 1.6;
  ring.position.y = 3.4 + Math.sin(t * 2.4) * 0.35;
  heroChar.userData.armR.rotation.z = 2.55 + Math.sin(t * 5) * 0.45; // haat nara
  heroChar.position.y = Math.abs(Math.sin(t * 2.2)) * 0.08;
  coins.forEach((c, i) => { c.rotation.z += dt * 3; c.position.y = 1.15 + Math.sin(t * 3 + i) * 0.22; });
  const pp = petalGeo.attributes.position;
  for (let i = 0; i < PETALS; i++) {
    let y = pp.getY(i) - dt * rand(1.2, 2.4);
    if (y < 0) y = 42;
    pp.setY(i, y);
    pp.setX(i, pp.getX(i) + Math.sin(t * 2 + i) * dt * 1.4);
  }
  pp.needsUpdate = true;
  petals.position.set(player.position.x, 0, player.position.z);

  if (!state.playing) {
    // menu orbit camera
    const a = t * 0.12;
    camera.position.set(Math.sin(a) * 17, 6.5, Math.cos(a) * 17);
    camera.lookAt(1.5, 1.6, 2);
    renderer.render(scene, camera);
    return;
  }
  if (state.paused) { renderer.render(scene, camera); return; }

  state.time += dt;
  state.hitCooldown = Math.max(0, state.hitCooldown - dt);
  const inp = input();

  /* --- driving --- */
  const usingNitro = inp.nitro && inp.gas && state.nitro > 0;
  const maxSpeed = usingNitro ? 56 : 39;
  if (inp.gas) state.speed += (usingNitro ? 34 : 23) * dt;
  else if (inp.brake) state.speed -= (state.speed > 1 ? 34 : 15) * dt;
  else state.speed -= state.speed * 0.55 * dt;
  if (inp.handbrake) state.speed -= state.speed * 2.4 * dt;
  state.speed = clamp(state.speed, -13, maxSpeed);
  if (usingNitro) state.nitro = Math.max(0, state.nitro - 34 * dt);
  else state.nitro = Math.min(100, state.nitro + 7 * dt);

  const steerTarget = (inp.left ? 1 : 0) - (inp.right ? 1 : 0);
  state.steer += (steerTarget - state.steer) * Math.min(1, dt * 9);
  const grip = clamp(Math.abs(state.speed) / 9, 0, 1) * (1 - clamp(Math.abs(state.speed) / 90, 0, 0.45));
  state.heading += state.steer * 1.85 * grip * dt * Math.sign(state.speed || 1);

  const forward = new THREE.Vector3(Math.sin(state.heading), 0, Math.cos(state.heading));
  player.position.addScaledVector(forward, state.speed * dt);
  player.position.x = clamp(player.position.x, -CITY - 6, CITY + 6);
  player.position.z = clamp(player.position.z, -CITY - 6, CITY + 6);
  player.rotation.y = state.heading;
  player.rotation.z = -state.steer * clamp(Math.abs(state.speed) / 160, 0, 0.14);
  player.userData.wheels.forEach(w => { w.rotation.x += state.speed * dt / 0.42; });
  player.userData.frontWheels.forEach(w => { w.rotation.y = state.steer * 0.42; });
  state.distance += Math.abs(state.speed) * dt;

  collideBuildings(player.position, 1.7, () => {
    if (Math.abs(state.speed) > 7 && state.hitCooldown <= 0) {
      state.health -= Math.abs(state.speed) * 0.55;
      state.hitCooldown = 0.7; sfx.crash(); toast("💥 Crash!");
    }
    state.speed *= 0.35;
  });

  /* --- traffic --- */
  for (const tr of traffic) {
    tr.pos += tr.dir * tr.speed * dt;
    if (tr.pos > CITY + 16) tr.pos = -CITY - 16;
    if (tr.pos < -CITY - 16) tr.pos = CITY + 16;
    placeTraffic(tr);
    tr.car.userData.wheels.forEach(w => { w.rotation.x += tr.speed * dt / 0.42; });
    if (tr.car.position.distanceTo(player.position) < 3.6 && state.hitCooldown <= 0) {
      state.health -= 9; state.hitCooldown = 0.9;
      state.wanted = clamp(state.wanted + 0.6, 1, 5);
      state.speed *= 0.4; sfx.crash();
      toast("🚔 Police pichone! Wanted ★");
    }
  }

  /* --- coins & mission --- */
  for (const coin of coins) {
    if (coin.visible && coin.position.distanceTo(player.position) < 3.6) {
      coin.visible = false; state.coins++;
      state.nitro = Math.min(100, state.nitro + 12);
      sfx.coin(); toast("🪙 +100");
      setTimeout(() => { coin.position.copy(roadPoint()); coin.visible = true; }, 6000);
    }
  }
  if (player.position.distanceTo(checkpoint.position) < 7.5) {
    state.missions++;
    state.health = Math.min(100, state.health + 18);
    state.wanted = clamp(state.wanted + 0.4, state.wanted, 5);
    sfx.mission();
    toast(`🎯 Mission complete! +500`);
    newCheckpoint();
  }

  /* --- police chase --- */
  if (state.wanted >= 1) {
    sirenTimer -= dt;
    if (sirenTimer <= 0) { sfx.siren(); sirenTimer = 0.55; }
    if (police.position.distanceTo(player.position) > 150) { // respawn kache
      police.position.copy(player.position).add(new THREE.Vector3(rand(-45, 45), 0, rand(-45, 45)));
    }
    const toPlayer = Math.atan2(player.position.x - police.position.x, player.position.z - police.position.z);
    let diff = toPlayer - state.policeHeading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.policeHeading += clamp(diff, -1.7 * dt, 1.7 * dt);
    const targetSpeed = 27 + state.wanted * 3.4;
    state.policeSpeed += clamp(targetSpeed - state.policeSpeed, -30 * dt, 17 * dt);
    police.position.x += Math.sin(state.policeHeading) * state.policeSpeed * dt;
    police.position.z += Math.cos(state.policeHeading) * state.policeSpeed * dt;
    police.rotation.y = state.policeHeading;
    police.userData.wheels.forEach(w => { w.rotation.x += state.policeSpeed * dt / 0.42; });
    const flash = Math.floor(t * 6) % 2;
    police.userData.lights[0].material.color.setHex(flash ? 0xff2244 : 0x550011);
    police.userData.lights[1].material.color.setHex(flash ? 0x001155 : 0x2266ff);

    const dist = police.position.distanceTo(player.position);
    if (dist < 10 && Math.abs(state.speed) < 4.5) state.busted += dt / 2.6;
    else state.busted = Math.max(0, state.busted - dt / 2);
    if (dist < 3.8 && state.hitCooldown <= 0) {
      state.health -= 7; state.hitCooldown = 0.9; state.speed *= 0.55; sfx.crash();
    }
    if (state.busted >= 1) return gameOver("🚔 BUSTED");
  } else {
    state.busted = Math.max(0, state.busted - dt);
  }
  if (state.health <= 0) return gameOver("💥 WRECKED");

  /* --- camera --- */
  let desired, look;
  if (state.cameraMode === 2) {
    desired = player.position.clone().add(new THREE.Vector3(0, 62, -18));
    look = player.position.clone();
    camPos.lerp(desired, Math.min(1, dt * 4));
  } else {
    const dist = state.cameraMode === 1 ? 7.5 : 13.5;
    const height = state.cameraMode === 1 ? 3.1 : 5.6;
    desired = player.position.clone().addScaledVector(forward, -dist).add(new THREE.Vector3(0, height, 0));
    look = player.position.clone().addScaledVector(forward, 11).add(new THREE.Vector3(0, 1.4, 0));
    camPos.lerp(desired, Math.min(1, dt * 5.5));
  }
  camera.position.copy(camPos);
  camera.lookAt(look);
  sunLight.position.set(player.position.x - 90, 110, player.position.z - 140);
  sunLight.target.position.copy(player.position);

  updateHUD();
  drawMinimap();
  renderer.render(scene, camera);
}

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

resetGame();
animate();
