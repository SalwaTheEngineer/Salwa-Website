import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const section = document.querySelector('#umrah');
const stage = document.querySelector('.vr-stage');
const canvas = document.querySelector('.vr-canvas');

// Visor proportions, in scene units
const HALF_WIDTH = 1;
const HALF_HEIGHT = 0.5;
const BEND_RADIUS = 1.25;
const SCREEN_INSET = 0.9;

// Outline of the visor seen from the front: a rounded goggle shape with a nose notch
function outline(theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const x = HALF_WIDTH * Math.sign(c) * Math.abs(c) ** 0.7;
  let y = HALF_HEIGHT * Math.sign(s) * Math.abs(s) ** 0.7;
  if (s < 0) y += 0.2 * Math.exp(-((x / 0.26) ** 2));
  return [x, y];
}

// Wrap a flat point around the face so the visor curves like the real headset
function bend(x, y, z) {
  const angle = x / BEND_RADIUS;
  return [BEND_RADIUS * Math.sin(angle), y, z + BEND_RADIUS * (Math.cos(angle) - 1)];
}

// Build a solid by sweeping the outline through a list of [scale, depth] rings
function loft(profile, segments = 128) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (const [scale, depth] of profile) {
    for (let j = 0; j < segments; j++) {
      const [ox, oy] = outline((j / segments) * Math.PI * 2);
      const x = ox * scale;
      const y = oy * scale;
      positions.push(...bend(x, y, depth));
      uvs.push(x / (2 * HALF_WIDTH * SCREEN_INSET) + 0.5, y / (2 * HALF_HEIGHT * SCREEN_INSET) + 0.5);
    }
  }

  for (let i = 0; i < profile.length - 1; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * segments + j;
      const b = (i + 1) * segments + j;
      const c = (i + 1) * segments + ((j + 1) % segments);
      const d = i * segments + ((j + 1) % segments);
      indices.push(a, b, c, a, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function glassProfile() {
  const rings = [];
  for (let i = 0; i <= 24; i++) {
    const scale = (0.9 * i) / 24;
    rings.push([scale, 0.035 * (1 - (scale / 0.9) ** 2) - 0.035]);
  }
  for (let k = 1; k <= 10; k++) {
    const phi = (k / 10) * (Math.PI / 2);
    rings.push([0.9 + 0.1 * Math.sin(phi), -0.035 - 0.13 * (1 - Math.cos(phi))]);
  }
  rings.push([1, -0.2]);
  return rings;
}

const FRAME_PROFILE = [
  [1, -0.15], [1.02, -0.155], [1.038, -0.17], [1.045, -0.2], [1.045, -0.28],
  [1.045, -0.36], [1.038, -0.39], [1.02, -0.405], [1, -0.41],
];

const SEAL_PROFILE = [
  [1, -0.4], [1.025, -0.43], [1.03, -0.5], [1.02, -0.6], [1, -0.68], [0.96, -0.73],
  [0.91, -0.74], [0.87, -0.72], [0.845, -0.66], [0.84, -0.55], [0.84, -0.42],
];

const BACK_PROFILE = [[0.84, -0.42], [0.6, -0.42], [0.3, -0.42], [0, -0.42]];

// Knit band running from one temple around the back of the head to the other
function bandGeometry() {
  const sections = 72;
  const sides = 20;
  const radiusX = 0.93;
  const radiusZ = 1;
  const centreZ = -1.35;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= sections; i++) {
    const t = i / sections;
    const phi = Math.PI * t;
    const cx = radiusX * Math.cos(phi);
    const cz = centreZ - radiusZ * Math.sin(phi);
    const normal = new THREE.Vector2(Math.cos(phi) / radiusX, -Math.sin(phi) / radiusZ).normalize();
    const height = 0.17 + 0.27 * Math.sin(Math.PI * t) ** 1.2;
    const thickness = 0.05;

    for (let k = 0; k < sides; k++) {
      const psi = (k / sides) * Math.PI * 2;
      const u = (thickness / 2) * Math.sign(Math.cos(psi)) * Math.abs(Math.cos(psi)) ** 0.5;
      const v = (height / 2) * Math.sign(Math.sin(psi)) * Math.abs(Math.sin(psi)) ** 0.5;
      positions.push(cx + normal.x * u, v, cz + normal.y * u);
      uvs.push(t, v / height + 0.5);
    }
  }

  for (let i = 0; i < sections; i++) {
    for (let k = 0; k < sides; k++) {
      const a = i * sides + k;
      const b = (i + 1) * sides + k;
      const c = (i + 1) * sides + ((k + 1) % sides);
      const d = i * sides + ((k + 1) % sides);
      indices.push(a, b, c, a, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Fine horizontal ribs so the band reads as knit fabric
function knitTexture() {
  const tile = document.createElement('canvas');
  tile.width = 4;
  tile.height = 16;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 4, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 4, 7);
  const texture = new THREE.CanvasTexture(tile);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 30);
  return texture;
}

// The Umrah scene as it shows through the front glass, fading to black at the edges
function screenTexture(image) {
  const screen = document.createElement('canvas');
  screen.width = 1024;
  screen.height = 512;
  const ctx = screen.getContext('2d');
  const scale = Math.max(screen.width / image.width, screen.height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  // Anchor to the top so the title in the scene is not cropped
  ctx.drawImage(image, (screen.width - w) / 2, 0, w, h);

  ctx.save();
  ctx.translate(screen.width / 2, screen.height / 2);
  ctx.scale(1, screen.height / screen.width);
  const fade = ctx.createRadialGradient(0, 0, screen.width * 0.37, 0, 0, screen.width * 0.5);
  fade.addColorStop(0, 'rgba(0, 0, 0, 0)');
  fade.addColorStop(1, 'rgba(0, 0, 0, 1)');
  ctx.fillStyle = fade;
  ctx.fillRect(-screen.width, -screen.width, screen.width * 2, screen.width * 2);
  ctx.restore();

  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function buildHeadset() {
  const headset = new THREE.Group();

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x08080a,
    roughness: 0.06,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    emissive: 0xffffff,
    emissiveIntensity: 0,
  });
  const aluminium = new THREE.MeshStandardMaterial({ color: 0xd9dbde, roughness: 0.28, metalness: 1 });
  const fabric = new THREE.MeshStandardMaterial({ color: 0x2c2d31, roughness: 0.95, metalness: 0 });
  const knit = new THREE.MeshStandardMaterial({
    color: 0xe7e6e3,
    roughness: 1,
    metalness: 0,
    bumpMap: knitTexture(),
    bumpScale: 0.45,
  });
  const strap = new THREE.MeshStandardMaterial({ color: 0xe3e3e5, roughness: 0.45, metalness: 0.1 });

  headset.add(new THREE.Mesh(loft(glassProfile()), glass));
  headset.add(new THREE.Mesh(loft(FRAME_PROFILE), aluminium));
  headset.add(new THREE.Mesh(loft(SEAL_PROFILE), fabric));
  headset.add(new THREE.Mesh(loft(BACK_PROFILE), fabric));
  headset.add(new THREE.Mesh(bandGeometry(), knit));

  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.6, 8, 20), strap);
    pod.rotation.x = Math.PI / 2;
    pod.scale.set(0.5, 1, 1.5);
    pod.position.set(side * 0.925, 0.01, -1.02);
    headset.add(pod);
  }

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 32), aluminium);
  crown.position.set(0.66, 0.5, -0.43);
  headset.add(crown);

  const button = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 6, 16), aluminium);
  button.rotation.z = Math.PI / 2;
  button.scale.set(1, 1, 0.8);
  button.position.set(-0.64, 0.475, -0.42);
  headset.add(button);

  const image = new Image();
  image.onload = () => {
    glass.emissiveMap = screenTexture(image);
    glass.emissiveIntensity = 1.15;
    glass.needsUpdate = true;
  };
  image.src = 'umrah-vr.png';

  // Centre the model on its own middle so it turns in place
  headset.position.z = 1.15;
  const pivot = new THREE.Group();
  pivot.add(headset);
  return pivot;
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const key = new THREE.DirectionalLight(0xfff4e6, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 5.1);

  const headset = buildHeadset();
  scene.add(headset);

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Pull the camera back on narrow stages so the side view still fits
    camera.position.z = camera.aspect < 1.1 ? 5.6 / camera.aspect : 5.1;
    camera.updateProjectionMatrix();
  }

  // 0 when the section first peeks in from the bottom, 1 when it has scrolled off the top
  function scrollProgress() {
    const rect = section.getBoundingClientRect();
    const travelled = window.innerHeight - rect.top;
    return Math.min(Math.max(travelled / (rect.height + window.innerHeight), 0), 1);
  }

  const START_ANGLE = -0.6;
  const TURNS = 2.5;
  let angle = START_ANGLE + scrollProgress() * TURNS * Math.PI * 2;
  let visible = false;
  let frame = 0;

  function render(time) {
    const target = START_ANGLE + scrollProgress() * TURNS * Math.PI * 2;
    angle += (target - angle) * 0.12;
    headset.rotation.y = angle;
    headset.rotation.x = 0.2 + Math.sin(time / 1400) * 0.025;
    headset.position.y = Math.sin(time / 1100) * 0.03;
    renderer.render(scene, camera);
    frame = visible ? requestAnimationFrame(render) : 0;
  }

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(render);
  }).observe(section);

  resize();
  stage.classList.add('is-ready');
}

try {
  start();
} catch (error) {
  // No WebGL: the still image in the markup stays visible instead
  console.warn('3D headset unavailable', error);
}
