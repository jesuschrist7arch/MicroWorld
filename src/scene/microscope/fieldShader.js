// GLSL shader that draws the view down a microscope eyepiece.
//
// The slide is an endless, procedurally generated field measured in micrometres.
// For each pixel the shader looks up which organisms are nearby (using a grid
// and a hash, so the layout is random but repeatable), measures the distance to
// their outlines ("signed distance functions"), and shades the result:
//
//   bright-field: light passes through the sample; cells look slightly darker
//                 than the background, or coloured if stained.
//   dark-field:   only light scattered by the sample reaches the eye, so cell
//                 edges glow against black.
//
// Blur comes from real optics: the resolution limit of the objective plus
// defocus (see data/optics.js). Features smaller than the blur fade away, so
// bacteria really are hard to see at low power and viruses are invisible.

export const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2 uCenterPx;     // eyepiece centre, drawing-buffer pixels
  uniform float uFieldPx;     // eyepiece diameter, pixels
  uniform float uUmPerPx;     // micrometres per pixel
  uniform vec2 uPan;          // stage position, µm
  uniform float uBlur;        // optical blur half-width, µm
  uniform float uMinBlur;     // blur when perfectly focused, µm
  uniform float uDark;        // 0 = bright-field, 1 = dark-field
  uniform int uKind;          // which specimen
  uniform vec3 uStain;
  uniform float uStainStrength;
  uniform float uTime;
  uniform float uSeed;

  #define PI 3.14159265

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21) + uSeed);
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  vec2 hash2(vec2 p) {
    float a = hash(p);
    return vec2(a, hash(p + a + 17.1));
  }
  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, s, -s, c);
  }
  float sdCapsule(vec2 p, float halfLen, float r) {
    p.x = max(abs(p.x) - halfLen, 0.0);
    return length(p) - r;
  }
  float sdEllipse(vec2 p, vec2 ab) {
    return (length(p / ab) - 1.0) * min(ab.x, ab.y);
  }
  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
  }
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  // 1 inside a shape, 0 outside, softened by the current blur.
  float fill(float d, float w) {
    return 1.0 - smoothstep(-w, w, d);
  }

  // Everything the shading step needs to know about this pixel.
  float gD;        // distance to the nearest cell outline (µm, negative inside)
  float gAbsorb;   // extra darkness inside (e.g. nucleus); negative = lighter
  float gGreen;    // chlorophyll
  float gRed;      // eyespot pigment
  float gDetail;   // fine surface detail such as cilia
  float gSize;     // half-width of the cells, for fading tiny objects

  void bacteriaRods(vec2 p, float w) {
    float S = 5.0;
    vec2 base = floor(p / S);
    gSize = 0.35;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      if (hash(id + 3.1) > 0.4) continue;
      vec2 c = (id + 0.2 + 0.6 * hash2(id)) * S;
      vec2 q = rot(hash(id + 7.0) * 2.0 * PI) * (p - c);
      float halfLen = 0.55 + 0.45 * hash(id + 11.0);
      gD = min(gD, sdCapsule(q, halfLen, 0.35));
    }
  }

  void cocciClusters(vec2 p, float w) {
    float S = 4.5;
    vec2 base = floor(p / S);
    gSize = 0.5;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      if (hash(id + 3.1) > 0.6) continue;
      vec2 c = (id + 0.3 + 0.4 * hash2(id)) * S;
      int n = 3 + int(hash(id + 5.0) * 6.0);
      for (int k = 0; k < 8; k++) {
        if (k >= n) break;
        vec2 o = (hash2(id + float(k) * 1.37 + 0.5) - 0.5) * 1.7;
        float r = 0.45 + 0.08 * hash(id + float(k) * 2.1);
        gD = min(gD, length(p - c - o) - r);
      }
    }
  }

  void yeast(vec2 p, float w) {
    float S = 13.0;
    vec2 base = floor(p / S);
    gSize = 2.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      if (hash(id + 3.1) > 0.6) continue;
      vec2 c = (id + 0.3 + 0.4 * hash2(id)) * S;
      // tiny Brownian jiggle: the cells are alive but can't swim
      c += 0.12 * vec2(sin(uTime * 1.3 + hash(id) * 40.0), cos(uTime * 1.1 + hash(id) * 30.0));
      vec2 q = rot(hash(id + 7.0) * 2.0 * PI) * (p - c);
      float a = 2.2 + 0.9 * hash(id + 9.0);
      vec2 ab = vec2(a, a * 0.82);
      float d = sdEllipse(q, ab);
      if (hash(id + 13.0) < 0.45) {
        float rb = 0.8 + 0.9 * hash(id + 17.0);
        d = smin(d, length(q - vec2(a + rb * 0.55, 0.0)) - rb, 0.35);
      }
      if (d < gD) {
        gD = d;
        // vacuole: a lighter region inside the cell
        float vac = fill(length(q - vec2(-a * 0.15, a * 0.1)) - a * 0.42, w);
        gAbsorb = 0.25 - 0.45 * vac;
      }
    }
  }

  void paramecium(vec2 p, float w) {
    float S = 520.0;
    vec2 base = floor(p / S);
    gSize = 30.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      if (hash(id + 3.1) > 0.8) continue;
      vec2 home = (id + 0.35 + 0.3 * hash2(id)) * S;
      float speed = (0.12 + 0.12 * hash(id + 4.0)) * (hash(id + 6.0) < 0.5 ? -1.0 : 1.0);
      float ang = uTime * speed + hash(id + 8.0) * 2.0 * PI;
      vec2 c = home + 95.0 * vec2(cos(ang), sin(ang));
      float heading = ang + sign(speed) * PI * 0.5;
      vec2 q = rot(-heading) * (p - c); // into the organism's own frame: +x = forward
      // slipper shape: blunt front (+x), narrower tail
      float taper = mix(0.62, 1.0, smoothstep(-110.0, -10.0, q.x));
      float d = sdEllipse(vec2(q.x, q.y / taper), vec2(110.0, 30.0));
      d = max(d, -(length(q - vec2(15.0, 31.0)) - 11.0)); // oral groove
      if (d < gD) {
        gD = d;
        float nucleus = fill(sdEllipse(q - vec2(5.0, -2.0), vec2(22.0, 13.0)), w);
        float pulse = 0.55 + 0.45 * sin(uTime * 0.6 + hash(id) * 6.0);
        float cv = fill(length(q - vec2(62.0, 0.0)) - 7.0 * pulse, w) + fill(length(q - vec2(-58.0, 2.0)) - 7.0 * (1.0 - pulse), w);
        float grains = 0.5 + 0.5 * sin(q.x * 0.9 + sin(q.y * 1.3)) * sin(q.y * 0.8 + q.x * 0.2);
        float grainFade = exp(-w * w * 0.8);
        gAbsorb = 0.18 + 0.35 * nucleus - 0.4 * cv + 0.15 * grains * grainFade;
        // cilia: a fine fringe around the body, rippling in waves
        float band = (1.0 - smoothstep(0.0, 7.0, d)) * step(0.0, d);
        float stripes = 0.5 + 0.5 * sin(atan(q.y, q.x) * 110.0 - uTime * 9.0);
        gDetail = max(gDetail, band * (0.35 + 0.65 * stripes) * exp(-w * w * 0.15));
      }
    }
  }

  void chlamydomonas(vec2 p, float w) {
    float S = 45.0;
    vec2 base = floor(p / S);
    gSize = 4.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      if (hash(id + 3.1) > 0.5) continue;
      vec2 home = (id + 0.4 + 0.2 * hash2(id)) * S;
      float speed = (0.5 + 0.4 * hash(id + 4.0)) * (hash(id + 6.0) < 0.5 ? -1.0 : 1.0);
      float ang = uTime * speed + hash(id + 8.0) * 2.0 * PI;
      vec2 c = home + 8.0 * vec2(cos(ang), sin(ang));
      float heading = ang + sign(speed) * PI * 0.5;
      vec2 q = rot(-heading) * (p - c); // into the organism's own frame: +x = forward
      float d = sdEllipse(q, vec2(5.0, 4.2));
      // two flagella from the front, beating like a breaststroke
      float beat = 0.5 + 0.5 * sin(uTime * 9.0 + hash(id) * 6.0);
      float fl = 1e5;
      for (int s = 0; s < 2; s++) {
        float side = s == 0 ? 1.0 : -1.0;
        vec2 a0 = vec2(4.8, 0.5 * side);
        float th = mix(0.25, 2.2, beat);
        vec2 a1 = a0 + 4.5 * vec2(cos(th * 0.6), side * sin(th * 0.6));
        vec2 a2 = a1 + 4.5 * vec2(cos(th), side * sin(th));
        vec2 a3 = a2 + 3.5 * vec2(cos(th * 1.25), side * sin(th * 1.25));
        fl = min(fl, min(sdSegment(q, a0, a1), min(sdSegment(q, a1, a2), sdSegment(q, a2, a3))) - 0.13);
      }
      gDetail = max(gDetail, (1.0 - smoothstep(-w, w, fl)) * clamp(0.25 / w, 0.0, 1.0));
      if (d < gD) {
        gD = d;
        // cup-shaped chloroplast filling the back of the cell
        float cup = fill(d + 0.5, w) * (1.0 - fill(length(q - vec2(1.8, 0.0)) - 2.3, w));
        float pyrenoid = fill(length(q - vec2(-2.0, 0.0)) - 1.0, w);
        gGreen = cup;
        gAbsorb = 0.12 + 0.25 * pyrenoid;
        gRed = fill(length(q - vec2(0.8, 3.4)) - 0.55, w) * clamp(0.6 / w, 0.0, 1.0);
      }
    }
  }

  void main() {
    vec2 pp = gl_FragCoord.xy - uCenterPx;
    float r = length(pp) / (uFieldPx * 0.5);
    if (r > 1.02) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    float w = max(uBlur, uUmPerPx * 0.7);
    vec2 p = pp * uUmPerPx + uPan;

    gD = 1e5; gAbsorb = 0.0; gGreen = 0.0; gRed = 0.0; gDetail = 0.0; gSize = 1.0;
    if (uKind == 1) bacteriaRods(p, w);
    else if (uKind == 2) cocciClusters(p, w);
    else if (uKind == 3) yeast(p, w);
    else if (uKind == 4) paramecium(p, w);
    else if (uKind == 5) chlamydomonas(p, w);

    // Objects much smaller than the blur spread their light thinly and fade out.
    float visible = clamp(pow(gSize / w, 1.5), 0.0, 1.0);
    float cover = fill(gD, w) * visible;
    float edge = exp(-(gD * gD) / (w * w * 1.5)) * visible;
    float sharp = clamp(uMinBlur / w, 0.25, 1.0);

    // Bright-field
    vec3 lamp = vec3(1.0, 0.975, 0.93);
    vec3 stain = mix(vec3(1.0), uStain, uStainStrength);
    vec3 bf = lamp * mix(vec3(1.0), stain, cover);
    bf *= 1.0 - cover * (0.07 + 0.35 * gAbsorb);
    bf *= 1.0 - edge * 0.3 * sharp;
    bf = mix(bf, bf * vec3(0.42, 0.78, 0.35), gGreen * cover);
    bf = mix(bf, vec3(0.85, 0.28, 0.16), gRed * cover * 0.9);
    bf *= 1.0 - gDetail * 0.3 * visible;

    // Dark-field
    float scatter = edge * 0.95 * sharp + cover * 0.06 + max(gAbsorb, 0.0) * cover * 0.12 + gDetail * 0.55;
    vec3 tint = mix(vec3(0.88, 0.94, 1.0), vec3(0.62, 1.0, 0.6), gGreen * 0.6);
    vec3 df = vec3(0.012, 0.014, 0.018) + tint * scatter;
    df = mix(df, vec3(1.0, 0.38, 0.22), gRed * cover * 0.5);

    vec3 col = mix(bf, df, uDark);

    // Eyepiece: slight vignette and a soft circular edge.
    col *= 1.0 - 0.28 * smoothstep(0.5, 1.0, r);
    col *= 1.0 - smoothstep(0.985, 1.0, r);
    gl_FragColor = vec4(col, 1.0);
  }
`
