export const vs = `#version 300 es
in vec3 coord;
in vec2 uv;
in vec2 extra;
uniform vec4 pose;
uniform vec4 motion;
uniform vec4 orient;
uniform float spread;
out vec2 tc;
out float light;
out float vf;
out float vFront;
out vec2 hookSpace;
void main(){
  float f=extra.y;
  float yaw=orient.x+orient.y*f*f;
  float a=motion.x+motion.y*f*f;
  // Full width through the collar on a turned panel. Do not pinch the hook.
  float across=coord.x*(1.0+spread*(orient.w>.5 ? 1.0 : smoothstep(.035,.175,f)));
  float u=across*mix(1.0,cos(yaw),smoothstep(.04,.145,f))+(coord.z-3.4*smoothstep(.125,.305,f))*sin(yaw);
  float z=-across*sin(yaw)+coord.z*cos(yaw);
  float lift=motion.z*smoothstep(0.0,.23,f);
  float h=coord.y-lift;
  vec2 world=vec2(u*cos(a)-h*sin(a),u*sin(a)+h*cos(a));
  float persp=1.0/(1.0-z*.00044);
  world=pose.xy+world*mix(1.0,persp,.37)*pose.z;
  gl_Position=vec4(world.x/350.-1.,1.-world.y/262.5,-(pose.w+z*.00014),1.);
  tc=uv;
  vf=f;
  vFront=orient.w; hookSpace=vec2(world.x-pose.x,world.y)*1920./700.;
  light=extra.x*orient.z*(1.0-.10*abs(sin(yaw))+.034*sin(coord.x*.1+f*3.)*abs(sin(yaw)))+motion.w;
}`;

export const fs = `#version 300 es
precision highp float;
in vec2 tc;
in float light;
in float vf;
in float vFront;
in vec2 hookSpace;
uniform sampler2D tex;
uniform bool useHookOcclusion;
uniform float opacity;

out vec4 frag;
void main(){
  vec4 col=texture(tex,tc);
  if (useHookOcclusion) {
    // The short end goes behind the rail, while the stem crosses its front.
    float backTip=(1.0-smoothstep(-3.8,-1.8,hookSpace.x))*smoothstep(250.4,252.4,hookSpace.y)*(1.0-smoothstep(270.0,277.0,hookSpace.y));
    col.a*=1.0-backTip;
    if(hookSpace.y<284.0) {
      float facing=smoothstep(248.0,258.0,hookSpace.y)*(1.0-smoothstep(271.0,284.0,hookSpace.y));
      col.rgb*=1.0+.18*facing;
    }
  }

  // Receiver shadows follow the garment in front, including during a change of selection.
  if(opacity<0.) {
    float shade = textureLod(tex,tc,4.0).a * clamp(-opacity,0.,1.);
    // Mip levels extend the last opaque texel at a tight crop. Fade only
    // the projected shadow, never the textile silhouette.
    vec2 edge=min(tc,1.-tc)*vec2(textureSize(tex,0));
    shade *= smoothstep(0.,48.,edge.x)*smoothstep(0.,92.,edge.y);
    frag=vec4(.039,.021,.009,1.)*(shade*.45*smoothstep(.05,.24,vf));return;
  }
  if(col.a<.065)discard;
  float a=smoothstep(.065,.94,col.a)*opacity;
  vec3 rgb=col.rgb*light;
  // Bake the warm overhead light into the side pass.
  float topKey=1.+.045*(1.-smoothstep(0.,.35,vf));
  float hemShade=1.-.085*smoothstep(.52,1.,vf);
  rgb*=vec3(1.032,.992,.922)*topKey*hemShade;
  if(vFront>.5){
    // Preserve shoulder detail in light fabrics lit by the warm overhead strip.
    rgb*=vec3(.944,.955,.977);
    vec3 over=max(rgb-.89,vec3(0.));
    rgb=min(rgb,vec3(.89))+over/(1.+over*6.);
  }
  frag=vec4(rgb*a,a);
}`;
