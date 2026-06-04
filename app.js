import * as THREE from "https://esm.sh/three@0.160.0";
import { OrbitControls } from "https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js";

// Scene, camera, renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.Fog(0x050505, 15, 40);

const camera = new THREE.PerspectiveCamera(
  75, innerWidth / innerHeight, 0.1, 1000,
);
camera.position.set(0, 2.5, 10);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("c"),
  antialias: true,
});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType("local-floor");

// lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.4);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(8, 10, 6);
dirLight.castShadow = true;

dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.left = -15;
dirLight.shadow.camera.right = 15;
dirLight.shadow.camera.top = 15;
dirLight.shadow.camera.bottom = -15;
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 30;


// texture pada object

const loader = new THREE.TextureLoader();
const sunTexture = loader.load("./textures/sun.png");
const earthTexture = loader.load("./textures/earth.jpg");
const marsTexture = loader.load("./textures/mars.jpg");
const venusTexture = loader.load("./textures/venus.jpg");
const merkuriusTexture = loader.load("./textures/merkurius.png");

// lantai
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.9,
    metalness: 0.1,
  }),
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.3;
floor.receiveShadow = true;
scene.add(floor, dirLight, ambient);

// 5 object

const objects = [];
// matahari
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 32),
  new THREE.MeshStandardMaterial({
    map: sunTexture,
    roughness: 0.5,
    metalness: 0.2,
  }),
);

sun.position.set(-6, 0, -5);
sun.castShadow = true;
sun.receiveShadow = true;

sun.userData.name = "Matahari";

scene.add(sun);
objects.push(sun);

// merkurius
const mercury = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 0.9, 0.9),

  new THREE.MeshStandardMaterial({
    map: merkuriusTexture,
    roughness: 0.5,
    metalness: 0.2,
  }),
);

mercury.position.set(-3, 0, -5);
mercury.castShadow = true;
mercury.receiveShadow = true;
mercury.userData.name = "Merkurius";
scene.add(mercury);
objects.push(mercury);

// venus
const venus = new THREE.Mesh(
  new THREE.CylinderGeometry(0.45, 0.45, 1, 32),

  new THREE.MeshStandardMaterial({
    map: venusTexture,
    roughness: 0.5,
    metalness: 0.2,
  }),
);

venus.position.set(0, 0, -5);
venus.castShadow = true;
venus.receiveShadow = true;
venus.userData.name = "Venus";
scene.add(venus);
objects.push(venus);

//bumi
const earth = new THREE.Mesh(
  new THREE.TorusGeometry(0.5, 0.2, 16, 60),

  new THREE.MeshStandardMaterial({
    map: earthTexture,
    roughness: 0.5,
    metalness: 0.2,
  }),
);

earth.position.set(3, 0, -5);
earth.castShadow = true;
earth.receiveShadow = true;
earth.userData.name = "Bumi";
scene.add(earth);
objects.push(earth);

// mars

const mars = new THREE.Mesh(
  new THREE.ConeGeometry(0.55, 1.1, 32),

  new THREE.MeshStandardMaterial({
    map: marsTexture,
    roughness: 0.5,
    metalness: 0.2,
  }),
);

mars.position.set(6, 0, -5);
mars.castShadow = true;
mars.receiveShadow = true;
mars.userData.name = "Mars";
scene.add(mars);
objects.push(mars);

// orbitcontrols

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 5;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 2;

// raycasting

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let selected = null;
let hovered = null;
window.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
});


window.addEventListener("mousemove", () => {
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(objects);

  if (hovered && hovered !== selected) {
    hovered.scale.setScalar(1);
    hovered.material.emissive.setHex(0x000000);
  }
  hovered = null;
  if (hits.length > 0) {
    hovered = hits[0].object;
    if (hovered !== selected) {
      hovered.scale.setScalar(1.1);
      hovered.material.emissive.setHex(0x222222);
    }
  }
});
window.addEventListener("click", () => {
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(objects);
  if (selected) {
    selected.scale.setScalar(1);
    selected.material.emissive.setHex(0x000000);
    selected = null;
  }
  if (hits.length > 0) {
    selected = hits[0].object;
    selected.scale.setScalar(1.3);
    selected.material.emissive.setHex(0x444400);
    document.getElementById("info").innerHTML =
      "<b>" + selected.userData.name + "</b>";
  }
});

// animation loop

renderer.setAnimationLoop(() => {
  sun.rotation.y += 0.005;
  mercury.rotation.y += 0.005;
  venus.rotation.y += 0.005;
  earth.rotation.y += 0.005;
  mars.rotation.y += 0.005;

  controls.update();
  renderer.render(scene, camera);
});

// webxr

const vrBtn = document.getElementById("vrBtn");
async function checkXRSupport() {
  // Browser tidak support WebXR
  if (!("xr" in navigator)) {
    vrBtn.innerText = "WebXR Tidak Ada";
    vrBtn.disabled = true;
    return;
  }
  // Cek apakah immersive-vr tersedia
  const ok = await navigator.xr.isSessionSupported("immersive-vr");
  if (!ok) {
    vrBtn.innerText = "VR Tidak Didukung";
    vrBtn.disabled = true;
    return;
  }
  vrBtn.disabled = false;
  vrBtn.innerText = "Masuk VR";
}

vrBtn.addEventListener("click", async () => {
  try {
    const session = await navigator.xr.requestSession(
      "immersive-vr",
      {
        optionalFeatures: ["local-floor"],
      },
    );
    await renderer.xr.setSession(session);
    vrBtn.innerText = "VR Aktif";
    session.addEventListener("end", () => {
      vrBtn.innerText = "Masuk VR";
    });
  } catch (e) {
    console.error(e);
  }
});

checkXRSupport();
