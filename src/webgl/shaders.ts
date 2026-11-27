export const fullscreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/**
 * Final pass: lays the scene over a dithered sky wallpaper, then runs it through an old CRT:
 * colour fringing, scanlines, a rolling refresh bar, vignette and grain.
 */
export const crtFragment = /* glsl */ `
  uniform sampler2D uScene;
  uniform vec2 uResolution;
  uniform float uDpr;
  uniform float uTime;
  uniform float uStep;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyBottom;
  uniform float uDitherBlock;
  uniform float uDitherLevels;
  uniform float uScanline;
  uniform float uScanlinePx;
  uniform float uVignette;
  uniform float uAberration;
  uniform float uRoll;
  uniform float uGrainBlock;
  uniform float uGrainAmount;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float bayer2(vec2 a) {
    a = floor(a);
    return fract(dot(a, vec2(0.5, a.y * 0.75)));
  }

  float bayer4(vec2 a) {
    return bayer2(0.5 * a) * 0.25 + bayer2(a);
  }

  vec3 sky(vec2 uv) {
    vec3 color = mix(uSkyBottom, uSkyTop, smoothstep(0.0, 1.0, uv.y));
    float threshold = bayer4(gl_FragCoord.xy / uDitherBlock) - 0.5;
    return floor(color * uDitherLevels + 0.5 + threshold) / uDitherLevels;
  }

  void main() {
    vec2 fromCentre = vUv - 0.5;
    vec2 fringe = fromCentre * 2.0 * uAberration / uResolution;
    vec4 red = texture2D(uScene, vUv + fringe);
    vec4 green = texture2D(uScene, vUv);
    vec4 blue = texture2D(uScene, vUv - fringe);

    // The scene target is premultiplied: lay each channel over the wallpaper.
    vec3 wall = sky(vUv);
    vec3 color = vec3(
      red.r + wall.r * (1.0 - red.a),
      green.g + wall.g * (1.0 - green.a),
      blue.b + wall.b * (1.0 - blue.a)
    );

    float line = step(0.5, fract(gl_FragCoord.y / (uScanlinePx * uDpr)));
    color *= 1.0 - uScanline * line;

    float roll = fract(vUv.y + uTime * 0.07);
    color += uRoll * smoothstep(0.0, 0.08, roll) * smoothstep(0.16, 0.08, roll);

    color *= 1.0 - uVignette * pow(clamp(length(fromCentre) * 1.35, 0.0, 1.0), 2.6);

    vec2 seed = vec2(hash12(vec2(uStep, 0.37)), hash12(vec2(0.71, uStep))) * 512.0;
    vec2 grainCell = floor(gl_FragCoord.xy / uGrainBlock);
    color += (hash12(grainCell * 1.31 + seed) - 0.5) * uGrainAmount;

    gl_FragColor = vec4(color, 1.0);
  }
`
