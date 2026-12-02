// Per-pose r7 solver. Fixed sizes come from the published model bind map.
// Positions are metre-space until the inverse blended bone basis in finish().
#include <stdint.h>
#include <wasm_simd128.h>
enum { N=4909, E=28362, R=31, B=128 };
typedef float V4 __attribute__((vector_size(16)));
static uint16_t starts[N+1], edges[E+1];
static uint8_t flags[N], rows[N], joints[4*N];
static double mix[N], depth[N], gain[N];
static float rest[3*N], result[3*N];
static double fade[N];
static double weight[4*N], bones[B*12], pose[10]; // H, D, U, activation
static double invBasis[N][9];
static V4 posed[N], shift[N], work0[N], work1[N];
static float h[N], c[N], h0[N], h1[N], membrane[N], inverseDegree[N];
static int active[N];
static struct Row { double left[3],right[3],normal[3]; int nl,nr; } row[R];
static int nl[R],nr[R];
static const int count=N;
#define OUT __attribute__((visibility("default")))
OUT void *field(int index) {
  void *fields[]={starts,edges,flags,rows,mix,depth,gain,fade,rest,joints,weight,bones,pose,result,posed,h,c,membrane,work0,work1};
  return fields[index];
}
static double norm3(double x,double y,double z) {return __builtin_sqrt(x*x+y*y+z*z);}
static double positive(double x){return x>0?x:0;}
static double smooth(double x){return x<=0?0:x>=1?1:x*x*(3-2*x);}
OUT void init(void){
  // The reference leaves the solitary degree-zero vertex unchanged in each
  // iteration. A self-edge represents that identity row for both operators.
  for(int i=0;i<N;i++)if(starts[i]==starts[i+1]){
    int start=starts[i];
    for(int j=E;j>start;j--)edges[j]=edges[j-1];
    edges[start]=i;
    for(int j=i+1;j<=N;j++)starts[j]++;
    break;
  }
  for(int i=0;i<N;i++){ if(flags[i]&1)nl[rows[i]]++; if(flags[i]&2)nr[rows[i]]++; }
  for(int i=0;i<N;i++) inverseDegree[i]=1.f/(starts[i+1]-starts[i]);
}
static int inputs(void) {
  for(int r=0;r<R;r++) row[r]=(struct Row){0};
  int num=0;
  for(int i=0;i<count;i++){
    const float *p=rest+3*i;
    double a[12]={0};
    for(int j=0;j<4;j++){
      const double w=weight[4*i+j];
      if(w==0) continue;
      const double *bone=bones+12*joints[4*i+j];
      for(int k=0;k<12;k++) a[k]+=w*bone[k];
    }
    // Production r7 weights are unnormalised GLTF weights for positions.
    const double x=a[0]*p[0]+a[3]*p[1]+a[6]*p[2]+a[9];
    const double y=a[1]*p[0]+a[4]*p[1]+a[7]*p[2]+a[10];
    const double z=a[2]*p[0]+a[5]*p[1]+a[8]*p[2]+a[11];
    posed[i]=(V4){x,y,z,0};
    double dx=x-pose[0],dy=y-pose[1],dz=z-pose[2];
    h[i]=dx*pose[3]+dy*pose[4]+dz*pose[5];
    float u=dx*pose[6]+dy*pose[7]+dz*pose[8];
    c[i]=fade[i]*smooth((.10-__builtin_fabs(u))/.04);
    h0[i]=h1[i]=h[i];
    if(c[i]>0)active[num++]=i;
    if(flags[i]&3){
      struct Row *r=&row[rows[i]];
      if(flags[i]&1){ for(int k=0;k<3;k++)r->left[k]+=(double)posed[i][k]/nl[rows[i]]; r->nl++; }
      if(flags[i]&2){ for(int k=0;k<3;k++)r->right[k]+=(double)posed[i][k]/nr[rows[i]]; r->nr++; }
    }
    double *m=invBasis[i];
    double a0=a[4]*a[8]-a[7]*a[5],a1=a[7]*a[2]-a[1]*a[8],a2=a[1]*a[5]-a[4]*a[2];
    double det=a[0]*a0+a[3]*a1+a[6]*a2;
    const double q=det==0?0:1/det;
    m[0]=a0*q; m[1]=a1*q; m[2]=a2*q;
    m[3]=(a[6]*a[5]-a[3]*a[8])*q; m[4]=(a[0]*a[8]-a[6]*a[2])*q; m[5]=(a[3]*a[2]-a[0]*a[5])*q;
    m[6]=(a[3]*a[7]-a[6]*a[4])*q; m[7]=(a[6]*a[1]-a[0]*a[7])*q; m[8]=(a[0]*a[4]-a[3]*a[1])*q;
  }
  return num;
}
static void solveHeight(int na){
  float *last=h0,*next=h1;
  for(int it=0;it<120;it++){
    for(int q=0;q<na;q++){
      int i=active[q]; double sum=0;
      for(int j=starts[i];j<starts[i+1];j++) sum+=last[edges[j]];
      next[i]=(1.-(double)c[i])*h[i]+(double)c[i]*(sum/(starts[i+1]-starts[i]));
    }
    float *tmp=last;last=next;next=tmp;
  }
  for(int i=0;i<N;i++) membrane[i]=positive(last[i]-h[i]);
}
static void getShift(void){
  for(int i=0;i<R;i++){
    struct Row *r=&row[i];
    double edge[3], d[3], proj=0;
    for(int k=0;k<3;k++){edge[k]=r->right[k]-r->left[k];}
    double length=norm3(edge[0],edge[1],edge[2]);
    for(int k=0;k<3;k++){
      edge[k]/=length;d[k]=(r->left[k]+r->right[k])*.5-pose[k];proj+=edge[k]*d[k];
    }
    for(int k=0;k<3;k++)r->normal[k]=d[k]-edge[k]*proj;
    length=norm3(r->normal[0],r->normal[1],r->normal[2]);
    for(int k=0;k<3;k++)r->normal[k]/=length;
  }
  for(int i=0;i<N;i++){
    V4 v={0};
    if(flags[i]&4){
      struct Row *r=&row[rows[i]];
      double d=0;
      for(int k=0;k<3;k++)d+=(r->left[k]+(r->right[k]-r->left[k])*mix[i]-posed[i][k])*r->normal[k];
      double l=gain[i]*positive(d-depth[i]);
      v=(V4){l*r->normal[0],l*r->normal[1],l*r->normal[2],0};
    }
    if(membrane[i]>0){
      double ad=pose[3]*v[0]+pose[4]*v[1]+pose[5]*v[2];
      double e=positive(membrane[i]-ad);
      for(int k=0;k<3;k++)v[k]+=e*pose[3+k];
    }
    work0[i]=v;
  }
}
// Neighbours are grouped per vertex. One SIMD load adds all three spatial axes.
static V4 *diffuse(void){
  V4 *last=work0,*next=work1;
  for(int it=0;it<70;it++){
    for(int i=0;i<N;i++){
      typedef double V2 __attribute__((vector_size(16)));
      V2 xy={0};double z=0;
      for(int j=starts[i];j<starts[i+1];j++){V4 n=last[edges[j]];xy+=(V2){n[0],n[1]};z+=n[2];}
      int degree=starts[i+1]-starts[i];
      next[i]=(V4){.5*last[i][0]+(.5*xy[0])/degree,.5*last[i][1]+(.5*xy[1])/degree,.5*last[i][2]+(.5*z)/degree,0};
    }
    V4 *t=last;last=next;next=t;
  }
  return last;
}
static void finish(V4 *v){
  for(int i=0;i<N;i++){
    double x=pose[9]*v[i][0],y=pose[9]*v[i][1],z=pose[9]*v[i][2];
    double l=norm3(x,y,z);
    if(l<1e-5){x=y=z=0;}
    else if(l>.07){double q=.07/l;x*=q;y*=q;z*=q;}
    const double *m=invBasis[i]; const float *p=rest+3*i;
    for(int k=0;k<3;k++)result[3*i+k]=p[k]+m[k]*x+m[k+3]*y+m[k+6]*z;
  }
}
OUT void solve(void){int na=inputs();solveHeight(na);getShift();finish(diffuse());}
