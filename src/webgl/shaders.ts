export const fullscreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/**
 * Final pass: wobbles the frame like boiling ink lines and adds chunky paper grain,
 * both re-seeded a few times per second.
 */
export const inkFragment = /* glsl */ `
  uniform sampler2D uScene;
  uniform vec2 uResolution;
  uniform float uStep;
  uniform float uJitterAmplitude;
  uniform float uJitterFrequency;
  uniform float uGrainBlock;
  uniform float uGrainAmount;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float aspect = uResolution.x / uResolution.y;
    vec2 seed = vec2(hash12(vec2(uStep, 0.37)), hash12(vec2(0.71, uStep))) * 512.0;

    vec2 p = vUv * vec2(aspect, 1.0) * uJitterFrequency + seed;
    vec2 jitter = vec2(valueNoise(p), valueNoise(p + 47.3)) - 0.5;
    vec2 uv = vUv + jitter * uJitterAmplitude * vec2(1.0 / aspect, 1.0);

    vec3 color = texture2D(uScene, uv).rgb;
    vec2 grainCell = floor(gl_FragCoord.xy / uGrainBlock);
    color += (hash12(grainCell * 1.31 + seed.yx) - 0.5) * uGrainAmount;

    gl_FragColor = vec4(color, 1.0);
  }
`
