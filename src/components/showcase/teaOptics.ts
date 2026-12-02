import * as THREE from "three";

// Analytic studio cards can be reflected and refracted without a second scene render.
// Keep their directions in world space so the light stays put while the vessel turns.
const studioLighting = `
  float studioCard(vec3 ray, vec3 axis, vec2 size) {
    axis = normalize(axis);
    vec3 right = normalize(cross(vec3(0.,1.,0.), axis));
    vec3 up = cross(axis, right);
    float depth = dot(ray, axis);
    vec2 uv = abs(vec2(dot(ray,right), dot(ray,up))) / max(depth,.001);
    vec2 edge = 1. - smoothstep(size * .89, size, uv);
    return step(.001,depth) * edge.x * edge.y;
  }
  float whiteCards(vec3 r) {
    return studioCard(r,vec3(-.85,.22,.62),vec2(.105,.97))
      + studioCard(r,vec3(.92,.19,.32),vec2(.055,.89))
      + studioCard(r,vec3(-.42,.81,-.52),vec2(.82,.37));
  }
  float flags(vec3 r) {
    return studioCard(r,vec3(-.61,.13,.79),vec2(.095,1.35))
      + studioCard(r,vec3(.9,.06,-.32),vec2(.14,1.1));
  }
`;

export function createCrystalGlassMaterial(lightMap: THREE.Texture, {
  bumpMap,
  bumpScale = .012,
  roughness = .035,
  ior = 1.52,
  solidity = 0,
  tint = "#ffffff",
  innerWarmth = 0,
}: {
  bumpMap?: THREE.Texture;
  bumpScale?: number;
  roughness?: number;
  ior?: number;
  solidity?: number;
  tint?: string;
  innerWarmth?: number;
} = {}) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness, ior, transparent: true, depthWrite: false,
    bumpMap: bumpMap ?? null, bumpScale, envMapIntensity: 1.15,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.glassLight = {value: lightMap};
    shader.uniforms.glassIor = {value: ior};
    shader.uniforms.solidity = { value: solidity };
    shader.uniforms.glassTint = { value: new THREE.Color(tint) };
    shader.uniforms.innerWarmth = { value: innerWarmth };
    shader.fragmentShader = "uniform sampler2D glassLight; uniform float glassIor; uniform float solidity; uniform vec3 glassTint; uniform float innerWarmth;\n" + studioLighting + shader.fragmentShader.replace("#include <opaque_fragment>", `
      float cosine = clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float f0 = pow((glassIor-1.)/(glassIor+1.),2.);
      float fresnel = f0 + (1.-f0) * pow(1.-cosine,5.);
      float light = min(1.,whiteCards(ray));
      float flag = min(1.,flags(ray));
      vec3 warmCaustic = vec3(1.18, .79, .33) * innerWarmth * (.28 + .72 * fresnel + .45 * light);
      outgoingLight = mix(vec3(.045,.038,.03),vec3(2.6,2.48,2.27),light) * glassTint
        + reflectedLight.indirectSpecular * .88 * glassTint + warmCaustic;
      diffuseColor.a = clamp(.018 + fresnel*.78 + light*(.15+.69*fresnel) + flag*.16 + innerWarmth*.14,0.,.96);
      // Thick pressed glass refracts the studio horizon into fine light/dark bands.
      vec3 bent = inverseTransformDirection(refract(-normalize(vViewPosition),normal,1./glassIor),viewMatrix);
      vec2 uv = vec2(.5 + .46*ray.x, .5 + .44*ray.y + .045*bent.x);
      vec3 crystal = texture2D(glassLight,uv).rgb * glassTint * (.86 + 1.18*light) + warmCaustic * .6;
      float edge = smoothstep(.48,.96,1.-cosine);
      outgoingLight = mix(outgoingLight,crystal,clamp(solidity + edge*.92,0.,1.));
      diffuseColor.a = mix(diffuseColor.a,.65+.28*fresnel,solidity);
      #ifdef USE_MAP
        // Trapped air and fine fissures scatter light within the rounded ice faces.
        float frost = smoothstep(.35,.85,diffuseColor.g);
        outgoingLight = mix(outgoingLight, vec3(.95,.83,.65), .36*frost);
        diffuseColor.a = clamp(diffuseColor.a+.28*frost,.14,.86);
      #endif
      #include <opaque_fragment>
    `);
  };
  return mat;
}

// The back face supplies the transmitted studio light. The front interface tints objects
// between the two surfaces. Chord length approximates absorption through a rounded vessel.
export function makeTeaLiquidMaterials({deepColor, glazeColor, meniscusColor, lightMap, swatch}: {
  deepColor: string; glazeColor: string; meniscusColor: string; lightMap: THREE.Texture; swatch: number;
}) {
  const deepTeaMat = new THREE.MeshPhysicalMaterial({
    toneMapped: false, color: glazeColor, side: THREE.BackSide, transparent: true, depthWrite: false,
    roughness: .085, ior: 1.333,
  });
  deepTeaMat.onBeforeCompile = (shader) => {
    shader.uniforms.lightMap = {value: lightMap};
    shader.uniforms.swatch = {value: swatch};
    shader.vertexShader = "attribute float fillHeight; varying float level;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n level = fillHeight;");
    shader.uniforms.absorption = {value: new THREE.Color(deepColor)};
    shader.fragmentShader = "uniform sampler2D lightMap; uniform float swatch; varying float level; uniform vec3 absorption;\n" + studioLighting +
      shader.fragmentShader.replace("#include <opaque_fragment>", `
        vec3 eye = normalize(vViewPosition);
        vec3 ray = inverseTransformDirection(refract(-eye,normal,.75),viewMatrix);
        vec3 reflected = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float chord = clamp(abs(dot(normal,eye)),.07,1.);
        float through = .25 + .95*chord;
        vec3 transmission = pow(max(absorption,vec3(.002)),vec3(through));
        float window = smoothstep(-.6,.5,ray.x-ray.y*.6);
        float bounce = smoothstep(.22,.85,-reflected.y);
        // Continuous directional sweep across the calibrated swatch avoids bilateral mirror seams.
        float across = clamp(0.5 + 0.43 * (reflected.x + 0.14 * reflected.y), 0.04, 0.96);
        vec3 plate = texture2D(lightMap, vec2((swatch+across)/7.,clamp(level,.005,.995))).rgb;
        // Backlight converges into a narrow caustic at the curved heel of the glass.
        float heel = exp(-32. * pow(level-.095-.052*reflected.x, 2.));
        float focus = heel * pow(max(0.,.5-.5*reflected.x),2.);
        float skin = smoothstep(.93,.995,level);
        outgoingLight = plate * (.62 + .47*window + .38*bounce + .65*focus)
          * mix(vec3(1.),pow(max(absorption,vec3(.006)),vec3(.12)),chord)
          + transmission * (.11 + .5*focus + .15*skin)
          + diffuseColor.rgb * (.016 + .075 * whiteCards(reflected));
        diffuseColor.a = .96;
        #include <opaque_fragment>
      `);
  };
  const glazeTeaMat = new THREE.MeshPhysicalMaterial({
    color: glazeColor, roughness: .055, ior: 1.333, transparent: true,
    opacity: .13, depthWrite: false, envMapIntensity: .8,
  });
  const meniscusMat = new THREE.MeshBasicMaterial({
    color: meniscusColor, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false,
  });
  return { deepTeaMat, glazeTeaMat, meniscusMat };
}
