// WebGL 2 generates every surface from its vertex and instance indices.
// Six violet shells, one gold disk, an orbital wire and two satellites.
const vertex = `#version 300 es
precision highp float;
uniform vec3 camera;
out vec3 normal;
out vec3 position;
out vec3 finish;
const float pi = 3.14159265;
mat2 spin(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

void main() {
  // Revolve a rounded profile around the local Y axis. Each strip is
  // generated on the GPU, including the caps exposed as the pieces open.
  int part=gl_InstanceID;
  int corner=gl_VertexID%6;
  int cell=gl_VertexID/6;
  float u=float(cell%144 + ((corner==1||corner==2||corner==4)?1:0))/144.;
  float v=float(cell/144 + ((corner==2||corner>=4)?1:0));
  float t=2.*pi*u;
  vec2 axis=vec2(cos(t),sin(t));
  float phase=camera.x;
  float lift=smoothstep(.08,.95,phase);
  vec3 p,n;
  finish=vec3(0.);
  if (part<7) {
    float k=float(part-3);
    float id=abs(k);
    float lo=id<.5?-.07:(id<1.5?.115:(id<2.5?.41:.72));
    float hi=id<.5?.07:(id<1.5?.367:(id<2.5?.675:1.));
    float radius=id<.5?.958:1.;
    float edge=id<.5?.018:.028;
    float side=k<0.?-1.:1.;
    float a=asin((lo+edge)/(radius-edge));
    float b=asin(min(1.,(hi-edge)/(radius-edge)));
    float angle=mix(a,b,clamp((v-7.)/12.,0.,1.));
    float tilt=angle;
    if(v<7.) tilt=mix(-.5*pi,a,clamp((v-1.)/6.,0.,1.));
    if(v>19.) tilt=mix(b,.5*pi,clamp((v-19.)/6.,0.,1.));
    vec2 profile=(radius-edge)*vec2(cos(angle),sin(angle))+edge*vec2(cos(tilt),sin(tilt));
    if(v==0.||v==26.) profile.x=0.;
    p=vec3(axis.x*profile.x,side*profile.y,axis.y*profile.x);
    n=vec3(axis.x*cos(tilt),side*sin(tilt),axis.y*cos(tilt));
    finish=vec3(id<.5?1.:0.,profile.x,abs(tilt-angle));
    // Fan the disks apart, with a longer throw on the two outer domes.
    p.y+=k*(.004+.305*lift);
    p.xy=spin(k*lift*.048)*p.xy;
    n.xy=spin(k*lift*.048)*n.xy;
  } else {
    // An inclined fine wire and two polished beads.
    float arc=part==8?3.13+phase*.9:0.12+phase*1.25;
    if(part==7){
      float lat=v/26.*pi*2.;
      n=vec3(axis.x*cos(lat),sin(lat),axis.y*cos(lat));
      p=vec3(axis.x,0.,axis.y)*1.36+n*.006;
    }else{
      float lat=(v/26.-.5)*pi;
      n=vec3(axis.x*cos(lat),sin(lat),axis.y*cos(lat));
      p=vec3(cos(arc),0.,sin(arc))*1.36+n*(part==8?.073:.046);
    }
    p.xy=spin(-.91+phase*.75)*p.xy;
    n.xy=spin(-.91+phase*.75)*n.xy;
    finish.x=1.;
  }
  float pitch=.235-.07*phase+camera.z*.09;
  float roll=.525-1.14*phase+camera.y*.09;
  p.yz=spin(pitch)*p.yz;
  n.yz=spin(pitch)*n.yz;
  p.xy=spin(roll)*p.xy;
  n.xy=spin(roll)*n.xy;
  position=p;
  normal=n;
  float distance=6.-p.z;
  float lens=4.0+smoothstep(0.,.25,phase)*.30-lift*1.64;
  gl_Position=vec4(p.xy*lens,-p.z,distance);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 position;
in vec3 finish;
out vec4 color;
float lobe(vec3 r, vec3 dir, float power) {
  return pow(max(0.,dot(r, normalize(dir))),power);
}
float strip(float x,float width,float feather) {
  return 1.-smoothstep(width,width+feather,abs(x));
}
void main() {
  vec3 n=normalize(normal);
  vec3 view=normalize(vec3(0.,0.,6.)-position);
  vec3 r=reflect(-view,n);
  float grazing=1.-abs(dot(n,view));
  float rim=grazing*grazing;
  float top=smoothstep(.05,1.,r.y);
  float side=strip(r.x+.75,.06,.18);
  float softbox=strip(r.y+.24*r.x-.69,.045,.075)*smoothstep(-.1,.5,r.z);
  float edge=strip(r.y-.14*r.x+.58,.02,.13);
  float gloss=lobe(r,vec3(-.78,.53,.45),19.)+.65*lobe(r,vec3(.95,.27,-.42),26.);
  float cut=smoothstep(.015,.32,finish.z);
  vec3 violet=mix(vec3(.085,.008,.21),vec3(.34,.018,.74),top);
  violet+=vec3(.155,.038,.36)*smoothstep(-.2,.6,-r.y);
  violet+=vec3(.165,.002,.26)*lobe(r,vec3(.18,.35,.9),6.);
  violet+=vec3(.135,.09,.31)*side+vec3(.28,.085,.48)*edge;
  violet+=vec3(.46,.37,.54)*softbox+vec3(.72,.69,.8)*gloss;
  violet+=vec3(.62,.5,.65)*rim;
  violet+=vec3(.58,.46,.62)*lobe(r,vec3(.44,.53,-.67),16.);
  violet+=vec3(.23,.035,.28)*strip(r.y+.32*r.x+.83,.015,.13);
  violet+=vec3(.25,.16,.39)*cut;
  violet+=vec3(.15,.12,.2)*cut*strip(fract(finish.y*10.)-.52,.005,.03);
  vec3 gold=mix(vec3(.49,.195,.022),vec3(1.,.74,.23),smoothstep(-.22,.2,r.y));
  gold+=vec3(.49,.55,.65)*(softbox+gloss+side*.5+rim);
  gold+=vec3(.6,.57,.42)*strip(r.y-.27*r.x+.57,.04,.3);
  gold*=.65+.35*smoothstep(-.65,.8,sin(10.*r.x+3.*r.z));
  gold+=vec3(.46,.39,.31)*strip(r.x+.35,.01,.13);
  // Occlusion inside the machined rims and grazing highlights on the lacquer.
  float band=smoothstep(.36,1.3,finish.z);
  violet=mix(violet,vec3(.075,.012,.164)+vec3(.32,.13,.54)*pow(finish.y,7.)+vec3(.22,.08,.38)*strip(r.y+.24*r.x+.91,.04,.15),band);
  violet+=vec3(.23,.23,.25)*band*strip(fract(finish.y*8.)-.45,.018,.018);
  violet+=vec3(.15,.22,.21)*lobe(r,vec3(.38,-.51,.80),10.);
  gold+=vec3(.21,.1,.04)*sin(7.*position.x+5.*position.y);
  vec3 result=mix(violet,gold,finish.x);
  result+=vec3(.76,.73,.7)*strip(r.y+.1*r.x-.24,.004,.04)*smoothstep(.25,.9,-r.x);
  result+=vec3(.68,.60,.60)*pow(grazing,9.);
  color=vec4(result,1.);
}`;

export function createSculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  const camera = gl.getUniformLocation(program, "camera");
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(progress: number, x: number, y: number, size: number) {
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
        gl.viewport(0, 0, size, size);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(camera, progress, x, y);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 144 * 26 * 6, 10);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
