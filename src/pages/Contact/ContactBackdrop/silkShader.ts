export const SILK_VERTEX = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`

export const SILK_FRAGMENT = `#version 300 es
precision mediump float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uSheen;
uniform vec3 uGlow;
out vec4 outColour;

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
  float facing = max(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0);
  float sheen = pow(facing, 14.0);
  float broad = pow(facing, 3.0);
  float lift = smoothstep(-0.2, 1.2, gl_FragCoord.y / uResolution.y);
  vec3 colour = uBase + uSheen * (diffuse * 0.35 + sheen * 0.7) * (0.55 + lift * 0.45);
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 centre = vec2(0.74 + 0.1 * sin(t * 0.11), 0.3 + 0.08 * cos(t * 0.09));
  vec2 offset = (uv - centre) * vec2(1.0, 1.35);
  float wash = exp(-dot(offset, offset) * 1.6);
  colour += uGlow * wash * (0.028 + broad * 0.03);
  outColour = vec4(colour, 1.0);
}`
