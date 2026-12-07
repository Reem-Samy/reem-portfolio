/**
 * The Contact page's backdrop (reference: laboiteaslides.fr/contact, whose
 * page sits on slowly drifting folds of pale silk): folds of dark silk,
 * drawn by one full-screen fragment shader. The surface is a sum of a few
 * slow waves; its slope gives a normal, lit from the top left, so the folds
 * catch a dim sheen with a little of the brand orange in it.
 */

export const SILK_VERTEX = /* glsl */ `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`

export const SILK_FRAGMENT = /* glsl */ `#version 300 es
precision mediump float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uSheen;
uniform vec3 uGlow;
out vec4 outColour;

// Height of the silk at p (p in screen heights): three slow, crossing waves,
// the last one bent by the first so the folds curve.
float height(vec2 p, float t) {
  float a = sin(dot(p, vec2(0.82, 0.57)) * 2.1 + t * 0.9);
  float b = sin(dot(p, vec2(-0.45, 0.89)) * 3.3 - t * 0.6 + a * 0.8);
  float c = sin(dot(p, vec2(0.97, -0.24)) * 1.4 + t * 0.4 + b * 0.5);
  return a * 0.55 + b * 0.25 + c * 0.6;
}

void main() {
  vec2 p = gl_FragCoord.xy / uResolution.y;
  float t = uTime;
  float e = 0.004;
  float h = height(p, t);
  vec2 slope = vec2(height(p + vec2(e, 0.0), t) - h, height(p + vec2(0.0, e), t) - h) / e;
  vec3 normal = normalize(vec3(-slope * 0.22, 1.0));
  vec3 light = normalize(vec3(-0.55, 0.65, 0.55));
  float diffuse = max(dot(normal, light), 0.0);
  float sheen = pow(max(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0), 14.0);
  // Folds read lighter towards the top of the screen, as the reference's do.
  float lift = smoothstep(-0.2, 1.2, gl_FragCoord.y / uResolution.y);
  vec3 colour = uBase + uSheen * (diffuse * 0.35 + sheen * 0.9) * (0.55 + lift * 0.45);
  colour += uGlow * sheen * 0.35;
  outColour = vec4(colour, 1.0);
}`
