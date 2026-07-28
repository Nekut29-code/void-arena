/**
 * MagicRings — vanilla port of React Bits MagicRings (Three.js shader).
 * Full-page background for VOID Arena.
 */
(function (global) {
  "use strict";

  const vertexShader = `
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

  const fragmentShader = `
precision highp float;

uniform float uTime, uAttenuation, uLineThickness;
uniform float uBaseRadius, uRadiusStep, uScaleRate;
uniform float uOpacity, uNoiseAmount, uRotation, uRingGap;
uniform float uFadeIn, uFadeOut;
uniform float uMouseInfluence, uHoverAmount, uHoverScale, uParallax, uBurst;
uniform vec2 uResolution, uMouse;
uniform vec3 uColor, uColorTwo;
uniform int uRingCount;

const float HP = 1.5707963;
const float CYCLE = 3.45;

float fade(float t) {
  return t < uFadeIn ? smoothstep(0.0, uFadeIn, t) : 1.0 - smoothstep(uFadeOut, CYCLE - 0.2, t);
}

float ring(vec2 p, float ri, float cut, float t0, float px) {
  float t = mod(uTime + t0, CYCLE);
  float r = ri + t / CYCLE * uScaleRate;
  float d = abs(length(p) - r);
  float a = atan(abs(p.y), abs(p.x)) / HP;
  float th = max(1.0 - a, 0.5) * px * uLineThickness;
  float h = (1.0 - smoothstep(th, th * 1.5, d)) + 1.0;
  d += pow(cut * a, 3.0) * r;
  return h * exp(-uAttenuation * d) * fade(t);
}

void main() {
  float px = 1.0 / min(uResolution.x, uResolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) * px;
  float cr = cos(uRotation), sr = sin(uRotation);
  p = mat2(cr, -sr, sr, cr) * p;
  p -= uMouse * uMouseInfluence;
  float sc = mix(1.0, uHoverScale, uHoverAmount) + uBurst * 0.3;
  p /= sc;
  vec3 c = vec3(0.0);
  float rcf = max(float(uRingCount) - 1.0, 1.0);
  for (int i = 0; i < 10; i++) {
    if (i >= uRingCount) break;
    float fi = float(i);
    vec2 pr = p - fi * uParallax * uMouse;
    vec3 rc = mix(uColor, uColorTwo, fi / rcf);
    c = mix(c, rc, vec3(ring(pr, uBaseRadius + fi * uRadiusStep, pow(uRingGap, fi), i == 0 ? 0.0 : 2.95 * fi, px)));
  }
  c *= 1.0 + uBurst * 2.0;
  float n = fract(sin(dot(gl_FragCoord.xy + uTime * 100.0, vec2(12.9898, 78.233))) * 43758.5453);
  c += (n - 0.5) * uNoiseAmount;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)) * uOpacity);
}
`;

  const DEFAULTS = {
    color: "#8B5CF6",
    colorTwo: "#06B6D4",
    speed: 1,
    ringCount: 6,
    attenuation: 10,
    lineThickness: 2,
    baseRadius: 0.35,
    radiusStep: 0.1,
    scaleRate: 0.1,
    opacity: 1,
    blur: 0,
    noiseAmount: 0.1,
    rotation: 0,
    ringGap: 1.5,
    fadeIn: 0.7,
    fadeOut: 0.5,
    followMouse: true,
    mouseInfluence: 0.18,
    hoverScale: 1.08,
    parallax: 0.04,
    clickBurst: false,
  };

  /**
   * @param {HTMLElement} mount
   * @param {Partial<typeof DEFAULTS>} options
   */
  function createMagicRings(mount, options) {
    if (!mount || typeof THREE === "undefined") {
      console.warn("[MagicRings] THREE or mount missing");
      return null;
    }

    const props = Object.assign({}, DEFAULTS, options || {});

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch (err) {
      console.warn("[MagicRings] WebGL unavailable", err);
      return null;
    }

    // WebGL2 preferred (as in original); fall back if only WebGL1
    const isWebGL2 =
      typeof renderer.capabilities?.isWebGL2 === "boolean"
        ? renderer.capabilities.isWebGL2
        : true;

    if (!isWebGL2) {
      // Still try — shader is mostly ES 1.0 compatible; if it fails, dispose later
    }

    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "magic-rings-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);

    if (props.blur > 0) {
      mount.style.filter = `blur(${props.blur}px)`;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
    camera.position.z = 1;

    const uniforms = {
      uTime: { value: 0 },
      uAttenuation: { value: 0 },
      uResolution: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Color() },
      uColorTwo: { value: new THREE.Color() },
      uLineThickness: { value: 0 },
      uBaseRadius: { value: 0 },
      uRadiusStep: { value: 0 },
      uScaleRate: { value: 0 },
      uRingCount: { value: 0 },
      uOpacity: { value: 1 },
      uNoiseAmount: { value: 0 },
      uRotation: { value: 0 },
      uRingGap: { value: 1.6 },
      uFadeIn: { value: 0.5 },
      uFadeOut: { value: 0.75 },
      uMouse: { value: new THREE.Vector2() },
      uMouseInfluence: { value: 0 },
      uHoverAmount: { value: 0 },
      uHoverScale: { value: 1 },
      uParallax: { value: 0 },
      uBurst: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    scene.add(quad);

    const mouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };
    let hoverAmount = 0;
    let isHovered = false;
    let burst = 0;
    let visible = true;
    let paused = false;
    let frameId = 0;
    let running = true;

    function resize() {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(dpr);
      uniforms.uResolution.value.set(w * dpr, h * dpr);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
    }

    resize();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resize())
        : null;
    if (ro) ro.observe(mount);
    window.addEventListener("resize", resize);

    // Window-level mouse so rings work even with pointer-events: none on bg
    function onPointerMove(e) {
      if (!visible || paused) return;
      const rect = mount.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      mouse.x = (e.clientX - rect.left) / rect.width - 0.5;
      mouse.y = -((e.clientY - rect.top) / rect.height - 0.5);
      isHovered = true;
    }

    function onPointerLeave() {
      isHovered = false;
      // ease back to center gradually via hoverAmount + mouse damp
    }

    function onClick() {
      if (props.clickBurst && visible && !paused) burst = 1;
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    if (props.clickBurst) {
      mount.addEventListener("click", onClick);
    }

    function animate(t) {
      if (!running) return;
      frameId = requestAnimationFrame(animate);

      if (paused || !visible) return;

      smoothMouse.x += (mouse.x - smoothMouse.x) * 0.08;
      smoothMouse.y += (mouse.y - smoothMouse.y) * 0.08;
      hoverAmount += ((isHovered ? 1 : 0) - hoverAmount) * 0.08;
      burst *= 0.95;
      if (burst < 0.001) burst = 0;

      // gently return mouse to center when not hovering
      if (!isHovered) {
        mouse.x *= 0.96;
        mouse.y *= 0.96;
      }

      uniforms.uTime.value = t * 0.001 * props.speed;
      uniforms.uAttenuation.value = props.attenuation;
      uniforms.uColor.value.set(props.color);
      uniforms.uColorTwo.value.set(props.colorTwo);
      uniforms.uLineThickness.value = props.lineThickness;
      uniforms.uBaseRadius.value = props.baseRadius;
      uniforms.uRadiusStep.value = props.radiusStep;
      uniforms.uScaleRate.value = props.scaleRate;
      uniforms.uRingCount.value = props.ringCount;
      uniforms.uOpacity.value = props.opacity;
      uniforms.uNoiseAmount.value = props.noiseAmount;
      uniforms.uRotation.value = (props.rotation * Math.PI) / 180;
      uniforms.uRingGap.value = props.ringGap;
      uniforms.uFadeIn.value = props.fadeIn;
      uniforms.uFadeOut.value = props.fadeOut;
      uniforms.uMouse.value.set(smoothMouse.x, smoothMouse.y);
      uniforms.uMouseInfluence.value = props.followMouse
        ? props.mouseInfluence
        : 0;
      uniforms.uHoverAmount.value = hoverAmount;
      uniforms.uHoverScale.value = props.hoverScale;
      uniforms.uParallax.value = props.parallax;
      uniforms.uBurst.value = props.clickBurst ? burst : 0;

      renderer.render(scene, camera);
    }

    frameId = requestAnimationFrame(animate);

    return {
      /** Show / hide rings (opacity + pause render when hidden) */
      setVisible(next) {
        visible = Boolean(next);
        mount.classList.toggle("is-hidden", !visible);
        mount.setAttribute("aria-hidden", String(!visible));
        if (!visible) {
          // clear last frame to pure transparent
          renderer.setClearColor(0x000000, 0);
          renderer.clear();
        }
      },
      setPaused(next) {
        paused = Boolean(next);
      },
      updateProps(partial) {
        Object.assign(props, partial);
        if (typeof partial.blur === "number") {
          mount.style.filter =
            partial.blur > 0 ? `blur(${partial.blur}px)` : "";
        }
      },
      resize,
      destroy() {
        running = false;
        cancelAnimationFrame(frameId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("blur", onPointerLeave);
        if (props.clickBurst) mount.removeEventListener("click", onClick);
        if (ro) ro.disconnect();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
        material.dispose();
        quad.geometry.dispose();
        renderer.dispose();
      },
    };
  }

  global.createMagicRings = createMagicRings;
})(typeof window !== "undefined" ? window : globalThis);
