export const SCREEN_ATTRIBUTES = ['aPosition'];

export const SCREEN_VERTEX = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

export const MAX_LIGHTS = 24;
export const MAX_FOG_LIGHTS = 10;

export const BACKGROUND_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uLayer;
uniform vec4 uRect;
uniform vec4 uTint;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 uv = vec2(uRect.x + vUv.x * uRect.z, uRect.y + (1.0 - vUv.y) * uRect.w);
  vec4 texel = texture(uLayer, uv);
  float inside = step(0.0, uv.y) * step(uv.y, 1.0);
  outColor = vec4(texel.rgb * uTint.rgb, texel.a * uTint.a * inside);
}`;

export const FOG_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uNoise;
uniform vec2 uViewSize;
uniform vec3 uFogColor;
uniform float uDensity;
uniform vec2 uScroll;
uniform vec2 uBand;
uniform int uLightCount;
uniform vec4 uLightPosRadius[${MAX_FOG_LIGHTS}];
uniform vec4 uLightColor[${MAX_FOG_LIGHTS}];
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 frag = vec2(vUv.x, 1.0 - vUv.y) * uViewSize;
  float noiseA = texture(uNoise, (frag + uScroll) / 256.0).r;
  float noiseB = texture(uNoise, (frag * 0.5 - uScroll * 0.6) / 256.0 + 0.37).r;
  float band = smoothstep(uBand.x, uBand.y, frag.y / uViewSize.y);
  float amount = clamp(uDensity * band * (0.55 + 0.45 * noiseA) * (0.7 + 0.6 * noiseB), 0.0, 0.92);
  vec3 scatter = vec3(0.0);
  for (int i = 0; i < ${MAX_FOG_LIGHTS}; i++) {
    if (i >= uLightCount) {
      break;
    }
    vec4 light = uLightPosRadius[i];
    float reach = light.w * 1.7;
    float falloff = clamp(1.0 - length(light.xy - frag) / reach, 0.0, 1.0);
    scatter += uLightColor[i].rgb * falloff * falloff;
  }
  vec3 color = uFogColor + scatter * 0.55;
  outColor = vec4(color, amount);
}`;

export const LIGHTING_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAlbedo;
uniform sampler2D uNormal;
uniform sampler2D uBackground;
uniform vec2 uViewSize;
uniform vec3 uAmbient;
uniform vec3 uKeyColor;
uniform vec3 uKeyDirection;
uniform float uBackgroundLight;
uniform float uDarkness;
uniform int uLightCount;
uniform vec4 uLightPosRadius[${MAX_LIGHTS}];
uniform vec4 uLightColor[${MAX_LIGHTS}];
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 albedo = texture(uAlbedo, vUv);
  vec4 encoded = texture(uNormal, vUv);
  vec3 background = texture(uBackground, vUv).rgb;
  vec2 frag = vec2(vUv.x, 1.0 - vUv.y) * uViewSize;
  vec2 tilt = encoded.rg * 2.0 - 1.0;
  vec3 normal = normalize(vec3(tilt, sqrt(max(0.04, 1.0 - dot(tilt, tilt)))));
  vec3 shaded = vec3(0.0);
  vec3 flatLight = vec3(0.0);
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= uLightCount) {
      break;
    }
    vec4 light = uLightPosRadius[i];
    vec2 offset = light.xy - frag;
    float falloff = clamp(1.0 - length(offset) / light.w, 0.0, 1.0);
    falloff *= falloff;
    vec3 direction = normalize(vec3(offset.x, -offset.y, light.z));
    float facing = max(dot(normal, direction), 0.0);
    shaded += uLightColor[i].rgb * falloff * (0.25 + 1.05 * facing);
    flatLight += uLightColor[i].rgb * falloff;
  }
  float key = max(dot(normal, uKeyDirection), 0.0);
  vec3 ambient = uAmbient * (1.0 - uDarkness);
  vec3 total = ambient + uKeyColor * key * (1.0 - uDarkness) + shaded;
  total = total / (1.0 + 0.3 * max(total - 1.0, 0.0));
  vec3 lit = albedo.rgb * total;
  lit += albedo.rgb * encoded.b * 1.5;
  vec3 back = background * (1.0 - uDarkness * 0.85) + background * flatLight * uBackgroundLight;
  outColor = vec4(mix(back, lit, albedo.a), 1.0);
}`;

export const BLOOM_EXTRACT_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform float uThreshold;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec3 color = texture(uSource, vUv).rgb;
  float brightness = max(color.r, max(color.g, color.b));
  float soft = clamp((brightness - uThreshold) / max(brightness, 0.0001), 0.0, 1.0);
  outColor = vec4(color * soft, 1.0);
}`;

