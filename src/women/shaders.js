export const vs = `#version 300 es
in vec3 coord;
in vec2 uv;
in vec2 extra;
uniform vec4 pose;
uniform vec4 motion;
uniform vec4 orient;
out vec2 tc;
out float light;
out float vf;
out float vFront;
out vec2 localHook;
void main(){
  float f=extra.y;
  float yaw=orient.x+orient.y*f*f;
  float a=motion.x+motion.y*f*f;
  float u=coord.x*cos(yaw)+coord.z*sin(yaw);
  float z=-coord.x*sin(yaw)+coord.z*cos(yaw);
  float lift=motion.z*smoothstep(0.0,.23,f);
  float h=coord.y-lift;
  vec2 world=vec2(u*cos(a)-h*sin(a),u*sin(a)+h*cos(a));
  float persp=1.0/(1.0-z*.00059);
  world=pose.xy+world*mix(1.0,persp,.37)*pose.z;
  gl_Position=vec4(world.x/350.-1.,1.-world.y/262.5,-(pose.w+z*.00014),1.);
  tc=uv;
  vf=f;
  vFront=orient.w;
  localHook=coord.xy;
  light=extra.x*orient.z*(1.0-.14*abs(sin(yaw))+.08*sin(coord.x*.1+f*3.)*abs(sin(yaw)))+motion.w;
}`;

export const fs = `#version 300 es
precision highp float;
in vec2 tc;
in float light;
in float vf;
in float vFront;
in vec2 localHook;
uniform float hookCut;
uniform sampler2D tex;
uniform float opacity;
out vec4 frag;
void main(){
  vec4 col=texture(tex,tc);
  if(col.a<.18 || (localHook.y<hookCut && abs(localHook.x)<14.))discard;
  float a=smoothstep(.18,.82,col.a)*opacity;
  vec3 rgb=col.rgb*light;
  // Integrate front-facing studio garments seamlessly into the warm 3000K backlit oak wardrobe
  if(vFront>.5){
    // Subtle overhead LED strip top-down warmth (brighter warm shoulder light, soft depth falloff at hem)
    float topKey=1.0+.045*(1.0-smoothstep(.0,.35,vf));
    float hemShade=1.0-0.085*smoothstep(.52,1.0,vf);
    vec3 warmCabinet=vec3(1.032,0.992,0.922);
    rgb=rgb*warmCabinet*topKey*hemShade;
  }
  frag=vec4(rgb*a,a);
}`;
