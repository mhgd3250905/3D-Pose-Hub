
float sq(float x) { return x * x; }
float eh21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float evn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(eh21(i), eh21(i + vec2(1.0, 0.0)), f.x),
    mix(eh21(i + vec2(0.0, 1.0)), eh21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
#ifndef ART_STYLE
#define ART_STYLE 0
#endif
float efbm2(vec2 p) {
  return 0.65 * evn2(p) + 0.35 * evn2(p * 2.09 + vec2(11.3, 6.7));
}
#if ART_STYLE > 0
vec3 esat(vec3 c, float k) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return clamp(mix(vec3(l), c, k), 0.0, 1.0);
}
#if ART_STYLE == 3 || ART_STYLE == 4
float ehatch(vec2 sp, float ang, float period, float wob, float fill) {
  float u = (sp.x * cos(ang) + sp.y * sin(ang)) / period + wob;
  float d = abs(fract(u) - 0.5) * 2.0;
  float fw = max(fwidth(u) * 1.4, 0.08);
  return 1.0 - smoothstep(fill - fw, fill + fw, d);
}
#endif
#endif
vec3 stylizeEnv(vec3 col, vec2 paintUv, float distFade, float shAmt, float isDark) {
  #if ART_STYLE == 0
    return clamp(col, 0.0, 1.0);
  #else
  vec2 sp = gl_FragCoord.xy;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float pLum = sqrt(max(lum, 0.0));

  #if ART_STYLE == 1
    // 1: 新海诚剧场版日漫
    col = esat(col, 1.28);
    vec3 coolLift = mix(vec3(0.78, 0.88, 1.22), vec3(1.10, 1.02, 0.92), smoothstep(0.35, 0.86, pLum));
    return clamp(col * coolLift, 0.0, 1.0);
  #elif ART_STYLE == 2
    // 2: 日系手绘插画（参考图3 — 清透温润奶白画纸 + 克制淡雅插画背景 + 极简手绘接地线条）
    vec3 cream = isDark > 0.5 ? vec3(0.065, 0.068, 0.095) : vec3(0.962, 0.928, 0.868);
    vec3 muted = esat(col, 0.52) * vec3(1.03, 1.00, 0.96);
    vec3 res = mix(cream, muted, isDark > 0.5 ? 0.76 : mix(0.40, 0.10, distFade));
    if (shAmt > 0.01) {
      float flatSh = smoothstep(0.12, 0.45, shAmt);
      res = mix(res, res * vec3(0.80, 0.78, 0.85), flatSh * 0.48);
      // 脚手落地接触处几根干脆的水平手绘接地细线（呼应图3鞋底手绘线！）
      float contact = smoothstep(0.36, 0.72, shAmt);
      float hLine = 1.0 - smoothstep(0.07, 0.20, abs(fract(sp.y * 0.20 + (evn2(paintUv * 3.2) - 0.5) * 0.45) - 0.5) * 2.0);
      res = mix(res, vec3(0.018, 0.014, 0.012), contact * hLine * 0.72);
    }
    return clamp(res, 0.0, 1.0);
  #elif ART_STYLE == 3
    // 3: 钢笔速写（参考图1 — 极致洁净纯白素描纸 + 有机松弛收锋的手绘落地斜排线！）
    float grain = evn2(sp * 0.36) * 0.6 + evn2(sp * 0.92) * 0.4;
    float wob = (efbm2(paintUv * 2.2) - 0.5) * 1.45;
    vec3 paper = vec3(0.985, 0.982, 0.974) * (0.988 + 0.022 * grain);
    vec3 ink = vec3(0.016, 0.016, 0.022);
    vec3 lightStroke = vec3(0.16, 0.16, 0.18);
    if (isDark > 0.5) {
      float spotLit = smoothstep(0.24, 0.58, pLum);
      float h1 = ehatch(sp, 0.91, 5.8, wob, 0.16);
      vec3 noir = mix(vec3(0.012, 0.012, 0.018), paper, spotLit);
      noir = mix(noir, lightStroke, shAmt * h1 * 0.85);
      return clamp(noir, 0.0, 1.0);
    }
    // 纯净白纸速写本：只保留极淡的建筑结构线暗示，绝不发灰
    float archContrast = smoothstep(0.18, 0.90, pLum);
    vec3 res = mix(paper * 0.84, paper, mix(0.72, 1.0, archContrast));
    res = mix(res, paper, distFade * 0.88);
    // 舞者落地投影：图1滑板底部同款松弛斜横扫线（集中在脚下接地处自然散开，绝不拉成整齐斑马光束！）
    if (shAmt > 0.01) {
      float rag = efbm2(paintUv * 2.8 + vec2(4.2, 7.8));
      float breakN = evn2(paintUv * 5.2 + vec2(1.7, 9.3));
      float nearContact = smoothstep(0.16, 0.56, shAmt + (rag - 0.5) * 0.26);
      float h1 = ehatch(sp, 0.42, 5.8, wob * 1.15, 0.14) * nearContact * smoothstep(0.20, 0.68, rag * 0.62 + breakN * 0.38);
      float h2 = ehatch(sp, 0.92, 6.4, -wob * 0.85, 0.13) * smoothstep(0.40, 0.74, shAmt) * smoothstep(0.24, 0.72, breakN);
      res = mix(res, lightStroke, h1 * 0.72);
      res = mix(res, ink, h2 * 0.74);
    }
    return clamp(res, 0.0, 1.0);
  #elif ART_STYLE == 4
    // 4: 学院派色纸炭笔素描
    float tooth = evn2(sp * 0.40) * 0.56 + evn2(sp * 1.02) * 0.44;
    float laid = 0.5 + 0.5 * sin(sp.y * 0.95 + (tooth - 0.5) * 1.1);
    float smudge = efbm2(paintUv * 0.85);
    vec3 tonedPaper = (isDark > 0.5 ? vec3(0.055, 0.050, 0.054) : vec3(0.48, 0.41, 0.335)) * (0.94 + 0.09 * tooth) * (0.985 + 0.03 * laid);
    vec3 charcoal = vec3(0.008, 0.007, 0.008);
    vec3 chalk = vec3(0.88, 0.84, 0.77);
    float toneShift = (pLum - 0.68) * (1.0 - distFade * 0.72) * (isDark > 0.5 ? 0.55 : 0.28);
    vec3 res = toneShift >= 0.0
      ? mix(tonedPaper, chalk, clamp(toneShift * (0.65 + 0.35 * tooth), 0.0, 0.46))
      : mix(tonedPaper, charcoal, clamp(-toneShift * (0.78 + 0.28 * smudge), 0.0, 0.44));
    if (shAmt > 0.01) {
      float st = ehatch(sp, 0.64, 5.4, (smudge - 0.5) * 1.0, 0.28) * smoothstep(0.12, 0.55, shAmt) * 0.22;
      float pig = clamp(pow(shAmt, 0.80) * (0.86 + 0.24 * tooth) + st, 0.0, 0.95);
      res = mix(res, charcoal, pig);
    }
    return clamp(res, 0.0, 1.0);
  #elif ART_STYLE == 5
    // 5: 写意人物水彩（参考图2 — 粗纹冷压棉纸大留白 + 极透气湿画背景 + 一笔潇洒普蓝灰水彩落地影！）
    vec2 wOff = vec2(efbm2(paintUv * 0.52), efbm2(paintUv * 0.52 + vec2(5.2, 8.1))) - 0.5;
    float wash = efbm2(paintUv * 0.85 + wOff * 1.5);
    float gran = evn2(sp * 0.40) * 0.56 + evn2(sp * 1.10) * 0.44;
    vec3 paperW = (isDark > 0.5 ? vec3(0.055, 0.065, 0.115) : vec3(0.86, 0.85, 0.81)) * (0.94 + 0.11 * gran);
    // 浅色背景极度透气：只扫极松弛的一层透明淡彩，大面积露出冷压棉纸，绝不抢人物水彩主体！
    vec3 bgWash = esat(col, 1.10) * (0.88 + 0.24 * wash);
    float bgKeep = isDark > 0.5 ? 0.85 : clamp((1.0 - distFade * 1.05) * smoothstep(0.32, 0.82, wash) * 0.42, 0.0, 0.48);
    vec3 res = mix(paperW, bgWash, bgKeep);
    // 图2灵魂落地影：一笔饱满湿润、近脚深沉且边缘毛糙积色的普蓝灰水彩刷痕！
    if (shAmt > 0.01) {
      float wetSh = clamp(shAmt + (efbm2(paintUv * 3.0 + wOff * 1.1) - 0.5) * 0.22, 0.0, 1.0);
      float shMask = smoothstep(0.10, 0.30, wetSh);
      float shRim = exp(-sq((wetSh - 0.16) / 0.070));
      vec3 payneGray = mix(vec3(0.22, 0.27, 0.36), vec3(0.11, 0.15, 0.23), shRim * 0.65 + smoothstep(0.36, 0.76, shAmt) * 0.55);
      res = mix(res, payneGray * (0.90 + 0.16 * gran), shMask * (0.80 + 0.18 * shRim));
    }
    return clamp(res, 0.0, 1.0);
  #elif ART_STYLE == 6
    // 6: 大师级厚涂油画（无描边）
    vec2 q = paintUv * 1.45;
    vec2 fl = vec2(evn2(q * 0.50), evn2(q * 0.50 + vec2(9.1, 4.3))) - 0.5;
    float d1 = evn2((q + fl * 1.45) * vec2(0.88, 3.2));
    float d2 = evn2((q - fl * 1.15) * vec2(2.9, 0.95) + vec2(3.1, 7.2));
    float dab = mix(d1, d2, 0.48);
    float knife = floor(dab * 4.0 + 0.5) / 4.0;
    dab = mix(dab, knife, 0.48);
    col = esat(col, 1.28);
    col *= mix(vec3(0.84, 0.94, 1.18), vec3(1.18, 0.98, 0.80), d2);
    col *= (0.83 + 0.32 * dab);
    float jx = (evn2(sp * 0.09) - 0.5) * 1.8;
    float jy = (evn2(sp * 0.09 + 19.3) - 0.5) * 1.8;
    float wx = 0.5 + 0.5 * sin((sp.x + jx) * 1.02);
    float wy = 0.5 + 0.5 * sin((sp.y + jy) * 1.02);
    float weave = mix(wx, wy, 0.5) * 0.55 + (wx * wy) * 0.45;
    col *= 0.974 + 0.050 * weave;
    return clamp(col, 0.0, 1.0);
  #elif ART_STYLE == 7
    // 7: 柔绘油画（上一版 r4.1 经典细腻油画）
    vec2 q = paintUv * 1.9;
    vec2 fl = vec2(evn2(q * 0.52), evn2(q * 0.52 + vec2(9.1, 4.3))) - 0.5;
    float d1 = evn2((q + fl * 1.2) * vec2(0.95, 3.3));
    float d2 = evn2((q - fl * 0.95) * vec2(2.9, 1.05) + vec2(3.1, 7.2));
    float dab = mix(d1, d2, 0.48);
    col = esat(col, 1.12);
    col *= mix(vec3(0.92, 0.96, 1.07), vec3(1.08, 1.00, 0.90), d2);
    col *= (0.90 + 0.20 * dab);
    float jx = (evn2(sp * 0.09) - 0.5) * 1.8;
    float jy = (evn2(sp * 0.09 + 19.3) - 0.5) * 1.8;
    float wx = 0.5 + 0.5 * sin((sp.x + jx) * 1.05);
    float wy = 0.5 + 0.5 * sin((sp.y + jy) * 1.05);
    float weave = mix(wx, wy, 0.5) * 0.55 + (wx * wy) * 0.45;
    col *= 0.980 + 0.038 * weave;
    return clamp(col, 0.0, 1.0);
  #else
    // 8: 复古海报水粉（无描边）
    float dryH = efbm2(paintUv * vec2(0.95, 5.8));
    float dryV = efbm2(paintUv * vec2(5.4, 1.1) + vec2(4.2, 7.8));
    float brush = floor(dryH * 4.0 + 0.5) / 4.0;
    float card = evn2(sp * 0.34) * 0.60 + evn2(sp * 0.88) * 0.40;
    col = esat(col, 1.32) * vec3(1.06, 0.98, 0.89);
    vec3 plumSh = col * vec3(0.62, 0.54, 1.02);
    col = mix(plumSh, col, smoothstep(0.18, 0.66, pLum));
    if (shAmt > 0.01) {
      float shBlock = smoothstep(0.08, 0.42, shAmt + (dryH - 0.5) * 0.16);
      col = mix(col, col * vec3(0.36, 0.30, 0.66), shBlock * 0.72);
    }
    col *= mix(0.88, 1.12, mix(dryH, brush, 0.50)) * (0.94 + 0.11 * dryV) * (0.95 + 0.095 * card);
    return clamp(col, 0.0, 1.0);
  #endif
  #endif
}