export const BLUR_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec3 sum = texture(uSource, vUv).rgb * 0.227027;
  sum += texture(uSource, vUv + uStep * 1.384615).rgb * 0.316216;
  sum += texture(uSource, vUv - uStep * 1.384615).rgb * 0.316216;
  sum += texture(uSource, vUv + uStep * 3.230769).rgb * 0.070270;
  sum += texture(uSource, vUv - uStep * 3.230769).rgb * 0.070270;
  outColor = vec4(sum, 1.0);
}`;

export const COMPOSITE_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloomNear;
uniform sampler2D uBloomFar;
uniform vec2 uSourceSize;
uniform vec2 uOutputSize;
uniform float uTime;
uniform float uCrt;
uniform float uBloom;
uniform float uDrain;
uniform float uFlash;
uniform vec3 uFlashColor;
in vec2 vUv;
out vec4 outColor;

vec3 sharpSample(vec2 uv) {
  vec2 texel = uv * uSourceSize;
  vec2 scale = max(uOutputSize / uSourceSize, vec2(1.0));
  vec2 cell = floor(texel);
  vec2 offset = fract(texel) - 0.5;
  vec2 region = 0.5 - 0.5 / scale;
  vec2 blend = (offset - clamp(offset, -region, region)) * scale + 0.5;
  return texture(uScene, (cell + blend) / uSourceSize).rgb;
}

float hash(vec2 point) {
  vec3 mixed = fract(vec3(point.xyx) * 0.1031);
  mixed += dot(mixed, mixed.yzx + 33.33);
  return fract((mixed.x + mixed.y) * mixed.z);
}

void main() {
  vec2 centered = vUv - 0.5;
  float edge = dot(centered, centered);
  vec2 spread = centered * edge * uCrt * (3.2 / uOutputSize.x) * 2.0;
  vec3 color;
  color.r = sharpSample(vUv + spread).r;
  color.g = sharpSample(vUv).g;
  color.b = sharpSample(vUv - spread).b;
  vec3 bloom = texture(uBloomNear, vUv).rgb * 0.46 + texture(uBloomFar, vUv).rgb * 0.36;
  color += bloom * uBloom;
  color = color / (1.0 + max(color - 1.0, 0.0) * 0.6);
  float row = fract(vUv.y * uSourceSize.y);
  float scan = 1.0 - uCrt * 0.16 * smoothstep(0.55, 1.0, row);
  float column = fract(vUv.x * uSourceSize.x);
  float grille = 1.0 - uCrt * 0.05 * smoothstep(0.7, 1.0, column);
  color *= scan * grille;
  float vignette = 1.0 - uCrt * 0.55 * smoothstep(0.18, 0.62, edge);
  color *= vignette;
  float grain = hash(vUv * uOutputSize + fract(uTime) * 91.7) - 0.5;
  color += grain * 0.022 * uCrt;
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  vec3 cold = vec3(luminance * 0.42, luminance * 0.62, luminance * 0.95);
  color = mix(color, cold, uDrain);
  color = mix(color, uFlashColor, uFlash);
  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;
