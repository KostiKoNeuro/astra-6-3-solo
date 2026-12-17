'use strict';
// Paired depth taps darken the close joins between parts of the miniature.
// A smaller image gives a soft diffusion halo around the painted lights.
const photograph = (() => {
  let full = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const blur = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const size = new T.Vector2(),
    texel = new T.Vector2();
  function fit() {
    renderer.getDrawingBufferSize(size);
    full.setSize(size.x, size.y);
    blur.setSize(Math.ceil(size.x / 4), Math.ceil(size.y / 4));
    texel.set(1 / size.x, 1 / size.y);
  }
  fit();
  addEventListener('resize', fit);
  const quad = new T.PlaneGeometry(2, 2),
    view = new T.Camera();
  const settings = {
    frame: { value: full.texture },
    depthMap: { value: full.depthTexture },
    glow: { value: blur.texture },
    px: { value: texel },
    zoom: { value: 0 },
  };
  const vertexShader = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const head = `uniform sampler2D frame,depthMap,glow;uniform vec2 px;uniform float zoom;varying vec2 v;`;
  function pass(body) {
    let screen = new T.Mesh(
      quad,
      new T.ShaderMaterial({
        uniforms: settings,
        vertexShader,
        fragmentShader: head + body,
        depthWrite: false,
        depthTest: false,
      }),
    );
    screen.frustumCulled = false;
    return screen;
  }
  const reduce = pass(`
    void main(){
      vec3 sum=vec3(0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec3 c=texture2D(frame,v+1.45*vec2(i,j)*px).rgb;
        sum+=c*smoothstep(.52,1.,dot(c,vec3(.42,.52,.06)));
      }
      gl_FragColor=vec4(sum*.111,1.);
    }
  `);
  const finish = pass(`
    float dist(vec2 uv){
      return 6./(60.-textureLod(depthMap,uv,0.).r*59.9);
    }
    float occlusion(vec2 uv,float z,float r){
      float h=z-dist(uv);
      return clamp(h/(r+.004),-1.,1.)*max(0.,1.-abs(h)*1.48);
    }
    void main(){
      vec4 frameColor=texture2D(frame,v);
      if(frameColor.a<.002){gl_FragColor=vec4(0.);return;}
      vec3 c=frameColor.rgb;
      float z=dist(v);
      if(z<26.){
        float shadow=0.;
        vec2 dir=vec2(.7141,.7001);
        for(int i=0;i<12;i++){
          float r=.031+.0143*float(i);
          vec2 d=dir*floor(r*zoom+.5)*px;
          float both=occlusion(v+d,z,r)+occlusion(v-d,z,r);
          shadow+=max(0.,both-.11);
          dir=mat2(.36236,.93204,-.93204,.36236)*dir;
        }
        c*=1.-min(shadow*.077,.61)*vec3(1.,.906,.704);
        vec3 blurColor=vec3(0.);
        for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
          vec2 d=vec2(i,j);
          blurColor+=textureLod(glow,v+px*d*(zoom*.109),0.).rgb*exp(-.433*dot(d,d));
        }
        c+=blurColor*.033;
      }
      c=pow(c,vec3(1.042,1.052,1.047));
      gl_FragColor=vec4(c,frameColor.a);
      #include <colorspace_fragment>
    }
  `);
  return () => {
    settings.zoom.value = ppu * ratio;
    renderer.setRenderTarget(full);
    renderer.render(scene, camera);
    renderer.setRenderTarget(blur);
    renderer.render(reduce, view);
    renderer.setRenderTarget(null);
    renderer.render(finish, view);
  };
})();
