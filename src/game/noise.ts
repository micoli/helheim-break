// For shaders: smooth and between 0 and 1.
export const NOISE = `
  float scatter(vec2 cell) {
    vec3 mixed = fract(vec3(cell.xyx) * 0.1031);
    mixed += dot(mixed, mixed.yzx + 33.33);
    return fract((mixed.x + mixed.y) * mixed.z);
  }
  float noise(vec2 at) {
    vec2 cell = floor(at);
    vec2 t = fract(at);
    t = t * t * (3.0 - 2.0 * t);
    return mix(mix(scatter(cell), scatter(cell + vec2(1.0, 0.0)), t.x), mix(scatter(cell + vec2(0.0, 1.0)), scatter(cell + 1.0), t.x), t.y);
  }`
