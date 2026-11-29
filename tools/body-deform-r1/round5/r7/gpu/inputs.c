// Experimental draw-pass adapter around the frozen CPU setup/finish.
#include "../solver.c"
enum { TEXELS=128*39 };
static V4 parameters[TEXELS], spatial[TEXELS], back[TEXELS];
OUT void *gpuField(int key){void *fields[]={parameters,spatial,back};return fields[key];}
OUT void gpuPrepare(int hybrid){
  int na=inputs();
  if(hybrid)solveHeight(na);
  else for(int i=0;i<N;i++)membrane[i]=0;
  getShift();
  for(int i=0;i<N;i++){
    parameters[i]=(V4){h[i],c[i],0,0};
    spatial[i]=work0[i];
  }
}
OUT void gpuFinish(void){finish(back);}
