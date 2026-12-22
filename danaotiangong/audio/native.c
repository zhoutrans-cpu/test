// 逐样本递归的内核（numpy 做不快的部分）。首次使用时由 dsp.py 用 gcc 编译到临时目录。
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define PI 3.14159265358979323846
typedef float f32;
// 峰值包络：att/rel 为一极点系数
void env_ar(const f32*x,int n,double att,double rel,f32*o){double e=0;for(int i=0;i<n;i++){double a=fabs(x[i]);e=a>e?a+(e-a)*att:a+(e-a)*rel;o[i]=e;}}
// 增益平滑（向下快、向上慢），用于压缩与限幅
void gain_ar(const f32*g,int n,double att,double rel,f32*o){double e=1;for(int i=0;i<n;i++){double a=g[i];e=a<e?a+(e-a)*att:a+(e-a)*rel;o[i]=e;}}
// 时变状态变量滤波器。mode 0 低通 1 高通 2 带通(峰值增益 1) 3 陷波
void svf(const f32*x,int n,const f32*fc,const f32*q,double sr,int mode,f32*o){
  double a=0,b=0,g=0,k=1,a1=1,a2=0,a3=0;
  for(int i=0;i<n;i++){ if((i&15)==0){double f=fc[i];if(f<8)f=8;if(f>sr*.47)f=sr*.47;g=tan(PI*f/sr);k=1./q[i];a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2;}
    double v3=x[i]-b,v1=a1*a+a2*v3,v2=b+a2*a+a3*v3;a=2*v1-a;b=2*v2-b;
    o[i]=mode==0?v2:mode==1?x[i]-k*v1-v2:mode==2?k*v1:x[i]-k*v1;}}
// 拨弦波导：x 激励，f 逐样本频率，g 环路损耗，lp 环路低通(0..1 越大越暗)，disp 色散，bend 张力非线性(拨得越重起音越高)
void string_ks(const f32*x,int n,const f32*f,const f32*g,const f32*lp,double disp,double bend,double sr,f32*o){
  int N=8192;double*d=calloc(N,sizeof(double));int w=0;double z=0,ap1=0,ap2=0,ax1=0,ax2=0,en=0,dc=0,dcx=0;
  for(int i=0;i<n;i++){ double a=lp[i],ff=f[i]*(1+bend*(en>1?1:en));
    double L=sr/ff-a/(1-a)*1.0-(disp?2*(1-disp)/(1+disp):0)-1.0+0.0005*sr/(2*PI*ff)*sr/(2*PI*ff); if(L<3)L=3; if(L>N-4)L=N-4;
    int k=(int)floor(L)-1; double fr=L-1-k; // 三次拉格朗日，读点在 k..k+3 的中段
    double y0=d[(w-k+N)&(N-1)],y1=d[(w-k-1+N)&(N-1)],y2=d[(w-k-2+N)&(N-1)],y3=d[(w-k-3+N)&(N-1)],t=fr+0; 
    double c0=-t*(t-1)*(t-2)/6,c1=(t+1)*(t-1)*(t-2)/2,c2=-(t+1)*t*(t-2)/2,c3=(t+1)*t*(t-1)/6;
    double y=c0*y0+c1*y1+c2*y2+c3*y3;
    z=(1-a)*y+a*z; y=z*g[i];
    if(disp){double v=disp*y+ax1-disp*ap1;ax1=y;ap1=v;y=v;v=disp*y+ax2-disp*ap2;ax2=y;ap2=v;y=v;}
    double v=x[i]+y; double h=v-dcx+0.9995*dc;dcx=v;dc=h;v=h;
    w=(w+1)&(N-1); d[w]=v; o[i]=v; double e=v*v*4; en+= (e-en)*(e>en?.02:.0006);
  } free(d);}
// 模态组：x 激励；第 k 个模态频率 fr[k]*glide[i]，衰减时间 t60[k]，幅度 a[k]。输出累加
void modal(const f32*x,int n,int m,const f32*fr,const f32*t60,const f32*a,const f32*glide,double sr,f32*o){
  for(int k=0;k<m;k++){double r=exp(-6.907755/(t60[k]*sr)),c=0,s=0,cw=1,sw=0; if(fr[k]>sr*.46)continue; double A=a[k];
    for(int i=0;i<n;i++){ if((i&31)==0){double w=2*PI*fr[k]*glide[i]/sr;cw=cos(w)*r;sw=sin(w)*r;}
      double c2=c*cw-s*sw+x[i]*A,s2=c*sw+s*cw;c=c2;s=s2;o[i]+=s; }}}
// 谐波加法：phase 逐样本基频相位(圈)，amp[m*nc] 控制率幅度（每 hop 样本一帧，线性插值），ph 初相
void addsyn(const double*phase,const f32*f0,int n,int m,int hop,int nc,const f32*amp,const f32*ph,const f32*mult,double sr,f32*o){
  for(int k=0;k<m;k++){const f32*A=amp+(long)k*nc;double mu=mult[k];
    for(int i=0;i<n;i++){int c=i/hop;if(c>nc-2)c=nc-2;double u=(double)(i-c*hop)/hop,a=A[c]+(A[c+1]-A[c])*u;double f=f0[i]*mu;
      if(a<1e-6||f>sr*.47)continue; if(f>sr*.4)a*=(sr*.47-f)/(sr*.07); double p=phase[i]*mu+ph[k];p-=floor(p);
      o[i]+=a*sin(2*PI*p);}}}
