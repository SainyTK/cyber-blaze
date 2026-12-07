export const SPRITE_ATTRIBUTES = ['aPosition', 'aUv', 'aColor', 'aMisc', 'aRotation'];

export const SPRITE_VERTEX = `#version 300 es
precision highp float;
in vec2 aPosition;
in vec2 aUv;
in vec4 aColor;
in vec4 aMisc;
in vec2 aRotation;
uniform vec2 uViewSize;
uniform vec2 uCamera;
out vec2 vUv;
out vec4 vColor;
out vec4 vMisc;
out vec2 vRotation;
void main() {
  vec2 view = aPosition - uCamera;
  gl_Position = vec4(view.x / uViewSize.x * 2.0 - 1.0, 1.0 - view.y / uViewSize.y * 2.0, 0.0, 1.0);
  vUv = aUv;
  vColor = aColor;
  vMisc = aMisc;
  vRotation = aRotation;
}`;

export const GBUFFER_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAlbedo;
uniform sampler2D uNormal;
in vec2 vUv;
in vec4 vColor;
in vec4 vMisc;
in vec2 vRotation;
layout(location = 0) out vec4 outAlbedo;
layout(location = 1) out vec4 outNormal;
void main() {
  vec4 albedo = texture(uAlbedo, vUv);
  if (albedo.a < 0.5 || vColor.a < 0.5) {
    discard;
  }
  vec4 encoded = texture(uNormal, vUv);
  vec2 normal = encoded.rg * 2.0 - 1.0;
  normal.x *= vMisc.z * 2.0 - 1.0;
  normal = vec2(normal.x * vRotation.x + normal.y * vRotation.y, -normal.x * vRotation.y + normal.y * vRotation.x);
  float flash = vMisc.x;
  float emissive = min(1.0, encoded.b * vMisc.y * 2.0 + flash * 0.3);
  outAlbedo = vec4(mix(albedo.rgb * vColor.rgb, vec3(1.0), flash), 1.0);
  outNormal = vec4(normal * 0.5 + 0.5, emissive, 1.0);
}`;

export const FX_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAlbedo;
in vec2 vUv;
in vec4 vColor;
in vec4 vMisc;
out vec4 outColor;
void main() {
  vec4 texel = texture(uAlbedo, vUv);
  float intensity = vMisc.y * 2.8;
  vec3 color = mix(texel.rgb * vColor.rgb, vColor.rgb, vMisc.x) * intensity;
  float alpha = texel.a * vColor.a;
  outColor = vec4(color * alpha, alpha * vMisc.w);
}`;
