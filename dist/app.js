(()=>{var wu=0,zc=1,Au=2;var so=1,Ru=2,nr=3,ni=0,Gt=1,gt=2,bi=0,qi=1,Ut=2,kc=3,Gc=4,Cu=5;var hs=100,Pu=101,Iu=102,Lu=103,Nu=104,Du=200,Uu=201,Fu=202,Ou=203,Hc=204,Vc=205,Bu=206,zu=207,ku=208,Gu=209,Hu=210,Vu=211,Wu=212,Xu=213,qu=214,ha=0,ua=1,da=2,Os=3,fa=4,pa=5,ma=6,ga=7,Wc=0,Yu=1,Zu=2,ii=0,ro=1,oo=2,ao=3,us=4,lo=5,co=6,ho=7;var Xc=300,ds=301,ir=302,Za=303,Ja=304,Bs=1e3,jn=1001,xa=1002,jt=1003,Ju=1004;var uo=1005;var pn=1006,$a=1007;var Ei=1008;var xn=1009,qc=1010,Yc=1011,sr=1012,Ka=1013,Xn=1014,Fn=1015,Xt=1016,ja=1017,Qa=1018,fs=1020,Zc=35902,Jc=35899,$c=1021,Kc=1022,qn=1023,xi=1026,Ti=1027,el=1028,tl=1029,Yi=1030,nl=1031;var il=1033,fo=33776,po=33777,mo=33778,go=33779,sl=35840,rl=35841,ol=35842,al=35843,ll=36196,cl=37492,hl=37496,ul=37488,dl=37489,xo=37490,fl=37491,pl=37808,ml=37809,gl=37810,xl=37811,_l=37812,vl=37813,yl=37814,Ml=37815,Sl=37816,bl=37817,El=37818,Tl=37819,wl=37820,Al=37821,Rl=36492,Cl=36494,Pl=36495,Il=36283,Ll=36284,_o=36285,Nl=36286;var Lr=2300,_a=2301,aa=2302,Pc=2303,Ic=2400,Lc=2401,Nc=2402;var $u=3200;var Dl=0,Ku=1,wi="",nn="srgb",Nr="srgb-linear",Dr="linear",mt="srgb";var la=7680;var ju=519,Qu=512,ed=513,td=514,jc=515,nd=516,id=517,Qc=518,eh=519,th=35044;var nh="300 es",Ln=2e3,zs=2001;function Pf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function If(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ur(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function sd(){let i=Ur("canvas");return i.style.display="block",i}var Vh={},ks=null;function Fr(...i){let e="THREE."+i.shift();ks?ks("log",e,...i):console.log(e,...i)}function rd(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Be(...i){i=rd(i);let e="THREE."+i.shift();if(ks)ks("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function He(...i){i=rd(i);let e="THREE."+i.shift();if(ks)ks("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Cr(...i){let e=i.join(" ");e in Vh||(Vh[e]=!0,Be(...i))}function od(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var ad={[ha]:ha,[da]:ma,[fa]:fa,[Os]:pa,[ua]:ua,[ma]:da,[ga]:ga,[pa]:Os},Qn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ca=Math.PI/180,va=180/Math.PI;function ps(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]+"-"+an[e&255]+an[e>>8&255]+"-"+an[e>>16&15|64]+an[e>>24&255]+"-"+an[t&63|128]+an[t>>8&255]+"-"+an[t>>16&255]+an[t>>24&255]+an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]).toLowerCase()}function it(i,e,t){return Math.max(e,Math.min(t,i))}function Lf(i,e){return(i%e+e)%e}function ic(i,e,t){return(1-t)*i+t*e}function ld(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ul(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function cd(i,e){if(e.constructor===Float32Array)return i;let t=Ul(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function hd(i,e){if(e.constructor===Float32Array)return i;let t=Ul(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var lh=class lh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=it(this.x,e.x,t.x),this.y=it(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=it(this.x,e,t),this.y=it(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(it(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(it(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};lh.prototype.isVector2=!0;var ue=lh,Nn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],h=n[s+1],u=n[s+2],g=n[s+3],f=r[o+0],m=r[o+1],x=r[o+2],M=r[o+3];if(g!==M||c!==f||h!==m||u!==x){let l=c*f+h*m+u*x+g*M;l<0&&(f=-f,m=-m,x=-x,M=-M,l=-l);let d=1-a;if(l<.9995){let p=Math.acos(l),_=Math.sin(p);d=Math.sin(d*p)/_,a=Math.sin(a*p)/_,c=c*d+f*a,h=h*d+m*a,u=u*d+x*a,g=g*d+M*a}else{c=c*d+f*a,h=h*d+m*a,u=u*d+x*a,g=g*d+M*a;let p=1/Math.sqrt(c*c+h*h+u*u+g*g);c*=p,h*=p,u*=p,g*=p}}e[t]=c,e[t+1]=h,e[t+2]=u,e[t+3]=g}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],h=n[s+2],u=n[s+3],g=r[o],f=r[o+1],m=r[o+2],x=r[o+3];return e[t]=a*x+u*g+c*m-h*f,e[t+1]=c*x+u*f+h*g-a*m,e[t+2]=h*x+u*m+a*f-c*g,e[t+3]=u*x-a*g-c*f-h*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,h=a(n/2),u=a(s/2),g=a(r/2),f=c(n/2),m=c(s/2),x=c(r/2);switch(o){case"XYZ":this._x=f*u*g+h*m*x,this._y=h*m*g-f*u*x,this._z=h*u*x+f*m*g,this._w=h*u*g-f*m*x;break;case"YXZ":this._x=f*u*g+h*m*x,this._y=h*m*g-f*u*x,this._z=h*u*x-f*m*g,this._w=h*u*g+f*m*x;break;case"ZXY":this._x=f*u*g-h*m*x,this._y=h*m*g+f*u*x,this._z=h*u*x+f*m*g,this._w=h*u*g-f*m*x;break;case"ZYX":this._x=f*u*g-h*m*x,this._y=h*m*g+f*u*x,this._z=h*u*x-f*m*g,this._w=h*u*g+f*m*x;break;case"YZX":this._x=f*u*g+h*m*x,this._y=h*m*g+f*u*x,this._z=h*u*x-f*m*g,this._w=h*u*g-f*m*x;break;case"XZY":this._x=f*u*g-h*m*x,this._y=h*m*g-f*u*x,this._z=h*u*x+f*m*g,this._w=h*u*g+f*m*x;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],h=t[2],u=t[6],g=t[10],f=n+a+g;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(u-c)*m,this._y=(r-h)*m,this._z=(o-s)*m}else if(n>a&&n>g){let m=2*Math.sqrt(1+n-a-g);this._w=(u-c)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+h)/m}else if(a>g){let m=2*Math.sqrt(1+a-n-g);this._w=(r-h)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(c+u)/m}else{let m=2*Math.sqrt(1+g-n-a);this._w=(o-s)/m,this._x=(r+h)/m,this._y=(c+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(it(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,h=t._z,u=t._w;return this._x=n*u+o*a+s*h-r*c,this._y=s*u+o*c+r*a-n*h,this._z=r*u+o*h+n*c-s*a,this._w=o*u-n*a-s*c-r*h,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let h=Math.acos(a),u=Math.sin(h);c=Math.sin(c*h)/u,t=Math.sin(t*h)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ch=class ch{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Wh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Wh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,h=2*(o*s-a*n),u=2*(a*t-r*s),g=2*(r*n-o*t);return this.x=t+c*h+o*g-a*u,this.y=n+c*u+a*h-r*g,this.z=s+c*g+r*u-o*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=it(this.x,e.x,t.x),this.y=it(this.y,e.y,t.y),this.z=it(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=it(this.x,e,t),this.y=it(this.y,e,t),this.z=it(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(it(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return sc.copy(this).projectOnVector(e),this.sub(sc)}reflect(e){return this.sub(sc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(it(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ch.prototype.isVector3=!0;var P=ch,sc=new P,Wh=new Nn,hh=class hh{constructor(e,t,n,s,r,o,a,c,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,h)}set(e,t,n,s,r,o,a,c,h){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],h=n[1],u=n[4],g=n[7],f=n[2],m=n[5],x=n[8],M=s[0],l=s[3],d=s[6],p=s[1],_=s[4],y=s[7],S=s[2],E=s[5],v=s[8];return r[0]=o*M+a*p+c*S,r[3]=o*l+a*_+c*E,r[6]=o*d+a*y+c*v,r[1]=h*M+u*p+g*S,r[4]=h*l+u*_+g*E,r[7]=h*d+u*y+g*v,r[2]=f*M+m*p+x*S,r[5]=f*l+m*_+x*E,r[8]=f*d+m*y+x*v,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],h=e[7],u=e[8];return t*o*u-t*a*h-n*r*u+n*a*c+s*r*h-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],h=e[7],u=e[8],g=u*o-a*h,f=a*c-u*r,m=h*r-o*c,x=t*g+n*f+s*m;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/x;return e[0]=g*M,e[1]=(s*h-u*n)*M,e[2]=(a*n-s*o)*M,e[3]=f*M,e[4]=(u*t-s*c)*M,e[5]=(s*r-a*t)*M,e[6]=m*M,e[7]=(n*c-h*t)*M,e[8]=(o*t-n*r)*M,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),h=Math.sin(r);return this.set(n*c,n*h,-n*(c*o+h*a)+o+e,-s*h,s*c,-s*(-h*o+c*a)+a+t,0,0,1),this}scale(e,t){return Cr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(rc.makeScale(e,t)),this}rotate(e){return Cr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(rc.makeRotation(-e)),this}translate(e,t){return Cr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(rc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};hh.prototype.isMatrix3=!0;var We=hh,rc=new We,Xh=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qh=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Nf(){let i={enabled:!0,workingColorSpace:Nr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===mt&&(s.r=gi(s.r),s.g=gi(s.g),s.b=gi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===mt&&(s.r=Fs(s.r),s.g=Fs(s.g),s.b=Fs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===wi?Dr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Nr]:{primaries:e,whitePoint:n,transfer:Dr,toXYZ:Xh,fromXYZ:qh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:e,whitePoint:n,transfer:mt,toXYZ:Xh,fromXYZ:qh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),i}var nt=Nf();function gi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Fs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _s,ya=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{_s===void 0&&(_s=Ur("canvas")),_s.width=e.width,_s.height=e.height;let s=_s.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=_s}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ur("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=gi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(gi(t[n]/255)*255):t[n]=gi(t[n]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Df=0,Gs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Df++}),this.uuid=ps(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(oc(s[o].image)):r.push(oc(s[o]))}else r=oc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function oc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ya.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}var Uf=0,ac=new P,mn=class i extends Qn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=jn,s=jn,r=pn,o=Ei,a=qn,c=xn,h=i.DEFAULT_ANISOTROPY,u=wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Uf++}),this.uuid=ps(),this.name="",this.source=new Gs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=h,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ue(0,0),this.repeat=new ue(1,1),this.center=new ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ac).x}get height(){return this.source.getSize(ac).y}get depth(){return this.source.getSize(ac).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Xc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Bs:e.x=e.x-Math.floor(e.x);break;case jn:e.x=e.x<0?0:1;break;case xa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Bs:e.y=e.y-Math.floor(e.y);break;case jn:e.y=e.y<0?0:1;break;case xa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};mn.DEFAULT_IMAGE=null;mn.DEFAULT_MAPPING=Xc;mn.DEFAULT_ANISOTROPY=1;var uh=class uh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,h=c[0],u=c[4],g=c[8],f=c[1],m=c[5],x=c[9],M=c[2],l=c[6],d=c[10];if(Math.abs(u-f)<.01&&Math.abs(g-M)<.01&&Math.abs(x-l)<.01){if(Math.abs(u+f)<.1&&Math.abs(g+M)<.1&&Math.abs(x+l)<.1&&Math.abs(h+m+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(h+1)/2,y=(m+1)/2,S=(d+1)/2,E=(u+f)/4,v=(g+M)/4,b=(x+l)/4;return _>y&&_>S?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=E/n,r=v/n):y>S?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=E/s,r=b/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=v/r,s=b/r),this.set(n,s,r,t),this}let p=Math.sqrt((l-x)*(l-x)+(g-M)*(g-M)+(f-u)*(f-u));return Math.abs(p)<.001&&(p=1),this.x=(l-x)/p,this.y=(g-M)/p,this.z=(f-u)/p,this.w=Math.acos((h+m+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=it(this.x,e.x,t.x),this.y=it(this.y,e.y,t.y),this.z=it(this.z,e.z,t.z),this.w=it(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=it(this.x,e,t),this.y=it(this.y,e,t),this.z=it(this.z,e,t),this.w=it(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(it(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};uh.prototype.isVector4=!0;var Rt=uh,Ma=class extends Qn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Rt(0,0,e,t),this.scissorTest=!1,this.viewport=new Rt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new mn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:pn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Gs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ft=class extends Ma{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Or=class extends mn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=jt,this.minFilter=jt,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Sa=class extends mn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=jt,this.minFilter=jt,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ya=class Ya{constructor(e,t,n,s,r,o,a,c,h,u,g,f,m,x,M,l){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,h,u,g,f,m,x,M,l)}set(e,t,n,s,r,o,a,c,h,u,g,f,m,x,M,l){let d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=o,d[9]=a,d[13]=c,d[2]=h,d[6]=u,d[10]=g,d[14]=f,d[3]=m,d[7]=x,d[11]=M,d[15]=l,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ya().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/vs.setFromMatrixColumn(e,0).length(),r=1/vs.setFromMatrixColumn(e,1).length(),o=1/vs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),h=Math.sin(s),u=Math.cos(r),g=Math.sin(r);if(e.order==="XYZ"){let f=o*u,m=o*g,x=a*u,M=a*g;t[0]=c*u,t[4]=-c*g,t[8]=h,t[1]=m+x*h,t[5]=f-M*h,t[9]=-a*c,t[2]=M-f*h,t[6]=x+m*h,t[10]=o*c}else if(e.order==="YXZ"){let f=c*u,m=c*g,x=h*u,M=h*g;t[0]=f+M*a,t[4]=x*a-m,t[8]=o*h,t[1]=o*g,t[5]=o*u,t[9]=-a,t[2]=m*a-x,t[6]=M+f*a,t[10]=o*c}else if(e.order==="ZXY"){let f=c*u,m=c*g,x=h*u,M=h*g;t[0]=f-M*a,t[4]=-o*g,t[8]=x+m*a,t[1]=m+x*a,t[5]=o*u,t[9]=M-f*a,t[2]=-o*h,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let f=o*u,m=o*g,x=a*u,M=a*g;t[0]=c*u,t[4]=x*h-m,t[8]=f*h+M,t[1]=c*g,t[5]=M*h+f,t[9]=m*h-x,t[2]=-h,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let f=o*c,m=o*h,x=a*c,M=a*h;t[0]=c*u,t[4]=M-f*g,t[8]=x*g+m,t[1]=g,t[5]=o*u,t[9]=-a*u,t[2]=-h*u,t[6]=m*g+x,t[10]=f-M*g}else if(e.order==="XZY"){let f=o*c,m=o*h,x=a*c,M=a*h;t[0]=c*u,t[4]=-g,t[8]=h*u,t[1]=f*g+M,t[5]=o*u,t[9]=m*g-x,t[2]=x*g-m,t[6]=a*u,t[10]=M*g+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ff,e,Of)}lookAt(e,t,n){let s=this.elements;return Mn.subVectors(e,t),Mn.lengthSq()===0&&(Mn.z=1),Mn.normalize(),Ui.crossVectors(n,Mn),Ui.lengthSq()===0&&(Math.abs(n.z)===1?Mn.x+=1e-4:Mn.z+=1e-4,Mn.normalize(),Ui.crossVectors(n,Mn)),Ui.normalize(),Po.crossVectors(Mn,Ui),s[0]=Ui.x,s[4]=Po.x,s[8]=Mn.x,s[1]=Ui.y,s[5]=Po.y,s[9]=Mn.y,s[2]=Ui.z,s[6]=Po.z,s[10]=Mn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],h=n[12],u=n[1],g=n[5],f=n[9],m=n[13],x=n[2],M=n[6],l=n[10],d=n[14],p=n[3],_=n[7],y=n[11],S=n[15],E=s[0],v=s[4],b=s[8],C=s[12],R=s[1],N=s[5],U=s[9],W=s[13],L=s[2],B=s[6],Y=s[10],O=s[14],te=s[3],X=s[7],se=s[11],re=s[15];return r[0]=o*E+a*R+c*L+h*te,r[4]=o*v+a*N+c*B+h*X,r[8]=o*b+a*U+c*Y+h*se,r[12]=o*C+a*W+c*O+h*re,r[1]=u*E+g*R+f*L+m*te,r[5]=u*v+g*N+f*B+m*X,r[9]=u*b+g*U+f*Y+m*se,r[13]=u*C+g*W+f*O+m*re,r[2]=x*E+M*R+l*L+d*te,r[6]=x*v+M*N+l*B+d*X,r[10]=x*b+M*U+l*Y+d*se,r[14]=x*C+M*W+l*O+d*re,r[3]=p*E+_*R+y*L+S*te,r[7]=p*v+_*N+y*B+S*X,r[11]=p*b+_*U+y*Y+S*se,r[15]=p*C+_*W+y*O+S*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],h=e[13],u=e[2],g=e[6],f=e[10],m=e[14],x=e[3],M=e[7],l=e[11],d=e[15],p=c*m-h*f,_=a*m-h*g,y=a*f-c*g,S=o*m-h*u,E=o*f-c*u,v=o*g-a*u;return t*(M*p-l*_+d*y)-n*(x*p-l*S+d*E)+s*(x*_-M*S+d*v)-r*(x*y-M*E+l*v)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],c=e[2],h=e[6],u=e[10];return t*(o*u-a*h)-n*(r*u-a*c)+s*(r*h-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],h=e[7],u=e[8],g=e[9],f=e[10],m=e[11],x=e[12],M=e[13],l=e[14],d=e[15],p=t*a-n*o,_=t*c-s*o,y=t*h-r*o,S=n*c-s*a,E=n*h-r*a,v=s*h-r*c,b=u*M-g*x,C=u*l-f*x,R=u*d-m*x,N=g*l-f*M,U=g*d-m*M,W=f*d-m*l,L=p*W-_*U+y*N+S*R-E*C+v*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/L;return e[0]=(a*W-c*U+h*N)*B,e[1]=(s*U-n*W-r*N)*B,e[2]=(M*v-l*E+d*S)*B,e[3]=(f*E-g*v-m*S)*B,e[4]=(c*R-o*W-h*C)*B,e[5]=(t*W-s*R+r*C)*B,e[6]=(l*y-x*v-d*_)*B,e[7]=(u*v-f*y+m*_)*B,e[8]=(o*U-a*R+h*b)*B,e[9]=(n*R-t*U-r*b)*B,e[10]=(x*E-M*y+d*p)*B,e[11]=(g*y-u*E-m*p)*B,e[12]=(a*C-o*N-c*b)*B,e[13]=(t*N-n*C+s*b)*B,e[14]=(M*_-x*S-l*p)*B,e[15]=(u*S-g*_+f*p)*B,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,h=r*o,u=r*a;return this.set(h*o+n,h*a-s*c,h*c+s*a,0,h*a+s*c,u*a+n,u*c-s*o,0,h*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,h=r+r,u=o+o,g=a+a,f=r*h,m=r*u,x=r*g,M=o*u,l=o*g,d=a*g,p=c*h,_=c*u,y=c*g,S=n.x,E=n.y,v=n.z;return s[0]=(1-(M+d))*S,s[1]=(m+y)*S,s[2]=(x-_)*S,s[3]=0,s[4]=(m-y)*E,s[5]=(1-(f+d))*E,s[6]=(l+p)*E,s[7]=0,s[8]=(x+_)*v,s[9]=(l-p)*v,s[10]=(1-(f+M))*v,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=vs.set(s[0],s[1],s[2]).length(),a=vs.set(s[4],s[5],s[6]).length(),c=vs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),zn.copy(this);let h=1/o,u=1/a,g=1/c;return zn.elements[0]*=h,zn.elements[1]*=h,zn.elements[2]*=h,zn.elements[4]*=u,zn.elements[5]*=u,zn.elements[6]*=u,zn.elements[8]*=g,zn.elements[9]*=g,zn.elements[10]*=g,t.setFromRotationMatrix(zn),n.x=o,n.y=a,n.z=c,this}makePerspective(e,t,n,s,r,o,a=Ln,c=!1){let h=this.elements,u=2*r/(t-e),g=2*r/(n-s),f=(t+e)/(t-e),m=(n+s)/(n-s),x,M;if(c)x=r/(o-r),M=o*r/(o-r);else if(a===Ln)x=-(o+r)/(o-r),M=-2*o*r/(o-r);else if(a===zs)x=-o/(o-r),M=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return h[0]=u,h[4]=0,h[8]=f,h[12]=0,h[1]=0,h[5]=g,h[9]=m,h[13]=0,h[2]=0,h[6]=0,h[10]=x,h[14]=M,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Ln,c=!1){let h=this.elements,u=2/(t-e),g=2/(n-s),f=-(t+e)/(t-e),m=-(n+s)/(n-s),x,M;if(c)x=1/(o-r),M=o/(o-r);else if(a===Ln)x=-2/(o-r),M=-(o+r)/(o-r);else if(a===zs)x=-1/(o-r),M=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return h[0]=u,h[4]=0,h[8]=0,h[12]=f,h[1]=0,h[5]=g,h[9]=0,h[13]=m,h[2]=0,h[6]=0,h[10]=x,h[14]=M,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ya.prototype.isMatrix4=!0;var ft=Ya,vs=new P,zn=new ft,Ff=new P(0,0,0),Of=new P(1,1,1),Ui=new P,Po=new P,Mn=new P,Yh=new ft,Zh=new Nn,_i=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],h=s[5],u=s[9],g=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(it(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,h),this._z=0);break;case"YXZ":this._x=Math.asin(-it(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-g,r),this._z=0);break;case"ZXY":this._x=Math.asin(it(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-g,m),this._z=Math.atan2(-o,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-it(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,h));break;case"YZX":this._z=Math.asin(it(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,h),this._y=Math.atan2(-g,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-it(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,h),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,m),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Yh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Zh.setFromEuler(this),this.setFromQuaternion(Zh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};_i.DEFAULT_ORDER="XYZ";var Br=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Bf=0,Jh=new P,ys=new Nn,ui=new ft,Io=new P,vr=new P,zf=new P,kf=new Nn,$h=new P(1,0,0),Kh=new P(0,1,0),jh=new P(0,0,1),Qh={type:"added"},Gf={type:"removed"},Ms={type:"childadded",child:null},lc={type:"childremoved",child:null},Ct=class i extends Qn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Bf++}),this.uuid=ps(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new P,t=new _i,n=new Nn,s=new P(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new We}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.multiply(ys),this}rotateOnWorldAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.premultiply(ys),this}rotateX(e){return this.rotateOnAxis($h,e)}rotateY(e){return this.rotateOnAxis(Kh,e)}rotateZ(e){return this.rotateOnAxis(jh,e)}translateOnAxis(e,t){return Jh.copy(e).applyQuaternion(this.quaternion),this.position.add(Jh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis($h,e)}translateY(e){return this.translateOnAxis(Kh,e)}translateZ(e){return this.translateOnAxis(jh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ui.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Io.copy(e):Io.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),vr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ui.lookAt(vr,Io,this.up):ui.lookAt(Io,vr,this.up),this.quaternion.setFromRotationMatrix(ui),s&&(ui.extractRotation(s.matrixWorld),ys.setFromRotationMatrix(ui),this.quaternion.premultiply(ys.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(He("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Qh),Ms.child=e,this.dispatchEvent(Ms),Ms.child=null):He("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Gf),lc.child=e,this.dispatchEvent(lc),lc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ui.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ui.multiply(e.parent.matrixWorld)),e.applyMatrix4(ui),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Qh),Ms.child=e,this.dispatchEvent(Ms),Ms.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vr,e,zf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vr,kf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let h=0,u=c.length;h<u;h++){let g=c[h];r(e.shapes,g)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,h=this.material.length;c<h;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),h=o(e.textures),u=o(e.images),g=o(e.shapes),f=o(e.skeletons),m=o(e.animations),x=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),u.length>0&&(n.images=u),g.length>0&&(n.shapes=g),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let c=[];for(let h in a){let u=a[h];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ct.DEFAULT_UP=new P(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Re=class extends Ct{constructor(){super(),this.isGroup=!0,this.type="Group"}},Hf={type:"move"},Hs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Re,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Re,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Re,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(h&&e.hand){o=!0;for(let M of e.hand.values()){let l=t.getJointPose(M,n),d=this._getHandJoint(h,M);l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=l.radius),d.visible=l!==null}let u=h.joints["index-finger-tip"],g=h.joints["thumb-tip"],f=u.position.distanceTo(g.position),m=.02,x=.005;h.inputState.pinching&&f>m+x?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&f<=m-x&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Hf)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Re;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ud={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fi={h:0,s:0,l:0},Lo={h:0,s:0,l:0};function cc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var De=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=nn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=nt.workingColorSpace){return this.r=e,this.g=t,this.b=n,nt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=nt.workingColorSpace){if(e=Lf(e,1),t=it(t,0,1),n=it(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=cc(o,r,e+1/3),this.g=cc(o,r,e),this.b=cc(o,r,e-1/3)}return nt.colorSpaceToWorking(this,s),this}setStyle(e,t=nn){function n(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=nn){let n=ud[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=gi(e.r),this.g=gi(e.g),this.b=gi(e.b),this}copyLinearToSRGB(e){return this.r=Fs(e.r),this.g=Fs(e.g),this.b=Fs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=nn){return nt.workingToColorSpace(ln.copy(this),e),Math.round(it(ln.r*255,0,255))*65536+Math.round(it(ln.g*255,0,255))*256+Math.round(it(ln.b*255,0,255))}getHexString(e=nn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace(ln.copy(this),t);let n=ln.r,s=ln.g,r=ln.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,h,u=(a+o)/2;if(a===o)c=0,h=0;else{let g=o-a;switch(h=u<=.5?g/(o+a):g/(2-o-a),o){case n:c=(s-r)/g+(s<r?6:0);break;case s:c=(r-n)/g+2;break;case r:c=(n-s)/g+4;break}c/=6}return e.h=c,e.s=h,e.l=u,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace(ln.copy(this),t),e.r=ln.r,e.g=ln.g,e.b=ln.b,e}getStyle(e=nn){nt.workingToColorSpace(ln.copy(this),e);let t=ln.r,n=ln.g,s=ln.b;return e!==nn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Fi),this.setHSL(Fi.h+e,Fi.s+t,Fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Fi),e.getHSL(Lo);let n=ic(Fi.h,Lo.h,t),s=ic(Fi.s,Lo.s,t),r=ic(Fi.l,Lo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new De;De.NAMES=ud;var zr=class extends Ct{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _i,this.environmentIntensity=1,this.environmentRotation=new _i,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},kn=new P,di=new P,hc=new P,fi=new P,Ss=new P,bs=new P,eu=new P,uc=new P,dc=new P,fc=new P,pc=new Rt,mc=new Rt,gc=new Rt,Kn=class i{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),kn.subVectors(e,t),s.cross(kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){kn.subVectors(s,t),di.subVectors(n,t),hc.subVectors(e,t);let o=kn.dot(kn),a=kn.dot(di),c=kn.dot(hc),h=di.dot(di),u=di.dot(hc),g=o*h-a*a;if(g===0)return r.set(0,0,0),null;let f=1/g,m=(h*c-a*u)*f,x=(o*u-a*c)*f;return r.set(1-m-x,x,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,fi)===null?!1:fi.x>=0&&fi.y>=0&&fi.x+fi.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,fi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,fi.x),c.addScaledVector(o,fi.y),c.addScaledVector(a,fi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return pc.setScalar(0),mc.setScalar(0),gc.setScalar(0),pc.fromBufferAttribute(e,t),mc.fromBufferAttribute(e,n),gc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(pc,r.x),o.addScaledVector(mc,r.y),o.addScaledVector(gc,r.z),o}static isFrontFacing(e,t,n,s){return kn.subVectors(n,t),di.subVectors(e,t),kn.cross(di).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return kn.subVectors(this.c,this.b),di.subVectors(this.a,this.b),kn.cross(di).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Ss.subVectors(s,n),bs.subVectors(r,n),uc.subVectors(e,n);let c=Ss.dot(uc),h=bs.dot(uc);if(c<=0&&h<=0)return t.copy(n);dc.subVectors(e,s);let u=Ss.dot(dc),g=bs.dot(dc);if(u>=0&&g<=u)return t.copy(s);let f=c*g-u*h;if(f<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),t.copy(n).addScaledVector(Ss,o);fc.subVectors(e,r);let m=Ss.dot(fc),x=bs.dot(fc);if(x>=0&&m<=x)return t.copy(r);let M=m*h-c*x;if(M<=0&&h>=0&&x<=0)return a=h/(h-x),t.copy(n).addScaledVector(bs,a);let l=u*x-m*g;if(l<=0&&g-u>=0&&m-x>=0)return eu.subVectors(r,s),a=(g-u)/(g-u+(m-x)),t.copy(s).addScaledVector(eu,a);let d=1/(l+M+f);return o=M*d,a=f*d,t.copy(n).addScaledVector(Ss,o).addScaledVector(bs,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ei=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Gn):Gn.fromBufferAttribute(r,o),Gn.applyMatrix4(e.matrixWorld),this.expandByPoint(Gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),No.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),No.copy(n.boundingBox)),No.applyMatrix4(e.matrixWorld),this.union(No)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Gn),Gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(yr),Do.subVectors(this.max,yr),Es.subVectors(e.a,yr),Ts.subVectors(e.b,yr),ws.subVectors(e.c,yr),Oi.subVectors(Ts,Es),Bi.subVectors(ws,Ts),ts.subVectors(Es,ws);let t=[0,-Oi.z,Oi.y,0,-Bi.z,Bi.y,0,-ts.z,ts.y,Oi.z,0,-Oi.x,Bi.z,0,-Bi.x,ts.z,0,-ts.x,-Oi.y,Oi.x,0,-Bi.y,Bi.x,0,-ts.y,ts.x,0];return!xc(t,Es,Ts,ws,Do)||(t=[1,0,0,0,1,0,0,0,1],!xc(t,Es,Ts,ws,Do))?!1:(Uo.crossVectors(Oi,Bi),t=[Uo.x,Uo.y,Uo.z],xc(t,Es,Ts,ws,Do))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(pi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),pi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),pi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),pi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),pi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),pi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),pi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),pi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(pi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},pi=[new P,new P,new P,new P,new P,new P,new P,new P],Gn=new P,No=new ei,Es=new P,Ts=new P,ws=new P,Oi=new P,Bi=new P,ts=new P,yr=new P,Do=new P,Uo=new P,ns=new P;function xc(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ns.fromArray(i,r);let a=s.x*Math.abs(ns.x)+s.y*Math.abs(ns.y)+s.z*Math.abs(ns.z),c=e.dot(ns),h=t.dot(ns),u=n.dot(ns);if(Math.max(-Math.max(c,h,u),Math.min(c,h,u))>a)return!1}return!0}var zt=new P,Fo=new ue,Vf=0,_t=class extends Qn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=th,this.updateRanges=[],this.gpuType=Fn,this.version=0,this._normalizationScale=e!==void 0?Ul(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Fo.fromBufferAttribute(this,t),Fo.applyMatrix3(e),this.setXY(t,Fo.x,Fo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix3(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix4(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyNormalMatrix(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.transformDirection(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):cd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):hd(e,this.array)}};var kr=class extends _t{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Gr=class extends _t{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Je=class extends _t{constructor(e,t,n){super(new Float32Array(e),t,n)}},Wf=new ei,Mr=new P,_c=new P,ti=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Wf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Mr.subVectors(e,this.center);let t=Mr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Mr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_c.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Mr.copy(e.center).add(_c)),this.expandByPoint(Mr.copy(e.center).sub(_c))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Xf=0,In=new ft,vc=new Ct,As=new P,Sn=new ei,Sr=new ei,Kt=new P,pt=class i extends Qn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xf++}),this.uuid=ps(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Pf(e)?Gr:kr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new We().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return In.makeRotationFromQuaternion(e),this.applyMatrix4(In),this}rotateX(e){return In.makeRotationX(e),this.applyMatrix4(In),this}rotateY(e){return In.makeRotationY(e),this.applyMatrix4(In),this}rotateZ(e){return In.makeRotationZ(e),this.applyMatrix4(In),this}translate(e,t,n){return In.makeTranslation(e,t,n),this.applyMatrix4(In),this}scale(e,t,n){return In.makeScale(e,t,n),this.applyMatrix4(In),this}lookAt(e){return vc.lookAt(e),vc.updateMatrix(),this.applyMatrix4(vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(As).negate(),this.translate(As.x,As.y,As.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Je(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ei);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){He("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Kt.addVectors(this.boundingBox.min,Sn.min),this.boundingBox.expandByPoint(Kt),Kt.addVectors(this.boundingBox.max,Sn.max),this.boundingBox.expandByPoint(Kt)):(this.boundingBox.expandByPoint(Sn.min),this.boundingBox.expandByPoint(Sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&He('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){He("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){let n=this.boundingSphere.center;if(Sn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Sr.setFromBufferAttribute(a),this.morphTargetsRelative?(Kt.addVectors(Sn.min,Sr.min),Sn.expandByPoint(Kt),Kt.addVectors(Sn.max,Sr.max),Sn.expandByPoint(Kt)):(Sn.expandByPoint(Sr.min),Sn.expandByPoint(Sr.max))}Sn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Kt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Kt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let h=0,u=a.count;h<u;h++)Kt.fromBufferAttribute(a,h),c&&(As.fromBufferAttribute(e,h),Kt.add(As)),s=Math.max(s,n.distanceToSquared(Kt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&He('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){He("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new _t(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],h=new Uint8Array(n.count);for(let C=0;C<n.count;C++)a[C]=new P,c[C]=new P;let u=new P,g=new P,f=new P,m=new ue,x=new ue,M=new ue,l=new P,d=new P;function p(C,R,N){h[C]=h[R]=h[N]=1,u.fromBufferAttribute(n,C),g.fromBufferAttribute(n,R),f.fromBufferAttribute(n,N),m.fromBufferAttribute(r,C),x.fromBufferAttribute(r,R),M.fromBufferAttribute(r,N),g.sub(u),f.sub(u),x.sub(m),M.sub(m);let U=1/(x.x*M.y-M.x*x.y);isFinite(U)&&(l.copy(g).multiplyScalar(M.y).addScaledVector(f,-x.y).multiplyScalar(U),d.copy(f).multiplyScalar(x.x).addScaledVector(g,-M.x).multiplyScalar(U),a[C].add(l),a[R].add(l),a[N].add(l),c[C].add(d),c[R].add(d),c[N].add(d))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let C=0,R=_.length;C<R;++C){let N=_[C],U=N.start,W=N.count;for(let L=U,B=U+W;L<B;L+=3)p(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let y=new P,S=new P,E=new P,v=new P;function b(C){E.fromBufferAttribute(s,C),v.copy(E);let R=a[C];y.copy(R),y.sub(E.multiplyScalar(E.dot(R))).normalize(),S.crossVectors(v,R);let U=S.dot(c[C])<0?-1:1;o.setXYZW(C,y.x,y.y,y.z,U)}for(let C=0,R=n.count;C<R;++C)h[C]&&b(C);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new _t(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new P,r=new P,o=new P,a=new P,c=new P,h=new P,u=new P,g=new P;if(e)for(let f=0,m=e.count;f<m;f+=3){let x=e.getX(f+0),M=e.getX(f+1),l=e.getX(f+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,M),o.fromBufferAttribute(t,l),u.subVectors(o,r),g.subVectors(s,r),u.cross(g),a.fromBufferAttribute(n,x),c.fromBufferAttribute(n,M),h.fromBufferAttribute(n,l),a.add(u),c.add(u),h.add(u),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(M,c.x,c.y,c.z),n.setXYZ(l,h.x,h.y,h.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),u.subVectors(o,r),g.subVectors(s,r),u.cross(g),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Kt.fromBufferAttribute(e,t),Kt.normalize(),e.setXYZ(t,Kt.x,Kt.y,Kt.z)}toNonIndexed(){function e(a,c){let h=a.array,u=a.itemSize,g=a.normalized,f=new h.constructor(c.length*u),m=0,x=0;for(let M=0,l=c.length;M<l;M++){a.isInterleavedBufferAttribute?m=c[M]*a.data.stride+a.offset:m=c[M]*u;for(let d=0;d<u;d++)f[x++]=h[m++]}return new _t(f,u,g)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],h=e(c,n);t.setAttribute(a,h)}let r=this.morphAttributes;for(let a in r){let c=[],h=r[a];for(let u=0,g=h.length;u<g;u++){let f=h[u],m=e(f,n);c.push(m)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let h=o[a];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(e[h]=c[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let h=n[c];e.data.attributes[c]=h.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],u=[];for(let g=0,f=h.length;g<f;g++){let m=h[g];u.push(m.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let h in s){let u=s[h];this.setAttribute(h,u.clone(t))}let r=e.morphAttributes;for(let h in r){let u=[],g=r[h];for(let f=0,m=g.length;f<m;f++)u.push(g[f].clone(t));this.morphAttributes[h]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let h=0,u=o.length;h<u;h++){let g=o[h];this.addGroup(g.start,g.count,g.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=th,this.updateRanges=[],this.version=0,this.uuid=ps()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=tu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=tu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function tu(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=ps()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var fn=new P,Vs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Ul(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix4(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyNormalMatrix(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.transformDirection(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Fr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new _t(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Fr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):cd(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):hd(e,this.data.array)}},yc=new P,qf=new P,Yf=new We,Hn=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=yc.subVectors(n,t).cross(qf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(yc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Yf.getNormalMatrix(e),s=this.coplanarPoint(yc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Zf=0,Vn=class extends Qn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Zf++}),this.uuid=ps(),this.name="",this.type="Material",this.blending=qi,this.side=ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hc,this.blendDst=Vc,this.blendEquation=hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new De(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ju,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=la,this.stencilZFail=la,this.stencilZPass=la,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new De().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Hn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ue().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ue().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Ws=class extends Vn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new De(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Rs,br=new P,Cs=new P,Ps=new P,Is=new ue,Er=new ue,dd=new ft,Oo=new P,Tr=new P,Bo=new P,nu=new ue,Mc=new ue,iu=new ue,Vr=class extends Ct{constructor(e=new Ws){if(super(),this.isSprite=!0,this.type="Sprite",Rs===void 0){Rs=new pt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Hr(t,5);Rs.setIndex([0,1,2,0,2,3]),Rs.setAttribute("position",new Vs(n,3,0,!1)),Rs.setAttribute("uv",new Vs(n,2,3,!1))}this.geometry=Rs,this.material=e,this.center=new ue(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&He('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Cs.setFromMatrixScale(this.matrixWorld),dd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ps.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Cs.multiplyScalar(-Ps.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;zo(Oo.set(-.5,-.5,0),Ps,o,Cs,s,r),zo(Tr.set(.5,-.5,0),Ps,o,Cs,s,r),zo(Bo.set(.5,.5,0),Ps,o,Cs,s,r),nu.set(0,0),Mc.set(1,0),iu.set(1,1);let a=e.ray.intersectTriangle(Oo,Tr,Bo,!1,br);if(a===null&&(zo(Tr.set(-.5,.5,0),Ps,o,Cs,s,r),Mc.set(0,1),a=e.ray.intersectTriangle(Oo,Bo,Tr,!1,br),a===null))return;let c=e.ray.origin.distanceTo(br);c<e.near||c>e.far||t.push({distance:c,point:br.clone(),uv:Kn.getInterpolation(br,Oo,Tr,Bo,nu,Mc,iu,new ue),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function zo(i,e,t,n,s,r){Is.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Er.x=r*Is.x-s*Is.y,Er.y=s*Is.x+r*Is.y):Er.copy(Is),i.copy(e),i.x+=Er.x,i.y+=Er.y,i.applyMatrix4(dd)}var mi=new P,Sc=new P,ko=new P,Go=new P,Xs=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,mi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=mi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(mi.copy(this.origin).addScaledVector(this.direction,t),mi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Sc.copy(e).add(t).multiplyScalar(.5),ko.copy(t).sub(e).normalize(),Go.copy(this.origin).sub(Sc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ko),a=Go.dot(this.direction),c=-Go.dot(ko),h=Go.lengthSq(),u=Math.abs(1-o*o),g,f,m,x;if(u>0)if(g=o*c-a,f=o*a-c,x=r*u,g>=0)if(f>=-x)if(f<=x){let M=1/u;g*=M,f*=M,m=g*(g+o*f+2*a)+f*(o*g+f+2*c)+h}else f=r,g=Math.max(0,-(o*f+a)),m=-g*g+f*(f+2*c)+h;else f=-r,g=Math.max(0,-(o*f+a)),m=-g*g+f*(f+2*c)+h;else f<=-x?(g=Math.max(0,-(-o*r+a)),f=g>0?-r:Math.min(Math.max(-r,-c),r),m=-g*g+f*(f+2*c)+h):f<=x?(g=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+h):(g=Math.max(0,-(o*r+a)),f=g>0?r:Math.min(Math.max(-r,-c),r),m=-g*g+f*(f+2*c)+h);else f=o>0?-r:r,g=Math.max(0,-(o*f+a)),m=-g*g+f*(f+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,g),s&&s.copy(Sc).addScaledVector(ko,f),m}intersectSphere(e,t){if(e.radius<0)return null;mi.subVectors(e.center,this.origin);let n=mi.dot(this.direction),s=mi.dot(mi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,h=1/this.direction.x,u=1/this.direction.y,g=1/this.direction.z,f=this.origin;return h>=0?(n=(e.min.x-f.x)*h,s=(e.max.x-f.x)*h):(n=(e.max.x-f.x)*h,s=(e.min.x-f.x)*h),u>=0?(r=(e.min.y-f.y)*u,o=(e.max.y-f.y)*u):(r=(e.max.y-f.y)*u,o=(e.min.y-f.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),g>=0?(a=(e.min.z-f.z)*g,c=(e.max.z-f.z)*g):(a=(e.max.z-f.z)*g,c=(e.min.z-f.z)*g),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,mi)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,c=a.x,h=a.y,u=a.z,g=e.x-o.x,f=e.y-o.y,m=e.z-o.z,x=t.x-o.x,M=t.y-o.y,l=t.z-o.z,d=n.x-o.x,p=n.y-o.y,_=n.z-o.z,y=Math.abs(c),S=Math.abs(h),E=Math.abs(u),v,b,C,R,N,U,W,L,B,Y,O,te;if(y>=S&&y>=E?(C=c,U=g,B=x,te=d,c>=0?(v=h,b=u,R=f,N=m,W=M,L=l,Y=p,O=_):(v=u,b=h,R=m,N=f,W=l,L=M,Y=_,O=p)):S>=E?(C=h,U=f,B=M,te=p,h>=0?(v=u,b=c,R=m,N=g,W=l,L=x,Y=_,O=d):(v=c,b=u,R=g,N=m,W=x,L=l,Y=d,O=_)):(C=u,U=m,B=l,te=_,u>=0?(v=c,b=h,R=g,N=f,W=x,L=M,Y=d,O=p):(v=h,b=c,R=f,N=g,W=M,L=x,Y=p,O=d)),C===0)return null;let X=v/C,se=b/C,re=1/C,z=R-X*U,ae=N-se*U,Z=W-X*B,oe=L-se*B,ye=Y-X*te,Ce=O-se*te,de=ye*oe-Ce*Z,Oe=z*Ce-ae*ye,Ze=Z*ae-oe*z;if(s){if(de<0||Oe<0||Ze<0)return null}else if((de<0||Oe<0||Ze<0)&&(de>0||Oe>0||Ze>0))return null;let Ne=de+Oe+Ze;if(Ne===0)return null;let ut=re*(de*U+Oe*B+Ze*te);return(Ne>0?ut<0:ut>0)?null:this.at(ut/Ne,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Wn=class extends Vn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _i,this.combine=Wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},su=new ft,is=new Xs,Ho=new ti,ru=new P,Vo=new P,Wo=new P,Xo=new P,bc=new P,qo=new P,ou=new P,Yo=new P,kt=class extends Ct{constructor(e=new pt,t=new Wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){qo.set(0,0,0);for(let c=0,h=r.length;c<h;c++){let u=a[c],g=r[c];u!==0&&(bc.fromBufferAttribute(g,e),o?qo.addScaledVector(bc,u):qo.addScaledVector(bc.sub(t),u))}t.add(qo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ho.copy(n.boundingSphere),Ho.applyMatrix4(r),is.copy(e.ray).recast(e.near),!(Ho.containsPoint(is.origin)===!1&&(is.intersectSphere(Ho,ru)===null||is.origin.distanceToSquared(ru)>(e.far-e.near)**2))&&(su.copy(r).invert(),is.copy(e.ray).applyMatrix4(su),!(n.boundingBox!==null&&is.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,is)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,h=r.attributes.uv,u=r.attributes.uv1,g=r.attributes.normal,f=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,M=f.length;x<M;x++){let l=f[x],d=o[l.materialIndex],p=Math.max(l.start,m.start),_=Math.min(a.count,Math.min(l.start+l.count,m.start+m.count));for(let y=p,S=_;y<S;y+=3){let E=a.getX(y),v=a.getX(y+1),b=a.getX(y+2);s=Zo(this,d,e,n,h,u,g,E,v,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=l.materialIndex,t.push(s))}}else{let x=Math.max(0,m.start),M=Math.min(a.count,m.start+m.count);for(let l=x,d=M;l<d;l+=3){let p=a.getX(l),_=a.getX(l+1),y=a.getX(l+2);s=Zo(this,o,e,n,h,u,g,p,_,y),s&&(s.faceIndex=Math.floor(l/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,M=f.length;x<M;x++){let l=f[x],d=o[l.materialIndex],p=Math.max(l.start,m.start),_=Math.min(c.count,Math.min(l.start+l.count,m.start+m.count));for(let y=p,S=_;y<S;y+=3){let E=y,v=y+1,b=y+2;s=Zo(this,d,e,n,h,u,g,E,v,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=l.materialIndex,t.push(s))}}else{let x=Math.max(0,m.start),M=Math.min(c.count,m.start+m.count);for(let l=x,d=M;l<d;l+=3){let p=l,_=l+1,y=l+2;s=Zo(this,o,e,n,h,u,g,p,_,y),s&&(s.faceIndex=Math.floor(l/3),t.push(s))}}}};function Jf(i,e,t,n,s,r,o,a){let c;if(e.side===Gt?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===ni,a),c===null)return null;Yo.copy(a),Yo.applyMatrix4(i.matrixWorld);let h=t.ray.origin.distanceTo(Yo);return h<t.near||h>t.far?null:{distance:h,point:Yo.clone(),object:i}}function Zo(i,e,t,n,s,r,o,a,c,h){i.getVertexPosition(a,Vo),i.getVertexPosition(c,Wo),i.getVertexPosition(h,Xo);let u=Jf(i,e,t,n,Vo,Wo,Xo,ou);if(u){let g=new P;Kn.getBarycoord(ou,Vo,Wo,Xo,g),s&&(u.uv=Kn.getInterpolatedAttribute(s,a,c,h,g,new ue)),r&&(u.uv1=Kn.getInterpolatedAttribute(r,a,c,h,g,new ue)),o&&(u.normal=Kn.getInterpolatedAttribute(o,a,c,h,g,new P),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a,b:c,c:h,normal:new P,materialIndex:0};Kn.getNormal(Vo,Wo,Xo,f.normal),u.face=f,u.barycoord=g}return u}var Wr=class extends mn{constructor(e=null,t=1,n=1,s,r,o,a,c,h=jt,u=jt,g,f){super(null,o,a,c,h,u,s,r,g,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var qs=class extends _t{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ls=new ft,au=new ft,Jo=[],lu=new ei,$f=new ft,wr=new kt,Ar=new ti,vi=class extends kt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new qs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,$f)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ei),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),lu.copy(e.boundingBox).applyMatrix4(Ls),this.boundingBox.union(lu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ti),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),Ar.copy(e.boundingSphere).applyMatrix4(Ls),this.boundingSphere.union(Ar)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(wr.geometry=this.geometry,wr.material=this.material,wr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ar.copy(this.boundingSphere),Ar.applyMatrix4(n),e.ray.intersectsSphere(Ar)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ls),au.multiplyMatrices(n,Ls),wr.matrixWorld=au,wr.raycast(e,Jo);for(let o=0,a=Jo.length;o<a;o++){let c=Jo[o];c.instanceId=r,c.object=this,t.push(c)}Jo.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new qs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Wr(new Float32Array(s*this.count),s,this.count,el,Fn));let r=this.morphTexture.source.data.data,o=0;for(let h=0;h<n.length;h++)o+=n[h];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ss=new ti,Kf=new ue(.5,.5),$o=new P,ki=class{constructor(e=new Hn,t=new Hn,n=new Hn,s=new Hn,r=new Hn,o=new Hn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ln,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],h=r[3],u=r[4],g=r[5],f=r[6],m=r[7],x=r[8],M=r[9],l=r[10],d=r[11],p=r[12],_=r[13],y=r[14],S=r[15];if(s[0].setComponents(h-o,m-u,d-x,S-p).normalize(),s[1].setComponents(h+o,m+u,d+x,S+p).normalize(),s[2].setComponents(h+a,m+g,d+M,S+_).normalize(),s[3].setComponents(h-a,m-g,d-M,S-_).normalize(),n)s[4].setComponents(c,f,l,y).normalize(),s[5].setComponents(h-c,m-f,d-l,S-y).normalize();else if(s[4].setComponents(h-c,m-f,d-l,S-y).normalize(),t===Ln)s[5].setComponents(h+c,m+f,d+l,S+y).normalize();else if(t===zs)s[5].setComponents(c,f,l,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ss.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ss.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ss)}intersectsSprite(e){ss.center.set(0,0,0);let t=Kf.distanceTo(e.center);return ss.radius=.7071067811865476+t,ss.applyMatrix4(e.matrixWorld),this.intersectsSphere(ss)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if($o.x=s.normal.x>0?e.max.x:e.min.x,$o.y=s.normal.y>0?e.max.y:e.min.y,$o.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint($o)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},cu=new ft,ba=class i{constructor(){this.coordinateSystem=Ln,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];cu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ki),n[s].setFromProjectionMatrix(cu,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ki),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Ys=class extends Vn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new De(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ea=new P,Ta=new P,hu=new ft,Rr=new Xs,Ko=new ti,Ec=new P,uu=new P,wa=class extends Ct{constructor(e=new pt,t=new Ys){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ea.fromBufferAttribute(t,s-1),Ta.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ea.distanceTo(Ta);e.setAttribute("lineDistance",new Je(n,1))}else Be("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ko.copy(n.boundingSphere),Ko.applyMatrix4(s),Ko.radius+=r,e.ray.intersectsSphere(Ko)===!1)return;hu.copy(s).invert(),Rr.copy(e.ray).applyMatrix4(hu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,h=this.isLineSegments?2:1,u=n.index,f=n.attributes.position;if(u!==null){let m=Math.max(0,o.start),x=Math.min(u.count,o.start+o.count);for(let M=m,l=x-1;M<l;M+=h){let d=u.getX(M),p=u.getX(M+1),_=jo(this,e,Rr,c,d,p,M);_&&t.push(_)}if(this.isLineLoop){let M=u.getX(x-1),l=u.getX(m),d=jo(this,e,Rr,c,M,l,x-1);d&&t.push(d)}}else{let m=Math.max(0,o.start),x=Math.min(f.count,o.start+o.count);for(let M=m,l=x-1;M<l;M+=h){let d=jo(this,e,Rr,c,M,M+1,M);d&&t.push(d)}if(this.isLineLoop){let M=jo(this,e,Rr,c,x-1,m,x-1);M&&t.push(M)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function jo(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Ea.fromBufferAttribute(a,s),Ta.fromBufferAttribute(a,r),t.distanceSqToSegment(Ea,Ta,Ec,uu)>n)return;Ec.applyMatrix4(i.matrixWorld);let h=e.ray.origin.distanceTo(Ec);if(!(h<e.near||h>e.far))return{distance:h,point:uu.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var du=new P,fu=new P,rs=class extends wa{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)du.fromBufferAttribute(t,s),fu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+du.distanceTo(fu);e.setAttribute("lineDistance",new Je(n,1))}else Be("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Zs=class extends Vn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new De(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},pu=new ft,Dc=new Xs,Qo=new ti,ea=new P,yi=class extends Ct{constructor(e=new pt,t=new Zs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Qo.copy(n.boundingSphere),Qo.applyMatrix4(s),Qo.radius+=r,e.ray.intersectsSphere(Qo)===!1)return;pu.copy(s).invert(),Dc.copy(e.ray).applyMatrix4(pu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,h=n.index,g=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let x=f,M=m;x<M;x++){let l=h.getX(x);ea.fromBufferAttribute(g,l),mu(ea,l,c,s,e,t,this)}}else{let f=Math.max(0,o.start),m=Math.min(g.count,o.start+o.count);for(let x=f,M=m;x<M;x++)ea.fromBufferAttribute(g,x),mu(ea,x,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function mu(i,e,t,n,s,r,o){let a=Dc.distanceSqToPoint(i);if(a<t){let c=new P;Dc.closestPointToPoint(i,c),c.applyMatrix4(n);let h=s.ray.origin.distanceTo(c);if(h<s.near||h>s.far)return;r.push({distance:h,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Xr=class extends mn{constructor(e=[],t=ds,n,s,r,o,a,c,h,u){super(e,t,n,s,r,o,a,c,h,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Mi=class extends mn{constructor(e,t,n,s,r,o,a,c,h){super(e,t,n,s,r,o,a,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Si=class extends mn{constructor(e,t,n=Xn,s,r,o,a=jt,c=jt,h,u=xi,g=1){if(u!==xi&&u!==Ti)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:g};super(f,s,r,o,a,c,u,n,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Gs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},qr=class extends Si{constructor(e,t=Xn,n=ds,s,r,o=jt,a=jt,c,h=xi){let u={width:e,height:e,depth:1},g=[u,u,u,u,u,u];super(e,e,t,n,s,r,o,a,c,h),this.image=g,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Yr=class extends mn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},St=class i extends pt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],h=[],u=[],g=[],f=0,m=0;x("z","y","x",-1,-1,n,t,e,o,r,0),x("z","y","x",1,-1,n,t,-e,o,r,1),x("x","z","y",1,1,e,n,t,s,o,2),x("x","z","y",1,-1,e,n,-t,s,o,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Je(h,3)),this.setAttribute("normal",new Je(u,3)),this.setAttribute("uv",new Je(g,2));function x(M,l,d,p,_,y,S,E,v,b,C){let R=y/v,N=S/b,U=y/2,W=S/2,L=E/2,B=v+1,Y=b+1,O=0,te=0,X=new P;for(let se=0;se<Y;se++){let re=se*N-W;for(let z=0;z<B;z++){let ae=z*R-U;X[M]=ae*p,X[l]=re*_,X[d]=L,h.push(X.x,X.y,X.z),X[M]=0,X[l]=0,X[d]=E>0?1:-1,u.push(X.x,X.y,X.z),g.push(z/v),g.push(1-se/b),O+=1}}for(let se=0;se<b;se++)for(let re=0;re<v;re++){let z=f+re+B*se,ae=f+re+B*(se+1),Z=f+(re+1)+B*(se+1),oe=f+(re+1)+B*se;c.push(z,ae,oe),c.push(ae,Z,oe),te+=6}a.addGroup(m,te,C),m+=te,f+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Zr=class i extends pt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],c=[],h=[],u=t/2,g=Math.PI/2*e,f=t,m=2*g+f,x=n*2+r,M=s+1,l=new P,d=new P;for(let p=0;p<=x;p++){let _=0,y=0,S=0,E=0;if(p<=n){let C=p/n,R=C*Math.PI/2;y=-u-e*Math.cos(R),S=e*Math.sin(R),E=-e*Math.cos(R),_=C*g}else if(p<=n+r){let C=(p-n)/r;y=-u+C*t,S=e,E=0,_=g+C*f}else{let C=(p-n-r)/n,R=C*Math.PI/2;y=u+e*Math.sin(R),S=e*Math.cos(R),E=e*Math.sin(R),_=g+f+C*g}let v=Math.max(0,Math.min(1,_/m)),b=0;p===0?b=.5/s:p===x&&(b=-.5/s);for(let C=0;C<=s;C++){let R=C/s,N=R*Math.PI*2,U=Math.sin(N),W=Math.cos(N);d.x=-S*W,d.y=y,d.z=S*U,a.push(d.x,d.y,d.z),l.set(-S*W,E,S*U),l.normalize(),c.push(l.x,l.y,l.z),h.push(R+b,v)}if(p>0){let C=(p-1)*M;for(let R=0;R<s;R++){let N=C+R,U=C+R+1,W=p*M+R,L=p*M+R+1;o.push(N,U,W),o.push(U,L,W)}}}this.setIndex(o),this.setAttribute("position",new Je(a,3)),this.setAttribute("normal",new Je(c,3)),this.setAttribute("uv",new Je(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Dn=class i extends pt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],c=[],h=new P,u=new ue;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let g=0,f=3;g<=t;g++,f+=3){let m=n+g/t*s;h.x=e*Math.cos(m),h.y=e*Math.sin(m),o.push(h.x,h.y,h.z),a.push(0,0,1),u.x=(o[f]/e+1)/2,u.y=(o[f+1]/e+1)/2,c.push(u.x,u.y)}for(let g=1;g<=t;g++)r.push(g,g+1,0);this.setIndex(r),this.setAttribute("position",new Je(o,3)),this.setAttribute("normal",new Je(a,3)),this.setAttribute("uv",new Je(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},lt=class i extends pt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let h=this;s=Math.floor(s),r=Math.floor(r);let u=[],g=[],f=[],m=[],x=0,M=[],l=n/2,d=0;p(),o===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(u),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(m,2));function p(){let y=new P,S=new P,E=0,v=(t-e)/n;for(let b=0;b<=r;b++){let C=[],R=b/r,N=R*(t-e)+e;for(let U=0;U<=s;U++){let W=U/s,L=W*c+a,B=Math.sin(L),Y=Math.cos(L);S.x=N*B,S.y=-R*n+l,S.z=N*Y,g.push(S.x,S.y,S.z),y.set(B,v,Y).normalize(),f.push(y.x,y.y,y.z),m.push(W,1-R),C.push(x++)}M.push(C)}for(let b=0;b<s;b++)for(let C=0;C<r;C++){let R=M[C][b],N=M[C+1][b],U=M[C+1][b+1],W=M[C][b+1];(e>0||C!==0)&&(u.push(R,N,W),E+=3),(t>0||C!==r-1)&&(u.push(N,U,W),E+=3)}h.addGroup(d,E,0),d+=E}function _(y){let S=x,E=new ue,v=new P,b=0,C=y===!0?e:t,R=y===!0?1:-1;for(let U=1;U<=s;U++)g.push(0,l*R,0),f.push(0,R,0),m.push(.5,.5),x++;let N=x;for(let U=0;U<=s;U++){let L=U/s*c+a,B=Math.cos(L),Y=Math.sin(L);v.x=C*Y,v.y=l*R,v.z=C*B,g.push(v.x,v.y,v.z),f.push(0,R,0),E.x=B*.5+.5,E.y=Y*.5*R+.5,m.push(E.x,E.y),x++}for(let U=0;U<s;U++){let W=S+U,L=N+U;y===!0?u.push(L,L+1,W):u.push(L+1,L,W),b+=3}h.addGroup(d,b,y===!0?1:2),d+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},st=class i extends lt{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Js=class i extends pt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),h(n),u(),this.setAttribute("position",new Je(r,3)),this.setAttribute("normal",new Je(r.slice(),3)),this.setAttribute("uv",new Je(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(p){let _=new P,y=new P,S=new P;for(let E=0;E<t.length;E+=3)m(t[E+0],_),m(t[E+1],y),m(t[E+2],S),c(_,y,S,p)}function c(p,_,y,S){let E=S+1,v=[];for(let b=0;b<=E;b++){v[b]=[];let C=p.clone().lerp(y,b/E),R=_.clone().lerp(y,b/E),N=E-b;for(let U=0;U<=N;U++)U===0&&b===E?v[b][U]=C:v[b][U]=C.clone().lerp(R,U/N)}for(let b=0;b<E;b++)for(let C=0;C<2*(E-b)-1;C++){let R=Math.floor(C/2);C%2===0?(f(v[b][R+1]),f(v[b+1][R]),f(v[b][R])):(f(v[b][R+1]),f(v[b+1][R+1]),f(v[b+1][R]))}}function h(p){let _=new P;for(let y=0;y<r.length;y+=3)_.x=r[y+0],_.y=r[y+1],_.z=r[y+2],_.normalize().multiplyScalar(p),r[y+0]=_.x,r[y+1]=_.y,r[y+2]=_.z}function u(){let p=new P;for(let _=0;_<r.length;_+=3){p.x=r[_+0],p.y=r[_+1],p.z=r[_+2];let y=l(p)/2/Math.PI+.5,S=d(p)/Math.PI+.5;o.push(y,1-S)}x(),g()}function g(){for(let p=0;p<o.length;p+=6){let _=o[p+0],y=o[p+2],S=o[p+4],E=Math.max(_,y,S),v=Math.min(_,y,S);E>.9&&v<.1&&(_<.2&&(o[p+0]+=1),y<.2&&(o[p+2]+=1),S<.2&&(o[p+4]+=1))}}function f(p){r.push(p.x,p.y,p.z)}function m(p,_){let y=p*3;_.x=e[y+0],_.y=e[y+1],_.z=e[y+2]}function x(){let p=new P,_=new P,y=new P,S=new P,E=new ue,v=new ue,b=new ue;for(let C=0,R=0;C<r.length;C+=9,R+=6){p.set(r[C+0],r[C+1],r[C+2]),_.set(r[C+3],r[C+4],r[C+5]),y.set(r[C+6],r[C+7],r[C+8]),E.set(o[R+0],o[R+1]),v.set(o[R+2],o[R+3]),b.set(o[R+4],o[R+5]),S.copy(p).add(_).add(y).divideScalar(3);let N=l(S);M(E,R+0,p,N),M(v,R+2,_,N),M(b,R+4,y,N)}}function M(p,_,y,S){S<0&&p.x===1&&(o[_]=p.x-1),y.x===0&&y.z===0&&(o[_]=S/2/Math.PI+.5)}function l(p){return Math.atan2(p.z,-p.x)}function d(p){return Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var ta=new P,na=new P,Tc=new P,ia=new Kn,Jr=class extends pt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(ca*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,h=[0,0,0],u=["a","b","c"],g=new Array(3),f=new Map,m=[];for(let x=0;x<c;x+=3){o?(h[0]=o.getX(x),h[1]=o.getX(x+1),h[2]=o.getX(x+2)):(h[0]=x,h[1]=x+1,h[2]=x+2);let{a:M,b:l,c:d}=ia;if(M.fromBufferAttribute(a,h[0]),l.fromBufferAttribute(a,h[1]),d.fromBufferAttribute(a,h[2]),ia.getNormal(Tc),g[0]=`${Math.round(M.x*s)},${Math.round(M.y*s)},${Math.round(M.z*s)}`,g[1]=`${Math.round(l.x*s)},${Math.round(l.y*s)},${Math.round(l.z*s)}`,g[2]=`${Math.round(d.x*s)},${Math.round(d.y*s)},${Math.round(d.z*s)}`,!(g[0]===g[1]||g[1]===g[2]||g[2]===g[0]))for(let p=0;p<3;p++){let _=(p+1)%3,y=g[p],S=g[_],E=ia[u[p]],v=ia[u[_]],b=`${y}_${S}`,C=`${S}_${y}`,R=f.get(C);R?(Tc.dot(R.normal)<=r&&(m.push(E.x,E.y,E.z),m.push(v.x,v.y,v.z)),f.set(C,null)):f.has(b)||f.set(b,{index0:h[p],index1:h[_],normal:Tc.clone()})}}for(let x of f.values())if(x){let{index0:M,index1:l}=x;ta.fromBufferAttribute(a,M),na.fromBufferAttribute(a,l),m.push(ta.x,ta.y,ta.z),m.push(na.x,na.y,na.z)}this.setAttribute("position",new Je(m,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Un=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Be("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,h;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),h=n[s]-o,h<0)a=s+1;else if(h>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let u=n[s],f=n[s+1]-u,m=(o-u)/f;return(s+m)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new ue:new P);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new P,s=[],r=[],o=[],a=new P,c=new ft;for(let m=0;m<=e;m++){let x=m/e;s[m]=this.getTangentAt(x,new P)}r[0]=new P,o[0]=new P;let h=Number.MAX_VALUE,u=Math.abs(s[0].x),g=Math.abs(s[0].y),f=Math.abs(s[0].z);u<=h&&(h=u,n.set(1,0,0)),g<=h&&(h=g,n.set(0,1,0)),f<=h&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let m=1;m<=e;m++){if(r[m]=r[m-1].clone(),o[m]=o[m-1].clone(),a.crossVectors(s[m-1],s[m]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos(it(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(c.makeRotationAxis(a,x))}o[m].crossVectors(s[m],r[m])}if(t===!0){let m=Math.acos(it(r[0].dot(r[e]),-1,1));m/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(m=-m);for(let x=1;x<=e;x++)r[x].applyMatrix4(c.makeRotationAxis(s[x],m*x)),o[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},$r=class extends Un{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new ue){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),h=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),g=Math.sin(this.aRotation),f=c-this.aX,m=h-this.aY;c=f*u-m*g+this.aX,h=f*g+m*u+this.aY}return n.set(c,h)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Aa=class extends $r{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function ih(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,h){s(o,a,h*(a-r),h*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,h,u,g){let f=(o-r)/h-(a-r)/(h+u)+(a-o)/u,m=(a-o)/u-(c-o)/(u+g)+(c-a)/g;f*=u,m*=u,s(o,a,f,m)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var gu=new P,xu=new P,wc=new ih,Ac=new ih,Rc=new ih,$s=class extends Un{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new P){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let h,u;this.closed||a>0?h=s[(a-1)%r]:(xu.subVectors(s[0],s[1]).add(s[0]),h=xu);let g=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(gu.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=gu),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,x=Math.pow(h.distanceToSquared(g),m),M=Math.pow(g.distanceToSquared(f),m),l=Math.pow(f.distanceToSquared(u),m);M<1e-4&&(M=1),x<1e-4&&(x=M),l<1e-4&&(l=M),wc.initNonuniformCatmullRom(h.x,g.x,f.x,u.x,x,M,l),Ac.initNonuniformCatmullRom(h.y,g.y,f.y,u.y,x,M,l),Rc.initNonuniformCatmullRom(h.z,g.z,f.z,u.z,x,M,l)}else this.curveType==="catmullrom"&&(wc.initCatmullRom(h.x,g.x,f.x,u.x,this.tension),Ac.initCatmullRom(h.y,g.y,f.y,u.y,this.tension),Rc.initCatmullRom(h.z,g.z,f.z,u.z,this.tension));return n.set(wc.calc(c),Ac.calc(c),Rc.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function _u(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function jf(i,e){let t=1-i;return t*t*e}function Qf(i,e){return 2*(1-i)*i*e}function ep(i,e){return i*i*e}function Pr(i,e,t,n){return jf(i,e)+Qf(i,t)+ep(i,n)}function tp(i,e){let t=1-i;return t*t*t*e}function np(i,e){let t=1-i;return 3*t*t*i*e}function ip(i,e){return 3*(1-i)*i*i*e}function sp(i,e){return i*i*i*e}function Ir(i,e,t,n,s){return tp(i,e)+np(i,t)+ip(i,n)+sp(i,s)}var Ra=class extends Un{constructor(e=new ue,t=new ue,n=new ue,s=new ue){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ue){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ir(e,s.x,r.x,o.x,a.x),Ir(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ca=class extends Un{constructor(e=new P,t=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ir(e,s.x,r.x,o.x,a.x),Ir(e,s.y,r.y,o.y,a.y),Ir(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Pa=class extends Un{constructor(e=new ue,t=new ue){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ue){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ue){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ia=class extends Un{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new P){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},La=class extends Un{constructor(e=new ue,t=new ue,n=new ue){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ue){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Pr(e,s.x,r.x,o.x),Pr(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Kr=class extends Un{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Pr(e,s.x,r.x,o.x),Pr(e,s.y,r.y,o.y),Pr(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Na=class extends Un{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ue){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],h=s[o],u=s[o>s.length-2?s.length-1:o+1],g=s[o>s.length-3?s.length-1:o+2];return n.set(_u(a,c.x,h.x,u.x,g.x),_u(a,c.y,h.y,u.y,g.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ue().fromArray(s))}return this}},rp=Object.freeze({__proto__:null,ArcCurve:Aa,CatmullRomCurve3:$s,CubicBezierCurve:Ra,CubicBezierCurve3:Ca,EllipseCurve:$r,LineCurve:Pa,LineCurve3:Ia,QuadraticBezierCurve:La,QuadraticBezierCurve3:Kr,SplineCurve:Na});var Wt=class i extends Js{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},os=class i extends pt{constructor(e=[new ue(0,-.5),new ue(.5,0),new ue(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=it(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],h=[],u=1/t,g=new P,f=new ue,m=new P,x=new P,M=new P,l=0,d=0;for(let p=0;p<=e.length-1;p++)switch(p){case 0:l=e[p+1].x-e[p].x,d=e[p+1].y-e[p].y,m.x=d*1,m.y=-l,m.z=d*0,M.copy(m),m.normalize(),c.push(m.x,m.y,m.z);break;case e.length-1:M.normalize(),c.push(M.x,M.y,M.z);break;default:l=e[p+1].x-e[p].x,d=e[p+1].y-e[p].y,m.x=d*1,m.y=-l,m.z=d*0,x.copy(m),m.x+=M.x,m.y+=M.y,m.z+=M.z,m.normalize(),c.push(m.x,m.y,m.z),M.copy(x)}for(let p=0;p<=t;p++){let _=n+p*u*s,y=Math.sin(_),S=Math.cos(_);for(let E=0;E<=e.length-1;E++){g.x=e[E].x*y,g.y=e[E].y,g.z=e[E].x*S,o.push(g.x,g.y,g.z),f.x=p/t,f.y=E/(e.length-1),a.push(f.x,f.y);let v=c[3*E+0]*y,b=c[3*E+1],C=c[3*E+0]*S;h.push(v,b,C)}}for(let p=0;p<t;p++)for(let _=0;_<e.length-1;_++){let y=_+p*e.length,S=y,E=y+e.length,v=y+e.length+1,b=y+1;r.push(S,E,b),r.push(v,b,E)}this.setIndex(r),this.setAttribute("position",new Je(o,3)),this.setAttribute("uv",new Je(a,2)),this.setAttribute("normal",new Je(h,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},Gi=class i extends Js{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},as=class i extends pt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),h=a+1,u=c+1,g=e/a,f=t/c,m=[],x=[],M=[],l=[];for(let d=0;d<u;d++){let p=d*f-o;for(let _=0;_<h;_++){let y=_*g-r;x.push(y,-p,0),M.push(0,0,1),l.push(_/a),l.push(1-d/c)}}for(let d=0;d<c;d++)for(let p=0;p<a;p++){let _=p+h*d,y=p+h*(d+1),S=p+1+h*(d+1),E=p+1+h*d;m.push(_,y,E),m.push(y,S,E)}this.setIndex(m),this.setAttribute("position",new Je(x,3)),this.setAttribute("normal",new Je(M,3)),this.setAttribute("uv",new Je(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ve=class i extends pt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),h=0,u=[],g=new P,f=new P,m=[],x=[],M=[],l=[];for(let d=0;d<=n;d++){let p=[],_=d/n,y=o+_*a,S=e*Math.cos(y),E=Math.sqrt(e*e-S*S),v=0;d===0&&o===0?v=.5/t:d===n&&c===Math.PI&&(v=-.5/t);for(let b=0;b<=t;b++){let C=b/t,R=s+C*r;g.x=-E*Math.cos(R),g.y=S,g.z=E*Math.sin(R),x.push(g.x,g.y,g.z),f.copy(g).normalize(),M.push(f.x,f.y,f.z),l.push(C+v,1-_),p.push(h++)}u.push(p)}for(let d=0;d<n;d++)for(let p=0;p<t;p++){let _=u[d][p+1],y=u[d][p],S=u[d+1][p],E=u[d+1][p+1];(d!==0||o>0)&&m.push(_,y,E),(d!==n-1||c<Math.PI)&&m.push(y,S,E)}this.setIndex(m),this.setAttribute("position",new Je(x,3)),this.setAttribute("normal",new Je(M,3)),this.setAttribute("uv",new Je(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},ls=class i extends Js{constructor(e=1,t=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Pt=class i extends pt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],h=[],u=[],g=[],f=new P,m=new P,x=new P;for(let M=0;M<=n;M++){let l=o+M/n*a;for(let d=0;d<=s;d++){let p=d/s*r;m.x=(e+t*Math.cos(l))*Math.cos(p),m.y=(e+t*Math.cos(l))*Math.sin(p),m.z=t*Math.sin(l),h.push(m.x,m.y,m.z),f.x=e*Math.cos(p),f.y=e*Math.sin(p),x.subVectors(m,f).normalize(),u.push(x.x,x.y,x.z),g.push(d/s),g.push(M/n)}}for(let M=1;M<=n;M++)for(let l=1;l<=s;l++){let d=(s+1)*M+l-1,p=(s+1)*(M-1)+l-1,_=(s+1)*(M-1)+l,y=(s+1)*M+l;c.push(d,p,y),c.push(p,_,y)}this.setIndex(c),this.setAttribute("position",new Je(h,3)),this.setAttribute("normal",new Je(u,3)),this.setAttribute("uv",new Je(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var jr=class i extends pt{constructor(e=new Kr(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new P,c=new P,h=new ue,u=new P,g=[],f=[],m=[],x=[];M(),this.setIndex(x),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(m,2));function M(){for(let _=0;_<t;_++)l(_);l(r===!1?t:0),p(),d()}function l(_){u=e.getPointAt(_/t,u);let y=o.normals[_],S=o.binormals[_];for(let E=0;E<=s;E++){let v=E/s*Math.PI*2,b=Math.sin(v),C=-Math.cos(v);c.x=C*y.x+b*S.x,c.y=C*y.y+b*S.y,c.z=C*y.z+b*S.z,c.normalize(),f.push(c.x,c.y,c.z),a.x=u.x+n*c.x,a.y=u.y+n*c.y,a.z=u.z+n*c.z,g.push(a.x,a.y,a.z)}}function d(){for(let _=1;_<=t;_++)for(let y=1;y<=s;y++){let S=(s+1)*(_-1)+(y-1),E=(s+1)*_+(y-1),v=(s+1)*_+y,b=(s+1)*(_-1)+y;x.push(S,E,b),x.push(E,v,b)}}function p(){for(let _=0;_<=t;_++)for(let y=0;y<=s;y++)h.x=_/t,h.y=y/s,m.push(h.x,h.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new rp[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function ms(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(vu(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(vu(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function hn(i){let e={};for(let t=0;t<i.length;t++){let n=ms(i[t]);for(let s in n)e[s]=n[s]}return e}function vu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function op(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function sh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:nt.workingColorSpace}var Ai={clone:ms,merge:hn},ap=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,lp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,et=class extends Vn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ap,this.fragmentShader=lp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ms(e.uniforms),this.uniformsGroups=op(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new De().setHex(s.value);break;case"v2":this.uniforms[n].value=new ue().fromArray(s.value);break;case"v3":this.uniforms[n].value=new P().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Rt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new We().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ft().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ks=class extends et{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Hi=class extends Vn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new De(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dl,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _i,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Da=class extends Vn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=$u,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ua=class extends Vn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ns(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function sa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Vi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Fa=class extends Vi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ic,endingEnd:Ic}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Lc:r=e,a=2*t-n;break;case Nc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Lc:o=e,c=2*n-t;break;case Nc:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let h=(n-t)*.5,u=this.valueSize;this._weightPrev=h/(t-a),this._weightNext=h/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,h=c-a,u=this._offsetPrev,g=this._offsetNext,f=this._weightPrev,m=this._weightNext,x=(n-t)/(s-t),M=x*x,l=M*x,d=-f*l+2*f*M-f*x,p=(1+f)*l+(-1.5-2*f)*M+(-.5+f)*x+1,_=(-1-m)*l+(1.5+m)*M+.5*x,y=m*l-m*M;for(let S=0;S!==a;++S)r[S]=d*o[u+S]+p*o[h+S]+_*o[c+S]+y*o[g+S];return r}},Oa=class extends Vi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,h=c-a,u=(n-t)/(s-t),g=1-u;for(let f=0;f!==a;++f)r[f]=o[h+f]*g+o[c+f]*u;return r}},Ba=class extends Vi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},za=class extends Vi{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,h=c-a,u=this.inTangents,g=this.outTangents;if(!u||!g){let x=(n-t)/(s-t),M=1-x;for(let l=0;l!==a;++l)r[l]=o[h+l]*M+o[c+l]*x;return r}let f=a*2,m=e-1;for(let x=0;x!==a;++x){let M=o[h+x],l=o[c+x],d=m*f+x*2,p=g[d],_=g[d+1],y=e*f+x*2,S=u[y],E=u[y+1],v=hp(n,t,p,S,s);r[x]=fd(v,M,_,E,l)}return r}};function fd(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function cp(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function hp(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=fd(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let c=cp(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var bn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ns(t,this.TimeBufferType),this.values=Ns(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ns(e.times,Array),values:Ns(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),sa(e.settings)&&(n.settings={inTangents:Ns(e.settings.inTangents,Array),outTangents:Ns(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ba(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Oa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Fa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new za(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Lr:t=this.InterpolantFactoryMethodDiscrete;break;case _a:t=this.InterpolantFactoryMethodLinear;break;case aa:t=this.InterpolantFactoryMethodSmooth;break;case Pc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Be("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Lr;case this.InterpolantFactoryMethodLinear:return _a;case this.InterpolantFactoryMethodSmooth:return aa;case this.InterpolantFactoryMethodBezier:return Pc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;sa(this.settings)&&(yu(this.settings.inTangents,e),yu(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;sa(this.settings)&&(Mu(this.settings.inTangents,e),Mu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(He("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(He("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){He("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){He("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&If(s))for(let a=0,c=s.length;a!==c;++a){let h=s[a];if(isNaN(h)){He("KeyframeTrack: Value is not a valid number.",this,a,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===aa,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,h=e[a],u=e[a+1];if(h!==u&&(a!==1||h!==e[0]))if(s)c=!0;else{let g=a*n,f=g-n,m=g+n;for(let x=0;x!==n;++x){let M=t[g+x];if(M!==t[f+x]||M!==t[m+x]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let g=a*n,f=o*n;for(let m=0;m!==n;++m)t[f+m]=t[g+m]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,h=0;h!==n;++h)t[c+h]=t[a+h];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,sa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function yu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Mu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}bn.prototype.ValueTypeName="";bn.prototype.TimeBufferType=Float32Array;bn.prototype.ValueBufferType=Float32Array;bn.prototype.DefaultInterpolation=_a;var Wi=class extends bn{constructor(e,t,n){super(e,t,n)}};Wi.prototype.ValueTypeName="bool";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=Lr;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var ka=class extends bn{constructor(e,t,n,s){super(e,t,n,s)}};ka.prototype.ValueTypeName="color";var Ga=class extends bn{constructor(e,t,n,s){super(e,t,n,s)}};Ga.prototype.ValueTypeName="number";var Ha=class extends Vi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),h=e*a;for(let u=h+a;h!==u;h+=4)Nn.slerpFlat(r,0,o,h-a,o,h,c);return r}},Qr=class extends bn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Ha(this.times,this.values,this.getValueSize(),e)}};Qr.prototype.ValueTypeName="quaternion";Qr.prototype.InterpolantFactoryMethodSmooth=void 0;var Xi=class extends bn{constructor(e,t,n){super(e,t,n)}};Xi.prototype.ValueTypeName="string";Xi.prototype.ValueBufferType=Array;Xi.prototype.DefaultInterpolation=Lr;Xi.prototype.InterpolantFactoryMethodLinear=void 0;Xi.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends bn{constructor(e,t,n,s){super(e,t,n,s)}};Va.prototype.ValueTypeName="vector";var Wa=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,g){return h.push(u,g),this},this.removeHandler=function(u){let g=h.indexOf(u);return g!==-1&&h.splice(g,2),this},this.getHandler=function(u){for(let g=0,f=h.length;g<f;g+=2){let m=h[g],x=h[g+1];if(m.global&&(m.lastIndex=0),m.test(u))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},pd=new Wa,Xa=class{constructor(e){this.manager=e!==void 0?e:pd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Xa.DEFAULT_MATERIAL_NAME="__DEFAULT";var js=class extends Ct{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new De(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},eo=class extends js{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new De(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Cc=new ft,Su=new P,bu=new P,to=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ue(512,512),this.mapType=xn,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ki,this._frameExtents=new ue(1,1),this._viewportCount=1,this._viewports=[new Rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Su.setFromMatrixPosition(e.matrixWorld),t.position.copy(Su),bu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(bu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Cc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Cc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,h=s?s.y/r.y:0;e.coordinateSystem===zs||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+h,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+h,0,0,.5,.5,0,0,0,1),t.multiply(Cc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ra=new P,oa=new Nn,$n=new P,no=class extends Ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ra,oa,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,oa,$n.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ra,oa,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,oa,$n.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},zi=new P,Eu=new ue,Tu=new ue,cn=class extends no{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=va*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ca*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return va*2*Math.atan(Math.tan(ca*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(zi.x,zi.y).multiplyScalar(-e/zi.z),zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(zi.x,zi.y).multiplyScalar(-e/zi.z)}getViewSize(e,t){return this.getViewBounds(e,Eu,Tu),t.subVectors(Tu,Eu)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ca*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,h=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/h,s*=o.width/c,n*=o.height/h}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Uc=class extends to{constructor(){super(new cn(90,1,.5,500)),this.isPointLightShadow=!0}},Qs=class extends js{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Uc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},cs=class extends no{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,o=r+h*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Fc=class extends to{constructor(){super(new cs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},er=class extends js{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.shadow=new Fc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ds=-90,Us=1,tr=class extends Ct{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new cn(Ds,Us,e,t);s.layers=this.layers,this.add(s);let r=new cn(Ds,Us,e,t);r.layers=this.layers,this.add(r);let o=new cn(Ds,Us,e,t);o.layers=this.layers,this.add(o);let a=new cn(Ds,Us,e,t);a.layers=this.layers,this.add(a);let c=new cn(Ds,Us,e,t);c.layers=this.layers,this.add(c);let h=new cn(Ds,Us,e,t);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let h of t)this.remove(h);if(e===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===zs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let h of t)this.add(h),h.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,h,u]=this.children,g=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let l=!1;e.isWebGLRenderer===!0?l=e.state.buffers.depth.getReversed():l=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),l&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),l&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),l&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),l&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),l&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),n.texture.mipmapsAutoUpdate=M,e.setRenderTarget(n,5,s),l&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(g,f,m),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},qa=class extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},io=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=up.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function up(){this._document.hidden===!1&&this.reset()}var rh="\\[\\]\\.:\\/",dp=new RegExp("["+rh+"]","g"),oh="[^"+rh+"]",fp="[^"+rh.replace("\\.","")+"]",pp=/((?:WC+[\/:])*)/.source.replace("WC",oh),mp=/(WCOD+)?/.source.replace("WCOD",fp),gp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",oh),xp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",oh),_p=new RegExp("^"+pp+mp+gp+xp+"$"),vp=["material","materials","bones","map"],Oc=class{constructor(e,t,n){let s=n||Et.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Et=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(dp,"")}static parseTrackName(e){let t=_p.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);vp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Be("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=t.objectIndex;switch(n){case"materials":if(!e.material){He("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){He("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){He("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===h){h=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){He("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){He("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){He("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(h!==void 0){if(e[h]===void 0){He("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let o=e[s];if(o===void 0){let h=t.nodeName;He("PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){He("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){He("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Et.Composite=Oc;Et.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Et.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Et.prototype.GetterByBindingType=[Et.prototype._getValue_direct,Et.prototype._getValue_array,Et.prototype._getValue_arrayElement,Et.prototype._getValue_toArray];Et.prototype.SetterByBindingTypeAndVersioning=[[Et.prototype._setValue_direct,Et.prototype._setValue_direct_setNeedsUpdate,Et.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_array,Et.prototype._setValue_array_setNeedsUpdate,Et.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_arrayElement,Et.prototype._setValue_arrayElement_setNeedsUpdate,Et.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_fromArray,Et.prototype._setValue_fromArray_setNeedsUpdate,Et.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var b_=new Float32Array(1);var dh=class dh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};dh.prototype.isMatrix2=!0;var Bc=dh;function ah(i,e,t,n){let s=yp(n);switch(t){case $c:return i*e;case el:return i*e/s.components*s.byteLength;case tl:return i*e/s.components*s.byteLength;case Yi:return i*e*2/s.components*s.byteLength;case nl:return i*e*2/s.components*s.byteLength;case Kc:return i*e*3/s.components*s.byteLength;case qn:return i*e*4/s.components*s.byteLength;case il:return i*e*4/s.components*s.byteLength;case fo:case po:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case mo:case go:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case rl:case al:return Math.max(i,16)*Math.max(e,8)/4;case sl:case ol:return Math.max(i,8)*Math.max(e,8)/2;case ll:case cl:case ul:case dl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case hl:case xo:case fl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ml:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case gl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case xl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case _l:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case vl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case yl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ml:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case bl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case El:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Tl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case wl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Al:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Rl:case Cl:case Pl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Il:case Ll:return Math.ceil(i/4)*Math.ceil(e/4)*8;case _o:case Nl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function yp(i){switch(i){case xn:case qc:return{byteLength:1,components:1};case sr:case Yc:case Xt:return{byteLength:2,components:1};case ja:case Qa:return{byteLength:2,components:4};case Xn:case Ka:case Fn:return{byteLength:4,components:1};case Zc:case Jc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Fd(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function wp(i){let e=new WeakMap;function t(a,c){let h=a.array,u=a.usage,g=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,u),a.onUploadCallback();let m;if(h instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=i.HALF_FLOAT;else if(h instanceof Uint16Array)a.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=i.SHORT;else if(h instanceof Uint32Array)m=i.UNSIGNED_INT;else if(h instanceof Int32Array)m=i.INT;else if(h instanceof Int8Array)m=i.BYTE;else if(h instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:a.version,size:g}}function n(a,c,h){let u=c.array,g=c.updateRanges;if(i.bindBuffer(h,a),g.length===0)i.bufferSubData(h,0,u);else{g.sort((m,x)=>m.start-x.start);let f=0;for(let m=1;m<g.length;m++){let x=g[f],M=g[m];M.start<=x.start+x.count+1?x.count=Math.max(x.count,M.start+M.count-x.start):(++f,g[f]=M)}g.length=f+1;for(let m=0,x=g.length;m<x;m++){let M=g[m];i.bufferSubData(h,M.start*u.BYTES_PER_ELEMENT,u,M.start,M.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let h=e.get(a);if(h===void 0)e.set(a,t(a,c));else if(h.version<a.version){if(h.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,a,c),h.version=a.version}}return{get:s,remove:r,update:o}}var Ap=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Cp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Pp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ip=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Np=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Dp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Up=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Fp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Op=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Bp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,zp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,kp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Gp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Yp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Zp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Jp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,$p=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Kp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,jp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,em=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,nm="gl_FragColor = linearToOutputTexel( gl_FragColor );",im=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,rm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,om=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,am=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,lm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,cm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,um=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,fm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,pm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,_m=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,vm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ym=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Mm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,bm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Em=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Tm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,wm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Am=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rm=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Cm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Pm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Im=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Nm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Um=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Fm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Om=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Bm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,zm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,km=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Vm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Xm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,qm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ym=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Jm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$m=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Km=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,jm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,e0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,t0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,n0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,i0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,s0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,r0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,o0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,a0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,l0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,c0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,h0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,u0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,d0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,f0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,p0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,m0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,g0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,x0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,v0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,y0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,M0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,S0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,b0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,E0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,T0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,w0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,A0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,C0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,I0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,N0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,D0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,U0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,F0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,O0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,B0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,z0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,k0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,G0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,V0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,W0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,X0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,q0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Y0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Z0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,J0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,K0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,j0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Q0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,eg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,tg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ng=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ig=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,tt={alphahash_fragment:Ap,alphahash_pars_fragment:Rp,alphamap_fragment:Cp,alphamap_pars_fragment:Pp,alphatest_fragment:Ip,alphatest_pars_fragment:Lp,aomap_fragment:Np,aomap_pars_fragment:Dp,batching_pars_vertex:Up,batching_vertex:Fp,begin_vertex:Op,beginnormal_vertex:Bp,bsdfs:zp,iridescence_fragment:kp,bumpmap_pars_fragment:Gp,clipping_planes_fragment:Hp,clipping_planes_pars_fragment:Vp,clipping_planes_pars_vertex:Wp,clipping_planes_vertex:Xp,color_fragment:qp,color_pars_fragment:Yp,color_pars_vertex:Zp,color_vertex:Jp,common:$p,defaultnormal_vertex:Kp,displacementmap_pars_vertex:jp,displacementmap_vertex:Qp,emissivemap_fragment:em,emissivemap_pars_fragment:tm,colorspace_fragment:nm,colorspace_pars_fragment:im,envmap_fragment:sm,envmap_common_pars_fragment:rm,envmap_pars_fragment:om,envmap_pars_vertex:am,envmap_physical_pars_fragment:_m,envmap_vertex:lm,fog_vertex:cm,fog_pars_vertex:hm,fog_fragment:um,fog_pars_fragment:dm,gradientmap_pars_fragment:fm,lightmap_pars_fragment:pm,lights_lambert_fragment:mm,lights_lambert_pars_fragment:gm,lights_pars_begin:xm,lights_toon_fragment:vm,lights_toon_pars_fragment:ym,lights_phong_fragment:Mm,lights_phong_pars_fragment:Sm,lights_physical_fragment:bm,lights_physical_pars_fragment:Em,lights_fragment_begin:Tm,lights_fragment_maps:wm,lights_fragment_end:Am,lightprobes_pars_fragment:Rm,logdepthbuf_fragment:Cm,logdepthbuf_pars_fragment:Pm,logdepthbuf_pars_vertex:Im,logdepthbuf_vertex:Lm,map_fragment:Nm,map_pars_fragment:Dm,map_particle_fragment:Um,map_particle_pars_fragment:Fm,metalnessmap_fragment:Om,metalnessmap_pars_fragment:Bm,morphinstance_vertex:zm,morphcolor_vertex:km,morphnormal_vertex:Gm,morphtarget_pars_vertex:Hm,morphtarget_vertex:Vm,normal_fragment_begin:Wm,normal_fragment_maps:Xm,normal_pars_fragment:qm,normal_pars_vertex:Ym,normal_vertex:Zm,normalmap_pars_fragment:Jm,clearcoat_normal_fragment_begin:$m,clearcoat_normal_fragment_maps:Km,clearcoat_pars_fragment:jm,iridescence_pars_fragment:Qm,opaque_fragment:e0,packing:t0,premultiplied_alpha_fragment:n0,project_vertex:i0,dithering_fragment:s0,dithering_pars_fragment:r0,roughnessmap_fragment:o0,roughnessmap_pars_fragment:a0,shadowmap_pars_fragment:l0,shadowmap_pars_vertex:c0,shadowmap_vertex:h0,shadowmask_pars_fragment:u0,skinbase_vertex:d0,skinning_pars_vertex:f0,skinning_vertex:p0,skinnormal_vertex:m0,specularmap_fragment:g0,specularmap_pars_fragment:x0,tonemapping_fragment:_0,tonemapping_pars_fragment:v0,transmission_fragment:y0,transmission_pars_fragment:M0,uv_pars_fragment:S0,uv_pars_vertex:b0,uv_vertex:E0,worldpos_vertex:T0,background_vert:w0,background_frag:A0,backgroundCube_vert:R0,backgroundCube_frag:C0,cube_vert:P0,cube_frag:I0,depth_vert:L0,depth_frag:N0,distance_vert:D0,distance_frag:U0,equirect_vert:F0,equirect_frag:O0,linedashed_vert:B0,linedashed_frag:z0,meshbasic_vert:k0,meshbasic_frag:G0,meshlambert_vert:H0,meshlambert_frag:V0,meshmatcap_vert:W0,meshmatcap_frag:X0,meshnormal_vert:q0,meshnormal_frag:Y0,meshphong_vert:Z0,meshphong_frag:J0,meshphysical_vert:$0,meshphysical_frag:K0,meshtoon_vert:j0,meshtoon_frag:Q0,points_vert:eg,points_frag:tg,shadow_vert:ng,shadow_frag:ig,sprite_vert:sg,sprite_frag:rg},be={common:{diffuse:{value:new De(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new De(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new De(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new De(16777215)},opacity:{value:1},center:{value:new ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},ri={basic:{uniforms:hn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.fog]),vertexShader:tt.meshbasic_vert,fragmentShader:tt.meshbasic_frag},lambert:{uniforms:hn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new De(0)},envMapIntensity:{value:1}}]),vertexShader:tt.meshlambert_vert,fragmentShader:tt.meshlambert_frag},phong:{uniforms:hn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new De(0)},specular:{value:new De(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:tt.meshphong_vert,fragmentShader:tt.meshphong_frag},standard:{uniforms:hn([be.common,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.roughnessmap,be.metalnessmap,be.fog,be.lights,{emissive:{value:new De(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag},toon:{uniforms:hn([be.common,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.gradientmap,be.fog,be.lights,{emissive:{value:new De(0)}}]),vertexShader:tt.meshtoon_vert,fragmentShader:tt.meshtoon_frag},matcap:{uniforms:hn([be.common,be.bumpmap,be.normalmap,be.displacementmap,be.fog,{matcap:{value:null}}]),vertexShader:tt.meshmatcap_vert,fragmentShader:tt.meshmatcap_frag},points:{uniforms:hn([be.points,be.fog]),vertexShader:tt.points_vert,fragmentShader:tt.points_frag},dashed:{uniforms:hn([be.common,be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:tt.linedashed_vert,fragmentShader:tt.linedashed_frag},depth:{uniforms:hn([be.common,be.displacementmap]),vertexShader:tt.depth_vert,fragmentShader:tt.depth_frag},normal:{uniforms:hn([be.common,be.bumpmap,be.normalmap,be.displacementmap,{opacity:{value:1}}]),vertexShader:tt.meshnormal_vert,fragmentShader:tt.meshnormal_frag},sprite:{uniforms:hn([be.sprite,be.fog]),vertexShader:tt.sprite_vert,fragmentShader:tt.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:tt.background_vert,fragmentShader:tt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:tt.backgroundCube_vert,fragmentShader:tt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:tt.cube_vert,fragmentShader:tt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:tt.equirect_vert,fragmentShader:tt.equirect_frag},distance:{uniforms:hn([be.common,be.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:tt.distance_vert,fragmentShader:tt.distance_frag},shadow:{uniforms:hn([be.lights,be.fog,{color:{value:new De(0)},opacity:{value:1}}]),vertexShader:tt.shadow_vert,fragmentShader:tt.shadow_frag}};ri.physical={uniforms:hn([ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new We},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new De(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new De(0)},specularColor:{value:new De(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag};var Fl={r:0,b:0,g:0},og=new ft,Od=new We;Od.set(-1,0,0,0,1,0,0,0,1);function ag(i,e,t,n,s,r){let o=new De(0),a=s===!0?0:1,c,h,u=null,g=0,f=null;function m(p){let _=p.isScene===!0?p.background:null;if(_&&_.isTexture){let y=p.backgroundBlurriness>0;_=e.get(_,y)}return _}function x(p){let _=!1,y=m(p);y===null?l(o,a):y&&y.isColor&&(l(y,1),_=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||_)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(p,_){let y=m(_);y&&y.isCubeTexture?(h===void 0&&(h=new kt(new St(1,1,1),new et({name:"BackgroundCubeMaterial",uniforms:ms(ri.backgroundCube.uniforms),vertexShader:ri.backgroundCube.vertexShader,fragmentShader:ri.backgroundCube.fragmentShader,side:Gt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(S,E,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(h)),h.material.uniforms.envMap.value=y,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(og.makeRotationFromEuler(_.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(Od),h.material.toneMapped=nt.getTransfer(y.colorSpace)!==mt,(u!==y||g!==y.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=y,g=y.version,f=i.toneMapping),h.layers.enableAll(),p.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new kt(new as(2,2),new et({name:"BackgroundMaterial",uniforms:ms(ri.background.uniforms),vertexShader:ri.background.vertexShader,fragmentShader:ri.background.fragmentShader,side:ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=nt.getTransfer(y.colorSpace)!==mt,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||g!==y.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=y,g=y.version,f=i.toneMapping),c.layers.enableAll(),p.unshift(c,c.geometry,c.material,0,0,null))}function l(p,_){p.getRGB(Fl,sh(i)),t.buffers.color.setClear(Fl.r,Fl.g,Fl.b,_,r)}function d(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(p,_=1){o.set(p),a=_,l(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(p){a=p,l(o,a)},render:x,addToRenderList:M,dispose:d}}function lg(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(N,U,W,L,B){let Y=!1,O=g(N,L,W,U);r!==O&&(r=O,h(r.object)),Y=m(N,L,W,B),Y&&x(N,L,W,B),B!==null&&e.update(B,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,y(N,U,W,L),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function c(){return i.createVertexArray()}function h(N){return i.bindVertexArray(N)}function u(N){return i.deleteVertexArray(N)}function g(N,U,W,L){let B=L.wireframe===!0,Y=n[U.id];Y===void 0&&(Y={},n[U.id]=Y);let O=N.isInstancedMesh===!0?N.id:0,te=Y[O];te===void 0&&(te={},Y[O]=te);let X=te[W.id];X===void 0&&(X={},te[W.id]=X);let se=X[B];return se===void 0&&(se=f(c()),X[B]=se),se}function f(N){let U=[],W=[],L=[];for(let B=0;B<t;B++)U[B]=0,W[B]=0,L[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:W,attributeDivisors:L,object:N,attributes:{},index:null}}function m(N,U,W,L){let B=r.attributes,Y=U.attributes,O=0,te=W.getAttributes();for(let X in te)if(te[X].location>=0){let re=B[X],z=Y[X];if(z===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(z=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(z=N.instanceColor)),re===void 0||re.attribute!==z||z&&re.data!==z.data)return!0;O++}return r.attributesNum!==O||r.index!==L}function x(N,U,W,L){let B={},Y=U.attributes,O=0,te=W.getAttributes();for(let X in te)if(te[X].location>=0){let re=Y[X];re===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(re=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(re=N.instanceColor));let z={};z.attribute=re,re&&re.data&&(z.data=re.data),B[X]=z,O++}r.attributes=B,r.attributesNum=O,r.index=L}function M(){let N=r.newAttributes;for(let U=0,W=N.length;U<W;U++)N[U]=0}function l(N){d(N,0)}function d(N,U){let W=r.newAttributes,L=r.enabledAttributes,B=r.attributeDivisors;W[N]=1,L[N]===0&&(i.enableVertexAttribArray(N),L[N]=1),B[N]!==U&&(i.vertexAttribDivisor(N,U),B[N]=U)}function p(){let N=r.newAttributes,U=r.enabledAttributes;for(let W=0,L=U.length;W<L;W++)U[W]!==N[W]&&(i.disableVertexAttribArray(W),U[W]=0)}function _(N,U,W,L,B,Y,O){O===!0?i.vertexAttribIPointer(N,U,W,B,Y):i.vertexAttribPointer(N,U,W,L,B,Y)}function y(N,U,W,L){M();let B=L.attributes,Y=W.getAttributes(),O=U.defaultAttributeValues;for(let te in Y){let X=Y[te];if(X.location>=0){let se=B[te];if(se===void 0&&(te==="instanceMatrix"&&N.instanceMatrix&&(se=N.instanceMatrix),te==="instanceColor"&&N.instanceColor&&(se=N.instanceColor)),se!==void 0){let re=se.normalized,z=se.itemSize,ae=e.get(se);if(ae===void 0)continue;let Z=ae.buffer,oe=ae.type,ye=ae.bytesPerElement,Ce=oe===i.INT||oe===i.UNSIGNED_INT||se.gpuType===Ka;if(se.isInterleavedBufferAttribute){let de=se.data,Oe=de.isInterleavedBuffer===!0?de.stride:de.itemSize,Ze=se.offset;if(de.isInstancedInterleavedBuffer||de.isInstancedBufferAttribute){for(let Ne=0;Ne<X.locationSize;Ne++)d(X.location+Ne,de.meshPerAttribute);N.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=de.meshPerAttribute*de.count)}else for(let Ne=0;Ne<X.locationSize;Ne++)l(X.location+Ne);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Ne=0;Ne<X.locationSize;Ne++)_(X.location+Ne,z/X.locationSize,oe,re,Oe*ye,(Ze+z/X.locationSize*Ne)*ye,Ce)}else{if(se.isInstancedBufferAttribute){for(let de=0;de<X.locationSize;de++)d(X.location+de,se.meshPerAttribute);N.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let de=0;de<X.locationSize;de++)l(X.location+de);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let de=0;de<X.locationSize;de++)_(X.location+de,z/X.locationSize,oe,re,z*ye,z/X.locationSize*de*ye,Ce)}}else if(O!==void 0){let re=O[te];if(re!==void 0)switch(re.length){case 2:i.vertexAttrib2fv(X.location,re);break;case 3:i.vertexAttrib3fv(X.location,re);break;case 4:i.vertexAttrib4fv(X.location,re);break;default:i.vertexAttrib1fv(X.location,re)}}}}p()}function S(){C();for(let N in n){let U=n[N];for(let W in U){let L=U[W];for(let B in L){let Y=L[B];for(let O in Y)u(Y[O].object),delete Y[O];delete L[B]}}delete n[N]}}function E(N){if(n[N.id]===void 0)return;let U=n[N.id];for(let W in U){let L=U[W];for(let B in L){let Y=L[B];for(let O in Y)u(Y[O].object),delete Y[O];delete L[B]}}delete n[N.id]}function v(N){for(let U in n){let W=n[U];for(let L in W){let B=W[L];if(B[N.id]===void 0)continue;let Y=B[N.id];for(let O in Y)u(Y[O].object),delete Y[O];delete B[N.id]}}}function b(N){for(let U in n){let W=n[U],L=N.isInstancedMesh===!0?N.id:0,B=W[L];if(B!==void 0){for(let Y in B){let O=B[Y];for(let te in O)u(O[te].object),delete O[te];delete B[Y]}delete W[L],Object.keys(W).length===0&&delete n[U]}}}function C(){R(),o=!0,r!==s&&(r=s,h(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:E,releaseStatesOfObject:b,releaseStatesOfProgram:v,initAttributes:M,enableAttribute:l,disableUnusedAttributes:p}}function cg(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let m=0;m<u;m++)f+=h[m];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function hg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let v=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(v){return!(v!==qn&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(v){let b=v===Xt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==xn&&v!==Fn&&!b&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=t.precision!==void 0?t.precision:"highp",u=c(h);u!==h&&(Be("WebGLRenderer:",h,"not supported, using",u,"instead."),h=u);let g=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&g===!1;t.reversedDepthBuffer===!0&&g===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&g===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),l=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),p=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:h,logarithmicDepthBuffer:f,reversedDepthBuffer:g,maxTextures:m,maxVertexTextures:x,maxTextureSize:M,maxCubemapSize:l,maxAttributes:d,maxVertexUniforms:p,maxVaryings:_,maxFragmentUniforms:y,maxSamples:S,samples:E}}function ug(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Hn,a=new We,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(g,f){let m=g.length!==0||f||n!==0||s;return s=f,n=g.length,m},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(g,f){t=u(g,f,0)},this.setState=function(g,f,m){let x=g.clippingPlanes,M=g.clipIntersection,l=g.clipShadows,d=i.get(g);if(!s||x===null||x.length===0||r&&!l)r?u(null):h();else{let p=r?0:n,_=p*4,y=d.clippingState||null;c.value=y,y=u(x,f,_,m);for(let S=0;S!==_;++S)y[S]=t[S];d.clippingState=y,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=p}};function h(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(g,f,m,x){let M=g!==null?g.length:0,l=null;if(M!==0){if(l=c.value,x!==!0||l===null){let d=m+M*4,p=f.matrixWorldInverse;a.getNormalMatrix(p),(l===null||l.length<d)&&(l=new Float32Array(d));for(let _=0,y=m;_!==M;++_,y+=4)o.copy(g[_]).applyMatrix4(p,a),o.normal.toArray(l,y),l[y+3]=o.constant}c.value=l,c.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,l}}var Mo=class extends Ft{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Xr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new St(5,5,5),r=new et({name:"CubemapFromEquirect",uniforms:ms(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Gt,blending:bi});r.uniforms.tEquirect.value=t;let o=new kt(s,r),a=t.minFilter;return t.minFilter===Ei&&(t.minFilter=pn),new tr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},md=256,dg=3,fg=20,Bd=256,zd=16,pg=3,mg=new P,gg=new De,Bl=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new tr(1,10,null),this._boxMesh=new kt(new St(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=mg}=r,c=this._renderer;this._setSize(o);let h=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let g=c.autoClear,f=c.autoClearColor,m=c.autoClearDepth,x=c.autoClearStencil,M=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,M===null&&(e.background=c.getClearColor(gg));let l=new tr(n,s,u);return l.position.copy(a),l.update(c,e),c.autoClear=g,c.autoClearColor=f,c.autoClearDepth=m,c.autoClearStencil=x,e.background=M,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(h,t)),this._applyPMREM(h),h}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_d(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(md,ld(e))}_fromTexture(e,t){e.mapping===ds||e.mapping===ir?this._setSize(e.image.length===0?md:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=gd(e,!1,!1),n=Math.log2(e)-dg;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=gd(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ds||e.mapping===ir?(this._cubemapMaterial===null&&(this._cubemapMaterial=_d()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=xd()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=xg(),this._integrationMaterial=_g());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/zd);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-pg)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(Bd*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=vg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function gd(i,e,t){return new Mo(i,{minFilter:Ei,generateMipmaps:e,type:Xt,colorSpace:Nr,depthBuffer:t})}function So(i,e,t){return new et({name:i,uniforms:e,vertexShader:tt.cube_vert,fragmentShader:t,side:Gt,blending:bi,depthTest:!1,depthWrite:!1})}function xg(){return So("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Bd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function _g(){return So("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:zd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function vg(){return So("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${fg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function xd(){return So("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function _d(){return So("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function yg(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,m=!1){return f==null?null:m?o(f):r(f)}function r(f){if(f&&f.isTexture){let m=f.mapping;if(m===Za||m===Ja)if(e.has(f)){let x=e.get(f).texture;return a(x,f.mapping)}else{let x=f.image;if(x&&x.height>0){let M=new Mo(x.height);return M.fromEquirectangularTexture(i,f),e.set(f,M),f.addEventListener("dispose",h),a(M.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let m=f.mapping,x=m===Za||m===Ja,M=m===ds||m===ir;if(x||M){let l=t.get(f),d=l!==void 0?l.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==d)return n===null&&(n=new Bl(i)),l=x?n.fromEquirectangular(f,l):n.fromCubemap(f,l),l.texture.pmremVersion=f.pmremVersion,t.set(f,l),l.texture;if(l!==void 0)return l.texture;{let p=f.image;return x&&p&&p.height>0||M&&p&&c(p)?(n===null&&(n=new Bl(i)),l=x?n.fromEquirectangular(f):n.fromCubemap(f),l.texture.pmremVersion=f.pmremVersion,t.set(f,l),f.addEventListener("dispose",u),l.texture):null}}}return f}function a(f,m){return m===Za?f.mapping=ds:m===Ja&&(f.mapping=ir),f}function c(f){let m=0,x=6;for(let M=0;M<x;M++)f[M]!==void 0&&m++;return m===x}function h(f){let m=f.target;m.removeEventListener("dispose",h);let x=e.get(m);x!==void 0&&(e.delete(m),x.dispose())}function u(f){let m=f.target;m.removeEventListener("dispose",u);let x=t.get(m);x!==void 0&&(t.delete(m),x.dispose())}function g(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:g}}function Mg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Cr("WebGLRenderer: "+n+" extension not supported."),s}}}function Sg(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(x=>delete s[x]);function a(x){c(x.target)}function c(x){x.index!==null&&e.remove(x.index);for(let l in x.attributes)e.remove(x.attributes[l]);x.removeEventListener("dispose",a),delete s[x.id],o.unregister(x);let M=r.get(x);M&&(e.remove(M),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function h(x,M){return s[M.id]!==void 0||(M.addEventListener("dispose",a),s[M.id]=new WeakRef(M),o.register(M,M.id,M),t.memory.geometries++),M}function u(x){let M=x.attributes;for(let l in M)e.update(M[l],i.ARRAY_BUFFER)}function g(x){let M=x.index,l=x.attributes.position,d=0;if(l===void 0)return;let p=M!==null?M.array.length:l.array.length/3-1,_=l.count>=65535?Gr:kr,y=new _(Math.ceil(p/3)*6,1),S=y.array;if(M!==null){let v=M.array;d=M.version;for(let b=0,C=0;b<p;b+=3){let R=v[b+0],N=v[b+1],U=v[b+2];S[C++]=R,S[C++]=N,S[C++]=N,S[C++]=U,S[C++]=U,S[C++]=R}}else{d=l.version;for(let v=0,b=0;v<p;v+=3){let C=v+0,R=v+1,N=v+2;S[b++]=C,S[b++]=R,S[b++]=R,S[b++]=N,S[b++]=N,S[b++]=C}}y.version=d;let E=r.get(x);E&&e.remove(E),r.set(x,y)}function f(x){let M=r.get(x);if(M){let l=x.index;l!==null&&M.version<l.version&&g(x)}else g(x);return r.get(x)}function m(){for(let x in s){let M=s[x].deref();M!==void 0&&c(M)}}return{get:h,update:u,getWireframeAttribute:f,dispose:m}}function bg(i,e,t){let n;function s(g){n=g}let r,o;function a(g){r=g.type,o=g.bytesPerElement}function c(g,f){i.drawElements(n,f,r,g*o),t.update(f,n,1)}function h(g,f,m){m!==0&&(i.drawElementsInstanced(n,f,r,g*o,m),t.update(f,n,m))}function u(g,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,g,0,m);let M=0;for(let l=0;l<m;l++)M+=f[l];t.update(M,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=h,this.renderMultiDraw=u}function Eg(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:He("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Tg(i,e,t){let n=new WeakMap,s=new Rt;function r(o,a,c){let h=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,g=u!==void 0?u.length:0,f=n.get(a);if(f===void 0||f.count!==g){let C=function(){v.dispose(),n.delete(a),a.removeEventListener("dispose",C)};f!==void 0&&f.texture.dispose();let m=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,l=a.morphAttributes.position||[],d=a.morphAttributes.normal||[],p=a.morphAttributes.color||[],_=0;m===!0&&(_=1),x===!0&&(_=2),M===!0&&(_=3);let y=a.attributes.position.count*_,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let E=new Float32Array(y*S*4*g),v=new Or(E,y,S,g);v.type=Fn,v.needsUpdate=!0;let b=_*4;for(let R=0;R<g;R++){let N=l[R],U=d[R],W=p[R],L=y*S*4*R;for(let B=0;B<N.count;B++){let Y=B*b;m===!0&&(s.fromBufferAttribute(N,B),E[L+Y+0]=s.x,E[L+Y+1]=s.y,E[L+Y+2]=s.z,E[L+Y+3]=0),x===!0&&(s.fromBufferAttribute(U,B),E[L+Y+4]=s.x,E[L+Y+5]=s.y,E[L+Y+6]=s.z,E[L+Y+7]=0),M===!0&&(s.fromBufferAttribute(W,B),E[L+Y+8]=s.x,E[L+Y+9]=s.y,E[L+Y+10]=s.z,E[L+Y+11]=W.itemSize===4?s.w:1)}}f={count:g,texture:v,size:new ue(y,S)},n.set(a,f),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let m=0;for(let M=0;M<h.length;M++)m+=h[M];let x=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",h)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function wg(i,e,t,n,s){let r=new WeakMap;function o(h){let u=s.render.frame,g=h.geometry,f=e.get(h,g);if(r.get(f)!==u&&(e.update(f),r.set(f,u)),h.isInstancedMesh&&(h.hasEventListener("dispose",c)===!1&&h.addEventListener("dispose",c),r.get(h)!==u&&(t.update(h.instanceMatrix,i.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,i.ARRAY_BUFFER),r.set(h,u))),h.isSkinnedMesh){let m=h.skeleton;r.get(m)!==u&&(m.update(),r.set(m,u))}return f}function a(){r=new WeakMap}function c(h){let u=h.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var Ag={[ro]:"LINEAR_TONE_MAPPING",[oo]:"REINHARD_TONE_MAPPING",[ao]:"CINEON_TONE_MAPPING",[us]:"ACES_FILMIC_TONE_MAPPING",[co]:"AGX_TONE_MAPPING",[ho]:"NEUTRAL_TONE_MAPPING",[lo]:"CUSTOM_TONE_MAPPING"};function Rg(i,e,t,n,s,r){let o=new Ft(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,h=null,u=new pt;u.setAttribute("position",new Je([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Je([0,2,0,0,2,0],2));let g=new Ks({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new kt(u,g),m=new cs(-1,1,1,-1,0,1),x=null,M=null,l=!1,d,p=null,_=[],y=!1;this.setSize=function(S,E){o.setSize(S,E),a!==null&&a.setSize(S,E),c!==null&&c.setSize(S,E);for(let v=0;v<_.length;v++){let b=_[v];b.setSize&&b.setSize(S,E)}},this.setEffects=function(S){_=S,y=_.length>0&&_[0].isRenderPass===!0;let E=o.width,v=o.height;_.length>0&&a===null&&(a=new Ft(E,v,{type:Xt,depthBuffer:!1,stencilBuffer:!1}),c=new Ft(E,v,{type:Xt,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&_.some(C=>C.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&h===null&&(h=new Si(E,v),r===!0&&(h.format=Ti,h.type=fs)),o.dispose(),o.depthTexture=b?h:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let C=0;C<_.length;C++){let R=_[C];R.setSize&&R.setSize(E,v),b&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(h)}},this.begin=function(S,E){if(l||S.toneMapping===ii&&_.length===0)return!1;if(p=E,E!==null){let v=E.width,b=E.height;(o.width!==v||o.height!==b)&&this.setSize(v,b)}return y===!1&&S.setRenderTarget(o),d=S.toneMapping,S.toneMapping=ii,!0},this.hasRenderPass=function(){return y},this.end=function(S,E){S.toneMapping=d,l=!0;let v=o,b=a;for(let C=0;C<_.length;C++){let R=_[C];R.enabled!==!1&&(R.render(S,b,v,E),R.needsSwap!==!1&&(v=b,b=b===a?c:a))}if(x!==S.outputColorSpace||M!==S.toneMapping){x=S.outputColorSpace,M=S.toneMapping,g.defines={},nt.getTransfer(x)===mt&&(g.defines.SRGB_TRANSFER="");let C=Ag[M];C&&(g.defines[C]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=v.texture,S.setRenderTarget(p),S.render(f,m),p=null,l=!1},this.isCompositing=function(){return l},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),u.dispose(),g.dispose()}}var kd=new mn,Gd=new Si(1,1),Hd=new qr(1),Vd=new Or,Wd=new Sa,Xd=new Xr,vd=[],yd=[],Md=new Float32Array(16),Sd=new Float32Array(9),bd=new Float32Array(4);function or(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=vd[s];if(r===void 0&&(r=new Float32Array(s),vd[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function qt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Yt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function kl(i,e){let t=yd[e];t===void 0&&(t=new Int32Array(e),yd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Cg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Pg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2fv(this.addr,e),Yt(t,e)}}function Ig(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(qt(t,e))return;i.uniform3fv(this.addr,e),Yt(t,e)}}function Lg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4fv(this.addr,e),Yt(t,e)}}function Ng(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;bd.set(n),i.uniformMatrix2fv(this.addr,!1,bd),Yt(t,n)}}function Dg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;Sd.set(n),i.uniformMatrix3fv(this.addr,!1,Sd),Yt(t,n)}}function Ug(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;Md.set(n),i.uniformMatrix4fv(this.addr,!1,Md),Yt(t,n)}}function Fg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Og(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2iv(this.addr,e),Yt(t,e)}}function Bg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;i.uniform3iv(this.addr,e),Yt(t,e)}}function zg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4iv(this.addr,e),Yt(t,e)}}function kg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Gg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2uiv(this.addr,e),Yt(t,e)}}function Hg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;i.uniform3uiv(this.addr,e),Yt(t,e)}}function Vg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4uiv(this.addr,e),Yt(t,e)}}function Gl(i){return i.version===0&&(i.compareFunction=eh,i.needsUpdate=!0),i}function Wg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Gl(Gd):r=kd,t.setTexture2D(e||r,s)}function Xg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Wd,s)}function qg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Gl(Hd):r=Xd,t.setTextureCube(e||r,s)}function Yg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Vd,s)}function Zg(i){switch(i){case 5126:return Cg;case 35664:return Pg;case 35665:return Ig;case 35666:return Lg;case 35674:return Ng;case 35675:return Dg;case 35676:return Ug;case 5124:case 35670:return Fg;case 35667:case 35671:return Og;case 35668:case 35672:return Bg;case 35669:case 35673:return zg;case 5125:return kg;case 36294:return Gg;case 36295:return Hg;case 36296:return Vg;case 35678:case 36198:case 36298:case 36306:case 35682:return Wg;case 35679:case 36299:case 36307:return Xg;case 35680:case 36300:case 36308:case 36293:return qg;case 36289:case 36303:case 36311:case 36292:return Yg}}function Jg(i,e){i.uniform1fv(this.addr,e)}function $g(i,e){let t=or(e,this.size,2);i.uniform2fv(this.addr,t)}function Kg(i,e){let t=or(e,this.size,3);i.uniform3fv(this.addr,t)}function jg(i,e){let t=or(e,this.size,4);i.uniform4fv(this.addr,t)}function Qg(i,e){let t=or(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function ex(i,e){let t=or(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function tx(i,e){let t=or(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function nx(i,e){i.uniform1iv(this.addr,e)}function ix(i,e){i.uniform2iv(this.addr,e)}function sx(i,e){i.uniform3iv(this.addr,e)}function rx(i,e){i.uniform4iv(this.addr,e)}function ox(i,e){i.uniform1uiv(this.addr,e)}function ax(i,e){i.uniform2uiv(this.addr,e)}function lx(i,e){i.uniform3uiv(this.addr,e)}function cx(i,e){i.uniform4uiv(this.addr,e)}function hx(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Gl(Gd):o=kd;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function ux(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Wd,r[o])}function dx(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Gl(Hd):o=Xd;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function fx(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Vd,r[o])}function px(i){switch(i){case 5126:return Jg;case 35664:return $g;case 35665:return Kg;case 35666:return jg;case 35674:return Qg;case 35675:return ex;case 35676:return tx;case 5124:case 35670:return nx;case 35667:case 35671:return ix;case 35668:case 35672:return sx;case 35669:case 35673:return rx;case 5125:return ox;case 36294:return ax;case 36295:return lx;case 36296:return cx;case 35678:case 36198:case 36298:case 36306:case 35682:return hx;case 35679:case 36299:case 36307:return ux;case 35680:case 36300:case 36308:case 36293:return dx;case 36289:case 36303:case 36311:case 36292:return fx}}var mh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Zg(t.type)}},gh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=px(t.type)}},xh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},fh=/(\w+)(\])?(\[|\.)?/g;function Ed(i,e){i.seq.push(e),i.map[e.id]=e}function mx(i,e,t){let n=i.name,s=n.length;for(fh.lastIndex=0;;){let r=fh.exec(n),o=fh.lastIndex,a=r[1],c=r[2]==="]",h=r[3];if(c&&(a=a|0),h===void 0||h==="["&&o+2===s){Ed(t,h===void 0?new mh(a,i,e):new gh(a,i,e));break}else{let g=t.map[a];g===void 0&&(g=new xh(a),Ed(t,g)),t=g}}}var rr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);mx(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Td(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var gx=37297,xx=0;function _x(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var wd=new We;function vx(i){nt._getMatrix(wd,nt.workingColorSpace,i);let e=`mat3( ${wd.elements.map(t=>t.toFixed(4))} )`;switch(nt.getTransfer(i)){case Dr:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Ad(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+_x(i.getShaderSource(e),a)}else return r}function yx(i,e){let t=vx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Mx={[ro]:"Linear",[oo]:"Reinhard",[ao]:"Cineon",[us]:"ACESFilmic",[co]:"AgX",[ho]:"Neutral",[lo]:"Custom"};function Sx(i,e){let t=Mx[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ol=new P;function bx(){nt.getLuminanceCoefficients(Ol);let i=Ol.x.toFixed(4),e=Ol.y.toFixed(4),t=Ol.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ex(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(yo).join(`
`)}function Tx(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function wx(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function yo(i){return i!==""}function Rd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Cd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Ax=/^[ \t]*#include +<([\w\d./]+)>/gm;function _h(i){return i.replace(Ax,Rx)}function Rx(i,e){let t=tt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return _h(t)}var Cx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pd(i){return i.replace(Cx,Px)}function Px(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Id(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Ix={[so]:"SHADOWMAP_TYPE_PCF",[nr]:"SHADOWMAP_TYPE_VSM"};function Lx(i){return Ix[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Nx={[ir]:"ENVMAP_MODE_REFRACTION"};function Dx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Nx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Ux={[Wc]:"ENVMAP_BLENDING_MULTIPLY",[Yu]:"ENVMAP_BLENDING_MIX",[Zu]:"ENVMAP_BLENDING_ADD"};function Fx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Ux[i.combine]||"ENVMAP_BLENDING_NONE"}function Ox(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=Lx(t),h=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Dx(t),g=Fx(t),f=Ex(t),m=Tx(r),x=s.createProgram(),M,l,d=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(yo).join(`
`),M.length>0&&(M+=`
`),l=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(yo).join(`
`),l.length>0&&(l+=`
`)):(M=[Id(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(yo).join(`
`),l=[Id(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMap?"#define "+g:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ii?"#define TONE_MAPPING":"",t.toneMapping!==ii?tt.tonemapping_pars_fragment:"",t.toneMapping!==ii?Sx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",tt.colorspace_pars_fragment,yx("linearToOutputTexel",t.outputColorSpace),bx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(yo).join(`
`)),o=_h(o),o=Rd(o,t),o=Cd(o,t),a=_h(a),a=Rd(a,t),a=Cd(a,t),o=Pd(o),a=Pd(a),t.isRawShaderMaterial!==!0&&(d=`#version 300 es
`,M=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,l=["#define varying in",t.glslVersion===nh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===nh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+l);let p=d+M+o,_=d+l+a,y=Td(s,s.VERTEX_SHADER,p),S=Td(s,s.FRAGMENT_SHADER,_);s.attachShader(x,y),s.attachShader(x,S),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(R){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(x)||"",U=s.getShaderInfoLog(y)||"",W=s.getShaderInfoLog(S)||"",L=N.trim(),B=U.trim(),Y=W.trim(),O=!0,te=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,y,S);else{let X=Ad(s,y,"vertex"),se=Ad(s,S,"fragment");He("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+L+`
`+X+`
`+se)}else L!==""?Be("WebGLProgram: Program Info Log:",L):(B===""||Y==="")&&(te=!1);te&&(R.diagnostics={runnable:O,programLog:L,vertexShader:{log:B,prefix:M},fragmentShader:{log:Y,prefix:l}})}s.deleteShader(y),s.deleteShader(S),v=new rr(s,x),b=wx(s,x)}let v;this.getUniforms=function(){return v===void 0&&E(this),v};let b;this.getAttributes=function(){return b===void 0&&E(this),b};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(x,gx)),C},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=xx++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=y,this.fragmentShader=S,this}var Bx=0,vh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new yh(e),t.set(e,n)),n}},yh=class{constructor(e){this.id=Bx++,this.code=e,this.usedTimes=0}};function zx(i){return i===Yi||i===xo||i===_o}function kx(i,e,t,n,s,r){let o=new Br,a=new vh,c=new Set,h=[],u=new Map,g=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(v){return c.add(v),v===0?"uv":`uv${v}`}function x(v,b,C,R,N,U){let W=R.fog,L=N.geometry,B=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?R.environment:null,Y=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,O=e.get(v.envMap||B,Y),te=f[v.type],X=n.precision;v.precision!==null&&(X=n.getMaxPrecision(v.precision),X!==v.precision&&Be("WebGLProgram.getParameters:",v.precision,"not supported, using",X,"instead."));let se=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,re=se!==void 0?se.length:0,z=0;L.morphAttributes.position!==void 0&&(z=1),L.morphAttributes.normal!==void 0&&(z=2),L.morphAttributes.color!==void 0&&(z=3);let ae,Z,oe,ye;if(te){let Se=ri[te];ae=Se.vertexShader,Z=Se.fragmentShader}else{ae=v.vertexShader,Z=v.fragmentShader;let Se=a.getVertexShaderStage(v),vt=a.getFragmentShaderStage(v);a.update(v,Se,vt),oe=Se.id,ye=vt.id}let Ce=i.getRenderTarget(),de=i.state.buffers.depth.getReversed(),Oe=N.isInstancedMesh===!0,Ze=N.isBatchedMesh===!0,Ne=!!v.map,ut=!!v.matcap,yt=!!O,rt=yt&&O.isPMREMTexture===!0,en=!!v.aoMap,Ht=!!v.lightMap,gn=!!v.bumpMap&&v.wireframe===!1,Nt=!!v.normalMap,Jn=!!v.displacementMap,Zt=!!v.emissiveMap,An=!!v.metalnessMap,Rn=!!v.roughnessMap,Cn=v.anisotropy>0,F=v.clearcoat>0,Pn=v.diffuseRoughness>0,wt=v.dispersion>0,At=v.retroreflectivity>0,Me=v.iridescence>0,Vt=v.sheen>0,ke=v.transmission>0,Xe=Cn&&!!v.anisotropyMap,A=F&&!!v.clearcoatMap,T=F&&!!v.clearcoatNormalMap,V=F&&!!v.clearcoatRoughnessMap,le=Pn&&!!v.diffuseRoughnessMap,ie=Me&&!!v.iridescenceMap,fe=Me&&!!v.iridescenceThicknessMap,_e=Vt&&!!v.sheenColorMap,j=Vt&&!!v.sheenRoughnessMap,Q=!!v.specularMap,me=!!v.specularColorMap,I=!!v.specularIntensityMap,ne=ke&&!!v.transmissionMap,$=ke&&!!v.thicknessMap,ge=!!v.gradientMap,he=!!v.alphaMap,pe=v.alphaTest>0,Le=!!v.alphaHash,Qe=!!v.extensions,ce=ii;v.toneMapped&&(Ce===null||Ce.isXRRenderTarget===!0)&&(ce=i.toneMapping);let Ue=rt?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,je={shaderID:te,shaderType:v.type,shaderName:v.name,vertexShader:ae,fragmentShader:Z,defines:v.defines,customVertexShaderID:oe,customFragmentShaderID:ye,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:X,batching:Ze,batchingColor:Ze&&N._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&N.instanceColor!==null,instancingMorph:Oe&&N.morphTexture!==null,outputColorSpace:Ce===null?i.outputColorSpace:Ce.isXRRenderTarget===!0?Ce.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Ne,matcap:ut,envMap:yt,envMapMode:yt&&O.mapping,envMapPMREM:rt,envMapMaxLod:rt?Ue.length-1:null,envMapSize:rt?Ue[0].width:null,aoMap:en,lightMap:Ht,bumpMap:gn,normalMap:Nt,displacementMap:Jn,emissiveMap:Zt,normalMapObjectSpace:Nt&&v.normalMapType===Ku,normalMapTangentSpace:Nt&&v.normalMapType===Dl,packedNormalMap:Nt&&v.normalMapType===Dl&&zx(v.normalMap.format),metalnessMap:An,roughnessMap:Rn,anisotropy:Cn,anisotropyMap:Xe,clearcoat:F,clearcoatMap:A,clearcoatNormalMap:T,clearcoatRoughnessMap:V,diffuseRoughness:Pn,diffuseRoughnessMap:le,dispersion:wt,retroreflection:At,iridescence:Me,iridescenceMap:ie,iridescenceThicknessMap:fe,sheen:Vt,sheenColorMap:_e,sheenRoughnessMap:j,specularMap:Q,specularColorMap:me,specularIntensityMap:I,transmission:ke,transmissionMap:ne,thicknessMap:$,gradientMap:ge,opaque:v.transparent===!1&&v.blending===qi&&v.alphaToCoverage===!1,alphaMap:he,alphaTest:pe,alphaHash:Le,combine:v.combine,mapUv:Ne&&m(v.map.channel),aoMapUv:en&&m(v.aoMap.channel),lightMapUv:Ht&&m(v.lightMap.channel),bumpMapUv:gn&&m(v.bumpMap.channel),normalMapUv:Nt&&m(v.normalMap.channel),displacementMapUv:Jn&&m(v.displacementMap.channel),emissiveMapUv:Zt&&m(v.emissiveMap.channel),metalnessMapUv:An&&m(v.metalnessMap.channel),roughnessMapUv:Rn&&m(v.roughnessMap.channel),anisotropyMapUv:Xe&&m(v.anisotropyMap.channel),clearcoatMapUv:A&&m(v.clearcoatMap.channel),clearcoatNormalMapUv:T&&m(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&m(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&m(v.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&m(v.iridescenceMap.channel),iridescenceThicknessMapUv:fe&&m(v.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&m(v.sheenColorMap.channel),sheenRoughnessMapUv:j&&m(v.sheenRoughnessMap.channel),specularMapUv:Q&&m(v.specularMap.channel),specularColorMapUv:me&&m(v.specularColorMap.channel),specularIntensityMapUv:I&&m(v.specularIntensityMap.channel),transmissionMapUv:ne&&m(v.transmissionMap.channel),thicknessMapUv:$&&m(v.thicknessMap.channel),alphaMapUv:he&&m(v.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Nt||Cn),vertexNormals:!!L.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!L.attributes.uv&&(Ne||he),fog:!!W,useFog:v.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||L.attributes.normal===void 0&&Nt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:de,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:re,morphTextureStride:z,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:U.filter(Se=>Se.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:ce,decodeVideoTexture:Ne&&v.map.isVideoTexture===!0&&nt.getTransfer(v.map.colorSpace)===mt,decodeVideoTextureEmissive:Zt&&v.emissiveMap.isVideoTexture===!0&&nt.getTransfer(v.emissiveMap.colorSpace)===mt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===gt,flipSided:v.side===Gt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Qe&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Qe&&v.extensions.multiDraw===!0||Ze)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return je.vertexUv1s=c.has(1),je.vertexUv2s=c.has(2),je.vertexUv3s=c.has(3),c.clear(),je}function M(v){let b=[];if(v.shaderID?b.push(v.shaderID):(b.push(v.customVertexShaderID),b.push(v.customFragmentShaderID)),v.defines!==void 0)for(let C in v.defines)b.push(C),b.push(v.defines[C]);return v.isRawShaderMaterial===!1&&(l(b,v),d(b,v),b.push(i.outputColorSpace)),b.push(v.customProgramCacheKey),b.join()}function l(v,b){v.push(b.precision),v.push(b.outputColorSpace),v.push(b.envMapMode),v.push(b.envMapPMREM),v.push(b.envMapMaxLod),v.push(b.envMapSize),v.push(b.mapUv),v.push(b.alphaMapUv),v.push(b.lightMapUv),v.push(b.aoMapUv),v.push(b.bumpMapUv),v.push(b.normalMapUv),v.push(b.displacementMapUv),v.push(b.emissiveMapUv),v.push(b.metalnessMapUv),v.push(b.roughnessMapUv),v.push(b.anisotropyMapUv),v.push(b.clearcoatMapUv),v.push(b.clearcoatNormalMapUv),v.push(b.clearcoatRoughnessMapUv),v.push(b.diffuseRoughnessMapUv),v.push(b.iridescenceMapUv),v.push(b.iridescenceThicknessMapUv),v.push(b.sheenColorMapUv),v.push(b.sheenRoughnessMapUv),v.push(b.specularMapUv),v.push(b.specularColorMapUv),v.push(b.specularIntensityMapUv),v.push(b.transmissionMapUv),v.push(b.thicknessMapUv),v.push(b.combine),v.push(b.fogExp2),v.push(b.sizeAttenuation),v.push(b.morphTargetsCount),v.push(b.numSunLights),v.push(b.numDirLights),v.push(b.numPointLights),v.push(b.numSpotLights),v.push(b.numSpotLightMaps),v.push(b.numHemiLights),v.push(b.numRectAreaLights),v.push(b.numSunLightShadows),v.push(b.numDirLightShadows),v.push(b.numPointLightShadows),v.push(b.numSpotLightShadows),v.push(b.numSpotLightShadowsWithMaps),v.push(b.numLightProbes),v.push(b.numLightProbeGrids),v.push(b.shadowMapType),v.push(b.toneMapping),v.push(b.numClippingPlanes),v.push(b.numClipIntersection),v.push(b.depthPacking)}function d(v,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function p(v){let b=f[v.type],C;if(b){let R=ri[b];C=Ai.clone(R.uniforms)}else C=v.uniforms;return C}function _(v,b){let C=u.get(b);return C!==void 0?++C.usedTimes:(C=new Ox(i,b,v,s),h.push(C),u.set(b,C)),C}function y(v){if(--v.usedTimes===0){let b=h.indexOf(v);h[b]=h[h.length-1],h.pop(),u.delete(v.cacheKey),v.destroy()}}function S(v){a.remove(v)}function E(){a.dispose()}return{getParameters:x,getProgramCacheKey:M,getUniforms:p,acquireProgram:_,releaseProgram:y,releaseShaderCache:S,programs:h,dispose:E}}function Gx(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Hx(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Ld(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Nd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(f){let m=0;return f.isInstancedMesh&&(m+=2),f.isSkinnedMesh&&(m+=1),m}function a(f,m,x,M,l,d){let p=i[e];return p===void 0?(p={id:f.id,object:f,geometry:m,material:x,materialVariant:o(f),groupOrder:M,renderOrder:f.renderOrder,z:l,group:d},i[e]=p):(p.id=f.id,p.object=f,p.geometry=m,p.material=x,p.materialVariant=o(f),p.groupOrder=M,p.renderOrder=f.renderOrder,p.z=l,p.group=d),e++,p}function c(f,m,x,M,l,d,p){p.reversedDepth===!0&&(l=-l);let _=a(f,m,x,M,l,d);x.transmission>0?n.push(_):x.transparent===!0?s.push(_):t.push(_)}function h(f,m,x,M,l,d){let p=a(f,m,x,M,l,d);x.transmission>0?n.unshift(p):x.transparent===!0?s.unshift(p):t.unshift(p)}function u(f,m){t.length>1&&t.sort(f||Hx),n.length>1&&n.sort(m||Ld),s.length>1&&s.sort(m||Ld)}function g(){for(let f=e,m=i.length;f<m;f++){let x=i[f];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:h,finish:g,sort:u}}function Vx(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Nd,i.set(n,[o])):s>=r.length?(o=new Nd,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Wx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new P,color:new De};break;case"SpotLight":t={position:new P,direction:new P,color:new De,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new De,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new De,groundColor:new De};break;case"RectAreaLight":t={color:new De,position:new P,halfWidth:new P,halfHeight:new P};break}return i[e.id]=t,t}}}function Xx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var qx=0;function Yx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Zx(i){let e=new Wx,t=Xx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new P);let s=new P,r=new ft,o=new ft;function a(h){let u=0,g=0,f=0;for(let U=0;U<9;U++)n.probe[U].set(0,0,0);let m=0,x=0,M=0,l=0,d=0,p=0,_=0,y=0,S=0,E=0,v=0,b=0,C=0,R=0;h.sort(Yx);for(let U=0,W=h.length;U<W;U++){let L=h[U],B=L.color,Y=L.intensity,O=L.distance,te=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Yi?te=L.shadow.map.texture:te=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)u+=B.r*Y,g+=B.g*Y,f+=B.b*Y;else if(L.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(L.sh.coefficients[X],Y);R++}else if(L.isSunLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let se=L.shadow,re=t.get(L);re.shadowIntensity=se.intensity,re.shadowBias=se.bias,re.shadowNormalBias=se.normalBias,re.shadowRadius=se.radius,re.shadowMapSize.copy(se.mapSize).multiply(se.getFrameExtents()),n.sunShadow[x]=re,n.sunShadowMap[x]=te;let z=se.getViewportCount();for(let ae=0;ae<z;ae++)n.sunShadowMatrix[M+ae]=se.getMatrix(ae),n.sunShadowCascade[M+ae]=se._cascadeData[ae];M+=z,x++}n.sun[m]=X,m++}else if(L.isDirectionalLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let se=L.shadow,re=t.get(L);re.shadowIntensity=se.intensity,re.shadowBias=se.bias,re.shadowNormalBias=se.normalBias,re.shadowRadius=se.radius,re.shadowMapSize=se.mapSize,n.directionalShadow[l]=re,n.directionalShadowMap[l]=te,n.directionalShadowMatrix[l]=L.shadow.matrix,S++}n.directional[l]=X,l++}else if(L.isSpotLight){let X=e.get(L);X.position.setFromMatrixPosition(L.matrixWorld),X.color.copy(B).multiplyScalar(Y),X.distance=O,X.coneCos=Math.cos(L.angle),X.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),X.decay=L.decay,n.spot[p]=X;let se=L.shadow;if(L.map&&(n.spotLightMap[b]=L.map,b++,se.updateMatrices(L),L.castShadow&&C++),n.spotLightMatrix[p]=se.matrix,L.castShadow){let re=t.get(L);re.shadowIntensity=se.intensity,re.shadowBias=se.bias,re.shadowNormalBias=se.normalBias,re.shadowRadius=se.radius,re.shadowMapSize=se.mapSize,n.spotShadow[p]=re,n.spotShadowMap[p]=te,v++}p++}else if(L.isRectAreaLight){let X=e.get(L);X.color.copy(B).multiplyScalar(Y),X.halfWidth.set(L.width*.5,0,0),X.halfHeight.set(0,L.height*.5,0),n.rectArea[_]=X,_++}else if(L.isPointLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),X.distance=L.distance,X.decay=L.decay,L.castShadow){let se=L.shadow,re=t.get(L);re.shadowIntensity=se.intensity,re.shadowBias=se.bias,re.shadowNormalBias=se.normalBias,re.shadowRadius=se.radius,re.shadowMapSize=se.mapSize,re.shadowCameraNear=se.camera.near,re.shadowCameraFar=se.camera.far,n.pointShadow[d]=re,n.pointShadowMap[d]=te,n.pointShadowMatrix[d]=L.shadow.matrix,E++}n.point[d]=X,d++}else if(L.isHemisphereLight){let X=e.get(L);X.skyColor.copy(L.color).multiplyScalar(Y),X.groundColor.copy(L.groundColor).multiplyScalar(Y),n.hemi[y]=X,y++}}_>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=be.LTC_FLOAT_1,n.rectAreaLTC2=be.LTC_FLOAT_2):(n.rectAreaLTC1=be.LTC_HALF_1,n.rectAreaLTC2=be.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=g,n.ambient[2]=f;let N=n.hash;(N.sunLength!==m||N.directionalLength!==l||N.pointLength!==d||N.spotLength!==p||N.rectAreaLength!==_||N.hemiLength!==y||N.numSunShadows!==x||N.numDirectionalShadows!==S||N.numPointShadows!==E||N.numSpotShadows!==v||N.numSpotMaps!==b||N.numLightProbes!==R)&&(n.sun.length=m,n.directional.length=l,n.spot.length=p,n.rectArea.length=_,n.point.length=d,n.hemi.length=y,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+b-C,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=R,N.sunLength=m,N.directionalLength=l,N.pointLength=d,N.spotLength=p,N.rectAreaLength=_,N.hemiLength=y,N.numSunShadows=x,N.numDirectionalShadows=S,N.numPointShadows=E,N.numSpotShadows=v,N.numSpotMaps=b,N.numLightProbes=R,n.version=qx++)}function c(h,u){let g=0,f=0,m=0,x=0,M=0,l=0,d=u.matrixWorldInverse;for(let p=0,_=h.length;p<_;p++){let y=h[p];if(y.isSunLight){let S=n.sun[g];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(d),g++}else if(y.isDirectionalLight){let S=n.directional[f];S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(d),f++}else if(y.isSpotLight){let S=n.spot[x];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(d),S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(d),x++}else if(y.isRectAreaLight){let S=n.rectArea[M];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(d),o.identity(),r.copy(y.matrixWorld),r.premultiply(d),o.extractRotation(r),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),M++}else if(y.isPointLight){let S=n.point[m];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(d),m++}else if(y.isHemisphereLight){let S=n.hemi[l];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(d),l++}}}return{setup:a,setupView:c,state:n}}function Dd(i){let e=new Zx(i),t=[],n=[],s=[];function r(g){u.camera=g,t.length=0,n.length=0,s.length=0}function o(g){g.isLightProbeGrid?s.push(g):t.push(g)}function a(g){n.push(g)}function c(){e.setup(t),s.sort((g,f)=>g.priority-f.priority||g.id-f.id)}function h(g){e.setupView(t,g)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:h,pushLight:o,pushShadow:a}}function Jx(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Dd(i),e.set(s,[a])):r>=o.length?(a=new Dd(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var $x=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Kx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,jx=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],Qx=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Ud=new ft,vo=new P,ph=new P;function e_(i,e,t){let n=new ki,s=new ue,r=new ue,o=new Rt,a=new Da,c=new Ua,h={},u=t.maxTextureSize,g={[ni]:Gt,[Gt]:ni,[gt]:gt},f=new et({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ue},radius:{value:4}},vertexShader:$x,fragmentShader:Kx}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let x=new pt;x.setAttribute("position",new _t(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new kt(x,f),l=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=so;let d=this.type;this.render=function(E,v,b){if(l.enabled===!1||l.autoUpdate===!1&&l.needsUpdate===!1||E.length===0)return;this.type===Ru&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=so);let C=i.getRenderTarget(),R=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),U=i.state;U.setBlending(bi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let W=d!==this.type;W&&v.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(B=>B.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,B=E.length;L<B;L++){let Y=E[L],O=Y.shadow;if(O===void 0){Be("WebGLShadowMap:",Y,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let te=O.getFrameExtents();s.multiply(te),r.copy(O.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/te.x),s.x=r.x*te.x,O.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/te.y),s.y=r.y*te.y,O.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=X,O.map===null||W===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===nr){if(Y.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Ft(s.x,s.y,{format:Yi,type:Xt,minFilter:pn,magFilter:pn,generateMipmaps:!1}),O.map.texture.name=Y.name+".shadowMap",O.map.depthTexture=new Si(s.x,s.y,Fn),O.map.depthTexture.name=Y.name+".shadowMapDepth",O.map.depthTexture.format=xi,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=jt,O.map.depthTexture.magFilter=jt}else Y.isPointLight?(O.map=new Mo(s.x),O.map.depthTexture=new qr(s.x,Xn)):(O.map=new Ft(s.x,s.y),O.map.depthTexture=new Si(s.x,s.y,Xn)),O.map.depthTexture.name=Y.name+".shadowMap",O.map.depthTexture.format=xi,this.type===so?(O.map.depthTexture.compareFunction=X?Qc:jc,O.map.depthTexture.minFilter=pn,O.map.depthTexture.magFilter=pn):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=jt,O.map.depthTexture.magFilter=jt);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let se=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();Y.isPointLight!==!0&&O.updateMatrices(Y,b);let re=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:b.layers;for(let z=0;z<se;z++){let ae=O.getCamera(z);if(Y.isPointLight){let Z=O.camera,oe=O.matrix,ye=Y.distance||Z.far;ye!==Z.far&&(Z.far=ye,Z.updateProjectionMatrix()),vo.setFromMatrixPosition(Y.matrixWorld),Z.position.copy(vo),ph.copy(Z.position),ph.add(jx[z]),Z.up.copy(Qx[z]),Z.lookAt(ph),Z.updateMatrixWorld(),oe.makeTranslation(-vo.x,-vo.y,-vo.z),Ud.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Ud,Z.coordinateSystem,Z.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,z),i.clear();else{z===0&&(i.setRenderTarget(O.map),i.clear());let Z=O.getViewport(z);o.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),U.viewport(o)}n=O.getFrustum(z),y(v,b,ae,Y,re,this.type)}O.isPointLightShadow!==!0&&this.type===nr&&p(O,b),O.needsUpdate=!1}d=this.type,l.needsUpdate=!1,i.setRenderTarget(C,R,N)};function p(E,v){let b=e.update(M);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,m.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),E.mapPass===null?E.mapPass=new Ft(s.x,s.y,{format:Yi,type:Xt}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),f.uniforms.shadow_pass.value=E.map.depthTexture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(v,null,b,f,M,null),m.uniforms.shadow_pass.value=E.mapPass.texture,m.uniforms.resolution.value.set(E.map.width,E.map.height),m.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(v,null,b,m,M,null)}function _(E,v,b,C){let R=null,N=b.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(N!==void 0)R=N;else if(R=b.isPointLight===!0?c:a,i.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let U=R.uuid,W=v.uuid,L=h[U];L===void 0&&(L={},h[U]=L);let B=L[W];B===void 0&&(B=R.clone(),L[W]=B,v.addEventListener("dispose",S)),R=B}if(R.visible=v.visible,R.wireframe=v.wireframe,C===nr?R.side=v.shadowSide!==null?v.shadowSide:v.side:R.side=v.shadowSide!==null?v.shadowSide:g[v.side],R.alphaMap=v.alphaMap,R.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,R.map=v.map,R.clipShadows=v.clipShadows,R.clippingPlanes=v.clippingPlanes,R.clipIntersection=v.clipIntersection,R.displacementMap=v.displacementMap,R.displacementScale=v.displacementScale,R.displacementBias=v.displacementBias,R.wireframeLinewidth=v.wireframeLinewidth,R.linewidth=v.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let U=i.properties.get(R);U.light=b}return R}function y(E,v,b,C,R,N){if(E.visible===!1)return;if(E.layers.test(R)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&N===nr)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,E.matrixWorld);let L=e.update(E),B=E.material;if(Array.isArray(B)){let Y=L.groups;for(let O=0,te=Y.length;O<te;O++){let X=Y[O],se=B[X.materialIndex];if(se&&se.visible){let re=_(E,se,C,N);E.onBeforeShadow(i,E,v,b,L,re,X),i.renderBufferDirect(b,null,L,re,E,X),E.onAfterShadow(i,E,v,b,L,re,X)}}}else if(B.visible){let Y=_(E,B,C,N);E.onBeforeShadow(i,E,v,b,L,Y,null),i.renderBufferDirect(b,null,L,Y,E,null),E.onAfterShadow(i,E,v,b,L,Y,null)}}let W=E.children;for(let L=0,B=W.length;L<B;L++)y(W[L],v,b,C,R,N)}function S(E){E.target.removeEventListener("dispose",S);for(let b in h){let C=h[b],R=E.target.uuid;R in C&&(C[R].dispose(),delete C[R])}}}function t_(i,e){function t(){let I=!1,ne=new Rt,$=null,ge=new Rt(0,0,0,0);return{setMask:function(he){$!==he&&!I&&(i.colorMask(he,he,he,he),$=he)},setLocked:function(he){I=he},setClear:function(he,pe,Le,Qe,ce){ce===!0&&(he*=Qe,pe*=Qe,Le*=Qe),ne.set(he,pe,Le,Qe),ge.equals(ne)===!1&&(i.clearColor(he,pe,Le,Qe),ge.copy(ne))},reset:function(){I=!1,$=null,ge.set(-1,0,0,0)}}}function n(){let I=!1,ne=!1,$=null,ge=null,he=null;return{setReversed:function(pe){if(ne!==pe){let Le=e.get("EXT_clip_control");pe?Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.ZERO_TO_ONE_EXT):Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.NEGATIVE_ONE_TO_ONE_EXT),ne=pe;let Qe=he;he=null,this.setClear(Qe)}},getReversed:function(){return ne},setTest:function(pe){pe?de(i.DEPTH_TEST):Oe(i.DEPTH_TEST)},setMask:function(pe){$!==pe&&!I&&(i.depthMask(pe),$=pe)},setFunc:function(pe){if(ne&&(pe=ad[pe]),ge!==pe){switch(pe){case ha:i.depthFunc(i.NEVER);break;case ua:i.depthFunc(i.ALWAYS);break;case da:i.depthFunc(i.LESS);break;case Os:i.depthFunc(i.LEQUAL);break;case fa:i.depthFunc(i.EQUAL);break;case pa:i.depthFunc(i.GEQUAL);break;case ma:i.depthFunc(i.GREATER);break;case ga:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ge=pe}},setLocked:function(pe){I=pe},setClear:function(pe){he!==pe&&(he=pe,ne&&(pe=1-pe),i.clearDepth(pe))},reset:function(){I=!1,$=null,ge=null,he=null,ne=!1}}}function s(){let I=!1,ne=null,$=null,ge=null,he=null,pe=null,Le=null,Qe=null,ce=null;return{setTest:function(Ue){I||(Ue?de(i.STENCIL_TEST):Oe(i.STENCIL_TEST))},setMask:function(Ue){ne!==Ue&&!I&&(i.stencilMask(Ue),ne=Ue)},setFunc:function(Ue,je,Se){($!==Ue||ge!==je||he!==Se)&&(i.stencilFunc(Ue,je,Se),$=Ue,ge=je,he=Se)},setOp:function(Ue,je,Se){(pe!==Ue||Le!==je||Qe!==Se)&&(i.stencilOp(Ue,je,Se),pe=Ue,Le=je,Qe=Se)},setLocked:function(Ue){I=Ue},setClear:function(Ue){ce!==Ue&&(i.clearStencil(Ue),ce=Ue)},reset:function(){I=!1,ne=null,$=null,ge=null,he=null,pe=null,Le=null,Qe=null,ce=null}}}let r=new t,o=new n,a=new s,c={},h=new WeakMap,u={},g={},f={},m=new WeakMap,x=[],M=null,l=!1,d=null,p=null,_=null,y=null,S=null,E=null,v=null,b=new De(0,0,0),C=0,R=!1,N=null,U=null,W=null,L=null,B=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,te=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(X)[1]),O=te>=1):X.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),O=te>=2);let se=null,re={},z=i.getParameter(i.SCISSOR_BOX),ae=i.getParameter(i.VIEWPORT),Z=new Rt().fromArray(z),oe=new Rt().fromArray(ae);function ye(I,ne,$,ge){let he=new Uint8Array(4),pe=i.createTexture();i.bindTexture(I,pe),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Le=0;Le<$;Le++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,ge,0,i.RGBA,i.UNSIGNED_BYTE,he):i.texImage2D(ne+Le,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,he);return pe}let Ce={};Ce[i.TEXTURE_2D]=ye(i.TEXTURE_2D,i.TEXTURE_2D,1),Ce[i.TEXTURE_CUBE_MAP]=ye(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ce[i.TEXTURE_2D_ARRAY]=ye(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ce[i.TEXTURE_3D]=ye(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),de(i.DEPTH_TEST),o.setFunc(Os),gn(!1),Nt(zc),de(i.CULL_FACE),en(bi);function de(I){u[I]!==!0&&(i.enable(I),u[I]=!0)}function Oe(I){u[I]!==!1&&(i.disable(I),u[I]=!1)}function Ze(I,ne){return f[I]!==ne?(i.bindFramebuffer(I,ne),f[I]=ne,I===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=ne),I===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function Ne(I,ne){let $=x,ge=!1;if(I){$=m.get(ne),$===void 0&&($=[],m.set(ne,$));let he=I.textures;if($.length!==he.length||$[0]!==i.COLOR_ATTACHMENT0){for(let pe=0,Le=he.length;pe<Le;pe++)$[pe]=i.COLOR_ATTACHMENT0+pe;$.length=he.length,ge=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,ge=!0);ge&&i.drawBuffers($)}function ut(I){return M!==I?(i.useProgram(I),M=I,!0):!1}let yt={[hs]:i.FUNC_ADD,[Pu]:i.FUNC_SUBTRACT,[Iu]:i.FUNC_REVERSE_SUBTRACT};yt[Lu]=i.MIN,yt[Nu]=i.MAX;let rt={[Du]:i.ZERO,[Uu]:i.ONE,[Fu]:i.SRC_COLOR,[Hc]:i.SRC_ALPHA,[Hu]:i.SRC_ALPHA_SATURATE,[ku]:i.DST_COLOR,[Bu]:i.DST_ALPHA,[Ou]:i.ONE_MINUS_SRC_COLOR,[Vc]:i.ONE_MINUS_SRC_ALPHA,[Gu]:i.ONE_MINUS_DST_COLOR,[zu]:i.ONE_MINUS_DST_ALPHA,[Vu]:i.CONSTANT_COLOR,[Wu]:i.ONE_MINUS_CONSTANT_COLOR,[Xu]:i.CONSTANT_ALPHA,[qu]:i.ONE_MINUS_CONSTANT_ALPHA};function en(I,ne,$,ge,he,pe,Le,Qe,ce,Ue){if(I===bi){l===!0&&(Oe(i.BLEND),l=!1);return}if(l===!1&&(de(i.BLEND),l=!0),I!==Cu){if(I!==d||Ue!==R){if((p!==hs||S!==hs)&&(i.blendEquation(i.FUNC_ADD),p=hs,S=hs),Ue)switch(I){case qi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ut:i.blendFunc(i.ONE,i.ONE);break;case kc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:He("WebGLState: Invalid blending: ",I);break}else switch(I){case qi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ut:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case kc:He("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Gc:He("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:He("WebGLState: Invalid blending: ",I);break}_=null,y=null,E=null,v=null,b.set(0,0,0),C=0,d=I,R=Ue}return}he=he||ne,pe=pe||$,Le=Le||ge,(ne!==p||he!==S)&&(i.blendEquationSeparate(yt[ne],yt[he]),p=ne,S=he),($!==_||ge!==y||pe!==E||Le!==v)&&(i.blendFuncSeparate(rt[$],rt[ge],rt[pe],rt[Le]),_=$,y=ge,E=pe,v=Le),(Qe.equals(b)===!1||ce!==C)&&(i.blendColor(Qe.r,Qe.g,Qe.b,ce),b.copy(Qe),C=ce),d=I,R=!1}function Ht(I,ne){I.side===gt?Oe(i.CULL_FACE):de(i.CULL_FACE);let $=I.side===Gt;ne&&($=!$),gn($),I.blending===qi&&I.transparent===!1?en(bi):en(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);let ge=I.stencilWrite;a.setTest(ge),ge&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Zt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?de(i.SAMPLE_ALPHA_TO_COVERAGE):Oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function gn(I){N!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),N=I)}function Nt(I){I!==wu?(de(i.CULL_FACE),I!==U&&(I===zc?i.cullFace(i.BACK):I===Au?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Oe(i.CULL_FACE),U=I}function Jn(I){I!==W&&(O&&i.lineWidth(I),W=I)}function Zt(I,ne,$){I?(de(i.POLYGON_OFFSET_FILL),(L!==ne||B!==$)&&(L=ne,B=$,o.getReversed()&&(ne=-ne,$=-$),i.polygonOffset(ne,$))):Oe(i.POLYGON_OFFSET_FILL)}function An(I){I?de(i.SCISSOR_TEST):Oe(i.SCISSOR_TEST)}function Rn(I){I===void 0&&(I=i.TEXTURE0+Y-1),se!==I&&(i.activeTexture(I),se=I)}function Cn(I,ne,$){$===void 0&&(se===null?$=i.TEXTURE0+Y-1:$=se);let ge=re[$];ge===void 0&&(ge={type:void 0,texture:void 0},re[$]=ge),(ge.type!==I||ge.texture!==ne)&&(se!==$&&(i.activeTexture($),se=$),i.bindTexture(I,ne||Ce[I]),ge.type=I,ge.texture=ne)}function F(){let I=re[se];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Pn(){try{i.compressedTexImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function wt(){try{i.compressedTexImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function At(){try{i.texSubImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function Me(){try{i.texSubImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function Vt(){try{i.compressedTexSubImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function ke(){try{i.compressedTexSubImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function Xe(){try{i.texStorage2D(...arguments)}catch(I){He("WebGLState:",I)}}function A(){try{i.texStorage3D(...arguments)}catch(I){He("WebGLState:",I)}}function T(){try{i.texImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function V(){try{i.texImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function le(I){return g[I]!==void 0?g[I]:i.getParameter(I)}function ie(I,ne){g[I]!==ne&&(i.pixelStorei(I,ne),g[I]=ne)}function fe(I){Z.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),Z.copy(I))}function _e(I){oe.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),oe.copy(I))}function j(I,ne){let $=h.get(ne);$===void 0&&($=new WeakMap,h.set(ne,$));let ge=$.get(I);ge===void 0&&(ge=i.getUniformBlockIndex(ne,I.name),i.uniformBlockBinding(ne,ge,ge),$.set(I,ge))}function Q(I,ne,$){let he=h.get(ne).get(I);c[he]!==$&&(i.bindBufferBase(i.UNIFORM_BUFFER,he,$),c[he]=$)}function me(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},g={},se=null,re={},f={},c={},m=new WeakMap,x=[],M=null,l=!1,d=null,p=null,_=null,y=null,S=null,E=null,v=null,b=new De(0,0,0),C=0,R=!1,N=null,U=null,W=null,L=null,B=null,Z.set(0,0,i.canvas.width,i.canvas.height),oe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:de,disable:Oe,bindFramebuffer:Ze,drawBuffers:Ne,useProgram:ut,setBlending:en,setMaterial:Ht,setFlipSided:gn,setCullFace:Nt,setLineWidth:Jn,setPolygonOffset:Zt,setScissorTest:An,activeTexture:Rn,bindTexture:Cn,unbindTexture:F,compressedTexImage2D:Pn,compressedTexImage3D:wt,texImage2D:T,texImage3D:V,pixelStorei:ie,getParameter:le,updateUBOMapping:j,uniformBlockBinding:Q,texStorage2D:Xe,texStorage3D:A,texSubImage2D:At,texSubImage3D:Me,compressedTexSubImage2D:Vt,compressedTexSubImage3D:ke,scissor:fe,viewport:_e,reset:me}}function n_(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new ue,u=new WeakMap,g=new Set,f,m=new WeakMap,x=new Set,M=new FinalizationRegistry(A=>x.delete(A)),l=!1;try{l=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function d(A,T){return l?new OffscreenCanvas(A,T):Ur("canvas")}function p(A,T,V){let le=1,ie=Xe(A);if((ie.width>V||ie.height>V)&&(le=V/Math.max(ie.width,ie.height)),le<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let fe=Math.floor(le*ie.width),_e=Math.floor(le*ie.height);f===void 0&&(f=d(fe,_e));let j=T?d(fe,_e):f;return j.width=fe,j.height=_e,j.getContext("2d").drawImage(A,0,0,fe,_e),Be("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+fe+"x"+_e+")."),j}else return"data"in A&&Be("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),A;return A}function _(A){return A.generateMipmaps}function y(A){i.generateMipmap(A)}function S(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(A,T,V,le,ie,fe=!1){if(A!==null){if(i[A]!==void 0)return i[A];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let _e;le&&(_e=e.get("EXT_texture_norm16"),_e||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=T;if(T===i.RED&&(V===i.FLOAT&&(j=i.R32F),V===i.HALF_FLOAT&&(j=i.R16F),V===i.UNSIGNED_BYTE&&(j=i.R8),V===i.UNSIGNED_SHORT&&_e&&(j=_e.R16_EXT),V===i.SHORT&&_e&&(j=_e.R16_SNORM_EXT)),T===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.R8UI),V===i.UNSIGNED_SHORT&&(j=i.R16UI),V===i.UNSIGNED_INT&&(j=i.R32UI),V===i.BYTE&&(j=i.R8I),V===i.SHORT&&(j=i.R16I),V===i.INT&&(j=i.R32I)),T===i.RG&&(V===i.FLOAT&&(j=i.RG32F),V===i.HALF_FLOAT&&(j=i.RG16F),V===i.UNSIGNED_BYTE&&(j=i.RG8),V===i.UNSIGNED_SHORT&&_e&&(j=_e.RG16_EXT),V===i.SHORT&&_e&&(j=_e.RG16_SNORM_EXT)),T===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.RG8UI),V===i.UNSIGNED_SHORT&&(j=i.RG16UI),V===i.UNSIGNED_INT&&(j=i.RG32UI),V===i.BYTE&&(j=i.RG8I),V===i.SHORT&&(j=i.RG16I),V===i.INT&&(j=i.RG32I)),T===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.RGB8UI),V===i.UNSIGNED_SHORT&&(j=i.RGB16UI),V===i.UNSIGNED_INT&&(j=i.RGB32UI),V===i.BYTE&&(j=i.RGB8I),V===i.SHORT&&(j=i.RGB16I),V===i.INT&&(j=i.RGB32I)),T===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),V===i.UNSIGNED_INT&&(j=i.RGBA32UI),V===i.BYTE&&(j=i.RGBA8I),V===i.SHORT&&(j=i.RGBA16I),V===i.INT&&(j=i.RGBA32I)),T===i.RGB&&(V===i.UNSIGNED_SHORT&&_e&&(j=_e.RGB16_EXT),V===i.SHORT&&_e&&(j=_e.RGB16_SNORM_EXT),V===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),T===i.RGBA){let Q=fe?Dr:nt.getTransfer(ie);V===i.FLOAT&&(j=i.RGBA32F),V===i.HALF_FLOAT&&(j=i.RGBA16F),V===i.UNSIGNED_BYTE&&(j=Q===mt?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT&&_e&&(j=_e.RGBA16_EXT),V===i.SHORT&&_e&&(j=_e.RGBA16_SNORM_EXT),V===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function v(A,T){let V;return A?T===null||T===Xn||T===fs?V=i.DEPTH24_STENCIL8:T===Fn?V=i.DEPTH32F_STENCIL8:T===sr&&(V=i.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Xn||T===fs?V=i.DEPTH_COMPONENT24:T===Fn?V=i.DEPTH_COMPONENT32F:T===sr&&(V=i.DEPTH_COMPONENT16),V}function b(A,T){return _(A)===!0||A.isFramebufferTexture&&A.minFilter!==jt&&A.minFilter!==pn?Math.log2(Math.max(T.width,T.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?T.mipmaps.length:1}function C(A){let T=new WeakRef(A);n.get(A).__ref=T,x.add(T),M.register(A,T,T)}function R(A){let T=n.get(A).__ref;T!==void 0&&(x.delete(T),M.unregister(T))}function N(A){W(A.target)}function U(A){L(A.target)}function W(A){A.removeEventListener("dispose",N),R(A),Y(A),A.isVideoTexture&&u.delete(A),A.isHTMLTexture&&g.delete(A)}function L(A){A.removeEventListener("dispose",U),R(A),te(A)}function B(){for(let A of x){let T=A.deref();T!==void 0&&(T.isRenderTarget===!0?L(T):W(T))}x.clear(),g.clear()}function Y(A){let T=n.get(A);if(T.__webglInit===void 0)return;let V=A.source,le=m.get(V);if(le){let ie=le[T.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&O(A),Object.keys(le).length===0&&m.delete(V)}n.remove(A)}function O(A){let T=n.get(A);i.deleteTexture(T.__webglTexture);let V=A.source,le=m.get(V);delete le[T.__cacheKey],o.memory.textures--}function te(A){let T=n.get(A);T.__depthDisposeCallback&&T.__depthDisposeCallback();let V=A.depthTexture;if(V&&V.renderTarget===A&&W(V),A.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(T.__webglFramebuffer[ie]))for(let fe=0;fe<T.__webglFramebuffer[ie].length;fe++)i.deleteFramebuffer(T.__webglFramebuffer[ie][fe]);else i.deleteFramebuffer(T.__webglFramebuffer[ie]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[ie])}else{if(Array.isArray(T.__webglFramebuffer))for(let ie=0;ie<T.__webglFramebuffer.length;ie++)i.deleteFramebuffer(T.__webglFramebuffer[ie]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let ie=0;ie<T.__webglColorRenderbuffer.length;ie++)T.__webglColorRenderbuffer[ie]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[ie]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let le=A.textures;for(let ie=0,fe=le.length;ie<fe;ie++){let _e=n.get(le[ie]);_e.__webglTexture&&(i.deleteTexture(_e.__webglTexture),o.memory.textures--),n.remove(le[ie])}n.remove(A)}let X=0;function se(){X=0}function re(){return X}function z(A){X=A}function ae(){let A=X;return A>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,A}function Z(A){let T=[];return T.push(A.wrapS),T.push(A.wrapT),T.push(A.wrapR||0),T.push(A.magFilter),T.push(A.minFilter),T.push(A.anisotropy),T.push(A.internalFormat),T.push(A.format),T.push(A.type),T.push(A.generateMipmaps),T.push(A.mipmapsAutoUpdate),T.push(A.premultiplyAlpha),T.push(A.flipY),T.push(A.unpackAlignment),T.push(A.colorSpace),T.join()}function oe(A,T){let V=n.get(A);if(A.isVideoTexture&&Vt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&V.__version!==A.version){let le=A.image;if(le===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{Ht(V,A,T);return}}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+T)}function ye(A,T){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){Ht(V,A,T);return}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+T)}function Ce(A,T){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){Ht(V,A,T);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+T)}function de(A,T){let V=n.get(A);if(A.version>0&&V.__version!==A.version){gn(V,A,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+T)}let Oe={[Bs]:i.REPEAT,[jn]:i.CLAMP_TO_EDGE,[xa]:i.MIRRORED_REPEAT},Ze={[jt]:i.NEAREST,[Ju]:i.NEAREST_MIPMAP_NEAREST,[uo]:i.NEAREST_MIPMAP_LINEAR,[pn]:i.LINEAR,[$a]:i.LINEAR_MIPMAP_NEAREST,[Ei]:i.LINEAR_MIPMAP_LINEAR},Ne={[Qu]:i.NEVER,[eh]:i.ALWAYS,[ed]:i.LESS,[jc]:i.LEQUAL,[td]:i.EQUAL,[Qc]:i.GEQUAL,[nd]:i.GREATER,[id]:i.NOTEQUAL};function ut(A,T){if(T.type===Fn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===pn||T.magFilter===$a||T.magFilter===uo||T.magFilter===Ei||T.minFilter===pn||T.minFilter===$a||T.minFilter===uo||T.minFilter===Ei)&&Be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Oe[T.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Oe[T.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Oe[T.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,Ze[T.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,Ze[T.minFilter]),T.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ne[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===jt||T.minFilter!==uo&&T.minFilter!==Ei||T.type===Fn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function yt(A,T){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,T.addEventListener("dispose",N),C(T));let le=T.source,ie=m.get(le);ie===void 0&&(ie={},m.set(le,ie));let fe=Z(T);if(fe!==A.__cacheKey){ie[fe]===void 0&&(ie[fe]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,V=!0),ie[fe].usedTimes++;let _e=ie[A.__cacheKey];_e!==void 0&&(ie[A.__cacheKey].usedTimes--,_e.usedTimes===0&&O(T)),A.__cacheKey=fe,A.__webglTexture=ie[fe].texture}return V}function rt(A,T,V){return Math.floor(Math.floor(A/V)/T)}function en(A,T,V,le){let fe=A.updateRanges;if(fe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,V,le,T.data);else{fe.sort((I,ne)=>I.start-ne.start);let _e=0;for(let I=1;I<fe.length;I++){let ne=fe[_e],$=fe[I],ge=ne.start+ne.count,he=rt($.start,T.width,4),pe=rt(ne.start,T.width,4);$.start<=ge+1&&he===pe&&rt($.start+$.count-1,T.width,4)===he?ne.count=Math.max(ne.count,$.start+$.count-ne.start):(++_e,fe[_e]=$)}fe.length=_e+1;let j=t.getParameter(i.UNPACK_ROW_LENGTH),Q=t.getParameter(i.UNPACK_SKIP_PIXELS),me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let I=0,ne=fe.length;I<ne;I++){let $=fe[I],ge=Math.floor($.start/4),he=Math.ceil($.count/4),pe=ge%T.width,Le=Math.floor(ge/T.width),Qe=he,ce=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Le),t.texSubImage2D(i.TEXTURE_2D,0,pe,Le,Qe,ce,V,le,T.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,j),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(i.UNPACK_SKIP_ROWS,me)}}function Ht(A,T,V){let le=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(le=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(le=i.TEXTURE_3D);let ie=yt(A,T),fe=T.source;t.bindTexture(le,A.__webglTexture,i.TEXTURE0+V);let _e=n.get(fe);if(fe.version!==_e.__version||ie===!0){if(t.activeTexture(i.TEXTURE0+V),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let ce=nt.getPrimaries(nt.workingColorSpace),Ue=T.colorSpace===wi?null:nt.getPrimaries(T.colorSpace),je=T.colorSpace===wi||ce===Ue?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,je)}t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment);let Q=p(T.image,!1,s.maxTextureSize);Q=ke(T,Q);let me=r.convert(T.format,T.colorSpace),I=r.convert(T.type),ne=E(T.internalFormat,me,I,T.normalized,T.colorSpace,T.isVideoTexture);ut(le,T);let $,ge=T.mipmaps,he=T.isVideoTexture!==!0,pe=_e.__version===void 0||ie===!0,Le=fe.dataReady,Qe=b(T,Q);if(T.isDepthTexture)ne=v(T.format===Ti,T.type),pe&&(he?t.texStorage2D(i.TEXTURE_2D,1,ne,Q.width,Q.height):t.texImage2D(i.TEXTURE_2D,0,ne,Q.width,Q.height,0,me,I,null));else if(T.isDataTexture)if(ge.length>0){he&&pe&&t.texStorage2D(i.TEXTURE_2D,Qe,ne,ge[0].width,ge[0].height);for(let ce=0,Ue=ge.length;ce<Ue;ce++)$=ge[ce],he?Le&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,$.width,$.height,me,I,$.data):t.texImage2D(i.TEXTURE_2D,ce,ne,$.width,$.height,0,me,I,$.data);T.generateMipmaps=!1}else he?(pe&&t.texStorage2D(i.TEXTURE_2D,Qe,ne,Q.width,Q.height),Le&&en(T,Q,me,I)):t.texImage2D(i.TEXTURE_2D,0,ne,Q.width,Q.height,0,me,I,Q.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){he&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Qe,ne,ge[0].width,ge[0].height,Q.depth);for(let ce=0,Ue=ge.length;ce<Ue;ce++)if($=ge[ce],T.format!==qn)if(me!==null)if(he){if(Le)if(T.layerUpdates.size>0){let je=ah($.width,$.height,T.format,T.type);for(let Se of T.layerUpdates){let vt=$.data.subarray(Se*je/$.data.BYTES_PER_ELEMENT,(Se+1)*je/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,Se,$.width,$.height,1,me,vt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,$.width,$.height,Q.depth,me,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ce,ne,$.width,$.height,Q.depth,0,$.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else he?Le&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,$.width,$.height,Q.depth,me,I,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ce,ne,$.width,$.height,Q.depth,0,me,I,$.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{he&&pe&&t.texStorage2D(i.TEXTURE_2D,Qe,ne,ge[0].width,ge[0].height);for(let ce=0,Ue=ge.length;ce<Ue;ce++)$=ge[ce],T.format!==qn?me!==null?he?Le&&t.compressedTexSubImage2D(i.TEXTURE_2D,ce,0,0,$.width,$.height,me,$.data):t.compressedTexImage2D(i.TEXTURE_2D,ce,ne,$.width,$.height,0,$.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):he?Le&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,$.width,$.height,me,I,$.data):t.texImage2D(i.TEXTURE_2D,ce,ne,$.width,$.height,0,me,I,$.data)}else if(T.isDataArrayTexture)if(he){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Qe,ne,Q.width,Q.height,Q.depth),Le)if(T.layerUpdates.size>0){let ce=ah(Q.width,Q.height,T.format,T.type);for(let Ue of T.layerUpdates){let je=Q.data.subarray(Ue*ce/Q.data.BYTES_PER_ELEMENT,(Ue+1)*ce/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ue,Q.width,Q.height,1,me,I,je)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,me,I,Q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ne,Q.width,Q.height,Q.depth,0,me,I,Q.data);else if(T.isData3DTexture)he?(pe&&t.texStorage3D(i.TEXTURE_3D,Qe,ne,Q.width,Q.height,Q.depth),Le&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,me,I,Q.data)):t.texImage3D(i.TEXTURE_3D,0,ne,Q.width,Q.height,Q.depth,0,me,I,Q.data);else if(T.isFramebufferTexture){if(pe)if(he)t.texStorage2D(i.TEXTURE_2D,Qe,ne,Q.width,Q.height);else{let ce=Q.width,Ue=Q.height;for(let je=0;je<Qe;je++)t.texImage2D(i.TEXTURE_2D,je,ne,ce,Ue,0,me,I,null),ce>>=1,Ue>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in i){let ce=i.canvas;if(ce.hasAttribute("layoutsubtree")||ce.setAttribute("layoutsubtree","true"),Q.parentNode!==ce){ce.appendChild(Q),g.add(T),ce.onpaint=Ue=>{let je=Ue.changedElements;for(let Se of g)je.includes(Se.image)&&(Se.needsUpdate=!0)},ce.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,Q);else{let je=i.RGBA,Se=i.RGBA,vt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,je,Se,vt,Q)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ge.length>0){if(he&&pe){let ce=Xe(ge[0]);t.texStorage2D(i.TEXTURE_2D,Qe,ne,ce.width,ce.height)}for(let ce=0,Ue=ge.length;ce<Ue;ce++)$=ge[ce],he?Le&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,me,I,$):t.texImage2D(i.TEXTURE_2D,ce,ne,me,I,$);T.generateMipmaps=!1}else if(he){if(pe){let ce=Xe(Q);t.texStorage2D(i.TEXTURE_2D,Qe,ne,ce.width,ce.height)}Le&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,me,I,Q)}else t.texImage2D(i.TEXTURE_2D,0,ne,me,I,Q);_(T)&&T.mipmapsAutoUpdate===!0&&y(le),_e.__version=fe.version,T.onUpdate&&T.onUpdate(T)}A.__version=T.version}function gn(A,T,V){if(T.image.length!==6)return;let le=yt(A,T),ie=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+V);let fe=n.get(ie);if(ie.version!==fe.__version||le===!0){t.activeTexture(i.TEXTURE0+V);let _e=nt.getPrimaries(nt.workingColorSpace),j=T.colorSpace===wi?null:nt.getPrimaries(T.colorSpace),Q=T.colorSpace===wi||_e===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let me=T.isCompressedTexture||T.image[0].isCompressedTexture,I=T.image[0]&&T.image[0].isDataTexture,ne=[];for(let Se=0;Se<6;Se++)!me&&!I?ne[Se]=p(T.image[Se],!0,s.maxCubemapSize):ne[Se]=I?T.image[Se].image:T.image[Se],ne[Se]=ke(T,ne[Se]);let $=ne[0],ge=r.convert(T.format,T.colorSpace),he=r.convert(T.type),pe=E(T.internalFormat,ge,he,T.normalized,T.colorSpace),Le=T.isVideoTexture!==!0,Qe=fe.__version===void 0||le===!0,ce=ie.dataReady,Ue=b(T,$);ut(i.TEXTURE_CUBE_MAP,T);let je;if(T.isDepthTexture){if(pe=v(T.format===Ti,T.type),Qe)if(Le)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,$.width,$.height);else for(let Se=0;Se<6;Se++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,$.width,$.height,0,ge,he,null)}else if(me){Le&&Qe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ue,pe,$.width,$.height);for(let Se=0;Se<6;Se++){je=ne[Se].mipmaps;for(let vt=0;vt<je.length;vt++){let Jt=je[vt];T.format!==qn?ge!==null?Le?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,0,0,Jt.width,Jt.height,ge,Jt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,pe,Jt.width,Jt.height,0,Jt.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,0,0,Jt.width,Jt.height,ge,he,Jt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,pe,Jt.width,Jt.height,0,ge,he,Jt.data)}}}else{if(je=T.mipmaps,Le&&Qe){je.length>0&&Ue++;let Se=Xe(ne[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ue,pe,Se.width,Se.height)}for(let Se=0;Se<6;Se++)if(I){Le?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,ne[Se].width,ne[Se].height,ge,he,ne[Se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,ne[Se].width,ne[Se].height,0,ge,he,ne[Se].data);for(let vt=0;vt<je.length;vt++){let Ni=je[vt].image[Se].image;Le?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,0,0,Ni.width,Ni.height,ge,he,Ni.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,pe,Ni.width,Ni.height,0,ge,he,Ni.data)}}else{Le?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,ge,he,ne[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,ge,he,ne[Se]);for(let vt=0;vt<je.length;vt++){let Jt=je[vt];Le?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,0,0,ge,he,Jt.image[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,pe,ge,he,Jt.image[Se])}}}_(T)&&T.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),fe.__version=ie.version,T.onUpdate&&T.onUpdate(T)}A.__version=T.version}function Nt(A,T,V,le,ie,fe){let _e=r.convert(V.format,V.colorSpace),j=r.convert(V.type),Q=E(V.internalFormat,_e,j,V.normalized,V.colorSpace),me=n.get(T),I=n.get(V);if(I.__renderTarget=T,!me.__hasExternalTextures){let ne=Math.max(1,T.width>>fe),$=Math.max(1,T.height>>fe);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,fe,Q,ne,$,T.depth,0,_e,j,null):t.texImage2D(ie,fe,Q,ne,$,0,_e,j,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),Me(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,ie,I.__webglTexture,0,At(T)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,le,ie,I.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Jn(A,T,V){if(i.bindRenderbuffer(i.RENDERBUFFER,A),T.depthBuffer){let le=T.depthTexture,ie=le&&le.isDepthTexture?le.type:null,fe=v(T.stencilBuffer,ie),_e=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Me(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,At(T),fe,T.width,T.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,At(T),fe,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,fe,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_e,i.RENDERBUFFER,A)}else{let le=T.textures;for(let ie=0;ie<le.length;ie++){let fe=le[ie],_e=r.convert(fe.format,fe.colorSpace),j=r.convert(fe.type),Q=E(fe.internalFormat,_e,j,fe.normalized,fe.colorSpace);Me(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,At(T),Q,T.width,T.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,At(T),Q,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Q,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Zt(A,T,V){let le=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ie=n.get(T.depthTexture);ie.__renderTarget=T;let fe=le?T.depthTexture.image[0]:T.depthTexture.image;(!ie.__webglTexture||fe.width!==T.width||fe.height!==T.height)&&(fe.width=T.width,fe.height=T.height,T.depthTexture.needsUpdate=!0),le?de(T.depthTexture,0):oe(T.depthTexture,0);let _e=ie.__webglTexture,j=At(T),Q=le?i.TEXTURE_CUBE_MAP_POSITIVE_X+V:i.TEXTURE_2D,me=T.depthTexture.format===Ti?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(T.depthTexture.format===xi)Me(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,Q,_e,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,me,Q,_e,0);else if(T.depthTexture.format===Ti)Me(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,Q,_e,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,me,Q,_e,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function An(A){let T=n.get(A),V=A.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==A.depthTexture){let le=A.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),le){let ie=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,le.removeEventListener("dispose",ie)};le.addEventListener("dispose",ie),T.__depthDisposeCallback=ie}T.__boundDepthTexture=le}if(A.depthTexture&&!T.__autoAllocateDepthBuffer)if(V)for(let le=0;le<6;le++)Zt(T.__webglFramebuffer[le],A,le);else A.texture.mipmaps.length>0?Zt(T.__webglFramebuffer[0],A,0):Zt(T.__webglFramebuffer,A,0);else if(V){T.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[le]),T.__webglDepthbuffer[le]===void 0)T.__webglDepthbuffer[le]=i.createRenderbuffer(),Jn(T.__webglDepthbuffer[le],A,!1);else{let ie=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=T.__webglDepthbuffer[le];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,fe)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),Jn(T.__webglDepthbuffer,A,!1);else{let ie=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,fe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Rn(A,T,V){let le=n.get(A);T!==void 0&&Nt(le.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&An(A)}function Cn(A){let T=A.texture,V=n.get(A),le=n.get(T);A.addEventListener("dispose",U),C(A);let ie=A.textures,fe=A.isWebGLCubeRenderTarget===!0,_e=ie.length>1;if(_e||(le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture()),le.__version=T.version,o.memory.textures++),fe){V.__webglFramebuffer=[];for(let j=0;j<6;j++)if(T.mipmaps.length>0){V.__webglFramebuffer[j]=[];for(let Q=0;Q<T.mipmaps.length;Q++)V.__webglFramebuffer[j][Q]=i.createFramebuffer()}else V.__webglFramebuffer[j]=i.createFramebuffer()}else{if(T.mipmaps.length>0){V.__webglFramebuffer=[];for(let j=0;j<T.mipmaps.length;j++)V.__webglFramebuffer[j]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(_e)for(let j=0,Q=ie.length;j<Q;j++){let me=n.get(ie[j]);me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&Me(A)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let j=0;j<ie.length;j++){let Q=ie[j];V.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[j]);let me=r.convert(Q.format,Q.colorSpace),I=r.convert(Q.type),ne=E(Q.internalFormat,me,I,Q.normalized,Q.colorSpace,A.isXRRenderTarget===!0),$=At(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,ne,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,V.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Jn(V.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),ut(i.TEXTURE_CUBE_MAP,T);for(let j=0;j<6;j++)if(T.mipmaps.length>0)for(let Q=0;Q<T.mipmaps.length;Q++)Nt(V.__webglFramebuffer[j][Q],A,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,Q);else Nt(V.__webglFramebuffer[j],A,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);_(T)?y(i.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}else if(_e){for(let j=0,Q=ie.length;j<Q;j++){let me=ie[j],I=n.get(me),ne=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ne=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ne,I.__webglTexture),ut(ne,me),Nt(V.__webglFramebuffer,A,me,i.COLOR_ATTACHMENT0+j,ne,0),_(me)&&y(ne)}t.unbindTexture()}else{let j=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(j,le.__webglTexture),ut(j,T),T.mipmaps.length>0)for(let Q=0;Q<T.mipmaps.length;Q++)Nt(V.__webglFramebuffer[Q],A,T,i.COLOR_ATTACHMENT0,j,Q);else Nt(V.__webglFramebuffer,A,T,i.COLOR_ATTACHMENT0,j,0);_(T)?y(j):T.mipmaps.length>0&&i.texParameteri(j,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&An(A)}function F(A){let T=A.textures;for(let V=0,le=T.length;V<le;V++){let ie=T[V];if(_(ie)&&ie.mipmapsAutoUpdate===!0){let fe=S(A),_e=n.get(ie).__webglTexture;t.bindTexture(fe,_e),y(fe),t.unbindTexture()}}}let Pn=[];function wt(A){if(A.samples>0){if(Me(A)===!1){let T=A.textures,V=A.width,le=A.height,ie=i.COLOR_BUFFER_BIT,fe=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=n.get(A),j=T.length>1;if(j)for(let me=0;me<T.length;me++)t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let me=0;me<T.length;me++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_e.__webglColorRenderbuffer[me]);let I=n.get(T[me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,I,0)}i.blitFramebuffer(0,0,V,le,0,0,V,le,ie,i.NEAREST),c===!0&&(Pn.length=0,Pn.push(i.COLOR_ATTACHMENT0+me),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Pn.push(fe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Pn))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let me=0;me<T.length;me++){t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,_e.__webglColorRenderbuffer[me]);let I=n.get(T[me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,I,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&c){let T=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function At(A){return Math.min(s.maxSamples,A.samples)}function Me(A){let T=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Vt(A){let T=o.render.frame;u.get(A)!==T&&(u.set(A,T),A.update())}function ke(A,T){let V=A.colorSpace,le=A.format,ie=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==Nr&&V!==wi&&(nt.getTransfer(V)===mt?(le!==qn||ie!==xn)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):He("WebGLTextures: Unsupported texture color space:",V)),T}function Xe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(h.width=A.naturalWidth||A.width,h.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(h.width=A.displayWidth,h.height=A.displayHeight):(h.width=A.width,h.height=A.height),h}this.allocateTextureUnit=ae,this.resetTextureUnits=se,this.getTextureUnits=re,this.setTextureUnits=z,this.setTexture2D=oe,this.setTexture2DArray=ye,this.setTexture3D=Ce,this.setTextureCube=de,this.rebindTextures=Rn,this.setupRenderTarget=Cn,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=wt,this.setupDepthRenderbuffer=An,this.setupFrameBufferTexture=Nt,this.useMultisampledRTT=Me,this.dispose=B}function i_(i,e){function t(n,s=wi){let r,o=nt.getTransfer(s);if(n===xn)return i.UNSIGNED_BYTE;if(n===ja)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Qa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Zc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Jc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===qc)return i.BYTE;if(n===Yc)return i.SHORT;if(n===sr)return i.UNSIGNED_SHORT;if(n===Ka)return i.INT;if(n===Xn)return i.UNSIGNED_INT;if(n===Fn)return i.FLOAT;if(n===Xt)return i.HALF_FLOAT;if(n===$c)return i.ALPHA;if(n===Kc)return i.RGB;if(n===qn)return i.RGBA;if(n===xi)return i.DEPTH_COMPONENT;if(n===Ti)return i.DEPTH_STENCIL;if(n===el)return i.RED;if(n===tl)return i.RED_INTEGER;if(n===Yi)return i.RG;if(n===nl)return i.RG_INTEGER;if(n===il)return i.RGBA_INTEGER;if(n===fo||n===po||n===mo||n===go)if(o===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===fo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===fo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===po)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===go)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===sl||n===rl||n===ol||n===al)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===sl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===rl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ol)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===al)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ll||n===cl||n===hl||n===ul||n===dl||n===xo||n===fl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ll||n===cl)return o===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===hl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ul)return r.COMPRESSED_R11_EAC;if(n===dl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===xo)return r.COMPRESSED_RG11_EAC;if(n===fl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===pl||n===ml||n===gl||n===xl||n===_l||n===vl||n===yl||n===Ml||n===Sl||n===bl||n===El||n===Tl||n===wl||n===Al)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ml)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===gl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===xl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_l)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===vl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===yl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ml)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Sl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===bl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===El)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Tl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===wl)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Al)return o===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Rl||n===Cl||n===Pl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Rl)return o===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Cl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Il||n===Ll||n===_o||n===Nl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Il)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ll)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===_o)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Nl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===fs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var s_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,r_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Mh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Yr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new et({vertexShader:s_,fragmentShader:r_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new kt(new as(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Sh=class extends Qn{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,h=null,u=null,g=null,f=null,m=null,x=null,M=typeof XRWebGLBinding<"u",l=new Mh,d={},p=t.getContextAttributes(),_=null,y=null,S=[],E=[],v=new ue,b=null,C=null,R=new cn;R.viewport=new Rt;let N=new cn;N.viewport=new Rt;let U=[R,N],W=new qa,L=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let oe=S[Z];return oe===void 0&&(oe=new Hs,S[Z]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(Z){let oe=S[Z];return oe===void 0&&(oe=new Hs,S[Z]=oe),oe.getGripSpace()},this.getHand=function(Z){let oe=S[Z];return oe===void 0&&(oe=new Hs,S[Z]=oe),oe.getHandSpace()};function Y(Z){let oe=E.indexOf(Z.inputSource);if(oe===-1)return;let ye=S[oe];ye!==void 0&&(ye.update(Z.inputSource,Z.frame,h||o),ye.dispatchEvent({type:Z.type,data:Z.inputSource}))}function O(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",te);for(let Z=0;Z<S.length;Z++){let oe=E[Z];oe!==null&&(E[Z]=null,S[Z].disconnect(oe))}L=null,B=null,l.reset();for(let Z in d)delete d[Z];if(e.setRenderTarget(_),m=null,f=null,g=null,s=null,y=null,ae.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(v.width,v.height,!1),C!==null){let Z=C.camera;Z.fov=C.fov,Z.zoom=C.zoom,Z.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,n.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||o},this.setReferenceSpace=function(Z){h=Z},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return g===null&&M&&(g=new XRWebGLBinding(s,t)),g},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(_=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",O),s.addEventListener("inputsourceschange",te),p.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(v),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,Ce=null,de=null;p.depth&&(de=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=p.stencil?Ti:xi,Ce=p.stencil?fs:Xn);let Oe={colorFormat:t.RGBA8,depthFormat:de,scaleFactor:r};g=this.getBinding(),f=g.createProjectionLayer(Oe),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new Ft(f.textureWidth,f.textureHeight,{format:qn,type:xn,depthTexture:new Si(f.textureWidth,f.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let ye={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),y=new Ft(m.framebufferWidth,m.framebufferHeight,{format:qn,type:xn,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),h=null,o=await s.requestReferenceSpace(a),ae.setContext(s),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return l.getDepthTexture()};function te(Z){for(let oe=0;oe<Z.removed.length;oe++){let ye=Z.removed[oe],Ce=E.indexOf(ye);Ce>=0&&(E[Ce]=null,S[Ce].disconnect(ye))}for(let oe=0;oe<Z.added.length;oe++){let ye=Z.added[oe],Ce=E.indexOf(ye);if(Ce===-1){for(let Oe=0;Oe<S.length;Oe++)if(Oe>=E.length){E.push(ye),Ce=Oe;break}else if(E[Oe]===null){E[Oe]=ye,Ce=Oe;break}if(Ce===-1)break}let de=S[Ce];de&&de.connect(ye)}}function X(Z,oe){oe===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(oe.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let oe=Z.near,ye=Z.far;l.texture!==null&&(l.depthNear>0&&(oe=l.depthNear),l.depthFar>0&&(ye=l.depthFar)),W.near=N.near=R.near=oe,W.far=N.far=R.far=ye,(L!==W.near||B!==W.far)&&(s.updateRenderState({depthNear:W.near,depthFar:W.far}),L=W.near,B=W.far),W.layers.mask=Z.layers.mask|6,R.layers.mask=W.layers.mask&-5,N.layers.mask=W.layers.mask&-3;let Ce=Z.parent,de=W.cameras;X(W,Ce);for(let Oe=0;Oe<de.length;Oe++)X(de[Oe],Ce);W.projectionMatrix.copy(R.projectionMatrix),W.projectionMatrixInverse.copy(R.projectionMatrixInverse),C===null&&Z.isPerspectiveCamera&&(C={camera:Z,fov:Z.fov,zoom:Z.zoom}),se(Z,W,Ce)};function se(Z,oe,ye){ye===null?Z.matrix.copy(oe.matrixWorld):(Z.matrix.copy(ye.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(oe.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(oe.projectionMatrix),Z.projectionMatrixInverse.copy(oe.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=va*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return W},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(Z){c=Z,f!==null&&(f.fixedFoveation=Z),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=Z)},this.hasDepthSensing=function(){return l.texture!==null},this.getDepthSensingMesh=function(){return l.getMesh(W)},this.getCameraTexture=function(Z){return d[Z]};let re=null;function z(Z,oe){if(u=oe.getViewerPose(h||o),x=oe,u!==null){let ye=u.views;m!==null&&(e.setRenderTargetFramebuffer(y,m.framebuffer),e.setRenderTarget(y));let Ce=!1;ye.length!==W.cameras.length&&(W.cameras.length=0,Ce=!0);for(let Ne=0;Ne<ye.length;Ne++){let ut=ye[Ne],yt=null;if(m!==null)yt=m.getViewport(ut);else{let en=g.getViewSubImage(f,ut);yt=en.viewport,Ne===0&&(e.setRenderTargetTextures(y,en.colorTexture,en.depthStencilTexture),e.setRenderTarget(y))}let rt=U[Ne];rt===void 0&&(rt=new cn,rt.layers.enable(Ne),rt.viewport=new Rt,U[Ne]=rt),rt.matrix.fromArray(ut.transform.matrix),rt.matrix.decompose(rt.position,rt.quaternion,rt.scale),rt.projectionMatrix.fromArray(ut.projectionMatrix),rt.projectionMatrixInverse.copy(rt.projectionMatrix).invert(),rt.viewport.set(yt.x,yt.y,yt.width,yt.height),Ne===0&&(W.matrix.copy(rt.matrix),W.matrix.decompose(W.position,W.quaternion,W.scale)),Ce===!0&&W.cameras.push(rt)}let de=s.enabledFeatures;if(de&&de.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){g=n.getBinding();let Ne=g.getDepthInformation(ye[0]);Ne&&Ne.isValid&&Ne.texture&&l.init(Ne,s.renderState)}if(de&&de.includes("camera-access")&&M){e.state.unbindTexture(),g=n.getBinding();for(let Ne=0;Ne<ye.length;Ne++){let ut=ye[Ne].camera;if(ut){let yt=d[ut];yt||(yt=new Yr,d[ut]=yt);let rt=g.getCameraImage(ut);yt.sourceTexture=rt}}}}for(let ye=0;ye<S.length;ye++){let Ce=E[ye],de=S[ye];Ce!==null&&de!==void 0&&de.update(Ce,oe,h||o)}re&&re(Z,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),x=null}let ae=new Fd;ae.setAnimationLoop(z),this.setAnimationLoop=function(Z){re=Z},this.dispose=function(){}}},o_=new ft,qd=new We;qd.set(-1,0,0,0,1,0,0,0,1);function a_(i,e){function t(l,d){l.matrixAutoUpdate===!0&&l.updateMatrix(),d.value.copy(l.matrix)}function n(l,d){d.color.getRGB(l.fogColor.value,sh(i)),d.isFog?(l.fogNear.value=d.near,l.fogFar.value=d.far):d.isFogExp2&&(l.fogDensity.value=d.density)}function s(l,d,p,_,y){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?r(l,d):d.isMeshLambertMaterial?(r(l,d),d.envMap&&(l.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(r(l,d),g(l,d)):d.isMeshPhongMaterial?(r(l,d),u(l,d),d.envMap&&(l.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(r(l,d),f(l,d),d.isMeshPhysicalMaterial&&m(l,d,y)):d.isMeshMatcapMaterial?(r(l,d),x(l,d)):d.isMeshDepthMaterial?r(l,d):d.isMeshDistanceMaterial?(r(l,d),M(l,d)):d.isMeshNormalMaterial?r(l,d):d.isLineBasicMaterial?(o(l,d),d.isLineDashedMaterial&&a(l,d)):d.isPointsMaterial?c(l,d,p,_):d.isSpriteMaterial?h(l,d):d.isShadowMaterial?(l.color.value.copy(d.color),l.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(l,d){l.opacity.value=d.opacity,d.color&&l.diffuse.value.copy(d.color),d.emissive&&l.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(l.map.value=d.map,t(d.map,l.mapTransform)),d.alphaMap&&(l.alphaMap.value=d.alphaMap,t(d.alphaMap,l.alphaMapTransform)),d.bumpMap&&(l.bumpMap.value=d.bumpMap,t(d.bumpMap,l.bumpMapTransform),l.bumpScale.value=d.bumpScale,d.side===Gt&&(l.bumpScale.value*=-1)),d.normalMap&&(l.normalMap.value=d.normalMap,t(d.normalMap,l.normalMapTransform),l.normalScale.value.copy(d.normalScale),d.side===Gt&&l.normalScale.value.negate()),d.displacementMap&&(l.displacementMap.value=d.displacementMap,t(d.displacementMap,l.displacementMapTransform),l.displacementScale.value=d.displacementScale,l.displacementBias.value=d.displacementBias),d.emissiveMap&&(l.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,l.emissiveMapTransform)),d.specularMap&&(l.specularMap.value=d.specularMap,t(d.specularMap,l.specularMapTransform)),d.alphaTest>0&&(l.alphaTest.value=d.alphaTest);let p=e.get(d),_=p.envMap,y=p.envMapRotation;_&&(l.envMap.value=_,l.envMapRotation.value.setFromMatrix4(o_.makeRotationFromEuler(y)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&l.envMapRotation.value.premultiply(qd),l.reflectivity.value=d.reflectivity,l.ior.value=d.ior,l.refractionRatio.value=d.refractionRatio),d.lightMap&&(l.lightMap.value=d.lightMap,l.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,l.lightMapTransform)),d.aoMap&&(l.aoMap.value=d.aoMap,l.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,l.aoMapTransform))}function o(l,d){l.diffuse.value.copy(d.color),l.opacity.value=d.opacity,d.map&&(l.map.value=d.map,t(d.map,l.mapTransform))}function a(l,d){l.dashSize.value=d.dashSize,l.totalSize.value=d.dashSize+d.gapSize,l.scale.value=d.scale}function c(l,d,p,_){l.diffuse.value.copy(d.color),l.opacity.value=d.opacity,l.size.value=d.size*p,l.scale.value=_*.5,d.map&&(l.map.value=d.map,t(d.map,l.uvTransform)),d.alphaMap&&(l.alphaMap.value=d.alphaMap,t(d.alphaMap,l.alphaMapTransform)),d.alphaTest>0&&(l.alphaTest.value=d.alphaTest)}function h(l,d){l.diffuse.value.copy(d.color),l.opacity.value=d.opacity,l.rotation.value=d.rotation,d.map&&(l.map.value=d.map,t(d.map,l.mapTransform)),d.alphaMap&&(l.alphaMap.value=d.alphaMap,t(d.alphaMap,l.alphaMapTransform)),d.alphaTest>0&&(l.alphaTest.value=d.alphaTest)}function u(l,d){l.specular.value.copy(d.specular),l.shininess.value=Math.max(d.shininess,1e-4)}function g(l,d){d.gradientMap&&(l.gradientMap.value=d.gradientMap)}function f(l,d){l.metalness.value=d.metalness,d.metalnessMap&&(l.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,l.metalnessMapTransform)),l.roughness.value=d.roughness,d.roughnessMap&&(l.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,l.roughnessMapTransform)),d.envMap&&(l.envMapIntensity.value=d.envMapIntensity)}function m(l,d,p){l.ior.value=d.ior,d.diffuseRoughness>0&&(l.diffuseRoughness.value=d.diffuseRoughness,d.diffuseRoughnessMap&&(l.diffuseRoughnessMap.value=d.diffuseRoughnessMap,t(d.diffuseRoughnessMap,l.diffuseRoughnessMapTransform))),d.sheen>0&&(l.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),l.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(l.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,l.sheenColorMapTransform)),d.sheenRoughnessMap&&(l.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,l.sheenRoughnessMapTransform))),d.clearcoat>0&&(l.clearcoat.value=d.clearcoat,l.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(l.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,l.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(l.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,l.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(l.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,l.clearcoatNormalMapTransform),l.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Gt&&l.clearcoatNormalScale.value.negate())),d.dispersion>0&&(l.dispersion.value=d.dispersion),d.retroreflectivity>0&&(l.retroreflectivity.value=d.retroreflectivity),d.iridescence>0&&(l.iridescence.value=d.iridescence,l.iridescenceIOR.value=d.iridescenceIOR,l.iridescenceThicknessMinimum.value=d.iridescenceThicknessMinimum,l.iridescenceThicknessMaximum.value=d.iridescenceThicknessMaximum,d.iridescenceMap&&(l.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,l.iridescenceMapTransform)),d.iridescenceThicknessMap&&(l.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,l.iridescenceThicknessMapTransform))),d.transmission>0&&(l.transmission.value=d.transmission,l.transmissionSamplerMap.value=p.texture,l.transmissionSamplerSize.value.set(p.width,p.height),d.transmissionMap&&(l.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,l.transmissionMapTransform)),l.thickness.value=d.thickness,d.thicknessMap&&(l.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,l.thicknessMapTransform)),l.attenuationDistance.value=d.attenuationDistance,l.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(l.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(l.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,l.anisotropyMapTransform))),l.specularIntensity.value=d.specularIntensity,l.specularColor.value.copy(d.specularColor),d.specularColorMap&&(l.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,l.specularColorMapTransform)),d.specularIntensityMap&&(l.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,l.specularIntensityMapTransform))}function x(l,d){d.matcap&&(l.matcap.value=d.matcap)}function M(l,d){let p=e.get(d).light;l.referencePosition.value.setFromMatrixPosition(p.matrixWorld),l.nearDistance.value=p.shadow.camera.near,l.farDistance.value=p.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function l_(i,e,t,n){let s={},r={};function o(p,_){let y=_.program;n.uniformBlockBinding(p,y,s[p.id])}function a(p,_){let y=s[p.id];y===void 0&&(x(p),y=c(p),s[p.id]=y,p.addEventListener("dispose",l));let S=_.program;n.updateUBOMapping(p,S);let E=e.render.frame;r[p.id]!==E&&(h(p),r[p.id]=E)}function c(p){let _=i.createBuffer(),y=p.__size,S=p.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,y,S),i.bindBuffer(i.UNIFORM_BUFFER,null),_}function h(p){let _=s[p.id],y=p.uniforms,S=p.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let E=0,v=y.length;E<v;E++){let b=y[E];if(Array.isArray(b))for(let C=0,R=b.length;C<R;C++)u(b[C],E,C,S);else u(b,E,0,S)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(p,_,y,S){if(f(p,_,y,S)===!0){let E=p.__offset,v=p.value;if(Array.isArray(v)){let b=0;for(let C=0;C<v.length;C++){let R=v[C],N=M(R,!0);g(R,p.__data,b),b+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else g(v,p.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,p.__data)}}function g(p,_,y){typeof p=="number"||typeof p=="boolean"?_[y]=p:p.isMatrix3?(_[y]=p.elements[0],_[y+1]=p.elements[1],_[y+2]=p.elements[2],_[y+3]=0,_[y+4]=p.elements[3],_[y+5]=p.elements[4],_[y+6]=p.elements[5],_[y+7]=0,_[y+8]=p.elements[6],_[y+9]=p.elements[7],_[y+10]=p.elements[8],_[y+11]=0):ArrayBuffer.isView(p)?_.set(p.subarray(0,_.length-y),y):p.toArray(_,y)}function f(p,_,y,S){let E=p.value,v=_+"_"+y;if(Array.isArray(E)){S[v]===void 0&&(S[v]=[]);let b=S[v],C=!1;for(let R=0;R<E.length;R++)m(E[R],b,R)===!0&&(C=!0);return C}return m(E,S,v)}function m(p,_,y){if(_[y]===void 0)return typeof p=="number"||typeof p=="boolean"?_[y]=p:ArrayBuffer.isView(p)?_[y]=p.slice():_[y]=p.clone(),!0;{let S=_[y];if(typeof p=="number"||typeof p=="boolean"){if(S!==p)return _[y]=p,!0}else{if(ArrayBuffer.isView(p))return!0;if(S.equals(p)===!1)return S.copy(p),!0}}return!1}function x(p){let _=p.uniforms,y=0,S=16;for(let v=0,b=_.length;v<b;v++){let C=Array.isArray(_[v])?_[v]:[_[v]];for(let R=0,N=C.length;R<N;R++){let U=C[R],W=Array.isArray(U.value)?U.value:[U.value],L=Array.isArray(_[v])||Array.isArray(U.value),B=y;for(let O=0,te=W.length;O<te;O++){let X=W[O],se=M(X,L),re=y%S,z=re%se.boundary,ae=re+z;y+=z,ae!==0&&S-ae<se.storage&&(y+=S-ae),O===0&&(B=y),y+=se.storage}let Y=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new Y((y-B)/Float32Array.BYTES_PER_ELEMENT),U.__offset=B}}let E=y%S;return E>0&&(y+=S-E),p.__size=y,p.__cache={},this}function M(p,_){let y={boundary:0,storage:0};return typeof p=="number"||typeof p=="boolean"?(y.boundary=4,y.storage=4):p.isVector2?(y.boundary=8,y.storage=8):p.isVector3||p.isColor?(y.boundary=16,y.storage=12):p.isVector4?(y.boundary=16,y.storage=16):p.isMatrix3?(y.boundary=16,y.storage=48):p.isMatrix4?(y.boundary=16,y.storage=64):p.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(p)?(y.boundary=16,y.storage=p.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",p),_===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function l(p){let _=p.target;_.removeEventListener("dispose",l),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function d(){for(let p in s)i.deleteBuffer(s[p]);s={},r={}}return{bind:o,update:a,dispose:d}}var c_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),si=null;function h_(){return si===null&&(si=new Wr(c_,16,16,Yi,Xt),si.name="DFG_LUT",si.minFilter=pn,si.magFilter=pn,si.wrapS=jn,si.wrapT=jn,si.generateMipmaps=!1,si.needsUpdate=!0),si}var zl=class{constructor(e={}){let{canvas:t=sd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:f=!1,outputBufferType:m=xn}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=o;let M=m,l=new Set([il,nl,tl]),d=new Set([xn,Xn,sr,fs,ja,Qa]),p=new Uint32Array(4),_=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},S=null,E=null,v=[],b=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ii,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,U=null,W=null,L=null,B=null;this._outputColorSpace=nn;let Y=0,O=0,te=null,X=-1,se=null,re=new Rt,z=new Rt,ae=null,Z=new De(0),oe=0,ye=t.width,Ce=t.height,de=1,Oe=null,Ze=null,Ne=new Rt(0,0,ye,Ce),ut=new Rt(0,0,ye,Ce),yt=!1,rt=new ki,en=new ba,Ht=!1,gn=!1,Nt=new ft,Jn=new P,Zt=new Rt,An={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Rn=!1;function Cn(){return te===null?de:1}let F=n;function Pn(w,D){return t.getContext(w,D)}let wt,At,Me,Vt,ke,Xe,A,T,V,le,ie,fe,_e,j,Q,me,I,ne,$,ge,he,pe,Le;try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:u,failIfMajorPerformanceCaveat:g};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ue,!1),t.addEventListener("webglcontextrestored",je,!1),t.addEventListener("webglcontextcreationerror",Se,!1),F===null){let D="webgl2";if(F=Pn(D,w),F===null)throw Pn(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Qe()}catch(w){throw t.removeEventListener("webglcontextlost",Ue,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),He("WebGLRenderer: "+w.message),w}function Qe(){wt=new Mg(F),wt.init(),he=new i_(F,wt),At=new hg(F,wt,e,he),Me=new t_(F,wt),At.reversedDepthBuffer&&f&&Me.buffers.depth.setReversed(!0),W=F.createFramebuffer(),L=F.createFramebuffer(),B=F.createFramebuffer(),Vt=new Eg(F),ke=new Gx,Xe=new n_(F,wt,Me,ke,At,he,Vt),A=new yg(R),T=new wp(F),pe=new lg(F,T),V=new Sg(F,T,Vt,pe),le=new wg(F,V,T,pe,Vt),ne=new Tg(F,At,Xe),Q=new ug(ke),ie=new kx(R,A,wt,At,pe,Q),fe=new a_(R,ke),_e=new Vx,j=new Jx(wt),I=new ag(R,A,Me,le,x,c),me=new e_(R,le,At),Le=new l_(F,Vt,At,Me),$=new cg(F,wt,Vt),ge=new bg(F,wt,Vt),Vt.programs=ie.programs,R.capabilities=At,R.extensions=wt,R.properties=ke,R.renderLists=_e,R.shadowMap=me,R.state=Me,R.info=Vt}M!==xn&&(C=new Rg(M,t.width,t.height,a,s,r));let ce=new Sh(R,F);this.xr=ce,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let w=wt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=wt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return de},this.setPixelRatio=function(w){w!==void 0&&(de=w,this.setSize(ye,Ce,!1))},this.getSize=function(w){return w.set(ye,Ce)},this.setSize=function(w,D,J=!0){if(ce.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}ye=w,Ce=D,t.width=Math.floor(w*de),t.height=Math.floor(D*de),J===!0&&(t.style.width=w+"px",t.style.height=D+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,w,D)},this.getDrawingBufferSize=function(w){return w.set(ye*de,Ce*de).floor()},this.setDrawingBufferSize=function(w,D,J){ye=w,Ce=D,de=J,t.width=Math.floor(w*J),t.height=Math.floor(D*J),this.setViewport(0,0,w,D)},this.setEffects=function(w){if(M===xn){He("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let D=0;D<w.length;D++)if(w[D].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(re)},this.getViewport=function(w){return w.copy(Ne)},this.setViewport=function(w,D,J,H){w.isVector4?Ne.set(w.x,w.y,w.z,w.w):Ne.set(w,D,J,H),Me.viewport(re.copy(Ne).multiplyScalar(Cn()).round())},this.getScissor=function(w){return w.copy(ut)},this.setScissor=function(w,D,J,H){w.isVector4?ut.set(w.x,w.y,w.z,w.w):ut.set(w,D,J,H),Me.scissor(z.copy(ut).multiplyScalar(Cn()).round())},this.getScissorTest=function(){return yt},this.setScissorTest=function(w){Me.setScissorTest(yt=w)},this.setOpaqueSort=function(w){Oe=w},this.setTransparentSort=function(w){Ze=w},this.getClearColor=function(w){return w.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(w=!0,D=!0,J=!0){let H=0;if(w){let q=!1;if(te!==null){let ve=te.texture.format;q=l.has(ve)}if(q){let ve=te.texture.type,Te=d.has(ve),xe=I.getClearColor(),Ee=I.getClearAlpha(),Pe=xe.r,Ye=xe.g,ot=xe.b;Te?(p[0]=Pe,p[1]=Ye,p[2]=ot,p[3]=Ee,F.clearBufferuiv(F.COLOR,0,p)):(_[0]=Pe,_[1]=Ye,_[2]=ot,_[3]=Ee,F.clearBufferiv(F.COLOR,0,_))}else H|=F.COLOR_BUFFER_BIT}D&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),U=w},this.dispose=function(){t.removeEventListener("webglcontextlost",Ue,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),I.dispose(),_e.dispose(),j.dispose(),Xe.dispose(),ke.dispose(),A.dispose(),le.dispose(),V.dispose(),pe.dispose(),Le.dispose(),ie.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",Nh),ce.removeEventListener("sessionend",Dh),ji.stop()};function Ue(w){w.preventDefault(),Fr("WebGLRenderer: Context Lost."),N=!0}function je(){Fr("WebGLRenderer: Context Restored."),N=!1;let w=Vt.autoReset,D=me.enabled,J=me.autoUpdate,H=me.needsUpdate,q=me.type;Qe(),Vt.autoReset=w,me.enabled=D,me.autoUpdate=J,me.needsUpdate=H,me.type=q}function Se(w){He("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function vt(w){let D=w.target;D.removeEventListener("dispose",vt),Jt(D)}function Jt(w){Ni(w),ke.remove(w)}function Ni(w){let D=ke.get(w).programs;D!==void 0&&(D.forEach(function(J){ie.releaseProgram(J)}),w.isShaderMaterial&&ie.releaseShaderCache(w))}this.renderBufferDirect=function(w,D,J,H,q,ve){D===null&&(D=An);let Te=q.isMesh&&q.matrixWorld.determinantAffine()<0,xe=Af(w,D,J,H,q);Me.setMaterial(H,Te);let Ee=J.index,Pe=1;if(H.wireframe===!0){if(Ee=V.getWireframeAttribute(J),Ee===void 0)return;Pe=2}let Ye=J.drawRange,ot=J.attributes.position,we=Ye.start*Pe,at=(Ye.start+Ye.count)*Pe;ve!==null&&(we=Math.max(we,ve.start*Pe),at=Math.min(at,(ve.start+ve.count)*Pe)),Ee!==null?(we=Math.max(we,0),at=Math.min(at,Ee.count)):ot!=null&&(we=Math.max(we,0),at=Math.min(at,ot.count));let Bt=at-we;if(Bt<0||Bt===1/0)return;pe.setup(q,H,xe,J,Ee);let bt,Mt=$;if(Ee!==null&&(bt=T.get(Ee),Mt=ge,Mt.setIndex(bt)),q.isMesh)H.wireframe===!0?(Me.setLineWidth(H.wireframeLinewidth*Cn()),Mt.setMode(F.LINES)):Mt.setMode(F.TRIANGLES);else if(q.isLine){let rn=H.linewidth;rn===void 0&&(rn=1),Me.setLineWidth(rn*Cn()),q.isLineSegments?Mt.setMode(F.LINES):q.isLineLoop?Mt.setMode(F.LINE_LOOP):Mt.setMode(F.LINE_STRIP)}else q.isPoints?Mt.setMode(F.POINTS):q.isSprite&&Mt.setMode(F.TRIANGLES);if(q.isBatchedMesh)if(wt.get("WEBGL_multi_draw"))Mt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let rn=q._multiDrawStarts,Ae=q._multiDrawCounts,dn=q._multiDrawCount,xt=Ee?T.get(Ee).bytesPerElement:1,Qi=ke.get(H).currentProgram.getUniforms();for(let on=0;on<dn;on++)Qi.setValue(F,"_gl_DrawID",on),Mt.render(rn[on]/xt,Ae[on])}else if(q.isInstancedMesh)Mt.renderInstances(we,Bt,q.count);else if(J.isInstancedBufferGeometry){let rn=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Ae=Math.min(J.instanceCount,rn);Mt.renderInstances(we,Bt,Ae)}else Mt.render(we,Bt)};function Lh(w,D,J,H){U!==null&&w.isNodeMaterial&&U.setObject(H,w),Ht===!0&&Q.setState(w,J,!1),w.transparent===!0&&w.side===gt&&w.forceSinglePass===!1?(w.side=Gt,w.needsUpdate=!0,_r(w,D,H),w.side=ni,w.needsUpdate=!0,_r(w,D,H),w.side=gt):_r(w,D,H)}this.compile=function(w,D,J=null){J===null&&(J=w),U!==null&&U.renderStart(w,D,J),E=j.get(J),E.init(D),b.push(E),J.traverseVisible(function(q){q.isLight&&q.layers.test(D.layers)&&(E.pushLight(q),q.castShadow&&E.pushShadow(q))}),w!==J&&w.traverseVisible(function(q){q.isLight&&q.layers.test(D.layers)&&(E.pushLight(q),q.castShadow&&E.pushShadow(q))}),E.setupLights(),U!==null&&U.updateLights(E.state.lightsArray),gn=this.localClippingEnabled,Ht=Q.init(this.clippingPlanes,gn),Ht===!0&&Q.setGlobalState(this.clippingPlanes,D),U!==null&&me.render(E.state.shadowsArray,J,D);let H=new Set;return w.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let ve=q.material;if(ve)if(Array.isArray(ve))for(let Te=0;Te<ve.length;Te++){let xe=ve[Te];Lh(xe,J,D,q),H.add(xe)}else Lh(ve,J,D,q),H.add(ve)}),E=b.pop(),U!==null&&U.renderEnd(),H},this.compileAsync=function(w,D,J=null){let H=this.compile(w,D,J);return new Promise(q=>{function ve(){if(H.forEach(function(Te){let Ee=ke.get(Te).currentProgram;(Ee===void 0||Ee.isReady())&&H.delete(Te)}),H.size===0){q(w);return}setTimeout(ve,10)}wt.get("KHR_parallel_shader_compile")!==null?ve():setTimeout(ve,10)})};let tc=null;function Tf(w){tc&&tc(w)}function Nh(){ji.stop()}function Dh(){ji.start()}let ji=new Fd;ji.setAnimationLoop(Tf),typeof self<"u"&&ji.setContext(self),this.setAnimationLoop=function(w){tc=w,ce.setAnimationLoop(w),w===null?ji.stop():ji.start()},ce.addEventListener("sessionstart",Nh),ce.addEventListener("sessionend",Dh),this.render=function(w,D){if(D!==void 0&&D.isCamera!==!0){He("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(w,D);let J=ce.enabled===!0&&ce.isPresenting===!0,H=C!==null&&(te===null||J)&&C.begin(R,te);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(D),D=ce.getCamera()),w.isScene===!0&&w.onBeforeRender(R,w,D,te),E=j.get(w,b.length),E.init(D),E.state.textureUnits=Xe.getTextureUnits(),b.push(E),Nt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?en.setFromArrayCamera(D):rt.setFromProjectionMatrix(Nt,Ln,D.reversedDepth),gn=this.localClippingEnabled,Ht=Q.init(this.clippingPlanes,gn),S=_e.get(w,v.length),S.init(),v.push(S),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){let Te=R.xr.getDepthSensingMesh();Te!==null&&nc(Te,D,-1/0,R.sortObjects)}nc(w,D,0,R.sortObjects),S.finish(),U!==null&&U.updateLights(E.state.lightsArray),R.sortObjects===!0&&S.sort(Oe,Ze),Rn=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,Rn&&I.addToRenderList(S,w),this.info.autoReset===!0&&this.info.reset(),Ht===!0&&Q.beginShadows();let q=E.state.shadowsArray;if(me.render(q,w,D),Ht===!0&&Q.endShadows(),(H&&C.hasRenderPass())===!1){let Te=S.opaque,xe=S.transmissive;if(E.setupLights(),D.isArrayCamera){let Ee=D.cameras;if(xe.length>0)for(let Pe=0,Ye=Ee.length;Pe<Ye;Pe++){let ot=Ee[Pe];Fh(Te,xe,w,ot)}Rn&&I.render(w);for(let Pe=0,Ye=Ee.length;Pe<Ye;Pe++){let ot=Ee[Pe];Uh(S,w,ot,ot.viewport)}}else xe.length>0&&Fh(Te,xe,w,D),Rn&&I.render(w),Uh(S,w,D)}te!==null&&O===0&&(Xe.updateMultisampleRenderTarget(te),Xe.updateRenderTargetMipmap(te)),H&&C.end(R),w.isScene===!0&&w.onAfterRender(R,w,D),pe.resetDefaultState(),X=-1,se=null,b.pop(),b.length>0?(E=b[b.length-1],Xe.setTextureUnits(E.state.textureUnits),Ht===!0&&Q.setGlobalState(R.clippingPlanes,E.state.camera)):E=null,v.pop(),v.length>0?S=v[v.length-1]:S=null,U!==null&&U.renderEnd()};function nc(w,D,J,H){if(w.visible===!1)return;if(w.layers.test(D.layers)){if(w.isGroup)J=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(D);else if(w.isLight)E.pushLight(w),w.castShadow&&E.pushShadow(w);else if(w.isSprite){let Te=D.isArrayCamera?en:rt;if(!w.frustumCulled||w.intersectsFrustum(Te)){H&&Zt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Nt);let xe=le.update(w),Ee=w.material;Ee.visible&&S.push(w,xe,Ee,J,Zt.z,null,D)}}else if(w.isMesh||w.isLine||w.isPoints){let Te=D.isArrayCamera?en:rt;if(!w.frustumCulled||w.intersectsFrustum(Te)){let xe=le.update(w),Ee=w.material;if(H&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Zt.copy(w.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),Zt.copy(xe.boundingSphere.center)),Zt.applyMatrix4(w.matrixWorld).applyMatrix4(Nt)),Array.isArray(Ee)){let Pe=xe.groups;for(let Ye=0,ot=Pe.length;Ye<ot;Ye++){let we=Pe[Ye],at=Ee[we.materialIndex];at&&at.visible&&S.push(w,xe,at,J,Zt.z,we,D)}}else Ee.visible&&S.push(w,xe,Ee,J,Zt.z,null,D)}}}let ve=w.children;for(let Te=0,xe=ve.length;Te<xe;Te++)nc(ve[Te],D,J,H)}function Uh(w,D,J,H){let{opaque:q,transmissive:ve,transparent:Te}=w;E.setupLightsView(J),Ht===!0&&Q.setGlobalState(R.clippingPlanes,J),H&&Me.viewport(re.copy(H)),q.length>0&&Ro(q,D,J),ve.length>0&&Ro(ve,D,J),Te.length>0&&Ro(Te,D,J),Me.buffers.depth.setTest(!0),Me.buffers.depth.setMask(!0),Me.buffers.color.setMask(!0),Me.setPolygonOffset(!1)}function Fh(w,D,J,H){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[H.id]===void 0){let we=wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[H.id]=new Ft(1,1,{generateMipmaps:!0,type:we?Xt:xn,minFilter:Ei,samples:Math.max(4,At.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}let ve=E.state.transmissionRenderTarget[H.id],Te=H.viewport||re;ve.setSize(Te.z*R.transmissionResolutionScale,Te.w*R.transmissionResolutionScale);let xe=R.getRenderTarget(),Ee=R.getActiveCubeFace(),Pe=R.getActiveMipmapLevel();R.setRenderTarget(ve),R.getClearColor(Z),oe=R.getClearAlpha(),oe<1&&R.setClearColor(16777215,.5),R.clear(),Rn&&I.render(J);let Ye=R.toneMapping;R.toneMapping=ii;let ot=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),E.setupLightsView(H),Ht===!0&&Q.setGlobalState(R.clippingPlanes,H),Ro(w,J,H),Xe.updateMultisampleRenderTarget(ve),Xe.updateRenderTargetMipmap(ve),wt.has("WEBGL_multisampled_render_to_texture")===!1){let we=!1;for(let at=0,Bt=D.length;at<Bt;at++){let bt=D[at],{object:Mt,geometry:rn,material:Ae,group:dn}=bt;if(Ae.side===gt&&Mt.layers.test(H.layers)){let xt=Ae.side;Ae.side=Gt,Ae.needsUpdate=!0,Oh(Mt,J,H,rn,Ae,dn),Ae.side=xt,Ae.needsUpdate=!0,we=!0}}we===!0&&(Xe.updateMultisampleRenderTarget(ve),Xe.updateRenderTargetMipmap(ve))}R.setRenderTarget(xe,Ee,Pe),R.setClearColor(Z,oe),ot!==void 0&&(H.viewport=ot),R.toneMapping=Ye}function Ro(w,D,J){let H=D.isScene===!0?D.overrideMaterial:null;for(let q=0,ve=w.length;q<ve;q++){let Te=w[q],{object:xe,geometry:Ee,group:Pe}=Te,Ye=Te.material;Ye.allowOverride===!0&&H!==null&&(Ye=H),xe.layers.test(J.layers)&&Oh(xe,D,J,Ee,Ye,Pe)}}function Oh(w,D,J,H,q,ve){U!==null&&q.isNodeMaterial&&U.setObject(w,q),w.onBeforeRender(R,D,J,H,q,ve),w.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),q.onBeforeRender(R,D,J,H,w,ve),q.transparent===!0&&q.side===gt&&q.forceSinglePass===!1?(q.side=Gt,q.needsUpdate=!0,R.renderBufferDirect(J,D,H,q,w,ve),q.side=ni,q.needsUpdate=!0,R.renderBufferDirect(J,D,H,q,w,ve),q.side=gt):R.renderBufferDirect(J,D,H,q,w,ve),w.onAfterRender(R,D,J,H,q,ve)}function Bh(w){let D=0;for(let J of w)J.texture!==null&&D++;return D}function _r(w,D,J){D.isScene!==!0&&(D=An);let H=ke.get(w),q=E.state.lights,ve=E.state.shadowsArray,Te=q.state.version,xe=ie.getParameters(w,q.state,ve,D,J,E.state.lightProbeGridArray),Ee=ie.getProgramCacheKey(xe),Pe=H.programs;H.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?D.environment:null,H.fog=D.fog;let Ye=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;H.envMap=A.get(w.envMap||H.environment,Ye),H.envMapRotation=H.environment!==null&&w.envMap===null?D.environmentRotation:w.envMapRotation,Pe===void 0&&(w.addEventListener("dispose",vt),Pe=new Map,H.programs=Pe,H.programVariants=new Map);let ot=Pe.get(Ee);if(ot!==void 0){if(H.currentProgram===ot&&H.lightsStateVersion===Te)return kh(w,xe),ot}else xe.uniforms=ie.getUniforms(w),U!==null&&w.isNodeMaterial&&U.build(w,J,xe),w.onBeforeCompile(xe,R),ot=ie.acquireProgram(xe,Ee),Pe.set(Ee,ot),H.uniforms=xe.uniforms;let we=H.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(we.clippingPlanes=Q.uniform),kh(w,xe),H.needsLights=Cf(w),H.lightsStateVersion=Te,H.needsLights&&(we.ambientLightColor.value=q.state.ambient,we.lightProbe.value=q.state.probe,we.sunLights.value=q.state.sun,we.sunLightShadows.value=q.state.sunShadow,we.directionalLights.value=q.state.directional,we.directionalLightShadows.value=q.state.directionalShadow,we.spotLights.value=q.state.spot,we.spotLightShadows.value=q.state.spotShadow,we.rectAreaLights.value=q.state.rectArea,we.ltc_1.value=q.state.rectAreaLTC1,we.ltc_2.value=q.state.rectAreaLTC2,we.pointLights.value=q.state.point,we.pointLightShadows.value=q.state.pointShadow,we.hemisphereLights.value=q.state.hemi,we.sunShadowMatrix.value=q.state.sunShadowMatrix,we.sunShadowCascade.value=q.state.sunShadowCascade,we.directionalShadowMatrix.value=q.state.directionalShadowMatrix,we.spotLightMatrix.value=q.state.spotLightMatrix,we.spotLightMap.value=q.state.spotLightMap,we.pointShadowMatrix.value=q.state.pointShadowMatrix),H.numLightProbeGrids=Bh(E.state.lightProbeGridArray),H.currentProgram=ot,H.uniformsList=null,ot}function wf(w,D,J,H,q){let ve=ke.get(w),Te=ve.currentProgram.id+","+H+","+q,xe=ve.programVariants.get(Te);return xe===void 0?(xe=_r(w,D,J),ve.programVariants.set(Te,xe)):(ve.currentProgram=xe,ve.uniformsList=null,ve.outputColorSpace=H,ve.toneMapping=q),xe}function zh(w){if(w.uniformsList===null){let D=w.currentProgram.getUniforms();w.uniformsList=rr.seqWithValue(D.seq,w.uniforms)}return w.uniformsList}function kh(w,D){let J=ke.get(w);J.outputColorSpace=D.outputColorSpace,J.batching=D.batching,J.batchingColor=D.batchingColor,J.instancing=D.instancing,J.instancingColor=D.instancingColor,J.instancingMorph=D.instancingMorph,J.skinning=D.skinning,J.morphTargets=D.morphTargets,J.morphNormals=D.morphNormals,J.morphColors=D.morphColors,J.morphTargetsCount=D.morphTargetsCount,J.numClippingPlanes=D.numClippingPlanes,J.numIntersection=D.numClipIntersection,J.vertexAlphas=D.vertexAlphas,J.vertexTangents=D.vertexTangents,J.toneMapping=D.toneMapping}function Af(w,D,J,H,q){D.isScene!==!0&&(D=An),Xe.resetTextureUnits();let ve=D.fog,Te=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?D.environment:null,xe=te===null?R.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:nt.workingColorSpace,Ee=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Pe=A.get(H.envMap||Te,Ee),Ye=H.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,ot=!!J.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),we=!!J.morphAttributes.position,at=!!J.morphAttributes.normal,Bt=!!J.morphAttributes.color,bt=ii;H.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(bt=R.toneMapping);let Mt=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,rn=Mt!==void 0?Mt.length:0,Ae=ke.get(H),dn=E.state.lights;if(Ht===!0&&(gn===!0||w!==se)){let Dt=w===se&&H.id===X;Q.setState(H,w,Dt)}let xt=!1,Qi=!1;H.version===Ae.__version?Ae.needsLights&&Ae.lightsStateVersion!==dn.state.version||q.isBatchedMesh&&Ae.batching===!1||!q.isBatchedMesh&&Ae.batching===!0||q.isBatchedMesh&&Ae.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Ae.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Ae.instancing===!1||!q.isInstancedMesh&&Ae.instancing===!0||q.isSkinnedMesh&&Ae.skinning===!1||!q.isSkinnedMesh&&Ae.skinning===!0||q.isInstancedMesh&&Ae.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Ae.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Ae.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Ae.instancingMorph===!1&&q.morphTexture!==null||Ae.envMap!==Pe||H.fog===!0&&Ae.fog!==ve||Ae.numClippingPlanes!==void 0&&(Ae.numClippingPlanes!==Q.numPlanes||Ae.numIntersection!==Q.numIntersection)||Ae.vertexAlphas!==Ye||Ae.vertexTangents!==ot||Ae.morphTargets!==we||Ae.morphNormals!==at||Ae.morphColors!==Bt||Ae.morphTargetsCount!==rn||Ae.numLightProbeGrids!==Bh(E.state.lightProbeGridArray)?xt=!0:(Ae.outputColorSpace!==xe||Ae.toneMapping!==bt)&&(Qi=!0):(xt=!0,Ae.__version=H.version);let on=Ae.currentProgram;(xt===!0||Qi===!0)&&(on=Qi===!0?wf(H,D,q,xe,bt):_r(H,D,q),U&&H.isNodeMaterial&&U.onUpdateProgram(H,on,Ae));let Co=!1,Di=!1,es=!1,dt=on.getUniforms(),tn=Ae.uniforms;if(Me.useProgram(on.program)&&(Co=!0,Di=!0,es=!0),H.id!==X&&(X=H.id,Di=!0),Co||se!==w){Me.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),dt.setValue(F,"projectionMatrix",w.projectionMatrix),dt.setValue(F,"viewMatrix",w.matrixWorldInverse);let $t=dt.map.cameraPosition;$t!==void 0&&$t.setValue(F,Jn.setFromMatrixPosition(w.matrixWorld)),At.logarithmicDepthBuffer&&dt.setValue(F,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&dt.setValue(F,"isOrthographic",w.isOrthographicCamera===!0),se!==w&&(se=w,Di=!0,es=!0)}if(Ae.needsLights&&(dn.state.sunShadowMap.length>0&&dt.setValue(F,"sunShadowMap",dn.state.sunShadowMap,Xe),dn.state.directionalShadowMap.length>0&&dt.setValue(F,"directionalShadowMap",dn.state.directionalShadowMap,Xe),dn.state.spotShadowMap.length>0&&dt.setValue(F,"spotShadowMap",dn.state.spotShadowMap,Xe),dn.state.pointShadowMap.length>0&&dt.setValue(F,"pointShadowMap",dn.state.pointShadowMap,Xe)),q.isSkinnedMesh){dt.setOptional(F,q,"bindMatrix"),dt.setOptional(F,q,"bindMatrixInverse");let Dt=q.skeleton;Dt&&(Dt.boneTexture===null&&Dt.computeBoneTexture(),dt.setValue(F,"boneTexture",Dt.boneTexture,Xe))}q.isBatchedMesh&&(dt.setOptional(F,q,"batchingTexture"),dt.setValue(F,"batchingTexture",q._matricesTexture,Xe),dt.setOptional(F,q,"batchingIdTexture"),dt.setValue(F,"batchingIdTexture",q._indirectTexture,Xe),dt.setOptional(F,q,"batchingColorTexture"),q._colorsTexture!==null&&dt.setValue(F,"batchingColorTexture",q._colorsTexture,Xe));let Bn=J.morphAttributes;if((Bn.position!==void 0||Bn.normal!==void 0||Bn.color!==void 0)&&ne.update(q,J,on),(Di||Ae.receiveShadow!==q.receiveShadow)&&(Ae.receiveShadow=q.receiveShadow,dt.setValue(F,"receiveShadow",q.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&D.environment!==null&&(tn.envMapIntensity.value=D.environmentIntensity),tn.dfgLUT!==void 0&&(tn.dfgLUT.value=h_()),Di){if(dt.setValue(F,"toneMappingExposure",R.toneMappingExposure),Ae.needsLights&&Rf(tn,es),ve&&H.fog===!0&&fe.refreshFogUniforms(tn,ve),fe.refreshMaterialUniforms(tn,H,de,Ce,E.state.transmissionRenderTarget[w.id]),Ae.needsLights&&Ae.numLightProbeGrids>0){let Dt=y,$t=0;for(let hi of E.state.lightProbeGridArray)hi.texture!==null&&(Dt.textures[$t]=hi.texture,Dt.min[$t]=hi.boundingBox.min,Dt.max[$t]=hi.boundingBox.max,Dt.resolution[$t]=hi.resolution,$t++);for(let hi in Dt)Dt[hi].length=$t;tn.probesSH.value=Dt.textures,tn.probesMin.value=Dt.min,tn.probesMax.value=Dt.max,tn.probesResolution.value=Dt.resolution}rr.upload(F,zh(Ae),tn,Xe)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(rr.upload(F,zh(Ae),tn,Xe),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&dt.setValue(F,"center",q.center),dt.setValue(F,"modelViewMatrix",q.modelViewMatrix),dt.setValue(F,"normalMatrix",q.normalMatrix),dt.setValue(F,"modelMatrix",q.matrixWorld),H.uniformsGroups!==void 0){let Dt=H.uniformsGroups;for(let $t=0,hi=Dt.length;$t<hi;$t++){let Hh=Dt[$t];Le.update(Hh,on),Le.bind(Hh,on)}}return on}function Rf(w,D){w.ambientLightColor.needsUpdate=D,w.lightProbe.needsUpdate=D,w.sunLights.needsUpdate=D,w.sunLightShadows.needsUpdate=D,w.directionalLights.needsUpdate=D,w.directionalLightShadows.needsUpdate=D,w.pointLights.needsUpdate=D,w.pointLightShadows.needsUpdate=D,w.spotLights.needsUpdate=D,w.spotLightShadows.needsUpdate=D,w.rectAreaLights.needsUpdate=D,w.hemisphereLights.needsUpdate=D}function Cf(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(w,D,J){let H=ke.get(w);H.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),ke.get(w.texture).__webglTexture=D,ke.get(w.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:J,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,D){let J=ke.get(w);J.__webglFramebuffer=D,J.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(w,D=0,J=0){te=w,Y=D,O=J;let H=null,q=!1,ve=!1;if(w){let xe=ke.get(w);if(xe.__useDefaultFramebuffer!==void 0){Me.bindFramebuffer(F.FRAMEBUFFER,xe.__webglFramebuffer),re.copy(w.viewport),z.copy(w.scissor),ae=w.scissorTest,Me.viewport(re),Me.scissor(z),Me.setScissorTest(ae),X=-1;return}else if(xe.__webglFramebuffer===void 0)Xe.setupRenderTarget(w);else if(xe.__hasExternalTextures)Xe.rebindTextures(w,ke.get(w.texture).__webglTexture,ke.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ye=w.depthTexture;if(xe.__boundDepthTexture!==Ye){if(Ye!==null&&ke.has(Ye)&&(w.width!==Ye.image.width||w.height!==Ye.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xe.setupDepthRenderbuffer(w)}}let Ee=w.texture;(Ee.isData3DTexture||Ee.isDataArrayTexture||Ee.isCompressedArrayTexture)&&(ve=!0);let Pe=ke.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Pe[D])?H=Pe[D][J]:H=Pe[D],q=!0):w.samples>0&&Xe.useMultisampledRTT(w)===!1?H=ke.get(w).__webglMultisampledFramebuffer:Array.isArray(Pe)?H=Pe[J]:H=Pe,re.copy(w.viewport),z.copy(w.scissor),ae=w.scissorTest}else re.copy(Ne).multiplyScalar(de).floor(),z.copy(ut).multiplyScalar(de).floor(),ae=yt;if(J!==0&&(H=W),Me.bindFramebuffer(F.FRAMEBUFFER,H)&&Me.drawBuffers(w,H),Me.viewport(re),Me.scissor(z),Me.setScissorTest(ae),q){let xe=ke.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,xe.__webglTexture,J)}else if(ve){let xe=D;for(let Ee=0;Ee<w.textures.length;Ee++){let Pe=ke.get(w.textures[Ee]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Ee,Pe.__webglTexture,J,xe)}}else if(w!==null&&J!==0){let xe=ke.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,xe.__webglTexture,J)}X=-1};function Gh(w){let D=ke.get(w);return(D.__readFormat!==w.format||D.__readType!==w.type)&&(D.__readFormat=w.format,D.__readType=w.type,D.__formatReadable=At.textureFormatReadable(w.format),D.__typeReadable=At.textureTypeReadable(w.type)),D}this.readRenderTargetPixels=function(w,D,J,H,q,ve,Te,xe=0){if(!(w&&w.isWebGLRenderTarget)){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=ke.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Te!==void 0&&(Ee=Ee[Te],Array.isArray(Ee)&&(Ee=Ee[0])),Ee){Me.bindFramebuffer(F.FRAMEBUFFER,Ee);try{let Pe=w.textures[xe],Ye=Pe.format,ot=Pe.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+xe);let we=Gh(Pe);if(we.__formatReadable===!1){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(we.__typeReadable===!1){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=w.width-H&&J>=0&&J<=w.height-q&&F.readPixels(D,J,H,q,he.convert(Ye),he.convert(ot),ve)}finally{let Pe=te!==null?ke.get(te).__webglFramebuffer:null;Me.bindFramebuffer(F.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(w,D,J,H,q,ve,Te,xe=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=ke.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Te!==void 0&&(Ee=Ee[Te],Array.isArray(Ee)&&(Ee=Ee[0])),Ee)if(D>=0&&D<=w.width-H&&J>=0&&J<=w.height-q){Me.bindFramebuffer(F.FRAMEBUFFER,Ee);let Pe=w.textures[xe],Ye=Pe.format,ot=Pe.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+xe);let we=Gh(Pe);if(we.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(we.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let at=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,at),F.bufferData(F.PIXEL_PACK_BUFFER,ve.byteLength,F.STREAM_READ),F.readPixels(D,J,H,q,he.convert(Ye),he.convert(ot),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let Bt=te!==null?ke.get(te).__webglFramebuffer:null;Me.bindFramebuffer(F.FRAMEBUFFER,Bt);let bt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await od(F,bt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,at),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ve),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(at),F.deleteSync(bt),ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,D=null,J=0){let H=Math.pow(2,-J),q=Math.floor(w.image.width*H),ve=Math.floor(w.image.height*H),Te=D!==null?D.x:0,xe=D!==null?D.y:0;Xe.setTexture2D(w,0),F.copyTexSubImage2D(F.TEXTURE_2D,J,0,0,Te,xe,q,ve),Me.unbindTexture()},this.copyTextureToTexture=function(w,D,J=null,H=null,q=0,ve=0){let Te,xe,Ee,Pe,Ye,ot,we,at,Bt,bt=w.isCompressedTexture?w.mipmaps[ve]:w.image;if(J!==null)Te=J.max.x-J.min.x,xe=J.max.y-J.min.y,Ee=J.isBox3?J.max.z-J.min.z:1,Pe=J.min.x,Ye=J.min.y,ot=J.isBox3?J.min.z:0;else{let dt=Math.pow(2,-q);Te=Math.floor(bt.width*dt),xe=Math.floor(bt.height*dt),w.isDataArrayTexture?Ee=bt.depth:w.isData3DTexture?Ee=Math.floor(bt.depth*dt):Ee=1,Pe=0,Ye=0,ot=0}H!==null?(we=H.x,at=H.y,Bt=H.z):(we=0,at=0,Bt=0);let Mt=he.convert(D.format),rn=he.convert(D.type),Ae;D.isData3DTexture?(Xe.setTexture3D(D,0),Ae=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Xe.setTexture2DArray(D,0),Ae=F.TEXTURE_2D_ARRAY):(Xe.setTexture2D(D,0),Ae=F.TEXTURE_2D),Me.activeTexture(F.TEXTURE0),Me.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),Me.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),Me.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let dn=Me.getParameter(F.UNPACK_ROW_LENGTH),xt=Me.getParameter(F.UNPACK_IMAGE_HEIGHT),Qi=Me.getParameter(F.UNPACK_SKIP_PIXELS),on=Me.getParameter(F.UNPACK_SKIP_ROWS),Co=Me.getParameter(F.UNPACK_SKIP_IMAGES);Me.pixelStorei(F.UNPACK_ROW_LENGTH,bt.width),Me.pixelStorei(F.UNPACK_IMAGE_HEIGHT,bt.height),Me.pixelStorei(F.UNPACK_SKIP_PIXELS,Pe),Me.pixelStorei(F.UNPACK_SKIP_ROWS,Ye),Me.pixelStorei(F.UNPACK_SKIP_IMAGES,ot);let Di=w.isDataArrayTexture||w.isData3DTexture,es=D.isDataArrayTexture||D.isData3DTexture;if(w.isDepthTexture){let dt=ke.get(w),tn=ke.get(D),Bn=ke.get(dt.__renderTarget),Dt=ke.get(tn.__renderTarget);Me.bindFramebuffer(F.READ_FRAMEBUFFER,Bn.__webglFramebuffer),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer);for(let $t=0;$t<Ee;$t++)Di&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ke.get(w).__webglTexture,q,ot+$t),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ke.get(D).__webglTexture,ve,Bt+$t)),F.blitFramebuffer(Pe,Ye,Pe+Te,Ye+xe,we,at,we+Te,at+xe,F.DEPTH_BUFFER_BIT,F.NEAREST);Me.bindFramebuffer(F.READ_FRAMEBUFFER,null),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(q!==0||w.isRenderTargetTexture||ke.has(w)){let dt=ke.get(w),tn=ke.get(D);Me.bindFramebuffer(F.READ_FRAMEBUFFER,L),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let Bn=0;Bn<Ee;Bn++)Di?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,dt.__webglTexture,q,ot+Bn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,dt.__webglTexture,q),es?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,tn.__webglTexture,ve,Bt+Bn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,tn.__webglTexture,ve),q!==0?F.blitFramebuffer(Pe,Ye,Pe+Te,Ye+xe,we,at,we+Te,at+xe,F.COLOR_BUFFER_BIT,F.NEAREST):es?F.copyTexSubImage3D(Ae,ve,we,at,Bt+Bn,Pe,Ye,Te,xe):F.copyTexSubImage2D(Ae,ve,we,at,Pe,Ye,Te,xe);Me.bindFramebuffer(F.READ_FRAMEBUFFER,null),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else es?w.isDataTexture||w.isData3DTexture?F.texSubImage3D(Ae,ve,we,at,Bt,Te,xe,Ee,Mt,rn,bt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Ae,ve,we,at,Bt,Te,xe,Ee,Mt,bt.data):F.texSubImage3D(Ae,ve,we,at,Bt,Te,xe,Ee,Mt,rn,bt):w.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ve,we,at,Te,xe,Mt,rn,bt.data):w.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ve,we,at,bt.width,bt.height,Mt,bt.data):F.texSubImage2D(F.TEXTURE_2D,ve,we,at,Te,xe,Mt,rn,bt);Me.pixelStorei(F.UNPACK_ROW_LENGTH,dn),Me.pixelStorei(F.UNPACK_IMAGE_HEIGHT,xt),Me.pixelStorei(F.UNPACK_SKIP_PIXELS,Qi),Me.pixelStorei(F.UNPACK_SKIP_ROWS,on),Me.pixelStorei(F.UNPACK_SKIP_IMAGES,Co),ve===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Ae),Me.unbindTexture()},this.initRenderTarget=function(w){ke.get(w).__webglFramebuffer===void 0&&Xe.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Xe.setTextureCube(w,0):w.isData3DTexture?Xe.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Xe.setTexture2DArray(w,0):Xe.setTexture2D(w,0),Me.unbindTexture()},this.resetState=function(){Y=0,O=0,te=null,Me.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=nt._getUnpackColorSpace()}};var ar={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var En=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},u_=new cs(-1,1,1,-1,0,1),bh=class extends pt{constructor(){super(),this.setAttribute("position",new Je([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Je([0,2,0,0,2,0],2))}},d_=new bh,Ji=class{constructor(e){this._mesh=new kt(d_,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,u_)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Hl=class extends En{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof et?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Ai.clone(e.uniforms),this.material=new et({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ji(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var bo=class extends En{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Vl=class extends En{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Wl=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new ue);this._width=n.width,this._height=n.height,t=new Ft(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Xt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Hl(ar),this.copyPass.material.blending=bi,this.timer=new io}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),o.needsSwap){if(n){let a=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}bo!==void 0&&(o instanceof bo?n=!0:o instanceof Vl&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new ue);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Xl=class extends En{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new De}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=s}};var Yd={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new De(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var lr=class i extends En{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new ue(e.x,e.y):new ue(256,256),this.clearColor=new De(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Ft(r,o,{type:Xt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let g=new Ft(r,o,{type:Xt,depthBuffer:!1});g.texture.name="UnrealBloomPass.h"+u,g.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(g);let f=new Ft(r,o,{type:Xt,depthBuffer:!1});f.texture.name="UnrealBloomPass.v"+u,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),o=Math.round(o/2)}let a=Yd;this.highPassUniforms=Ai.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new et({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let c=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new ue(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let h=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=h,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ai.clone(ar.uniforms),this.blendMaterial=new et({uniforms:this.copyUniforms,vertexShader:ar.vertexShader,fragmentShader:ar.fragmentShader,premultipliedAlpha:!0,blending:Ut,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new De,this._oldClearAlpha=1,this._basic=new Wn,this._fsQuad=new Ji(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new ue(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let s=[],r=[];for(let o=1;o<e;o+=2){let a=t[o],c=o+1<e?t[o+1]:0,h=a+c;s.push((o*a+(o+1)*c)/h),r.push(h)}return new et({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new ue(.5,.5)},direction:{value:new ue(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new et({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};lr.BlurDirectionX=new ue(1,0);lr.BlurDirectionY=new ue(0,1);var Eo={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var ql=class extends En{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ai.clone(Eo.uniforms),this.material=new Ks({name:Eo.name,uniforms:this.uniforms,vertexShader:Eo.vertexShader,fragmentShader:Eo.fragmentShader}),this._fsQuad=new Ji(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},nt.getTransfer(this._outputColorSpace)===mt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ro?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===oo?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ao?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===us?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===co?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ho?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===lo&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var It=Math.PI*2,ee=(i=0,e=0,t=0)=>new P(i,e,t),To=i=>Math.min(1,Math.max(0,i)),cr=(i,e,t)=>i+(e-i)*t,$e=i=>(i=To(i),i*i*(3-2*i)),Ri=i=>1-Math.pow(1-To(i),3),Ci=i=>Math.pow(To(i),3),Yl=i=>(i=To(i),i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2),Ge=(i,e,t)=>To((i-e)/(t-e)),qe=(i,e,t)=>$e(Ge(i,e,t)),Tt=(i,e,t,n=.4)=>Math.min(Ge(i,e,e+n),1-Ge(i,t-n,t)),ze=(i,e,t)=>i.clone().lerp(e,t),$i=i=>{let e=Math.sin(i*127.1+311.7)*43758.5453;return e-Math.floor(e)};function On(i){let e=i>>>0;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Pi(i,e,t,n=20,s=6,r=1){let o=new $s(i),a=new jr(o,n,1,s,!1),c=a.attributes.position,h=new P,u=new P;for(let g=0;g<=n;g++){o.getPointAt(g/n,h);let f=e+(t-e)*Math.pow(g/n,r);for(let m=0;m<=s;m++){let x=g*(s+1)+m;u.fromBufferAttribute(c,x).sub(h).multiplyScalar(f).add(h),c.setXYZ(x,u.x,u.y,u.z)}}return a.computeVertexNormals(),a}var Ki=`
float hash31(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x), mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x), mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise3(p); p=p*2.02+vec3(1.7); a*=.5; } return s; }
`;var f_=new P(0,1,0),Ot=(i,e=1)=>new De(i).multiplyScalar(e),Fe=(i,e={})=>new Hi({color:i,flatShading:!0,roughness:.72,metalness:.05,...e}),ct=(i,e=1,t={})=>new Wn({color:Ot(i,e),...t}),hr=(i,e=1,t={})=>new Wn({color:Ot(i,e),transparent:!0,blending:Ut,depthWrite:!1,side:gt,...t});function k(i,e,t,n=0,s=0,r=0){let o=new kt(i,e);return o.position.set(n,s,r),t&&t.add(o),o}function ur(i,e){return i.quaternion.setFromUnitVectors(f_,e.clone().normalize()),i}var Zl;function p_(){if(Zl)return Zl;let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.2,"rgba(255,255,255,.6)"),t.addColorStop(.55,"rgba(255,255,255,.13)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128),Zl=new Mi(i),Zl}function un(i,e,t,n,s=0,r=0,o=0){let a=new Vr(new Ws({map:p_(),color:Ot(i,e),blending:Ut,depthWrite:!1,transparent:!0}));return a.scale.setScalar(t),a.position.set(s,r,o),a.userData.size=t,n&&n.add(a),a}function dr(i,e=1,t=2){return new et({uniforms:{uColor:{value:Ot(i)},uK:{value:e},uPow:{value:t}},vertexShader:`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`
      uniform vec3 uColor; uniform float uK,uPow; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*f*uK,1.); }`,transparent:!0,depthWrite:!1,blending:Ut,side:gt})}function fr(i,{base:e=.2,rim:t=1.6,pow:n=2,additive:s=!1,alpha:r=1}={}){return new et({uniforms:{uColor:{value:Ot(i)},uBase:{value:e},uRim:{value:t},uPow:{value:n},uAlpha:{value:r}},vertexShader:`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`
      uniform vec3 uColor; uniform float uBase,uRim,uPow,uAlpha; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*(uBase+uRim*f)*uAlpha, uAlpha); }`,transparent:s,depthWrite:!s,blending:s?Ut:qi,side:s?gt:ni})}var $l=()=>Math.min(window.devicePixelRatio||1,2);function Zd(){let e=On(7),t=new Float32Array(7e3*3),n=new Float32Array(7e3*3),s=new Float32Array(7e3);for(let c=0;c<7e3;c++){let h=e()*2-1,u=e()*It,g=Math.sqrt(1-h*h);t.set([Math.cos(u)*g*5e3,h*5e3,Math.sin(u)*g*5e3],c*3);let f=.3+Math.pow(e(),5)*2.4,m=e(),x=m<.3?[.7,.82,1]:m<.75?[1,1,1]:[1,.84,.62];n.set([x[0]*f,x[1]*f,x[2]*f],c*3),s[c]=1.3+Math.pow(e(),9)*5}let r=new pt;r.setAttribute("position",new _t(t,3)),r.setAttribute("aCol",new _t(n,3)),r.setAttribute("aSize",new _t(s,1));let o=new et({uniforms:{uFade:{value:1},uTime:{value:0},uPR:{value:$l()}},vertexShader:`
      attribute vec3 aCol; attribute float aSize; uniform float uFade,uTime,uPR; varying vec3 vC;
      void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
        float tw = .82+.18*sin(uTime*(1.+aSize*.4)+position.x*.01);
        gl_PointSize = aSize*uPR*tw; vC = aCol*uFade; }`,fragmentShader:`
      varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.05,.5,d)); gl_FragColor = vec4(vC*a*a,1.); }`,transparent:!0,blending:Ut,depthWrite:!1}),a=new yi(r,o);return a.frustumCulled=!1,a.renderOrder=-9,a}function Jd(){let i=new et({uniforms:{uA:{value:Ot("#1a2a6c")},uB:{value:Ot("#4a1d6a")},uK:{value:.5},uOff:{value:ee(0,0,0)}},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ki}
      uniform vec3 uA,uB,uOff; uniform float uK; varying vec3 vD;
      void main(){ vec3 d = normalize(vD);
        float n = fbm(d*2.1+uOff); float m = fbm(d*4.6+n*2.+uOff);
        float band = exp(-pow((d.y-.18*sin(d.x*2.+uOff.x))*2.4,2.));
        vec3 c = uA*pow(n,2.4)*1.3 + uB*pow(m,3.)*(.25+band)*1.7;
        gl_FragColor = vec4(c*uK,1.); }`,side:Gt,depthWrite:!1}),e=new kt(new Ve(9e3,32,20),i);return e.frustumCulled=!1,e.renderOrder=-10,e}function $d(){let e=On(11),t=new Float32Array(700*6),n=new Float32Array(700*2),s=new Float32Array(700*2);for(let c=0;c<700;c++){let h=e()*It,u=4+Math.pow(e(),.7)*70,g=e()*300-150,f=e(),m=Math.cos(h)*u,x=Math.sin(h)*u;t.set([m,x,g,m,x,g],c*6),n.set([0,1],c*2),s.set([f,f],c*2)}let r=new pt;r.setAttribute("position",new _t(t,3)),r.setAttribute("aEnd",new _t(n,1)),r.setAttribute("aSeed",new _t(s,1));let o=new et({uniforms:{uTime:{value:0},uSpeed:{value:300},uLen:{value:40},uAlpha:{value:0},uColor:{value:Ot("#cfe0ff")}},vertexShader:`
      attribute float aEnd,aSeed; uniform float uTime,uSpeed,uLen,uAlpha; varying float vA;
      void main(){ vec3 p = position; p.z = mod(p.z + uTime*uSpeed*(.5+aSeed) + 150., 300.) - 150.;
        p.z -= aEnd*uLen*(.4+aSeed); vA = (1.-aEnd)*uAlpha*(1.-abs(p.z)/150.);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,fragmentShader:"uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor*vA,1.); }",transparent:!0,blending:Ut,depthWrite:!1}),a=new rs(r,o);return a.frustumCulled=!1,a}var Yn=class{constructor(e,{color:t="#ffffff",k:n=2,size:s=1,flower:r=!1,seed:o=3}={}){let a=On(o),c=new Float32Array(e*3),h=new Float32Array(e),u=new Float32Array(e);for(let f=0;f<e;f++){let m,x,M,l;if(r){let d=a()<.3,p=a()*It;l=(.08+.92*Math.pow(Math.abs(Math.cos(p*3+(d?Math.PI/2:0))),2.2))*Math.pow(a(),.35)*(d?.5:1),m=Math.cos(p),x=Math.sin(p),M=(a()-.5)*.1+(d?.12:0)}else{M=a()*2-1;let d=a()*It,p=Math.sqrt(1-M*M);m=Math.cos(d)*p,x=Math.sin(d)*p,l=.25+.75*a()}c.set([m,x,M],f*3),h[f]=l,u[f]=a()}let g=new pt;g.setAttribute("position",new _t(c,3)),g.setAttribute("aSpd",new _t(h,1)),g.setAttribute("aSeed",new _t(u,1)),this.mat=new et({uniforms:{uP:{value:0},uR:{value:10},uColor:{value:Ot(t,n)},uSize:{value:s},uPR:{value:$l()},uH:{value:500}},vertexShader:`
        attribute float aSpd,aSeed; uniform float uP,uR,uSize,uPR,uH; varying float vA;
        void main(){ float e = 1.-pow(1.-uP,3.); vec3 p = position*aSpd*uR*e;
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*(.5+aSeed)*(1.-uP*.6)*uPR*uH/max(-mv.z,1.), 1., 26.*uPR);
          vA = (1.-uP)*(.5+.5*aSeed); }`,fragmentShader:`uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.0,.5,d)); gl_FragColor = vec4(uColor*a*a*vA,1.); }`,transparent:!0,blending:Ut,depthWrite:!1}),this.obj=new yi(g,this.mat),this.obj.frustumCulled=!1,this.obj.visible=!1}set(e,t,n,s){let r=e>0&&e<1;this.obj.visible=r,r&&(this.mat.uniforms.uP.value=e,this.mat.uniforms.uR.value=n,s&&(this.mat.uniforms.uSize.value=s),this.obj.position.copy(t))}},wo=class{constructor(e,{radius:t=9,height:n=6,size:s=1.4,seed:r=5}={}){let o=On(r),a=new Float32Array(e*4),c=new Float32Array(e*3);for(let u=0;u<e*4;u++)a[u]=o();let h=new pt;h.setAttribute("position",new _t(c,3)),h.setAttribute("aSeed",new _t(a,4)),this.mat=new et({uniforms:{uTime:{value:0},uLevel:{value:0},uR:{value:t},uH:{value:n},uIn:{value:.7},uSize:{value:s},uPR:{value:$l()},uAllYang:{value:0},uScr:{value:600}},vertexShader:`
        attribute vec4 aSeed; uniform float uTime,uLevel,uR,uH,uIn,uSize,uPR,uAllYang,uScr; varying float vLife; varying float vYang;
        void main(){ float a = aSeed.x*6.2831853; float life = fract(aSeed.y + uTime*(.35+aSeed.z*.5));
          float r = uR*(1.-uIn*aSeed.w*uLevel);
          vec3 p = vec3(cos(a)*r, life*uH*(.35+.65*aSeed.z), sin(a)*r);
          p.x += sin(uTime*3.+aSeed.w*20.)*.07*uR*life; p.z += cos(uTime*2.7+aSeed.x*20.)*.07*uR*life;
          vYang = max(uAllYang, step(0., sin(a+uTime*.35))); vLife = life;
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*(1.2-life)*uPR*uScr/max(-mv.z,1.), 1., 46.*uPR); }`,fragmentShader:`
        uniform float uLevel; varying float vLife; varying float vYang;
        void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.0,.5,d));
          vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang); c = mix(vec3(1.7,1.6,1.4), c, smoothstep(0.,.3,vLife));
          gl_FragColor = vec4(c*a*a*(1.-vLife)*uLevel*.3,1.); }`,transparent:!0,blending:Ut,depthWrite:!1}),this.obj=new yi(h,this.mat),this.obj.frustumCulled=!1}},Jl=class{constructor(e,t,n=9){this.n=e,this.mesh=new vi(new ls(1),t,e),this.mesh.frustumCulled=!1;let s=On(n);this.d=[];for(let r=0;r<e;r++){let o=s()*2-1,a=s()*It,c=Math.sqrt(1-o*o);this.d.push({dir:ee(Math.cos(a)*c,o,Math.sin(a)*c),spd:.25+s()*.75,s:.3+s()*1.1,ax:ee(s()-.5,s()-.5,s()-.5).normalize(),sp:1+s()*5})}this.o=new Ct,this.mesh.visible=!1}set(e,t,n,s=1){let r=e>0;if(this.mesh.visible=r,!r)return;let o=1-Math.pow(1-Math.min(e,1),2.2),a=this.o;for(let c=0;c<this.n;c++){let h=this.d[c];a.position.copy(t).addScaledVector(h.dir,h.spd*n*o),a.quaternion.setFromAxisAngle(h.ax,h.sp*(e*3+c)),a.scale.setScalar(h.s*s),a.updateMatrix(),this.mesh.setMatrixAt(c,a.matrix)}this.mesh.instanceMatrix.needsUpdate=!0}};function Eh(i){let e=.5+.5*Math.sin(3*i+1),t=.5+.5*Math.sin(7*i+2.3),n=.5+.5*Math.sin(17*i+.4);return 14+62*e*e+30*t+16*n}function Kd(){let i=new Re,e=new et({uniforms:{uTime:{value:0}},vertexShader:"varying vec3 vP,vN,vV; void main(){ vP = normalize(position); vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:`
      ${Ki}
      uniform float uTime; varying vec3 vP,vN,vV;
      void main(){ float n = fbm(vec3(vP.x*1.6+uTime*.01, vP.y*7., vP.z*1.6));
        float bands = sin(vP.y*15.+n*6.)*.5+.5;
        vec3 c = mix(vec3(.16,.02,.015), vec3(1.25,.36,.07), bands*n*1.5);
        float limb = pow(max(dot(normalize(vN),normalize(vV)),0.), .55);
        gl_FragColor = vec4(c*limb*1.25,1.); }`}),t=k(new Ve(90,48,32),e,i);un("#ff4a1a",.55,520,i);let n=On(21),s=(f,m,x)=>{let M=new vi(f,Fe(16777215,{roughness:.85}),m),l=new Ct,d=new De;for(let p=0;p<m;p++){let _=n()*It,y=Eh(_),S=330+(n()+n()+n()-1.5)*46,E=Math.max(0,1-Math.abs(S-330)/60),v=-14+Math.pow(n(),1.7)*y*(.25+.75*E)+(n()-.5)*6;l.position.set(Math.cos(_)*S,v,Math.sin(_)*S),l.rotation.set(n()*6,n()*6,n()*6);let b=1.2+Math.pow(n(),3.5)*9;l.scale.set(b*(.6+n()),b*(.4+n()*.8),b*(.6+n())),l.updateMatrix(),M.setMatrixAt(p,l.matrix);let C=n();C<.45?d.setRGB(.62,.58,.5):C<.8?d.setRGB(.22,.22,.25):d.setRGB(.38,.17,.1),d.multiplyScalar(.55+n()*.6),M.setColorAt(p,d)}M.frustumCulled=!1,i.add(M)};s(new ls(1),2600),s(new St(1.4,1.4,1.4),1800),s(new Gi(1),900);let r=Fe(14275261,{roughness:.9});for(let f=0;f<64;f++){let m=f/64*It+(n()-.5)*.03,x=Eh(m);if(x<46&&n()<.6)continue;let M=Math.PI*(.62+n()*.38),l=k(new Pt(x*.72+8,1.4+n()*1.4,5,14,M),r,i,Math.cos(m)*330,-12,Math.sin(m)*330);l.rotation.y=-m+(n()-.5)*.25,l.rotation.z=(Math.PI-M)*n()}let o=new Re;o.position.set(0,55,345),o.scale.setScalar(38),i.add(o),k(new Wt(1,1),r,o).scale.set(1,.85,1.2),k(new St(.72,.46,1.05),r,o,0,-.24,1.12);let a=k(new St(.6,.14,.95),r,o,0,-.86,.9);a.rotation.x=.32;for(let f of[1,-1]){k(new Ve(.27,8,6),ct(0),o,.4*f,.1,.84),k(new Ve(.07,6,5),ct("#ff3a1a",3),o,.4*f,.1,.95),k(Pi([ee(.7*f,.4,.2),ee(1.35*f,.85,0),ee(1.6*f,1.5,.3),ee(1.3*f,2,.8)],.2,.03,16,6),r,o);for(let m=0;m<4;m++){let x=k(new st(.06,.26,4),r,o,(.1+m*.07)*f,-.58,1.6-m*.2);x.rotation.x=Math.PI}}k(new st(9,100,6),r,i,0,130,372);let c=420,h=new Float32Array(c*3);for(let f=0;f<c;f++){let m=n()*It,x=330+(n()-.5)*70;h.set([Math.cos(m)*x,-5+n()*Eh(m)*.8,Math.sin(m)*x],f*3)}let u=new pt;u.setAttribute("position",new _t(h,3));let g=new yi(u,new Zs({color:Ot("#ff3214",2.4),size:5,sizeAttenuation:!0,map:null,transparent:!0,blending:Ut,depthWrite:!1}));return i.add(g),{g:i,dwarfMat:e,lanterns:g,tick(f){e.uniforms.uTime.value=f,t.rotation.y=f*.01}}}function jd(){let i=new Re,e=new et({uniforms:{uL:{value:ee(.5,.6,.6).normalize()}},vertexShader:"varying vec3 vP,vN; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ki}
      uniform vec3 uL; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*2.3+3.); if(n>.56) discard;
        float edge = smoothstep(.49,.56,n);
        vec3 q = vP*42.; float h = hash31(floor(q)); float dot_ = (1.-smoothstep(.1,.45,length(fract(q)-.5)));
        float region = smoothstep(.35,.6,noise3(vP*5.+7.));
        float dif = max(dot(normalize(vN),uL),0.);
        vec3 c = vec3(.07,.06,.065)*(.25+dif*1.3) + vec3(2.2,.3,.08)*step(.84,h)*dot_*region + vec3(1.7,.22,.05)*edge;
        gl_FragColor = vec4(c,1.); }`});k(new Ve(200,96,64),e,i);let t=new et({vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ki}
      varying vec3 vP; void main(){ float n = fbm(vP*5.); gl_FragColor = vec4(vec3(.62,.05,.02)*(.25+n*1.5),1.); }`,side:Gt});return k(new Ve(194,48,32),t,i),k(new Ve(206,48,32),fr("#ff2a10",{base:0,rim:.7,pow:3.5,additive:!0}),i),un("#ff2a10",.35,900,i),{g:i,tick(n){i.rotation.y=n*.02}}}function Kl(i,e,t,n=1.2){let s=new Re,r=new Ve(1,6,5);return r.scale(.34,1,.09),r.translate(0,1,0),[{n:16,tilt:1.2,s:.58,r:.5},{n:12,tilt:.8,s:.5,r:.36},{n:8,tilt:.42,s:.4,r:.2}].forEach((a,c)=>{let h=Fe(c===0?e:t,{emissive:c===0?e:t,emissiveIntensity:.55*n,roughness:.5,side:gt});for(let u=0;u<a.n;u++){let g=new Re;g.rotation.y=u/a.n*It+c*.3;let f=k(r,h,g,0,0,i*a.r);f.rotation.x=a.tilt,f.scale.setScalar(i*a.s),s.add(g)}}),k(new lt(i*.22,i*.3,i*.12,12),ct("#ffd980",1.5),s,0,i*.05,0),s}function Qd(){let i=new Re,e=fr("#ffc65a",{base:.22,rim:2,pow:1.8}),t=new Re;i.add(t),k(new Ve(1,20,14),e,t,0,6,0).scale.set(96,26,66),k(new Ve(1,20,14),e,t,0,46,0).scale.set(52,50,36),k(new Ve(1,16,12),e,t,0,80,0).scale.set(62,16,30),k(new Ve(20,20,16),e,t,0,108,0),k(new Ve(8.5,12,10),e,t,0,128,-1);for(let l of[1,-1])k(new Ve(1,8,8),e,t,20*l,104,0).scale.set(3,9,4),k(Pi([ee(56*l,78,0),ee(64*l,46,12),ee(44*l,24,40),ee(10*l,22,50)],13,9,18,8),e,t);k(new Ve(1,10,8),e,t,0,22,52).scale.set(16,7,9);let n=(l,d)=>new et({uniforms:{uTime:{value:0},uK:{value:d},uN:{value:l},uColor:{value:Ot("#ffbf50")}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uK,uN; uniform vec3 uColor; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float rays = pow(abs(sin(a*uN+uTime*.15)),10.)*smoothstep(.2,.5,r)*(1.-smoothstep(.55,1.,r));
        float rings = pow(abs(sin(r*34.-uTime*.8)),24.)*(1.-smoothstep(.25,1.,r));
        float core = exp(-r*3.2);
        gl_FragColor = vec4(uColor*(rays*.7+rings*.55+core*1.3)*uK,1.); }`,transparent:!0,blending:Ut,depthWrite:!1,side:gt}),s=k(new Dn(62,64),n(18,1.5),i,0,108,-26),r=k(new Pt(62,1.4,6,64),ct("#ffd070",2.2),i,0,108,-26),o=k(new Dn(330,96),n(36,.55),i,0,90,-90),a=Kl(150,15900856,16241290,1.3);a.position.y=-34,i.add(a);let c=new et({uniforms:{uTime:{value:0}},vertexShader:"varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`
      ${Ki}
      uniform float uTime; varying vec2 vUv; varying vec3 vW;
      void main(){ float r = length(vUv-.5)*2.; float n = fbm(vec3(vW.xz*.006, uTime*.04));
        gl_FragColor = vec4(vec3(1.,.72,.32)*pow(n,1.8)*1.1*(1.-smoothstep(.15,1.,r)),1.); }`,transparent:!0,blending:Ut,depthWrite:!1,side:gt}),h=k(new Dn(1600,48),c,i,0,-30,0);h.rotation.x=-Math.PI/2;let u=1400,g=On(33),f=new Float32Array(u*4);for(let l=0;l<u*4;l++)f[l]=g();let m=new pt;m.setAttribute("position",new _t(new Float32Array(u*3),3)),m.setAttribute("aSeed",new _t(f,4));let x=new et({uniforms:{uTime:{value:0},uPR:{value:$l()}},vertexShader:`
      attribute vec4 aSeed; uniform float uTime,uPR; varying float vA;
      void main(){ float a = aSeed.x*6.2831853; float rad = 60.+aSeed.y*520.; float life = fract(aSeed.z+uTime*(.02+aSeed.w*.03));
        vec3 p = vec3(cos(a)*rad, -30.+life*330., sin(a)*rad*.9+120.);
        p.x += sin(uTime*.6+aSeed.w*30.)*6.;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((1.+aSeed.w*2.2)*uPR*420./max(-mv.z,1.),1.,14.*uPR); vA = sin(life*3.14159)*(.4+.6*aSeed.y); }`,fragmentShader:"varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(0.,.5,d)); gl_FragColor = vec4(vec3(1.6,1.15,.5)*a*a*vA,1.); }",transparent:!0,blending:Ut,depthWrite:!1}),M=new yi(m,x);return M.frustumCulled=!1,i.add(M),un("#ffb040",.5,900,i,0,100,-60),{g:i,halo:s,ring:r,tick(l){s.material.uniforms.uTime.value=l,o.material.uniforms.uTime.value=l,o.rotation.z=l*.02,c.uniforms.uTime.value=l,x.uniforms.uTime.value=l,a.rotation.y=l*.015}}}function ef(){let i=new Re,e=fr("#ffbe55",{base:.035,rim:1.1,pow:2.2,additive:!0});k(new Ve(1,24,16),e,i).scale.set(300,46,330);let t=(n,s,r,o,a,c)=>{let h=new Re;h.position.set(n,0,s),h.rotation.y=a,i.add(h);for(let u=0;u<3;u++){let g=new Re;g.rotation.x=-(c+u*.5),h.add(g);let f=r*(1-u*.16),m=o*(1-u*.12),x=k(new Zr(m,f,4,10),e,g,0,0,f/2+m*.4);x.rotation.x=Math.PI/2,h=new Re,h.position.set(0,0,f+m*.8),g.add(h)}};return t(-205,250,150,44,-.16,.3),t(-70,300,180,47,-.05,.34),t(70,305,190,48,.05,.36),t(200,260,165,44,.16,.32),t(300,-40,150,52,1,.2),{g:i}}function m_(){let i=document.createElement("canvas");i.width=i.height=512;let e=i.getContext("2d"),t=250,n=256;e.fillStyle="#000",e.fillRect(0,0,512,512),e.fillStyle="#e8eef8",e.beginPath(),e.arc(n,n,t,0,It),e.fill(),e.fillStyle="#0a0c12",e.beginPath(),e.arc(n,n,t,-Math.PI/2,Math.PI/2),e.fill(),e.beginPath(),e.arc(n,n-t/2,t/2,0,It),e.fill(),e.fillStyle="#e8eef8",e.beginPath(),e.arc(n,n+t/2,t/2,0,It),e.fill(),e.beginPath(),e.arc(n,n-t/2,t/7,0,It),e.fill(),e.fillStyle="#0a0c12",e.beginPath(),e.arc(n,n+t/2,t/7,0,It),e.fill(),e.strokeStyle="#e8eef8",e.lineWidth=5,e.beginPath(),e.arc(n,n,t,0,It),e.stroke();let s=new Mi(i);return s.colorSpace=nn,s}function tf(){let i=new Re,e=[[.01,0],[1.6,0],[2.4,1.4],[2.8,3.4],[2.45,5.4],[1.3,6.9],[.95,7.9],[1.3,8.9],[1.55,9.3]].map(([r,o])=>new ue(r,o)),t=new et({uniforms:{uTime:{value:0},uCrack:{value:0}},vertexShader:"varying vec2 vUv; varying vec3 vN,vV,vP; void main(){ vUv = uv; vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:`
      ${Ki}
      uniform float uTime,uCrack; varying vec2 vUv; varying vec3 vN,vV,vP;
      void main(){ float sw = sin(vUv.x*6.2831853 + vUv.y*5. - uTime*1.5);
        vec3 base = mix(vec3(.04,.3,.95), vec3(1.05,.34,.04), smoothstep(-.25,.25,sw));
        float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
        vec3 c = base*(.3+f*1.7) + pow(abs(sin(vUv.y*36.)),40.)*vec3(1.2,.9,.4)*.5;
        float v = abs(noise3(vP*1.25)-.5);
        c += vec3(3.4)*(1.-smoothstep(0.,.006+.05*uCrack,v))*step(.01,uCrack)*(.4+uCrack);
        gl_FragColor = vec4(c,1.); }`,side:gt});k(new os(e,28),t,i);let n=ct("#ffcf66",1.5);k(new Pt(1,.12,6,20),n,i,0,7.9,0).rotation.x=Math.PI/2,k(new Pt(1.62,.12,6,24),n,i,0,.05,0).rotation.x=Math.PI/2;let s=k(new st(3.2,11,20,1,!0),dr("#8fd8ff",1.2,1.5),i,0,9.3+5.5,0);return s.rotation.x=Math.PI,{g:i,mat:t,beam:s,tick(r){t.uniforms.uTime.value=r}}}function nf(){let i=new Re,e=new et({uniforms:{uTime:{value:0},uGlow:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uGlow; varying vec2 vUv;
      void main(){ float s = sin(vUv.x*6.2831853*3. + vUv.y*16. - uTime*.7);
        float line = smoothstep(.93,1.,abs(s));
        vec3 c = mix(vec3(.08,.4,1.), vec3(1.,.4,.08), step(0.,s))*line*(.12+uGlow*.5);
        c += vec3(.012,.014,.02) + mix(vec3(.02,.1,.3), vec3(.3,.1,.02), step(0.,s))*uGlow*.35*(1.-smoothstep(0.,.5,vUv.y));
        gl_FragColor = vec4(c,1.); }`,side:Gt});k(new lt(9,9,34,48,1,!0),e,i,0,17,0);let t=new Wn({map:m_(),color:Ot("#8fa2c8",.5)}),n=k(new Dn(9,48),t,i);n.rotation.x=-Math.PI/2;let s=new wo(900,{radius:8.7,height:7,size:.5});i.add(s.obj);let r=new Re;i.add(r);let o=k(new st(.16,1.5,6),ct("#ffe9a8",2.4),r);o.rotation.z=-Math.PI/2;let a=new Re;r.add(a),k(new Pt(.75,.035,5,14,Math.PI),ct("#ffd070",2),a).rotation.z=Math.PI/2,k(new lt(.012,.012,1.5,4),ct("#ffffff",2.5),a);let c=k(new lt(.05,.05,1,6),hr("#ffffff",1.8),i);c.rotation.z=Math.PI/2;let h=new Yn(120,{color:"#ffe2a0",k:3,size:.07,seed:41});return i.add(h.obj),{g:i,wallMat:e,floorMat:t,flames:s,drill:r,bit:o,bow:a,ray:c,sparks:h,tick(u){e.uniforms.uTime.value=u,s.mat.uniforms.uTime.value=u}}}function sf(){let i=new Re,e=new et({uniforms:{uTime:{value:0},uHit:{value:0}},vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ki}
      uniform float uTime,uHit; varying vec3 vP;
      void main(){ float n = fbm(vP*4.); float v = abs(noise3(vP*8.+3.)-.5); float vein = (1.-smoothstep(0.,.05,v));
        float beat = pow(.5+.5*sin(uTime*5.2),6.);
        vec3 c = vec3(.085,.012,.02)*(.3+n*1.1) + vec3(.75,.06,.05)*vein*(.1+.4*beat) + vec3(1.2,.5,.3)*uHit*(.3+n);
        gl_FragColor = vec4(c,1.); }`,side:Gt});k(new Ve(1,40,28),e,i).scale.set(26,16,48);let t=Fe(12160900,{roughness:.9});for(let m=0;m<9;m++){let x=-36+m*9,M=Math.sqrt(Math.max(.05,1-x/48*(x/48)));k(new Pt(1,.035,5,28),t,i,0,0,x).scale.set(25*M,15.4*M,14)}k(new Ve(1,14,8),Fe(5903392,{roughness:.95}),i,0,-5.2,0).scale.set(9,2.6,8);let n=k(new Wt(2.4,1),Fe(13114922,{emissive:16718362,emissiveIntensity:.8}),i,7,6.5,-9),s=un("#ff2a20",.45,16,i,7,6.5,-9),r=Fe(14254732,{emissive:8002090,emissiveIntensity:.6}),o=[k(new Wt(2.2,1),r,i,-8,7,-12),k(new Wt(2,1),r,i,-3.5,8.2,-14)];o[0].scale.set(1,1.5,.9),o[1].scale.set(1,1.4,.9),k(new Wt(2.1,1),Fe(8006174,{emissive:4853512,emissiveIntensity:.7}),i,12,3.5,-5).scale.set(1.5,.8,1);for(let[m,x,M]of[[7,6.5,-9],[-8,7,-12],[-3.5,8.2,-14],[12,3.5,-5]])k(new lt(.2,.3,9,5),Fe(9054772),i,m,x+5.5,M);let c=new Re;c.position.set(0,-2.1,0),i.add(c);let h=Fe(1842210,{metalness:.6,roughness:.5});k(new Ve(1.15,14,8,0,It,Math.PI/2,Math.PI/2),h,c,0,.9,0),k(new Pt(1.15,.07,6,20),ct("#e9b64f",1.3),c,0,.9,0).rotation.x=Math.PI/2;let u=k(new Dn(1.08,16),ct("#ffb347",1.4),c,0,.82,0);u.rotation.x=-Math.PI/2;for(let m=0;m<3;m++){let x=m/3*It,M=k(new lt(.05,.05,1.3,4),h,c,Math.cos(x)*.9,-.3,Math.sin(x)*.9);M.rotation.z=Math.cos(x)*.35,M.rotation.x=-Math.sin(x)*.35}let g=new wo(140,{radius:.55,height:1.3,size:.2,seed:77});g.mat.uniforms.uAllYang.value=1,g.mat.uniforms.uLevel.value=1,g.mat.uniforms.uIn.value=1,g.obj.position.y=-.95,c.add(g.obj);let f=new wo(60,{radius:.5,height:5,size:.4,seed:78});return f.mat.uniforms.uLevel.value=.35,f.mat.uniforms.uIn.value=1,f.mat.fragmentShader=f.mat.fragmentShader.replace("vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang);","vec3 c = vec3(1.2,1.1,1.);"),f.obj.position.y=.9,c.add(f.obj),{g:i,caveMat:e,heart:n,pot:c,tick(m){e.uniforms.uTime.value=m,g.mat.uniforms.uTime.value=m,f.mat.uniforms.uTime.value=m*.5;let x=1+.16*Math.pow(.5+.5*Math.sin(m*5.2),6);n.scale.setScalar(x),s.scale.setScalar(16*x*x),o.forEach((M,l)=>{let d=1+.06*Math.sin(m*1.6+l);M.scale.set(d,1.45*d,.9*d)})}}}function rf(){let i=new Re,e=Fe(3816774,{metalness:.5,roughness:.6}),t=Fe(2303276,{metalness:.4});return k(new St(9,.45,6),e,i),k(new St(3,.3,2),t,i,-2,.3,1.2),k(new St(1.2,.8,1.2),t,i,3,.5,-1.6),k(new lt(.25,.25,4,6),t,i,1.5,-.4,2.2).rotation.z=Math.PI/2,k(new ls(2.4),e,i,-4.8,-.3,-1).rotation.set(.4,.3,.2),k(new St(.1,.06,4),ct("#3a6a8a",.8),i,4.2,.26,.4),i}function af(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new pt;c.morphTargetsRelative=a;let h=0;for(let u=0;u<i.length;++u){let g=i[u],f=0,m=0;if(t!==(g.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let x in g.attributes){if(!n.has(x))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+x+'" attribute exists among all geometries, or in none of them.'),null;r[x]===void 0&&(r[x]=[]),r[x].push(g.attributes[x]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==g.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let x in g.morphAttributes){if(!s.has(x))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(g.morphAttributes[x].length!==i[0].morphAttributes[x].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+x+'" morph attribute.'),null;o[x]===void 0&&(o[x]=[]),o[x].push(g.morphAttributes[x]),m++}if(m!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(e){let x;if(t)x=g.index.count;else if(g.attributes.position!==void 0)x=g.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(h,x,u),h+=x}}if(t){let u=0,g=[];for(let f=0;f<i.length;++f){let m=i[f].index;for(let x=0;x<m.count;++x)g.push(m.getX(x)+u);u+=i[f].attributes.position.count}c.setIndex(g)}for(let u in r){let g=of(r[u]);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,g)}for(let u in o){let g=o[u][0].length;if(g!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let f=0;f<g;++f){let m=[];for(let M=0;M<o[u].length;++M)m.push(o[u][M][f]);let x=of(m);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(x)}}}return c}function of(i){let e,t,n,s=-1,r=0;for(let h=0;h<i.length;++h){let u=i[h];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=u.gpuType),s!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}let o=new e(r),a=new _t(o,t,n),c=0;for(let h=0;h<i.length;++h){let u=i[h];if(u.isInterleavedBufferAttribute){let g=c/t;for(let f=0,m=u.count;f<m;f++)for(let x=0;x<t;x++){let M=u.getComponent(f,x);a.setComponent(f+g,x,M)}}else o.set(u.array,c);c+=u.count*t}return s!==void 0&&(a.gpuType=s),a}var pr=(i,e,t)=>{let n=new pt;return n.setAttribute("position",new _t(new Float32Array([...i,...e,...t]),3)),n.computeVertexNormals(),n};function lf(){let i=new Re,e=Fe(15331061,{roughness:.35,metalness:.25}),t=Fe(12569564,{roughness:.4,metalness:.35}),n=Fe(14264892,{roughness:.35,metalness:.7,emissive:5913093,emissiveIntensity:.7}),s=Fe(15331061,{roughness:.4,metalness:.2,side:gt}),r=[[.5,-15],[1.6,-12],[2.3,-7],[2.7,0],[2.5,6],[1.9,11],[1.35,14.5],[1.15,16]],o=d=>{for(let p=0;p<r.length-1;p++)if(d<=r[p+1][1]){let _=(d-r[p][1])/(r[p+1][1]-r[p][1]);return r[p][0]+(r[p+1][0]-r[p][0])*_}return 1.1},a=k(new os(r.map(([d,p])=>new ue(d,p)),10),e,i);a.rotation.x=Math.PI/2,a.scale.set(1.1,1,.82);for(let d of[-7,6])k(new Pt(o(d)+.04,.1,5,20),n,i,0,0,d).scale.set(1.1,.82,1);let c=new Re;c.position.set(0,.2,16),i.add(c);let h=k(new st(1.9,6.5,5),e,c,0,0,2.6);h.rotation.x=Math.PI/2,h.scale.set(1.15,1,.75);let u=k(new st(1.3,5,4),t,c,0,-.8,2.1);u.rotation.x=Math.PI/2,u.scale.set(1.1,1,.4);let g=ct("#7ff3ff",2.4);for(let d of[1,-1])ur(k(new st(.26,5,5),n,c,1.3*d,2.2,-.8),ee(.22*d,.5,-.84)),ur(k(new st(.16,2.4,5),n,c,1.7*d,1,-.6),ee(.5*d,.25,-.83)),k(new Ve(1,8,6),g,c,1.02*d,.42,2.3).scale.set(.16,.26,.62),k(Pi([ee(.7*d,-.2,5),ee(2.2*d,-.7,4),ee(3.2*d,-1.5,1),ee(3.7*d,-1,-3)],.09,.012,18,5),n,c),k(pr([2.6*d,0,4],[2.5*d,0,-1],[9.5*d,.6,-5]),s,i),k(pr([2.4*d,0,-6],[1.9*d,0,-10],[7*d,.4,-13]),s,i),k(pr([2.6*d,.05,3],[2.55*d,.05,1.5],[8.6*d,.6,-4.4]),Fe(14264892,{side:gt,emissive:5913093}),i);for(let d=0;d<14;d++){let p=12-d*2,_=k(new st(.7,1.6,3),n,i,0,o(p)*.82+.45,p);_.scale.set(.2,1,1),_.rotation.x=-.5}let f=[],m=i;for(let d=0;d<10;d++){let p=new Re;p.position.set(0,0,d===0?-15:-2.4),m.add(p);let _=.62*(1-d/11.5),y=.62*(1-(d+1)/11.5);k(new lt(_,y,2.4,7),e,p,0,0,-1.2).rotation.x=Math.PI/2;let S=k(new st(.5,1.1,3),n,p,0,_+.3,-1.2);S.scale.set(.2,1,1),S.rotation.x=-.5,f.push(p),m=p}let x=Fe(15251530,{side:gt,emissive:11561488,emissiveIntensity:1});k(pr([0,0,-2.2],[0,2.4,-6.5],[0,-1.6,-5.5]),x,m),k(pr([0,0,-2.2],[1.8,0,-5.8],[-1.8,0,-5.8]),x,m);let M=[];for(let d of[1,-1]){k(new lt(.75,.9,5,8),t,i,2.9*d,-.2,-9).rotation.x=Math.PI/2,k(new Dn(.7,12),ct("#8ff0ff",3),i,2.9*d,-.2,-11.55).rotation.y=Math.PI;let p=k(new st(.72,1,10,1,!0),hr("#58d8ff",1.1),i,2.9*d,-.2,-11.6);p.geometry.translate(0,.5,0),p.rotation.x=-Math.PI/2,M.push(p),un("#58d8ff",.8,5,i,2.9*d,-.2,-12);for(let _=0;_<9;_++)k(new Ve(.09,5,4),ct("#ffd9a0",2),i,o(8-_*1.6)*1.1*d,.25,8-_*1.6)}k(new Pt(1.1,.1,5,16),n,i,0,2.15,7).rotation.x=Math.PI/2;let l={thrust:.3,eye:1};return{g:i,st:l,dock:ee(0,3.05,7),bow:ee(0,2.3,16.6),tick(d){f.forEach((_,y)=>{_.rotation.y=Math.sin(d*1.6-y*.55)*.085,_.rotation.x=Math.cos(d*1.1-y*.5)*.04});let p=.85+.15*Math.sin(d*40);M.forEach(_=>{_.scale.set(1,Math.max(.01,l.thrust*13*p),1),_.visible=l.thrust>.01}),g.color.copy(Ot("#7ff3ff",2.4*l.eye))}}}function cf(){let i=new Re;return k(new Ve(1,14,10),new Hi({color:16773580,transparent:!0,opacity:.22,roughness:.1,metalness:.2,emissive:16762992,emissiveIntensity:.5}),i),k(new Pt(1,.06,5,20),ct("#ffd070",1.8),i).rotation.x=Math.PI/2,k(new st(.42,.8,8),Fe(12597790,{emissive:5246984}),i,0,-.25,0),k(new Ve(.2,8,6),Fe(15910814),i,0,.3,0),k(new st(.24,.26,5),Fe(14725184,{metalness:.6}),i,0,.55,0),un("#ffd9a0",.5,4.5,i),{g:i}}function g_(){let i=document.createElement("canvas");i.width=256,i.height=64;let e=i.getContext("2d"),t=On(5);e.fillStyle="#e0891d",e.fillRect(0,0,256,64),e.fillStyle="#1c1208";for(let s=0;s<18;s++){let r=s*14.2+t()*5;e.beginPath(),e.moveTo(r,0),e.lineTo(r+5+t()*4,0),e.lineTo(r+2+t()*5,38+t()*22),e.closePath(),e.fill()}e.fillStyle="#f6e6c8",e.fillRect(0,58,256,6);let n=new Mi(i);return n.colorSpace=nn,n.wrapS=Bs,n}var x_={armL:[.05,.18,.25],armR:[.05,.18,.25],legL:[0,.06,0,0],legR:[0,.06,0,0],head:[0,0,0],torso:[0,0,0],flip:0,staff:null},Ke={stand:{armL:[.1,.28,.35],armR:[.55,.3,.9],legL:[.05,.12,0],legR:[-.05,.12,0],staff:{pos:[-.66,.3,.34],rot:[0,0,.04]}},bare:{armL:[.1,.28,.35],armR:[.1,.28,.35],legL:[.05,.12,0],legR:[-.05,.12,0]},fly:{torso:[.55,0,0],head:[-.45,0,0],armL:[2.15,.25,2],armR:[-.7,.3,.2],legL:[.75,.1,1.3],legR:[-.45,.05,.6],staff:{pos:[-.6,.35,-.55],rot:[1.25,0,0]}},sit:{legL:[1.35,.85,2.3],legR:[1.35,.85,2.3],armL:[.55,.3,1.2],armR:[.55,.3,1.2],staff:{pos:[0,.1,.55],rot:[0,0,Math.PI/2],len:.8}},hug:{torso:[.42,0,0],head:[.3,0,0],legL:[1.85,.1,2.2],legR:[1.85,.1,2.2],armL:[1.25,-.1,1],armR:[1.25,-.1,1]},lie:{armL:[2.85,.75,2.3],armR:[2.85,.75,2.3],legL:[1,.1,1.75],legR:[.45,-.25,1.1],head:[.25,0,0]},akimbo:{armL:[-.35,.85,1.7],armR:[-.35,.85,1.7],legL:[0,.22,0],legR:[0,.22,0],staff:{pos:[-.2,1.02,-.22],rot:[0,0,1.25]}},point:{armL:[-.3,.8,1.6],armR:[1.45,.1,.15],legL:[.15,.2,.1],legR:[-.25,.2,0],staff:{pos:[-.5,.78,1.5],rot:[1.5,0,0]}},arms:{armL:[.2,1.5,.2],armR:[.2,1.5,.2],legL:[.1,.3,.2],legR:[-.1,.3,.2]},up:{armL:[2.9,.3,.2],armR:[2.9,.3,.2],legL:[.3,.15,.7],legR:[.3,.15,.7]}};function hf(){let i=new Re,e=new Re;i.add(e);let t=Fe(10119730),n=Fe(7292448),s=Fe(15910814,{roughness:.6}),r=Fe(11740702,{roughness:.55}),o=Fe(1513245),a=Fe(14264107),c=Fe(14725184,{metalness:.75,roughness:.3,emissive:6964230,emissiveIntensity:.8});k(new lt(.36,.27,.72,8),r,e,0,.42,0),k(new Gi(.2),c,e,0,.56,.27).scale.set(1.2,1,.35),k(new Pt(.29,.045,6,12),c,e,0,.08,0).rotation.x=Math.PI/2,k(new lt(.29,.52,.5,12,1,!0),new Hi({map:g_(),side:gt,flatShading:!0,roughness:.8}),e,0,-.16,0);for(let B of[1,-1])k(new Ve(.17,6,4,0,It,0,Math.PI/2),c,e,.42*B,.74,0);let h=new Re;h.position.set(0,.98,0),e.add(h),k(new Wt(.33,1),t,h,0,.25,0),k(new Ve(.26,10,8),s,h,0,.2,.17).scale.set(.95,1.05,.62),k(new Ve(.15,8,6),Fe(16242613),h,0,.09,.3).scale.set(1.1,.78,.8),k(new St(.14,.015,.02),n,h,0,.06,.42);let u=ct("#ffc93a",2.2),g=[];for(let B of[1,-1])k(new Ve(.043,6,5),u,h,.105*B,.27,.335),k(new St(.15,.036,.05),n,h,.115*B,.34,.325).rotation.z=-.38*B,k(new Ve(.1,6,5),s,h,.33*B,.24,0).scale.set(.5,1,1),k(new Pt(.05,.018,5,10),c,h,.07*B,.43,.3),g.push(un("#ffb52a",.9,.01,h,.105*B,.27,.4));let f=k(new Pt(.325,.03,6,18),ct("#ffcc55",1.25),h,0,.4,0);f.rotation.x=Math.PI/2-.16,k(new st(.09,.18,6),c,h,0,.62,0);let m=[];for(let B of[1,-1]){let Y=new Re;Y.position.set(.09*B,.55,.02),h.add(Y),k(Pi([ee(0,0,0),ee(.12*B,.55,-.1),ee(.3*B,1,-.5),ee(.42*B,1.15,-1.15),ee(.5*B,.95,-1.75)],.032,.008,20,5),Fe(13904426,{emissive:6949900,emissiveIntensity:.8}),Y),m.push(Y)}let x=new Re;h.add(x);let M=ct("#fff2c0",3);for(let B=0;B<3;B++)k(new lt(.01,.01,.26,4),M,x,(B-1)*.07,.2,-.38).rotation.x=-.95;let l=un("#ffe9a0",.6,.3,x,0,.2,-.42);x.visible=!1;let d=B=>{let Y=new Re;Y.position.set(.44*B,.72,0),e.add(Y),k(new lt(.1,.085,.42,6),r,Y,0,-.21,0);let O=new Re;return O.position.y=-.42,Y.add(O),k(new lt(.085,.075,.4,6),t,O,0,-.2,0),k(new lt(.097,.09,.16,6),c,O,0,-.27,0),k(new Ve(.095,6,5),s,O,0,-.44,0),{sh:Y,el:O,s:B}},p=B=>{let Y=new Re;Y.position.set(.16*B,-.02,0),e.add(Y),k(new lt(.13,.1,.45,6),a,Y,0,-.22,0);let O=new Re;return O.position.y=-.45,Y.add(O),k(new lt(.1,.085,.4,6),o,O,0,-.2,0),k(new lt(.105,.1,.07,6),c,O,0,-.04,0),k(new St(.15,.1,.3),o,O,0,-.42,.06),{hip:Y,kn:O,s:B}},_=d(1),y=d(-1),S=p(1),E=p(-1),v=new Re;v.position.set(0,.02,-.24),e.add(v),k(Pi([ee(0,0,0),ee(0,-.15,-.35),ee(0,.1,-.7),ee(0,.5,-.8),ee(0,.75,-.6)],.05,.02,18,5),t,v);let b=12,C=new as(.5,1.5,1,b),R=k(C,Fe(13117470,{side:gt,emissive:4852230,emissiveIntensity:.6}),e),N=new Re;e.add(N),k(new lt(.04,.04,2.6,8),Fe(4855058,{emissive:10099208,emissiveIntensity:.3,metalness:.6,roughness:.4}),N);for(let B of[1,-1])k(new lt(.054,.054,.3,8),ct("#ffc84a",1.35),N,0,1.45*B,0);let U={eye:0,hairs:0,wind:1};function W(B=Ke.stand,Y={}){let O={...x_,...B,...Y};for(let[te,X]of[[_,O.armL],[y,O.armR]])te.sh.rotation.set(-X[0],0,te.s*X[1]),te.el.rotation.set(-X[2],0,0);for(let[te,X]of[[S,O.legL],[E,O.legR]])te.hip.rotation.set(-X[0],te.s*(X[3]||0),te.s*X[1]),te.kn.rotation.set(X[2],0,0);if(h.rotation.set(O.head[0],O.head[1],O.head[2]||0),e.rotation.set(O.torso[0]+O.flip,O.torso[1],O.torso[2]),O.staff){N.visible=!0,N.position.set(...O.staff.pos),N.rotation.set(...O.staff.rot);let te=O.staff.len??1,X=O.staff.thick??1;N.scale.set(X,te,X)}else N.visible=!1}function L(B){let Y=C.attributes.position,O=U.wind;for(let te=0;te<=b;te++){let X=te/b,se=-.3-X*1.25,re=.84+Math.sin(B*5-te*.7)*.13*X*O+X*.12-X*X*.5*(1-O),z=Math.sin(B*3.3-te*.5)*.12*X*O,ae=.24*(1-X*.35);Y.setXYZ(te*2,-ae+z,re,se),Y.setXYZ(te*2+1,ae+z,re,se)}Y.needsUpdate=!0,C.computeVertexNormals(),m.forEach((te,X)=>{te.rotation.x=Math.sin(B*2.2+X)*.1*O,te.rotation.z=(X?-1:1)*(.04+Math.sin(B*1.7+X*2)*.06)}),v.rotation.y=Math.sin(B*2.6)*.4,v.rotation.x=Math.sin(B*1.9)*.12,u.color.copy(Ot("#ffc93a",1.7+U.eye*1.8)),g.forEach(te=>te.scale.setScalar(.01+U.eye*.24)),x.visible=U.hairs>0,M.color.copy(Ot("#fff2c0",1+U.hairs*2)),l.scale.setScalar(.05+U.hairs*.32)}return W(),{g:i,body:e,head:h,staff:N,st:U,pose:W,tick:L}}function uf(){let i=new Re,e=ct("#ffe6a8",.95,{transparent:!0,opacity:.92}),t=On(13);for(let r=0;r<8;r++){let o=r/8*It,a=k(new Wt(.42+t()*.22,1),e,i,Math.cos(o)*.62,t()*.12,Math.sin(o)*.5-.15);a.scale.y=.55}k(new Wt(.6,1),e,i,0,.02,0).scale.set(1.3,.55,1.2),k(new Pt(.3,.12,6,12,Math.PI*1.5),e,i,0,.05,.85).rotation.x=Math.PI/2;let n=k(new st(.75,1,10,1,!0),hr("#ffcf70",.3),i,0,0,-.3);n.geometry.translate(0,.5,0),n.rotation.x=-Math.PI/2,un("#ffcf70",.2,3.4,i);let s={trail:0};return{g:i,st:s,tick(r){n.visible=s.trail>.01,n.scale.set(1,Math.max(.01,s.trail*(.9+.1*Math.sin(r*30))),1)}}}function df(){let i=new Gi(1);i.scale(.75,.48,1.6);let e=n=>{let s=new st(.16,.9,4).toNonIndexed();return s.rotateZ(-.5*n),s.translate(.42*n,.55,-.4),s},t=n=>{let s=new st(.3,1.5,3).toNonIndexed();return s.scale(1,1,.2),s.rotateZ(-1.2*n),s.translate(1*n,.05,-.5),s};return af([i,e(1),e(-1),t(1),t(-1)])}function ff(i=220){let e=new Re,t=new vi(df(),Fe(5919336,{roughness:.55,metalness:.3}),i),n=new Ve(.2,6,5);n.translate(0,-.15,1.75);let s=new vi(n,ct("#ff3a18",3),i);t.frustumCulled=s.frustumCulled=!1,e.add(t,s);let r=new Ct,o=new ft().makeScale(0,0,0);return{g:e,n:i,set(a){for(let c=0;c<i;c++){if(r.position.set(0,0,0),r.rotation.set(0,0,0),r.scale.setScalar(1),a(c,r)===!1){t.setMatrixAt(c,o),s.setMatrixAt(c,o);continue}r.updateMatrix(),t.setMatrixAt(c,r.matrix),s.setMatrixAt(c,r.matrix)}t.instanceMatrix.needsUpdate=s.instanceMatrix.needsUpdate=!0}}}function Th(i=!1){let e=new Re;k(df(),Fe(5919336,{roughness:.55,metalness:.3}),e).scale.setScalar(1.5);let t=ct("#ff3a18",3);k(new Ve(.34,8,6),t,e,0,-.25,2.6);let n=un("#ff3a18",.5,3,e,0,-.25,2.6);k(new lt(.02,.02,1.6,4),Fe(9079440),e,0,1.3,-1.2),k(pr([0,2.1,-1.2],[0,1.5,-1.2],[0,1.8,-2.2]),ct("#d8341c",1.2,{side:gt}),e);let s=Fe(11565626),r=[k(new St(.5,.14,.24),s,e,0,.95,.5),k(new St(.06,.06,.7),s,e,.1,1.3,.5)],o=null;i&&(k(new Pt(.95,.07,5,16),ct("#ffcc55",1.6),e,0,0,.6).scale.set(1,.62,1),o=new Re,o.position.set(0,.1,-2.3),e.add(o),k(Pi([ee(0,0,0),ee(0,.1,-.7),ee(0,.7,-1.3),ee(0,1.4,-1.2),ee(0,1.7,-.8)],.11,.045,18,5),Fe(10119730),o),r.forEach(c=>c.visible=!1));let a={lamp:1,clap:0};return{g:e,st:a,tick(c){t.color.copy(Ot("#ff3a18",3*a.lamp)),n.scale.setScalar(Math.max(.01,3.2*a.lamp)),o&&(o.rotation.y=Math.sin(c*5)*.5),r[1].rotation.x=-.5*a.clap,r[1].position.y=1.3-.22*a.clap}}}function pf(){let i=new Re,e=new Re;i.add(e);let t=Fe(1927814,{roughness:.6}),n=Fe(2920368,{roughness:.6}),s=Fe(863300),r=Fe(15855590,{emissive:5592400});k(new Wt(1,2),t,e).scale.set(1.05,.95,1),k(new St(.92,.46,.8),n,e,0,-.04,.86),k(new St(.36,.2,.2),s,e,0,.14,1.28),k(new St(.5,.5,.5),t,e,0,.42,.72).rotation.x=.5;let o=ct("#d8ff3a",2.6),a=[];for(let l of[1,-1]){let d=k(new Ve(1,8,6),o,e,.44*l,.3,.86);d.scale.set(.19,.075,.1),d.rotation.z=.35*l,a.push(d),k(new St(.44,.13,.2),s,e,.44*l,.45,.86).rotation.z=.42*l,k(new st(.22,.4,4),t,e,.72*l,.82,.15).rotation.z=-.4*l,k(new st(.085,.36,5),r,e,.33*l,-.42,1.14).rotation.x=Math.PI;for(let p=0;p<3;p++)k(new st(.045,.16,4),r,e,(.06+p*.09)*l,-.33,1.22).rotation.x=Math.PI}let c=new Re;c.position.set(0,-.3,.3),e.add(c),k(new St(.8,.2,.98),s,c,0,-.1,.48),k(new St(.5,.22,.3),t,c,0,-.24,.4);for(let l of[1,-1]){k(new st(.075,.3,5),r,c,.3*l,.12,.9);for(let d=0;d<3;d++)k(new st(.04,.13,4),r,c,(.05+d*.08)*l,.06,.94)}let h=new Re;h.position.set(0,-.34,.62),e.add(h),k(new Ve(.3,12,10),ct(0),h,0,0,-.1);let u=new et({uniforms:{uTime:{value:0},uK:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uK; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float sw = sin(a*3. + log(r+.04)*7. - uTime*5.)*.5+.5;
        float ring = smoothstep(.2,.3,r)*(1.-smoothstep(.5,1.,r));
        vec3 c = mix(vec3(2.,.75,.18), vec3(.25,1.2,2.), r)*(.25+sw*1.3)*ring;
        c += vec3(2.6,2.,1.3)*(1.-smoothstep(.27,.34,r))*smoothstep(.2,.26,r);
        gl_FragColor = vec4(c*uK,1.); }`,transparent:!0,blending:Ut,depthWrite:!1,side:gt}),g=k(new Dn(.62,48),u,h,0,0,.12);g.rotation.x=-.25;let f=un("#6ad8ff",.3,.01,h,0,0,.3),m=[],x=On(17);for(let l=0;l<3;l++){let d=14+l*3,p=new De().lerpColors(new De(4839154),new De(801635),l/2),_=Fe(p.getHex(),{emissive:p.getHex(),emissiveIntensity:.25-l*.08,roughness:.5});for(let y=0;y<d;y++){let S=y/d*It+l*.2,E=.85+l*.28+x()*.2;if(l===0&&Math.abs(Math.sin(S)+.95)<.25)continue;let v=ee(Math.cos(S),Math.sin(S),-.25-l*.4).normalize(),b=k(new st(.2+l*.03,E,4),_,e);b.geometry.translate(0,E/2,0),b.position.set(Math.cos(S)*(.8-l*.04),Math.sin(S)*(.74-l*.04),.3-l*.38),ur(b,v),m.push({cone:b,i:y,k:l})}}let M={jaw:.08,eye:1,mane:1,disc:0};return{g:i,u:e,st:M,mouth:ee(0,-.34,.8),tick(l){c.rotation.x=M.jaw*.95,u.uniforms.uTime.value=l,u.uniforms.uK.value=M.disc,h.visible=M.jaw>.25,f.scale.setScalar(.01+M.disc*.8),a.forEach(d=>d.scale.y=.075*M.eye),o.color.copy(Ot("#d8ff3a",.5+2.1*M.eye)),m.forEach(({cone:d,i:p,k:_})=>d.scale.set(1,M.mane*(1+.07*Math.sin(l*2.4+p*1.7+_)),1))}}}function mf(){let i=new Re,e=new Re;i.add(e);let t=Fe(15328472,{roughness:.55}),n=Fe(13221812),s=Fe(14198944,{side:gt}),r=Fe(14725184,{metalness:.75,roughness:.3,emissive:6964230,emissiveIntensity:.8});k(new Wt(1,2),t,e).scale.set(1,1.1,.95);let o=[],a=ct("#ff4a2a",2.5);for(let M of[1,-1]){k(new Ve(.55,8,6),t,e,.36*M,.66,.14);let l=new Re;l.position.set(.82*M,.25,-.1),e.add(l),k(new Ve(.95,9,7),n,l,.82*M,-.1,0).scale.set(1,1.22,.1),k(new Ve(.7,9,7),s,l,.82*M,-.12,.08).scale.set(1,1.2,.06),o.push({ep:l,s:M}),k(Pi([ee(.42*M,-.55,.6),ee(.62*M,-1.25,1.35),ee(.52*M,-1.25,2.1),ee(.34*M,-.55,2.6)],.15,.02,20,7),Fe(16776176,{emissive:2762784}),e),k(new Pt(.16,.04,5,10),r,e,.47*M,-.72,.78).rotation.set(1,0,.2*M),k(new Ve(.06,6,5),a,e,.5*M,.16,.82),k(new Ve(.11,6,5),Fe(3813424),e,.5*M,.16,.77)}k(new st(.34,.6,3),r,e,0,.6,.86).rotation.set(Math.PI+.35,Math.PI,0),k(new Ve(.08,6,5),ct("#ff2a3a",2.5),e,0,.7,.95);let c=[],h=e,u=16,g=.2;for(let M=0;M<u;M++){let l=new Re;M===0?l.position.set(0,-.3,.86):l.position.y=-g,h.add(l);let d=.3-M*.012,p=.3-(M+1)*.012;k(new lt(d,p,g*1.15,8),M%2?t:n,l,0,-g/2,0),c.push(l),h=l}let f=h;k(new Pt(.12,.03,5,12),ct("#7ff3ff",1.6),f,0,-g,0).rotation.x=Math.PI/2;let m=k(new st(.55,1,16,1,!0),dr("#7ff3ff",1,1.5),f,0,-g,0);m.geometry.translate(0,-.5,0);let x={curl:.16,reach:0,beam:0,beamLen:3};return{g:i,u:e,st:x,tip:f,tick(M){c.forEach((l,d)=>{let p=d===0?-.25:0,_=x.curl*(.4+d/u)+Math.sin(M*1.3-d*.4)*.03;l.rotation.x=p+_*(1-x.reach)-x.reach*(d<6?.2:.02),l.rotation.z=Math.sin(M*.9-d*.35)*.03}),o.forEach(({ep:l,s:d})=>l.rotation.y=d*(-.25+Math.sin(M*1.4)*.22)),m.visible=x.beam>.01,m.scale.set(x.beamLen*.5,x.beamLen,x.beamLen*.5),m.material.uniforms.uK.value=.9*x.beam*(.85+.15*Math.sin(M*30))}}}function gf(){let i=new Re,e=Fe(14263584,{metalness:.65,roughness:.35,emissive:8014341,emissiveIntensity:.55}),t=Fe(10119188,{metalness:.6,roughness:.4,emissive:4860419,emissiveIntensity:.5,side:gt}),n=Fe(16765514,{metalness:.5,roughness:.3,emissive:16752656,emissiveIntensity:.85,side:gt}),s=Fe(2759690,{metalness:.4});k(new Wt(1,2),e,i).scale.set(2.2,2,6),k(new Wt(1,1),e,i,0,1,4.6).scale.set(1.5,1.6,2.4);let r=new Re;r.position.set(0,1.9,6.6),i.add(r),k(new Wt(1.5,1),e,r);let o=k(new st(.8,3,5),s,r,0,-.25,2.2);o.rotation.x=Math.PI/2+.12,k(new st(.35,1.1,4),s,r,0,-1,3.3).rotation.x=Math.PI;for(let f of[1,-1])k(new Ve(.2,6,5),ct("#ff3a2a",3),r,.95*f,.4,1),k(new St(.7,.16,.5),s,r,.95*f,.65,1).rotation.z=.35*f;for(let f=0;f<5;f++)ur(k(new st(.22,2.6-Math.abs(f-2)*.4,4),n,r,(f-2)*.45,1.5,-.9),ee((f-2)*.15,.55,-.8));let a=(f,m,x)=>{let M=new st(m,f,4);M.translate(0,f/2,0),M.scale(1,1,.07);let l=new kt(M,x);l.rotation.x=-Math.PI/2;let d=new Re;return d.add(l),d},c=[];for(let f of[1,-1]){let m=new Re;m.position.set(1.6*f,1,1.5),i.add(m);let x=new Re;m.add(x),k(new lt(.5,.36,13.5,6),e,x,6.75*f,0,0).rotation.z=Math.PI/2*f;for(let l=0;l<9;l++){let d=a(9+l*.9,1.25,t);d.position.set((1.2+l*1.45)*f,-.05,-.2),d.rotation.y=-f*(.05+l*.03),x.add(d);let p=a(4.5+l*.4,1.1,e);p.position.set((1.2+l*1.45)*f,.22,.1),p.rotation.y=-f*(.05+l*.03),x.add(p)}let M=new Re;M.position.set(13.5*f,0,0),x.add(M),k(new lt(.34,.14,14,6),e,M,7*f,0,0).rotation.z=Math.PI/2*f;for(let l=0;l<11;l++){let d=a(14+l*1.1-Math.max(0,l-7)*1.6,1.35,n);d.position.set((.5+l*1.35)*f,-.05,-.2),d.rotation.y=-f*(.3+l*.11),M.add(d);let p=a(6+l*.3,1.1,e);p.position.set((.5+l*1.35)*f,.22,.1),p.rotation.y=-f*(.3+l*.1),M.add(p)}c.push({inner:x,outer:M,s:f})}for(let f=0;f<9;f++){let m=a(13+(4-Math.abs(f-4))*1.2,1.3,f%2?n:t);m.position.set((f-4)*.3,.1,-5),m.rotation.y=(f-4)*.13,i.add(m)}let h=[];for(let f of[1,-1]){let m=new Re;m.position.set(1.1*f,-1.4,.4),i.add(m),k(new lt(.5,.28,2.2,6),e,m,0,-1.1,0);let x=new Re;x.position.y=-2.2,m.add(x);for(let[M,l]of[[0,1.9],[.7,1.7],[-.7,1.7],[Math.PI,1.3]]){let d=k(new st(.2,l,4),s,x,Math.sin(M)*l*.42,-.35,Math.cos(M)*l*.42);ur(d,ee(Math.sin(M),-.75,Math.cos(M)))}h.push(m)}let u=un("#ffb030",.2,60,i,0,1,0),g={phase:0,amp:.35,fold:0,talon:0,lift:.12};return{g:i,head:r,st:g,tick(){let f=g.fold;for(let{inner:m,outer:x,s:M}of c)m.rotation.z=M*((g.lift+g.amp*Math.sin(g.phase))*(1-f)-.25*f),x.rotation.z=M*(g.amp*.9*Math.sin(g.phase-1)*(1-f)),m.rotation.y=M*f*1.15,x.rotation.y=M*f*1.1;h.forEach(m=>m.rotation.x=-.5+g.talon*1.1),u.scale.setScalar(60*(1-f*.5))}}}function xf(){let i=new Re,e=new Ys({color:Ot("#8fe9ff",1.6),transparent:!0,blending:Ut,depthWrite:!1}),t=(r,o,a,c,h=0)=>{let u=new rs(new Jr(r),e);return u.position.set(o,a,c),u.rotation.x=h,i.add(u),u};t(new Wt(.26,1),0,.3,0),t(new lt(.16,.2,.14,8),0,.62,0),t(new lt(.34,.34,.02,10),0,.54,0),t(new st(.15,.75,6),0,-.2,.14,Math.PI),t(new st(.6,1,8,2),0,-.6,0);let n=k(new st(.7,1.9,16,1,!0),hr("#58c8ff",.16),i,0,-.25,0),s={on:1};return{g:i,st:s,tick(r){let o=.55+.45*Math.sin(Math.floor(r*22)*12.9898)**2;e.opacity=s.on*o,n.material.color.copy(Ot("#58c8ff",.16*s.on*o)),i.scale.set(1+(1-s.on)*1.5,Math.max(.001,s.on),1),i.position.x+=Math.floor(r*9)%5===0?.03:0}}}var gs={A:ee(0,110,470),SHIP0:ee(0,100,900),WM:ee(0,112,520),W2:ee(0,138,520),LION0:ee(-78,104,440),ELE0:ee(78,104,440),PENG0:ee(0,187,374),LC:ee(0,108,455),VIN:ee(6e3,0,0),BELLY:ee(-6e3,0,0),PLANET:ee(5200,600,-5200),GRIEF:ee(4930,555,-4300),LING:ee(0,7e3,0),HAND:ee(-7e3,0,3e3)};function wh(i){let e={groups:{}},t=(o,a,c=a.g)=>(e[o]=a,e.groups[o]=c,i.add(c),a);e.stars=Zd(),e.sky=Jd(),i.add(e.stars,e.sky),t("speed",{g:$d()}),t("ridge",Kd()),t("planet",jd()).g.position.copy(gs.PLANET),t("ling",Qd()).g.position.copy(gs.LING),t("hand",ef()).g.position.copy(gs.HAND),t("vin",nf()).g.position.copy(gs.VIN),t("belly",sf()).g.position.copy(gs.BELLY),t("vase",tf()),t("slab",{g:rf()}),t("ship",lf()),t("pod",cf()),t("wk",hf()),t("cloud",uf()),t("imps",ff(220)),t("xzf",Th(!1)),t("fake",Th(!0)),t("lion",pf()),t("ele",mf()),t("peng",gf()),t("holo",xf()),t("lotusA",{g:Kl(26,4892904,10477823,1.3)}),t("lotusB",{g:Kl(26,16052454,16771504,1.2)});let n=e.fx={};n.gold=new Yn(320,{color:"#ffd070",k:2.2,size:.12,seed:1}),n.flower=new Yn(2600,{color:"#ffffff",k:1.5,size:.6,flower:!0,seed:2}),n.red=[0,1,2].map(o=>new Yn(240,{color:"#ff7a2a",k:2.4,size:.5,seed:10+o})),n.suck=[0,1].map(o=>new Yn(520,{color:"#9fe2ff",k:1,size:.45,seed:20+o})),n.rock=[0,1,2].map(o=>new Yn(260,{color:"#d8cdb4",k:1.3,size:1.6,seed:30+o})),n.blue=new Yn(320,{color:"#8fd0ff",k:2.4,size:1.2,seed:40}),n.white=new Yn(320,{color:"#fff6e0",k:2.4,size:1.2,seed:41});for(let o of[n.gold,n.flower,...n.red,...n.suck,...n.rock,n.blue,n.white])i.add(o.obj);n.shards=new Jl(110,new et({vertexShader:`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix*w; vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),1.5);
        vec3 c = mix(vec3(.05,.3,.95), vec3(1.05,.34,.04), step(0., sin(vW.x*.35+vW.y*.2)));
        gl_FragColor = vec4(c*(.25+f*1.6),1.); }`,side:gt})),i.add(n.shards.mesh),n.shell=k(new Ve(1,32,20),fr("#ffffff",{base:.25,rim:1.2,pow:1.5,additive:!0}),i);let s=new lt(1,1,1,32,1,!0);s.translate(0,.5,0),n.shaft=k(s,dr("#ffcf70",.5,2),i),n.haloRing=k(new Pt(34,.9,6,64),ct("#ffd070",2.4),i),n.haloRing.rotation.x=Math.PI/2,n.tear=un("#bfe6ff",1.6,.3,i),n.all=[n.shell,n.shaft,n.haloRing,n.tear],e.hemi=new eo(10135807,2757640,.4),e.key=new er(16773596,1.9),e.rim=new er(16738874,1.6),e.pl1=new Qs(16777215,0,0,2),e.pl2=new Qs(16777215,0,0,2),i.add(e.hemi,e.key,e.key.target,e.rim,e.rim.target,e.pl1,e.pl2);let r=[e.ridge,e.planet,e.ling,e.vin,e.belly,e.vase,e.ship,e.wk,e.cloud,e.xzf,e.fake,e.lion,e.ele,e.peng,e.holo];return e.reset=o=>{for(let a in e.groups){let c=e.groups[a];c.visible=!1,a!=="ridge"&&a!=="planet"&&a!=="ling"&&a!=="hand"&&a!=="vin"&&a!=="belly"&&(c.position.set(0,0,0),c.rotation.set(0,0,0),c.scale.setScalar(1))}e.lion.g.scale.setScalar(22),e.ele.g.scale.setScalar(20),Object.assign(e.ship.st,{thrust:.3,eye:1}),Object.assign(e.wk.st,{eye:0,hairs:0,wind:1}),e.wk.pose(Ke.stand),e.cloud.st.trail=0,Object.assign(e.lion.st,{jaw:.08,eye:1,mane:1,disc:0}),Object.assign(e.ele.st,{curl:.16,reach:0,beam:0,beamLen:3}),Object.assign(e.peng.st,{phase:o*1.3,amp:.1,fold:0,talon:0,lift:.12}),e.peng.head.rotation.set(0,0,0),Object.assign(e.xzf.st,{lamp:1,clap:0}),e.fake.st.lamp=1,e.holo.st.on=1,e.vase.mat.uniforms.uCrack.value=0,e.vase.beam.visible=!1,e.vin.flames.mat.uniforms.uLevel.value=0,e.vin.wallMat.uniforms.uGlow.value=0,e.vin.drill.visible=!1,e.vin.ray.visible=!1,e.vin.sparks.obj.visible=!1,e.belly.caveMat.uniforms.uHit.value=0,e.ling.halo.material.uniforms.uK.value=1.5;for(let a of[n.gold,n.flower,...n.red,...n.suck,...n.rock,n.blue,n.white])a.obj.visible=!1;n.shards.mesh.visible=!1;for(let a of n.all)a.visible=!1;n.haloRing.scale.setScalar(1),e.groups.speed.material.uniforms.uAlpha.value=0,e.pl1.intensity=0,e.pl2.intensity=0},e.tick=o=>{for(let a of r)a.tick(o);e.stars.material.uniforms.uTime.value=o,e.groups.speed.material.uniforms.uTime.value=o},e}var Ie=(i,e,t,n)=>({at:i,dur:e,who:t,text:n}),Ah=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function _f(i,e){let t=0;for(let s of e)s.start=t,t+=s.dur;return i.forEach((s,r)=>{let o=e.filter(a=>a.act===r);s.start=o[0].start,s.end=o[o.length-1].start+o[o.length-1].dur,o[0].first=!0,o[o.length-1].last=!0}),{TOTAL:t,shotAt:s=>{let r=0,o=e.length-1;for(;r<o;){let a=r+o+1>>1;e[a].start<=s?r=a:o=a-1}return e[r]}}}function vf({TITLE:i,SUBTITLE:e,FORM:t,CAST:n,ACTS:s,SHOTS:r,TOTAL:o}){let a=[`# ${i} \xB7 ${e}`,"",`> \u5206\u955C\u5267\u672C \xB7 ${t}${t.endsWith("\uFF09")?"":" "}\xB7 ${r.length} \u4E2A\u955C\u5934 \xB7 \u5168\u957F ${Ah(o)}`,"","## \u4EBA\u7269",""];for(let[c,h]of n)a.push(`- **${c}**\uFF1A${h}`);return s.forEach((c,h)=>{a.push("",`## ${c.no} \xB7 ${c.title}`,"",`*${Ah(c.start)} \u2013 ${Ah(c.end)}*`,"");for(let u of r.filter(g=>g.act===h)){a.push(`### \u955C ${u.id}\u3000${u.size}\u3000${u.dur} \u79D2`,"",u.desc,"");for(let g of u.lines)a.push(g.who?`> **${g.who}**\uFF1A${g.text}`:`> *\uFF08\u65C1\u767D\uFF09${g.text}*`,"");u.place&&a.push(`*\u5B57\u5361\uFF1A${u.place}*`,""),u.end&&a.push("*\u5B57\u5361\uFF1A\u5B8C*","")}}),a.join(`
`).replace(/\n{3,}/g,`

`)+`
`}var __="\u592A\u7A7A\u897F\u6E38\u8BB0",v_="\u5E08\u9A7C\u5CAD\u4E4B\u6218",mr=[{no:"\u5E8F\u5E55",title:"\u65E0\u661F\u4E4B\u591C"},{no:"\u7B2C\u4E00\u5E55",title:"\u5C0F\u94BB\u98CE"},{no:"\u7B2C\u4E8C\u5E55",title:"\u9634\u9633\u4E8C\u6C14\u74F6"},{no:"\u7B2C\u4E09\u5E55",title:"\u72EE\u8179"},{no:"\u7B2C\u56DB\u5E55",title:"\u5927\u9E4F"},{no:"\u7B2C\u4E94\u5E55",title:"\u7075\u5C71"},{no:"\u5C3E\u58F0",title:"\u516B\u4E07\u5149\u5E74"}],Rh=[["\u5B59\u609F\u7A7A","\u53D6\u7ECF\u8230\u300C\u767D\u9F99\u53F7\u300D\u7684\u62A4\u6CD5\u3002\u706B\u773C\u91D1\u775B\uFF0C\u4E00\u6839\u91D1\u7B8D\u68D2\uFF0C\u4E00\u6735\u7B4B\u6597\u4E91\u3002"],["\u5510\u50E7","\u53D6\u7ECF\u4EBA\uFF0C\u5C45\u4E8E\u8230\u80CC\u7684\u7985\u8231\u3002"],["\u516B\u6212\u3001\u6C99\u50E7","\u53EA\u95FB\u5176\u58F0\uFF0C\u5728\u8230\u6865\u901A\u8BAF\u91CC\u3002"],["\u592A\u767D\u91D1\u661F","\u5929\u5EAD\u4FE1\u4F7F\uFF0C\u4EE5\u5168\u606F\u5F71\u50CF\u73B0\u8EAB\u3002"],["\u5C0F\u94BB\u98CE","\u5DE1\u5C71\u5C0F\u5996\uFF0C\u6572\u6886\u5B50\u7684\u90A3\u4E00\u8258\u5DE1\u903B\u8247\u3002"],["\u9752\u72EE","\u5927\u9B54\u5934\u3002\u4E00\u5F20\u53E3\u662F\u4E00\u5EA7\u5F15\u529B\u9631\u3002\u6587\u6B8A\u83E9\u8428\u7684\u5750\u9A91\u3002"],["\u767D\u8C61","\u4E8C\u9B54\u5934\u3002\u957F\u9F3B\u662F\u4E00\u6761\u7275\u5F15\u5149\u675F\u3002\u666E\u8D24\u83E9\u8428\u7684\u5750\u9A91\u3002"],["\u5927\u9E4F","\u4E09\u9B54\u5934\u3002\u53CC\u7FC5\u4E00\u632F\u4E5D\u4E07\u91CC\u3002\u5982\u6765\u7684\u5A18\u8205\u3002"],["\u5982\u6765","\u7075\u5C71\u4E4B\u4E3B\u3002"]],oi=[{id:"0-1",act:0,dur:6,size:"\u5927\u8FDC\u666F",mood:"void",desc:"\u9ED1\u573A\u3002\u66F2\u7387\u822A\u9053\u7684\u661F\u5149\u88AB\u62C9\u6210\u957F\u7EBF\uFF0C\u9AA4\u7136\u6536\u675F\u3002\u53D6\u7ECF\u8230\u300C\u767D\u9F99\u53F7\u300D\u8DC3\u51FA\u822A\u9053\uFF0C\u9F99\u9996\u7834\u5F00\u771F\u7A7A\uFF0C\u51CF\u901F\u60AC\u505C\u3002",lines:[Ie(1.2,4.2,"","\u53D6\u7ECF\u8DEF\u4E0A\u7B2C\u5341\u56DB\u5E74\u3002\u767D\u9F99\u53F7\u9A76\u5165\u4E00\u7247\u6CA1\u6709\u661F\u661F\u7684\u7A7A\u57DF\u3002")],sfx:[[.1,"whoosh"],[.5,"boom"]]},{id:"0-2",act:0,dur:5,size:"\u8FC7\u80A9",mood:"void",desc:"\u609F\u7A7A\u7ACB\u5728\u9F99\u9996\uFF0C\u62AB\u98CE\u730E\u730E\u3002\u8D8A\u8FC7\u4ED6\u7684\u80A9\u5934\u671B\u53BB\uFF0C\u524D\u65B9\u4E00\u7247\u6F06\u9ED1\uFF0C\u4E00\u9897\u661F\u4E5F\u6CA1\u6709\u3002",lines:[Ie(.6,3.8,"\u516B\u6212","\u7334\u54E5\uFF0C\u524D\u5934\u600E\u4E48\u4E00\u9897\u661F\u90FD\u6CA1\u6709\uFF1F")]},{id:"0-3",act:0,dur:5,size:"\u7279\u5199",mood:"void",desc:"\u609F\u7A7A\u7684\u8138\u3002\u77B3\u5B54\u91CC\u71C3\u8D77\u4E24\u70B9\u91D1\u706B\uFF1A\u706B\u773C\u91D1\u775B\u3002",lines:[Ie(.5,1.9,"\u609F\u7A7A","\u4E0D\u662F\u6CA1\u6709\u661F\u3002"),Ie(2.6,2.2,"\u609F\u7A7A","\u662F\u88AB\u9AA8\u5934\u6321\u4F4F\u4E86\u3002")],sfx:[[1.4,"shimmer"]]},{id:"0-4",act:0,dur:7,size:"\u5927\u5168\u666F",mood:"ridge",place:"\u5E08\u9A7C\u5CAD",desc:"\u91D1\u5149\u4E00\u95EA\uFF0C\u9ED1\u6697\u663E\u5F62\uFF1A\u788E\u8230\u3001\u6B96\u6C11\u8231\u3001\u5DE8\u517D\u7684\u808B\u9AA8\uFF0C\u5806\u6210\u4E00\u9053\u5C71\u5CAD\uFF0C\u7ED5\u7740\u4E00\u9897\u6B7B\u53BB\u7684\u8910\u77EE\u661F\u7F13\u7F13\u65CB\u8F6C\u3002\u767D\u9F99\u53F7\u5728\u5B83\u9762\u524D\u50CF\u4E00\u7C92\u7C73\u3002",lines:[Ie(2,4.4,"","\u65E0\u6570\u6587\u660E\u7684\u9057\u9AA8\uFF0C\u5806\u6210\u4E86\u516B\u767E\u91CC\u5E08\u9A7C\u5CAD\u3002")],sfx:[[0,"boom"],[.2,"bell"]]},{id:"0-5",act:0,dur:8,size:"\u4E2D\u666F",mood:"ridge",desc:"\u592A\u767D\u91D1\u661F\u7684\u5168\u606F\u5F71\u50CF\u5728\u9F99\u9996\u95EA\u70C1\u3001\u7184\u706D\u3002\u609F\u7A7A\u4ECE\u8033\u540E\u62BD\u51FA\u91D1\u7B8D\u68D2\uFF0C\u8FCE\u98CE\u4E00\u6643\u3002",lines:[Ie(.4,3.4,"\u592A\u767D\u91D1\u661F","\u4E09\u4E2A\u9B54\u5934\uFF0C\u56DB\u4E07\u516B\u5343\u5C0F\u5996\u3002\u5927\u5723\uFF0C\u7ED5\u8DEF\u5427\u3002"),Ie(4.6,1,"\u609F\u7A7A","\u7ED5\u8DEF\uFF1F"),Ie(5.7,2.2,"\u609F\u7A7A","\u4FFA\u8001\u5B59\u7684\u5B57\u5178\u91CC\uFF0C\u6CA1\u8FD9\u4E24\u4E2A\u5B57\u3002")],sfx:[[4,"zap"],[4.9,"shimmer"]]},{id:"1-1",act:1,dur:6,size:"\u5168\u666F",mood:"sneak",desc:"\u5CAD\u5916\u3002\u4E00\u961F\u5C0F\u5996\u5DE1\u903B\u8247\u4EAE\u7740\u7EA2\u706F\u7B3C\u5217\u961F\u800C\u8FC7\u3002\u961F\u5C3E\u90A3\u8258\u6572\u7740\u6886\u5B50\uFF1A\u5C0F\u94BB\u98CE\u3002",lines:[Ie(2.6,3.2,"\u5C0F\u94BB\u98CE","\u5927\u738B\u53EB\u6211\u6765\u5DE1\u5C71\uFF0C\u5DE1\u5B8C\u5357\u5C71\u5DE1\u5317\u5C71\u2014\u2014")]},{id:"1-2",act:1,dur:5,size:"\u4E2D\u666F",mood:"sneak",desc:"\u609F\u7A7A\u8E0F\u4E91\u5C3E\u968F\u3002\u637B\u8BC0\uFF0C\u91D1\u5149\u4E00\u95EA\uFF0C\u53D8\u6210\u4E00\u8258\u4E00\u6A21\u4E00\u6837\u7684\u5DE1\u903B\u8247\u3002\u53EA\u662F\u8247\u5C3E\u591A\u51FA\u4E00\u6761\u6536\u4E0D\u4F4F\u7684\u7334\u5C3E\u5DF4\u3002",lines:[Ie(1.3,1,"\u609F\u7A7A","\u53D8\uFF01")],sfx:[[2,"shimmer"]]},{id:"1-3",act:1,dur:5,size:"\u4E2D\u8FD1\u666F",mood:"sneak",desc:"\u4E24\u8247\u5E76\u884C\u3002\u5047\u5DE1\u903B\u8247\u51D1\u8FD1\u5C0F\u94BB\u98CE\u5957\u8BDD\u3002",lines:[Ie(.2,2.5,"\u609F\u7A7A","\u5144\u5F1F\uFF0C\u6211\u65B0\u6765\u7684\u3002\u4E09\u4F4D\u5927\u738B\u90FD\u4EC0\u4E48\u672C\u4E8B\uFF1F"),Ie(2.9,2,"\u5C0F\u94BB\u98CE","\u8FD9\u4F60\u90FD\u4E0D\u77E5\u9053\uFF1F\u542C\u597D\u4E86\uFF01")]},{id:"1-4",act:1,dur:5.5,size:"\u5168\u666F",mood:"intel",intel:{name:"\u9752\u72EE",rank:"\u5927\u9B54\u5934",text:"\u4E00\u5F20\u53E3\uFF0C\u5C31\u662F\u4E00\u5EA7\u5F15\u529B\u9631\u3002\u5F53\u5E74\u4E00\u53E3\u541E\u4E86\u5341\u4E07\u5929\u5175\u7684\u8230\u961F\u3002",level:4},desc:"\u3010\u60C5\u62A5\xB7\u9752\u72EE\u3011\u9752\u72EE\u5F20\u53E3\u3002\u53E3\u4E2D\u6CA1\u6709\u5589\u5499\uFF0C\u53EA\u6709\u4E00\u5EA7\u65CB\u8F6C\u7684\u5F15\u529B\u9631\uFF0C\u56DB\u5468\u7684\u6B8B\u9AB8\u88AB\u4E00\u53E3\u5438\u5C3D\u3002",lines:[Ie(.3,5,"\u5C0F\u94BB\u98CE","\u5927\u5927\u738B\u9752\u72EE\uFF0C\u4E00\u5F20\u53E3\u5C31\u662F\u4E00\u5EA7\u5F15\u529B\u9631\uFF0C\u4E00\u53E3\u541E\u8FC7\u5341\u4E07\u5929\u5175\u3002")],sfx:[[1,"roar"]]},{id:"1-5",act:1,dur:5.5,size:"\u5168\u666F",mood:"intel",intel:{name:"\u767D\u8C61",rank:"\u4E8C\u9B54\u5934",text:"\u957F\u9F3B\u662F\u4E00\u6761\u7275\u5F15\u5149\u675F\u3002\u5377\u4F4F\u4E86\uFF0C\u4FBF\u6323\u4E0D\u8131\u3002",level:4},desc:"\u3010\u60C5\u62A5\xB7\u767D\u8C61\u3011\u767D\u8C61\u7529\u5F00\u957F\u9F3B\uFF0C\u4E00\u9053\u7275\u5F15\u5149\u675F\u626B\u8FC7\uFF0C\u5377\u4F4F\u4E00\u5757\u8230\u58F3\uFF0C\u62D6\u5230\u773C\u524D\u3002",lines:[Ie(.3,5,"\u5C0F\u94BB\u98CE","\u4E8C\u5927\u738B\u767D\u8C61\uFF0C\u9F3B\u5B50\u662F\u4E00\u6761\u7275\u5F15\u5149\u675F\uFF0C\u5377\u4F4F\u4E86\u5C31\u522B\u60F3\u6323\u5F00\u3002")],sfx:[[1.6,"beam"]]},{id:"1-6",act:1,dur:5.5,size:"\u5168\u666F",mood:"intel",intel:{name:"\u5927\u9E4F",rank:"\u4E09\u9B54\u5934",text:"\u53CC\u7FC5\u4E00\u632F\u4E5D\u4E07\u91CC\u3002\u6BD4\u7B4B\u6597\u4E91\u8FD8\u5FEB\u3002",level:5},desc:"\u3010\u60C5\u62A5\xB7\u5927\u9E4F\u3011\u5927\u9E4F\u7ACB\u5728\u9AA8\u5CF0\u9876\u7AEF\uFF0C\u7F13\u7F13\u5F20\u5F00\u91D1\u7FC5\uFF0C\u53EA\u4E00\u6247\uFF0C\u91D1\u7FBD\u5982\u96E8\u3002",lines:[Ie(.3,5,"\u5C0F\u94BB\u98CE","\u4E09\u5927\u738B\u5927\u9E4F\uFF0C\u53CC\u7FC5\u4E00\u632F\u4E5D\u4E07\u91CC\uFF0C\u6BD4\u5B59\u609F\u7A7A\u7684\u7B4B\u6597\u4E91\u8FD8\u5FEB\u3002")],sfx:[[2.9,"whoosh"]]},{id:"1-7",act:1,dur:4.5,size:"\u4E2D\u666F",mood:"sneak",desc:"\u91D1\u5149\u518D\u95EA\uFF0C\u609F\u7A7A\u73B0\u51FA\u539F\u5F62\u3002\u91D1\u7B8D\u68D2\u8F7B\u8F7B\u4E00\u6572\uFF0C\u5C0F\u94BB\u98CE\u7684\u706F\u7B3C\u706D\u4E86\uFF0C\u6253\u7740\u65CB\u513F\u98D8\u8FDC\u3002",lines:[Ie(2.6,1.6,"\u609F\u7A7A","\u591A\u8C22\u3002")],sfx:[[.7,"shimmer"],[1.75,"bonk"]]},{id:"2-1",act:2,dur:6,size:"\u8DDF\u62CD",mood:"battle",desc:"\u609F\u7A7A\u9A7E\u7B4B\u6597\u4E91\u76F4\u6251\u5C71\u95E8\u3002\u5DE8\u517D\u9885\u9AA8\u4E4B\u524D\uFF0C\u4E09\u9B54\u73B0\u8EAB\uFF1A\u9752\u72EE\u5C45\u5DE6\uFF0C\u767D\u8C61\u5C45\u53F3\uFF0C\u5927\u9E4F\u8E1E\u4E8E\u9AA8\u5CF0\u3002",lines:[Ie(2,3.6,"\u609F\u7A7A","\u4E09\u4E2A\u5996\u602A\u542C\u7740\uFF0C\u4F60\u5B59\u5916\u516C\u6765\u4E86\uFF01")],sfx:[[.1,"whoosh"]]},{id:"2-2",act:2,dur:6,size:"\u73AF\u7ED5",mood:"battle",desc:"\u56DB\u4E07\u516B\u5343\u5C0F\u5996\u8702\u62E5\u800C\u4E0A\u3002\u91D1\u7B8D\u68D2\u5316\u4F5C\u4E2D\u5B50\u661F\u94C1\u67F1\uFF0C\u6A2A\u626B\u4E09\u5708\uFF0C\u7EA2\u706F\u7B3C\u6210\u7247\u7184\u706D\u3002",lines:[],sfx:[[1.2,"boom"],[2.7,"boom"],[4.1,"boom"]]},{id:"2-3",act:2,dur:6,size:"\u4EF0\u62CD",mood:"battle",desc:"\u5927\u9E4F\u817E\u7A7A\uFF0C\u722A\u4E2D\u629B\u51FA\u4E00\u53EA\u5B9D\u74F6\u3002\u74F6\u5B50\u8FCE\u98CE\u66B4\u6DA8\uFF0C\u74F6\u53E3\u5012\u6263\uFF0C\u4E00\u9053\u5149\u67F1\u628A\u609F\u7A7A\u5438\u4E86\u8FDB\u53BB\u3002",lines:[Ie(.5,2.4,"\u5927\u9E4F","\u7334\u5B50\uFF0C\u8BF7\u5165\u74F6\u3002")],sfx:[[2.6,"beam"],[5,"whoosh"]]},{id:"2-4",act:2,dur:7,size:"\u4FEF\u62CD",mood:"trapped",desc:"\u74F6\u5185\u3002\u65E0\u58F0\uFF0C\u65E0\u5149\u3002\u609F\u7A7A\u76D8\u817F\u5750\u5728\u4E00\u5E45\u592A\u6781\u56FE\u4E0A\u3002",lines:[Ie(.6,3,"","\u9634\u9633\u4E8C\u6C14\u74F6\uFF1A\u4E00\u5EA7\u6B63\u53CD\u7269\u8D28\u5BF9\u649E\u7684\u78C1\u7EA6\u675F\u56DA\u7B3C\u3002"),Ie(3.9,2.9,"","\u74F6\u4E2D\u4EBA\u53EA\u8981\u5F00\u53E3\uFF0C\u56DB\u58C1\u4FBF\u71C3\u8D77\u6E6E\u706D\u4E4B\u706B\u3002")]},{id:"2-5",act:2,dur:5,size:"\u4E2D\u666F",mood:"trapped",desc:"\u609F\u7A7A\u504F\u8981\u5F00\u53E3\u3002\u8BDD\u97F3\u672A\u843D\uFF0C\u6A59\u706B\u4E0E\u9752\u706B\u81EA\u56DB\u58C1\u6D8C\u51FA\uFF0C\u70E7\u5230\u4E86\u811A\u8E1D\u3002",lines:[Ie(.3,1.5,"\u609F\u7A7A","\u8FD9\u74F6\u5B50\u5012\u51C9\u5FEB\u2014\u2014"),Ie(2.8,1.6,"\u609F\u7A7A","\u54CE\u54DF\uFF01")],sfx:[[1.8,"fire"]]},{id:"2-6",act:2,dur:6,size:"\u7279\u5199",mood:"trapped",desc:"\u609F\u7A7A\u4F38\u624B\u6478\u5411\u8111\u540E\u3002\u4E09\u6839\u6BEB\u6BDB\u4EAE\u4E86\u8D77\u6765\u3002",lines:[Ie(.4,2.3,"","\u4ED6\u6478\u5230\u4E86\u8111\u540E\u4E09\u6839\u6551\u547D\u6BEB\u6BDB\u3002"),Ie(2.9,2.8,"","\u89C2\u97F3\u5728\u86C7\u76D8\u661F\u7CFB\u6240\u8D60\uFF0C\u4ED6\u4ECE\u672A\u7528\u8FC7\u3002")],sfx:[[1,"shimmer"]]},{id:"2-7",act:2,dur:5.5,size:"\u8FD1\u666F",mood:"trapped",desc:"\u4E00\u6839\u5316\u94BB\uFF0C\u4E00\u6839\u5316\u5F13\uFF0C\u4E00\u6839\u5316\u5F26\u3002\u5F13\u94BB\u5728\u78C1\u58C1\u4E0A\u94BB\u51FA\u4E00\u4E2A\u9488\u5C16\u5927\u7684\u5B54\uFF0C\u4E00\u7EBF\u767D\u5149\u5C04\u4E86\u8FDB\u6765\u3002",lines:[Ie(.3,3.4,"","\u4E00\u6839\u5316\u94BB\uFF0C\u4E00\u6839\u5316\u5F13\uFF0C\u4E00\u6839\u5316\u5F26\u3002")],sfx:[[1.6,"drill"],[3.5,"zap"]]},{id:"2-8",act:2,dur:5.5,size:"\u5168\u666F",mood:"silence",desc:"\u74F6\u5916\u3002\u74F6\u8EAB\u722C\u6EE1\u88C2\u7EB9\u3002\u7EA6\u675F\u573A\u5931\u8861\uFF0C\u74F6\u5B50\u70B8\u6210\u4E00\u6735\u65E0\u58F0\u7684\u767D\u82B1\u3002",lines:[Ie(3.2,2.1,"","\u74F6\u5B50\u70B8\u6210\u4E00\u6735\u65E0\u58F0\u7684\u767D\u82B1\u3002")],sfx:[[3,"bell"]]},{id:"2-9",act:2,dur:4.5,size:"\u4EF0\u62CD",mood:"battle",desc:"\u609F\u7A7A\u7AD9\u5728\u6F2B\u5929\u788E\u7247\u4E2D\u95F4\uFF0C\u63B8\u4E86\u63B8\u864E\u76AE\u88D9\u4E0A\u7684\u7070\u3002",lines:[Ie(.5,1.6,"\u609F\u7A7A","\u8FD8\u6709\u4EC0\u4E48\u5B9D\u8D1D\uFF1F"),Ie(2.3,1.9,"\u609F\u7A7A","\u4E00\u5E76\u62FF\u51FA\u6765\uFF01")]},{id:"3-1",act:3,dur:6,size:"\u8FD1\u666F",mood:"battle",desc:"\u9752\u72EE\u5927\u6012\uFF0C\u9B03\u6BDB\u5012\u7AD6\uFF0C\u5DE8\u53E3\u5F20\u5230\u6781\u9650\u3002\u5F15\u529B\u9631\u5168\u5F00\uFF0C\u661F\u5149\u90FD\u88AB\u626F\u5F2F\u3002",lines:[Ie(1.6,3.6,"\u9752\u72EE","\u6211\u4E00\u53E3\u541E\u4E86\u4F60\uFF01")],sfx:[[.2,"roar"]]},{id:"3-2",act:3,dur:6,size:"\u4FA7\u62CD",mood:"battle",desc:"\u609F\u7A7A\u88AB\u5F15\u529B\u626F\u5F97\u8FDE\u7FFB\u8DDF\u5934\u3002\u5FFD\u7136\u8EAB\u5B50\u4E00\u633A\uFF0C\u81EA\u5DF1\u671D\u90A3\u5F20\u5DE8\u53E3\u624E\u4E86\u8FDB\u53BB\u3002\u4E8B\u4EF6\u89C6\u754C\u5408\u62E2\u3002",lines:[Ie(2.6,1.9,"\u609F\u7A7A","\u6B63\u60F3\u8FDB\u53BB\u77A7\u77A7\uFF01")],sfx:[[.2,"whoosh"],[4.85,"boom"]]},{id:"3-3",act:3,dur:6.5,size:"\u4E2D\u666F",mood:"comic",desc:"\u767D\u9F99\u53F7\u3002\u8230\u6865\u7684\u706F\u614C\u4E71\u5730\u95EA\u3002",lines:[Ie(.3,3,"\u516B\u6212","\u5E08\u7236\uFF01\u7334\u54E5\u6CA1\u4E86\uFF01\u54B1\u4EEC\u5206\u884C\u674E\u5427\u2014\u2014"),Ie(3.6,2.6,"\u6C99\u50E7","\u4E8C\u5E08\u5144\uFF0C\u522B\u54ED\u3002\u4F60\u542C\u3002")]},{id:"3-4",act:3,dur:8,size:"\u5168\u666F\u63A8\u4E2D\u666F",mood:"comic",desc:"\u72EE\u8179\u4E4B\u5185\uFF0C\u522B\u6709\u6D1E\u5929\u3002\u808B\u9AA8\u5982\u6881\uFF0C\u5FC3\u810F\u5982\u706F\u3002\u609F\u7A7A\u652F\u8D77\u4E00\u53E3\u9505\uFF0C\u62FF\u7F29\u5C0F\u7684\u91D1\u7B8D\u68D2\u6405\u7740\u6C64\u3002",lines:[Ie(.6,3.3,"\u609F\u7A7A","\u8FD9\u809A\u5B50\u91CC\u5012\u5BBD\u655E\u3002\u4FFA\u8001\u5B59\u6253\u7B97\u5728\u6B64\u8FC7\u51AC\u3002"),Ie(4.3,3.3,"\u609F\u7A7A","\u652F\u53E3\u9505\uFF0C\u628A\u4F60\u7684\u5FC3\u809D\u80BA\u7096\u4E00\u7096\u3002")]},{id:"3-5",act:3,dur:4,size:"\u5168\u666F",mood:"comic",desc:"\u609F\u7A7A\u7FFB\u7B4B\u6597\u3001\u7AD6\u873B\u8713\uFF0C\u53C8\u628A\u91D1\u7B8D\u68D2\u4E00\u7AD6\uFF0C\u5F53\u6491\u6746\u9876\u4F4F\u4E86\u5929\u7075\u76D6\u3002",lines:[],sfx:[[2.05,"boom"]]},{id:"3-6",act:3,dur:4,size:"\u5168\u666F",mood:"comic",desc:"\u5CAD\u4E0A\u3002\u9752\u72EE\u75BC\u5F97\u6EE1\u5730\u6253\u6EDA\uFF0C\u649E\u788E\u4E86\u4E03\u9897\u5C0F\u884C\u661F\u3002",lines:[Ie(.4,3.2,"\u9752\u72EE","\u75BC\uFF01\u75BC\u75BC\u75BC\u2014\u2014")],sfx:[[.7,"boom"],[1.9,"boom"],[3,"boom"]]},{id:"3-7",act:3,dur:6.5,size:"\u4E2D\u666F",mood:"comic",desc:"\u9752\u72EE\u8DB4\u4F0F\u5728\u5730\uFF0C\u4E56\u4E56\u5F20\u5634\u3002\u609F\u7A7A\u9A7E\u4E91\u800C\u51FA\uFF0C\u53C9\u8170\u7ACB\u5728\u5B83\u9F3B\u5C16\u524D\u3002",lines:[Ie(2.6,3.6,"\u9752\u72EE","\u5927\u5723\u9976\u547D\uFF01\u6211\u62AC\u8F7F\uFF0C\u9001\u4F60\u5E08\u7236\u8FC7\u5CAD\uFF01")],sfx:[[1.1,"whoosh"]]},{id:"4-1",act:4,dur:5.5,size:"\u4EF0\u62CD",mood:"chase",desc:"\u9AA8\u5CF0\u4E4B\u5DC5\u3002\u5927\u9E4F\u51B7\u773C\u770B\u7740\u8DEA\u5730\u7684\u5144\u957F\uFF0C\u7F13\u7F13\u5F20\u5F00\u53CC\u7FC5\u3002",lines:[Ie(1.6,3.2,"\u5927\u9E4F","\u5927\u54E5\u964D\u4E86\uFF0C\u6211\u53EF\u6CA1\u964D\u3002")]},{id:"4-2",act:4,dur:5,size:"\u8DDF\u62CD",mood:"chase",desc:"\u609F\u7A7A\u4E00\u4E2A\u7B4B\u6597\u7FFB\u4E0A\u4E91\u5934\uFF0C\u661F\u5149\u88AB\u62C9\u6210\u4E07\u9053\u957F\u7EBF\u3002",lines:[Ie(1.7,2.8,"","\u4E00\u4E2A\u7B4B\u6597\uFF0C\u5341\u4E07\u516B\u5343\u91CC\u3002")],sfx:[[.9,"whoosh"]]},{id:"4-3",act:4,dur:6.5,size:"\u4E2D\u666F",mood:"chase",desc:"\u661F\u7CFB\u8FB9\u7F18\u3002\u609F\u7A7A\u6536\u4F4F\u4E91\u5934\uFF0C\u56DE\u5934\u4E00\u770B\uFF1A\u90A3\u53CC\u91D1\u7FC5\uFF0C\u5DF2\u7ECF\u906E\u4F4F\u4E86\u534A\u8FB9\u661F\u7A7A\u3002",lines:[Ie(3.4,2.4,"\u609F\u7A7A","\u2026\u2026\u8FD9\u4E48\u5FEB\uFF1F")]},{id:"4-4",act:4,dur:8.5,size:"\u8FD1\u666F",mood:"chase",desc:"\u5927\u9E4F\u53EA\u6247\u4E86\u4E24\u4E0B\u7FC5\u8180\u3002\u4E00\u53EA\u5229\u722A\u4ECE\u80CC\u540E\u4F38\u6765\uFF0C\u6263\u4F4F\u4E86\u609F\u7A7A\u7684\u80A9\u8180\u3002",lines:[Ie(5.6,1,"\u5927\u9E4F","\u7334\u5B50\u3002"),Ie(6.7,1.7,"\u5927\u9E4F","\u8FD9\u5B87\u5B99\u91CC\uFF0C\u4F60\u5934\u4E00\u56DE\u8DD1\u4E0D\u8FC7\u522B\u4EBA\u5427\uFF1F")],sfx:[[.4,"whoosh"],[2.9,"whoosh"],[5.3,"boom"]]},{id:"4-5",act:4,dur:6,size:"\u5168\u666F",mood:"chase",desc:"\u5927\u9E4F\u7529\u5F00\u609F\u7A7A\uFF0C\u4FEF\u51B2\u767D\u9F99\u53F7\uFF0C\u4E00\u722A\u6293\u8D70\u4E86\u5510\u50E7\u7684\u7985\u8231\u3002",lines:[Ie(2.9,2.4,"\u5510\u50E7","\u609F\u7A7A\u2014\u2014\uFF01")],sfx:[[1.4,"whoosh"],[2.6,"boom"]]},{id:"4-6",act:4,dur:7,size:"\u5927\u8FDC\u666F",mood:"grief",place:"\u72EE\u9A7C\u56FD",desc:"\u72EE\u9A7C\u56FD\u3002\u4E00\u9897\u88AB\u6574\u4E2A\u5403\u7A7A\u7684\u884C\u661F\uFF0C\u53EA\u5269\u4E00\u5C42\u5E03\u6EE1\u7A9F\u7ABF\u7684\u58F3\uFF0C\u91CC\u9762\u900F\u7740\u7EA2\u5149\u3002",lines:[Ie(2.6,3.8,"","\u6EE1\u57CE\u7684\u5C45\u6C11\uFF0C\u90FD\u662F\u62AB\u7740\u4EBA\u76AE\u7684\u5996\u3002")],sfx:[[.2,"bell"]]},{id:"4-7",act:4,dur:9,size:"\u8FDC\u666F",mood:"grief",desc:"\u609F\u7A7A\u72EC\u81EA\u5750\u5728\u4E00\u5757\u6F02\u6D6E\u7684\u8230\u58F3\u4E0A\uFF0C\u62B1\u7740\u819D\uFF0C\u671B\u7740\u90A3\u9897\u661F\u7403\u3002\u4E00\u6EF4\u6CEA\u6D6E\u4E86\u8D77\u6765\u3002",lines:[Ie(1.6,2.6,"","\u4ED6\u4E0D\u6015\u6253\u4E0D\u8FC7\u8C01\u3002"),Ie(5,3.2,"","\u53EA\u6015\u5230\u5934\u6765\uFF0C\u62A4\u4E0D\u4F4F\u5E08\u7236\u3002")]},{id:"5-1",act:5,dur:5,size:"\u5168\u666F",mood:"rise",desc:"\u609F\u7A7A\u62AC\u624B\u62B9\u4E86\u628A\u8138\uFF0C\u7AD9\u8D77\u8EAB\uFF0C\u4E00\u4E2A\u7B4B\u6597\uFF0C\u5F84\u76F4\u649E\u8FDB\u5929\u9876\u7684\u91D1\u5149\u91CC\u3002",lines:[],sfx:[[2.8,"whoosh"],[4,"bell"]]},{id:"5-2",act:5,dur:7,size:"\u5927\u5168\u666F",mood:"lingshan",desc:"\u7075\u5C71\u3002\u4E91\u6D77\u4E4B\u4E0A\uFF0C\u4F5B\u5149\u5982\u8F6E\u3002\u609F\u7A7A\u5728\u4F5B\u524D\u53EA\u662F\u4E00\u7C92\u5FAE\u5C18\uFF0C\u55D3\u95E8\u5374\u4E0D\u5C0F\u3002",lines:[Ie(2.6,4,"\u609F\u7A7A","\u5982\u6765\uFF01\u4F60\u5BB6\u4EB2\u621A\u5728\u5E08\u9A7C\u5CAD\u5403\u4EBA\uFF0C\u4F60\u7BA1\u662F\u4E0D\u7BA1\uFF01")],sfx:[[.1,"bell"]]},{id:"5-3",act:5,dur:7,size:"\u8FC7\u80A9",mood:"lingshan",desc:"\u8D8A\u8FC7\u609F\u7A7A\u7684\u80A9\u5934\uFF0C\u4EF0\u671B\u5982\u6765\u3002",lines:[Ie(.5,3.4,"\u5982\u6765","\u90A3\u5927\u9E4F\uFF0C\u8BBA\u8D77\u6765\uFF0C\u8FD8\u662F\u6211\u7684\u5A18\u8205\u3002"),Ie(4.4,2.2,"\u609F\u7A7A","\u597D\u54C7\uFF01\u539F\u6765\u662F\u4E00\u5BB6\u4EBA\uFF01")],sfx:[[.3,"bell"]]},{id:"5-4",act:5,dur:6,size:"\u5927\u5168\u666F",mood:"lingshan",desc:"\u4F5B\u5149\u81EA\u5929\u9876\u5782\u843D\uFF0C\u7167\u5F7B\u5E08\u9A7C\u5CAD\u3002\u56DB\u4E07\u516B\u5343\u5C0F\u5996\u4F5C\u9E1F\u517D\u6563\u3002",lines:[Ie(1.2,4,"","\u4F5B\u7956\u6CA1\u6709\u5206\u8FA9\uFF0C\u4EB2\u81EA\u6765\u5230\u4E86\u5E08\u9A7C\u5CAD\u3002")],sfx:[[.1,"bell"]]},{id:"5-5",act:5,dur:7,size:"\u5168\u666F",mood:"lingshan",desc:"\u9752\u83B2\u4E0E\u767D\u83B2\u964D\u4E0B\u3002\u9752\u72EE\u3001\u767D\u8C61\u7F29\u4F5C\u4E24\u70B9\u5149\uFF0C\u5404\u5F52\u83B2\u53F0\u3002",lines:[Ie(2,4.2,"","\u6587\u6B8A\u6536\u4E86\u9752\u72EE\uFF0C\u666E\u8D24\u6536\u4E86\u767D\u8C61\u3002")],sfx:[[3.3,"shimmer"],[4,"shimmer"]]},{id:"5-6",act:5,dur:6,size:"\u8FD1\u666F",mood:"chase",desc:"\u5927\u9E4F\u632F\u7FC5\u75BE\u98DE\uFF0C\u661F\u5149\u6210\u7EBF\u3002\u53EF\u5934\u9876\u90A3\u4E00\u5708\u4F5B\u5149\uFF0C\u600E\u4E48\u4E5F\u7529\u4E0D\u6389\u3002",lines:[Ie(1,3.6,"\u5927\u9E4F","\u8BBA\u5FEB\uFF0C\u4E09\u754C\u4E4B\u5185\u8C01\u8FFD\u5F97\u4E0A\u6211\uFF01")],sfx:[[.1,"whoosh"]]},{id:"5-7",act:5,dur:7.5,size:"\u5927\u8FDC\u666F",mood:"lingshan",desc:"\u955C\u5934\u6025\u901F\u62C9\u8FDC\u3002\u5927\u9E4F\u98DE\u4E86\u90A3\u4E48\u4E45\uFF0C\u539F\u6765\u59CB\u7EC8\u5728\u4E00\u53EA\u5DE8\u638C\u7684\u4E0A\u7A7A\u3002",lines:[Ie(2.6,4.2,"","\u4ED6\u8FD9\u4E00\u4E16\u98DE\u8FC7\u7684\u8DEF\uFF0C\u90FD\u5728\u5982\u6765\u7684\u638C\u5FC3\u91CC\u3002")],sfx:[[1,"bell"]]},{id:"5-8",act:5,dur:8,size:"\u5168\u666F",mood:"lingshan",desc:"\u7075\u5C71\u3002\u5927\u9E4F\u76D8\u65CB\u800C\u4E0B\uFF0C\u6536\u4E86\u53CC\u7FC5\uFF0C\u843D\u5728\u4F5B\u5149\u4E4B\u9876\u3002",lines:[Ie(.5,4,"\u5982\u6765","\u8DDF\u6211\u56DE\u53BB\u3002\u56DB\u5927\u90E8\u6D32\u3001\u65E0\u91CF\u661F\u6D77\uFF0C\u5148\u796D\u4F60\u53E3\u3002"),Ie(5.2,2.4,"","\u5927\u9E4F\u6536\u4E86\u7FC5\uFF0C\u505A\u4E86\u62A4\u6CD5\u3002")],sfx:[[.2,"bell"]]},{id:"6-1",act:6,dur:7.5,size:"\u8DDF\u62CD",mood:"home",desc:"\u7985\u8231\u5F52\u4F4D\u3002\u767D\u9F99\u53F7\u91CD\u65B0\u70B9\u706B\uFF0C\u7A7F\u8FC7\u7A7A\u8361\u8361\u7684\u5E08\u9A7C\u5CAD\u3002\u6B8B\u9AB8\u4ECD\u5728\u7F13\u7F13\u65CB\u8F6C\uFF0C\u53EA\u662F\u518D\u6CA1\u6709\u6886\u5B50\u58F0\u3002",lines:[Ie(2.6,4.2,"","\u5E08\u9A7C\u5CAD\u4E0A\uFF0C\u518D\u6CA1\u6709\u6886\u5B50\u58F0\u3002")],sfx:[[2.2,"whoosh"]]},{id:"6-2",act:6,dur:5.5,size:"\u8FD1\u666F",mood:"home",desc:"\u609F\u7A7A\u6795\u7740\u80F3\u818A\u8EBA\u5728\u9F99\u9996\uFF0C\u8DF7\u7740\u4E8C\u90CE\u817F\u770B\u661F\u661F\u3002",lines:[Ie(1,3.4,"\u516B\u6212","\u7334\u54E5\uFF0C\u4F60\u5F53\u65F6\u2026\u2026\u771F\u54ED\u5566\uFF1F")]},{id:"6-3",act:6,dur:6.5,size:"\u4E2D\u666F",mood:"home",desc:"\u91D1\u7B8D\u68D2\u5F80\u540E\u4E00\u4F38\uFF0C\u5728\u8230\u6865\u4E0A\u8F7B\u8F7B\u6572\u4E86\u4E00\u4E0B\u3002\u549A\u3002",lines:[Ie(2,1.6,"\u609F\u7A7A","\u5446\u5B50\uFF0C\u770B\u8DEF\u3002"),Ie(3.9,2.2,"\u609F\u7A7A","\u524D\u5934\u8FD8\u6709\u516B\u4E07\u5149\u5E74\u3002")],sfx:[[1.3,"bonk"]]},{id:"6-4",act:6,dur:10,size:"\u5927\u8FDC\u666F",mood:"home",end:!0,desc:"\u767D\u9F99\u53F7\u9A76\u5411\u661F\u6D77\u6DF1\u5904\uFF0C\u8D8A\u6765\u8D8A\u5C0F\uFF0C\u7EC8\u4E8E\u6210\u4E86\u7FA4\u661F\u91CC\u7684\u4E00\u9897\u3002",lines:[]}],{TOTAL:_n,shotAt:xs}=_f(mr,oi),yf=()=>vf({TITLE:__,SUBTITLE:v_,FORM:"\u4E00\u51FA\u4E03\u573A\uFF08\u5E8F\u5E55\u3001\u4E94\u5E55\u3001\u5C3E\u58F0\uFF09",CAST:Rh,ACTS:mr,SHOTS:oi,TOTAL:_n});var G=(i,e,t,n)=>ee(i.x+e,i.y+t,i.z+n),Ch=(i,e,t,n)=>ee((1-n)*(1-n)*i.x+2*(1-n)*n*e.x+n*n*t.x,(1-n)*(1-n)*i.y+2*(1-n)*n*e.y+n*n*t.y,(1-n)*(1-n)*i.z+2*(1-n)*n*e.z+n*n*t.z);function ai(i,e,t){if(t<=0)return i;if(t>=1)return e;let n={};for(let s of["armL","armR","legL","legR","head","torso"]){let r=i[s]||(s[0]==="a"?[.05,.18,.25]:s[0]==="l"?[0,.06,0,0]:[0,0,0]),o=e[s]||(s[0]==="a"?[.05,.18,.25]:s[0]==="l"?[0,.06,0,0]:[0,0,0]);n[s]=[0,1,2,3].map(a=>cr(r[a]||0,o[a]||0,t))}return n.staff=t<.5?i.staff:e.staff,n}function Mf(i,e,t,n){let s={flash:0,flashColor:"#ffffff",fov:42,bloom:.8},r=new P,o=0,a=null,c={W:i,out:s,only(...h){for(let u of h)i.groups[u].visible=!0},cam(h,u,g=42,f=0){e.position.copy(h),e.up.set(0,1,0),e.lookAt(u),f&&e.rotateZ(f),s.fov=g},shake(h){h<=0||(e.position.x+=(Math.sin(o*37.1)+Math.sin(o*23.3))*.12*h,e.position.y+=(Math.sin(o*41.7)+Math.sin(o*19.9))*.12*h,e.rotateZ(Math.sin(o*29.3)*.006*h))},look(h={}){let u={...n,...h},g=typeof u.neb=="string"?t[u.neb]:u.neb,f=i.sky.material.uniforms;f.uA.value.set(g[0]),f.uB.value.set(g[1]),f.uK.value=u.nebK??g[2],i.stars.material.uniforms.uFade.value=u.stars,i.key.color.set(u.key[0]),i.key.intensity=u.key[1]*.8,i.rim.color.set(u.rim[0]),i.rim.intensity=u.rim[1],i.hemi.intensity=u.hemi,s.bloom=u.bloom,a=u.keyDir||null},flash(h,u="#ffffff"){h>s.flash&&(s.flash=h,s.flashColor=u)},speed(h,u,g=50,f="#cfe0ff",m=320){let x=i.groups.speed;x.visible=u>.01;let M=x.material.uniforms;M.uAlpha.value=u,M.uLen.value=g,M.uColor.value.set(f),M.uSpeed.value=m,c._speedDir=h},put(h,u,g=0,f){let m=h.g||h;return m.position.copy(u),m.rotation.set(0,g,0),f!==void 0&&m.scale.setScalar(f),m.visible=!0,m},wl(h,u,g){return i.wk.g.updateMatrixWorld(!0),i.wk.g.localToWorld(ee(h,u,g))},onCloud(h,u,g,f,m=0){c.put(i.wk,h,u),i.wk.pose(g,f),c.put(i.cloud,G(h,0,-1.02,0),u),i.cloud.st.trail=m},light(h,u,g,f){h.position.copy(u),h.color.set(g),h.intensity=f},face(h,u){(h.g||h).lookAt(u)}};return{c,out:s,begin(h){o=h,s.flash=0},finish(){let h=e.quaternion,u=ee(1,0,0).applyQuaternion(h),g=ee(0,1,0).applyQuaternion(h),f=ee(0,0,1).applyQuaternion(h),m=a||u.clone().multiplyScalar(.55).addScaledVector(g,.7).addScaledVector(f,.6);i.key.target.position.copy(e.position).addScaledVector(f,-50),i.key.position.copy(i.key.target.position).addScaledVector(m,100),i.rim.target.position.copy(i.key.target.position),i.rim.position.copy(i.rim.target.position).addScaledVector(u,-55).addScaledVector(g,35).addScaledVector(f,-100),i.stars.position.copy(e.position),i.sky.position.copy(e.position);let x=i.groups.speed;x.visible&&(x.position.copy(e.position),x.lookAt(r.copy(e.position).sub(c._speedDir))),i.tick(o)}}}var{A:li,SHIP0:Sf,WM:Tn,W2:Qt,LION0:gr,ELE0:Ii,PENG0:vn,LC:wn,VIN:Lt,BELLY:yn,PLANET:Ao,GRIEF:Zn,LING:ci,HAND:jl}=gs,y_={void:["#1a2a6c","#4a1d6a",.5],ridge:["#5a1a14","#3a1d5a",.55],dark:["#000000","#000000",0],chase:["#1b2f7a","#6a3fb0",.8],red:["#5a0d0d","#2a1030",.6],gold:["#a8701a","#e2b657",.95],home:["#124a5a","#a8701a",.8]},M_={neb:"ridge",nebK:null,stars:.9,key:["#fff1dc",2.4],rim:["#ff6a3a",1.6],hemi:.4,bloom:.65};function Ph(i,e){let t=Mf(i,e,y_,M_),{c:n,out:s,finish:r}=t,o=new Nn,a=new P,c=new P(1,0,0),h=0;Object.assign(n,{ship(l=Sf,d=Math.PI){let p=n.put(i.ship,l,d);return p.updateMatrixWorld(!0),p},sl(l,d,p){return i.ship.g.localToWorld(ee(l,d,p))},rideBow(l=Ke.stand,d){let p=i.wk.g;p.visible=!0,p.position.copy(i.ship.g.localToWorld(i.ship.bow.clone())),p.quaternion.copy(i.ship.g.quaternion),p.scale.setScalar(1),i.wk.pose(l,d),p.updateMatrixWorld(!0)},pod(l){n.put(i.pod,l)}});let u=n.onCloud;n.onCloud=(l,d,p=Ke.fly,_,y=0)=>u(l,d,p,_,y);let g=(l,d,p="idle")=>{i.groups.imps.visible=!0,i.imps.set((_,y)=>{let S=$i(_),E=$i(_+50),v=$i(_+99),b=_*2.399+d*(.15+S*.3)*(_%2?1:-1);if(p==="flee"){let R=26+S*70+d*46*(.5+E),N=ee(Math.cos(b),(E-.4)*.8,Math.sin(b));y.position.copy(l).addScaledVector(N,R),y.lookAt(a.copy(y.position).add(N));return}let C=34+S*90;y.position.set(l.x+Math.cos(b)*C,l.y+(E-.45)*60+Math.sin(d*2+_)*1.5,l.z+Math.sin(b)*C*.6+10),y.rotation.y=-b+(_%2?0:Math.PI),y.scale.setScalar(.8+v*.7)})},f=l=>{n.put(i.lion,gr,.12,22),n.put(i.ele,Ii,-.12,20),n.put(i.peng,vn),i.lion.g.position.y+=Math.sin(l*.9)*1.5,i.ele.g.position.y+=Math.sin(l*.8+1)*1.5},m=()=>(i.lion.g.updateMatrixWorld(!0),i.lion.u.localToWorld(i.lion.mouth.clone())),x={"0-1"(l,d){n.look({neb:"void",rim:["#6aa8ff",1.4]});let p=900+2600*Math.pow(1-Ge(l,0,4.4),3);n.ship(ee(0,100,p)),i.ship.st.thrust=1.6*(1-d)+.2,n.rideBow(),n.speed(ee(0,0,-1),1-Ge(l,.4,2.4),80),n.flash(Tt(l,.15,1.3,.3)*.55,"#bcd8ff"),n.cam(ee(44,113,842),ee(0,101,p-8),44),n.shake(.5*(1-d))},"0-2"(l,d){n.look({neb:"void",nebK:.06,stars:.02,rim:["#ff5a2a",1],key:["#dfe8ff",1.7]}),n.ship(),n.rideBow(),n.cam(n.sl(...ze(ee(-1.9,4.5,12.2),ee(-1.4,4.1,13.5),$e(d)).toArray()),n.sl(.9,3.5,40),40)},"0-3"(l,d){let p=qe(l,1.3,2.8);n.look({neb:"void",nebK:.15,stars:.12,key:["#ffe2b0",1.5+p*.5],rim:["#ff5a2a",1.2]}),n.ship(),n.rideBow(Ke.stand,{head:[.05,0,0]}),i.wk.st.eye=p*(.85+.15*Math.sin(l*9)),n.cam(n.wl(...ze(ee(.8,1.42,3.4),ee(.52,1.34,2.5),$e(d)).toArray()),n.wl(0,1.22,0),30),n.flash(Ge(l,4.5,5)*.9,"#ffd070")},"0-4"(l,d){n.look({neb:"ridge"}),n.only("ridge"),n.ship(),n.rideBow(),n.flash(1-Ge(l,0,.9),"#ffd070"),n.cam(ze(ee(36,142,992),ee(125,255,1125),$e(d)),ee(0,35,150),34)},"0-5"(l,d){n.look({neb:"ridge"}),n.only("ridge"),n.ship();let p=qe(l,4.5,5.3),_=qe(l,5.9,6.6),y=.12+.88*Ri(Ge(l,4.7,5.5))+.7*qe(l,6.4,7.6),S={armL:[.1,.3,.4],armR:[2.5,.35,.5],head:[-.1,0,0],legL:[.05,.14,0],legR:[-.05,.14,0],staff:{pos:[-.62,1.75,.2],rot:[.25,0,-.3],len:y}},E={...Ke.point,staff:{pos:[-.5,.78,.6+y*1.2],rot:[1.5,0,0],len:y,thick:1+_*.4}},v={...Ke.bare,head:[-.12,0,0]};n.rideBow(ai(ai(v,S,p),E,_)),n.put(i.holo,n.sl(.15,3.95,18.9)),i.holo.g.quaternion.copy(i.ship.g.quaternion),i.holo.st.on=1-Ge(l,3.9,4.3),n.flash(Tt(l,4.7,5.3,.15)*.25,"#ffd070"),n.cam(n.sl(...ze(ee(-5.6,3.8,21.8),ee(-4.6,3.6,20.5),$e(d)).toArray()),n.sl(.1,3.6,17.7),36)},"1-1"(l,d){n.look({neb:"ridge"}),n.only("ridge","imps");let p=ee(-205,104,455),_=l*6;i.imps.set((S,E)=>{if(S>=8)return!1;E.position.set(p.x+_-S*6+14,p.y+Math.sin(S*1.3+l*1.5)*.5,p.z-S%2*2.4),E.rotation.y=Math.PI/2,E.scale.setScalar(1.5)});let y=p.x+_-35;n.put(i.xzf,ee(y,p.y+Math.sin(l*1.7)*.3,p.z+.8),Math.PI/2),i.xzf.st.clap=l*2%1<.22?1:0,n.cam(ee(-233+_*.55,105.5,468.5),ee(y+5.5,p.y+.5,p.z),40)},"1-2"(l,d){n.look({neb:"ridge"}),n.only("ridge","imps");let p=ee(-262+l*5,104.5,461),_=2.05;if(i.imps.set((y,S)=>{if(y>=8)return!1;S.position.set(p.x+78-y*6,104+Math.sin(y*1.3+l*1.5)*.5,455-y%2*2.4),S.rotation.y=Math.PI/2,S.scale.setScalar(1.5)}),n.put(i.xzf,G(p,30,-.4,-5),Math.PI/2),l<_)n.onCloud(p,Math.PI/2,{armR:[2.5,.25,2.1],armL:[.3,.3,.7],legL:[.2,.15,.3],legR:[-.1,.15,.1],head:[-.1,0,0]});else{let y=Ci(Ge(l,3.3,5))*34;n.put(i.fake,G(p,y,Math.sin(l*4)*.2,0),Math.PI/2),i.fake.g.rotation.z=Math.sin(l*6)*.12*(1-Ge(l,2.1,3.4)),i.fake.g.scale.setScalar(.6+.4*Ri(Ge(l,_,_+.4)))}i.fx.gold.set((l-_+.1)/1,p,6,.1),n.flash(Tt(l,_-.1,_+.5,.12)*.55,"#ffd070"),n.cam(G(p,3.8,1.1,7.2),G(p,1,.3,0),36)},"1-3"(l,d){n.look({neb:"ridge"}),n.only("ridge");let p=ee(-200+l*5,104,455);n.put(i.xzf,G(p,0,Math.sin(l*1.7)*.3,0),Math.PI/2),n.put(i.fake,G(p,-1.4+qe(l,0,1.2)*.8,.3+Math.sin(l*2.1+1)*.3,6-qe(l,0,1.5)*1.2),Math.PI/2+.14),i.fake.g.rotation.z=.12,i.fake.st.lamp=l>.2&&l<2.7?1+.5*Math.sin(l*22):1,i.xzf.st.lamp=l>2.9&&l<4.9?1+.5*Math.sin(l*22):1,i.xzf.st.clap=l>2.9&&l*3%1<.3?1:0,n.cam(G(p,8.2,1.5,9.2),G(p,0,.2,3),34)},"1-4"(l,d){n.look({neb:"ridge",rim:["#3ad0ff",2.2]}),n.only("ridge"),n.put(i.lion,gr,.22,22);let p=qe(l,.8,2.3);Object.assign(i.lion.st,{jaw:.1+.86*p,disc:qe(l,1.2,2.6)*1.4,mane:1+.2*p+.03*Math.sin(l*30)*p});let _=m();i.fx.suck.forEach((y,S)=>y.set(p>.4?1-(l*.5+S*.5)%1:0,_,90)),n.cam(ze(G(gr,36,-15,104),G(gr,25,-10,86),$e(d)),G(gr,-24,-5,8),40),n.shake(.3*p)},"1-5"(l,d){n.look({neb:"ridge",rim:["#7ff3ff",1.8]}),n.only("ridge"),n.put(i.ele,Ii,-.22,20),Object.assign(i.ele.st,{reach:qe(l,.5,1.9),beam:qe(l,1.5,2.1),beamLen:3.2}),i.ele.tick(h),i.ele.g.updateMatrixWorld(!0);let p=3-2*qe(l,2.2,4.8);n.put(i.slab,i.ele.tip.localToWorld(ee(0,-p,0)),0,.8),i.slab.g.rotation.set(l*.9,l*.6,.4),n.cam(ze(G(Ii,-36,-18,108),G(Ii,-24,-13,90),$e(d)),G(Ii,-26,-12,10),40)},"1-6"(l,d){n.look({neb:"ridge",rim:["#ffb040",2.4]}),n.only("ridge"),n.put(i.peng,vn,.2);let p=Tt(l,2.7,4.7,.5);Object.assign(i.peng.st,{fold:1-qe(l,.4,2),phase:Math.PI/2+Math.max(0,l-2.9)*4.6,amp:.1+.7*p,lift:.15}),i.fx.gold.set((l-3.25)/1.8,vn,90,.9),n.cam(ze(G(vn,-27,-23,86),G(vn,-19,-16,72),$e(d)),G(vn,-19,1,0),44)},"1-7"(l,d){n.look({neb:"ridge"}),n.only("ridge");let p=ee(-140,104,455),_=1.75,y=G(p,-1.6,.6,.4),S=Math.max(0,l-_);if(n.put(i.xzf,G(p,2+S*2.6,-S*S*1.7,S*1.1),Math.PI/2),i.xzf.g.rotation.z=S*5,i.xzf.g.rotation.x=S*3,i.xzf.st.lamp=1-Ge(l,_,_+.15),l<.75)n.put(i.fake,G(p,-1.6,.3,.4),Math.PI/2);else{let E=Ci(Ge(l,1.3,_)),v=qe(l,2.2,2.8),b={armL:[-.35,.85,1.7],armR:[2.7-1.5*E,.2,.3],legL:[.2,.2,.2],legR:[-.2,.2,0],torso:[.25*E,0,0],staff:{pos:[-.45,1.5-.6*E,.3+1.2*E],rot:[-.4+1.9*E,0,0],len:1.2}};n.onCloud(y,Math.PI/2,ai(b,Ke.akimbo,v))}i.fx.gold.set((l-.65)/1,y,5,.1),n.flash(Tt(l,.6,1.2,.12)*.5,"#ffd070"),n.cam(G(p,-4.4,1.3,7.8),G(p,.4,.6,0),34),n.shake(Tt(l,_,_+.4,.1)*.5)},"2-1"(l,d){n.look({neb:"ridge"}),n.only("ridge"),f(l),i.lion.st.jaw=.3+.25*Math.sin(l*3),i.lion.st.disc=.4,Object.assign(i.peng.st,{phase:l*2,amp:.22}),g(li,l);let p=ze(ee(0,104,850),ee(0,111,580),Yl(d));n.onCloud(p,Math.PI,Ke.fly,null,7),n.speed(ee(0,0,-1),.5,40),n.cam(G(p,5.5,2.7,10.5),G(p,-1,3.4,-60),50),n.shake(.2)},"2-2"(l,d){n.look({neb:"ridge"}),n.only("ridge","imps"),f(l);let p=[1.2,2.7,4.1];n.put(i.wk,Tn,l*5.4),i.wk.pose(Ke.arms,{staff:{pos:[0,.78,.1],rot:[0,0,Math.PI/2],len:4.6,thick:2}}),i.imps.set((y,S)=>{let E=$i(y),v=$i(y+50),b=p[y%3]+$i(y+3)*.45;if($i(y+9)<.88&&l>b)return!1;let C=y*2.399+l*(.5+E*.6)*(y%2?1:-1),R=Math.max(9,16+E*46-l*2.2);S.position.set(Tn.x+Math.cos(C)*R,Tn.y+(v-.5)*18+Math.sin(l*3+y)*1.2,Tn.z+Math.sin(C)*R),S.lookAt(Tn)}),p.forEach((y,S)=>{let E=S*2.2+.5;i.fx.red[S].set((l-y)/1.4,G(Tn,Math.cos(E)*14,(S-1)*3,Math.sin(E)*14),30,.5),n.flash(Tt(l,y,y+.5,.1)*.3,"#ffb060")});let _=.5+l*.42;n.cam(G(Tn,Math.sin(_)*10.5,3.2+Math.sin(l)*1.2,Math.cos(_)*10.5),G(Tn,0,.9,0),56),n.shake(p.reduce((y,S)=>Math.max(y,Tt(l,S,S+.5,.1)),0)*.8)},"2-3"(l,d){n.look({neb:"ridge",rim:["#8fd8ff",1.8]}),n.only("ridge"),f(l);let p=ee(0,172,506);n.put(i.peng,p),i.peng.g.rotation.x=.35,Object.assign(i.peng.st,{phase:l*5,amp:.45,talon:.6});let _=qe(l,1,2.6),y=G(Qt,0,8.4,0),S=n.put(i.vase,ze(G(p,0,-6,2),y,_),0,cr(.22,1.8,_));S.rotation.x=Math.PI*_,S.rotation.z=(1-_)*2,i.vase.beam.visible=l>2.5,i.vase.beam.material.uniforms.uK.value=1.3*qe(l,2.5,3)*(.85+.15*Math.sin(l*40));let E=Ci(Ge(l,3.3,5.3));l<5.3&&(n.put(i.wk,G(Tn,0,17.2*E,0),Math.PI+E*14,1-.82*E),i.wk.pose(E>0?Ke.up:Ke.stand,E>0?{flip:Math.sin(l*9)*.4}:{head:[-.55,0,0]})),n.flash(Ge(l,5.2,6)*1,"#ffffff"),n.cam(ze(G(Tn,-13,-5.5,21),G(Tn,-10,-4.6,17),$e(d)),ze(G(Tn,0,10,0),G(Tn,0,15,0),$e(d)),52)},"2-4"(l,d){n.look({neb:"dark",stars:0,key:["#9fb8ff",1],rim:["#4060ff",.5],hemi:.14}),n.only("vin"),n.put(i.wk,G(Lt,0,.42,0)),i.wk.pose(Ke.sit),i.wk.st.wind=0,n.light(i.pl1,G(Lt,0,9,0),"#aab8ff",46),n.flash(1-Ge(l,0,1.2),"#ffffff"),n.cam(ze(G(Lt,0,20,.8),G(Lt,0,8.5,7.8),$e(d)),G(Lt,0,1,0),44)},"2-5"(l,d){let p=qe(l,1.7,3.3),_=.8+.2*Math.sin(l*31);if(n.look({neb:"dark",stars:0,key:["#ffd0a0",.9+p*.8],rim:["#40c0ff",.5+p*1.4],hemi:.14}),n.only("vin"),i.vin.flames.mat.uniforms.uLevel.value=p,i.vin.wallMat.uniforms.uGlow.value=p,l<2.3)n.put(i.wk,G(Lt,0,.42,0)),i.wk.pose(Ke.sit,{head:[-.2,Math.sin(l*2)*.4,0]});else{let y=Math.sin((l-2.3)*9);n.put(i.wk,G(Lt,0,.94+Math.abs(y)*.5,0),Math.sin(l*5)*.4),i.wk.pose(Ke.arms,{legL:[Math.max(0,y)*1.3,.2,Math.max(0,y)*1.6],legR:[Math.max(0,-y)*1.3,.2,Math.max(0,-y)*1.6],armL:[.6,1.2+y*.3,.9],armR:[.6,1.2-y*.3,.9]})}i.wk.st.wind=.3,n.light(i.pl1,G(Lt,6,2.5,0),"#ff8a30",90*p*_),n.light(i.pl2,G(Lt,-6,2.5,0),"#30b0ff",90*p*_),n.cam(ze(G(Lt,3.7,2.1,6.7),G(Lt,2.9,2,5.7),$e(d)),G(Lt,0,1.4,0),40),n.shake(.12*p)},"2-6"(l,d){let p=.8+.2*Math.sin(l*31);n.look({neb:"dark",stars:0,key:["#ffd0a0",1.4],rim:["#40c0ff",1.8],hemi:.16}),n.only("vin"),i.vin.flames.mat.uniforms.uLevel.value=1,i.vin.wallMat.uniforms.uGlow.value=1,n.put(i.wk,G(Lt,0,.94,0));let _=qe(l,.3,1.3);i.wk.pose(Ke.bare,{armR:[.1+2.75*_,.28+.3*_,.35+2*_],head:[.22*_,0,0]}),i.wk.st.hairs=qe(l,1,3),i.wk.st.wind=.3,n.light(i.pl1,G(Lt,6,2.5,0),"#ff8a30",90*p),n.light(i.pl2,G(Lt,-6,2.5,0),"#30b0ff",90*p),n.cam(ze(G(Lt,-1.8,2.6,-3.5),G(Lt,-1.2,2.5,-2.7),$e(d)),G(Lt,0,2.16,0),30)},"2-7"(l,d){let p=.8+.2*Math.sin(l*31),_=Ge(l,3.5,4);n.look({neb:"dark",stars:0,key:["#ffd0a0",1.4],rim:["#40c0ff",1.6],hemi:.16}),n.only("vin"),i.vin.flames.mat.uniforms.uLevel.value=1,i.vin.wallMat.uniforms.uGlow.value=1,n.put(i.wk,G(Lt,3.4,.94,0),Math.PI/2),i.wk.pose(Ke.bare,{armL:[1.4,-.1,.25],armR:[1.4,-.1,.25],torso:[.22,0,0],legL:[.4,.15,.4],legR:[-.3,.15,.1]}),i.wk.st.wind=.3;let{drill:y,bit:S,bow:E,ray:v,sparks:b}=i.vin,C=1.72;y.visible=!0,y.position.set(5.3+3.2*qe(l,.3,1.6),C,0),S.rotation.x=l*34,E.rotation.x=Math.PI/2,E.position.set(-.3,0,Math.sin(l*15)*.42),b.set(l>1.6&&l<3.8?(l-1.6)*2.4%1:0,ee(8.9,C,0),2.4),v.visible=_>0;let R=15*Ri(Ge(l,3.5,4.3));v.scale.set(1+_,Math.max(.01,R),1+_),v.position.set(9-R/2,C,0),n.light(i.pl1,G(Lt,7.5,C,0),"#ffffff",60*p*(1-_)+90*_),n.light(i.pl2,G(Lt,-6,2.5,0),"#30b0ff",90*p),n.flash(Ge(l,4.9,5.5)*.9,"#ffffff"),n.cam(ze(G(Lt,1,2.7,5.4),G(Lt,2.4,2.3,4.2),$e(d)),G(Lt,6.4,1.85,0),40),n.shake(Tt(l,1.6,3.8,.2)*.1)},"2-8"(l,d){n.look({neb:"ridge"}),n.only("ridge"),f(l);let p=2.2,_=Ri(Ge(l,p,p+1.4)),y=ee(0,172+22*_,506-44*_);n.put(i.peng,y),i.peng.g.rotation.x=.3-.5*_,Object.assign(i.peng.st,{phase:l*5,amp:.45}),i.lion.g.position.z-=14*_,i.ele.g.position.z-=14*_,i.lion.st.eye=1-.6*_;let S=G(Qt,0,8.4,0);if(l<p){let b=Ge(l,.8,p)*.25,C=n.put(i.vase,G(S,Math.sin(l*61)*b,Math.sin(l*47)*b,0),0,1.8);C.rotation.x=Math.PI,i.vase.mat.uniforms.uCrack.value=Ge(l,.2,p-.05)}else n.put(i.wk,Qt,Math.PI);let E=ze(G(Qt,10,3,62),G(Qt,5,6,84),$e(d));i.fx.flower.set((l-p)/3.6,Qt,31,1.7),i.fx.flower.obj.lookAt(E),i.fx.shards.set((l-p)/5,Qt,48,1);let v=i.fx.shell;v.visible=l>p&&l<p+1.9,v.position.copy(Qt),v.scale.setScalar(1+44*_),v.material.uniforms.uAlpha.value=1-Ge(l,p+.2,p+1.9),n.flash(l>p?1-Ge(l,p+.08,p+.95):0,"#ffffff"),n.cam(E,G(Qt,0,5,0),46),n.shake(Ge(l,1,p)*.25+Tt(l,p,p+1.2,.1)*.9)},"2-9"(l,d){n.look({neb:"void",nebK:.7,key:["#fff6e6",2.6],rim:["#ffffff",2.6]});let p=qe(l,1.7,2.4),_={...Ke.stand,armL:[.25+.3*Math.sin(l*13),.4,.55],head:[.3,.2,0]};n.put(i.wk,Qt,Math.PI-.25),i.wk.pose(ai(_,Ke.point,p)),i.fx.shards.set((3.3+l)/5,Qt,48,1),i.fx.flower.set(.9+l*.03,Qt,31,.5),n.cam(ze(G(Qt,2.7,-1.1,-4.7),G(Qt,2,-.95,-3.8),$e(d)),G(Qt,0,.5,0),40)},"3-1"(l,d){n.look({neb:"ridge",rim:["#3ad0ff",2.4]}),n.only("ridge"),n.put(i.ele,G(Ii,34,0,-24),-.2,20),n.put(i.peng,vn);let p=Ri(Ge(l,.3,1.4));n.put(i.lion,wn,0,22),i.lion.g.rotation.z=Math.sin(l*40)*.012*p,Object.assign(i.lion.st,{jaw:.15+.83*p,disc:1.6*p,mane:1+.35*p+.04*Math.sin(l*34)});let _=m();i.fx.suck.forEach((y,S)=>y.set(1-(l*.7+S*.5)%1,_,100)),n.cam(ze(G(wn,10,-9,76),G(wn,5,-7,54),$e(d)),G(wn,0,-5,12),44),n.shake(.6*p)},"3-2"(l,d){n.look({neb:"ridge",rim:["#3ad0ff",2.2]}),n.only("ridge"),n.put(i.lion,wn,0,22);let p=Ge(l,4.7,4.92);Object.assign(i.lion.st,{jaw:.98*(1-p)+.02,disc:1.6*(1-p),mane:1.3});let _=m(),y=Ci(Ge(l,.2,4.6)),S=qe(l,2.5,3.1);if(i.fx.suck.forEach((b,C)=>b.set(p<1?1-(l*.7+C*.5)%1:0,_,100)),l<4.62){let b=ze(Qt,_,y);b.x+=Math.sin(l*3)*5*(1-y),b.y+=Math.cos(l*2.3)*3*(1-y),n.put(i.wk,b,0,1-.55*y).lookAt(_),i.wk.pose(ai(Ke.arms,{...Ke.up,torso:[1.45,0,0],staff:{pos:[-.3,1.9,.3],rot:[0,0,0]}},S),{flip:(1-S)*l*7})}n.flash(Ge(l,4.72,4.92),"#000000");let E=_.clone().sub(Qt).normalize(),v=ze(Qt,_,Math.min(y,.9));v.addScaledVector(E,-(7.5-3*y)).add(ee(2.8*(1-y*.7),1.9*(1-y*.5),0)),n.cam(v,ze(v,_,.999),50),n.shake(.25+y*.6)},"3-3"(l,d){n.look({neb:"void",rim:["#ff6a3a",1.2]});let p=n.ship();p.rotation.z=Math.sin(l*7)*.02,p.updateMatrixWorld(!0),n.flash(1-Ge(l,.1,.8),"#000000"),n.pod(n.sl(...i.ship.dock.toArray()));let _=l>.3&&l<3.3||l>3.6&&l<6.2;i.ship.st.eye=_?1+.7*Math.sin(l*(l<3.4?26:12)):1,n.cam(n.sl(...ze(ee(-10.5,6.2,29.5),ee(-8.5,5.4,26.5),$e(d)).toArray()),n.sl(0,2.5,13),40)},"3-4"(l,d){let p=Math.pow(.5+.5*Math.sin(h*5.2),6),_=.8+.2*Math.sin(l*29);n.look({neb:"dark",stars:0,key:["#ff9a6a",.9],rim:["#ff2a2a",1.3],hemi:.3}),n.only("belly"),n.put(i.wk,G(yn,-2.35,-2.2,.2),Math.PI/2),i.wk.pose(Ke.sit,{armR:[1.2,.05,.45],head:[.1,Math.sin(l*.8)*.3,0],staff:{pos:[-.3+Math.sin(l*3)*.12,1.32,1.55+Math.cos(l*3)*.12],rot:[1.95,0,.1],len:.5}}),i.wk.st.wind=.15,n.light(i.pl1,G(yn,0,-2.4,.6),"#ff8a30",30*_),n.light(i.pl2,G(yn,6,5,-6),"#ff2020",60+140*p),n.cam(ze(G(yn,8.5,2.6,13),G(yn,3.9,0,6.6),$e(d)),ze(G(yn,1,1.5,-3),G(yn,-1,-1.1,0),$e(d)),44)},"3-5"(l,d){let p=Ri(Ge(l,1.6,2.1)),_=Tt(l,2.03,3,.12),y=.8+.2*Math.sin(l*29);if(n.look({neb:"dark",stars:0,key:["#ff9a6a",1+_],rim:["#ff2a2a",1.3],hemi:.3}),n.only("belly"),i.belly.caveMat.uniforms.uHit.value=_,l<1.6)n.put(i.wk,G(yn,Math.sin(l*4)*4,-1+Math.abs(Math.sin(l*3.9))*7,2),Math.PI/2),i.wk.pose(Ke.up,{flip:l*9});else{let S=l*5,E=-.5+Math.sin(l*5)*.8;n.put(i.wk,G(yn,Math.cos(S)*.75,E,2+Math.sin(S)*.75),Math.PI*1.5-S),i.wk.pose(Ke.bare,{armL:[1.45,-.2,.3],armR:[1.45,-.2,.3],legL:[.9,.3,1.5],legR:[.7,.3,1.3],staff:{pos:[0,-E,.75],rot:[0,0,0],len:.3+9.2*p,thick:2.4}})}n.light(i.pl1,G(yn,0,-2.4,.6),"#ff8a30",30*y),n.light(i.pl2,G(yn,6,5,-6),"#ff2020",120),n.cam(ze(G(yn,11,-3,17),G(yn,9,-2,14),$e(d)),G(yn,0,.5,2),56),n.shake(_*1.2)},"3-6"(l,d){n.look({neb:"ridge"}),n.only("ridge"),n.put(i.ele,G(Ii,34,0,-24),-.2,20),n.put(i.peng,vn);let p=S=>G(wn,Math.sin(S*1.9)*36,-S*7+Math.sin(S*4)*5,-S*9),_=n.put(i.lion,p(l),0,22);_.rotation.z=l*4.4,_.rotation.x=Math.sin(l*5)*.5,Object.assign(i.lion.st,{jaw:.5+.4*Math.sin(l*10),eye:.25,mane:1.15});let y=[.7,1.9,3];y.forEach((S,E)=>i.fx.rock[E].set((l-S)/1.3,G(p(S),0,-14,6),50,1.6)),n.cam(ee(66,152,568),ze(wn,p(l),.85),44),n.shake(y.reduce((S,E)=>Math.max(S,Tt(l,E,E+.5,.1)),0)*.9)},"3-7"(l,d){n.look({neb:"ridge"}),n.only("ridge"),n.put(i.ele,G(Ii,34,0,-24),-.2,20),n.put(i.peng,vn);let p=n.put(i.lion,wn,0,22);p.rotation.x=.3;let _=l>2.6&&l<6.2;Object.assign(i.lion.st,{jaw:.1+.7*Tt(l,.4,2.6,.5)+(_?.12+.1*Math.sin(l*13):0),eye:.42,mane:.85});let y=m(),S=G(wn,11,5,48),E=Ri(Ge(l,1.1,2.4));l>1.1&&(n.onCloud(ze(y,S,E),2.45,Ke.akimbo,{flip:(1-E)*9,head:[.1,-.5,0]}),i.wk.g.scale.setScalar(.35+.65*E),i.cloud.g.scale.setScalar(.35+.65*E)),n.cam(ze(G(wn,15.5,5.9,59.5),G(wn,14.2,5.6,56.5),$e(d)),G(wn,7.5,4.4,38),42)},"4-1"(l,d){n.look({neb:"ridge",rim:["#ffb040",2.6]}),n.only("ridge");let p=n.put(i.lion,wn,0,22);p.rotation.x=.3,Object.assign(i.lion.st,{eye:.42,mane:.85}),n.put(i.peng,vn),Object.assign(i.peng.st,{fold:1-qe(l,.5,2.6),amp:.08,lift:.2}),i.peng.head.rotation.x=.4,n.cam(ze(G(vn,11,-26,62),G(vn,6,-18,48),$e(d)),G(vn,0,3,0),50)},"4-2"(l,d){n.look({neb:"chase",stars:.6});let p=ee(1500,300,1500),_=Yl(Ge(l,.15,1.3)),y=qe(l,1.1,1.6),S=G(p,0,Math.sin(_*Math.PI)*2.4,0);n.onCloud(S,Math.PI/2,ai(Ke.up,Ke.fly,y),{flip:_*It*2},10*y),i.cloud.g.position.y=p.y-1.02+Math.sin(_*Math.PI)*1.2,n.speed(ee(1,0,0),qe(l,.9,1.7),100,"#dfe8ff",420),n.cam(ze(G(p,6.5,1.3,7.6),G(p,4.6,1,6.4),$e(d)),G(p,.6,.8,0),42),n.shake(.25*y)},"4-3"(l,d){let p=ee(3e3,400,3e3),_=$e(Ge(l,1,6.2)),y=qe(l,1,2.1);n.look({neb:"chase",stars:.9,rim:["#ffb040",1.5+2.2*_],key:["#fff1dc",2]}),n.onCloud(p,.25+2.55*y,ai(Ke.fly,{...Ke.bare,torso:[-.12,0,0],head:[-.35,0,0]},qe(l,.2,1))),n.put(i.peng,G(p,0,cr(330,62,_),cr(-2700,-290,_)),0,2.4),Object.assign(i.peng.st,{phase:l*2.3,amp:.32,lift:.22}),n.cam(ze(G(p,2,1.1,5.8),G(p,1.5,.9,4.8),$e(d)),G(p,-.5,2.3,-8),46)},"4-4"(l,d){let p=ee(4e3,500,3500),_=5.3,y=l>_;n.look({neb:"chase",stars:.6,rim:["#ffb040",3]});let S=-260+150*qe(l,.3,2.4)+109.4*qe(l,2.8,5.2);n.put(i.peng,G(p,S,11-5.6*qe(l,4.5,_),.3),Math.PI/2),Object.assign(i.peng.st,{phase:l*2.7+.6,amp:y?.28:.62,lift:.18,talon:qe(l,4.3,5.2)});let E=y?Math.sin(l*28)*.06*(1-Ge(l,_,_+1.5)):0,v={armL:[1.2+Math.sin(l*11)*.8,.9,.6],armR:[1.2-Math.sin(l*11)*.8,.9,.6],legL:[Math.sin(l*9)*.7,.2,.6],legR:[-Math.sin(l*9)*.7,.2,.6],head:[-.4,0,0]},b={head:[-.45,.9*qe(l,2.6,3.2),0]};y?(n.put(i.wk,G(p,E,-.25+E,0),Math.PI/2),i.wk.pose(v)):n.onCloud(p,Math.PI/2,Ke.fly,b,10);let C=y?1-.75*Ge(l,_,_+.8):1;n.speed(ee(1,0,0),C,100,"#ffe9c0",420),n.cam(ze(G(p,13.5,-.8,4.4),G(p,11.5,-.4,3.6),$e(d)),G(p,-6,3.6,.2),50),n.shake(.25+Tt(l,_,_+.7,.1))},"4-5"(l,d){n.look({neb:"void",rim:["#ffb040",2.4]});let p=n.ship(),_=2.6,y=Math.max(0,l-_);p.rotation.z=Math.sin(y*6)*.13*Math.exp(-y)*(l>_?1:0),p.updateMatrixWorld(!0);let S=n.sl(...i.ship.dock.toArray()),E=G(S,0,4.7,0),v=R=>R<_?Ch(ee(-150,250,1040),ee(-50,130,950),E,Ci(R/_)*.4+R/_*.6):Ch(E,ee(70,120,800),ee(240,250,600),Ri((R-_)/(6-_))),b=v(l);n.put(i.peng,b).lookAt(v(l+.06)),Object.assign(i.peng.st,{phase:l*4.2,amp:.5,talon:qe(l,1.8,2.5)}),n.pod(l<_?S:G(b,0,-4.7,0)),n.cam(ee(38,120,858),ze(S,b,qe(l,_,_+2)*.4),54),n.shake(Tt(l,_,_+.7,.1)*.9)},"4-6"(l,d){n.look({neb:"red",stars:.7,key:["#ffd0c0",1.3],rim:["#ff2a10",2]}),n.only("planet");let p=S=>ze(G(Ao,-300,130,660),G(Ao,20,30,212),$e(S)),_=p(d);n.put(i.peng,_).lookAt(p(d+.01)),Object.assign(i.peng.st,{phase:l*4,amp:.45}),n.pod(G(_,0,-4.7,0)),n.cam(ze(G(Ao,-120,76,810),G(Ao,-64,46,660),$e(d)),G(Ao,70,-6,0),46)},"4-7"(l,d){n.look({neb:"red",stars:.5,key:["#ffd8d0",1.5],rim:["#ff3a20",2.2]}),n.only("planet");let p=n.put(i.slab,G(Zn,.6,-.6,.2),.4);p.rotation.x=.04,n.put(i.wk,Zn,2.85),i.wk.pose(Ke.hug,{head:[.3+.06*Math.sin(l*.9),0,0],staff:{pos:[.95,-.3,.3],rot:[Math.PI/2,0,.3]}}),i.wk.st.wind=.25;let _=Tt(l,4.2,8.6,.8),y=i.fx.tear;y.visible=_>0,y.position.copy(n.wl(-.3,1.25+(l-4.2)*.2,.3)),y.scale.setScalar(.32*_),n.cam(ze(G(Zn,-3.6,1.7,7.6),G(Zn,-2.4,1.25,5.3),$e(d)),G(Zn,1,.8,0),38)},"5-1"(l,d){let p=qe(l,1.6,3);n.look({neb:"red",stars:.5,key:["#ffe2b0",1.5+p*1.5],rim:["#ffb040",2.2]}),n.only("planet");let _=n.put(i.slab,G(Zn,.6,-.6,.2),.4);_.rotation.x=.04;let y=qe(l,1.5,2.3),S=Tt(l,2.3,2.9,.25),E=Math.max(0,l-2.85),v={...Ke.hug,armR:[2.3+.25*Math.sin(l*9),-.35,2.3],head:[-.05,0,0]},b=.58*y-.22*S+42*E*E;n.put(i.wk,G(Zn,0,b,0),2.85),i.wk.pose(ai(ai(v,Ke.stand,y),Ke.up,qe(l,2.8,3.1)),{flip:E*9});let C=i.fx.shaft;C.visible=p>0,C.position.copy(G(Zn,0,-40,0)),C.scale.set(5,1400,5),C.material.uniforms.uK.value=.9*p,n.flash(Ge(l,3.9,4.9),"#ffe2a0"),n.cam(ze(G(Zn,5.6,2,9.6),G(Zn,6.6,.4,11.2),$e(d)),G(Zn,0,1.2+Math.min(b,60)*.55,0),44)},"5-2"(l,d){n.look({neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}),n.only("ling");let p=G(ci,6,22,330),_=Math.abs(Math.sin(l*7))*.3;n.onCloud(G(p,0,_,0),Math.PI,Ke.point,{torso:[-.3,0,0],armR:[2.2,.15,.15],staff:{pos:[-.5,1.9,.9],rot:[.75,0,0]}}),i.cloud.g.position.y=p.y-1.02,n.flash(1-Ge(l,0,1.1),"#ffe2a0"),n.cam(ze(G(ci,0,-10,485),G(ci,3.4,24.6,346.5),$e(d)),G(ci,0,72,0),46)},"5-3"(l,d){n.look({neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}),n.only("ling");let p=G(ci,6,22,330),_=l>4.3,y=_?Math.abs(Math.sin((l-4.3)*8))*.6:0;n.onCloud(G(p,0,y,0),Math.PI,_?Ke.up:Ke.akimbo,_?{armL:[2.7,.5+Math.sin(l*16)*.3,.3],armR:[2.7,.5-Math.sin(l*16)*.3,.3]}:{head:[-.5,0,0]}),i.cloud.g.position.y=p.y-1.02,l>.5&&l<3.9&&(i.ling.halo.material.uniforms.uK.value=1.9+.7*Math.sin(l*5)),n.cam(ze(G(p,-1.9,-.7,4.9),G(p,-1.6,-.6,4.3),$e(d)),G(ci,0,100,0),46)},"5-4"(l,d){let p=qe(l,0,2.6);n.look({neb:"gold",nebK:.3+.5*p,key:["#ffd890",2.2+1.4*p],rim:["#ffb040",2],bloom:.8}),n.only("ridge"),f(l),i.lion.g.rotation.x=.3,Object.assign(i.lion.st,{eye:.42,mane:.85}),i.peng.head.rotation.x=-.5,Object.assign(i.peng.st,{phase:l*6,amp:.2}),g(li,l,"flee");let _=i.fx.shaft;_.visible=!0,_.position.copy(G(li,0,-160,-30)),_.scale.set(40+150*p,3e3,40+150*p),_.material.uniforms.uK.value=.5*p,n.flash((1-Ge(l,0,1))*.8,"#ffe2a0"),n.cam(ze(G(li,175,52,305),G(li,140,36,250),$e(d)),G(li,0,45,-40),50)},"5-5"(l,d){n.look({neb:"gold",nebK:.8,key:["#ffd890",3.4],rim:["#ffb040",2],bloom:.8}),n.only("ridge");let p=i.fx.shaft;p.visible=!0,p.position.copy(G(li,0,-160,-30)),p.scale.set(190,3e3,190),p.material.uniforms.uK.value=.42;let _=46*Ci(Ge(l,5.2,7)),y=(E,v,b,C,R,N)=>{let U=G(v,0,96-56*qe(l,R,R+1.8)+_,0);n.put(b,U,l*.4);let W=qe(l,R+1.9,R+3.5),L=n.put(E,ze(v,G(U,0,6,0),W),W*6,N*(1-.87*W));E===i.lion&&(L.rotation.x=.3*(1-W),Object.assign(i.lion.st,{eye:.42+.4*W,mane:.85})),C.set((l-R-3.3)/1.3,U,44,2.2)};y(i.lion,gr,i.lotusA,i.fx.blue,0,22),y(i.ele,Ii,i.lotusB,i.fx.white,.7,20);let S=Ci(Ge(l,3,6.4));n.put(i.peng,G(vn,0,4+150*S,-160*S)),i.peng.g.rotation.x=-.6*S,Object.assign(i.peng.st,{phase:l*7,amp:.25+.35*qe(l,2.4,3.2)}),n.cam(ze(G(li,0,6,218),G(li,0,15,192),$e(d)),G(li,0,24,-30),50)},"5-6"(l,d){n.look({neb:"chase",stars:.6,key:["#ffe2a8",2.4],rim:["#ffb040",2.6]});let p=G(jl,0,260,-200+l*6);n.put(i.peng,p),Object.assign(i.peng.st,{phase:l*9.5,amp:.62,lift:.1});let _=i.fx.haloRing;_.visible=!0,_.position.copy(G(p,0,30,0)),n.speed(ee(0,0,1),.9,90,"#ffe9c0",420),n.cam(ze(G(p,17,-8,66),G(p,11,-5,52),$e(d)),G(p,0,4,0),48),n.shake(.25)},"5-7"(l,d){n.look({neb:"gold",nebK:.45,stars:.75,key:["#ffe2a8",2.4],rim:["#ffb040",2.6]}),n.only("hand");let p=G(jl,0,260,-164+l*6);n.put(i.peng,p),Object.assign(i.peng.st,{phase:l*9.5,amp:.62,lift:.1});let _=Yl(Ge(l,.2,5.4)),y=i.fx.haloRing;y.visible=!0,y.position.copy(G(p,0,30,0)),y.scale.setScalar(1+1.2*_),i.peng.g.scale.setScalar(1+.8*_),n.speed(ee(0,0,1),.9*(1-Ge(l,0,2.2)),90,"#ffe9c0",420),n.cam(ze(G(p,26,16,-84),G(jl,430,760,-1150),_),ze(p,G(jl,0,40,120),_),50)},"5-8"(l,d){n.look({neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}),n.only("ling");let p=G(ci,0,174,-24),_=v=>{let b=$e(Ge(v,0,5.2)),C=(1-b)*5.2,R=(1-b)*250;return G(p,Math.sin(C)*R,(1-b)*150,Math.cos(C)*R+(1-b)*60)},y=_(l),S=n.put(i.peng,y),E=qe(l,4.6,5.4);S.lookAt(_(l+.08)),o.copy(S.quaternion),S.rotation.set(0,0,0),S.quaternion.slerpQuaternions(o,S.quaternion.clone(),E),Object.assign(i.peng.st,{phase:l*4,amp:.4*(1-E)+.04,fold:qe(l,5.2,6.6),talon:E*.4}),l>.5&&l<4.5&&(i.ling.halo.material.uniforms.uK.value=1.9+.7*Math.sin(l*5)),n.cam(ze(G(ci,60,150,190),G(ci,0,96,445),$e(d)),ze(G(p,0,10,0),G(ci,0,92,0),$e(d)),46)},"6-1"(l,d){n.look({neb:"ridge",key:["#ffe9c8",2.6],rim:["#ffb060",1.8]}),n.only("ridge");let p=Ci(Ge(l,2.3,7.5));n.ship(ee(0,100+24*p,900-340*p)),i.ship.st.thrust=.15+1.4*qe(l,2,3),n.rideBow(Ke.akimbo);let _=n.sl(...i.ship.dock.toArray());n.pod(ze(G(_,0,46,-70),_,qe(l,0,2.1))),n.cam(n.sl(...ze(ee(-13,12,-58),ee(-8,9.5,-49),$e(d)).toArray()),n.sl(0,4,40),50)},"6-2"(l,d){M(l,d,!1)},"6-3"(l,d){M(l,d,!0)},"6-4"(l,d){n.look({neb:"home",nebK:.9,stars:1.3,key:["#fff1dc",2.4],rim:["#58d8ff",1.6]});let p=ee(.8,.1,-.6).normalize(),_=ee(600,150,-420),y=-24+46*l+13*l*l,S=n.ship(G(_,7,-5,0).addScaledVector(p,y),0);S.lookAt(G(_,7,-5,0).addScaledVector(p,y+10)),S.updateMatrixWorld(!0),i.ship.st.thrust=1.3,n.rideBow(Ke.akimbo),n.pod(n.sl(...i.ship.dock.toArray())),n.cam(_,G(_,2,-1,0).addScaledVector(p,100),42)}};function M(l,d,p){n.look({neb:"home",nebK:.6,stars:1.1,key:["#fff1dc",2.3],rim:["#58d8ff",1.4]}),n.only("ridge");let _=n.ship(ee(420,130,-260),2.214);i.ship.st.thrust=.8,n.pod(n.sl(...i.ship.dock.toArray()));let y=i.wk.g;y.visible=!0,y.position.copy(n.sl(0,1.74,16.35)),y.quaternion.copy(_.quaternion).multiply(o.setFromAxisAngle(c,-Math.PI/2));let S=p?Tt(l,1.05,1.9,.22):0,E=1+2.5*S;i.wk.pose(Ke.lie,{legR:[.45,-.25,1.1+Math.sin(l*2.4)*.25],armR:p&&l>.7&&l<2.3?[2.85-1.3*S,.75,2.3-1.6*S]:Ke.lie.armR,staff:{pos:[-.62,.3+(E-1)*1.6,.02],rot:[0,0,0],len:E}}),i.wk.st.wind=.2,p?(i.fx.gold.set((l-1.3)/.8,n.sl(-.6,3.2,7.4),3,.06),i.ship.st.eye=1+1.5*Tt(l,1.3,1.9,.15),n.cam(n.sl(...ze(ee(-5.6,4.9,25.5),ee(-4.6,4.4,23.6),$e(d)).toArray()),n.sl(0,2.6,11),40),n.shake(Tt(l,1.3,1.7,.1)*.5)):n.cam(n.sl(...ze(ee(3.6,5.6,19.9),ee(2.8,5,18.9),$e(d)).toArray()),n.sl(0,2.3,16.7),38)}return{out:s,frame(l){h=l,t.begin(l);let d=xs(l),p=l-d.start;return i.reset(h),n.look(),x[d.id](p,p/d.dur),r(),d},idle(l){h=l,t.begin(l),i.reset(h),n.look({neb:"ridge"}),n.only("ridge"),n.ship(),n.rideBow(),i.ship.st.thrust=.25;let d=-.62+Math.sin(l*.05)*.08;n.cam(G(Sf,Math.sin(d)*78,16+Math.sin(l*.07)*3,Math.cos(d)*78+14),ee(90,62,420),44),r()},has:l=>!!x[l]}}var Li=[0,3,5,7,10],xr=[0,2,4,7,9],K=null,Ql={void:{bpm:60,drone:.1,cut:220,scale:Li,oct:2,mel:[0,K,K,K,K,K,4,K,K,K,2,K,K,K,K,K],vel:.1,decay:2.4},ridge:{bpm:66,drone:.15,cut:320,scale:Li,oct:.5,mel:[0,K,K,K,K,K,K,K,3,K,K,K,K,K,K,K],vel:.22,decay:2.5,drum:[1,0,0,0,0,0,.6,0]},sneak:{bpm:104,drone:.04,cut:200,scale:Li,oct:1,mel:[0,K,2,K,0,K,3,2,0,K,2,K,4,K,3,K],vel:.16,decay:.25,block:[1,0,.6,1,0,.6,0,0]},intel:{bpm:80,drone:.15,cut:280,scale:Li,oct:.5,mel:[0,K,K,0,K,K,1,K,0,K,K,0,K,K,3,K],vel:.22,decay:.9,drum:[1,0,0,0,.7,0,0,0]},battle:{bpm:138,drone:.12,cut:520,scale:Li,oct:1,mel:[0,0,4,0,3,0,2,3,0,0,4,0,5,4,3,2],vel:.15,decay:.3,drum:[1,0,.5,0,1,0,.6,.6]},trapped:{bpm:54,drone:.13,cut:170,scale:Li,oct:2,mel:[K,K,K,K,4,K,K,K,K,K,K,K,3,K,K,K],vel:.07,decay:2.5,drum:[.7,.4,0,0,0,0,0,0]},silence:{bpm:60,drone:0,cut:150},comic:{bpm:112,drone:.03,cut:240,scale:xr,oct:1,mel:[0,2,4,K,2,4,5,K,4,2,0,K,2,K,0,K],vel:.16,decay:.22,block:[1,0,0,.6,0,.8,0,0]},chase:{bpm:152,drone:.13,cut:620,scale:Li,oct:1,mel:[0,2,4,5,4,2,4,5,7,5,4,2,4,5,7,9],vel:.14,decay:.25,drum:[1,.5,0,.6,1,0,.6,.4]},grief:{bpm:52,drone:.08,cut:240,scale:Li,oct:2,erhu:[7,K,K,K,5,K,4,K,2,K,K,K,4,K,2,K],vel:.13},rise:{bpm:96,drone:.1,cut:400,scale:xr,oct:1,mel:[0,2,4,5,7,9,10,12,14,15,17,19,20,22,24,25],vel:.14,decay:.8},lingshan:{bpm:60,drone:.12,cut:520,major:!0,scale:xr,oct:2,mel:[K,K,5,K,K,K,7,K,K,K,4,K,K,K,2,K],vel:.1,decay:2.2,bell:[1,0,0,0,0,0,0,0,.6,0,0,0,0,0,0,0]},heaven:{bpm:72,drone:.1,cut:460,major:!0,scale:xr,oct:1,mel:[0,K,2,K,4,K,K,K,7,K,5,K,4,K,K,K],mel2:[4,K,5,K,7,K,K,K,9,K,7,K,5,K,K,K],vel:.13,decay:1.6,drum:[1,0,0,0,.5,0,0,0],bell:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},sea:{bpm:66,drone:.11,cut:260,scale:Li,oct:2,mel:[0,K,K,2,K,K,4,K,K,3,K,K,2,K,K,K],vel:.1,decay:2.2},home:{bpm:84,drone:.07,cut:320,major:!0,scale:xr,oct:2,mel:[4,K,5,4,2,K,0,K,2,K,4,2,0,K,K,K],mel2:[4,K,5,7,9,K,7,K,5,K,4,2,4,K,K,K],vel:.15,decay:1.4,drum:[.5,0,0,0,0,0,.3,0]}},S_=146.83,bf=(i,e)=>S_*i.oct*Math.pow(2,(i.scale[(e%5+5)%5]+12*Math.floor(e/5))/12),ec=class{constructor(e){this.moodAt=e,this.ctx=null,this.muted=!1,this.nextT=null,this.lastT=0}start(){if(this.ctx){this.ctx.resume?.();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=this.muted?0:.85;let n=t.createDynamicsCompressor();this.master.connect(n),n.connect(t.destination);let s=t.sampleRate*3,r=t.createBuffer(2,s,t.sampleRate);for(let g=0;g<2;g++){let f=r.getChannelData(g);for(let m=0;m<s;m++)f[m]=(Math.random()*2-1)*Math.pow(1-m/s,2.8)}let o=t.createConvolver();o.buffer=r;let a=t.createGain();a.gain.value=.42,o.connect(a),a.connect(this.master),this.bus=t.createGain(),this.bus.connect(this.master),this.bus.connect(o);let c=this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate),h=c.getChannelData(0);for(let g=0;g<h.length;g++)h[g]=Math.random()*2-1;this.droneG=t.createGain(),this.droneG.gain.value=0,this.droneF=t.createBiquadFilter(),this.droneF.type="lowpass",this.droneF.frequency.value=200,this.droneF.Q.value=1.2,this.droneF.connect(this.droneG),this.droneG.connect(this.bus);let u=(g,f,m)=>{let x=t.createOscillator(),M=t.createGain();return x.type=g,x.frequency.value=f,M.gain.value=m,x.connect(M),M.connect(this.droneF),x.start(),M};u("sawtooth",73.42,.5),u("sawtooth",73.42*1.006,.5),u("sine",36.71,.9),u("sawtooth",110,.22),this.third=u("sine",185,0)}setMuted(e){this.muted=e,this.ctx&&this.master.gain.setTargetAtTime(e?0:.85,this.ctx.currentTime,.05)}tick(e,t){let n=this.ctx;if(!n)return;let s=n.currentTime,r=Ql[this.moodAt(e)]||Ql.void;if(this.droneG.gain.setTargetAtTime(t?r.drone:0,s,.5),this.droneF.frequency.setTargetAtTime(r.cut,s,.6),this.third.gain.setTargetAtTime(r.major?.35:0,s,.8),!t){this.nextT=null;return}(this.nextT==null||Math.abs(e-this.lastT)>.5)&&(this.nextT=e),this.lastT=e;let o=0;for(;this.nextT<e+.14&&o++<8;){let a=Ql[this.moodAt(this.nextT)]||Ql.void,c=30/a.bpm,h=Math.ceil(this.nextT/c-1e-6),u=h*c;u<e+.14&&this.step(a,h,s+Math.max(0,u-e)),this.nextT=u+c*.999}}step(e,t,n){let s=t%8,r=t%16;e.drum&&e.drum[s]&&this.drum(n,e.drum[s]),e.block&&e.block[s]&&this.block(n,e.block[s]),e.bell&&e.bell[r]&&this.bell(n,e.bell[r]*.2,293.66*(t%32<16?1:1.5));let o=e.mel2&&t%32>=16?e.mel2:e.mel;o&&o[r]!=null&&this.pluck(bf(e,o[r]),n,e.vel,e.decay),e.erhu&&e.erhu[r]!=null&&this.erhu(bf(e,e.erhu[r]),n,30/e.bpm*2.6,e.vel)}env(e,t,n,s,r){e.gain.setValueAtTime(1e-4,t),e.gain.exponentialRampToValueAtTime(Math.max(n,2e-4),t+s),e.gain.exponentialRampToValueAtTime(1e-4,t+s+r)}src(e){let t=this.ctx.createBufferSource();return t.buffer=this.noise,t.loop=!0,t.start(e,Math.random()),t}pluck(e,t,n=.15,s=1){let r=this.ctx,o=r.createGain(),a=r.createOscillator(),c=r.createOscillator(),h=r.createGain();a.type="triangle",c.type="sine",h.gain.value=.3,a.frequency.setValueAtTime(e*1.025,t),a.frequency.exponentialRampToValueAtTime(e,t+.05),c.frequency.value=e*2,a.connect(o),c.connect(h),h.connect(o),o.connect(this.bus),this.env(o,t,n,.004,s),a.start(t),c.start(t),a.stop(t+s+.1),c.stop(t+s+.1)}erhu(e,t,n,s=.12){let r=this.ctx,o=r.createOscillator(),a=r.createBiquadFilter(),c=r.createGain(),h=r.createOscillator(),u=r.createGain();o.type="sawtooth",o.frequency.setValueAtTime(e*.97,t),o.frequency.linearRampToValueAtTime(e,t+.12),a.type="lowpass",a.frequency.value=1700,a.Q.value=2,h.frequency.value=5.6,u.gain.setValueAtTime(0,t),u.gain.linearRampToValueAtTime(e*.012,t+.4),h.connect(u),u.connect(o.frequency),o.connect(a),a.connect(c),c.connect(this.bus),c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(s,t+.16),c.gain.setValueAtTime(s,t+n-.25),c.gain.linearRampToValueAtTime(1e-4,t+n),o.start(t),h.start(t),o.stop(t+n+.05),h.stop(t+n+.05)}drum(e,t=1){let n=this.ctx,s=n.createOscillator(),r=n.createGain();s.frequency.setValueAtTime(120,e),s.frequency.exponentialRampToValueAtTime(44,e+.2),s.connect(r),r.connect(this.bus),this.env(r,e,.5*t,.004,.42),s.start(e),s.stop(e+.6);let o=this.src(e),a=n.createBiquadFilter(),c=n.createGain();a.type="lowpass",a.frequency.value=900,o.connect(a),a.connect(c),c.connect(this.bus),this.env(c,e,.16*t,.002,.07),o.stop(e+.15)}block(e,t=1,n=1150){let s=this.ctx,r=s.createOscillator(),o=s.createGain();r.type="sine",r.frequency.value=n,r.connect(o),o.connect(this.bus),this.env(o,e,.22*t,.001,.07),r.start(e),r.stop(e+.12);let a=this.src(e),c=s.createBiquadFilter(),h=s.createGain();c.type="bandpass",c.frequency.value=n*1.6,c.Q.value=6,a.connect(c),c.connect(h),h.connect(this.bus),this.env(h,e,.3*t,.001,.035),a.stop(e+.08)}bell(e,t=.2,n=293.66){let s=this.ctx;[[1,1,4.5],[2.76,.5,3],[5.4,.25,1.8],[8.93,.12,1]].forEach(([r,o,a])=>{let c=s.createOscillator(),h=s.createGain();c.frequency.value=n*r,c.connect(h),h.connect(this.bus),this.env(h,e,t*o,.005,a),c.start(e),c.stop(e+a+.1)})}sweep(e,t,n,s,r,o=1.5,a="bandpass"){let c=this.ctx,h=this.src(e),u=c.createBiquadFilter(),g=c.createGain();u.type=a,u.Q.value=o,u.frequency.setValueAtTime(n,e),u.frequency.exponentialRampToValueAtTime(s,e+t),h.connect(u),u.connect(g),g.connect(this.bus),g.gain.setValueAtTime(1e-4,e),g.gain.linearRampToValueAtTime(r,e+t*.35),g.gain.linearRampToValueAtTime(1e-4,e+t),h.stop(e+t+.05)}tone(e,t,n,s,r,o,a=0){let c=this.ctx,h=c.createOscillator(),u=c.createGain();if(h.type=n,h.frequency.setValueAtTime(s,e),h.frequency.exponentialRampToValueAtTime(r,e+t),h.connect(u),u.connect(this.bus),u.gain.setValueAtTime(1e-4,e),u.gain.linearRampToValueAtTime(o,e+Math.min(.1,t*.3)),u.gain.linearRampToValueAtTime(1e-4,e+t),a){let g=c.createOscillator(),f=c.createGain();g.frequency.value=a,f.gain.value=o*.6,g.connect(f),f.connect(u.gain),g.start(e),g.stop(e+t)}h.start(e),h.stop(e+t+.05)}sfx(e){let t=this.ctx;if(!t||this.muted)return;let n=t.currentTime+.02;switch(e){case"whoosh":this.sweep(n,1.1,300,3200,.3);break;case"boom":this.sweep(n,1.4,500,60,.6,.7,"lowpass"),this.tone(n,1.2,"sine",70,28,.6);break;case"bell":this.bell(n,.3,220);break;case"shimmer":[0,2,4,5,7,9].forEach((s,r)=>this.pluck(587.33*Math.pow(2,xr[s%5]/12+Math.floor(s/5)),n+r*.055,.09,1.2));break;case"zap":this.sweep(n,.3,6e3,900,.3,4),this.tone(n,.35,"square",1800,200,.06);break;case"roar":this.tone(n,1.8,"sawtooth",95,48,.3,23),this.sweep(n,1.8,700,180,.35,.8,"lowpass");break;case"beam":this.tone(n,1.6,"sine",300,900,.14,14);break;case"fire":this.sweep(n,1.8,900,2600,.22,.8);break;case"drill":this.tone(n,2,"sawtooth",380,520,.07,38);break;case"gong":this.bell(n,.5,98),this.tone(n,2.2,"sine",98,92,.25);break;case"thunder":this.sweep(n,.12,5e3,900,.5,.7),this.sweep(n+.05,1.8,420,50,.6,.6,"lowpass");break;case"clang":this.block(n,1.2,1900),this.bell(n,.12,1244);break;case"bonk":this.block(n,1.4,820),this.drum(n,.7);break}}};var ht=i=>document.querySelector(i),sn=(i,e,t)=>{let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n},Ih=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function Ef(i={}){let e;try{e=new zl({canvas:ht("#gl"),antialias:!1,powerPreference:"high-performance"})}catch{ht("#nogl").hidden=!1,ht("#title").hidden=!0;return}e.toneMapping=us,e.toneMappingExposure=1;let t=new zr,n=new cn(42,1,.3,3e4);t.add(n);let s=wh(t),r=Ph(s,n),o=new Ft(4,4,{type:Xt,samples:4}),a=new Wl(e,o);a.addPass(new Xl(t,n));let c=new lr(new ue(4,4),.65,.5,1);a.addPass(c),a.addPass(new ql);let h=new ec(z=>xs(Math.min(Math.max(z,0),_n-.01)).mood),u="title",g=!1,f=0,m=0,x=performance.now(),M=0,l=Math.min(window.devicePixelRatio||1,2),d=0,p=matchMedia("(prefers-reduced-motion: reduce)").matches;function _(){let z=innerWidth,ae=innerHeight;e.setPixelRatio(l),e.setSize(z,ae,!1),a.setPixelRatio(l),a.setSize(z,ae),n.aspect=z/ae,M=u==="film"?Math.round(Math.min(ae*.12,Math.max(ae*.055,(ae-z/2.35)/2))):0,document.documentElement.style.setProperty("--lb",M+"px")}addEventListener("resize",_);function y(z){let ae=innerHeight-2*M,Z=innerWidth/ae,oe=Math.tan(z*Math.PI/360);Z<16/9&&(oe=Math.min(oe*(16/9)/Z,1.25)),n.fov=2*Math.atan(oe*innerHeight/ae)*180/Math.PI,n.updateProjectionMatrix()}let S={fade:ht("#fade"),flash:ht("#flash"),act:ht("#actcard"),place:ht("#place"),intel:ht("#intel"),end:ht("#end"),line:ht("#sub .line"),who:ht("#sub .who"),txt:ht("#sub .txt"),fill:ht(".fill"),knob:ht(".knob"),time:ht("#time"),play:ht("#play"),track:ht("#track"),drawer:ht("#drawer"),shots:ht("#shots"),eyebrow0:ht("#intel .eyebrow").textContent};ht("#runtime").textContent=`${Math.floor(_n/60)} \u5206 ${Math.round(_n%60)} \u79D2`,S.track.setAttribute("aria-valuemax",Math.round(_n));let E=ht(".segs");mr.forEach(z=>{let ae=sn("i");ae.style.flex=`${z.end-z.start} 1 0`,ae.append(sn("span",null,z.no==="\u5E8F\u5E55"||z.no==="\u5C3E\u58F0"?z.no:`${z.no.slice(1,2)} ${z.title}`)),ae.title=`${z.no} \xB7 ${z.title}`,E.append(ae)});let v=sn("ul","cast");Rh.forEach(([z,ae])=>{let Z=sn("li");Z.append(sn("b",null,z),document.createTextNode("\u3000"+ae)),v.append(Z)}),S.shots.append(v);let b={};mr.forEach((z,ae)=>{let Z=sn("h3");Z.append(sn("small",null,z.no),document.createTextNode(z.title)),S.shots.append(Z),oi.filter(oe=>oe.act===ae).forEach(oe=>{let ye=sn("button","shot");ye.type="button";let Ce=sn("div","hd");Ce.append(sn("b",null,`\u955C ${oe.id}`),sn("span",null,oe.size),sn("span",null,`${oe.dur}\u2033`),sn("span",null,Ih(oe.start))),ye.append(Ce,sn("p","ds",oe.desc)),oe.lines.forEach(de=>{let Oe=sn("p",de.who?"ln":"ln narr");de.who?Oe.append(sn("b",null,de.who+"\u3000"),document.createTextNode(de.text)):Oe.textContent=de.text,ye.append(Oe)}),ye.addEventListener("click",()=>{L(oe.start+.01),W(!0)}),S.shots.append(ye),b[oe.id]=ye})});let C={},R=(z,ae,Z)=>{C[z]!==ae&&(C[z]=ae,Z(ae))},N=(z,ae,Z)=>R(ae,Math.round(Z*50)/50,oe=>{z.style.opacity=oe});function U(z,ae){let Z=0;z.first&&(Z=Math.max(Z,1-Ge(ae,.15,z.act===0?1.8:1))),z.last&&(Z=Math.max(Z,Ge(ae,z.dur-(z.end?2.4:.6),z.dur-.05))),N(S.fade,"fade",Z);let oe=mr[z.act];N(S.act,"act",z.first&&z.act>0?Tt(ae,.05,2.7,.5):0),R("actName",z.act,()=>{S.act.querySelector(".no").textContent=oe.no.split("").join(" "),S.act.querySelector(".name").textContent=oe.title}),N(S.place,"place",z.place?Tt(ae,.9,z.dur-.5,.7):0),z.place&&R("placeName",z.place,Ze=>{S.place.querySelector(".pl").textContent=Ze}),N(S.intel,"intel",z.intel?Tt(ae,.35,z.dur-.25,.4):0),z.intel&&R("intelName",z.intel.name,()=>{let Ze=S.intel;Ze.querySelector(".nm").textContent=z.intel.name,Ze.querySelector(".rank").textContent=z.intel.rank,Ze.querySelector("p").textContent=z.intel.text,Ze.querySelector(".eyebrow").textContent=z.intel.eyebrow||S.eyebrow0;let Ne=Ze.querySelector(".lv");Ne.textContent=z.intel.meter||"\u5A01\u80C1 ";for(let ut=0;ut<5;ut++)Ne.append(sn("i",ut<z.intel.level?"on":""))});let ye=z.lines.find(Ze=>ae>=Ze.at&&ae<Ze.at+Ze.dur);R("line",ye?z.id+ye.at:"",()=>{ye?(S.who.textContent=ye.who,S.who.hidden=!ye.who,S.txt.textContent=ye.text,S.line.className="line on"+(ye.who?"":" narr")):S.line.className=S.line.className.replace(" on","")});let Ce=z.endAt??3.6,de=z.end?Ge(ae,Ce,Ce+1.6):0;N(S.end,"end",de),R("endOn",de>.5,Ze=>S.end.classList.toggle("off",!Ze));let Oe=f/_n;S.fill.style.width=Oe*100+"%",S.knob.style.left=Oe*100+"%",R("time",Math.floor(f),Ze=>{S.time.textContent=`${Ih(Ze)} / ${Ih(_n)}`,S.track.setAttribute("aria-valuenow",Ze)}),R("shot",z.id,Ze=>{for(let Ne in b)b[Ne].classList.toggle("now",Ne===Ze);S.drawer.classList.contains("open")&&b[Ze].scrollIntoView({block:"center",behavior:"smooth"})})}function W(z){z&&f>=_n-.05&&(f=0),g=z,S.play.textContent=z?"\u6682\u505C":"\u64AD\u653E",z&&h.start(),O()}function L(z){f=Math.min(_n-.01,Math.max(0,z)),h.nextT=null}function B(z=0,ae=!0){u="film",document.body.classList.add("film"),ht("#title").classList.add("gone"),document.activeElement?.blur?.(),L(z),_(),W(ae)}let Y;function O(){document.body.classList.remove("quiet"),clearTimeout(Y),u==="film"&&g&&!S.drawer.classList.contains("open")&&(Y=setTimeout(()=>document.body.classList.add("quiet"),2600))}addEventListener("pointermove",O),addEventListener("pointerdown",O),addEventListener("click",z=>{z.detail>0&&z.target.closest?.("button")?.blur()}),ht("#start").addEventListener("click",()=>{h.start(),B(0,!0)}),S.play.addEventListener("click",()=>W(!g)),ht("#again").addEventListener("click",()=>{L(0),W(!0)}),ht("#mute").addEventListener("click",z=>{h.setMuted(!h.muted),z.currentTarget.textContent=h.muted?"\u5F00\u58F0":"\u9759\u97F3"});let te=z=>{S.drawer.classList.toggle("open",z),O(),S.drawer.classList.contains("open")&&b[xs(f).id].scrollIntoView({block:"center"})};ht("#openScript").addEventListener("click",()=>te()),ht("#closeScript").addEventListener("click",()=>te(!1)),ht("#copy").addEventListener("click",async z=>{let ae=z.currentTarget;try{await navigator.clipboard.writeText(yf()),ae.textContent="\u5DF2\u590D\u5236"}catch{ae.textContent="\u590D\u5236\u5931\u8D25"}setTimeout(()=>ae.textContent="\u590D\u5236\u5168\u6587",1800)}),ht("#fs").addEventListener("click",()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{})}catch{}}),ht("#gl").addEventListener("click",()=>{u==="film"&&W(!g)});let X=z=>{let ae=S.track.getBoundingClientRect();L((z.clientX-ae.left)/ae.width*_n)};S.track.addEventListener("pointerdown",z=>{S.track.setPointerCapture(z.pointerId),X(z)}),S.track.addEventListener("pointermove",z=>{S.track.hasPointerCapture(z.pointerId)&&X(z)});let se=z=>{let ae=oi.indexOf(xs(f)),Z=Math.min(oi.length-1,Math.max(0,ae+z));L(oi[z<0&&f-oi[ae].start>1.2?ae:Z].start+.01)};addEventListener("keydown",z=>{if(!(z.target.closest?.("button")&&(z.key===" "||z.key==="Enter"))){if(u!=="film"){(z.key==="Enter"||z.key===" ")&&(z.preventDefault(),ht("#start").click());return}z.key===" "?(z.preventDefault(),W(!g)):z.key==="ArrowRight"?se(1):z.key==="ArrowLeft"?se(-1):z.key==="m"||z.key==="M"?ht("#mute").click():z.key==="s"||z.key==="S"?te():z.key==="f"||z.key==="F"?ht("#fs").click():z.key==="Escape"&&te(!1),O()}});function re(z){requestAnimationFrame(re);let ae=Math.min(.1,(z-x)/1e3);if(x=z,u==="title")p||(m+=ae),r.idle(m);else{if(g){let ye=f;f=Math.min(_n-.001,f+ae);let Ce=xs(f);if(Ce.sfx)for(let[de,Oe]of Ce.sfx){let Ze=Ce.start+de;ye<Ze&&f>=Ze&&h.sfx(Oe)}f>=_n-.002&&W(!1)}let oe=r.frame(f);U(oe,f-oe.start)}h.tick(f,u==="film"&&g),y(r.out.fov),c.strength=r.out.bloom,a.render();let Z=u==="film"?r.out.flash:0;N(S.flash,"flash",Z),Z>0&&R("flashColor",r.out.flashColor,oe=>{S.flash.style.background=oe,S.flash.style.mixBlendMode=oe==="#000000"?"normal":"screen"}),ae>.045?++d>40&&l>.8&&(l=Math.max(.75,l-.25),d=0,_()):d=Math.max(0,d-1)}_(),i.started&&B(i.T||0,!1),requestAnimationFrame(re),window.claude?.hot?.snapshot?.(()=>({started:u==="film",T:f})),window.__film={SHOTS:oi,TOTAL:_n,W:s,camera:n,show(z){u!=="film"?B(z,!1):(L(z),W(!1))},get T(){return f}}}window.claude?.hot?.ready?window.claude.hot.ready(Ef):Ef(window.claude?.hot?.data??{});})();
