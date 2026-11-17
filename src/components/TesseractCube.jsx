import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const reference = "/assets/tesaract_final.jpg";

export default function TesseractCube() {
  const mount = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = mount.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFallback(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0, 7.4);
    const artifact = new THREE.Group();
    artifact.rotation.set(0.34, -0.62, -0.035);
    scene.add(artifact);

    // Map crystal-only quadrilaterals from the new reference onto all six 3D faces.
    // UV corners follow the photographed face boundaries in the original asset.
    let disposed = false;
    const texture = new THREE.TextureLoader().load(reference, undefined, undefined, () => {
      if (!disposed) setFallback(true);
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const uniforms = { reference: { value: texture }, time: { value: 0 } };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec2 faceUV;
        varying vec3 faceNormal;
        void main() {
          faceUV = uv;
          faceNormal = normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D reference;
        uniform float time;
        varying vec2 faceUV;
        varying vec3 faceNormal;
        vec2 facePoint(vec2 uv, vec2 tl, vec2 tr, vec2 bl, vec2 br) {
          return mix(mix(bl, br, uv.x), mix(tl, tr, uv.x), uv.y);
        }
        void main() {
          vec2 uv = faceUV;
          vec2 imageUV;
          if (abs(faceNormal.x) > 0.5) {
            imageUV = facePoint(uv, vec2(.500,.515), vec2(.787,.730), vec2(.500,.070), vec2(.773,.300));
          } else {
            imageUV = facePoint(uv, vec2(.205,.730), vec2(.500,.515), vec2(.220,.300), vec2(.500,.070));
          }
          vec3 crystal = texture2D(reference, imageUV).rgb;
          // Use the new image's actual upper face on the cube's top and bottom.
          if (abs(faceNormal.y) > 0.5) {
            imageUV = facePoint(uv, vec2(.500,.940), vec2(.787,.730), vec2(.205,.730), vec2(.500,.515));
            crystal = texture2D(reference, imageUV).rgb;
          }
          float core = exp(-length((uv - .5) * vec2(1.0, .85)) * 5.0);
          float pulse = .5 + .5 * sin(time * .65 + uv.y * 2.0);
          crystal *= .94 + .06 * pulse;
          crystal += vec3(.045, .14, .18) * core * (.7 + .3 * pulse);
          // Thin icy seams, rather than a neon wireframe.
          float edge = min(min(uv.x, 1.0-uv.x), min(uv.y, 1.0-uv.y));
          crystal = mix(crystal * 1.05, crystal, smoothstep(.0,.035,edge));
          gl_FragColor = vec4(crystal, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const geometry = new RoundedBoxGeometry(2.25, 2.25, 2.25, 5, 0.075);
    artifact.add(new THREE.Mesh(geometry, material));

    // A soft optical bloom sits behind the solid crystal, never over its detail.
    const glowGeometry = new THREE.PlaneGeometry(8.4, 8.4);
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: { time: uniforms.time },
      transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform float time; varying vec2 vUv; void main(){float d=length(vUv-.5);float pulse=.85+.15*sin(time*1.4);float a=exp(-d*d*18.)*.78*pulse*(1.0-smoothstep(.22,.5,d));gl_FragColor=vec4(.04,.65,1.,a);}`,
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.z = -1.8;
    scene.add(glow);

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false, dragging = false, lastX = 0, lastY = 0;
    let targetX = .34, targetY = -.62, frame;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(host);
    const resize = new ResizeObserver(() => {
      const width = Math.max(host.clientWidth, 1), height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resize.observe(host);
    const down = e => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      host.focus({ preventScroll: true });
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      host.setPointerCapture(e.pointerId);
    };
    const move = e => {
      if (!dragging) return;
      targetY += (e.clientX - lastX) * .007;
      targetX += (e.clientY - lastY) * .007;
      lastX = e.clientX; lastY = e.clientY;
    };
    const up = () => { dragging = false; };
    const key = e => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      targetY += e.key === 'ArrowLeft' ? -.15 : e.key === 'ArrowRight' ? .15 : 0;
      targetX += e.key === 'ArrowUp' ? -.15 : e.key === 'ArrowDown' ? .15 : 0;
    };
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', up);
    host.addEventListener('lostpointercapture', up);
    host.addEventListener('keydown', key);
    let lastTime;
    const animate = now => {
      frame = requestAnimationFrame(animate);
      const delta = lastTime === undefined ? 0 : Math.min((now - lastTime) / 1000, .05);
      lastTime = now;
      if (!visible || document.hidden) return;
      if (!reducedMotion) {
        uniforms.time.value += delta;
        artifact.position.y = Math.sin(uniforms.time.value * .7) * .045;
      }
      // Keep the reference's three-quarter silhouette until the visitor rotates it.
      artifact.rotation.x += (targetX - artifact.rotation.x) * .12;
      artifact.rotation.y += (targetY - artifact.rotation.y) * .12;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect(); resize.disconnect();
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up);
      host.removeEventListener('pointercancel', up);
      host.removeEventListener('lostpointercapture', up);
      host.removeEventListener('keydown', key);
      geometry.dispose(); material.dispose(); texture.dispose();
      glowGeometry.dispose(); glowMaterial.dispose(); renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className={`tesseract-canvas-container${fallback ? ' reference-fallback' : ''}`} tabIndex={0} role="img" aria-label="Cyan crystal Tesseract matching the supplied reference. Drag or use arrow keys to rotate.">
    {fallback && <img src={reference} alt="The supplied cyan crystal Tesseract" />}
  </div>;
}
