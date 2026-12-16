(()=>{var Eu=0,zc=1,Tu=2;var na=1,wu=2,nr=3,ii=0,Gt=1,pt=2,Si=0,Xi=1,Ut=2,kc=3,Gc=4,Au=5;var cs=100,Ru=101,Cu=102,Pu=103,Iu=104,Lu=200,Nu=201,Du=202,Uu=203,Hc=204,Vc=205,Fu=206,Ou=207,Bu=208,zu=209,ku=210,Gu=211,Hu=212,Vu=213,Wu=214,co=0,ho=1,uo=2,Os=3,fo=4,po=5,mo=6,go=7,Wc=0,Xu=1,qu=2,si=0,ia=1,sa=2,ra=3,hs=4,aa=5,oa=6,la=7;var Xc=300,us=301,ir=302,Zo=303,Jo=304,Bs=1e3,Qn=1001,xo=1002,jt=1003,Yu=1004;var ca=1005;var pn=1006,$o=1007;var bi=1008;var _n=1009,qc=1010,Yc=1011,sr=1012,Ko=1013,qn=1014,On=1015,Xt=1016,jo=1017,Qo=1018,ds=1020,Zc=35902,Jc=35899,$c=1021,Kc=1022,Yn=1023,gi=1026,Ei=1027,el=1028,tl=1029,qi=1030,nl=1031;var il=1033,ha=33776,ua=33777,da=33778,fa=33779,sl=35840,rl=35841,al=35842,ol=35843,ll=36196,cl=37492,hl=37496,ul=37488,dl=37489,pa=37490,fl=37491,pl=37808,ml=37809,gl=37810,xl=37811,_l=37812,vl=37813,yl=37814,Ml=37815,Sl=37816,bl=37817,El=37818,Tl=37819,wl=37820,Al=37821,Rl=36492,Cl=36494,Pl=36495,Il=36283,Ll=36284,ma=36285,Nl=36286;var Pr=2300,_o=2301,ao=2302,Pc=2303,Ic=2400,Lc=2401,Nc=2402;var Zu=3200;var Dl=0,Ju=1,Ti="",nn="srgb",Ir="srgb-linear",Lr="linear",ft="srgb";var oo=7680;var $u=519,Ku=512,ju=513,Qu=514,jc=515,ed=516,td=517,Qc=518,eh=519,th=35044;var nh="300 es",Nn=2e3,zs=2001;function Rf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Cf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Nr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function nd(){let i=Nr("canvas");return i.style.display="block",i}var Gh={},ks=null;function Dr(...i){let e="THREE."+i.shift();ks?ks("log",e,...i):console.log(e,...i)}function id(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Be(...i){i=id(i);let e="THREE."+i.shift();if(ks)ks("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function He(...i){i=id(i);let e="THREE."+i.shift();if(ks)ks("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Ar(...i){let e=i.join(" ");e in Gh||(Gh[e]=!0,Be(...i))}function sd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var rd={[co]:co,[uo]:mo,[fo]:fo,[Os]:po,[ho]:ho,[mo]:uo,[go]:go,[po]:Os},ei=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},on=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var lo=Math.PI/180,vo=180/Math.PI;function fs(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(on[i&255]+on[i>>8&255]+on[i>>16&255]+on[i>>24&255]+"-"+on[e&255]+on[e>>8&255]+"-"+on[e>>16&15|64]+on[e>>24&255]+"-"+on[t&63|128]+on[t>>8&255]+"-"+on[t>>16&255]+on[t>>24&255]+on[n&255]+on[n>>8&255]+on[n>>16&255]+on[n>>24&255]).toLowerCase()}function nt(i,e,t){return Math.max(e,Math.min(t,i))}function Pf(i,e){return(i%e+e)%e}function ic(i,e,t){return(1-t)*i+t*e}function ad(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ul(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function od(i,e){if(e.constructor===Float32Array)return i;let t=Ul(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function ld(i,e){if(e.constructor===Float32Array)return i;let t=Ul(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var lh=class lh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};lh.prototype.isVector2=!0;var ue=lh,Dn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,l){let o=n[s+0],u=n[s+1],f=n[s+2],x=n[s+3],p=r[a+0],g=r[a+1],_=r[a+2],c=r[a+3];if(x!==c||o!==p||u!==g||f!==_){let d=o*p+u*g+f*_+x*c;d<0&&(p=-p,g=-g,_=-_,c=-c,d=-d);let h=1-l;if(d<.9995){let m=Math.acos(d),y=Math.sin(m);h=Math.sin(h*m)/y,l=Math.sin(l*m)/y,o=o*h+p*l,u=u*h+g*l,f=f*h+_*l,x=x*h+c*l}else{o=o*h+p*l,u=u*h+g*l,f=f*h+_*l,x=x*h+c*l;let m=1/Math.sqrt(o*o+u*u+f*f+x*x);o*=m,u*=m,f*=m,x*=m}}e[t]=o,e[t+1]=u,e[t+2]=f,e[t+3]=x}static multiplyQuaternionsFlat(e,t,n,s,r,a){let l=n[s],o=n[s+1],u=n[s+2],f=n[s+3],x=r[a],p=r[a+1],g=r[a+2],_=r[a+3];return e[t]=l*_+f*x+o*g-u*p,e[t+1]=o*_+f*p+u*x-l*g,e[t+2]=u*_+f*g+l*p-o*x,e[t+3]=f*_-l*x-o*p-u*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,l=Math.cos,o=Math.sin,u=l(n/2),f=l(s/2),x=l(r/2),p=o(n/2),g=o(s/2),_=o(r/2);switch(a){case"XYZ":this._x=p*f*x+u*g*_,this._y=u*g*x-p*f*_,this._z=u*f*_+p*g*x,this._w=u*f*x-p*g*_;break;case"YXZ":this._x=p*f*x+u*g*_,this._y=u*g*x-p*f*_,this._z=u*f*_-p*g*x,this._w=u*f*x+p*g*_;break;case"ZXY":this._x=p*f*x-u*g*_,this._y=u*g*x+p*f*_,this._z=u*f*_+p*g*x,this._w=u*f*x-p*g*_;break;case"ZYX":this._x=p*f*x-u*g*_,this._y=u*g*x+p*f*_,this._z=u*f*_-p*g*x,this._w=u*f*x+p*g*_;break;case"YZX":this._x=p*f*x+u*g*_,this._y=u*g*x+p*f*_,this._z=u*f*_-p*g*x,this._w=u*f*x-p*g*_;break;case"XZY":this._x=p*f*x-u*g*_,this._y=u*g*x-p*f*_,this._z=u*f*_+p*g*x,this._w=u*f*x+p*g*_;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],l=t[5],o=t[9],u=t[2],f=t[6],x=t[10],p=n+l+x;if(p>0){let g=.5/Math.sqrt(p+1);this._w=.25/g,this._x=(f-o)*g,this._y=(r-u)*g,this._z=(a-s)*g}else if(n>l&&n>x){let g=2*Math.sqrt(1+n-l-x);this._w=(f-o)/g,this._x=.25*g,this._y=(s+a)/g,this._z=(r+u)/g}else if(l>x){let g=2*Math.sqrt(1+l-n-x);this._w=(r-u)/g,this._x=(s+a)/g,this._y=.25*g,this._z=(o+f)/g}else{let g=2*Math.sqrt(1+x-n-l);this._w=(a-s)/g,this._x=(r+u)/g,this._y=(o+f)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,l=t._x,o=t._y,u=t._z,f=t._w;return this._x=n*f+a*l+s*u-r*o,this._y=s*f+a*o+r*l-n*u,this._z=r*f+a*u+n*o-s*l,this._w=a*f-n*l-s*o-r*u,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,l=this.dot(e);l<0&&(n=-n,s=-s,r=-r,a=-a,l=-l);let o=1-t;if(l<.9995){let u=Math.acos(l),f=Math.sin(u);o=Math.sin(o*u)/f,t=Math.sin(t*u)/f,this._x=this._x*o+n*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this._onChangeCallback()}else this._x=this._x*o+n*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ch=class ch{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Hh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Hh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,l=e.z,o=e.w,u=2*(a*s-l*n),f=2*(l*t-r*s),x=2*(r*n-a*t);return this.x=t+o*u+a*x-l*f,this.y=n+o*f+l*u-r*x,this.z=s+o*x+r*f-a*u,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,l=t.y,o=t.z;return this.x=s*o-r*l,this.y=r*a-n*o,this.z=n*l-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return sc.copy(this).projectOnVector(e),this.sub(sc)}reflect(e){return this.sub(sc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ch.prototype.isVector3=!0;var P=ch,sc=new P,Hh=new Dn,hh=class hh{constructor(e,t,n,s,r,a,l,o,u){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,l,o,u)}set(e,t,n,s,r,a,l,o,u){let f=this.elements;return f[0]=e,f[1]=s,f[2]=l,f[3]=t,f[4]=r,f[5]=o,f[6]=n,f[7]=a,f[8]=u,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],l=n[3],o=n[6],u=n[1],f=n[4],x=n[7],p=n[2],g=n[5],_=n[8],c=s[0],d=s[3],h=s[6],m=s[1],y=s[4],M=s[7],S=s[2],w=s[5],v=s[8];return r[0]=a*c+l*m+o*S,r[3]=a*d+l*y+o*w,r[6]=a*h+l*M+o*v,r[1]=u*c+f*m+x*S,r[4]=u*d+f*y+x*w,r[7]=u*h+f*M+x*v,r[2]=p*c+g*m+_*S,r[5]=p*d+g*y+_*w,r[8]=p*h+g*M+_*v,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],u=e[7],f=e[8];return t*a*f-t*l*u-n*r*f+n*l*o+s*r*u-s*a*o}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],u=e[7],f=e[8],x=f*a-l*u,p=l*o-f*r,g=u*r-a*o,_=t*x+n*p+s*g;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let c=1/_;return e[0]=x*c,e[1]=(s*u-f*n)*c,e[2]=(l*n-s*a)*c,e[3]=p*c,e[4]=(f*t-s*o)*c,e[5]=(s*r-l*t)*c,e[6]=g*c,e[7]=(n*o-u*t)*c,e[8]=(a*t-n*r)*c,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,l){let o=Math.cos(r),u=Math.sin(r);return this.set(n*o,n*u,-n*(o*a+u*l)+a+e,-s*u,s*o,-s*(-u*a+o*l)+l+t,0,0,1),this}scale(e,t){return Ar("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(rc.makeScale(e,t)),this}rotate(e){return Ar("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(rc.makeRotation(-e)),this}translate(e,t){return Ar("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(rc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};hh.prototype.isMatrix3=!0;var We=hh,rc=new We,Vh=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wh=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function If(){let i={enabled:!0,workingColorSpace:Ir,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ft&&(s.r=mi(s.r),s.g=mi(s.g),s.b=mi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ft&&(s.r=Fs(s.r),s.g=Fs(s.g),s.b=Fs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ti?Lr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ir]:{primaries:e,whitePoint:n,transfer:Lr,toXYZ:Vh,fromXYZ:Wh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:e,whitePoint:n,transfer:ft,toXYZ:Vh,fromXYZ:Wh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),i}var tt=If();function mi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Fs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _s,yo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{_s===void 0&&(_s=Nr("canvas")),_s.width=e.width,_s.height=e.height;let s=_s.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=_s}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Nr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=mi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(mi(t[n]/255)*255):t[n]=mi(t[n]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Lf=0,Gs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Lf++}),this.uuid=fs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,l=s.length;a<l;a++)s[a].isDataTexture?r.push(ac(s[a].image)):r.push(ac(s[a]))}else r=ac(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function ac(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?yo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}var Nf=0,oc=new P,mn=class i extends ei{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Qn,s=Qn,r=pn,a=bi,l=Yn,o=_n,u=i.DEFAULT_ANISOTROPY,f=Ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nf++}),this.uuid=fs(),this.name="",this.source=new Gs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=u,this.format=l,this.internalFormat=null,this.type=o,this.offset=new ue(0,0),this.repeat=new ue(1,1),this.center=new ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(oc).x}get height(){return this.source.getSize(oc).y}get depth(){return this.source.getSize(oc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Xc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Bs:e.x=e.x-Math.floor(e.x);break;case Qn:e.x=e.x<0?0:1;break;case xo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Bs:e.y=e.y-Math.floor(e.y);break;case Qn:e.y=e.y<0?0:1;break;case xo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};mn.DEFAULT_IMAGE=null;mn.DEFAULT_MAPPING=Xc;mn.DEFAULT_ANISOTROPY=1;var uh=class uh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,o=e.elements,u=o[0],f=o[4],x=o[8],p=o[1],g=o[5],_=o[9],c=o[2],d=o[6],h=o[10];if(Math.abs(f-p)<.01&&Math.abs(x-c)<.01&&Math.abs(_-d)<.01){if(Math.abs(f+p)<.1&&Math.abs(x+c)<.1&&Math.abs(_+d)<.1&&Math.abs(u+g+h-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(u+1)/2,M=(g+1)/2,S=(h+1)/2,w=(f+p)/4,v=(x+c)/4,b=(_+d)/4;return y>M&&y>S?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=w/n,r=v/n):M>S?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=w/s,r=b/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=v/r,s=b/r),this.set(n,s,r,t),this}let m=Math.sqrt((d-_)*(d-_)+(x-c)*(x-c)+(p-f)*(p-f));return Math.abs(m)<.001&&(m=1),this.x=(d-_)/m,this.y=(x-c)/m,this.z=(p-f)/m,this.w=Math.acos((u+g+h-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this.w=nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this.w=nt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};uh.prototype.isVector4=!0;var Rt=uh,Mo=class extends ei{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Rt(0,0,e,t),this.scissorTest=!1,this.viewport=new Rt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new mn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:pn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Gs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ft=class extends Mo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ur=class extends mn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=jt,this.minFilter=jt,this.wrapR=Qn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var So=class extends mn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=jt,this.minFilter=jt,this.wrapR=Qn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Yo=class Yo{constructor(e,t,n,s,r,a,l,o,u,f,x,p,g,_,c,d){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,l,o,u,f,x,p,g,_,c,d)}set(e,t,n,s,r,a,l,o,u,f,x,p,g,_,c,d){let h=this.elements;return h[0]=e,h[4]=t,h[8]=n,h[12]=s,h[1]=r,h[5]=a,h[9]=l,h[13]=o,h[2]=u,h[6]=f,h[10]=x,h[14]=p,h[3]=g,h[7]=_,h[11]=c,h[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Yo().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/vs.setFromMatrixColumn(e,0).length(),r=1/vs.setFromMatrixColumn(e,1).length(),a=1/vs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),l=Math.sin(n),o=Math.cos(s),u=Math.sin(s),f=Math.cos(r),x=Math.sin(r);if(e.order==="XYZ"){let p=a*f,g=a*x,_=l*f,c=l*x;t[0]=o*f,t[4]=-o*x,t[8]=u,t[1]=g+_*u,t[5]=p-c*u,t[9]=-l*o,t[2]=c-p*u,t[6]=_+g*u,t[10]=a*o}else if(e.order==="YXZ"){let p=o*f,g=o*x,_=u*f,c=u*x;t[0]=p+c*l,t[4]=_*l-g,t[8]=a*u,t[1]=a*x,t[5]=a*f,t[9]=-l,t[2]=g*l-_,t[6]=c+p*l,t[10]=a*o}else if(e.order==="ZXY"){let p=o*f,g=o*x,_=u*f,c=u*x;t[0]=p-c*l,t[4]=-a*x,t[8]=_+g*l,t[1]=g+_*l,t[5]=a*f,t[9]=c-p*l,t[2]=-a*u,t[6]=l,t[10]=a*o}else if(e.order==="ZYX"){let p=a*f,g=a*x,_=l*f,c=l*x;t[0]=o*f,t[4]=_*u-g,t[8]=p*u+c,t[1]=o*x,t[5]=c*u+p,t[9]=g*u-_,t[2]=-u,t[6]=l*o,t[10]=a*o}else if(e.order==="YZX"){let p=a*o,g=a*u,_=l*o,c=l*u;t[0]=o*f,t[4]=c-p*x,t[8]=_*x+g,t[1]=x,t[5]=a*f,t[9]=-l*f,t[2]=-u*f,t[6]=g*x+_,t[10]=p-c*x}else if(e.order==="XZY"){let p=a*o,g=a*u,_=l*o,c=l*u;t[0]=o*f,t[4]=-x,t[8]=u*f,t[1]=p*x+c,t[5]=a*f,t[9]=g*x-_,t[2]=_*x-g,t[6]=l*f,t[10]=c*x+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Df,e,Uf)}lookAt(e,t,n){let s=this.elements;return Sn.subVectors(e,t),Sn.lengthSq()===0&&(Sn.z=1),Sn.normalize(),Di.crossVectors(n,Sn),Di.lengthSq()===0&&(Math.abs(n.z)===1?Sn.x+=1e-4:Sn.z+=1e-4,Sn.normalize(),Di.crossVectors(n,Sn)),Di.normalize(),Ca.crossVectors(Sn,Di),s[0]=Di.x,s[4]=Ca.x,s[8]=Sn.x,s[1]=Di.y,s[5]=Ca.y,s[9]=Sn.y,s[2]=Di.z,s[6]=Ca.z,s[10]=Sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],l=n[4],o=n[8],u=n[12],f=n[1],x=n[5],p=n[9],g=n[13],_=n[2],c=n[6],d=n[10],h=n[14],m=n[3],y=n[7],M=n[11],S=n[15],w=s[0],v=s[4],b=s[8],C=s[12],R=s[1],N=s[5],U=s[9],q=s[13],L=s[2],B=s[6],Y=s[10],O=s[14],ee=s[3],W=s[7],ie=s[11],se=s[15];return r[0]=a*w+l*R+o*L+u*ee,r[4]=a*v+l*N+o*B+u*W,r[8]=a*b+l*U+o*Y+u*ie,r[12]=a*C+l*q+o*O+u*se,r[1]=f*w+x*R+p*L+g*ee,r[5]=f*v+x*N+p*B+g*W,r[9]=f*b+x*U+p*Y+g*ie,r[13]=f*C+x*q+p*O+g*se,r[2]=_*w+c*R+d*L+h*ee,r[6]=_*v+c*N+d*B+h*W,r[10]=_*b+c*U+d*Y+h*ie,r[14]=_*C+c*q+d*O+h*se,r[3]=m*w+y*R+M*L+S*ee,r[7]=m*v+y*N+M*B+S*W,r[11]=m*b+y*U+M*Y+S*ie,r[15]=m*C+y*q+M*O+S*se,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],l=e[5],o=e[9],u=e[13],f=e[2],x=e[6],p=e[10],g=e[14],_=e[3],c=e[7],d=e[11],h=e[15],m=o*g-u*p,y=l*g-u*x,M=l*p-o*x,S=a*g-u*f,w=a*p-o*f,v=a*x-l*f;return t*(c*m-d*y+h*M)-n*(_*m-d*S+h*w)+s*(_*y-c*S+h*v)-r*(_*M-c*w+d*v)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],l=e[9],o=e[2],u=e[6],f=e[10];return t*(a*f-l*u)-n*(r*f-l*o)+s*(r*u-a*o)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],u=e[7],f=e[8],x=e[9],p=e[10],g=e[11],_=e[12],c=e[13],d=e[14],h=e[15],m=t*l-n*a,y=t*o-s*a,M=t*u-r*a,S=n*o-s*l,w=n*u-r*l,v=s*u-r*o,b=f*c-x*_,C=f*d-p*_,R=f*h-g*_,N=x*d-p*c,U=x*h-g*c,q=p*h-g*d,L=m*q-y*U+M*N+S*R-w*C+v*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/L;return e[0]=(l*q-o*U+u*N)*B,e[1]=(s*U-n*q-r*N)*B,e[2]=(c*v-d*w+h*S)*B,e[3]=(p*w-x*v-g*S)*B,e[4]=(o*R-a*q-u*C)*B,e[5]=(t*q-s*R+r*C)*B,e[6]=(d*M-_*v-h*y)*B,e[7]=(f*v-p*M+g*y)*B,e[8]=(a*U-l*R+u*b)*B,e[9]=(n*R-t*U-r*b)*B,e[10]=(_*w-c*M+h*m)*B,e[11]=(x*M-f*w-g*m)*B,e[12]=(l*C-a*N-o*b)*B,e[13]=(t*N-n*C+s*b)*B,e[14]=(c*y-_*S-d*m)*B,e[15]=(f*S-x*y+p*m)*B,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,l=e.y,o=e.z,u=r*a,f=r*l;return this.set(u*a+n,u*l-s*o,u*o+s*l,0,u*l+s*o,f*l+n,f*o-s*a,0,u*o-s*l,f*o+s*a,r*o*o+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,l=t._z,o=t._w,u=r+r,f=a+a,x=l+l,p=r*u,g=r*f,_=r*x,c=a*f,d=a*x,h=l*x,m=o*u,y=o*f,M=o*x,S=n.x,w=n.y,v=n.z;return s[0]=(1-(c+h))*S,s[1]=(g+M)*S,s[2]=(_-y)*S,s[3]=0,s[4]=(g-M)*w,s[5]=(1-(p+h))*w,s[6]=(d+m)*w,s[7]=0,s[8]=(_+y)*v,s[9]=(d-m)*v,s[10]=(1-(p+c))*v,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=vs.set(s[0],s[1],s[2]).length(),l=vs.set(s[4],s[5],s[6]).length(),o=vs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),kn.copy(this);let u=1/a,f=1/l,x=1/o;return kn.elements[0]*=u,kn.elements[1]*=u,kn.elements[2]*=u,kn.elements[4]*=f,kn.elements[5]*=f,kn.elements[6]*=f,kn.elements[8]*=x,kn.elements[9]*=x,kn.elements[10]*=x,t.setFromRotationMatrix(kn),n.x=a,n.y=l,n.z=o,this}makePerspective(e,t,n,s,r,a,l=Nn,o=!1){let u=this.elements,f=2*r/(t-e),x=2*r/(n-s),p=(t+e)/(t-e),g=(n+s)/(n-s),_,c;if(o)_=r/(a-r),c=a*r/(a-r);else if(l===Nn)_=-(a+r)/(a-r),c=-2*a*r/(a-r);else if(l===zs)_=-a/(a-r),c=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return u[0]=f,u[4]=0,u[8]=p,u[12]=0,u[1]=0,u[5]=x,u[9]=g,u[13]=0,u[2]=0,u[6]=0,u[10]=_,u[14]=c,u[3]=0,u[7]=0,u[11]=-1,u[15]=0,this}makeOrthographic(e,t,n,s,r,a,l=Nn,o=!1){let u=this.elements,f=2/(t-e),x=2/(n-s),p=-(t+e)/(t-e),g=-(n+s)/(n-s),_,c;if(o)_=1/(a-r),c=a/(a-r);else if(l===Nn)_=-2/(a-r),c=-(a+r)/(a-r);else if(l===zs)_=-1/(a-r),c=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return u[0]=f,u[4]=0,u[8]=0,u[12]=p,u[1]=0,u[5]=x,u[9]=0,u[13]=g,u[2]=0,u[6]=0,u[10]=_,u[14]=c,u[3]=0,u[7]=0,u[11]=0,u[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Yo.prototype.isMatrix4=!0;var ht=Yo,vs=new P,kn=new ht,Df=new P(0,0,0),Uf=new P(1,1,1),Di=new P,Ca=new P,Sn=new P,Xh=new ht,qh=new Dn,xi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],l=s[8],o=s[1],u=s[5],f=s[9],x=s[2],p=s[6],g=s[10];switch(t){case"XYZ":this._y=Math.asin(nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,g),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,u),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(l,g),this._z=Math.atan2(o,u)):(this._y=Math.atan2(-x,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-x,g),this._z=Math.atan2(-a,u)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-nt(x,-1,1)),Math.abs(x)<.9999999?(this._x=Math.atan2(p,g),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,u));break;case"YZX":this._z=Math.asin(nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,u),this._y=Math.atan2(-x,r)):(this._x=0,this._y=Math.atan2(l,g));break;case"XZY":this._z=Math.asin(-nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,u),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-f,g),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Xh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Xh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return qh.setFromEuler(this),this.setFromQuaternion(qh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};xi.DEFAULT_ORDER="XYZ";var Fr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ff=0,Yh=new P,ys=new Dn,hi=new ht,Pa=new P,xr=new P,Of=new P,Bf=new Dn,Zh=new P(1,0,0),Jh=new P(0,1,0),$h=new P(0,0,1),Kh={type:"added"},zf={type:"removed"},Ms={type:"childadded",child:null},lc={type:"childremoved",child:null},Ct=class i extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ff++}),this.uuid=fs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new P,t=new xi,n=new Dn,s=new P(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ht},normalMatrix:{value:new We}}),this.matrix=new ht,this.matrixWorld=new ht,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Fr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.multiply(ys),this}rotateOnWorldAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.premultiply(ys),this}rotateX(e){return this.rotateOnAxis(Zh,e)}rotateY(e){return this.rotateOnAxis(Jh,e)}rotateZ(e){return this.rotateOnAxis($h,e)}translateOnAxis(e,t){return Yh.copy(e).applyQuaternion(this.quaternion),this.position.add(Yh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Zh,e)}translateY(e){return this.translateOnAxis(Jh,e)}translateZ(e){return this.translateOnAxis($h,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Pa.copy(e):Pa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(xr,Pa,this.up):hi.lookAt(Pa,xr,this.up),this.quaternion.setFromRotationMatrix(hi),s&&(hi.extractRotation(s.matrixWorld),ys.setFromRotationMatrix(hi),this.quaternion.premultiply(ys.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(He("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Kh),Ms.child=e,this.dispatchEvent(Ms),Ms.child=null):He("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(zf),lc.child=e,this.dispatchEvent(lc),lc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),hi.multiply(e.parent.matrixWorld)),e.applyMatrix4(hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Kh),Ms.child=e,this.dispatchEvent(Ms),Ms.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,e,Of),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,Bf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,l=r.length;a<l;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(l=>({...l})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let o=l.shapes;if(Array.isArray(o))for(let u=0,f=o.length;u<f;u++){let x=o[u];r(e.shapes,x)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let o=0,u=this.material.length;o<u;o++)l.push(r(e.materials,this.material[o]));s.material=l}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){let o=this.animations[l];s.animations.push(r(e.animations,o))}}if(t){let l=a(e.geometries),o=a(e.materials),u=a(e.textures),f=a(e.images),x=a(e.shapes),p=a(e.skeletons),g=a(e.animations),_=a(e.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),u.length>0&&(n.textures=u),f.length>0&&(n.images=f),x.length>0&&(n.shapes=x),p.length>0&&(n.skeletons=p),g.length>0&&(n.animations=g),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(l){let o=[];for(let u in l){let f=l[u];delete f.metadata,o.push(f)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ct.DEFAULT_UP=new P(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ce=class extends Ct{constructor(){super(),this.isGroup=!0,this.type="Group"}},kf={type:"move"},Hs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ce,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ce,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ce,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,l=this._targetRay,o=this._grip,u=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(u&&e.hand){a=!0;for(let c of e.hand.values()){let d=t.getJointPose(c,n),h=this._getHandJoint(u,c);d!==null&&(h.matrix.fromArray(d.transform.matrix),h.matrix.decompose(h.position,h.quaternion,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=d.radius),h.visible=d!==null}let f=u.joints["index-finger-tip"],x=u.joints["thumb-tip"],p=f.position.distanceTo(x.position),g=.02,_=.005;u.inputState.pinching&&p>g+_?(u.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!u.inputState.pinching&&p<=g-_&&(u.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:e,target:this})));l!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(kf)))}return l!==null&&(l.visible=s!==null),o!==null&&(o.visible=r!==null),u!==null&&(u.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ce;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},cd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ui={h:0,s:0,l:0},Ia={h:0,s:0,l:0};function cc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var De=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=nn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,tt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=tt.workingColorSpace){return this.r=e,this.g=t,this.b=n,tt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=tt.workingColorSpace){if(e=Pf(e,1),t=nt(t,0,1),n=nt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=cc(a,r,e+1/3),this.g=cc(a,r,e),this.b=cc(a,r,e-1/3)}return tt.colorSpaceToWorking(this,s),this}setStyle(e,t=nn){function n(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],l=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=nn){let n=cd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=mi(e.r),this.g=mi(e.g),this.b=mi(e.b),this}copyLinearToSRGB(e){return this.r=Fs(e.r),this.g=Fs(e.g),this.b=Fs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=nn){return tt.workingToColorSpace(ln.copy(this),e),Math.round(nt(ln.r*255,0,255))*65536+Math.round(nt(ln.g*255,0,255))*256+Math.round(nt(ln.b*255,0,255))}getHexString(e=nn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=tt.workingColorSpace){tt.workingToColorSpace(ln.copy(this),t);let n=ln.r,s=ln.g,r=ln.b,a=Math.max(n,s,r),l=Math.min(n,s,r),o,u,f=(l+a)/2;if(l===a)o=0,u=0;else{let x=a-l;switch(u=f<=.5?x/(a+l):x/(2-a-l),a){case n:o=(s-r)/x+(s<r?6:0);break;case s:o=(r-n)/x+2;break;case r:o=(n-s)/x+4;break}o/=6}return e.h=o,e.s=u,e.l=f,e}getRGB(e,t=tt.workingColorSpace){return tt.workingToColorSpace(ln.copy(this),t),e.r=ln.r,e.g=ln.g,e.b=ln.b,e}getStyle(e=nn){tt.workingToColorSpace(ln.copy(this),e);let t=ln.r,n=ln.g,s=ln.b;return e!==nn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ui),this.setHSL(Ui.h+e,Ui.s+t,Ui.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ui),e.getHSL(Ia);let n=ic(Ui.h,Ia.h,t),s=ic(Ui.s,Ia.s,t),r=ic(Ui.l,Ia.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new De;De.NAMES=cd;var Or=class extends Ct{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new xi,this.environmentIntensity=1,this.environmentRotation=new xi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Gn=new P,ui=new P,hc=new P,di=new P,Ss=new P,bs=new P,jh=new P,uc=new P,dc=new P,fc=new P,pc=new Rt,mc=new Rt,gc=new Rt,jn=class i{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Gn.subVectors(e,t),s.cross(Gn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Gn.subVectors(s,t),ui.subVectors(n,t),hc.subVectors(e,t);let a=Gn.dot(Gn),l=Gn.dot(ui),o=Gn.dot(hc),u=ui.dot(ui),f=ui.dot(hc),x=a*u-l*l;if(x===0)return r.set(0,0,0),null;let p=1/x,g=(u*o-l*f)*p,_=(a*f-l*o)*p;return r.set(1-g-_,_,g)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,di)===null?!1:di.x>=0&&di.y>=0&&di.x+di.y<=1}static getInterpolation(e,t,n,s,r,a,l,o){return this.getBarycoord(e,t,n,s,di)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,di.x),o.addScaledVector(a,di.y),o.addScaledVector(l,di.z),o)}static getInterpolatedAttribute(e,t,n,s,r,a){return pc.setScalar(0),mc.setScalar(0),gc.setScalar(0),pc.fromBufferAttribute(e,t),mc.fromBufferAttribute(e,n),gc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(pc,r.x),a.addScaledVector(mc,r.y),a.addScaledVector(gc,r.z),a}static isFrontFacing(e,t,n,s){return Gn.subVectors(n,t),ui.subVectors(e,t),Gn.cross(ui).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Gn.subVectors(this.c,this.b),ui.subVectors(this.a,this.b),Gn.cross(ui).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,l;Ss.subVectors(s,n),bs.subVectors(r,n),uc.subVectors(e,n);let o=Ss.dot(uc),u=bs.dot(uc);if(o<=0&&u<=0)return t.copy(n);dc.subVectors(e,s);let f=Ss.dot(dc),x=bs.dot(dc);if(f>=0&&x<=f)return t.copy(s);let p=o*x-f*u;if(p<=0&&o>=0&&f<=0&&o-f>0)return a=o/(o-f),t.copy(n).addScaledVector(Ss,a);fc.subVectors(e,r);let g=Ss.dot(fc),_=bs.dot(fc);if(_>=0&&g<=_)return t.copy(r);let c=g*u-o*_;if(c<=0&&u>=0&&_<=0)return l=u/(u-_),t.copy(n).addScaledVector(bs,l);let d=f*_-g*x;if(d<=0&&x-f>=0&&g-_>=0)return jh.subVectors(r,s),l=(x-f)/(x-f+(g-_)),t.copy(s).addScaledVector(jh,l);let h=1/(d+c+p);return a=c*h,l=p*h,t.copy(n).addScaledVector(Ss,a).addScaledVector(bs,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ti=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Hn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Hn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Hn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,l=r.count;a<l;a++)e.isMesh===!0?e.getVertexPosition(a,Hn):Hn.fromBufferAttribute(r,a),Hn.applyMatrix4(e.matrixWorld),this.expandByPoint(Hn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),La.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),La.copy(n.boundingBox)),La.applyMatrix4(e.matrixWorld),this.union(La)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Hn),Hn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(_r),Na.subVectors(this.max,_r),Es.subVectors(e.a,_r),Ts.subVectors(e.b,_r),ws.subVectors(e.c,_r),Fi.subVectors(Ts,Es),Oi.subVectors(ws,Ts),es.subVectors(Es,ws);let t=[0,-Fi.z,Fi.y,0,-Oi.z,Oi.y,0,-es.z,es.y,Fi.z,0,-Fi.x,Oi.z,0,-Oi.x,es.z,0,-es.x,-Fi.y,Fi.x,0,-Oi.y,Oi.x,0,-es.y,es.x,0];return!xc(t,Es,Ts,ws,Na)||(t=[1,0,0,0,1,0,0,0,1],!xc(t,Es,Ts,ws,Na))?!1:(Da.crossVectors(Fi,Oi),t=[Da.x,Da.y,Da.z],xc(t,Es,Ts,ws,Na))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Hn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Hn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(fi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},fi=[new P,new P,new P,new P,new P,new P,new P,new P],Hn=new P,La=new ti,Es=new P,Ts=new P,ws=new P,Fi=new P,Oi=new P,es=new P,_r=new P,Na=new P,Da=new P,ts=new P;function xc(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ts.fromArray(i,r);let l=s.x*Math.abs(ts.x)+s.y*Math.abs(ts.y)+s.z*Math.abs(ts.z),o=e.dot(ts),u=t.dot(ts),f=n.dot(ts);if(Math.max(-Math.max(o,u,f),Math.min(o,u,f))>l)return!1}return!0}var zt=new P,Ua=new ue,Gf=0,gt=class extends ei{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Gf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=th,this.updateRanges=[],this.gpuType=On,this.version=0,this._normalizationScale=e!==void 0?Ul(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ua.fromBufferAttribute(this,t),Ua.applyMatrix3(e),this.setXY(t,Ua.x,Ua.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix3(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix4(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyNormalMatrix(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.transformDirection(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):od(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ld(e,this.array)}};var Br=class extends gt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var zr=class extends gt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ze=class extends gt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Hf=new ti,vr=new P,_c=new P,ni=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Hf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vr.subVectors(e,this.center);let t=vr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(vr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_c.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vr.copy(e.center).add(_c)),this.expandByPoint(vr.copy(e.center).sub(_c))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Vf=0,Ln=new ht,vc=new Ct,As=new P,bn=new ti,yr=new ti,Kt=new P,ut=class i extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Vf++}),this.uuid=fs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Rf(e)?zr:Br)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new We().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ln.makeRotationFromQuaternion(e),this.applyMatrix4(Ln),this}rotateX(e){return Ln.makeRotationX(e),this.applyMatrix4(Ln),this}rotateY(e){return Ln.makeRotationY(e),this.applyMatrix4(Ln),this}rotateZ(e){return Ln.makeRotationZ(e),this.applyMatrix4(Ln),this}translate(e,t,n){return Ln.makeTranslation(e,t,n),this.applyMatrix4(Ln),this}scale(e,t,n){return Ln.makeScale(e,t,n),this.applyMatrix4(Ln),this}lookAt(e){return vc.lookAt(e),vc.updateMatrix(),this.applyMatrix4(vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(As).negate(),this.translate(As.x,As.y,As.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ze(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){He("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];bn.setFromBufferAttribute(r),this.morphTargetsRelative?(Kt.addVectors(this.boundingBox.min,bn.min),this.boundingBox.expandByPoint(Kt),Kt.addVectors(this.boundingBox.max,bn.max),this.boundingBox.expandByPoint(Kt)):(this.boundingBox.expandByPoint(bn.min),this.boundingBox.expandByPoint(bn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&He('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ni);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){He("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){let n=this.boundingSphere.center;if(bn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let l=t[r];yr.setFromBufferAttribute(l),this.morphTargetsRelative?(Kt.addVectors(bn.min,yr.min),bn.expandByPoint(Kt),Kt.addVectors(bn.max,yr.max),bn.expandByPoint(Kt)):(bn.expandByPoint(yr.min),bn.expandByPoint(yr.max))}bn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Kt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Kt));if(t)for(let r=0,a=t.length;r<a;r++){let l=t[r],o=this.morphTargetsRelative;for(let u=0,f=l.count;u<f;u++)Kt.fromBufferAttribute(l,u),o&&(As.fromBufferAttribute(e,u),Kt.add(As)),s=Math.max(s,n.distanceToSquared(Kt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&He('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){He("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new gt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let l=[],o=[],u=new Uint8Array(n.count);for(let C=0;C<n.count;C++)l[C]=new P,o[C]=new P;let f=new P,x=new P,p=new P,g=new ue,_=new ue,c=new ue,d=new P,h=new P;function m(C,R,N){u[C]=u[R]=u[N]=1,f.fromBufferAttribute(n,C),x.fromBufferAttribute(n,R),p.fromBufferAttribute(n,N),g.fromBufferAttribute(r,C),_.fromBufferAttribute(r,R),c.fromBufferAttribute(r,N),x.sub(f),p.sub(f),_.sub(g),c.sub(g);let U=1/(_.x*c.y-c.x*_.y);isFinite(U)&&(d.copy(x).multiplyScalar(c.y).addScaledVector(p,-_.y).multiplyScalar(U),h.copy(p).multiplyScalar(_.x).addScaledVector(x,-c.x).multiplyScalar(U),l[C].add(d),l[R].add(d),l[N].add(d),o[C].add(h),o[R].add(h),o[N].add(h))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let C=0,R=y.length;C<R;++C){let N=y[C],U=N.start,q=N.count;for(let L=U,B=U+q;L<B;L+=3)m(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let M=new P,S=new P,w=new P,v=new P;function b(C){w.fromBufferAttribute(s,C),v.copy(w);let R=l[C];M.copy(R),M.sub(w.multiplyScalar(w.dot(R))).normalize(),S.crossVectors(v,R);let U=S.dot(o[C])<0?-1:1;a.setXYZW(C,M.x,M.y,M.z,U)}for(let C=0,R=n.count;C<R;++C)u[C]&&b(C);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new gt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let p=0,g=n.count;p<g;p++)n.setXYZ(p,0,0,0);let s=new P,r=new P,a=new P,l=new P,o=new P,u=new P,f=new P,x=new P;if(e)for(let p=0,g=e.count;p<g;p+=3){let _=e.getX(p+0),c=e.getX(p+1),d=e.getX(p+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,c),a.fromBufferAttribute(t,d),f.subVectors(a,r),x.subVectors(s,r),f.cross(x),l.fromBufferAttribute(n,_),o.fromBufferAttribute(n,c),u.fromBufferAttribute(n,d),l.add(f),o.add(f),u.add(f),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(c,o.x,o.y,o.z),n.setXYZ(d,u.x,u.y,u.z)}else for(let p=0,g=t.count;p<g;p+=3)s.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),a.fromBufferAttribute(t,p+2),f.subVectors(a,r),x.subVectors(s,r),f.cross(x),n.setXYZ(p+0,f.x,f.y,f.z),n.setXYZ(p+1,f.x,f.y,f.z),n.setXYZ(p+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Kt.fromBufferAttribute(e,t),Kt.normalize(),e.setXYZ(t,Kt.x,Kt.y,Kt.z)}toNonIndexed(){function e(l,o){let u=l.array,f=l.itemSize,x=l.normalized,p=new u.constructor(o.length*f),g=0,_=0;for(let c=0,d=o.length;c<d;c++){l.isInterleavedBufferAttribute?g=o[c]*l.data.stride+l.offset:g=o[c]*f;for(let h=0;h<f;h++)p[_++]=u[g++]}return new gt(p,f,x)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let l in s){let o=s[l],u=e(o,n);t.setAttribute(l,u)}let r=this.morphAttributes;for(let l in r){let o=[],u=r[l];for(let f=0,x=u.length;f<x;f++){let p=u[f],g=e(p,n);o.push(g)}t.morphAttributes[l]=o}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let l=0,o=a.length;l<o;l++){let u=a[l];t.addGroup(u.start,u.count,u.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let o=this.parameters;for(let u in o)o[u]!==void 0&&(e[u]=o[u]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let o in n){let u=n[o];e.data.attributes[o]=u.toJSON(e.data)}let s={},r=!1;for(let o in this.morphAttributes){let u=this.morphAttributes[o],f=[];for(let x=0,p=u.length;x<p;x++){let g=u[x];f.push(g.toJSON(e.data))}f.length>0&&(s[o]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let l=this.boundingSphere;return l!==null&&(e.data.boundingSphere=l.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let u in s){let f=s[u];this.setAttribute(u,f.clone(t))}let r=e.morphAttributes;for(let u in r){let f=[],x=r[u];for(let p=0,g=x.length;p<g;p++)f.push(x[p].clone(t));this.morphAttributes[u]=f}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let u=0,f=a.length;u<f;u++){let x=a[u];this.addGroup(x.start,x.count,x.materialIndex)}let l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());let o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},kr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=th,this.updateRanges=[],this.version=0,this.uuid=fs()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Qh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Qh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Qh(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=fs()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var fn=new P,Vs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Ul(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix4(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyNormalMatrix(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.transformDirection(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Dr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new gt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Dr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):od(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ld(e,this.data.array)}},yc=new P,Wf=new P,Xf=new We,Vn=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=yc.subVectors(n,t).cross(Wf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(yc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Xf.getNormalMatrix(e),s=this.coplanarPoint(yc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},qf=0,Wn=class extends ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:qf++}),this.uuid=fs(),this.name="",this.type="Material",this.blending=Xi,this.side=ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hc,this.blendDst=Vc,this.blendEquation=cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new De(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=$u,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=oo,this.stencilZFail=oo,this.stencilZPass=oo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let l in r){let o=r[l];delete o.metadata,a.push(o)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new De().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Vn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ue().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ue().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Ws=class extends Wn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new De(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Rs,Mr=new P,Cs=new P,Ps=new P,Is=new ue,Sr=new ue,hd=new ht,Fa=new P,br=new P,Oa=new P,eu=new ue,Mc=new ue,tu=new ue,Gr=class extends Ct{constructor(e=new Ws){if(super(),this.isSprite=!0,this.type="Sprite",Rs===void 0){Rs=new ut;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new kr(t,5);Rs.setIndex([0,1,2,0,2,3]),Rs.setAttribute("position",new Vs(n,3,0,!1)),Rs.setAttribute("uv",new Vs(n,2,3,!1))}this.geometry=Rs,this.material=e,this.center=new ue(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&He('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Cs.setFromMatrixScale(this.matrixWorld),hd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ps.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Cs.multiplyScalar(-Ps.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Ba(Fa.set(-.5,-.5,0),Ps,a,Cs,s,r),Ba(br.set(.5,-.5,0),Ps,a,Cs,s,r),Ba(Oa.set(.5,.5,0),Ps,a,Cs,s,r),eu.set(0,0),Mc.set(1,0),tu.set(1,1);let l=e.ray.intersectTriangle(Fa,br,Oa,!1,Mr);if(l===null&&(Ba(br.set(-.5,.5,0),Ps,a,Cs,s,r),Mc.set(0,1),l=e.ray.intersectTriangle(Fa,Oa,br,!1,Mr),l===null))return;let o=e.ray.origin.distanceTo(Mr);o<e.near||o>e.far||t.push({distance:o,point:Mr.clone(),uv:jn.getInterpolation(Mr,Fa,br,Oa,eu,Mc,tu,new ue),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Ba(i,e,t,n,s,r){Is.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Sr.x=r*Is.x-s*Is.y,Sr.y=s*Is.x+r*Is.y):Sr.copy(Is),i.copy(e),i.x+=Sr.x,i.y+=Sr.y,i.applyMatrix4(hd)}var pi=new P,Sc=new P,za=new P,ka=new P,Xs=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(pi.copy(this.origin).addScaledVector(this.direction,t),pi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Sc.copy(e).add(t).multiplyScalar(.5),za.copy(t).sub(e).normalize(),ka.copy(this.origin).sub(Sc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(za),l=ka.dot(this.direction),o=-ka.dot(za),u=ka.lengthSq(),f=Math.abs(1-a*a),x,p,g,_;if(f>0)if(x=a*o-l,p=a*l-o,_=r*f,x>=0)if(p>=-_)if(p<=_){let c=1/f;x*=c,p*=c,g=x*(x+a*p+2*l)+p*(a*x+p+2*o)+u}else p=r,x=Math.max(0,-(a*p+l)),g=-x*x+p*(p+2*o)+u;else p=-r,x=Math.max(0,-(a*p+l)),g=-x*x+p*(p+2*o)+u;else p<=-_?(x=Math.max(0,-(-a*r+l)),p=x>0?-r:Math.min(Math.max(-r,-o),r),g=-x*x+p*(p+2*o)+u):p<=_?(x=0,p=Math.min(Math.max(-r,-o),r),g=p*(p+2*o)+u):(x=Math.max(0,-(a*r+l)),p=x>0?r:Math.min(Math.max(-r,-o),r),g=-x*x+p*(p+2*o)+u);else p=a>0?-r:r,x=Math.max(0,-(a*p+l)),g=-x*x+p*(p+2*o)+u;return n&&n.copy(this.origin).addScaledVector(this.direction,x),s&&s.copy(Sc).addScaledVector(za,p),g}intersectSphere(e,t){if(e.radius<0)return null;pi.subVectors(e.center,this.origin);let n=pi.dot(this.direction),s=pi.dot(pi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),l=n-a,o=n+a;return o<0?null:l<0?this.at(o,t):this.at(l,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,l,o,u=1/this.direction.x,f=1/this.direction.y,x=1/this.direction.z,p=this.origin;return u>=0?(n=(e.min.x-p.x)*u,s=(e.max.x-p.x)*u):(n=(e.max.x-p.x)*u,s=(e.min.x-p.x)*u),f>=0?(r=(e.min.y-p.y)*f,a=(e.max.y-p.y)*f):(r=(e.max.y-p.y)*f,a=(e.min.y-p.y)*f),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),x>=0?(l=(e.min.z-p.z)*x,o=(e.max.z-p.z)*x):(l=(e.max.z-p.z)*x,o=(e.min.z-p.z)*x),n>o||l>s)||((l>n||n!==n)&&(n=l),(o<s||s!==s)&&(s=o),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,pi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,l=this.direction,o=l.x,u=l.y,f=l.z,x=e.x-a.x,p=e.y-a.y,g=e.z-a.z,_=t.x-a.x,c=t.y-a.y,d=t.z-a.z,h=n.x-a.x,m=n.y-a.y,y=n.z-a.z,M=Math.abs(o),S=Math.abs(u),w=Math.abs(f),v,b,C,R,N,U,q,L,B,Y,O,ee;if(M>=S&&M>=w?(C=o,U=x,B=_,ee=h,o>=0?(v=u,b=f,R=p,N=g,q=c,L=d,Y=m,O=y):(v=f,b=u,R=g,N=p,q=d,L=c,Y=y,O=m)):S>=w?(C=u,U=p,B=c,ee=m,u>=0?(v=f,b=o,R=g,N=x,q=d,L=_,Y=y,O=h):(v=o,b=f,R=x,N=g,q=_,L=d,Y=h,O=y)):(C=f,U=g,B=d,ee=y,f>=0?(v=o,b=u,R=x,N=p,q=_,L=c,Y=h,O=m):(v=u,b=o,R=p,N=x,q=c,L=_,Y=m,O=h)),C===0)return null;let W=v/C,ie=b/C,se=1/C,z=R-W*U,oe=N-ie*U,Z=q-W*B,re=L-ie*B,ye=Y-W*ee,Pe=O-ie*ee,de=ye*re-Pe*Z,Te=z*Pe-oe*ye,xt=Z*oe-re*z;if(s){if(de<0||Te<0||xt<0)return null}else if((de<0||Te<0||xt<0)&&(de>0||Te>0||xt>0))return null;let Oe=de+Te+xt;if(Oe===0)return null;let _t=se*(de*U+Te*B+xt*ee);return(Oe>0?_t<0:_t>0)?null:this.at(_t/Oe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xn=class extends Wn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.combine=Wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},nu=new ht,ns=new Xs,Ga=new ni,iu=new P,Ha=new P,Va=new P,Wa=new P,bc=new P,Xa=new P,su=new P,qa=new P,kt=class extends Ct{constructor(e=new ut,t=new Xn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let l=this.morphTargetInfluences;if(r&&l){Xa.set(0,0,0);for(let o=0,u=r.length;o<u;o++){let f=l[o],x=r[o];f!==0&&(bc.fromBufferAttribute(x,e),a?Xa.addScaledVector(bc,f):Xa.addScaledVector(bc.sub(t),f))}t.add(Xa)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ga.copy(n.boundingSphere),Ga.applyMatrix4(r),ns.copy(e.ray).recast(e.near),!(Ga.containsPoint(ns.origin)===!1&&(ns.intersectSphere(Ga,iu)===null||ns.origin.distanceToSquared(iu)>(e.far-e.near)**2))&&(nu.copy(r).invert(),ns.copy(e.ray).applyMatrix4(nu),!(n.boundingBox!==null&&ns.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ns)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,l=r.index,o=r.attributes.position,u=r.attributes.uv,f=r.attributes.uv1,x=r.attributes.normal,p=r.groups,g=r.drawRange;if(l!==null)if(Array.isArray(a))for(let _=0,c=p.length;_<c;_++){let d=p[_],h=a[d.materialIndex],m=Math.max(d.start,g.start),y=Math.min(l.count,Math.min(d.start+d.count,g.start+g.count));for(let M=m,S=y;M<S;M+=3){let w=l.getX(M),v=l.getX(M+1),b=l.getX(M+2);s=Ya(this,h,e,n,u,f,x,w,v,b),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let _=Math.max(0,g.start),c=Math.min(l.count,g.start+g.count);for(let d=_,h=c;d<h;d+=3){let m=l.getX(d),y=l.getX(d+1),M=l.getX(d+2);s=Ya(this,a,e,n,u,f,x,m,y,M),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}else if(o!==void 0)if(Array.isArray(a))for(let _=0,c=p.length;_<c;_++){let d=p[_],h=a[d.materialIndex],m=Math.max(d.start,g.start),y=Math.min(o.count,Math.min(d.start+d.count,g.start+g.count));for(let M=m,S=y;M<S;M+=3){let w=M,v=M+1,b=M+2;s=Ya(this,h,e,n,u,f,x,w,v,b),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let _=Math.max(0,g.start),c=Math.min(o.count,g.start+g.count);for(let d=_,h=c;d<h;d+=3){let m=d,y=d+1,M=d+2;s=Ya(this,a,e,n,u,f,x,m,y,M),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}}};function Yf(i,e,t,n,s,r,a,l){let o;if(e.side===Gt?o=n.intersectTriangle(a,r,s,!0,l):o=n.intersectTriangle(s,r,a,e.side===ii,l),o===null)return null;qa.copy(l),qa.applyMatrix4(i.matrixWorld);let u=t.ray.origin.distanceTo(qa);return u<t.near||u>t.far?null:{distance:u,point:qa.clone(),object:i}}function Ya(i,e,t,n,s,r,a,l,o,u){i.getVertexPosition(l,Ha),i.getVertexPosition(o,Va),i.getVertexPosition(u,Wa);let f=Yf(i,e,t,n,Ha,Va,Wa,su);if(f){let x=new P;jn.getBarycoord(su,Ha,Va,Wa,x),s&&(f.uv=jn.getInterpolatedAttribute(s,l,o,u,x,new ue)),r&&(f.uv1=jn.getInterpolatedAttribute(r,l,o,u,x,new ue)),a&&(f.normal=jn.getInterpolatedAttribute(a,l,o,u,x,new P),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let p={a:l,b:o,c:u,normal:new P,materialIndex:0};jn.getNormal(Ha,Va,Wa,p.normal),f.face=p,f.barycoord=x}return f}var Hr=class extends mn{constructor(e=null,t=1,n=1,s,r,a,l,o,u=jt,f=jt,x,p){super(null,a,l,o,u,f,s,r,x,p),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var qs=class extends gt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ls=new ht,ru=new ht,Za=[],au=new ti,Zf=new ht,Er=new kt,Tr=new ni,_i=class extends kt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new qs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Zf)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ti),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),au.copy(e.boundingBox).applyMatrix4(Ls),this.boundingBox.union(au)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ni),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ls),Tr.copy(e.boundingSphere).applyMatrix4(Ls),this.boundingSphere.union(Tr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let l=0;l<n.length;l++)n[l]=s[a+l]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Er.geometry=this.geometry,Er.material=this.material,Er.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Tr.copy(this.boundingSphere),Tr.applyMatrix4(n),e.ray.intersectsSphere(Tr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ls),ru.multiplyMatrices(n,Ls),Er.matrixWorld=ru,Er.raycast(e,Za);for(let a=0,l=Za.length;a<l;a++){let o=Za[a];o.instanceId=r,o.object=this,t.push(o)}Za.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new qs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Hr(new Float32Array(s*this.count),s,this.count,el,On));let r=this.morphTexture.source.data.data,a=0;for(let u=0;u<n.length;u++)a+=n[u];let l=this.geometry.morphTargetsRelative?1:1-a,o=s*e;return r[o]=l,r.set(n,o+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},is=new ni,Jf=new ue(.5,.5),Ja=new P,zi=class{constructor(e=new Vn,t=new Vn,n=new Vn,s=new Vn,r=new Vn,a=new Vn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Nn,n=!1){let s=this.planes,r=e.elements,a=r[0],l=r[1],o=r[2],u=r[3],f=r[4],x=r[5],p=r[6],g=r[7],_=r[8],c=r[9],d=r[10],h=r[11],m=r[12],y=r[13],M=r[14],S=r[15];if(s[0].setComponents(u-a,g-f,h-_,S-m).normalize(),s[1].setComponents(u+a,g+f,h+_,S+m).normalize(),s[2].setComponents(u+l,g+x,h+c,S+y).normalize(),s[3].setComponents(u-l,g-x,h-c,S-y).normalize(),n)s[4].setComponents(o,p,d,M).normalize(),s[5].setComponents(u-o,g-p,h-d,S-M).normalize();else if(s[4].setComponents(u-o,g-p,h-d,S-M).normalize(),t===Nn)s[5].setComponents(u+o,g+p,h+d,S+M).normalize();else if(t===zs)s[5].setComponents(o,p,d,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),is.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),is.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(is)}intersectsSprite(e){is.center.set(0,0,0);let t=Jf.distanceTo(e.center);return is.radius=.7071067811865476+t,is.applyMatrix4(e.matrixWorld),this.intersectsSphere(is)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Ja.x=s.normal.x>0?e.max.x:e.min.x,Ja.y=s.normal.y>0?e.max.y:e.min.y,Ja.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ja)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ou=new ht,bo=class i{constructor(){this.coordinateSystem=Nn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];ou.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new zi),n[s].setFromProjectionMatrix(ou,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new zi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Ys=class extends Wn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new De(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Eo=new P,To=new P,lu=new ht,wr=new Xs,$a=new ni,Ec=new P,cu=new P,wo=class extends Ct{constructor(e=new ut,t=new Ys){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Eo.fromBufferAttribute(t,s-1),To.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Eo.distanceTo(To);e.setAttribute("lineDistance",new Ze(n,1))}else Be("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$a.copy(n.boundingSphere),$a.applyMatrix4(s),$a.radius+=r,e.ray.intersectsSphere($a)===!1)return;lu.copy(s).invert(),wr.copy(e.ray).applyMatrix4(lu);let l=r/((this.scale.x+this.scale.y+this.scale.z)/3),o=l*l,u=this.isLineSegments?2:1,f=n.index,p=n.attributes.position;if(f!==null){let g=Math.max(0,a.start),_=Math.min(f.count,a.start+a.count);for(let c=g,d=_-1;c<d;c+=u){let h=f.getX(c),m=f.getX(c+1),y=Ka(this,e,wr,o,h,m,c);y&&t.push(y)}if(this.isLineLoop){let c=f.getX(_-1),d=f.getX(g),h=Ka(this,e,wr,o,c,d,_-1);h&&t.push(h)}}else{let g=Math.max(0,a.start),_=Math.min(p.count,a.start+a.count);for(let c=g,d=_-1;c<d;c+=u){let h=Ka(this,e,wr,o,c,c+1,c);h&&t.push(h)}if(this.isLineLoop){let c=Ka(this,e,wr,o,_-1,g,_-1);c&&t.push(c)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}};function Ka(i,e,t,n,s,r,a){let l=i.geometry.attributes.position;if(Eo.fromBufferAttribute(l,s),To.fromBufferAttribute(l,r),t.distanceSqToSegment(Eo,To,Ec,cu)>n)return;Ec.applyMatrix4(i.matrixWorld);let u=e.ray.origin.distanceTo(Ec);if(!(u<e.near||u>e.far))return{distance:u,point:cu.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var hu=new P,uu=new P,ss=class extends wo{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)hu.fromBufferAttribute(t,s),uu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+hu.distanceTo(uu);e.setAttribute("lineDistance",new Ze(n,1))}else Be("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Zs=class extends Wn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new De(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},du=new ht,Dc=new Xs,ja=new ni,Qa=new P,vi=class extends Ct{constructor(e=new ut,t=new Zs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ja.copy(n.boundingSphere),ja.applyMatrix4(s),ja.radius+=r,e.ray.intersectsSphere(ja)===!1)return;du.copy(s).invert(),Dc.copy(e.ray).applyMatrix4(du);let l=r/((this.scale.x+this.scale.y+this.scale.z)/3),o=l*l,u=n.index,x=n.attributes.position;if(u!==null){let p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let _=p,c=g;_<c;_++){let d=u.getX(_);Qa.fromBufferAttribute(x,d),fu(Qa,d,o,s,e,t,this)}}else{let p=Math.max(0,a.start),g=Math.min(x.count,a.start+a.count);for(let _=p,c=g;_<c;_++)Qa.fromBufferAttribute(x,_),fu(Qa,_,o,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}};function fu(i,e,t,n,s,r,a){let l=Dc.distanceSqToPoint(i);if(l<t){let o=new P;Dc.closestPointToPoint(i,o),o.applyMatrix4(n);let u=s.ray.origin.distanceTo(o);if(u<s.near||u>s.far)return;r.push({distance:u,distanceToRay:Math.sqrt(l),point:o,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Vr=class extends mn{constructor(e=[],t=us,n,s,r,a,l,o,u,f){super(e,t,n,s,r,a,l,o,u,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},yi=class extends mn{constructor(e,t,n,s,r,a,l,o,u){super(e,t,n,s,r,a,l,o,u),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Mi=class extends mn{constructor(e,t,n=qn,s,r,a,l=jt,o=jt,u,f=gi,x=1){if(f!==gi&&f!==Ei)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let p={width:e,height:t,depth:x};super(p,s,r,a,l,o,f,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Gs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Wr=class extends Mi{constructor(e,t=qn,n=us,s,r,a=jt,l=jt,o,u=gi){let f={width:e,height:e,depth:1},x=[f,f,f,f,f,f];super(e,e,t,n,s,r,a,l,o,u),this.image=x,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Xr=class extends mn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},St=class i extends ut{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let l=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let o=[],u=[],f=[],x=[],p=0,g=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(o),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(f,3)),this.setAttribute("uv",new Ze(x,2));function _(c,d,h,m,y,M,S,w,v,b,C){let R=M/v,N=S/b,U=M/2,q=S/2,L=w/2,B=v+1,Y=b+1,O=0,ee=0,W=new P;for(let ie=0;ie<Y;ie++){let se=ie*N-q;for(let z=0;z<B;z++){let oe=z*R-U;W[c]=oe*m,W[d]=se*y,W[h]=L,u.push(W.x,W.y,W.z),W[c]=0,W[d]=0,W[h]=w>0?1:-1,f.push(W.x,W.y,W.z),x.push(z/v),x.push(1-ie/b),O+=1}}for(let ie=0;ie<b;ie++)for(let se=0;se<v;se++){let z=p+se+B*ie,oe=p+se+B*(ie+1),Z=p+(se+1)+B*(ie+1),re=p+(se+1)+B*ie;o.push(z,oe,re),o.push(oe,Z,re),ee+=6}l.addGroup(g,ee,C),g+=ee,p+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},qr=class i extends ut{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],l=[],o=[],u=[],f=t/2,x=Math.PI/2*e,p=t,g=2*x+p,_=n*2+r,c=s+1,d=new P,h=new P;for(let m=0;m<=_;m++){let y=0,M=0,S=0,w=0;if(m<=n){let C=m/n,R=C*Math.PI/2;M=-f-e*Math.cos(R),S=e*Math.sin(R),w=-e*Math.cos(R),y=C*x}else if(m<=n+r){let C=(m-n)/r;M=-f+C*t,S=e,w=0,y=x+C*p}else{let C=(m-n-r)/n,R=C*Math.PI/2;M=f+e*Math.sin(R),S=e*Math.cos(R),w=e*Math.sin(R),y=x+p+C*x}let v=Math.max(0,Math.min(1,y/g)),b=0;m===0?b=.5/s:m===_&&(b=-.5/s);for(let C=0;C<=s;C++){let R=C/s,N=R*Math.PI*2,U=Math.sin(N),q=Math.cos(N);h.x=-S*q,h.y=M,h.z=S*U,l.push(h.x,h.y,h.z),d.set(-S*q,w,S*U),d.normalize(),o.push(d.x,d.y,d.z),u.push(R+b,v)}if(m>0){let C=(m-1)*c;for(let R=0;R<s;R++){let N=C+R,U=C+R+1,q=m*c+R,L=m*c+R+1;a.push(N,U,q),a.push(U,L,q)}}}this.setIndex(a),this.setAttribute("position",new Ze(l,3)),this.setAttribute("normal",new Ze(o,3)),this.setAttribute("uv",new Ze(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Un=class i extends ut{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],l=[],o=[],u=new P,f=new ue;a.push(0,0,0),l.push(0,0,1),o.push(.5,.5);for(let x=0,p=3;x<=t;x++,p+=3){let g=n+x/t*s;u.x=e*Math.cos(g),u.y=e*Math.sin(g),a.push(u.x,u.y,u.z),l.push(0,0,1),f.x=(a[p]/e+1)/2,f.y=(a[p+1]/e+1)/2,o.push(f.x,f.y)}for(let x=1;x<=t;x++)r.push(x,x+1,0);this.setIndex(r),this.setAttribute("position",new Ze(a,3)),this.setAttribute("normal",new Ze(l,3)),this.setAttribute("uv",new Ze(o,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ot=class i extends ut{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,l=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:l,thetaLength:o};let u=this;s=Math.floor(s),r=Math.floor(r);let f=[],x=[],p=[],g=[],_=0,c=[],d=n/2,h=0;m(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(f),this.setAttribute("position",new Ze(x,3)),this.setAttribute("normal",new Ze(p,3)),this.setAttribute("uv",new Ze(g,2));function m(){let M=new P,S=new P,w=0,v=(t-e)/n;for(let b=0;b<=r;b++){let C=[],R=b/r,N=R*(t-e)+e;for(let U=0;U<=s;U++){let q=U/s,L=q*o+l,B=Math.sin(L),Y=Math.cos(L);S.x=N*B,S.y=-R*n+d,S.z=N*Y,x.push(S.x,S.y,S.z),M.set(B,v,Y).normalize(),p.push(M.x,M.y,M.z),g.push(q,1-R),C.push(_++)}c.push(C)}for(let b=0;b<s;b++)for(let C=0;C<r;C++){let R=c[C][b],N=c[C+1][b],U=c[C+1][b+1],q=c[C][b+1];(e>0||C!==0)&&(f.push(R,N,q),w+=3),(t>0||C!==r-1)&&(f.push(N,U,q),w+=3)}u.addGroup(h,w,0),h+=w}function y(M){let S=_,w=new ue,v=new P,b=0,C=M===!0?e:t,R=M===!0?1:-1;for(let U=1;U<=s;U++)x.push(0,d*R,0),p.push(0,R,0),g.push(.5,.5),_++;let N=_;for(let U=0;U<=s;U++){let L=U/s*o+l,B=Math.cos(L),Y=Math.sin(L);v.x=C*Y,v.y=d*R,v.z=C*B,x.push(v.x,v.y,v.z),p.push(0,R,0),w.x=B*.5+.5,w.y=Y*.5*R+.5,g.push(w.x,w.y),_++}for(let U=0;U<s;U++){let q=S+U,L=N+U;M===!0?f.push(L,L+1,q):f.push(L+1,L,q),b+=3}u.addGroup(h,b,M===!0?1:2),h+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},it=class i extends ot{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,l=Math.PI*2){super(0,e,t,n,s,r,a,l),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:l}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Js=class i extends ut{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];l(s),u(n),f(),this.setAttribute("position",new Ze(r,3)),this.setAttribute("normal",new Ze(r.slice(),3)),this.setAttribute("uv",new Ze(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function l(m){let y=new P,M=new P,S=new P;for(let w=0;w<t.length;w+=3)g(t[w+0],y),g(t[w+1],M),g(t[w+2],S),o(y,M,S,m)}function o(m,y,M,S){let w=S+1,v=[];for(let b=0;b<=w;b++){v[b]=[];let C=m.clone().lerp(M,b/w),R=y.clone().lerp(M,b/w),N=w-b;for(let U=0;U<=N;U++)U===0&&b===w?v[b][U]=C:v[b][U]=C.clone().lerp(R,U/N)}for(let b=0;b<w;b++)for(let C=0;C<2*(w-b)-1;C++){let R=Math.floor(C/2);C%2===0?(p(v[b][R+1]),p(v[b+1][R]),p(v[b][R])):(p(v[b][R+1]),p(v[b+1][R+1]),p(v[b+1][R]))}}function u(m){let y=new P;for(let M=0;M<r.length;M+=3)y.x=r[M+0],y.y=r[M+1],y.z=r[M+2],y.normalize().multiplyScalar(m),r[M+0]=y.x,r[M+1]=y.y,r[M+2]=y.z}function f(){let m=new P;for(let y=0;y<r.length;y+=3){m.x=r[y+0],m.y=r[y+1],m.z=r[y+2];let M=d(m)/2/Math.PI+.5,S=h(m)/Math.PI+.5;a.push(M,1-S)}_(),x()}function x(){for(let m=0;m<a.length;m+=6){let y=a[m+0],M=a[m+2],S=a[m+4],w=Math.max(y,M,S),v=Math.min(y,M,S);w>.9&&v<.1&&(y<.2&&(a[m+0]+=1),M<.2&&(a[m+2]+=1),S<.2&&(a[m+4]+=1))}}function p(m){r.push(m.x,m.y,m.z)}function g(m,y){let M=m*3;y.x=e[M+0],y.y=e[M+1],y.z=e[M+2]}function _(){let m=new P,y=new P,M=new P,S=new P,w=new ue,v=new ue,b=new ue;for(let C=0,R=0;C<r.length;C+=9,R+=6){m.set(r[C+0],r[C+1],r[C+2]),y.set(r[C+3],r[C+4],r[C+5]),M.set(r[C+6],r[C+7],r[C+8]),w.set(a[R+0],a[R+1]),v.set(a[R+2],a[R+3]),b.set(a[R+4],a[R+5]),S.copy(m).add(y).add(M).divideScalar(3);let N=d(S);c(w,R+0,m,N),c(v,R+2,y,N),c(b,R+4,M,N)}}function c(m,y,M,S){S<0&&m.x===1&&(a[y]=m.x-1),M.x===0&&M.z===0&&(a[y]=S/2/Math.PI+.5)}function d(m){return Math.atan2(m.z,-m.x)}function h(m){return Math.atan2(-m.y,Math.sqrt(m.x*m.x+m.z*m.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var eo=new P,to=new P,Tc=new P,no=new jn,Yr=class extends ut{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(lo*t),a=e.getIndex(),l=e.getAttribute("position"),o=a?a.count:l.count,u=[0,0,0],f=["a","b","c"],x=new Array(3),p=new Map,g=[];for(let _=0;_<o;_+=3){a?(u[0]=a.getX(_),u[1]=a.getX(_+1),u[2]=a.getX(_+2)):(u[0]=_,u[1]=_+1,u[2]=_+2);let{a:c,b:d,c:h}=no;if(c.fromBufferAttribute(l,u[0]),d.fromBufferAttribute(l,u[1]),h.fromBufferAttribute(l,u[2]),no.getNormal(Tc),x[0]=`${Math.round(c.x*s)},${Math.round(c.y*s)},${Math.round(c.z*s)}`,x[1]=`${Math.round(d.x*s)},${Math.round(d.y*s)},${Math.round(d.z*s)}`,x[2]=`${Math.round(h.x*s)},${Math.round(h.y*s)},${Math.round(h.z*s)}`,!(x[0]===x[1]||x[1]===x[2]||x[2]===x[0]))for(let m=0;m<3;m++){let y=(m+1)%3,M=x[m],S=x[y],w=no[f[m]],v=no[f[y]],b=`${M}_${S}`,C=`${S}_${M}`,R=p.get(C);R?(Tc.dot(R.normal)<=r&&(g.push(w.x,w.y,w.z),g.push(v.x,v.y,v.z)),p.set(C,null)):p.has(b)||p.set(b,{index0:u[m],index1:u[y],normal:Tc.clone()})}}for(let _ of p.values())if(_){let{index0:c,index1:d}=_;eo.fromBufferAttribute(l,c),to.fromBufferAttribute(l,d),g.push(eo.x,eo.y,eo.z),g.push(to.x,to.y,to.z)}this.setAttribute("position",new Ze(g,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Fn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Be("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let l=0,o=r-1,u;for(;l<=o;)if(s=Math.floor(l+(o-l)/2),u=n[s]-a,u<0)l=s+1;else if(u>0)o=s-1;else{o=s;break}if(s=o,n[s]===a)return s/(r-1);let f=n[s],p=n[s+1]-f,g=(a-f)/p;return(s+g)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),l=this.getPoint(r),o=t||(a.isVector2?new ue:new P);return o.copy(l).sub(a).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new P,s=[],r=[],a=[],l=new P,o=new ht;for(let g=0;g<=e;g++){let _=g/e;s[g]=this.getTangentAt(_,new P)}r[0]=new P,a[0]=new P;let u=Number.MAX_VALUE,f=Math.abs(s[0].x),x=Math.abs(s[0].y),p=Math.abs(s[0].z);f<=u&&(u=f,n.set(1,0,0)),x<=u&&(u=x,n.set(0,1,0)),p<=u&&n.set(0,0,1),l.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],l),a[0].crossVectors(s[0],r[0]);for(let g=1;g<=e;g++){if(r[g]=r[g-1].clone(),a[g]=a[g-1].clone(),l.crossVectors(s[g-1],s[g]),l.length()>Number.EPSILON){l.normalize();let _=Math.acos(nt(s[g-1].dot(s[g]),-1,1));r[g].applyMatrix4(o.makeRotationAxis(l,_))}a[g].crossVectors(s[g],r[g])}if(t===!0){let g=Math.acos(nt(r[0].dot(r[e]),-1,1));g/=e,s[0].dot(l.crossVectors(r[0],r[e]))>0&&(g=-g);for(let _=1;_<=e;_++)r[_].applyMatrix4(o.makeRotationAxis(s[_],g*_)),a[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Zr=class extends Fn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,l=!1,o=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=l,this.aRotation=o}getPoint(e,t=new ue){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let l=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(l),u=this.aY+this.yRadius*Math.sin(l);if(this.aRotation!==0){let f=Math.cos(this.aRotation),x=Math.sin(this.aRotation),p=o-this.aX,g=u-this.aY;o=p*f-g*x+this.aX,u=p*x+g*f+this.aY}return n.set(o,u)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ao=class extends Zr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ih(){let i=0,e=0,t=0,n=0;function s(r,a,l,o){i=r,e=l,t=-3*r+3*a-2*l-o,n=2*r-2*a+l+o}return{initCatmullRom:function(r,a,l,o,u){s(a,l,u*(l-r),u*(o-a))},initNonuniformCatmullRom:function(r,a,l,o,u,f,x){let p=(a-r)/u-(l-r)/(u+f)+(l-a)/f,g=(l-a)/f-(o-a)/(f+x)+(o-l)/x;p*=f,g*=f,s(a,l,p,g)},calc:function(r){let a=r*r,l=a*r;return i+e*r+t*a+n*l}}}var pu=new P,mu=new P,wc=new ih,Ac=new ih,Rc=new ih,$s=class extends Fn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new P){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,l=Math.floor(a),o=a-l;this.closed?l+=l>0?0:(Math.floor(Math.abs(l)/r)+1)*r:o===0&&l===r-1&&(l=r-2,o=1);let u,f;this.closed||l>0?u=s[(l-1)%r]:(mu.subVectors(s[0],s[1]).add(s[0]),u=mu);let x=s[l%r],p=s[(l+1)%r];if(this.closed||l+2<r?f=s[(l+2)%r]:(pu.subVectors(s[r-1],s[r-2]).add(s[r-1]),f=pu),this.curveType==="centripetal"||this.curveType==="chordal"){let g=this.curveType==="chordal"?.5:.25,_=Math.pow(u.distanceToSquared(x),g),c=Math.pow(x.distanceToSquared(p),g),d=Math.pow(p.distanceToSquared(f),g);c<1e-4&&(c=1),_<1e-4&&(_=c),d<1e-4&&(d=c),wc.initNonuniformCatmullRom(u.x,x.x,p.x,f.x,_,c,d),Ac.initNonuniformCatmullRom(u.y,x.y,p.y,f.y,_,c,d),Rc.initNonuniformCatmullRom(u.z,x.z,p.z,f.z,_,c,d)}else this.curveType==="catmullrom"&&(wc.initCatmullRom(u.x,x.x,p.x,f.x,this.tension),Ac.initCatmullRom(u.y,x.y,p.y,f.y,this.tension),Rc.initCatmullRom(u.z,x.z,p.z,f.z,this.tension));return n.set(wc.calc(o),Ac.calc(o),Rc.calc(o)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function gu(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,l=i*i,o=i*l;return(2*t-2*n+r+a)*o+(-3*t+3*n-2*r-a)*l+r*i+t}function $f(i,e){let t=1-i;return t*t*e}function Kf(i,e){return 2*(1-i)*i*e}function jf(i,e){return i*i*e}function Rr(i,e,t,n){return $f(i,e)+Kf(i,t)+jf(i,n)}function Qf(i,e){let t=1-i;return t*t*t*e}function ep(i,e){let t=1-i;return 3*t*t*i*e}function tp(i,e){return 3*(1-i)*i*i*e}function np(i,e){return i*i*i*e}function Cr(i,e,t,n,s){return Qf(i,e)+ep(i,t)+tp(i,n)+np(i,s)}var Ro=class extends Fn{constructor(e=new ue,t=new ue,n=new ue,s=new ue){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ue){let n=t,s=this.v0,r=this.v1,a=this.v2,l=this.v3;return n.set(Cr(e,s.x,r.x,a.x,l.x),Cr(e,s.y,r.y,a.y,l.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Co=class extends Fn{constructor(e=new P,t=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,a=this.v2,l=this.v3;return n.set(Cr(e,s.x,r.x,a.x,l.x),Cr(e,s.y,r.y,a.y,l.y),Cr(e,s.z,r.z,a.z,l.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Po=class extends Fn{constructor(e=new ue,t=new ue){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ue){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ue){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Io=class extends Fn{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new P){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Lo=class extends Fn{constructor(e=new ue,t=new ue,n=new ue){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ue){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Rr(e,s.x,r.x,a.x),Rr(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Jr=class extends Fn{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Rr(e,s.x,r.x,a.x),Rr(e,s.y,r.y,a.y),Rr(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},No=class extends Fn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ue){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),l=r-a,o=s[a===0?a:a-1],u=s[a],f=s[a>s.length-2?s.length-1:a+1],x=s[a>s.length-3?s.length-1:a+2];return n.set(gu(l,o.x,u.x,f.x,x.x),gu(l,o.y,u.y,f.y,x.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ue().fromArray(s))}return this}},ip=Object.freeze({__proto__:null,ArcCurve:Ao,CatmullRomCurve3:$s,CubicBezierCurve:Ro,CubicBezierCurve3:Co,EllipseCurve:Zr,LineCurve:Po,LineCurve3:Io,QuadraticBezierCurve:Lo,QuadraticBezierCurve3:Jr,SplineCurve:No});var Wt=class i extends Js{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},rs=class i extends ut{constructor(e=[new ue(0,-.5),new ue(.5,0),new ue(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=nt(s,0,Math.PI*2);let r=[],a=[],l=[],o=[],u=[],f=1/t,x=new P,p=new ue,g=new P,_=new P,c=new P,d=0,h=0;for(let m=0;m<=e.length-1;m++)switch(m){case 0:d=e[m+1].x-e[m].x,h=e[m+1].y-e[m].y,g.x=h*1,g.y=-d,g.z=h*0,c.copy(g),g.normalize(),o.push(g.x,g.y,g.z);break;case e.length-1:c.normalize(),o.push(c.x,c.y,c.z);break;default:d=e[m+1].x-e[m].x,h=e[m+1].y-e[m].y,g.x=h*1,g.y=-d,g.z=h*0,_.copy(g),g.x+=c.x,g.y+=c.y,g.z+=c.z,g.normalize(),o.push(g.x,g.y,g.z),c.copy(_)}for(let m=0;m<=t;m++){let y=n+m*f*s,M=Math.sin(y),S=Math.cos(y);for(let w=0;w<=e.length-1;w++){x.x=e[w].x*M,x.y=e[w].y,x.z=e[w].x*S,a.push(x.x,x.y,x.z),p.x=m/t,p.y=w/(e.length-1),l.push(p.x,p.y);let v=o[3*w+0]*M,b=o[3*w+1],C=o[3*w+0]*S;u.push(v,b,C)}}for(let m=0;m<t;m++)for(let y=0;y<e.length-1;y++){let M=y+m*e.length,S=M,w=M+e.length,v=M+e.length+1,b=M+1;r.push(S,w,b),r.push(v,b,w)}this.setIndex(r),this.setAttribute("position",new Ze(a,3)),this.setAttribute("uv",new Ze(l,2)),this.setAttribute("normal",new Ze(u,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},ki=class i extends Js{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},as=class i extends ut{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,l=Math.floor(n),o=Math.floor(s),u=l+1,f=o+1,x=e/l,p=t/o,g=[],_=[],c=[],d=[];for(let h=0;h<f;h++){let m=h*p-a;for(let y=0;y<u;y++){let M=y*x-r;_.push(M,-m,0),c.push(0,0,1),d.push(y/l),d.push(1-h/o)}}for(let h=0;h<o;h++)for(let m=0;m<l;m++){let y=m+u*h,M=m+u*(h+1),S=m+1+u*(h+1),w=m+1+u*h;g.push(y,M,w),g.push(M,S,w)}this.setIndex(g),this.setAttribute("position",new Ze(_,3)),this.setAttribute("normal",new Ze(c,3)),this.setAttribute("uv",new Ze(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ve=class i extends ut{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:l},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let o=Math.min(a+l,Math.PI),u=0,f=[],x=new P,p=new P,g=[],_=[],c=[],d=[];for(let h=0;h<=n;h++){let m=[],y=h/n,M=a+y*l,S=e*Math.cos(M),w=Math.sqrt(e*e-S*S),v=0;h===0&&a===0?v=.5/t:h===n&&o===Math.PI&&(v=-.5/t);for(let b=0;b<=t;b++){let C=b/t,R=s+C*r;x.x=-w*Math.cos(R),x.y=S,x.z=w*Math.sin(R),_.push(x.x,x.y,x.z),p.copy(x).normalize(),c.push(p.x,p.y,p.z),d.push(C+v,1-y),m.push(u++)}f.push(m)}for(let h=0;h<n;h++)for(let m=0;m<t;m++){let y=f[h][m+1],M=f[h][m],S=f[h+1][m],w=f[h+1][m+1];(h!==0||a>0)&&g.push(y,M,w),(h!==n-1||o<Math.PI)&&g.push(M,S,w)}this.setIndex(g),this.setAttribute("position",new Ze(_,3)),this.setAttribute("normal",new Ze(c,3)),this.setAttribute("uv",new Ze(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},os=class i extends Js{constructor(e=1,t=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Pt=class i extends ut{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,l=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:l},n=Math.floor(n),s=Math.floor(s);let o=[],u=[],f=[],x=[],p=new P,g=new P,_=new P;for(let c=0;c<=n;c++){let d=a+c/n*l;for(let h=0;h<=s;h++){let m=h/s*r;g.x=(e+t*Math.cos(d))*Math.cos(m),g.y=(e+t*Math.cos(d))*Math.sin(m),g.z=t*Math.sin(d),u.push(g.x,g.y,g.z),p.x=e*Math.cos(m),p.y=e*Math.sin(m),_.subVectors(g,p).normalize(),f.push(_.x,_.y,_.z),x.push(h/s),x.push(c/n)}}for(let c=1;c<=n;c++)for(let d=1;d<=s;d++){let h=(s+1)*c+d-1,m=(s+1)*(c-1)+d-1,y=(s+1)*(c-1)+d,M=(s+1)*c+d;o.push(h,m,M),o.push(m,y,M)}this.setIndex(o),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(f,3)),this.setAttribute("uv",new Ze(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var $r=class i extends ut{constructor(e=new Jr(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let l=new P,o=new P,u=new ue,f=new P,x=[],p=[],g=[],_=[];c(),this.setIndex(_),this.setAttribute("position",new Ze(x,3)),this.setAttribute("normal",new Ze(p,3)),this.setAttribute("uv",new Ze(g,2));function c(){for(let y=0;y<t;y++)d(y);d(r===!1?t:0),m(),h()}function d(y){f=e.getPointAt(y/t,f);let M=a.normals[y],S=a.binormals[y];for(let w=0;w<=s;w++){let v=w/s*Math.PI*2,b=Math.sin(v),C=-Math.cos(v);o.x=C*M.x+b*S.x,o.y=C*M.y+b*S.y,o.z=C*M.z+b*S.z,o.normalize(),p.push(o.x,o.y,o.z),l.x=f.x+n*o.x,l.y=f.y+n*o.y,l.z=f.z+n*o.z,x.push(l.x,l.y,l.z)}}function h(){for(let y=1;y<=t;y++)for(let M=1;M<=s;M++){let S=(s+1)*(y-1)+(M-1),w=(s+1)*y+(M-1),v=(s+1)*y+M,b=(s+1)*(y-1)+M;_.push(S,w,b),_.push(w,v,b)}}function m(){for(let y=0;y<=t;y++)for(let M=0;M<=s;M++)u.x=y/t,u.y=M/s,g.push(u.x,u.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new ip[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function ps(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(xu(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(xu(s[0])){let r=[];for(let a=0,l=s.length;a<l;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function hn(i){let e={};for(let t=0;t<i.length;t++){let n=ps(i[t]);for(let s in n)e[s]=n[s]}return e}function xu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function sp(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function sh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:tt.workingColorSpace}var wi={clone:ps,merge:hn},rp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ap=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Qe=class extends Wn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rp,this.fragmentShader=ap,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ps(e.uniforms),this.uniformsGroups=sp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new De().setHex(s.value);break;case"v2":this.uniforms[n].value=new ue().fromArray(s.value);break;case"v3":this.uniforms[n].value=new P().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Rt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new We().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ht().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ks=class extends Qe{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Gi=class extends Wn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new De(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dl,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Do=class extends Wn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Zu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Uo=class extends Wn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ns(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function io(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Hi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let l=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let l=t[1];e<l&&(n=2,r=l);for(let o=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===o)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let l=n+a>>>1;e<t[l]?a=l:n=l+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Fo=class extends Hi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ic,endingEnd:Ic}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,l=s[r],o=s[a];if(l===void 0)switch(this.getSettings_().endingStart){case Lc:r=e,l=2*t-n;break;case Nc:r=s.length-2,l=t+s[r]-s[r+1];break;default:r=e,l=n}if(o===void 0)switch(this.getSettings_().endingEnd){case Lc:a=e,o=2*n-t;break;case Nc:a=1,o=n+s[1]-s[0];break;default:a=e-1,o=t}let u=(n-t)*.5,f=this.valueSize;this._weightPrev=u/(t-l),this._weightNext=u/(o-n),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=e*l,u=o-l,f=this._offsetPrev,x=this._offsetNext,p=this._weightPrev,g=this._weightNext,_=(n-t)/(s-t),c=_*_,d=c*_,h=-p*d+2*p*c-p*_,m=(1+p)*d+(-1.5-2*p)*c+(-.5+p)*_+1,y=(-1-g)*d+(1.5+g)*c+.5*_,M=g*d-g*c;for(let S=0;S!==l;++S)r[S]=h*a[f+S]+m*a[u+S]+y*a[o+S]+M*a[x+S];return r}},Oo=class extends Hi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=e*l,u=o-l,f=(n-t)/(s-t),x=1-f;for(let p=0;p!==l;++p)r[p]=a[u+p]*x+a[o+p]*f;return r}},Bo=class extends Hi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},zo=class extends Hi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=e*l,u=o-l,f=this.inTangents,x=this.outTangents;if(!f||!x){let _=(n-t)/(s-t),c=1-_;for(let d=0;d!==l;++d)r[d]=a[u+d]*c+a[o+d]*_;return r}let p=l*2,g=e-1;for(let _=0;_!==l;++_){let c=a[u+_],d=a[o+_],h=g*p+_*2,m=x[h],y=x[h+1],M=e*p+_*2,S=f[M],w=f[M+1],v=lp(n,t,m,S,s);r[_]=ud(v,c,y,w,d)}return r}};function ud(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function op(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function lp(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let l=ud(r,e,t,n,s)-i;if(Math.abs(l)<1e-10)break;let o=op(r,e,t,n,s);if(Math.abs(o)<1e-10)break;r=Math.max(0,Math.min(1,r-l/o))}return r}var En=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ns(t,this.TimeBufferType),this.values=Ns(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ns(e.times,Array),values:Ns(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),io(e.settings)&&(n.settings={inTangents:Ns(e.settings.inTangents,Array),outTangents:Ns(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Bo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Oo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Fo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new zo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Pr:t=this.InterpolantFactoryMethodDiscrete;break;case _o:t=this.InterpolantFactoryMethodLinear;break;case ao:t=this.InterpolantFactoryMethodSmooth;break;case Pc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Be("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Pr;case this.InterpolantFactoryMethodLinear:return _o;case this.InterpolantFactoryMethodSmooth:return ao;case this.InterpolantFactoryMethodBezier:return Pc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;io(this.settings)&&(_u(this.settings.inTangents,e),_u(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;io(this.settings)&&(vu(this.settings.inTangents,e),vu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let l=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*l,a*l)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(He("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(He("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let l=0;l!==r;l++){let o=n[l];if(typeof o=="number"&&isNaN(o)){He("KeyframeTrack: Time is not a valid number.",this,l,o),e=!1;break}if(a!==null&&a>o){He("KeyframeTrack: Out of order keys.",this,l,o,a),e=!1;break}a=o}if(s!==void 0&&Cf(s))for(let l=0,o=s.length;l!==o;++l){let u=s[l];if(isNaN(u)){He("KeyframeTrack: Value is not a valid number.",this,l,u),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ao,r=e.length-1,a=1;for(let l=1;l<r;++l){let o=!1,u=e[l],f=e[l+1];if(u!==f&&(l!==1||u!==e[0]))if(s)o=!0;else{let x=l*n,p=x-n,g=x+n;for(let _=0;_!==n;++_){let c=t[x+_];if(c!==t[p+_]||c!==t[g+_]){o=!0;break}}}if(o){if(l!==a){e[a]=e[l];let x=l*n,p=a*n;for(let g=0;g!==n;++g)t[p+g]=t[x+g]}++a}}if(r>0){e[a]=e[r];for(let l=r*n,o=a*n,u=0;u!==n;++u)t[o+u]=t[l+u];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,io(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function _u(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function vu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=_o;var Vi=class extends En{constructor(e,t,n){super(e,t,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Pr;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var ko=class extends En{constructor(e,t,n,s){super(e,t,n,s)}};ko.prototype.ValueTypeName="color";var Go=class extends En{constructor(e,t,n,s){super(e,t,n,s)}};Go.prototype.ValueTypeName="number";var Ho=class extends Hi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=(n-t)/(s-t),u=e*l;for(let f=u+l;u!==f;u+=4)Dn.slerpFlat(r,0,a,u-l,a,u,o);return r}},Kr=class extends En{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Ho(this.times,this.values,this.getValueSize(),e)}};Kr.prototype.ValueTypeName="quaternion";Kr.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends En{constructor(e,t,n){super(e,t,n)}};Wi.prototype.ValueTypeName="string";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=Pr;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var Vo=class extends En{constructor(e,t,n,s){super(e,t,n,s)}};Vo.prototype.ValueTypeName="vector";var Wo=class{constructor(e,t,n){let s=this,r=!1,a=0,l=0,o,u=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(f){l++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,l),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,l),a===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return f=f.normalize("NFC"),o?o(f):f},this.setURLModifier=function(f){return o=f,this},this.addHandler=function(f,x){return u.push(f,x),this},this.removeHandler=function(f){let x=u.indexOf(f);return x!==-1&&u.splice(x,2),this},this.getHandler=function(f){for(let x=0,p=u.length;x<p;x+=2){let g=u[x],_=u[x+1];if(g.global&&(g.lastIndex=0),g.test(f))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},dd=new Wo,Xo=class{constructor(e){this.manager=e!==void 0?e:dd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Xo.DEFAULT_MATERIAL_NAME="__DEFAULT";var js=class extends Ct{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new De(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},jr=class extends js{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new De(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Cc=new ht,yu=new P,Mu=new P,Qr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ue(512,512),this.mapType=_n,this.map=null,this.mapPass=null,this.matrix=new ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new zi,this._frameExtents=new ue(1,1),this._viewportCount=1,this._viewports=[new Rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;yu.setFromMatrixPosition(e.matrixWorld),t.position.copy(yu),Mu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Mu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Cc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Cc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,l=s?s.w/r.y:1,o=s?s.x/r.x:0,u=s?s.y/r.y:0;e.coordinateSystem===zs||e.reversedDepth?t.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+u,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+u,0,0,.5,.5,0,0,0,1),t.multiply(Cc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},so=new P,ro=new Dn,Kn=new P,ea=class extends Ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ht,this.projectionMatrix=new ht,this.projectionMatrixInverse=new ht,this.coordinateSystem=Nn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(so,ro,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(so,ro,Kn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(so,ro,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(so,ro,Kn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Bi=new P,Su=new ue,bu=new ue,cn=class extends ea{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=vo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(lo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return vo*2*Math.atan(Math.tan(lo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Bi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Bi.x,Bi.y).multiplyScalar(-e/Bi.z),Bi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Bi.x,Bi.y).multiplyScalar(-e/Bi.z)}getViewSize(e,t){return this.getViewBounds(e,Su,bu),t.subVectors(bu,Su)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(lo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let o=a.fullWidth,u=a.fullHeight;r+=a.offsetX*s/o,t-=a.offsetY*n/u,s*=a.width/o,n*=a.height/u}let l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Uc=class extends Qr{constructor(){super(new cn(90,1,.5,500)),this.isPointLightShadow=!0}},Qs=class extends js{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Uc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ls=class extends ea{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,l=s+t,o=s-t;if(this.view!==null&&this.view.enabled){let u=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=u*this.view.offsetX,a=r+u*this.view.width,l-=f*this.view.offsetY,o=l-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,l,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Fc=class extends Qr{constructor(){super(new ls(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},er=class extends js{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.shadow=new Fc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ds=-90,Us=1,tr=class extends Ct{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new cn(Ds,Us,e,t);s.layers=this.layers,this.add(s);let r=new cn(Ds,Us,e,t);r.layers=this.layers,this.add(r);let a=new cn(Ds,Us,e,t);a.layers=this.layers,this.add(a);let l=new cn(Ds,Us,e,t);l.layers=this.layers,this.add(l);let o=new cn(Ds,Us,e,t);o.layers=this.layers,this.add(o);let u=new cn(Ds,Us,e,t);u.layers=this.layers,this.add(u)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,l,o]=t;for(let u of t)this.remove(u);if(e===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===zs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let u of t)this.add(u),u.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,l,o,u,f]=this.children,x=e.getRenderTarget(),p=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let c=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let d=!1;e.isWebGLRenderer===!0?d=e.state.buffers.depth.getReversed():d=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,3,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,4,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),n.texture.mipmapsAutoUpdate=c,e.setRenderTarget(n,5,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,f),e.setRenderTarget(x,p,g),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},qo=class extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ta=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=cp.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function cp(){this._document.hidden===!1&&this.reset()}var rh="\\[\\]\\.:\\/",hp=new RegExp("["+rh+"]","g"),ah="[^"+rh+"]",up="[^"+rh.replace("\\.","")+"]",dp=/((?:WC+[\/:])*)/.source.replace("WC",ah),fp=/(WCOD+)?/.source.replace("WCOD",up),pp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ah),mp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ah),gp=new RegExp("^"+dp+fp+pp+mp+"$"),xp=["material","materials","bones","map"],Oc=class{constructor(e,t,n){let s=n||Et.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Et=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(hp,"")}static parseTrackName(e){let t=gp.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);xp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let l=r[a];if(l.name===t||l.uuid===t)return l;let o=n(l.children);if(o)return o}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Be("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let u=t.objectIndex;switch(n){case"materials":if(!e.material){He("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){He("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){He("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===u){u=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){He("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){He("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){He("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(u!==void 0){if(e[u]===void 0){He("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[u]}}let a=e[s];if(a===void 0){let u=t.nodeName;He("PropertyBinding: Trying to update property for track: "+u+"."+s+" but it wasn't found.",e);return}let l=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?l=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let o=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){He("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){He("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}o=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(o=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(o=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[o],this.setValue=this.SetterByBindingTypeAndVersioning[o][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Et.Composite=Oc;Et.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Et.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Et.prototype.GetterByBindingType=[Et.prototype._getValue_direct,Et.prototype._getValue_array,Et.prototype._getValue_arrayElement,Et.prototype._getValue_toArray];Et.prototype.SetterByBindingTypeAndVersioning=[[Et.prototype._setValue_direct,Et.prototype._setValue_direct_setNeedsUpdate,Et.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_array,Et.prototype._setValue_array_setNeedsUpdate,Et.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_arrayElement,Et.prototype._setValue_arrayElement_setNeedsUpdate,Et.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_fromArray,Et.prototype._setValue_fromArray_setNeedsUpdate,Et.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var M_=new Float32Array(1);var dh=class dh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};dh.prototype.isMatrix2=!0;var Bc=dh;function oh(i,e,t,n){let s=_p(n);switch(t){case $c:return i*e;case el:return i*e/s.components*s.byteLength;case tl:return i*e/s.components*s.byteLength;case qi:return i*e*2/s.components*s.byteLength;case nl:return i*e*2/s.components*s.byteLength;case Kc:return i*e*3/s.components*s.byteLength;case Yn:return i*e*4/s.components*s.byteLength;case il:return i*e*4/s.components*s.byteLength;case ha:case ua:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case da:case fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case rl:case ol:return Math.max(i,16)*Math.max(e,8)/4;case sl:case al:return Math.max(i,8)*Math.max(e,8)/2;case ll:case cl:case ul:case dl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case hl:case pa:case fl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ml:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case gl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case xl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case _l:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case vl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case yl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ml:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case bl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case El:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Tl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case wl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Al:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Rl:case Cl:case Pl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Il:case Ll:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ma:case Nl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function _p(i){switch(i){case _n:case qc:return{byteLength:1,components:1};case sr:case Yc:case Xt:return{byteLength:2,components:1};case jo:case Qo:return{byteLength:2,components:4};case qn:case Ko:case On:return{byteLength:4,components:1};case Zc:case Jc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Dd(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Ep(i){let e=new WeakMap;function t(l,o){let u=l.array,f=l.usage,x=u.byteLength,p=i.createBuffer();i.bindBuffer(o,p),i.bufferData(o,u,f),l.onUploadCallback();let g;if(u instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)g=i.HALF_FLOAT;else if(u instanceof Uint16Array)l.isFloat16BufferAttribute?g=i.HALF_FLOAT:g=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)g=i.SHORT;else if(u instanceof Uint32Array)g=i.UNSIGNED_INT;else if(u instanceof Int32Array)g=i.INT;else if(u instanceof Int8Array)g=i.BYTE;else if(u instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:p,type:g,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:x}}function n(l,o,u){let f=o.array,x=o.updateRanges;if(i.bindBuffer(u,l),x.length===0)i.bufferSubData(u,0,f);else{x.sort((g,_)=>g.start-_.start);let p=0;for(let g=1;g<x.length;g++){let _=x[p],c=x[g];c.start<=_.start+_.count+1?_.count=Math.max(_.count,c.start+c.count-_.start):(++p,x[p]=c)}x.length=p+1;for(let g=0,_=x.length;g<_;g++){let c=x[g];i.bufferSubData(u,c.start*f.BYTES_PER_ELEMENT,f,c.start,c.count)}o.clearUpdateRanges()}o.onUploadCallback()}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function r(l){l.isInterleavedBufferAttribute&&(l=l.data);let o=e.get(l);o&&(i.deleteBuffer(o.buffer),e.delete(l))}function a(l,o){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=e.get(l);(!f||f.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let u=e.get(l);if(u===void 0)e.set(l,t(l,o));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,o),u.version=l.version}}return{get:s,remove:r,update:a}}var Tp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,wp=`#ifdef USE_ALPHAHASH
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
#endif`,Ap=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Rp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Pp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ip=`#ifdef USE_AOMAP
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
#endif`,Lp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Np=`#ifdef USE_BATCHING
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
#endif`,Dp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Up=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Fp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Op=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Bp=`#ifdef USE_IRIDESCENCE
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
#endif`,zp=`#ifdef USE_BUMPMAP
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
#endif`,kp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Gp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Xp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,qp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Yp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Zp=`#define PI 3.141592653589793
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
} // validated`,Jp=`vec3 transformedNormal = objectNormal;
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
#endif`,$p=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Kp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,em="gl_FragColor = linearToOutputTexel( gl_FragColor );",tm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,nm=`#ifdef USE_ENVMAP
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
#endif`,im=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,sm=`#ifdef USE_ENVMAP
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
#endif`,rm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,am=`#ifdef USE_ENVMAP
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
#endif`,om=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,lm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,cm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,hm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,um=`#ifdef USE_GRADIENTMAP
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
}`,dm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,fm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,pm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,mm=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,gm=`#ifdef USE_ENVMAP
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
#endif`,xm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,_m=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,vm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ym=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mm=`PhysicalMaterial material;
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
#endif`,Sm=`uniform sampler2D dfgLUT;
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
}`,bm=`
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
#endif`,Em=`#if defined( RE_IndirectDiffuse )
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
#endif`,Tm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,wm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Am=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Rm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Im=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Lm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Dm=`#if defined( USE_POINTS_UV )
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
#endif`,Um=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Fm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Om=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Bm=`#if defined( USE_MORPHCOLORS )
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
#endif`,zm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,km=`#ifdef USE_MORPHTARGETS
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
#endif`,Gm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Vm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Wm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ym=`#ifdef USE_NORMALMAP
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
#endif`,Zm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$m=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Km=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,jm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,e0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,t0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,n0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,i0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,s0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,r0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,a0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,o0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,l0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,c0=`float getShadowMask() {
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
}`,h0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,u0=`#ifdef USE_SKINNING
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
#endif`,d0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,f0=`#ifdef USE_SKINNING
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
#endif`,p0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,m0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,g0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,x0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,_0=`#ifdef USE_TRANSMISSION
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
#endif`,v0=`#ifdef USE_TRANSMISSION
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
#endif`,y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,M0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,S0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,b0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,E0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,T0=`uniform sampler2D t2D;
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
}`,w0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,A0=`uniform float backgroundBlurriness;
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
}`,R0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,C0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P0=`#include <common>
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
}`,I0=`#if DEPTH_PACKING == 3200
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
}`,L0=`#define DISTANCE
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
}`,N0=`#define DISTANCE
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
}`,D0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,U0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,F0=`uniform float scale;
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
}`,O0=`uniform vec3 diffuse;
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
}`,B0=`#include <common>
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
}`,z0=`uniform vec3 diffuse;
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
}`,k0=`#define LAMBERT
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
}`,G0=`#define LAMBERT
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
}`,H0=`#define MATCAP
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
}`,V0=`#define MATCAP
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
}`,W0=`#define NORMAL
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
}`,X0=`#define NORMAL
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
}`,q0=`#define PHONG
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
}`,Y0=`#define PHONG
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
}`,Z0=`#define STANDARD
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
}`,J0=`#define STANDARD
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
}`,$0=`#define TOON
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
}`,K0=`#define TOON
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
}`,j0=`uniform float size;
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
}`,Q0=`uniform vec3 diffuse;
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
}`,eg=`#include <common>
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
}`,tg=`uniform vec3 color;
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
}`,ng=`uniform float rotation;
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
}`,ig=`uniform vec3 diffuse;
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
}`,et={alphahash_fragment:Tp,alphahash_pars_fragment:wp,alphamap_fragment:Ap,alphamap_pars_fragment:Rp,alphatest_fragment:Cp,alphatest_pars_fragment:Pp,aomap_fragment:Ip,aomap_pars_fragment:Lp,batching_pars_vertex:Np,batching_vertex:Dp,begin_vertex:Up,beginnormal_vertex:Fp,bsdfs:Op,iridescence_fragment:Bp,bumpmap_pars_fragment:zp,clipping_planes_fragment:kp,clipping_planes_pars_fragment:Gp,clipping_planes_pars_vertex:Hp,clipping_planes_vertex:Vp,color_fragment:Wp,color_pars_fragment:Xp,color_pars_vertex:qp,color_vertex:Yp,common:Zp,defaultnormal_vertex:Jp,displacementmap_pars_vertex:$p,displacementmap_vertex:Kp,emissivemap_fragment:jp,emissivemap_pars_fragment:Qp,colorspace_fragment:em,colorspace_pars_fragment:tm,envmap_fragment:nm,envmap_common_pars_fragment:im,envmap_pars_fragment:sm,envmap_pars_vertex:rm,envmap_physical_pars_fragment:gm,envmap_vertex:am,fog_vertex:om,fog_pars_vertex:lm,fog_fragment:cm,fog_pars_fragment:hm,gradientmap_pars_fragment:um,lightmap_pars_fragment:dm,lights_lambert_fragment:fm,lights_lambert_pars_fragment:pm,lights_pars_begin:mm,lights_toon_fragment:xm,lights_toon_pars_fragment:_m,lights_phong_fragment:vm,lights_phong_pars_fragment:ym,lights_physical_fragment:Mm,lights_physical_pars_fragment:Sm,lights_fragment_begin:bm,lights_fragment_maps:Em,lights_fragment_end:Tm,lightprobes_pars_fragment:wm,logdepthbuf_fragment:Am,logdepthbuf_pars_fragment:Rm,logdepthbuf_pars_vertex:Cm,logdepthbuf_vertex:Pm,map_fragment:Im,map_pars_fragment:Lm,map_particle_fragment:Nm,map_particle_pars_fragment:Dm,metalnessmap_fragment:Um,metalnessmap_pars_fragment:Fm,morphinstance_vertex:Om,morphcolor_vertex:Bm,morphnormal_vertex:zm,morphtarget_pars_vertex:km,morphtarget_vertex:Gm,normal_fragment_begin:Hm,normal_fragment_maps:Vm,normal_pars_fragment:Wm,normal_pars_vertex:Xm,normal_vertex:qm,normalmap_pars_fragment:Ym,clearcoat_normal_fragment_begin:Zm,clearcoat_normal_fragment_maps:Jm,clearcoat_pars_fragment:$m,iridescence_pars_fragment:Km,opaque_fragment:jm,packing:Qm,premultiplied_alpha_fragment:e0,project_vertex:t0,dithering_fragment:n0,dithering_pars_fragment:i0,roughnessmap_fragment:s0,roughnessmap_pars_fragment:r0,shadowmap_pars_fragment:a0,shadowmap_pars_vertex:o0,shadowmap_vertex:l0,shadowmask_pars_fragment:c0,skinbase_vertex:h0,skinning_pars_vertex:u0,skinning_vertex:d0,skinnormal_vertex:f0,specularmap_fragment:p0,specularmap_pars_fragment:m0,tonemapping_fragment:g0,tonemapping_pars_fragment:x0,transmission_fragment:_0,transmission_pars_fragment:v0,uv_pars_fragment:y0,uv_pars_vertex:M0,uv_vertex:S0,worldpos_vertex:b0,background_vert:E0,background_frag:T0,backgroundCube_vert:w0,backgroundCube_frag:A0,cube_vert:R0,cube_frag:C0,depth_vert:P0,depth_frag:I0,distance_vert:L0,distance_frag:N0,equirect_vert:D0,equirect_frag:U0,linedashed_vert:F0,linedashed_frag:O0,meshbasic_vert:B0,meshbasic_frag:z0,meshlambert_vert:k0,meshlambert_frag:G0,meshmatcap_vert:H0,meshmatcap_frag:V0,meshnormal_vert:W0,meshnormal_frag:X0,meshphong_vert:q0,meshphong_frag:Y0,meshphysical_vert:Z0,meshphysical_frag:J0,meshtoon_vert:$0,meshtoon_frag:K0,points_vert:j0,points_frag:Q0,shadow_vert:eg,shadow_frag:tg,sprite_vert:ng,sprite_frag:ig},be={common:{diffuse:{value:new De(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new De(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new De(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new De(16777215)},opacity:{value:1},center:{value:new ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},ai={basic:{uniforms:hn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.fog]),vertexShader:et.meshbasic_vert,fragmentShader:et.meshbasic_frag},lambert:{uniforms:hn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new De(0)},envMapIntensity:{value:1}}]),vertexShader:et.meshlambert_vert,fragmentShader:et.meshlambert_frag},phong:{uniforms:hn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new De(0)},specular:{value:new De(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:et.meshphong_vert,fragmentShader:et.meshphong_frag},standard:{uniforms:hn([be.common,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.roughnessmap,be.metalnessmap,be.fog,be.lights,{emissive:{value:new De(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag},toon:{uniforms:hn([be.common,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.gradientmap,be.fog,be.lights,{emissive:{value:new De(0)}}]),vertexShader:et.meshtoon_vert,fragmentShader:et.meshtoon_frag},matcap:{uniforms:hn([be.common,be.bumpmap,be.normalmap,be.displacementmap,be.fog,{matcap:{value:null}}]),vertexShader:et.meshmatcap_vert,fragmentShader:et.meshmatcap_frag},points:{uniforms:hn([be.points,be.fog]),vertexShader:et.points_vert,fragmentShader:et.points_frag},dashed:{uniforms:hn([be.common,be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:et.linedashed_vert,fragmentShader:et.linedashed_frag},depth:{uniforms:hn([be.common,be.displacementmap]),vertexShader:et.depth_vert,fragmentShader:et.depth_frag},normal:{uniforms:hn([be.common,be.bumpmap,be.normalmap,be.displacementmap,{opacity:{value:1}}]),vertexShader:et.meshnormal_vert,fragmentShader:et.meshnormal_frag},sprite:{uniforms:hn([be.sprite,be.fog]),vertexShader:et.sprite_vert,fragmentShader:et.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:et.background_vert,fragmentShader:et.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:et.backgroundCube_vert,fragmentShader:et.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:et.cube_vert,fragmentShader:et.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:et.equirect_vert,fragmentShader:et.equirect_frag},distance:{uniforms:hn([be.common,be.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:et.distance_vert,fragmentShader:et.distance_frag},shadow:{uniforms:hn([be.lights,be.fog,{color:{value:new De(0)},opacity:{value:1}}]),vertexShader:et.shadow_vert,fragmentShader:et.shadow_frag}};ai.physical={uniforms:hn([ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new We},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new De(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new De(0)},specularColor:{value:new De(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag};var Fl={r:0,b:0,g:0},sg=new ht,Ud=new We;Ud.set(-1,0,0,0,1,0,0,0,1);function rg(i,e,t,n,s,r){let a=new De(0),l=s===!0?0:1,o,u,f=null,x=0,p=null;function g(m){let y=m.isScene===!0?m.background:null;if(y&&y.isTexture){let M=m.backgroundBlurriness>0;y=e.get(y,M)}return y}function _(m){let y=!1,M=g(m);M===null?d(a,l):M&&M.isColor&&(d(M,1),y=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function c(m,y){let M=g(y);M&&M.isCubeTexture?(u===void 0&&(u=new kt(new St(1,1,1),new Qe({name:"BackgroundCubeMaterial",uniforms:ps(ai.backgroundCube.uniforms),vertexShader:ai.backgroundCube.vertexShader,fragmentShader:ai.backgroundCube.fragmentShader,side:Gt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(S,w,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(u)),u.material.uniforms.envMap.value=M,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(sg.makeRotationFromEuler(y.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&u.material.uniforms.backgroundRotation.value.premultiply(Ud),u.material.toneMapped=tt.getTransfer(M.colorSpace)!==ft,(f!==M||x!==M.version||p!==i.toneMapping)&&(u.material.needsUpdate=!0,f=M,x=M.version,p=i.toneMapping),u.layers.enableAll(),m.unshift(u,u.geometry,u.material,0,0,null)):M&&M.isTexture&&(o===void 0&&(o=new kt(new as(2,2),new Qe({name:"BackgroundMaterial",uniforms:ps(ai.background.uniforms),vertexShader:ai.background.vertexShader,fragmentShader:ai.background.fragmentShader,side:ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),Object.defineProperty(o.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(o)),o.material.uniforms.t2D.value=M,o.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,o.material.toneMapped=tt.getTransfer(M.colorSpace)!==ft,M.matrixAutoUpdate===!0&&M.updateMatrix(),o.material.uniforms.uvTransform.value.copy(M.matrix),(f!==M||x!==M.version||p!==i.toneMapping)&&(o.material.needsUpdate=!0,f=M,x=M.version,p=i.toneMapping),o.layers.enableAll(),m.unshift(o,o.geometry,o.material,0,0,null))}function d(m,y){m.getRGB(Fl,sh(i)),t.buffers.color.setClear(Fl.r,Fl.g,Fl.b,y,r)}function h(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0)}return{getClearColor:function(){return a},setClearColor:function(m,y=1){a.set(m),l=y,d(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,d(a,l)},render:_,addToRenderList:c,dispose:h}}function ag(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=p(null),r=s,a=!1;function l(N,U,q,L,B){let Y=!1,O=x(N,L,q,U);r!==O&&(r=O,u(r.object)),Y=g(N,L,q,B),Y&&_(N,L,q,B),B!==null&&e.update(B,i.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,M(N,U,q,L),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function o(){return i.createVertexArray()}function u(N){return i.bindVertexArray(N)}function f(N){return i.deleteVertexArray(N)}function x(N,U,q,L){let B=L.wireframe===!0,Y=n[U.id];Y===void 0&&(Y={},n[U.id]=Y);let O=N.isInstancedMesh===!0?N.id:0,ee=Y[O];ee===void 0&&(ee={},Y[O]=ee);let W=ee[q.id];W===void 0&&(W={},ee[q.id]=W);let ie=W[B];return ie===void 0&&(ie=p(o()),W[B]=ie),ie}function p(N){let U=[],q=[],L=[];for(let B=0;B<t;B++)U[B]=0,q[B]=0,L[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:q,attributeDivisors:L,object:N,attributes:{},index:null}}function g(N,U,q,L){let B=r.attributes,Y=U.attributes,O=0,ee=q.getAttributes();for(let W in ee)if(ee[W].location>=0){let se=B[W],z=Y[W];if(z===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(z=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(z=N.instanceColor)),se===void 0||se.attribute!==z||z&&se.data!==z.data)return!0;O++}return r.attributesNum!==O||r.index!==L}function _(N,U,q,L){let B={},Y=U.attributes,O=0,ee=q.getAttributes();for(let W in ee)if(ee[W].location>=0){let se=Y[W];se===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(se=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(se=N.instanceColor));let z={};z.attribute=se,se&&se.data&&(z.data=se.data),B[W]=z,O++}r.attributes=B,r.attributesNum=O,r.index=L}function c(){let N=r.newAttributes;for(let U=0,q=N.length;U<q;U++)N[U]=0}function d(N){h(N,0)}function h(N,U){let q=r.newAttributes,L=r.enabledAttributes,B=r.attributeDivisors;q[N]=1,L[N]===0&&(i.enableVertexAttribArray(N),L[N]=1),B[N]!==U&&(i.vertexAttribDivisor(N,U),B[N]=U)}function m(){let N=r.newAttributes,U=r.enabledAttributes;for(let q=0,L=U.length;q<L;q++)U[q]!==N[q]&&(i.disableVertexAttribArray(q),U[q]=0)}function y(N,U,q,L,B,Y,O){O===!0?i.vertexAttribIPointer(N,U,q,B,Y):i.vertexAttribPointer(N,U,q,L,B,Y)}function M(N,U,q,L){c();let B=L.attributes,Y=q.getAttributes(),O=U.defaultAttributeValues;for(let ee in Y){let W=Y[ee];if(W.location>=0){let ie=B[ee];if(ie===void 0&&(ee==="instanceMatrix"&&N.instanceMatrix&&(ie=N.instanceMatrix),ee==="instanceColor"&&N.instanceColor&&(ie=N.instanceColor)),ie!==void 0){let se=ie.normalized,z=ie.itemSize,oe=e.get(ie);if(oe===void 0)continue;let Z=oe.buffer,re=oe.type,ye=oe.bytesPerElement,Pe=re===i.INT||re===i.UNSIGNED_INT||ie.gpuType===Ko;if(ie.isInterleavedBufferAttribute){let de=ie.data,Te=de.isInterleavedBuffer===!0?de.stride:de.itemSize,xt=ie.offset;if(de.isInstancedInterleavedBuffer||de.isInstancedBufferAttribute){for(let Oe=0;Oe<W.locationSize;Oe++)h(W.location+Oe,de.meshPerAttribute);N.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=de.meshPerAttribute*de.count)}else for(let Oe=0;Oe<W.locationSize;Oe++)d(W.location+Oe);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Oe=0;Oe<W.locationSize;Oe++)y(W.location+Oe,z/W.locationSize,re,se,Te*ye,(xt+z/W.locationSize*Oe)*ye,Pe)}else{if(ie.isInstancedBufferAttribute){for(let de=0;de<W.locationSize;de++)h(W.location+de,ie.meshPerAttribute);N.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let de=0;de<W.locationSize;de++)d(W.location+de);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let de=0;de<W.locationSize;de++)y(W.location+de,z/W.locationSize,re,se,z*ye,z/W.locationSize*de*ye,Pe)}}else if(O!==void 0){let se=O[ee];if(se!==void 0)switch(se.length){case 2:i.vertexAttrib2fv(W.location,se);break;case 3:i.vertexAttrib3fv(W.location,se);break;case 4:i.vertexAttrib4fv(W.location,se);break;default:i.vertexAttrib1fv(W.location,se)}}}}m()}function S(){C();for(let N in n){let U=n[N];for(let q in U){let L=U[q];for(let B in L){let Y=L[B];for(let O in Y)f(Y[O].object),delete Y[O];delete L[B]}}delete n[N]}}function w(N){if(n[N.id]===void 0)return;let U=n[N.id];for(let q in U){let L=U[q];for(let B in L){let Y=L[B];for(let O in Y)f(Y[O].object),delete Y[O];delete L[B]}}delete n[N.id]}function v(N){for(let U in n){let q=n[U];for(let L in q){let B=q[L];if(B[N.id]===void 0)continue;let Y=B[N.id];for(let O in Y)f(Y[O].object),delete Y[O];delete B[N.id]}}}function b(N){for(let U in n){let q=n[U],L=N.isInstancedMesh===!0?N.id:0,B=q[L];if(B!==void 0){for(let Y in B){let O=B[Y];for(let ee in O)f(O[ee].object),delete O[ee];delete B[Y]}delete q[L],Object.keys(q).length===0&&delete n[U]}}}function C(){R(),a=!0,r!==s&&(r=s,u(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:C,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfObject:b,releaseStatesOfProgram:v,initAttributes:c,enableAttribute:d,disableUnusedAttributes:m}}function og(i,e,t){let n;function s(o){n=o}function r(o,u){i.drawArrays(n,o,u),t.update(u,n,1)}function a(o,u,f){f!==0&&(i.drawArraysInstanced(n,o,u,f),t.update(u,n,f))}function l(o,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,o,0,u,0,f);let p=0;for(let g=0;g<f;g++)p+=u[g];t.update(p,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=l}function lg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let v=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(v){return!(v!==Yn&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(v){let b=v===Xt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==_n&&v!==On&&!b&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function o(v){if(v==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let u=t.precision!==void 0?t.precision:"highp",f=o(u);f!==u&&(Be("WebGLRenderer:",u,"not supported, using",f,"instead."),u=f);let x=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=t.logarithmicDepthBuffer===!0&&x===!1;t.reversedDepthBuffer===!0&&x===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&x===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),c=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),h=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:l,precision:u,logarithmicDepthBuffer:p,reversedDepthBuffer:x,maxTextures:g,maxVertexTextures:_,maxTextureSize:c,maxCubemapSize:d,maxAttributes:h,maxVertexUniforms:m,maxVaryings:y,maxFragmentUniforms:M,maxSamples:S,samples:w}}function cg(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Vn,l=new We,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(x,p){let g=x.length!==0||p||n!==0||s;return s=p,n=x.length,g},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(x,p){t=f(x,p,0)},this.setState=function(x,p,g){let _=x.clippingPlanes,c=x.clipIntersection,d=x.clipShadows,h=i.get(x);if(!s||_===null||_.length===0||r&&!d)r?f(null):u();else{let m=r?0:n,y=m*4,M=h.clippingState||null;o.value=M,M=f(_,p,y,g);for(let S=0;S!==y;++S)M[S]=t[S];h.clippingState=M,this.numIntersection=c?this.numPlanes:0,this.numPlanes+=m}};function u(){o.value!==t&&(o.value=t,o.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(x,p,g,_){let c=x!==null?x.length:0,d=null;if(c!==0){if(d=o.value,_!==!0||d===null){let h=g+c*4,m=p.matrixWorldInverse;l.getNormalMatrix(m),(d===null||d.length<h)&&(d=new Float32Array(h));for(let y=0,M=g;y!==c;++y,M+=4)a.copy(x[y]).applyMatrix4(m,l),a.normal.toArray(d,M),d[M+3]=a.constant}o.value=d,o.needsUpdate=!0}return e.numPlanes=c,e.numIntersection=0,d}}var _a=class extends Ft{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Vr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new St(5,5,5),r=new Qe({name:"CubemapFromEquirect",uniforms:ps(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Gt,blending:Si});r.uniforms.tEquirect.value=t;let a=new kt(s,r),l=t.minFilter;return t.minFilter===bi&&(t.minFilter=pn),new tr(1,10,this).update(e,a),t.minFilter=l,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},fd=256,hg=3,ug=20,Fd=256,Od=16,dg=3,fg=new P,pg=new De,Bl=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new tr(1,10,null),this._boxMesh=new kt(new St(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:l=fg}=r,o=this._renderer;this._setSize(a);let u=this._allocateTarget(),f=this._getSourceTarget(!0);t>0&&(f.texture.mipmapsAutoUpdate=!1);let x=o.autoClear,p=o.autoClearColor,g=o.autoClearDepth,_=o.autoClearStencil,c=e.background;o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,c===null&&(e.background=o.getClearColor(pg));let d=new tr(n,s,f);return d.position.copy(l),d.update(o,e),o.autoClear=x,o.autoClearColor=p,o.autoClearDepth=g,o.autoClearStencil=_,e.background=c,t>0&&(f.texture.mipmapsAutoUpdate=!0,this._blur(u,t)),this._applyPMREM(u),u}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=md(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(fd,ad(e))}_fromTexture(e,t){e.mapping===us||e.mapping===ir?this._setSize(e.image.length===0?fd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=pd(e,!1,!1),n=Math.log2(e)-hg;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=pd(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===us||e.mapping===ir?(this._cubemapMaterial===null&&(this._cubemapMaterial=gd()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=md()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=mg(),this._integrationMaterial=gg());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Od);for(let a=0;a<=n;a++){let l=i.lodToRoughness(a,n);if(a>n-dg)r.roughness.value=l,this._renderCube(e,a,this._integrationMaterial);else{let o=l>0?Math.log2(t)+.5*Math.log2(6/(Fd*Math.pow(l,4)))+.5:0;s.roughness.value=l,s.lodBias.value=o,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=xg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function pd(i,e,t){return new _a(i,{minFilter:bi,generateMipmaps:e,type:Xt,colorSpace:Ir,depthBuffer:t})}function va(i,e,t){return new Qe({name:i,uniforms:e,vertexShader:et.cube_vert,fragmentShader:t,side:Gt,blending:Si,depthTest:!1,depthWrite:!1})}function mg(){return va("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Fd}u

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
	`)}function gg(){return va("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Od}},`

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
	`)}function xg(){return va("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ug}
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
	`)}function md(){return va("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function gd(){return va("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function _g(i){let e=new WeakMap,t=new WeakMap,n=null;function s(p,g=!1){return p==null?null:g?a(p):r(p)}function r(p){if(p&&p.isTexture){let g=p.mapping;if(g===Zo||g===Jo)if(e.has(p)){let _=e.get(p).texture;return l(_,p.mapping)}else{let _=p.image;if(_&&_.height>0){let c=new _a(_.height);return c.fromEquirectangularTexture(i,p),e.set(p,c),p.addEventListener("dispose",u),l(c.texture,p.mapping)}else return null}}return p}function a(p){if(p&&p.isTexture&&p.isPMREMTexture!==!0){let g=p.mapping,_=g===Zo||g===Jo,c=g===us||g===ir;if(_||c){let d=t.get(p),h=d!==void 0?d.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==h)return n===null&&(n=new Bl(i)),d=_?n.fromEquirectangular(p,d):n.fromCubemap(p,d),d.texture.pmremVersion=p.pmremVersion,t.set(p,d),d.texture;if(d!==void 0)return d.texture;{let m=p.image;return _&&m&&m.height>0||c&&m&&o(m)?(n===null&&(n=new Bl(i)),d=_?n.fromEquirectangular(p):n.fromCubemap(p),d.texture.pmremVersion=p.pmremVersion,t.set(p,d),p.addEventListener("dispose",f),d.texture):null}}}return p}function l(p,g){return g===Zo?p.mapping=us:g===Jo&&(p.mapping=ir),p}function o(p){let g=0,_=6;for(let c=0;c<_;c++)p[c]!==void 0&&g++;return g===_}function u(p){let g=p.target;g.removeEventListener("dispose",u);let _=e.get(g);_!==void 0&&(e.delete(g),_.dispose())}function f(p){let g=p.target;g.removeEventListener("dispose",f);let _=t.get(g);_!==void 0&&(t.delete(g),_.dispose())}function x(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:x}}function vg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Ar("WebGLRenderer: "+n+" extension not supported."),s}}}function yg(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function l(_){o(_.target)}function o(_){_.index!==null&&e.remove(_.index);for(let d in _.attributes)e.remove(_.attributes[d]);_.removeEventListener("dispose",l),delete s[_.id],a.unregister(_);let c=r.get(_);c&&(e.remove(c),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function u(_,c){return s[c.id]!==void 0||(c.addEventListener("dispose",l),s[c.id]=new WeakRef(c),a.register(c,c.id,c),t.memory.geometries++),c}function f(_){let c=_.attributes;for(let d in c)e.update(c[d],i.ARRAY_BUFFER)}function x(_){let c=_.index,d=_.attributes.position,h=0;if(d===void 0)return;let m=c!==null?c.array.length:d.array.length/3-1,y=d.count>=65535?zr:Br,M=new y(Math.ceil(m/3)*6,1),S=M.array;if(c!==null){let v=c.array;h=c.version;for(let b=0,C=0;b<m;b+=3){let R=v[b+0],N=v[b+1],U=v[b+2];S[C++]=R,S[C++]=N,S[C++]=N,S[C++]=U,S[C++]=U,S[C++]=R}}else{h=d.version;for(let v=0,b=0;v<m;v+=3){let C=v+0,R=v+1,N=v+2;S[b++]=C,S[b++]=R,S[b++]=R,S[b++]=N,S[b++]=N,S[b++]=C}}M.version=h;let w=r.get(_);w&&e.remove(w),r.set(_,M)}function p(_){let c=r.get(_);if(c){let d=_.index;d!==null&&c.version<d.version&&x(_)}else x(_);return r.get(_)}function g(){for(let _ in s){let c=s[_].deref();c!==void 0&&o(c)}}return{get:u,update:f,getWireframeAttribute:p,dispose:g}}function Mg(i,e,t){let n;function s(x){n=x}let r,a;function l(x){r=x.type,a=x.bytesPerElement}function o(x,p){i.drawElements(n,p,r,x*a),t.update(p,n,1)}function u(x,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,x*a,g),t.update(p,n,g))}function f(x,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,x,0,g);let c=0;for(let d=0;d<g;d++)c+=p[d];t.update(c,n,1)}this.setMode=s,this.setIndex=l,this.render=o,this.renderInstances=u,this.renderMultiDraw=f}function Sg(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,l){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=l*(r/3);break;case i.LINES:t.lines+=l*(r/2);break;case i.LINE_STRIP:t.lines+=l*(r-1);break;case i.LINE_LOOP:t.lines+=l*r;break;case i.POINTS:t.points+=l*r;break;default:He("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function bg(i,e,t){let n=new WeakMap,s=new Rt;function r(a,l,o){let u=a.morphTargetInfluences,f=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,x=f!==void 0?f.length:0,p=n.get(l);if(p===void 0||p.count!==x){let C=function(){v.dispose(),n.delete(l),l.removeEventListener("dispose",C)};p!==void 0&&p.texture.dispose();let g=l.morphAttributes.position!==void 0,_=l.morphAttributes.normal!==void 0,c=l.morphAttributes.color!==void 0,d=l.morphAttributes.position||[],h=l.morphAttributes.normal||[],m=l.morphAttributes.color||[],y=0;g===!0&&(y=1),_===!0&&(y=2),c===!0&&(y=3);let M=l.attributes.position.count*y,S=1;M>e.maxTextureSize&&(S=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let w=new Float32Array(M*S*4*x),v=new Ur(w,M,S,x);v.type=On,v.needsUpdate=!0;let b=y*4;for(let R=0;R<x;R++){let N=d[R],U=h[R],q=m[R],L=M*S*4*R;for(let B=0;B<N.count;B++){let Y=B*b;g===!0&&(s.fromBufferAttribute(N,B),w[L+Y+0]=s.x,w[L+Y+1]=s.y,w[L+Y+2]=s.z,w[L+Y+3]=0),_===!0&&(s.fromBufferAttribute(U,B),w[L+Y+4]=s.x,w[L+Y+5]=s.y,w[L+Y+6]=s.z,w[L+Y+7]=0),c===!0&&(s.fromBufferAttribute(q,B),w[L+Y+8]=s.x,w[L+Y+9]=s.y,w[L+Y+10]=s.z,w[L+Y+11]=q.itemSize===4?s.w:1)}}p={count:x,texture:v,size:new ue(M,S)},n.set(l,p),l.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let g=0;for(let c=0;c<u.length;c++)g+=u[c];let _=l.morphTargetsRelative?1:1-g;o.getUniforms().setValue(i,"morphTargetBaseInfluence",_),o.getUniforms().setValue(i,"morphTargetInfluences",u)}o.getUniforms().setValue(i,"morphTargetsTexture",p.texture,t),o.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:r}}function Eg(i,e,t,n,s){let r=new WeakMap;function a(u){let f=s.render.frame,x=u.geometry,p=e.get(u,x);if(r.get(p)!==f&&(e.update(p),r.set(p,f)),u.isInstancedMesh&&(u.hasEventListener("dispose",o)===!1&&u.addEventListener("dispose",o),r.get(u)!==f&&(t.update(u.instanceMatrix,i.ARRAY_BUFFER),u.instanceColor!==null&&t.update(u.instanceColor,i.ARRAY_BUFFER),r.set(u,f))),u.isSkinnedMesh){let g=u.skeleton;r.get(g)!==f&&(g.update(),r.set(g,f))}return p}function l(){r=new WeakMap}function o(u){let f=u.target;f.removeEventListener("dispose",o),n.releaseStatesOfObject(f),t.remove(f.instanceMatrix),f.instanceColor!==null&&t.remove(f.instanceColor)}return{update:a,dispose:l}}var Tg={[ia]:"LINEAR_TONE_MAPPING",[sa]:"REINHARD_TONE_MAPPING",[ra]:"CINEON_TONE_MAPPING",[hs]:"ACES_FILMIC_TONE_MAPPING",[oa]:"AGX_TONE_MAPPING",[la]:"NEUTRAL_TONE_MAPPING",[aa]:"CUSTOM_TONE_MAPPING"};function wg(i,e,t,n,s,r){let a=new Ft(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),l=null,o=null,u=null,f=new ut;f.setAttribute("position",new Ze([-1,3,0,-1,-1,0,3,-1,0],3)),f.setAttribute("uv",new Ze([0,2,0,0,2,0],2));let x=new Ks({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),p=new kt(f,x),g=new ls(-1,1,1,-1,0,1),_=null,c=null,d=!1,h,m=null,y=[],M=!1;this.setSize=function(S,w){a.setSize(S,w),l!==null&&l.setSize(S,w),o!==null&&o.setSize(S,w);for(let v=0;v<y.length;v++){let b=y[v];b.setSize&&b.setSize(S,w)}},this.setEffects=function(S){y=S,M=y.length>0&&y[0].isRenderPass===!0;let w=a.width,v=a.height;y.length>0&&l===null&&(l=new Ft(w,v,{type:Xt,depthBuffer:!1,stencilBuffer:!1}),o=new Ft(w,v,{type:Xt,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&y.some(C=>C.needsDepthTexture===!0);b!==(a.depthTexture!==null)&&(b===!0&&u===null&&(u=new Mi(w,v),r===!0&&(u.format=Ei,u.type=ds)),a.dispose(),a.depthTexture=b?u:null,a.resolveDepthBuffer=b,a.storeMultisampledDepthBuffer=b);for(let C=0;C<y.length;C++){let R=y[C];R.setSize&&R.setSize(w,v),b&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(u)}},this.begin=function(S,w){if(d||S.toneMapping===si&&y.length===0)return!1;if(m=w,w!==null){let v=w.width,b=w.height;(a.width!==v||a.height!==b)&&this.setSize(v,b)}return M===!1&&S.setRenderTarget(a),h=S.toneMapping,S.toneMapping=si,!0},this.hasRenderPass=function(){return M},this.end=function(S,w){S.toneMapping=h,d=!0;let v=a,b=l;for(let C=0;C<y.length;C++){let R=y[C];R.enabled!==!1&&(R.render(S,b,v,w),R.needsSwap!==!1&&(v=b,b=b===l?o:l))}if(_!==S.outputColorSpace||c!==S.toneMapping){_=S.outputColorSpace,c=S.toneMapping,x.defines={},tt.getTransfer(_)===ft&&(x.defines.SRGB_TRANSFER="");let C=Tg[c];C&&(x.defines[C]=""),x.needsUpdate=!0}x.uniforms.tDiffuse.value=v.texture,S.setRenderTarget(m),S.render(p,g),m=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){a.dispose(),l!==null&&l.dispose(),o!==null&&o.dispose(),f.dispose(),x.dispose()}}var Bd=new mn,zd=new Mi(1,1),kd=new Wr(1),Gd=new Ur,Hd=new So,Vd=new Vr,xd=[],_d=[],vd=new Float32Array(16),yd=new Float32Array(9),Md=new Float32Array(4);function ar(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=xd[s];if(r===void 0&&(r=new Float32Array(s),xd[s]=r),e!==0){n.toArray(r,0);for(let a=1,l=0;a!==e;++a)l+=t,i[a].toArray(r,l)}return r}function qt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Yt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function kl(i,e){let t=_d[e];t===void 0&&(t=new Int32Array(e),_d[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Ag(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Rg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2fv(this.addr,e),Yt(t,e)}}function Cg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(qt(t,e))return;i.uniform3fv(this.addr,e),Yt(t,e)}}function Pg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4fv(this.addr,e),Yt(t,e)}}function Ig(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;Md.set(n),i.uniformMatrix2fv(this.addr,!1,Md),Yt(t,n)}}function Lg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;yd.set(n),i.uniformMatrix3fv(this.addr,!1,yd),Yt(t,n)}}function Ng(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Yt(t,e)}else{if(qt(t,n))return;vd.set(n),i.uniformMatrix4fv(this.addr,!1,vd),Yt(t,n)}}function Dg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ug(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2iv(this.addr,e),Yt(t,e)}}function Fg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;i.uniform3iv(this.addr,e),Yt(t,e)}}function Og(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4iv(this.addr,e),Yt(t,e)}}function Bg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function zg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2uiv(this.addr,e),Yt(t,e)}}function kg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;i.uniform3uiv(this.addr,e),Yt(t,e)}}function Gg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4uiv(this.addr,e),Yt(t,e)}}function Gl(i){return i.version===0&&(i.compareFunction=eh,i.needsUpdate=!0),i}function Hg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Gl(zd):r=Bd,t.setTexture2D(e||r,s)}function Vg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Hd,s)}function Wg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Gl(kd):r=Vd,t.setTextureCube(e||r,s)}function Xg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Gd,s)}function qg(i){switch(i){case 5126:return Ag;case 35664:return Rg;case 35665:return Cg;case 35666:return Pg;case 35674:return Ig;case 35675:return Lg;case 35676:return Ng;case 5124:case 35670:return Dg;case 35667:case 35671:return Ug;case 35668:case 35672:return Fg;case 35669:case 35673:return Og;case 5125:return Bg;case 36294:return zg;case 36295:return kg;case 36296:return Gg;case 35678:case 36198:case 36298:case 36306:case 35682:return Hg;case 35679:case 36299:case 36307:return Vg;case 35680:case 36300:case 36308:case 36293:return Wg;case 36289:case 36303:case 36311:case 36292:return Xg}}function Yg(i,e){i.uniform1fv(this.addr,e)}function Zg(i,e){let t=ar(e,this.size,2);i.uniform2fv(this.addr,t)}function Jg(i,e){let t=ar(e,this.size,3);i.uniform3fv(this.addr,t)}function $g(i,e){let t=ar(e,this.size,4);i.uniform4fv(this.addr,t)}function Kg(i,e){let t=ar(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function jg(i,e){let t=ar(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Qg(i,e){let t=ar(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function ex(i,e){i.uniform1iv(this.addr,e)}function tx(i,e){i.uniform2iv(this.addr,e)}function nx(i,e){i.uniform3iv(this.addr,e)}function ix(i,e){i.uniform4iv(this.addr,e)}function sx(i,e){i.uniform1uiv(this.addr,e)}function rx(i,e){i.uniform2uiv(this.addr,e)}function ax(i,e){i.uniform3uiv(this.addr,e)}function ox(i,e){i.uniform4uiv(this.addr,e)}function lx(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Gl(zd):a=Bd;for(let l=0;l!==s;++l)t.setTexture2D(e[l]||a,r[l])}function cx(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Hd,r[a])}function hx(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Gl(kd):a=Vd;for(let l=0;l!==s;++l)t.setTextureCube(e[l]||a,r[l])}function ux(i,e,t){let n=this.cache,s=e.length,r=kl(t,s);qt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Gd,r[a])}function dx(i){switch(i){case 5126:return Yg;case 35664:return Zg;case 35665:return Jg;case 35666:return $g;case 35674:return Kg;case 35675:return jg;case 35676:return Qg;case 5124:case 35670:return ex;case 35667:case 35671:return tx;case 35668:case 35672:return nx;case 35669:case 35673:return ix;case 5125:return sx;case 36294:return rx;case 36295:return ax;case 36296:return ox;case 35678:case 36198:case 36298:case 36306:case 35682:return lx;case 35679:case 36299:case 36307:return cx;case 35680:case 36300:case 36308:case 36293:return hx;case 36289:case 36303:case 36311:case 36292:return ux}}var mh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=qg(t.type)}},gh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=dx(t.type)}},xh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let l=s[r];l.setValue(e,t[l.id],n)}}},fh=/(\w+)(\])?(\[|\.)?/g;function Sd(i,e){i.seq.push(e),i.map[e.id]=e}function fx(i,e,t){let n=i.name,s=n.length;for(fh.lastIndex=0;;){let r=fh.exec(n),a=fh.lastIndex,l=r[1],o=r[2]==="]",u=r[3];if(o&&(l=l|0),u===void 0||u==="["&&a+2===s){Sd(t,u===void 0?new mh(l,i,e):new gh(l,i,e));break}else{let x=t.map[l];x===void 0&&(x=new xh(l),Sd(t,x)),t=x}}}var rr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let l=e.getActiveUniform(t,a),o=e.getUniformLocation(t,l.name);fx(l,o,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let l=t[r],o=n[l.id];o.needsUpdate!==!1&&l.setValue(e,o.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function bd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var px=37297,mx=0;function gx(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let l=a+1;n.push(`${l===e?">":" "} ${l}: ${t[a]}`)}return n.join(`
`)}var Ed=new We;function xx(i){tt._getMatrix(Ed,tt.workingColorSpace,i);let e=`mat3( ${Ed.elements.map(t=>t.toFixed(4))} )`;switch(tt.getTransfer(i)){case Lr:return[e,"LinearTransferOETF"];case ft:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Td(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let l=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+gx(i.getShaderSource(e),l)}else return r}function _x(i,e){let t=xx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var vx={[ia]:"Linear",[sa]:"Reinhard",[ra]:"Cineon",[hs]:"ACESFilmic",[oa]:"AgX",[la]:"Neutral",[aa]:"Custom"};function yx(i,e){let t=vx[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ol=new P;function Mx(){tt.getLuminanceCoefficients(Ol);let i=Ol.x.toFixed(4),e=Ol.y.toFixed(4),t=Ol.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xa).join(`
`)}function bx(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ex(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:l}}return t}function xa(i){return i!==""}function wd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Ad(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Tx=/^[ \t]*#include +<([\w\d./]+)>/gm;function _h(i){return i.replace(Tx,wx)}function wx(i,e){let t=et[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return _h(t)}var Ax=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rd(i){return i.replace(Ax,Rx)}function Rx(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Cd(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var Cx={[na]:"SHADOWMAP_TYPE_PCF",[nr]:"SHADOWMAP_TYPE_VSM"};function Px(i){return Cx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ix={[ir]:"ENVMAP_MODE_REFRACTION"};function Lx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Ix[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Nx={[Wc]:"ENVMAP_BLENDING_MULTIPLY",[Xu]:"ENVMAP_BLENDING_MIX",[qu]:"ENVMAP_BLENDING_ADD"};function Dx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Nx[i.combine]||"ENVMAP_BLENDING_NONE"}function Ux(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,l=t.fragmentShader,o=Px(t),u=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",f=Lx(t),x=Dx(t),p=Sx(t),g=bx(r),_=s.createProgram(),c,d,h=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(c=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(xa).join(`
`),c.length>0&&(c+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(xa).join(`
`),d.length>0&&(d+=`
`)):(c=[Cd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xa).join(`
`),d=[Cd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.envMap?"#define "+f:"",t.envMap?"#define "+x:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==si?"#define TONE_MAPPING":"",t.toneMapping!==si?et.tonemapping_pars_fragment:"",t.toneMapping!==si?yx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",et.colorspace_pars_fragment,_x("linearToOutputTexel",t.outputColorSpace),Mx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(xa).join(`
`)),a=_h(a),a=wd(a,t),a=Ad(a,t),l=_h(l),l=wd(l,t),l=Ad(l,t),a=Rd(a),l=Rd(l),t.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,c=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+c,d=["#define varying in",t.glslVersion===nh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===nh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let m=h+c+a,y=h+d+l,M=bd(s,s.VERTEX_SHADER,m),S=bd(s,s.FRAGMENT_SHADER,y);s.attachShader(_,M),s.attachShader(_,S),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function w(R){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(_)||"",U=s.getShaderInfoLog(M)||"",q=s.getShaderInfoLog(S)||"",L=N.trim(),B=U.trim(),Y=q.trim(),O=!0,ee=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,M,S);else{let W=Td(s,M,"vertex"),ie=Td(s,S,"fragment");He("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+L+`
`+W+`
`+ie)}else L!==""?Be("WebGLProgram: Program Info Log:",L):(B===""||Y==="")&&(ee=!1);ee&&(R.diagnostics={runnable:O,programLog:L,vertexShader:{log:B,prefix:c},fragmentShader:{log:Y,prefix:d}})}s.deleteShader(M),s.deleteShader(S),v=new rr(s,_),b=Ex(s,_)}let v;this.getUniforms=function(){return v===void 0&&w(this),v};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(_,px)),C},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=mx++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=M,this.fragmentShader=S,this}var Fx=0,vh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new yh(e),t.set(e,n)),n}},yh=class{constructor(e){this.id=Fx++,this.code=e,this.usedTimes=0}};function Ox(i){return i===qi||i===pa||i===ma}function Bx(i,e,t,n,s,r){let a=new Fr,l=new vh,o=new Set,u=[],f=new Map,x=n.logarithmicDepthBuffer,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return o.add(v),v===0?"uv":`uv${v}`}function _(v,b,C,R,N,U){let q=R.fog,L=N.geometry,B=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?R.environment:null,Y=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,O=e.get(v.envMap||B,Y),ee=p[v.type],W=n.precision;v.precision!==null&&(W=n.getMaxPrecision(v.precision),W!==v.precision&&Be("WebGLProgram.getParameters:",v.precision,"not supported, using",W,"instead."));let ie=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,se=ie!==void 0?ie.length:0,z=0;L.morphAttributes.position!==void 0&&(z=1),L.morphAttributes.normal!==void 0&&(z=2),L.morphAttributes.color!==void 0&&(z=3);let oe,Z,re,ye;if(ee){let Se=ai[ee];oe=Se.vertexShader,Z=Se.fragmentShader}else{oe=v.vertexShader,Z=v.fragmentShader;let Se=l.getVertexShaderStage(v),vt=l.getFragmentShaderStage(v);l.update(v,Se,vt),re=Se.id,ye=vt.id}let Pe=i.getRenderTarget(),de=i.state.buffers.depth.getReversed(),Te=N.isInstancedMesh===!0,xt=N.isBatchedMesh===!0,Oe=!!v.map,_t=!!v.matcap,yt=!!O,st=yt&&O.isPMREMTexture===!0,en=!!v.aoMap,Ht=!!v.lightMap,xn=!!v.bumpMap&&v.wireframe===!1,Nt=!!v.normalMap,$n=!!v.displacementMap,Zt=!!v.emissiveMap,Rn=!!v.metalnessMap,Cn=!!v.roughnessMap,Pn=v.anisotropy>0,F=v.clearcoat>0,In=v.diffuseRoughness>0,wt=v.dispersion>0,At=v.retroreflectivity>0,Me=v.iridescence>0,Vt=v.sheen>0,ke=v.transmission>0,Xe=Pn&&!!v.anisotropyMap,A=F&&!!v.clearcoatMap,E=F&&!!v.clearcoatNormalMap,V=F&&!!v.clearcoatRoughnessMap,le=In&&!!v.diffuseRoughnessMap,ne=Me&&!!v.iridescenceMap,fe=Me&&!!v.iridescenceThicknessMap,_e=Vt&&!!v.sheenColorMap,K=Vt&&!!v.sheenRoughnessMap,j=!!v.specularMap,me=!!v.specularColorMap,I=!!v.specularIntensityMap,te=ke&&!!v.transmissionMap,$=ke&&!!v.thicknessMap,ge=!!v.gradientMap,he=!!v.alphaMap,pe=v.alphaTest>0,Ne=!!v.alphaHash,je=!!v.extensions,ce=si;v.toneMapped&&(Pe===null||Pe.isXRRenderTarget===!0)&&(ce=i.toneMapping);let Ue=st?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Ke={shaderID:ee,shaderType:v.type,shaderName:v.name,vertexShader:oe,fragmentShader:Z,defines:v.defines,customVertexShaderID:re,customFragmentShaderID:ye,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:W,batching:xt,batchingColor:xt&&N._colorsTexture!==null,instancing:Te,instancingColor:Te&&N.instanceColor!==null,instancingMorph:Te&&N.morphTexture!==null,outputColorSpace:Pe===null?i.outputColorSpace:Pe.isXRRenderTarget===!0?Pe.texture.colorSpace:tt.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Oe,matcap:_t,envMap:yt,envMapMode:yt&&O.mapping,envMapPMREM:st,envMapMaxLod:st?Ue.length-1:null,envMapSize:st?Ue[0].width:null,aoMap:en,lightMap:Ht,bumpMap:xn,normalMap:Nt,displacementMap:$n,emissiveMap:Zt,normalMapObjectSpace:Nt&&v.normalMapType===Ju,normalMapTangentSpace:Nt&&v.normalMapType===Dl,packedNormalMap:Nt&&v.normalMapType===Dl&&Ox(v.normalMap.format),metalnessMap:Rn,roughnessMap:Cn,anisotropy:Pn,anisotropyMap:Xe,clearcoat:F,clearcoatMap:A,clearcoatNormalMap:E,clearcoatRoughnessMap:V,diffuseRoughness:In,diffuseRoughnessMap:le,dispersion:wt,retroreflection:At,iridescence:Me,iridescenceMap:ne,iridescenceThicknessMap:fe,sheen:Vt,sheenColorMap:_e,sheenRoughnessMap:K,specularMap:j,specularColorMap:me,specularIntensityMap:I,transmission:ke,transmissionMap:te,thicknessMap:$,gradientMap:ge,opaque:v.transparent===!1&&v.blending===Xi&&v.alphaToCoverage===!1,alphaMap:he,alphaTest:pe,alphaHash:Ne,combine:v.combine,mapUv:Oe&&g(v.map.channel),aoMapUv:en&&g(v.aoMap.channel),lightMapUv:Ht&&g(v.lightMap.channel),bumpMapUv:xn&&g(v.bumpMap.channel),normalMapUv:Nt&&g(v.normalMap.channel),displacementMapUv:$n&&g(v.displacementMap.channel),emissiveMapUv:Zt&&g(v.emissiveMap.channel),metalnessMapUv:Rn&&g(v.metalnessMap.channel),roughnessMapUv:Cn&&g(v.roughnessMap.channel),anisotropyMapUv:Xe&&g(v.anisotropyMap.channel),clearcoatMapUv:A&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:E&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&g(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&g(v.diffuseRoughnessMap.channel),iridescenceMapUv:ne&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:fe&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:K&&g(v.sheenRoughnessMap.channel),specularMapUv:j&&g(v.specularMap.channel),specularColorMapUv:me&&g(v.specularColorMap.channel),specularIntensityMapUv:I&&g(v.specularIntensityMap.channel),transmissionMapUv:te&&g(v.transmissionMap.channel),thicknessMapUv:$&&g(v.thicknessMap.channel),alphaMapUv:he&&g(v.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Nt||Pn),vertexNormals:!!L.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!L.attributes.uv&&(Oe||he),fog:!!q,useFog:v.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||L.attributes.normal===void 0&&Nt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:x,reversedDepthBuffer:de,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:se,morphTextureStride:z,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:U.filter(Se=>Se.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:ce,decodeVideoTexture:Oe&&v.map.isVideoTexture===!0&&tt.getTransfer(v.map.colorSpace)===ft,decodeVideoTextureEmissive:Zt&&v.emissiveMap.isVideoTexture===!0&&tt.getTransfer(v.emissiveMap.colorSpace)===ft,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===pt,flipSided:v.side===Gt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:je&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(je&&v.extensions.multiDraw===!0||xt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Ke.vertexUv1s=o.has(1),Ke.vertexUv2s=o.has(2),Ke.vertexUv3s=o.has(3),o.clear(),Ke}function c(v){let b=[];if(v.shaderID?b.push(v.shaderID):(b.push(v.customVertexShaderID),b.push(v.customFragmentShaderID)),v.defines!==void 0)for(let C in v.defines)b.push(C),b.push(v.defines[C]);return v.isRawShaderMaterial===!1&&(d(b,v),h(b,v),b.push(i.outputColorSpace)),b.push(v.customProgramCacheKey),b.join()}function d(v,b){v.push(b.precision),v.push(b.outputColorSpace),v.push(b.envMapMode),v.push(b.envMapPMREM),v.push(b.envMapMaxLod),v.push(b.envMapSize),v.push(b.mapUv),v.push(b.alphaMapUv),v.push(b.lightMapUv),v.push(b.aoMapUv),v.push(b.bumpMapUv),v.push(b.normalMapUv),v.push(b.displacementMapUv),v.push(b.emissiveMapUv),v.push(b.metalnessMapUv),v.push(b.roughnessMapUv),v.push(b.anisotropyMapUv),v.push(b.clearcoatMapUv),v.push(b.clearcoatNormalMapUv),v.push(b.clearcoatRoughnessMapUv),v.push(b.diffuseRoughnessMapUv),v.push(b.iridescenceMapUv),v.push(b.iridescenceThicknessMapUv),v.push(b.sheenColorMapUv),v.push(b.sheenRoughnessMapUv),v.push(b.specularMapUv),v.push(b.specularColorMapUv),v.push(b.specularIntensityMapUv),v.push(b.transmissionMapUv),v.push(b.thicknessMapUv),v.push(b.combine),v.push(b.fogExp2),v.push(b.sizeAttenuation),v.push(b.morphTargetsCount),v.push(b.numSunLights),v.push(b.numDirLights),v.push(b.numPointLights),v.push(b.numSpotLights),v.push(b.numSpotLightMaps),v.push(b.numHemiLights),v.push(b.numRectAreaLights),v.push(b.numSunLightShadows),v.push(b.numDirLightShadows),v.push(b.numPointLightShadows),v.push(b.numSpotLightShadows),v.push(b.numSpotLightShadowsWithMaps),v.push(b.numLightProbes),v.push(b.numLightProbeGrids),v.push(b.shadowMapType),v.push(b.toneMapping),v.push(b.numClippingPlanes),v.push(b.numClipIntersection),v.push(b.depthPacking)}function h(v,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function m(v){let b=p[v.type],C;if(b){let R=ai[b];C=wi.clone(R.uniforms)}else C=v.uniforms;return C}function y(v,b){let C=f.get(b);return C!==void 0?++C.usedTimes:(C=new Ux(i,b,v,s),u.push(C),f.set(b,C)),C}function M(v){if(--v.usedTimes===0){let b=u.indexOf(v);u[b]=u[u.length-1],u.pop(),f.delete(v.cacheKey),v.destroy()}}function S(v){l.remove(v)}function w(){l.dispose()}return{getParameters:_,getProgramCacheKey:c,getUniforms:m,acquireProgram:y,releaseProgram:M,releaseShaderCache:S,programs:u,dispose:w}}function zx(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let l=i.get(a);return l===void 0&&(l={},i.set(a,l)),l}function n(a){i.delete(a)}function s(a,l,o){i.get(a)[l]=o}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function kx(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Pd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Id(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(p){let g=0;return p.isInstancedMesh&&(g+=2),p.isSkinnedMesh&&(g+=1),g}function l(p,g,_,c,d,h){let m=i[e];return m===void 0?(m={id:p.id,object:p,geometry:g,material:_,materialVariant:a(p),groupOrder:c,renderOrder:p.renderOrder,z:d,group:h},i[e]=m):(m.id=p.id,m.object=p,m.geometry=g,m.material=_,m.materialVariant=a(p),m.groupOrder=c,m.renderOrder=p.renderOrder,m.z=d,m.group=h),e++,m}function o(p,g,_,c,d,h,m){m.reversedDepth===!0&&(d=-d);let y=l(p,g,_,c,d,h);_.transmission>0?n.push(y):_.transparent===!0?s.push(y):t.push(y)}function u(p,g,_,c,d,h){let m=l(p,g,_,c,d,h);_.transmission>0?n.unshift(m):_.transparent===!0?s.unshift(m):t.unshift(m)}function f(p,g){t.length>1&&t.sort(p||kx),n.length>1&&n.sort(g||Pd),s.length>1&&s.sort(g||Pd)}function x(){for(let p=e,g=i.length;p<g;p++){let _=i[p];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:u,finish:x,sort:f}}function Gx(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Id,i.set(n,[a])):s>=r.length?(a=new Id,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Hx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new P,color:new De};break;case"SpotLight":t={position:new P,direction:new P,color:new De,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new De,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new De,groundColor:new De};break;case"RectAreaLight":t={color:new De,position:new P,halfWidth:new P,halfHeight:new P};break}return i[e.id]=t,t}}}function Vx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Wx=0;function Xx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function qx(i){let e=new Hx,t=Vx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let u=0;u<9;u++)n.probe.push(new P);let s=new P,r=new ht,a=new ht;function l(u){let f=0,x=0,p=0;for(let U=0;U<9;U++)n.probe[U].set(0,0,0);let g=0,_=0,c=0,d=0,h=0,m=0,y=0,M=0,S=0,w=0,v=0,b=0,C=0,R=0;u.sort(Xx);for(let U=0,q=u.length;U<q;U++){let L=u[U],B=L.color,Y=L.intensity,O=L.distance,ee=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===qi?ee=L.shadow.map.texture:ee=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)f+=B.r*Y,x+=B.g*Y,p+=B.b*Y;else if(L.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(L.sh.coefficients[W],Y);R++}else if(L.isSunLight){let W=e.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let ie=L.shadow,se=t.get(L);se.shadowIntensity=ie.intensity,se.shadowBias=ie.bias,se.shadowNormalBias=ie.normalBias,se.shadowRadius=ie.radius,se.shadowMapSize.copy(ie.mapSize).multiply(ie.getFrameExtents()),n.sunShadow[_]=se,n.sunShadowMap[_]=ee;let z=ie.getViewportCount();for(let oe=0;oe<z;oe++)n.sunShadowMatrix[c+oe]=ie.getMatrix(oe),n.sunShadowCascade[c+oe]=ie._cascadeData[oe];c+=z,_++}n.sun[g]=W,g++}else if(L.isDirectionalLight){let W=e.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let ie=L.shadow,se=t.get(L);se.shadowIntensity=ie.intensity,se.shadowBias=ie.bias,se.shadowNormalBias=ie.normalBias,se.shadowRadius=ie.radius,se.shadowMapSize=ie.mapSize,n.directionalShadow[d]=se,n.directionalShadowMap[d]=ee,n.directionalShadowMatrix[d]=L.shadow.matrix,S++}n.directional[d]=W,d++}else if(L.isSpotLight){let W=e.get(L);W.position.setFromMatrixPosition(L.matrixWorld),W.color.copy(B).multiplyScalar(Y),W.distance=O,W.coneCos=Math.cos(L.angle),W.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),W.decay=L.decay,n.spot[m]=W;let ie=L.shadow;if(L.map&&(n.spotLightMap[b]=L.map,b++,ie.updateMatrices(L),L.castShadow&&C++),n.spotLightMatrix[m]=ie.matrix,L.castShadow){let se=t.get(L);se.shadowIntensity=ie.intensity,se.shadowBias=ie.bias,se.shadowNormalBias=ie.normalBias,se.shadowRadius=ie.radius,se.shadowMapSize=ie.mapSize,n.spotShadow[m]=se,n.spotShadowMap[m]=ee,v++}m++}else if(L.isRectAreaLight){let W=e.get(L);W.color.copy(B).multiplyScalar(Y),W.halfWidth.set(L.width*.5,0,0),W.halfHeight.set(0,L.height*.5,0),n.rectArea[y]=W,y++}else if(L.isPointLight){let W=e.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),W.distance=L.distance,W.decay=L.decay,L.castShadow){let ie=L.shadow,se=t.get(L);se.shadowIntensity=ie.intensity,se.shadowBias=ie.bias,se.shadowNormalBias=ie.normalBias,se.shadowRadius=ie.radius,se.shadowMapSize=ie.mapSize,se.shadowCameraNear=ie.camera.near,se.shadowCameraFar=ie.camera.far,n.pointShadow[h]=se,n.pointShadowMap[h]=ee,n.pointShadowMatrix[h]=L.shadow.matrix,w++}n.point[h]=W,h++}else if(L.isHemisphereLight){let W=e.get(L);W.skyColor.copy(L.color).multiplyScalar(Y),W.groundColor.copy(L.groundColor).multiplyScalar(Y),n.hemi[M]=W,M++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=be.LTC_FLOAT_1,n.rectAreaLTC2=be.LTC_FLOAT_2):(n.rectAreaLTC1=be.LTC_HALF_1,n.rectAreaLTC2=be.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=x,n.ambient[2]=p;let N=n.hash;(N.sunLength!==g||N.directionalLength!==d||N.pointLength!==h||N.spotLength!==m||N.rectAreaLength!==y||N.hemiLength!==M||N.numSunShadows!==_||N.numDirectionalShadows!==S||N.numPointShadows!==w||N.numSpotShadows!==v||N.numSpotMaps!==b||N.numLightProbes!==R)&&(n.sun.length=g,n.directional.length=d,n.spot.length=m,n.rectArea.length=y,n.point.length=h,n.hemi.length=M,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=c,n.sunShadowCascade.length=c,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+b-C,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=R,N.sunLength=g,N.directionalLength=d,N.pointLength=h,N.spotLength=m,N.rectAreaLength=y,N.hemiLength=M,N.numSunShadows=_,N.numDirectionalShadows=S,N.numPointShadows=w,N.numSpotShadows=v,N.numSpotMaps=b,N.numLightProbes=R,n.version=Wx++)}function o(u,f){let x=0,p=0,g=0,_=0,c=0,d=0,h=f.matrixWorldInverse;for(let m=0,y=u.length;m<y;m++){let M=u[m];if(M.isSunLight){let S=n.sun[x];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(h),x++}else if(M.isDirectionalLight){let S=n.directional[p];S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(h),p++}else if(M.isSpotLight){let S=n.spot[_];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(h),S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(h),_++}else if(M.isRectAreaLight){let S=n.rectArea[c];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(h),a.identity(),r.copy(M.matrixWorld),r.premultiply(h),a.extractRotation(r),S.halfWidth.set(M.width*.5,0,0),S.halfHeight.set(0,M.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),c++}else if(M.isPointLight){let S=n.point[g];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(h),g++}else if(M.isHemisphereLight){let S=n.hemi[d];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(h),d++}}}return{setup:l,setupView:o,state:n}}function Ld(i){let e=new qx(i),t=[],n=[],s=[];function r(x){f.camera=x,t.length=0,n.length=0,s.length=0}function a(x){x.isLightProbeGrid?s.push(x):t.push(x)}function l(x){n.push(x)}function o(){e.setup(t),s.sort((x,p)=>x.priority-p.priority||x.id-p.id)}function u(x){e.setupView(t,x)}let f={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:o,setupLightsView:u,pushLight:a,pushShadow:l}}function Yx(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),l;return a===void 0?(l=new Ld(i),e.set(s,[l])):r>=a.length?(l=new Ld(i),a.push(l)):l=a[r],l}function n(){e=new WeakMap}return{get:t,dispose:n}}var Zx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jx=`uniform sampler2D shadow_pass;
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
}`,$x=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],Kx=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Nd=new ht,ga=new P,ph=new P;function jx(i,e,t){let n=new zi,s=new ue,r=new ue,a=new Rt,l=new Do,o=new Uo,u={},f=t.maxTextureSize,x={[ii]:Gt,[Gt]:ii,[pt]:pt},p=new Qe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ue},radius:{value:4}},vertexShader:Zx,fragmentShader:Jx}),g=p.clone();g.defines.HORIZONTAL_PASS=1;let _=new ut;_.setAttribute("position",new gt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let c=new kt(_,p),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=na;let h=this.type;this.render=function(w,v,b){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||w.length===0)return;this.type===wu&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=na);let C=i.getRenderTarget(),R=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Si),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let q=h!==this.type;q&&v.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(B=>B.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,B=w.length;L<B;L++){let Y=w[L],O=Y.shadow;if(O===void 0){Be("WebGLShadowMap:",Y,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let ee=O.getFrameExtents();s.multiply(ee),r.copy(O.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/ee.x),s.x=r.x*ee.x,O.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/ee.y),s.y=r.y*ee.y,O.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=W,O.map===null||q===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===nr){if(Y.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Ft(s.x,s.y,{format:qi,type:Xt,minFilter:pn,magFilter:pn,generateMipmaps:!1}),O.map.texture.name=Y.name+".shadowMap",O.map.depthTexture=new Mi(s.x,s.y,On),O.map.depthTexture.name=Y.name+".shadowMapDepth",O.map.depthTexture.format=gi,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=jt,O.map.depthTexture.magFilter=jt}else Y.isPointLight?(O.map=new _a(s.x),O.map.depthTexture=new Wr(s.x,qn)):(O.map=new Ft(s.x,s.y),O.map.depthTexture=new Mi(s.x,s.y,qn)),O.map.depthTexture.name=Y.name+".shadowMap",O.map.depthTexture.format=gi,this.type===na?(O.map.depthTexture.compareFunction=W?Qc:jc,O.map.depthTexture.minFilter=pn,O.map.depthTexture.magFilter=pn):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=jt,O.map.depthTexture.magFilter=jt);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let ie=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();Y.isPointLight!==!0&&O.updateMatrices(Y,b);let se=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:b.layers;for(let z=0;z<ie;z++){let oe=O.getCamera(z);if(Y.isPointLight){let Z=O.camera,re=O.matrix,ye=Y.distance||Z.far;ye!==Z.far&&(Z.far=ye,Z.updateProjectionMatrix()),ga.setFromMatrixPosition(Y.matrixWorld),Z.position.copy(ga),ph.copy(Z.position),ph.add($x[z]),Z.up.copy(Kx[z]),Z.lookAt(ph),Z.updateMatrixWorld(),re.makeTranslation(-ga.x,-ga.y,-ga.z),Nd.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Nd,Z.coordinateSystem,Z.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,z),i.clear();else{z===0&&(i.setRenderTarget(O.map),i.clear());let Z=O.getViewport(z);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),U.viewport(a)}n=O.getFrustum(z),M(v,b,oe,Y,se,this.type)}O.isPointLightShadow!==!0&&this.type===nr&&m(O,b),O.needsUpdate=!1}h=this.type,d.needsUpdate=!1,i.setRenderTarget(C,R,N)};function m(w,v){let b=e.update(c);p.defines.VSM_SAMPLES!==w.blurSamples&&(p.defines.VSM_SAMPLES=w.blurSamples,g.defines.VSM_SAMPLES=w.blurSamples,p.needsUpdate=!0,g.needsUpdate=!0),w.mapPass===null?w.mapPass=new Ft(s.x,s.y,{format:qi,type:Xt}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),p.uniforms.shadow_pass.value=w.map.depthTexture,p.uniforms.resolution.value.set(w.map.width,w.map.height),p.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(v,null,b,p,c,null),g.uniforms.shadow_pass.value=w.mapPass.texture,g.uniforms.resolution.value.set(w.map.width,w.map.height),g.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(v,null,b,g,c,null)}function y(w,v,b,C){let R=null,N=b.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(N!==void 0)R=N;else if(R=b.isPointLight===!0?o:l,i.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let U=R.uuid,q=v.uuid,L=u[U];L===void 0&&(L={},u[U]=L);let B=L[q];B===void 0&&(B=R.clone(),L[q]=B,v.addEventListener("dispose",S)),R=B}if(R.visible=v.visible,R.wireframe=v.wireframe,C===nr?R.side=v.shadowSide!==null?v.shadowSide:v.side:R.side=v.shadowSide!==null?v.shadowSide:x[v.side],R.alphaMap=v.alphaMap,R.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,R.map=v.map,R.clipShadows=v.clipShadows,R.clippingPlanes=v.clippingPlanes,R.clipIntersection=v.clipIntersection,R.displacementMap=v.displacementMap,R.displacementScale=v.displacementScale,R.displacementBias=v.displacementBias,R.wireframeLinewidth=v.wireframeLinewidth,R.linewidth=v.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let U=i.properties.get(R);U.light=b}return R}function M(w,v,b,C,R,N){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&N===nr)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,w.matrixWorld);let L=e.update(w),B=w.material;if(Array.isArray(B)){let Y=L.groups;for(let O=0,ee=Y.length;O<ee;O++){let W=Y[O],ie=B[W.materialIndex];if(ie&&ie.visible){let se=y(w,ie,C,N);w.onBeforeShadow(i,w,v,b,L,se,W),i.renderBufferDirect(b,null,L,se,w,W),w.onAfterShadow(i,w,v,b,L,se,W)}}}else if(B.visible){let Y=y(w,B,C,N);w.onBeforeShadow(i,w,v,b,L,Y,null),i.renderBufferDirect(b,null,L,Y,w,null),w.onAfterShadow(i,w,v,b,L,Y,null)}}let q=w.children;for(let L=0,B=q.length;L<B;L++)M(q[L],v,b,C,R,N)}function S(w){w.target.removeEventListener("dispose",S);for(let b in u){let C=u[b],R=w.target.uuid;R in C&&(C[R].dispose(),delete C[R])}}}function Qx(i,e){function t(){let I=!1,te=new Rt,$=null,ge=new Rt(0,0,0,0);return{setMask:function(he){$!==he&&!I&&(i.colorMask(he,he,he,he),$=he)},setLocked:function(he){I=he},setClear:function(he,pe,Ne,je,ce){ce===!0&&(he*=je,pe*=je,Ne*=je),te.set(he,pe,Ne,je),ge.equals(te)===!1&&(i.clearColor(he,pe,Ne,je),ge.copy(te))},reset:function(){I=!1,$=null,ge.set(-1,0,0,0)}}}function n(){let I=!1,te=!1,$=null,ge=null,he=null;return{setReversed:function(pe){if(te!==pe){let Ne=e.get("EXT_clip_control");pe?Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.ZERO_TO_ONE_EXT):Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.NEGATIVE_ONE_TO_ONE_EXT),te=pe;let je=he;he=null,this.setClear(je)}},getReversed:function(){return te},setTest:function(pe){pe?de(i.DEPTH_TEST):Te(i.DEPTH_TEST)},setMask:function(pe){$!==pe&&!I&&(i.depthMask(pe),$=pe)},setFunc:function(pe){if(te&&(pe=rd[pe]),ge!==pe){switch(pe){case co:i.depthFunc(i.NEVER);break;case ho:i.depthFunc(i.ALWAYS);break;case uo:i.depthFunc(i.LESS);break;case Os:i.depthFunc(i.LEQUAL);break;case fo:i.depthFunc(i.EQUAL);break;case po:i.depthFunc(i.GEQUAL);break;case mo:i.depthFunc(i.GREATER);break;case go:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ge=pe}},setLocked:function(pe){I=pe},setClear:function(pe){he!==pe&&(he=pe,te&&(pe=1-pe),i.clearDepth(pe))},reset:function(){I=!1,$=null,ge=null,he=null,te=!1}}}function s(){let I=!1,te=null,$=null,ge=null,he=null,pe=null,Ne=null,je=null,ce=null;return{setTest:function(Ue){I||(Ue?de(i.STENCIL_TEST):Te(i.STENCIL_TEST))},setMask:function(Ue){te!==Ue&&!I&&(i.stencilMask(Ue),te=Ue)},setFunc:function(Ue,Ke,Se){($!==Ue||ge!==Ke||he!==Se)&&(i.stencilFunc(Ue,Ke,Se),$=Ue,ge=Ke,he=Se)},setOp:function(Ue,Ke,Se){(pe!==Ue||Ne!==Ke||je!==Se)&&(i.stencilOp(Ue,Ke,Se),pe=Ue,Ne=Ke,je=Se)},setLocked:function(Ue){I=Ue},setClear:function(Ue){ce!==Ue&&(i.clearStencil(Ue),ce=Ue)},reset:function(){I=!1,te=null,$=null,ge=null,he=null,pe=null,Ne=null,je=null,ce=null}}}let r=new t,a=new n,l=new s,o={},u=new WeakMap,f={},x={},p={},g=new WeakMap,_=[],c=null,d=!1,h=null,m=null,y=null,M=null,S=null,w=null,v=null,b=new De(0,0,0),C=0,R=!1,N=null,U=null,q=null,L=null,B=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,ee=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(W)[1]),O=ee>=1):W.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),O=ee>=2);let ie=null,se={},z=i.getParameter(i.SCISSOR_BOX),oe=i.getParameter(i.VIEWPORT),Z=new Rt().fromArray(z),re=new Rt().fromArray(oe);function ye(I,te,$,ge){let he=new Uint8Array(4),pe=i.createTexture();i.bindTexture(I,pe),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ne=0;Ne<$;Ne++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(te,0,i.RGBA,1,1,ge,0,i.RGBA,i.UNSIGNED_BYTE,he):i.texImage2D(te+Ne,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,he);return pe}let Pe={};Pe[i.TEXTURE_2D]=ye(i.TEXTURE_2D,i.TEXTURE_2D,1),Pe[i.TEXTURE_CUBE_MAP]=ye(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Pe[i.TEXTURE_2D_ARRAY]=ye(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Pe[i.TEXTURE_3D]=ye(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),l.setClear(0),de(i.DEPTH_TEST),a.setFunc(Os),xn(!1),Nt(zc),de(i.CULL_FACE),en(Si);function de(I){f[I]!==!0&&(i.enable(I),f[I]=!0)}function Te(I){f[I]!==!1&&(i.disable(I),f[I]=!1)}function xt(I,te){return p[I]!==te?(i.bindFramebuffer(I,te),p[I]=te,I===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=te),I===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=te),!0):!1}function Oe(I,te){let $=_,ge=!1;if(I){$=g.get(te),$===void 0&&($=[],g.set(te,$));let he=I.textures;if($.length!==he.length||$[0]!==i.COLOR_ATTACHMENT0){for(let pe=0,Ne=he.length;pe<Ne;pe++)$[pe]=i.COLOR_ATTACHMENT0+pe;$.length=he.length,ge=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,ge=!0);ge&&i.drawBuffers($)}function _t(I){return c!==I?(i.useProgram(I),c=I,!0):!1}let yt={[cs]:i.FUNC_ADD,[Ru]:i.FUNC_SUBTRACT,[Cu]:i.FUNC_REVERSE_SUBTRACT};yt[Pu]=i.MIN,yt[Iu]=i.MAX;let st={[Lu]:i.ZERO,[Nu]:i.ONE,[Du]:i.SRC_COLOR,[Hc]:i.SRC_ALPHA,[ku]:i.SRC_ALPHA_SATURATE,[Bu]:i.DST_COLOR,[Fu]:i.DST_ALPHA,[Uu]:i.ONE_MINUS_SRC_COLOR,[Vc]:i.ONE_MINUS_SRC_ALPHA,[zu]:i.ONE_MINUS_DST_COLOR,[Ou]:i.ONE_MINUS_DST_ALPHA,[Gu]:i.CONSTANT_COLOR,[Hu]:i.ONE_MINUS_CONSTANT_COLOR,[Vu]:i.CONSTANT_ALPHA,[Wu]:i.ONE_MINUS_CONSTANT_ALPHA};function en(I,te,$,ge,he,pe,Ne,je,ce,Ue){if(I===Si){d===!0&&(Te(i.BLEND),d=!1);return}if(d===!1&&(de(i.BLEND),d=!0),I!==Au){if(I!==h||Ue!==R){if((m!==cs||S!==cs)&&(i.blendEquation(i.FUNC_ADD),m=cs,S=cs),Ue)switch(I){case Xi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ut:i.blendFunc(i.ONE,i.ONE);break;case kc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Gc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:He("WebGLState: Invalid blending: ",I);break}else switch(I){case Xi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ut:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case kc:He("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Gc:He("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:He("WebGLState: Invalid blending: ",I);break}y=null,M=null,w=null,v=null,b.set(0,0,0),C=0,h=I,R=Ue}return}he=he||te,pe=pe||$,Ne=Ne||ge,(te!==m||he!==S)&&(i.blendEquationSeparate(yt[te],yt[he]),m=te,S=he),($!==y||ge!==M||pe!==w||Ne!==v)&&(i.blendFuncSeparate(st[$],st[ge],st[pe],st[Ne]),y=$,M=ge,w=pe,v=Ne),(je.equals(b)===!1||ce!==C)&&(i.blendColor(je.r,je.g,je.b,ce),b.copy(je),C=ce),h=I,R=!1}function Ht(I,te){I.side===pt?Te(i.CULL_FACE):de(i.CULL_FACE);let $=I.side===Gt;te&&($=!$),xn($),I.blending===Xi&&I.transparent===!1?en(Si):en(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let ge=I.stencilWrite;l.setTest(ge),ge&&(l.setMask(I.stencilWriteMask),l.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),l.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Zt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?de(i.SAMPLE_ALPHA_TO_COVERAGE):Te(i.SAMPLE_ALPHA_TO_COVERAGE)}function xn(I){N!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),N=I)}function Nt(I){I!==Eu?(de(i.CULL_FACE),I!==U&&(I===zc?i.cullFace(i.BACK):I===Tu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Te(i.CULL_FACE),U=I}function $n(I){I!==q&&(O&&i.lineWidth(I),q=I)}function Zt(I,te,$){I?(de(i.POLYGON_OFFSET_FILL),(L!==te||B!==$)&&(L=te,B=$,a.getReversed()&&(te=-te,$=-$),i.polygonOffset(te,$))):Te(i.POLYGON_OFFSET_FILL)}function Rn(I){I?de(i.SCISSOR_TEST):Te(i.SCISSOR_TEST)}function Cn(I){I===void 0&&(I=i.TEXTURE0+Y-1),ie!==I&&(i.activeTexture(I),ie=I)}function Pn(I,te,$){$===void 0&&(ie===null?$=i.TEXTURE0+Y-1:$=ie);let ge=se[$];ge===void 0&&(ge={type:void 0,texture:void 0},se[$]=ge),(ge.type!==I||ge.texture!==te)&&(ie!==$&&(i.activeTexture($),ie=$),i.bindTexture(I,te||Pe[I]),ge.type=I,ge.texture=te)}function F(){let I=se[ie];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function In(){try{i.compressedTexImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function wt(){try{i.compressedTexImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function At(){try{i.texSubImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function Me(){try{i.texSubImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function Vt(){try{i.compressedTexSubImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function ke(){try{i.compressedTexSubImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function Xe(){try{i.texStorage2D(...arguments)}catch(I){He("WebGLState:",I)}}function A(){try{i.texStorage3D(...arguments)}catch(I){He("WebGLState:",I)}}function E(){try{i.texImage2D(...arguments)}catch(I){He("WebGLState:",I)}}function V(){try{i.texImage3D(...arguments)}catch(I){He("WebGLState:",I)}}function le(I){return x[I]!==void 0?x[I]:i.getParameter(I)}function ne(I,te){x[I]!==te&&(i.pixelStorei(I,te),x[I]=te)}function fe(I){Z.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),Z.copy(I))}function _e(I){re.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),re.copy(I))}function K(I,te){let $=u.get(te);$===void 0&&($=new WeakMap,u.set(te,$));let ge=$.get(I);ge===void 0&&(ge=i.getUniformBlockIndex(te,I.name),i.uniformBlockBinding(te,ge,ge),$.set(I,ge))}function j(I,te,$){let he=u.get(te).get(I);o[he]!==$&&(i.bindBufferBase(i.UNIFORM_BUFFER,he,$),o[he]=$)}function me(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),f={},x={},ie=null,se={},p={},o={},g=new WeakMap,_=[],c=null,d=!1,h=null,m=null,y=null,M=null,S=null,w=null,v=null,b=new De(0,0,0),C=0,R=!1,N=null,U=null,q=null,L=null,B=null,Z.set(0,0,i.canvas.width,i.canvas.height),re.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),l.reset()}return{buffers:{color:r,depth:a,stencil:l},enable:de,disable:Te,bindFramebuffer:xt,drawBuffers:Oe,useProgram:_t,setBlending:en,setMaterial:Ht,setFlipSided:xn,setCullFace:Nt,setLineWidth:$n,setPolygonOffset:Zt,setScissorTest:Rn,activeTexture:Cn,bindTexture:Pn,unbindTexture:F,compressedTexImage2D:In,compressedTexImage3D:wt,texImage2D:E,texImage3D:V,pixelStorei:ne,getParameter:le,updateUBOMapping:K,uniformBlockBinding:j,texStorage2D:Xe,texStorage3D:A,texSubImage2D:At,texSubImage3D:Me,compressedTexSubImage2D:Vt,compressedTexSubImage3D:ke,scissor:fe,viewport:_e,reset:me}}function e_(i,e,t,n,s,r,a){let l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),u=new ue,f=new WeakMap,x=new Set,p,g=new WeakMap,_=new Set,c=new FinalizationRegistry(A=>_.delete(A)),d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(A,E){return d?new OffscreenCanvas(A,E):Nr("canvas")}function m(A,E,V){let le=1,ne=Xe(A);if((ne.width>V||ne.height>V)&&(le=V/Math.max(ne.width,ne.height)),le<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let fe=Math.floor(le*ne.width),_e=Math.floor(le*ne.height);p===void 0&&(p=h(fe,_e));let K=E?h(fe,_e):p;return K.width=fe,K.height=_e,K.getContext("2d").drawImage(A,0,0,fe,_e),Be("WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+fe+"x"+_e+")."),K}else return"data"in A&&Be("WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),A;return A}function y(A){return A.generateMipmaps}function M(A){i.generateMipmap(A)}function S(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(A,E,V,le,ne,fe=!1){if(A!==null){if(i[A]!==void 0)return i[A];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let _e;le&&(_e=e.get("EXT_texture_norm16"),_e||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=E;if(E===i.RED&&(V===i.FLOAT&&(K=i.R32F),V===i.HALF_FLOAT&&(K=i.R16F),V===i.UNSIGNED_BYTE&&(K=i.R8),V===i.UNSIGNED_SHORT&&_e&&(K=_e.R16_EXT),V===i.SHORT&&_e&&(K=_e.R16_SNORM_EXT)),E===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.R8UI),V===i.UNSIGNED_SHORT&&(K=i.R16UI),V===i.UNSIGNED_INT&&(K=i.R32UI),V===i.BYTE&&(K=i.R8I),V===i.SHORT&&(K=i.R16I),V===i.INT&&(K=i.R32I)),E===i.RG&&(V===i.FLOAT&&(K=i.RG32F),V===i.HALF_FLOAT&&(K=i.RG16F),V===i.UNSIGNED_BYTE&&(K=i.RG8),V===i.UNSIGNED_SHORT&&_e&&(K=_e.RG16_EXT),V===i.SHORT&&_e&&(K=_e.RG16_SNORM_EXT)),E===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.RG8UI),V===i.UNSIGNED_SHORT&&(K=i.RG16UI),V===i.UNSIGNED_INT&&(K=i.RG32UI),V===i.BYTE&&(K=i.RG8I),V===i.SHORT&&(K=i.RG16I),V===i.INT&&(K=i.RG32I)),E===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.RGB8UI),V===i.UNSIGNED_SHORT&&(K=i.RGB16UI),V===i.UNSIGNED_INT&&(K=i.RGB32UI),V===i.BYTE&&(K=i.RGB8I),V===i.SHORT&&(K=i.RGB16I),V===i.INT&&(K=i.RGB32I)),E===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),V===i.UNSIGNED_INT&&(K=i.RGBA32UI),V===i.BYTE&&(K=i.RGBA8I),V===i.SHORT&&(K=i.RGBA16I),V===i.INT&&(K=i.RGBA32I)),E===i.RGB&&(V===i.UNSIGNED_SHORT&&_e&&(K=_e.RGB16_EXT),V===i.SHORT&&_e&&(K=_e.RGB16_SNORM_EXT),V===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),E===i.RGBA){let j=fe?Lr:tt.getTransfer(ne);V===i.FLOAT&&(K=i.RGBA32F),V===i.HALF_FLOAT&&(K=i.RGBA16F),V===i.UNSIGNED_BYTE&&(K=j===ft?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT&&_e&&(K=_e.RGBA16_EXT),V===i.SHORT&&_e&&(K=_e.RGBA16_SNORM_EXT),V===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function v(A,E){let V;return A?E===null||E===qn||E===ds?V=i.DEPTH24_STENCIL8:E===On?V=i.DEPTH32F_STENCIL8:E===sr&&(V=i.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===qn||E===ds?V=i.DEPTH_COMPONENT24:E===On?V=i.DEPTH_COMPONENT32F:E===sr&&(V=i.DEPTH_COMPONENT16),V}function b(A,E){return y(A)===!0||A.isFramebufferTexture&&A.minFilter!==jt&&A.minFilter!==pn?Math.log2(Math.max(E.width,E.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?E.mipmaps.length:1}function C(A){let E=new WeakRef(A);n.get(A).__ref=E,_.add(E),c.register(A,E,E)}function R(A){let E=n.get(A).__ref;E!==void 0&&(_.delete(E),c.unregister(E))}function N(A){q(A.target)}function U(A){L(A.target)}function q(A){A.removeEventListener("dispose",N),R(A),Y(A),A.isVideoTexture&&f.delete(A),A.isHTMLTexture&&x.delete(A)}function L(A){A.removeEventListener("dispose",U),R(A),ee(A)}function B(){for(let A of _){let E=A.deref();E!==void 0&&(E.isRenderTarget===!0?L(E):q(E))}_.clear(),x.clear()}function Y(A){let E=n.get(A);if(E.__webglInit===void 0)return;let V=A.source,le=g.get(V);if(le){let ne=le[E.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&O(A),Object.keys(le).length===0&&g.delete(V)}n.remove(A)}function O(A){let E=n.get(A);i.deleteTexture(E.__webglTexture);let V=A.source,le=g.get(V);delete le[E.__cacheKey],a.memory.textures--}function ee(A){let E=n.get(A);E.__depthDisposeCallback&&E.__depthDisposeCallback();let V=A.depthTexture;if(V&&V.renderTarget===A&&q(V),A.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(E.__webglFramebuffer[ne]))for(let fe=0;fe<E.__webglFramebuffer[ne].length;fe++)i.deleteFramebuffer(E.__webglFramebuffer[ne][fe]);else i.deleteFramebuffer(E.__webglFramebuffer[ne]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[ne])}else{if(Array.isArray(E.__webglFramebuffer))for(let ne=0;ne<E.__webglFramebuffer.length;ne++)i.deleteFramebuffer(E.__webglFramebuffer[ne]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let ne=0;ne<E.__webglColorRenderbuffer.length;ne++)E.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[ne]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let le=A.textures;for(let ne=0,fe=le.length;ne<fe;ne++){let _e=n.get(le[ne]);_e.__webglTexture&&(i.deleteTexture(_e.__webglTexture),a.memory.textures--),n.remove(le[ne])}n.remove(A)}let W=0;function ie(){W=0}function se(){return W}function z(A){W=A}function oe(){let A=W;return A>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,A}function Z(A){let E=[];return E.push(A.wrapS),E.push(A.wrapT),E.push(A.wrapR||0),E.push(A.magFilter),E.push(A.minFilter),E.push(A.anisotropy),E.push(A.internalFormat),E.push(A.format),E.push(A.type),E.push(A.generateMipmaps),E.push(A.mipmapsAutoUpdate),E.push(A.premultiplyAlpha),E.push(A.flipY),E.push(A.unpackAlignment),E.push(A.colorSpace),E.join()}function re(A,E){let V=n.get(A);if(A.isVideoTexture&&Vt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&V.__version!==A.version){let le=A.image;if(le===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{Ht(V,A,E);return}}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+E)}function ye(A,E){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){Ht(V,A,E);return}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+E)}function Pe(A,E){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){Ht(V,A,E);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+E)}function de(A,E){let V=n.get(A);if(A.version>0&&V.__version!==A.version){xn(V,A,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+E)}let Te={[Bs]:i.REPEAT,[Qn]:i.CLAMP_TO_EDGE,[xo]:i.MIRRORED_REPEAT},xt={[jt]:i.NEAREST,[Yu]:i.NEAREST_MIPMAP_NEAREST,[ca]:i.NEAREST_MIPMAP_LINEAR,[pn]:i.LINEAR,[$o]:i.LINEAR_MIPMAP_NEAREST,[bi]:i.LINEAR_MIPMAP_LINEAR},Oe={[Ku]:i.NEVER,[eh]:i.ALWAYS,[ju]:i.LESS,[jc]:i.LEQUAL,[Qu]:i.EQUAL,[Qc]:i.GEQUAL,[ed]:i.GREATER,[td]:i.NOTEQUAL};function _t(A,E){if(E.type===On&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===pn||E.magFilter===$o||E.magFilter===ca||E.magFilter===bi||E.minFilter===pn||E.minFilter===$o||E.minFilter===ca||E.minFilter===bi)&&Be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Te[E.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Te[E.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Te[E.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,xt[E.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,xt[E.minFilter]),E.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Oe[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===jt||E.minFilter!==ca&&E.minFilter!==bi||E.type===On&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function yt(A,E){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,E.addEventListener("dispose",N),C(E));let le=E.source,ne=g.get(le);ne===void 0&&(ne={},g.set(le,ne));let fe=Z(E);if(fe!==A.__cacheKey){ne[fe]===void 0&&(ne[fe]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),ne[fe].usedTimes++;let _e=ne[A.__cacheKey];_e!==void 0&&(ne[A.__cacheKey].usedTimes--,_e.usedTimes===0&&O(E)),A.__cacheKey=fe,A.__webglTexture=ne[fe].texture}return V}function st(A,E,V){return Math.floor(Math.floor(A/V)/E)}function en(A,E,V,le){let fe=A.updateRanges;if(fe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,V,le,E.data);else{fe.sort((I,te)=>I.start-te.start);let _e=0;for(let I=1;I<fe.length;I++){let te=fe[_e],$=fe[I],ge=te.start+te.count,he=st($.start,E.width,4),pe=st(te.start,E.width,4);$.start<=ge+1&&he===pe&&st($.start+$.count-1,E.width,4)===he?te.count=Math.max(te.count,$.start+$.count-te.start):(++_e,fe[_e]=$)}fe.length=_e+1;let K=t.getParameter(i.UNPACK_ROW_LENGTH),j=t.getParameter(i.UNPACK_SKIP_PIXELS),me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let I=0,te=fe.length;I<te;I++){let $=fe[I],ge=Math.floor($.start/4),he=Math.ceil($.count/4),pe=ge%E.width,Ne=Math.floor(ge/E.width),je=he,ce=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ne),t.texSubImage2D(i.TEXTURE_2D,0,pe,Ne,je,ce,V,le,E.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,K),t.pixelStorei(i.UNPACK_SKIP_PIXELS,j),t.pixelStorei(i.UNPACK_SKIP_ROWS,me)}}function Ht(A,E,V){let le=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(le=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(le=i.TEXTURE_3D);let ne=yt(A,E),fe=E.source;t.bindTexture(le,A.__webglTexture,i.TEXTURE0+V);let _e=n.get(fe);if(fe.version!==_e.__version||ne===!0){if(t.activeTexture(i.TEXTURE0+V),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let ce=tt.getPrimaries(tt.workingColorSpace),Ue=E.colorSpace===Ti?null:tt.getPrimaries(E.colorSpace),Ke=E.colorSpace===Ti||ce===Ue?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ke)}t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let j=m(E.image,!1,s.maxTextureSize);j=ke(E,j);let me=r.convert(E.format,E.colorSpace),I=r.convert(E.type),te=w(E.internalFormat,me,I,E.normalized,E.colorSpace,E.isVideoTexture);_t(le,E);let $,ge=E.mipmaps,he=E.isVideoTexture!==!0,pe=_e.__version===void 0||ne===!0,Ne=fe.dataReady,je=b(E,j);if(E.isDepthTexture)te=v(E.format===Ei,E.type),pe&&(he?t.texStorage2D(i.TEXTURE_2D,1,te,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,te,j.width,j.height,0,me,I,null));else if(E.isDataTexture)if(ge.length>0){he&&pe&&t.texStorage2D(i.TEXTURE_2D,je,te,ge[0].width,ge[0].height);for(let ce=0,Ue=ge.length;ce<Ue;ce++)$=ge[ce],he?Ne&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,$.width,$.height,me,I,$.data):t.texImage2D(i.TEXTURE_2D,ce,te,$.width,$.height,0,me,I,$.data);E.generateMipmaps=!1}else he?(pe&&t.texStorage2D(i.TEXTURE_2D,je,te,j.width,j.height),Ne&&en(E,j,me,I)):t.texImage2D(i.TEXTURE_2D,0,te,j.width,j.height,0,me,I,j.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){he&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,je,te,ge[0].width,ge[0].height,j.depth);for(let ce=0,Ue=ge.length;ce<Ue;ce++)if($=ge[ce],E.format!==Yn)if(me!==null)if(he){if(Ne)if(E.layerUpdates.size>0){let Ke=oh($.width,$.height,E.format,E.type);for(let Se of E.layerUpdates){let vt=$.data.subarray(Se*Ke/$.data.BYTES_PER_ELEMENT,(Se+1)*Ke/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,Se,$.width,$.height,1,me,vt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,$.width,$.height,j.depth,me,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ce,te,$.width,$.height,j.depth,0,$.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else he?Ne&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,$.width,$.height,j.depth,me,I,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ce,te,$.width,$.height,j.depth,0,me,I,$.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{he&&pe&&t.texStorage2D(i.TEXTURE_2D,je,te,ge[0].width,ge[0].height);for(let ce=0,Ue=ge.length;ce<Ue;ce++)$=ge[ce],E.format!==Yn?me!==null?he?Ne&&t.compressedTexSubImage2D(i.TEXTURE_2D,ce,0,0,$.width,$.height,me,$.data):t.compressedTexImage2D(i.TEXTURE_2D,ce,te,$.width,$.height,0,$.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):he?Ne&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,$.width,$.height,me,I,$.data):t.texImage2D(i.TEXTURE_2D,ce,te,$.width,$.height,0,me,I,$.data)}else if(E.isDataArrayTexture)if(he){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,je,te,j.width,j.height,j.depth),Ne)if(E.layerUpdates.size>0){let ce=oh(j.width,j.height,E.format,E.type);for(let Ue of E.layerUpdates){let Ke=j.data.subarray(Ue*ce/j.data.BYTES_PER_ELEMENT,(Ue+1)*ce/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ue,j.width,j.height,1,me,I,Ke)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,me,I,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,te,j.width,j.height,j.depth,0,me,I,j.data);else if(E.isData3DTexture)he?(pe&&t.texStorage3D(i.TEXTURE_3D,je,te,j.width,j.height,j.depth),Ne&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,me,I,j.data)):t.texImage3D(i.TEXTURE_3D,0,te,j.width,j.height,j.depth,0,me,I,j.data);else if(E.isFramebufferTexture){if(pe)if(he)t.texStorage2D(i.TEXTURE_2D,je,te,j.width,j.height);else{let ce=j.width,Ue=j.height;for(let Ke=0;Ke<je;Ke++)t.texImage2D(i.TEXTURE_2D,Ke,te,ce,Ue,0,me,I,null),ce>>=1,Ue>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in i){let ce=i.canvas;if(ce.hasAttribute("layoutsubtree")||ce.setAttribute("layoutsubtree","true"),j.parentNode!==ce){ce.appendChild(j),x.add(E),ce.onpaint=Ue=>{let Ke=Ue.changedElements;for(let Se of x)Ke.includes(Se.image)&&(Se.needsUpdate=!0)},ce.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,j);else{let Ke=i.RGBA,Se=i.RGBA,vt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ke,Se,vt,j)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ge.length>0){if(he&&pe){let ce=Xe(ge[0]);t.texStorage2D(i.TEXTURE_2D,je,te,ce.width,ce.height)}for(let ce=0,Ue=ge.length;ce<Ue;ce++)$=ge[ce],he?Ne&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,me,I,$):t.texImage2D(i.TEXTURE_2D,ce,te,me,I,$);E.generateMipmaps=!1}else if(he){if(pe){let ce=Xe(j);t.texStorage2D(i.TEXTURE_2D,je,te,ce.width,ce.height)}Ne&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,me,I,j)}else t.texImage2D(i.TEXTURE_2D,0,te,me,I,j);y(E)&&E.mipmapsAutoUpdate===!0&&M(le),_e.__version=fe.version,E.onUpdate&&E.onUpdate(E)}A.__version=E.version}function xn(A,E,V){if(E.image.length!==6)return;let le=yt(A,E),ne=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+V);let fe=n.get(ne);if(ne.version!==fe.__version||le===!0){t.activeTexture(i.TEXTURE0+V);let _e=tt.getPrimaries(tt.workingColorSpace),K=E.colorSpace===Ti?null:tt.getPrimaries(E.colorSpace),j=E.colorSpace===Ti||_e===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let me=E.isCompressedTexture||E.image[0].isCompressedTexture,I=E.image[0]&&E.image[0].isDataTexture,te=[];for(let Se=0;Se<6;Se++)!me&&!I?te[Se]=m(E.image[Se],!0,s.maxCubemapSize):te[Se]=I?E.image[Se].image:E.image[Se],te[Se]=ke(E,te[Se]);let $=te[0],ge=r.convert(E.format,E.colorSpace),he=r.convert(E.type),pe=w(E.internalFormat,ge,he,E.normalized,E.colorSpace),Ne=E.isVideoTexture!==!0,je=fe.__version===void 0||le===!0,ce=ne.dataReady,Ue=b(E,$);_t(i.TEXTURE_CUBE_MAP,E);let Ke;if(E.isDepthTexture){if(pe=v(E.format===Ei,E.type),je)if(Ne)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,$.width,$.height);else for(let Se=0;Se<6;Se++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,$.width,$.height,0,ge,he,null)}else if(me){Ne&&je&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ue,pe,$.width,$.height);for(let Se=0;Se<6;Se++){Ke=te[Se].mipmaps;for(let vt=0;vt<Ke.length;vt++){let Jt=Ke[vt];E.format!==Yn?ge!==null?Ne?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,0,0,Jt.width,Jt.height,ge,Jt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,pe,Jt.width,Jt.height,0,Jt.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ne?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,0,0,Jt.width,Jt.height,ge,he,Jt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt,pe,Jt.width,Jt.height,0,ge,he,Jt.data)}}}else{if(Ke=E.mipmaps,Ne&&je){Ke.length>0&&Ue++;let Se=Xe(te[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ue,pe,Se.width,Se.height)}for(let Se=0;Se<6;Se++)if(I){Ne?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,te[Se].width,te[Se].height,ge,he,te[Se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,te[Se].width,te[Se].height,0,ge,he,te[Se].data);for(let vt=0;vt<Ke.length;vt++){let Li=Ke[vt].image[Se].image;Ne?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,0,0,Li.width,Li.height,ge,he,Li.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,pe,Li.width,Li.height,0,ge,he,Li.data)}}else{Ne?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,ge,he,te[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,ge,he,te[Se]);for(let vt=0;vt<Ke.length;vt++){let Jt=Ke[vt];Ne?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,0,0,ge,he,Jt.image[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,vt+1,pe,ge,he,Jt.image[Se])}}}y(E)&&E.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),fe.__version=ne.version,E.onUpdate&&E.onUpdate(E)}A.__version=E.version}function Nt(A,E,V,le,ne,fe){let _e=r.convert(V.format,V.colorSpace),K=r.convert(V.type),j=w(V.internalFormat,_e,K,V.normalized,V.colorSpace),me=n.get(E),I=n.get(V);if(I.__renderTarget=E,!me.__hasExternalTextures){let te=Math.max(1,E.width>>fe),$=Math.max(1,E.height>>fe);ne===i.TEXTURE_3D||ne===i.TEXTURE_2D_ARRAY?t.texImage3D(ne,fe,j,te,$,E.depth,0,_e,K,null):t.texImage2D(ne,fe,j,te,$,0,_e,K,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),Me(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,ne,I.__webglTexture,0,At(E)):(ne===i.TEXTURE_2D||ne>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,le,ne,I.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function $n(A,E,V){if(i.bindRenderbuffer(i.RENDERBUFFER,A),E.depthBuffer){let le=E.depthTexture,ne=le&&le.isDepthTexture?le.type:null,fe=v(E.stencilBuffer,ne),_e=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Me(E)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,At(E),fe,E.width,E.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,At(E),fe,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,fe,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_e,i.RENDERBUFFER,A)}else{let le=E.textures;for(let ne=0;ne<le.length;ne++){let fe=le[ne],_e=r.convert(fe.format,fe.colorSpace),K=r.convert(fe.type),j=w(fe.internalFormat,_e,K,fe.normalized,fe.colorSpace);Me(E)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,At(E),j,E.width,E.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,At(E),j,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,j,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Zt(A,E,V){let le=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ne=n.get(E.depthTexture);ne.__renderTarget=E;let fe=le?E.depthTexture.image[0]:E.depthTexture.image;(!ne.__webglTexture||fe.width!==E.width||fe.height!==E.height)&&(fe.width=E.width,fe.height=E.height,E.depthTexture.needsUpdate=!0),le?de(E.depthTexture,0):re(E.depthTexture,0);let _e=ne.__webglTexture,K=At(E),j=le?i.TEXTURE_CUBE_MAP_POSITIVE_X+V:i.TEXTURE_2D,me=E.depthTexture.format===Ei?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===gi)Me(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,_e,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,_e,0);else if(E.depthTexture.format===Ei)Me(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,_e,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,_e,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Rn(A){let E=n.get(A),V=A.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==A.depthTexture){let le=A.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),le){let ne=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,le.removeEventListener("dispose",ne)};le.addEventListener("dispose",ne),E.__depthDisposeCallback=ne}E.__boundDepthTexture=le}if(A.depthTexture&&!E.__autoAllocateDepthBuffer)if(V)for(let le=0;le<6;le++)Zt(E.__webglFramebuffer[le],A,le);else A.texture.mipmaps.length>0?Zt(E.__webglFramebuffer[0],A,0):Zt(E.__webglFramebuffer,A,0);else if(V){E.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[le]),E.__webglDepthbuffer[le]===void 0)E.__webglDepthbuffer[le]=i.createRenderbuffer(),$n(E.__webglDepthbuffer[le],A,!1);else{let ne=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=E.__webglDepthbuffer[le];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,fe)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),$n(E.__webglDepthbuffer,A,!1);else{let ne=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,fe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Cn(A,E,V){let le=n.get(A);E!==void 0&&Nt(le.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Rn(A)}function Pn(A){let E=A.texture,V=n.get(A),le=n.get(E);A.addEventListener("dispose",U),C(A);let ne=A.textures,fe=A.isWebGLCubeRenderTarget===!0,_e=ne.length>1;if(_e||(le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture()),le.__version=E.version,a.memory.textures++),fe){V.__webglFramebuffer=[];for(let K=0;K<6;K++)if(E.mipmaps.length>0){V.__webglFramebuffer[K]=[];for(let j=0;j<E.mipmaps.length;j++)V.__webglFramebuffer[K][j]=i.createFramebuffer()}else V.__webglFramebuffer[K]=i.createFramebuffer()}else{if(E.mipmaps.length>0){V.__webglFramebuffer=[];for(let K=0;K<E.mipmaps.length;K++)V.__webglFramebuffer[K]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(_e)for(let K=0,j=ne.length;K<j;K++){let me=n.get(ne[K]);me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&Me(A)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let K=0;K<ne.length;K++){let j=ne[K];V.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[K]);let me=r.convert(j.format,j.colorSpace),I=r.convert(j.type),te=w(j.internalFormat,me,I,j.normalized,j.colorSpace,A.isXRRenderTarget===!0),$=At(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,te,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,V.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),$n(V.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),_t(i.TEXTURE_CUBE_MAP,E);for(let K=0;K<6;K++)if(E.mipmaps.length>0)for(let j=0;j<E.mipmaps.length;j++)Nt(V.__webglFramebuffer[K][j],A,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,j);else Nt(V.__webglFramebuffer[K],A,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);y(E)?M(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(_e){for(let K=0,j=ne.length;K<j;K++){let me=ne[K],I=n.get(me),te=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(te=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(te,I.__webglTexture),_t(te,me),Nt(V.__webglFramebuffer,A,me,i.COLOR_ATTACHMENT0+K,te,0),y(me)&&M(te)}t.unbindTexture()}else{let K=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(K=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(K,le.__webglTexture),_t(K,E),E.mipmaps.length>0)for(let j=0;j<E.mipmaps.length;j++)Nt(V.__webglFramebuffer[j],A,E,i.COLOR_ATTACHMENT0,K,j);else Nt(V.__webglFramebuffer,A,E,i.COLOR_ATTACHMENT0,K,0);y(E)?M(K):E.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&Rn(A)}function F(A){let E=A.textures;for(let V=0,le=E.length;V<le;V++){let ne=E[V];if(y(ne)&&ne.mipmapsAutoUpdate===!0){let fe=S(A),_e=n.get(ne).__webglTexture;t.bindTexture(fe,_e),M(fe),t.unbindTexture()}}}let In=[];function wt(A){if(A.samples>0){if(Me(A)===!1){let E=A.textures,V=A.width,le=A.height,ne=i.COLOR_BUFFER_BIT,fe=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=n.get(A),K=E.length>1;if(K)for(let me=0;me<E.length;me++)t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let me=0;me<E.length;me++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(ne|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(ne|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_e.__webglColorRenderbuffer[me]);let I=n.get(E[me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,I,0)}i.blitFramebuffer(0,0,V,le,0,0,V,le,ne,i.NEAREST),o===!0&&(In.length=0,In.push(i.COLOR_ATTACHMENT0+me),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&In.push(fe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,In))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let me=0;me<E.length;me++){t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,_e.__webglColorRenderbuffer[me]);let I=n.get(E[me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,I,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&o){let E=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function At(A){return Math.min(s.maxSamples,A.samples)}function Me(A){let E=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Vt(A){let E=a.render.frame;f.get(A)!==E&&(f.set(A,E),A.update())}function ke(A,E){let V=A.colorSpace,le=A.format,ne=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==Ir&&V!==Ti&&(tt.getTransfer(V)===ft?(le!==Yn||ne!==_n)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):He("WebGLTextures: Unsupported texture color space:",V)),E}function Xe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(u.width=A.naturalWidth||A.width,u.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(u.width=A.displayWidth,u.height=A.displayHeight):(u.width=A.width,u.height=A.height),u}this.allocateTextureUnit=oe,this.resetTextureUnits=ie,this.getTextureUnits=se,this.setTextureUnits=z,this.setTexture2D=re,this.setTexture2DArray=ye,this.setTexture3D=Pe,this.setTextureCube=de,this.rebindTextures=Cn,this.setupRenderTarget=Pn,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=wt,this.setupDepthRenderbuffer=Rn,this.setupFrameBufferTexture=Nt,this.useMultisampledRTT=Me,this.dispose=B}function t_(i,e){function t(n,s=Ti){let r,a=tt.getTransfer(s);if(n===_n)return i.UNSIGNED_BYTE;if(n===jo)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Qo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Zc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Jc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===qc)return i.BYTE;if(n===Yc)return i.SHORT;if(n===sr)return i.UNSIGNED_SHORT;if(n===Ko)return i.INT;if(n===qn)return i.UNSIGNED_INT;if(n===On)return i.FLOAT;if(n===Xt)return i.HALF_FLOAT;if(n===$c)return i.ALPHA;if(n===Kc)return i.RGB;if(n===Yn)return i.RGBA;if(n===gi)return i.DEPTH_COMPONENT;if(n===Ei)return i.DEPTH_STENCIL;if(n===el)return i.RED;if(n===tl)return i.RED_INTEGER;if(n===qi)return i.RG;if(n===nl)return i.RG_INTEGER;if(n===il)return i.RGBA_INTEGER;if(n===ha||n===ua||n===da||n===fa)if(a===ft)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ha)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ha)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ua)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===da)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===sl||n===rl||n===al||n===ol)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===sl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===rl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===al)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ol)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ll||n===cl||n===hl||n===ul||n===dl||n===pa||n===fl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ll||n===cl)return a===ft?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===hl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ul)return r.COMPRESSED_R11_EAC;if(n===dl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===pa)return r.COMPRESSED_RG11_EAC;if(n===fl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===pl||n===ml||n===gl||n===xl||n===_l||n===vl||n===yl||n===Ml||n===Sl||n===bl||n===El||n===Tl||n===wl||n===Al)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ml)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===gl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===xl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_l)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===vl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===yl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ml)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Sl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===bl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===El)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Tl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===wl)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Al)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Rl||n===Cl||n===Pl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Rl)return a===ft?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Cl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Il||n===Ll||n===ma||n===Nl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Il)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ll)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ma)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Nl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ds?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var n_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,i_=`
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

}`,Mh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Xr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Qe({vertexShader:n_,fragmentShader:i_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new kt(new as(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Sh=class extends ei{constructor(e,t){super();let n=this,s=null,r=1,a=null,l="local-floor",o=1,u=null,f=null,x=null,p=null,g=null,_=null,c=typeof XRWebGLBinding<"u",d=new Mh,h={},m=t.getContextAttributes(),y=null,M=null,S=[],w=[],v=new ue,b=null,C=null,R=new cn;R.viewport=new Rt;let N=new cn;N.viewport=new Rt;let U=[R,N],q=new qo,L=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let re=S[Z];return re===void 0&&(re=new Hs,S[Z]=re),re.getTargetRaySpace()},this.getControllerGrip=function(Z){let re=S[Z];return re===void 0&&(re=new Hs,S[Z]=re),re.getGripSpace()},this.getHand=function(Z){let re=S[Z];return re===void 0&&(re=new Hs,S[Z]=re),re.getHandSpace()};function Y(Z){let re=w.indexOf(Z.inputSource);if(re===-1)return;let ye=S[re];ye!==void 0&&(ye.update(Z.inputSource,Z.frame,u||a),ye.dispatchEvent({type:Z.type,data:Z.inputSource}))}function O(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",ee);for(let Z=0;Z<S.length;Z++){let re=w[Z];re!==null&&(w[Z]=null,S[Z].disconnect(re))}L=null,B=null,d.reset();for(let Z in h)delete h[Z];if(e.setRenderTarget(y),g=null,p=null,x=null,s=null,M=null,oe.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(v.width,v.height,!1),C!==null){let Z=C.camera;Z.fov=C.fov,Z.zoom=C.zoom,Z.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){l=Z,n.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(Z){u=Z},this.getBaseLayer=function(){return p!==null?p:g},this.getBinding=function(){return x===null&&c&&(x=new XRWebGLBinding(s,t)),x},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",O),s.addEventListener("inputsourceschange",ee),m.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(v),c&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,Pe=null,de=null;m.depth&&(de=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=m.stencil?Ei:gi,Pe=m.stencil?ds:qn);let Te={colorFormat:t.RGBA8,depthFormat:de,scaleFactor:r};x=this.getBinding(),p=x.createProjectionLayer(Te),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),M=new Ft(p.textureWidth,p.textureHeight,{format:Yn,type:_n,depthTexture:new Mi(p.textureWidth,p.textureHeight,Pe,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{let ye={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),M=new Ft(g.framebufferWidth,g.framebufferHeight,{format:Yn,type:_n,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(o),u=null,a=await s.requestReferenceSpace(l),oe.setContext(s),oe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function ee(Z){for(let re=0;re<Z.removed.length;re++){let ye=Z.removed[re],Pe=w.indexOf(ye);Pe>=0&&(w[Pe]=null,S[Pe].disconnect(ye))}for(let re=0;re<Z.added.length;re++){let ye=Z.added[re],Pe=w.indexOf(ye);if(Pe===-1){for(let Te=0;Te<S.length;Te++)if(Te>=w.length){w.push(ye),Pe=Te;break}else if(w[Te]===null){w[Te]=ye,Pe=Te;break}if(Pe===-1)break}let de=S[Pe];de&&de.connect(ye)}}function W(Z,re){re===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(re.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let re=Z.near,ye=Z.far;d.texture!==null&&(d.depthNear>0&&(re=d.depthNear),d.depthFar>0&&(ye=d.depthFar)),q.near=N.near=R.near=re,q.far=N.far=R.far=ye,(L!==q.near||B!==q.far)&&(s.updateRenderState({depthNear:q.near,depthFar:q.far}),L=q.near,B=q.far),q.layers.mask=Z.layers.mask|6,R.layers.mask=q.layers.mask&-5,N.layers.mask=q.layers.mask&-3;let Pe=Z.parent,de=q.cameras;W(q,Pe);for(let Te=0;Te<de.length;Te++)W(de[Te],Pe);q.projectionMatrix.copy(R.projectionMatrix),q.projectionMatrixInverse.copy(R.projectionMatrixInverse),C===null&&Z.isPerspectiveCamera&&(C={camera:Z,fov:Z.fov,zoom:Z.zoom}),ie(Z,q,Pe)};function ie(Z,re,ye){ye===null?Z.matrix.copy(re.matrixWorld):(Z.matrix.copy(ye.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(re.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(re.projectionMatrix),Z.projectionMatrixInverse.copy(re.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=vo*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return q},this.getFoveation=function(){if(!(p===null&&g===null))return o},this.setFoveation=function(Z){o=Z,p!==null&&(p.fixedFoveation=Z),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=Z)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(q)},this.getCameraTexture=function(Z){return h[Z]};let se=null;function z(Z,re){if(f=re.getViewerPose(u||a),_=re,f!==null){let ye=f.views;g!==null&&(e.setRenderTargetFramebuffer(M,g.framebuffer),e.setRenderTarget(M));let Pe=!1;ye.length!==q.cameras.length&&(q.cameras.length=0,Pe=!0);for(let Oe=0;Oe<ye.length;Oe++){let _t=ye[Oe],yt=null;if(g!==null)yt=g.getViewport(_t);else{let en=x.getViewSubImage(p,_t);yt=en.viewport,Oe===0&&(e.setRenderTargetTextures(M,en.colorTexture,en.depthStencilTexture),e.setRenderTarget(M))}let st=U[Oe];st===void 0&&(st=new cn,st.layers.enable(Oe),st.viewport=new Rt,U[Oe]=st),st.matrix.fromArray(_t.transform.matrix),st.matrix.decompose(st.position,st.quaternion,st.scale),st.projectionMatrix.fromArray(_t.projectionMatrix),st.projectionMatrixInverse.copy(st.projectionMatrix).invert(),st.viewport.set(yt.x,yt.y,yt.width,yt.height),Oe===0&&(q.matrix.copy(st.matrix),q.matrix.decompose(q.position,q.quaternion,q.scale)),Pe===!0&&q.cameras.push(st)}let de=s.enabledFeatures;if(de&&de.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&c){x=n.getBinding();let Oe=x.getDepthInformation(ye[0]);Oe&&Oe.isValid&&Oe.texture&&d.init(Oe,s.renderState)}if(de&&de.includes("camera-access")&&c){e.state.unbindTexture(),x=n.getBinding();for(let Oe=0;Oe<ye.length;Oe++){let _t=ye[Oe].camera;if(_t){let yt=h[_t];yt||(yt=new Xr,h[_t]=yt);let st=x.getCameraImage(_t);yt.sourceTexture=st}}}}for(let ye=0;ye<S.length;ye++){let Pe=w[ye],de=S[ye];Pe!==null&&de!==void 0&&de.update(Pe,re,u||a)}se&&se(Z,re),re.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:re}),_=null}let oe=new Dd;oe.setAnimationLoop(z),this.setAnimationLoop=function(Z){se=Z},this.dispose=function(){}}},s_=new ht,Wd=new We;Wd.set(-1,0,0,0,1,0,0,0,1);function r_(i,e){function t(d,h){d.matrixAutoUpdate===!0&&d.updateMatrix(),h.value.copy(d.matrix)}function n(d,h){h.color.getRGB(d.fogColor.value,sh(i)),h.isFog?(d.fogNear.value=h.near,d.fogFar.value=h.far):h.isFogExp2&&(d.fogDensity.value=h.density)}function s(d,h,m,y,M){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?r(d,h):h.isMeshLambertMaterial?(r(d,h),h.envMap&&(d.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(r(d,h),x(d,h)):h.isMeshPhongMaterial?(r(d,h),f(d,h),h.envMap&&(d.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(r(d,h),p(d,h),h.isMeshPhysicalMaterial&&g(d,h,M)):h.isMeshMatcapMaterial?(r(d,h),_(d,h)):h.isMeshDepthMaterial?r(d,h):h.isMeshDistanceMaterial?(r(d,h),c(d,h)):h.isMeshNormalMaterial?r(d,h):h.isLineBasicMaterial?(a(d,h),h.isLineDashedMaterial&&l(d,h)):h.isPointsMaterial?o(d,h,m,y):h.isSpriteMaterial?u(d,h):h.isShadowMaterial?(d.color.value.copy(h.color),d.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function r(d,h){d.opacity.value=h.opacity,h.color&&d.diffuse.value.copy(h.color),h.emissive&&d.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(d.map.value=h.map,t(h.map,d.mapTransform)),h.alphaMap&&(d.alphaMap.value=h.alphaMap,t(h.alphaMap,d.alphaMapTransform)),h.bumpMap&&(d.bumpMap.value=h.bumpMap,t(h.bumpMap,d.bumpMapTransform),d.bumpScale.value=h.bumpScale,h.side===Gt&&(d.bumpScale.value*=-1)),h.normalMap&&(d.normalMap.value=h.normalMap,t(h.normalMap,d.normalMapTransform),d.normalScale.value.copy(h.normalScale),h.side===Gt&&d.normalScale.value.negate()),h.displacementMap&&(d.displacementMap.value=h.displacementMap,t(h.displacementMap,d.displacementMapTransform),d.displacementScale.value=h.displacementScale,d.displacementBias.value=h.displacementBias),h.emissiveMap&&(d.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,d.emissiveMapTransform)),h.specularMap&&(d.specularMap.value=h.specularMap,t(h.specularMap,d.specularMapTransform)),h.alphaTest>0&&(d.alphaTest.value=h.alphaTest);let m=e.get(h),y=m.envMap,M=m.envMapRotation;y&&(d.envMap.value=y,d.envMapRotation.value.setFromMatrix4(s_.makeRotationFromEuler(M)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(Wd),d.reflectivity.value=h.reflectivity,d.ior.value=h.ior,d.refractionRatio.value=h.refractionRatio),h.lightMap&&(d.lightMap.value=h.lightMap,d.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,d.lightMapTransform)),h.aoMap&&(d.aoMap.value=h.aoMap,d.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,d.aoMapTransform))}function a(d,h){d.diffuse.value.copy(h.color),d.opacity.value=h.opacity,h.map&&(d.map.value=h.map,t(h.map,d.mapTransform))}function l(d,h){d.dashSize.value=h.dashSize,d.totalSize.value=h.dashSize+h.gapSize,d.scale.value=h.scale}function o(d,h,m,y){d.diffuse.value.copy(h.color),d.opacity.value=h.opacity,d.size.value=h.size*m,d.scale.value=y*.5,h.map&&(d.map.value=h.map,t(h.map,d.uvTransform)),h.alphaMap&&(d.alphaMap.value=h.alphaMap,t(h.alphaMap,d.alphaMapTransform)),h.alphaTest>0&&(d.alphaTest.value=h.alphaTest)}function u(d,h){d.diffuse.value.copy(h.color),d.opacity.value=h.opacity,d.rotation.value=h.rotation,h.map&&(d.map.value=h.map,t(h.map,d.mapTransform)),h.alphaMap&&(d.alphaMap.value=h.alphaMap,t(h.alphaMap,d.alphaMapTransform)),h.alphaTest>0&&(d.alphaTest.value=h.alphaTest)}function f(d,h){d.specular.value.copy(h.specular),d.shininess.value=Math.max(h.shininess,1e-4)}function x(d,h){h.gradientMap&&(d.gradientMap.value=h.gradientMap)}function p(d,h){d.metalness.value=h.metalness,h.metalnessMap&&(d.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,d.metalnessMapTransform)),d.roughness.value=h.roughness,h.roughnessMap&&(d.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,d.roughnessMapTransform)),h.envMap&&(d.envMapIntensity.value=h.envMapIntensity)}function g(d,h,m){d.ior.value=h.ior,h.diffuseRoughness>0&&(d.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(d.diffuseRoughnessMap.value=h.diffuseRoughnessMap,t(h.diffuseRoughnessMap,d.diffuseRoughnessMapTransform))),h.sheen>0&&(d.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),d.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(d.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,d.sheenColorMapTransform)),h.sheenRoughnessMap&&(d.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,d.sheenRoughnessMapTransform))),h.clearcoat>0&&(d.clearcoat.value=h.clearcoat,d.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(d.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,d.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(d.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Gt&&d.clearcoatNormalScale.value.negate())),h.dispersion>0&&(d.dispersion.value=h.dispersion),h.retroreflectivity>0&&(d.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(d.iridescence.value=h.iridescence,d.iridescenceIOR.value=h.iridescenceIOR,d.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,d.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(d.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,d.iridescenceMapTransform)),h.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),h.transmission>0&&(d.transmission.value=h.transmission,d.transmissionSamplerMap.value=m.texture,d.transmissionSamplerSize.value.set(m.width,m.height),h.transmissionMap&&(d.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,d.transmissionMapTransform)),d.thickness.value=h.thickness,h.thicknessMap&&(d.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=h.attenuationDistance,d.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(d.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(d.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=h.specularIntensity,d.specularColor.value.copy(h.specularColor),h.specularColorMap&&(d.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,d.specularColorMapTransform)),h.specularIntensityMap&&(d.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,d.specularIntensityMapTransform))}function _(d,h){h.matcap&&(d.matcap.value=h.matcap)}function c(d,h){let m=e.get(h).light;d.referencePosition.value.setFromMatrixPosition(m.matrixWorld),d.nearDistance.value=m.shadow.camera.near,d.farDistance.value=m.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function a_(i,e,t,n){let s={},r={};function a(m,y){let M=y.program;n.uniformBlockBinding(m,M,s[m.id])}function l(m,y){let M=s[m.id];M===void 0&&(_(m),M=o(m),s[m.id]=M,m.addEventListener("dispose",d));let S=y.program;n.updateUBOMapping(m,S);let w=e.render.frame;r[m.id]!==w&&(u(m),r[m.id]=w)}function o(m){let y=i.createBuffer(),M=m.__size,S=m.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,M,S),i.bindBuffer(i.UNIFORM_BUFFER,null),y}function u(m){let y=s[m.id],M=m.uniforms,S=m.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let w=0,v=M.length;w<v;w++){let b=M[w];if(Array.isArray(b))for(let C=0,R=b.length;C<R;C++)f(b[C],w,C,S);else f(b,w,0,S)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(m,y,M,S){if(p(m,y,M,S)===!0){let w=m.__offset,v=m.value;if(Array.isArray(v)){let b=0;for(let C=0;C<v.length;C++){let R=v[C],N=c(R,!0);x(R,m.__data,b),b+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else x(v,m.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,m.__data)}}function x(m,y,M){typeof m=="number"||typeof m=="boolean"?y[M]=m:m.isMatrix3?(y[M]=m.elements[0],y[M+1]=m.elements[1],y[M+2]=m.elements[2],y[M+3]=0,y[M+4]=m.elements[3],y[M+5]=m.elements[4],y[M+6]=m.elements[5],y[M+7]=0,y[M+8]=m.elements[6],y[M+9]=m.elements[7],y[M+10]=m.elements[8],y[M+11]=0):ArrayBuffer.isView(m)?y.set(m.subarray(0,y.length-M),M):m.toArray(y,M)}function p(m,y,M,S){let w=m.value,v=y+"_"+M;if(Array.isArray(w)){S[v]===void 0&&(S[v]=[]);let b=S[v],C=!1;for(let R=0;R<w.length;R++)g(w[R],b,R)===!0&&(C=!0);return C}return g(w,S,v)}function g(m,y,M){if(y[M]===void 0)return typeof m=="number"||typeof m=="boolean"?y[M]=m:ArrayBuffer.isView(m)?y[M]=m.slice():y[M]=m.clone(),!0;{let S=y[M];if(typeof m=="number"||typeof m=="boolean"){if(S!==m)return y[M]=m,!0}else{if(ArrayBuffer.isView(m))return!0;if(S.equals(m)===!1)return S.copy(m),!0}}return!1}function _(m){let y=m.uniforms,M=0,S=16;for(let v=0,b=y.length;v<b;v++){let C=Array.isArray(y[v])?y[v]:[y[v]];for(let R=0,N=C.length;R<N;R++){let U=C[R],q=Array.isArray(U.value)?U.value:[U.value],L=Array.isArray(y[v])||Array.isArray(U.value),B=M;for(let O=0,ee=q.length;O<ee;O++){let W=q[O],ie=c(W,L),se=M%S,z=se%ie.boundary,oe=se+z;M+=z,oe!==0&&S-oe<ie.storage&&(M+=S-oe),O===0&&(B=M),M+=ie.storage}let Y=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new Y((M-B)/Float32Array.BYTES_PER_ELEMENT),U.__offset=B}}let w=M%S;return w>0&&(M+=S-w),m.__size=M,m.__cache={},this}function c(m,y){let M={boundary:0,storage:0};return typeof m=="number"||typeof m=="boolean"?(M.boundary=4,M.storage=4):m.isVector2?(M.boundary=8,M.storage=8):m.isVector3||m.isColor?(M.boundary=16,M.storage=12):m.isVector4?(M.boundary=16,M.storage=16):m.isMatrix3?(M.boundary=16,M.storage=48):m.isMatrix4?(M.boundary=16,M.storage=64):m.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(m)?(M.boundary=16,M.storage=m.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",m),y===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function d(m){let y=m.target;y.removeEventListener("dispose",d),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function h(){for(let m in s)i.deleteBuffer(s[m]);s={},r={}}return{bind:a,update:l,dispose:h}}var o_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ri=null;function l_(){return ri===null&&(ri=new Hr(o_,16,16,qi,Xt),ri.name="DFG_LUT",ri.minFilter=pn,ri.magFilter=pn,ri.wrapS=Qn,ri.wrapT=Qn,ri.generateMipmaps=!1,ri.needsUpdate=!0),ri}var zl=class{constructor(e={}){let{canvas:t=nd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:u=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:x=!1,reversedDepthBuffer:p=!1,outputBufferType:g=_n}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let c=g,d=new Set([il,nl,tl]),h=new Set([_n,qn,sr,ds,jo,Qo]),m=new Uint32Array(4),y=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},S=null,w=null,v=[],b=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=si,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,U=null,q=null,L=null,B=null;this._outputColorSpace=nn;let Y=0,O=0,ee=null,W=-1,ie=null,se=new Rt,z=new Rt,oe=null,Z=new De(0),re=0,ye=t.width,Pe=t.height,de=1,Te=null,xt=null,Oe=new Rt(0,0,ye,Pe),_t=new Rt(0,0,ye,Pe),yt=!1,st=new zi,en=new bo,Ht=!1,xn=!1,Nt=new ht,$n=new P,Zt=new Rt,Rn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Cn=!1;function Pn(){return ee===null?de:1}let F=n;function In(T,D){return t.getContext(T,D)}let wt,At,Me,Vt,ke,Xe,A,E,V,le,ne,fe,_e,K,j,me,I,te,$,ge,he,pe,Ne;try{let T={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:u,powerPreference:f,failIfMajorPerformanceCaveat:x};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ue,!1),t.addEventListener("webglcontextrestored",Ke,!1),t.addEventListener("webglcontextcreationerror",Se,!1),F===null){let D="webgl2";if(F=In(D,T),F===null)throw In(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}je()}catch(T){throw t.removeEventListener("webglcontextlost",Ue,!1),t.removeEventListener("webglcontextrestored",Ke,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),He("WebGLRenderer: "+T.message),T}function je(){wt=new vg(F),wt.init(),he=new t_(F,wt),At=new lg(F,wt,e,he),Me=new Qx(F,wt),At.reversedDepthBuffer&&p&&Me.buffers.depth.setReversed(!0),q=F.createFramebuffer(),L=F.createFramebuffer(),B=F.createFramebuffer(),Vt=new Sg(F),ke=new zx,Xe=new e_(F,wt,Me,ke,At,he,Vt),A=new _g(R),E=new Ep(F),pe=new ag(F,E),V=new yg(F,E,Vt,pe),le=new Eg(F,V,E,pe,Vt),te=new bg(F,At,Xe),j=new cg(ke),ne=new Bx(R,A,wt,At,pe,j),fe=new r_(R,ke),_e=new Gx,K=new Yx(wt),I=new rg(R,A,Me,le,_,o),me=new jx(R,le,At),Ne=new a_(F,Vt,At,Me),$=new og(F,wt,Vt),ge=new Mg(F,wt,Vt),Vt.programs=ne.programs,R.capabilities=At,R.extensions=wt,R.properties=ke,R.renderLists=_e,R.shadowMap=me,R.state=Me,R.info=Vt}c!==_n&&(C=new wg(c,t.width,t.height,l,s,r));let ce=new Sh(R,F);this.xr=ce,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let T=wt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=wt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return de},this.setPixelRatio=function(T){T!==void 0&&(de=T,this.setSize(ye,Pe,!1))},this.getSize=function(T){return T.set(ye,Pe)},this.setSize=function(T,D,J=!0){if(ce.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}ye=T,Pe=D,t.width=Math.floor(T*de),t.height=Math.floor(D*de),J===!0&&(t.style.width=T+"px",t.style.height=D+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,T,D)},this.getDrawingBufferSize=function(T){return T.set(ye*de,Pe*de).floor()},this.setDrawingBufferSize=function(T,D,J){ye=T,Pe=D,de=J,t.width=Math.floor(T*J),t.height=Math.floor(D*J),this.setViewport(0,0,T,D)},this.setEffects=function(T){if(c===_n){He("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let D=0;D<T.length;D++)if(T[D].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(se)},this.getViewport=function(T){return T.copy(Oe)},this.setViewport=function(T,D,J,H){T.isVector4?Oe.set(T.x,T.y,T.z,T.w):Oe.set(T,D,J,H),Me.viewport(se.copy(Oe).multiplyScalar(Pn()).round())},this.getScissor=function(T){return T.copy(_t)},this.setScissor=function(T,D,J,H){T.isVector4?_t.set(T.x,T.y,T.z,T.w):_t.set(T,D,J,H),Me.scissor(z.copy(_t).multiplyScalar(Pn()).round())},this.getScissorTest=function(){return yt},this.setScissorTest=function(T){Me.setScissorTest(yt=T)},this.setOpaqueSort=function(T){Te=T},this.setTransparentSort=function(T){xt=T},this.getClearColor=function(T){return T.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(T=!0,D=!0,J=!0){let H=0;if(T){let X=!1;if(ee!==null){let ve=ee.texture.format;X=d.has(ve)}if(X){let ve=ee.texture.type,we=h.has(ve),xe=I.getClearColor(),Ee=I.getClearAlpha(),Ie=xe.r,Ye=xe.g,rt=xe.b;we?(m[0]=Ie,m[1]=Ye,m[2]=rt,m[3]=Ee,F.clearBufferuiv(F.COLOR,0,m)):(y[0]=Ie,y[1]=Ye,y[2]=rt,y[3]=Ee,F.clearBufferiv(F.COLOR,0,y))}else H|=F.COLOR_BUFFER_BIT}D&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),U=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Ue,!1),t.removeEventListener("webglcontextrestored",Ke,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),I.dispose(),_e.dispose(),K.dispose(),Xe.dispose(),ke.dispose(),A.dispose(),le.dispose(),V.dispose(),pe.dispose(),Ne.dispose(),ne.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",Ih),ce.removeEventListener("sessionend",Lh),Ki.stop()};function Ue(T){T.preventDefault(),Dr("WebGLRenderer: Context Lost."),N=!0}function Ke(){Dr("WebGLRenderer: Context Restored."),N=!1;let T=Vt.autoReset,D=me.enabled,J=me.autoUpdate,H=me.needsUpdate,X=me.type;je(),Vt.autoReset=T,me.enabled=D,me.autoUpdate=J,me.needsUpdate=H,me.type=X}function Se(T){He("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function vt(T){let D=T.target;D.removeEventListener("dispose",vt),Jt(D)}function Jt(T){Li(T),ke.remove(T)}function Li(T){let D=ke.get(T).programs;D!==void 0&&(D.forEach(function(J){ne.releaseProgram(J)}),T.isShaderMaterial&&ne.releaseShaderCache(T))}this.renderBufferDirect=function(T,D,J,H,X,ve){D===null&&(D=Rn);let we=X.isMesh&&X.matrixWorld.determinantAffine()<0,xe=Tf(T,D,J,H,X);Me.setMaterial(H,we);let Ee=J.index,Ie=1;if(H.wireframe===!0){if(Ee=V.getWireframeAttribute(J),Ee===void 0)return;Ie=2}let Ye=J.drawRange,rt=J.attributes.position,Ae=Ye.start*Ie,at=(Ye.start+Ye.count)*Ie;ve!==null&&(Ae=Math.max(Ae,ve.start*Ie),at=Math.min(at,(ve.start+ve.count)*Ie)),Ee!==null?(Ae=Math.max(Ae,0),at=Math.min(at,Ee.count)):rt!=null&&(Ae=Math.max(Ae,0),at=Math.min(at,rt.count));let Bt=at-Ae;if(Bt<0||Bt===1/0)return;pe.setup(X,H,xe,J,Ee);let bt,Mt=$;if(Ee!==null&&(bt=E.get(Ee),Mt=ge,Mt.setIndex(bt)),X.isMesh)H.wireframe===!0?(Me.setLineWidth(H.wireframeLinewidth*Pn()),Mt.setMode(F.LINES)):Mt.setMode(F.TRIANGLES);else if(X.isLine){let rn=H.linewidth;rn===void 0&&(rn=1),Me.setLineWidth(rn*Pn()),X.isLineSegments?Mt.setMode(F.LINES):X.isLineLoop?Mt.setMode(F.LINE_LOOP):Mt.setMode(F.LINE_STRIP)}else X.isPoints?Mt.setMode(F.POINTS):X.isSprite&&Mt.setMode(F.TRIANGLES);if(X.isBatchedMesh)if(wt.get("WEBGL_multi_draw"))Mt.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let rn=X._multiDrawStarts,Re=X._multiDrawCounts,dn=X._multiDrawCount,mt=Ee?E.get(Ee).bytesPerElement:1,ji=ke.get(H).currentProgram.getUniforms();for(let an=0;an<dn;an++)ji.setValue(F,"_gl_DrawID",an),Mt.render(rn[an]/mt,Re[an])}else if(X.isInstancedMesh)Mt.renderInstances(Ae,Bt,X.count);else if(J.isInstancedBufferGeometry){let rn=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Re=Math.min(J.instanceCount,rn);Mt.renderInstances(Ae,Bt,Re)}else Mt.render(Ae,Bt)};function Ph(T,D,J,H){U!==null&&T.isNodeMaterial&&U.setObject(H,T),Ht===!0&&j.setState(T,J,!1),T.transparent===!0&&T.side===pt&&T.forceSinglePass===!1?(T.side=Gt,T.needsUpdate=!0,gr(T,D,H),T.side=ii,T.needsUpdate=!0,gr(T,D,H),T.side=pt):gr(T,D,H)}this.compile=function(T,D,J=null){J===null&&(J=T),U!==null&&U.renderStart(T,D,J),w=K.get(J),w.init(D),b.push(w),J.traverseVisible(function(X){X.isLight&&X.layers.test(D.layers)&&(w.pushLight(X),X.castShadow&&w.pushShadow(X))}),T!==J&&T.traverseVisible(function(X){X.isLight&&X.layers.test(D.layers)&&(w.pushLight(X),X.castShadow&&w.pushShadow(X))}),w.setupLights(),U!==null&&U.updateLights(w.state.lightsArray),xn=this.localClippingEnabled,Ht=j.init(this.clippingPlanes,xn),Ht===!0&&j.setGlobalState(this.clippingPlanes,D),U!==null&&me.render(w.state.shadowsArray,J,D);let H=new Set;return T.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let ve=X.material;if(ve)if(Array.isArray(ve))for(let we=0;we<ve.length;we++){let xe=ve[we];Ph(xe,J,D,X),H.add(xe)}else Ph(ve,J,D,X),H.add(ve)}),w=b.pop(),U!==null&&U.renderEnd(),H},this.compileAsync=function(T,D,J=null){let H=this.compile(T,D,J);return new Promise(X=>{function ve(){if(H.forEach(function(we){let Ee=ke.get(we).currentProgram;(Ee===void 0||Ee.isReady())&&H.delete(we)}),H.size===0){X(T);return}setTimeout(ve,10)}wt.get("KHR_parallel_shader_compile")!==null?ve():setTimeout(ve,10)})};let tc=null;function bf(T){tc&&tc(T)}function Ih(){Ki.stop()}function Lh(){Ki.start()}let Ki=new Dd;Ki.setAnimationLoop(bf),typeof self<"u"&&Ki.setContext(self),this.setAnimationLoop=function(T){tc=T,ce.setAnimationLoop(T),T===null?Ki.stop():Ki.start()},ce.addEventListener("sessionstart",Ih),ce.addEventListener("sessionend",Lh),this.render=function(T,D){if(D!==void 0&&D.isCamera!==!0){He("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(T,D);let J=ce.enabled===!0&&ce.isPresenting===!0,H=C!==null&&(ee===null||J)&&C.begin(R,ee);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(D),D=ce.getCamera()),T.isScene===!0&&T.onBeforeRender(R,T,D,ee),w=K.get(T,b.length),w.init(D),w.state.textureUnits=Xe.getTextureUnits(),b.push(w),Nt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?en.setFromArrayCamera(D):st.setFromProjectionMatrix(Nt,Nn,D.reversedDepth),xn=this.localClippingEnabled,Ht=j.init(this.clippingPlanes,xn),S=_e.get(T,v.length),S.init(),v.push(S),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){let we=R.xr.getDepthSensingMesh();we!==null&&nc(we,D,-1/0,R.sortObjects)}nc(T,D,0,R.sortObjects),S.finish(),U!==null&&U.updateLights(w.state.lightsArray),R.sortObjects===!0&&S.sort(Te,xt),Cn=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,Cn&&I.addToRenderList(S,T),this.info.autoReset===!0&&this.info.reset(),Ht===!0&&j.beginShadows();let X=w.state.shadowsArray;if(me.render(X,T,D),Ht===!0&&j.endShadows(),(H&&C.hasRenderPass())===!1){let we=S.opaque,xe=S.transmissive;if(w.setupLights(),D.isArrayCamera){let Ee=D.cameras;if(xe.length>0)for(let Ie=0,Ye=Ee.length;Ie<Ye;Ie++){let rt=Ee[Ie];Dh(we,xe,T,rt)}Cn&&I.render(T);for(let Ie=0,Ye=Ee.length;Ie<Ye;Ie++){let rt=Ee[Ie];Nh(S,T,rt,rt.viewport)}}else xe.length>0&&Dh(we,xe,T,D),Cn&&I.render(T),Nh(S,T,D)}ee!==null&&O===0&&(Xe.updateMultisampleRenderTarget(ee),Xe.updateRenderTargetMipmap(ee)),H&&C.end(R),T.isScene===!0&&T.onAfterRender(R,T,D),pe.resetDefaultState(),W=-1,ie=null,b.pop(),b.length>0?(w=b[b.length-1],Xe.setTextureUnits(w.state.textureUnits),Ht===!0&&j.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,v.pop(),v.length>0?S=v[v.length-1]:S=null,U!==null&&U.renderEnd()};function nc(T,D,J,H){if(T.visible===!1)return;if(T.layers.test(D.layers)){if(T.isGroup)J=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(D);else if(T.isLight)w.pushLight(T),T.castShadow&&w.pushShadow(T);else if(T.isSprite){let we=D.isArrayCamera?en:st;if(!T.frustumCulled||T.intersectsFrustum(we)){H&&Zt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Nt);let xe=le.update(T),Ee=T.material;Ee.visible&&S.push(T,xe,Ee,J,Zt.z,null,D)}}else if(T.isMesh||T.isLine||T.isPoints){let we=D.isArrayCamera?en:st;if(!T.frustumCulled||T.intersectsFrustum(we)){let xe=le.update(T),Ee=T.material;if(H&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Zt.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),Zt.copy(xe.boundingSphere.center)),Zt.applyMatrix4(T.matrixWorld).applyMatrix4(Nt)),Array.isArray(Ee)){let Ie=xe.groups;for(let Ye=0,rt=Ie.length;Ye<rt;Ye++){let Ae=Ie[Ye],at=Ee[Ae.materialIndex];at&&at.visible&&S.push(T,xe,at,J,Zt.z,Ae,D)}}else Ee.visible&&S.push(T,xe,Ee,J,Zt.z,null,D)}}}let ve=T.children;for(let we=0,xe=ve.length;we<xe;we++)nc(ve[we],D,J,H)}function Nh(T,D,J,H){let{opaque:X,transmissive:ve,transparent:we}=T;w.setupLightsView(J),Ht===!0&&j.setGlobalState(R.clippingPlanes,J),H&&Me.viewport(se.copy(H)),X.length>0&&Aa(X,D,J),ve.length>0&&Aa(ve,D,J),we.length>0&&Aa(we,D,J),Me.buffers.depth.setTest(!0),Me.buffers.depth.setMask(!0),Me.buffers.color.setMask(!0),Me.setPolygonOffset(!1)}function Dh(T,D,J,H){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[H.id]===void 0){let Ae=wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[H.id]=new Ft(1,1,{generateMipmaps:!0,type:Ae?Xt:_n,minFilter:bi,samples:Math.max(4,At.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:tt.workingColorSpace})}let ve=w.state.transmissionRenderTarget[H.id],we=H.viewport||se;ve.setSize(we.z*R.transmissionResolutionScale,we.w*R.transmissionResolutionScale);let xe=R.getRenderTarget(),Ee=R.getActiveCubeFace(),Ie=R.getActiveMipmapLevel();R.setRenderTarget(ve),R.getClearColor(Z),re=R.getClearAlpha(),re<1&&R.setClearColor(16777215,.5),R.clear(),Cn&&I.render(J);let Ye=R.toneMapping;R.toneMapping=si;let rt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),w.setupLightsView(H),Ht===!0&&j.setGlobalState(R.clippingPlanes,H),Aa(T,J,H),Xe.updateMultisampleRenderTarget(ve),Xe.updateRenderTargetMipmap(ve),wt.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let at=0,Bt=D.length;at<Bt;at++){let bt=D[at],{object:Mt,geometry:rn,material:Re,group:dn}=bt;if(Re.side===pt&&Mt.layers.test(H.layers)){let mt=Re.side;Re.side=Gt,Re.needsUpdate=!0,Uh(Mt,J,H,rn,Re,dn),Re.side=mt,Re.needsUpdate=!0,Ae=!0}}Ae===!0&&(Xe.updateMultisampleRenderTarget(ve),Xe.updateRenderTargetMipmap(ve))}R.setRenderTarget(xe,Ee,Ie),R.setClearColor(Z,re),rt!==void 0&&(H.viewport=rt),R.toneMapping=Ye}function Aa(T,D,J){let H=D.isScene===!0?D.overrideMaterial:null;for(let X=0,ve=T.length;X<ve;X++){let we=T[X],{object:xe,geometry:Ee,group:Ie}=we,Ye=we.material;Ye.allowOverride===!0&&H!==null&&(Ye=H),xe.layers.test(J.layers)&&Uh(xe,D,J,Ee,Ye,Ie)}}function Uh(T,D,J,H,X,ve){U!==null&&X.isNodeMaterial&&U.setObject(T,X),T.onBeforeRender(R,D,J,H,X,ve),T.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),X.onBeforeRender(R,D,J,H,T,ve),X.transparent===!0&&X.side===pt&&X.forceSinglePass===!1?(X.side=Gt,X.needsUpdate=!0,R.renderBufferDirect(J,D,H,X,T,ve),X.side=ii,X.needsUpdate=!0,R.renderBufferDirect(J,D,H,X,T,ve),X.side=pt):R.renderBufferDirect(J,D,H,X,T,ve),T.onAfterRender(R,D,J,H,X,ve)}function Fh(T){let D=0;for(let J of T)J.texture!==null&&D++;return D}function gr(T,D,J){D.isScene!==!0&&(D=Rn);let H=ke.get(T),X=w.state.lights,ve=w.state.shadowsArray,we=X.state.version,xe=ne.getParameters(T,X.state,ve,D,J,w.state.lightProbeGridArray),Ee=ne.getProgramCacheKey(xe),Ie=H.programs;H.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?D.environment:null,H.fog=D.fog;let Ye=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;H.envMap=A.get(T.envMap||H.environment,Ye),H.envMapRotation=H.environment!==null&&T.envMap===null?D.environmentRotation:T.envMapRotation,Ie===void 0&&(T.addEventListener("dispose",vt),Ie=new Map,H.programs=Ie,H.programVariants=new Map);let rt=Ie.get(Ee);if(rt!==void 0){if(H.currentProgram===rt&&H.lightsStateVersion===we)return Bh(T,xe),rt}else xe.uniforms=ne.getUniforms(T),U!==null&&T.isNodeMaterial&&U.build(T,J,xe),T.onBeforeCompile(xe,R),rt=ne.acquireProgram(xe,Ee),Ie.set(Ee,rt),H.uniforms=xe.uniforms;let Ae=H.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ae.clippingPlanes=j.uniform),Bh(T,xe),H.needsLights=Af(T),H.lightsStateVersion=we,H.needsLights&&(Ae.ambientLightColor.value=X.state.ambient,Ae.lightProbe.value=X.state.probe,Ae.sunLights.value=X.state.sun,Ae.sunLightShadows.value=X.state.sunShadow,Ae.directionalLights.value=X.state.directional,Ae.directionalLightShadows.value=X.state.directionalShadow,Ae.spotLights.value=X.state.spot,Ae.spotLightShadows.value=X.state.spotShadow,Ae.rectAreaLights.value=X.state.rectArea,Ae.ltc_1.value=X.state.rectAreaLTC1,Ae.ltc_2.value=X.state.rectAreaLTC2,Ae.pointLights.value=X.state.point,Ae.pointLightShadows.value=X.state.pointShadow,Ae.hemisphereLights.value=X.state.hemi,Ae.sunShadowMatrix.value=X.state.sunShadowMatrix,Ae.sunShadowCascade.value=X.state.sunShadowCascade,Ae.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Ae.spotLightMatrix.value=X.state.spotLightMatrix,Ae.spotLightMap.value=X.state.spotLightMap,Ae.pointShadowMatrix.value=X.state.pointShadowMatrix),H.numLightProbeGrids=Fh(w.state.lightProbeGridArray),H.currentProgram=rt,H.uniformsList=null,rt}function Ef(T,D,J,H,X){let ve=ke.get(T),we=ve.currentProgram.id+","+H+","+X,xe=ve.programVariants.get(we);return xe===void 0?(xe=gr(T,D,J),ve.programVariants.set(we,xe)):(ve.currentProgram=xe,ve.uniformsList=null,ve.outputColorSpace=H,ve.toneMapping=X),xe}function Oh(T){if(T.uniformsList===null){let D=T.currentProgram.getUniforms();T.uniformsList=rr.seqWithValue(D.seq,T.uniforms)}return T.uniformsList}function Bh(T,D){let J=ke.get(T);J.outputColorSpace=D.outputColorSpace,J.batching=D.batching,J.batchingColor=D.batchingColor,J.instancing=D.instancing,J.instancingColor=D.instancingColor,J.instancingMorph=D.instancingMorph,J.skinning=D.skinning,J.morphTargets=D.morphTargets,J.morphNormals=D.morphNormals,J.morphColors=D.morphColors,J.morphTargetsCount=D.morphTargetsCount,J.numClippingPlanes=D.numClippingPlanes,J.numIntersection=D.numClipIntersection,J.vertexAlphas=D.vertexAlphas,J.vertexTangents=D.vertexTangents,J.toneMapping=D.toneMapping}function Tf(T,D,J,H,X){D.isScene!==!0&&(D=Rn),Xe.resetTextureUnits();let ve=D.fog,we=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?D.environment:null,xe=ee===null?R.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:tt.workingColorSpace,Ee=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ie=A.get(H.envMap||we,Ee),Ye=H.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,rt=!!J.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Ae=!!J.morphAttributes.position,at=!!J.morphAttributes.normal,Bt=!!J.morphAttributes.color,bt=si;H.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(bt=R.toneMapping);let Mt=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,rn=Mt!==void 0?Mt.length:0,Re=ke.get(H),dn=w.state.lights;if(Ht===!0&&(xn===!0||T!==ie)){let Dt=T===ie&&H.id===W;j.setState(H,T,Dt)}let mt=!1,ji=!1;H.version===Re.__version?Re.needsLights&&Re.lightsStateVersion!==dn.state.version||X.isBatchedMesh&&Re.batching===!1||!X.isBatchedMesh&&Re.batching===!0||X.isBatchedMesh&&Re.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Re.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Re.instancing===!1||!X.isInstancedMesh&&Re.instancing===!0||X.isSkinnedMesh&&Re.skinning===!1||!X.isSkinnedMesh&&Re.skinning===!0||X.isInstancedMesh&&Re.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Re.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Re.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Re.instancingMorph===!1&&X.morphTexture!==null||Re.envMap!==Ie||H.fog===!0&&Re.fog!==ve||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==j.numPlanes||Re.numIntersection!==j.numIntersection)||Re.vertexAlphas!==Ye||Re.vertexTangents!==rt||Re.morphTargets!==Ae||Re.morphNormals!==at||Re.morphColors!==Bt||Re.morphTargetsCount!==rn||Re.numLightProbeGrids!==Fh(w.state.lightProbeGridArray)?mt=!0:(Re.outputColorSpace!==xe||Re.toneMapping!==bt)&&(ji=!0):(mt=!0,Re.__version=H.version);let an=Re.currentProgram;(mt===!0||ji===!0)&&(an=ji===!0?Ef(H,D,X,xe,bt):gr(H,D,X),U&&H.isNodeMaterial&&U.onUpdateProgram(H,an,Re));let Ra=!1,Ni=!1,Qi=!1,ct=an.getUniforms(),tn=Re.uniforms;if(Me.useProgram(an.program)&&(Ra=!0,Ni=!0,Qi=!0),H.id!==W&&(W=H.id,Ni=!0),Ra||ie!==T){Me.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ct.setValue(F,"projectionMatrix",T.projectionMatrix),ct.setValue(F,"viewMatrix",T.matrixWorldInverse);let $t=ct.map.cameraPosition;$t!==void 0&&$t.setValue(F,$n.setFromMatrixPosition(T.matrixWorld)),At.logarithmicDepthBuffer&&ct.setValue(F,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&ct.setValue(F,"isOrthographic",T.isOrthographicCamera===!0),ie!==T&&(ie=T,Ni=!0,Qi=!0)}if(Re.needsLights&&(dn.state.sunShadowMap.length>0&&ct.setValue(F,"sunShadowMap",dn.state.sunShadowMap,Xe),dn.state.directionalShadowMap.length>0&&ct.setValue(F,"directionalShadowMap",dn.state.directionalShadowMap,Xe),dn.state.spotShadowMap.length>0&&ct.setValue(F,"spotShadowMap",dn.state.spotShadowMap,Xe),dn.state.pointShadowMap.length>0&&ct.setValue(F,"pointShadowMap",dn.state.pointShadowMap,Xe)),X.isSkinnedMesh){ct.setOptional(F,X,"bindMatrix"),ct.setOptional(F,X,"bindMatrixInverse");let Dt=X.skeleton;Dt&&(Dt.boneTexture===null&&Dt.computeBoneTexture(),ct.setValue(F,"boneTexture",Dt.boneTexture,Xe))}X.isBatchedMesh&&(ct.setOptional(F,X,"batchingTexture"),ct.setValue(F,"batchingTexture",X._matricesTexture,Xe),ct.setOptional(F,X,"batchingIdTexture"),ct.setValue(F,"batchingIdTexture",X._indirectTexture,Xe),ct.setOptional(F,X,"batchingColorTexture"),X._colorsTexture!==null&&ct.setValue(F,"batchingColorTexture",X._colorsTexture,Xe));let zn=J.morphAttributes;if((zn.position!==void 0||zn.normal!==void 0||zn.color!==void 0)&&te.update(X,J,an),(Ni||Re.receiveShadow!==X.receiveShadow)&&(Re.receiveShadow=X.receiveShadow,ct.setValue(F,"receiveShadow",X.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&D.environment!==null&&(tn.envMapIntensity.value=D.environmentIntensity),tn.dfgLUT!==void 0&&(tn.dfgLUT.value=l_()),Ni){if(ct.setValue(F,"toneMappingExposure",R.toneMappingExposure),Re.needsLights&&wf(tn,Qi),ve&&H.fog===!0&&fe.refreshFogUniforms(tn,ve),fe.refreshMaterialUniforms(tn,H,de,Pe,w.state.transmissionRenderTarget[T.id]),Re.needsLights&&Re.numLightProbeGrids>0){let Dt=M,$t=0;for(let ci of w.state.lightProbeGridArray)ci.texture!==null&&(Dt.textures[$t]=ci.texture,Dt.min[$t]=ci.boundingBox.min,Dt.max[$t]=ci.boundingBox.max,Dt.resolution[$t]=ci.resolution,$t++);for(let ci in Dt)Dt[ci].length=$t;tn.probesSH.value=Dt.textures,tn.probesMin.value=Dt.min,tn.probesMax.value=Dt.max,tn.probesResolution.value=Dt.resolution}rr.upload(F,Oh(Re),tn,Xe)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(rr.upload(F,Oh(Re),tn,Xe),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&ct.setValue(F,"center",X.center),ct.setValue(F,"modelViewMatrix",X.modelViewMatrix),ct.setValue(F,"normalMatrix",X.normalMatrix),ct.setValue(F,"modelMatrix",X.matrixWorld),H.uniformsGroups!==void 0){let Dt=H.uniformsGroups;for(let $t=0,ci=Dt.length;$t<ci;$t++){let kh=Dt[$t];Ne.update(kh,an),Ne.bind(kh,an)}}return an}function wf(T,D){T.ambientLightColor.needsUpdate=D,T.lightProbe.needsUpdate=D,T.sunLights.needsUpdate=D,T.sunLightShadows.needsUpdate=D,T.directionalLights.needsUpdate=D,T.directionalLightShadows.needsUpdate=D,T.pointLights.needsUpdate=D,T.pointLightShadows.needsUpdate=D,T.spotLights.needsUpdate=D,T.spotLightShadows.needsUpdate=D,T.rectAreaLights.needsUpdate=D,T.hemisphereLights.needsUpdate=D}function Af(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return ee},this.setRenderTargetTextures=function(T,D,J){let H=ke.get(T);H.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),ke.get(T.texture).__webglTexture=D,ke.get(T.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:J,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,D){let J=ke.get(T);J.__webglFramebuffer=D,J.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(T,D=0,J=0){ee=T,Y=D,O=J;let H=null,X=!1,ve=!1;if(T){let xe=ke.get(T);if(xe.__useDefaultFramebuffer!==void 0){Me.bindFramebuffer(F.FRAMEBUFFER,xe.__webglFramebuffer),se.copy(T.viewport),z.copy(T.scissor),oe=T.scissorTest,Me.viewport(se),Me.scissor(z),Me.setScissorTest(oe),W=-1;return}else if(xe.__webglFramebuffer===void 0)Xe.setupRenderTarget(T);else if(xe.__hasExternalTextures)Xe.rebindTextures(T,ke.get(T.texture).__webglTexture,ke.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Ye=T.depthTexture;if(xe.__boundDepthTexture!==Ye){if(Ye!==null&&ke.has(Ye)&&(T.width!==Ye.image.width||T.height!==Ye.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xe.setupDepthRenderbuffer(T)}}let Ee=T.texture;(Ee.isData3DTexture||Ee.isDataArrayTexture||Ee.isCompressedArrayTexture)&&(ve=!0);let Ie=ke.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ie[D])?H=Ie[D][J]:H=Ie[D],X=!0):T.samples>0&&Xe.useMultisampledRTT(T)===!1?H=ke.get(T).__webglMultisampledFramebuffer:Array.isArray(Ie)?H=Ie[J]:H=Ie,se.copy(T.viewport),z.copy(T.scissor),oe=T.scissorTest}else se.copy(Oe).multiplyScalar(de).floor(),z.copy(_t).multiplyScalar(de).floor(),oe=yt;if(J!==0&&(H=q),Me.bindFramebuffer(F.FRAMEBUFFER,H)&&Me.drawBuffers(T,H),Me.viewport(se),Me.scissor(z),Me.setScissorTest(oe),X){let xe=ke.get(T.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,xe.__webglTexture,J)}else if(ve){let xe=D;for(let Ee=0;Ee<T.textures.length;Ee++){let Ie=ke.get(T.textures[Ee]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Ee,Ie.__webglTexture,J,xe)}}else if(T!==null&&J!==0){let xe=ke.get(T.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,xe.__webglTexture,J)}W=-1};function zh(T){let D=ke.get(T);return(D.__readFormat!==T.format||D.__readType!==T.type)&&(D.__readFormat=T.format,D.__readType=T.type,D.__formatReadable=At.textureFormatReadable(T.format),D.__typeReadable=At.textureTypeReadable(T.type)),D}this.readRenderTargetPixels=function(T,D,J,H,X,ve,we,xe=0){if(!(T&&T.isWebGLRenderTarget)){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=ke.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(Ee=Ee[we],Array.isArray(Ee)&&(Ee=Ee[0])),Ee){Me.bindFramebuffer(F.FRAMEBUFFER,Ee);try{let Ie=T.textures[xe],Ye=Ie.format,rt=Ie.type;T.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+xe);let Ae=zh(Ie);if(Ae.__formatReadable===!1){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ae.__typeReadable===!1){He("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=T.width-H&&J>=0&&J<=T.height-X&&F.readPixels(D,J,H,X,he.convert(Ye),he.convert(rt),ve)}finally{let Ie=ee!==null?ke.get(ee).__webglFramebuffer:null;Me.bindFramebuffer(F.FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(T,D,J,H,X,ve,we,xe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=ke.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(Ee=Ee[we],Array.isArray(Ee)&&(Ee=Ee[0])),Ee)if(D>=0&&D<=T.width-H&&J>=0&&J<=T.height-X){Me.bindFramebuffer(F.FRAMEBUFFER,Ee);let Ie=T.textures[xe],Ye=Ie.format,rt=Ie.type;T.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+xe);let Ae=zh(Ie);if(Ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let at=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,at),F.bufferData(F.PIXEL_PACK_BUFFER,ve.byteLength,F.STREAM_READ),F.readPixels(D,J,H,X,he.convert(Ye),he.convert(rt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let Bt=ee!==null?ke.get(ee).__webglFramebuffer:null;Me.bindFramebuffer(F.FRAMEBUFFER,Bt);let bt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await sd(F,bt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,at),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ve),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(at),F.deleteSync(bt),ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,D=null,J=0){let H=Math.pow(2,-J),X=Math.floor(T.image.width*H),ve=Math.floor(T.image.height*H),we=D!==null?D.x:0,xe=D!==null?D.y:0;Xe.setTexture2D(T,0),F.copyTexSubImage2D(F.TEXTURE_2D,J,0,0,we,xe,X,ve),Me.unbindTexture()},this.copyTextureToTexture=function(T,D,J=null,H=null,X=0,ve=0){let we,xe,Ee,Ie,Ye,rt,Ae,at,Bt,bt=T.isCompressedTexture?T.mipmaps[ve]:T.image;if(J!==null)we=J.max.x-J.min.x,xe=J.max.y-J.min.y,Ee=J.isBox3?J.max.z-J.min.z:1,Ie=J.min.x,Ye=J.min.y,rt=J.isBox3?J.min.z:0;else{let ct=Math.pow(2,-X);we=Math.floor(bt.width*ct),xe=Math.floor(bt.height*ct),T.isDataArrayTexture?Ee=bt.depth:T.isData3DTexture?Ee=Math.floor(bt.depth*ct):Ee=1,Ie=0,Ye=0,rt=0}H!==null?(Ae=H.x,at=H.y,Bt=H.z):(Ae=0,at=0,Bt=0);let Mt=he.convert(D.format),rn=he.convert(D.type),Re;D.isData3DTexture?(Xe.setTexture3D(D,0),Re=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Xe.setTexture2DArray(D,0),Re=F.TEXTURE_2D_ARRAY):(Xe.setTexture2D(D,0),Re=F.TEXTURE_2D),Me.activeTexture(F.TEXTURE0),Me.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),Me.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),Me.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let dn=Me.getParameter(F.UNPACK_ROW_LENGTH),mt=Me.getParameter(F.UNPACK_IMAGE_HEIGHT),ji=Me.getParameter(F.UNPACK_SKIP_PIXELS),an=Me.getParameter(F.UNPACK_SKIP_ROWS),Ra=Me.getParameter(F.UNPACK_SKIP_IMAGES);Me.pixelStorei(F.UNPACK_ROW_LENGTH,bt.width),Me.pixelStorei(F.UNPACK_IMAGE_HEIGHT,bt.height),Me.pixelStorei(F.UNPACK_SKIP_PIXELS,Ie),Me.pixelStorei(F.UNPACK_SKIP_ROWS,Ye),Me.pixelStorei(F.UNPACK_SKIP_IMAGES,rt);let Ni=T.isDataArrayTexture||T.isData3DTexture,Qi=D.isDataArrayTexture||D.isData3DTexture;if(T.isDepthTexture){let ct=ke.get(T),tn=ke.get(D),zn=ke.get(ct.__renderTarget),Dt=ke.get(tn.__renderTarget);Me.bindFramebuffer(F.READ_FRAMEBUFFER,zn.__webglFramebuffer),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer);for(let $t=0;$t<Ee;$t++)Ni&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ke.get(T).__webglTexture,X,rt+$t),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ke.get(D).__webglTexture,ve,Bt+$t)),F.blitFramebuffer(Ie,Ye,Ie+we,Ye+xe,Ae,at,Ae+we,at+xe,F.DEPTH_BUFFER_BIT,F.NEAREST);Me.bindFramebuffer(F.READ_FRAMEBUFFER,null),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(X!==0||T.isRenderTargetTexture||ke.has(T)){let ct=ke.get(T),tn=ke.get(D);Me.bindFramebuffer(F.READ_FRAMEBUFFER,L),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let zn=0;zn<Ee;zn++)Ni?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ct.__webglTexture,X,rt+zn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ct.__webglTexture,X),Qi?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,tn.__webglTexture,ve,Bt+zn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,tn.__webglTexture,ve),X!==0?F.blitFramebuffer(Ie,Ye,Ie+we,Ye+xe,Ae,at,Ae+we,at+xe,F.COLOR_BUFFER_BIT,F.NEAREST):Qi?F.copyTexSubImage3D(Re,ve,Ae,at,Bt+zn,Ie,Ye,we,xe):F.copyTexSubImage2D(Re,ve,Ae,at,Ie,Ye,we,xe);Me.bindFramebuffer(F.READ_FRAMEBUFFER,null),Me.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Qi?T.isDataTexture||T.isData3DTexture?F.texSubImage3D(Re,ve,Ae,at,Bt,we,xe,Ee,Mt,rn,bt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Re,ve,Ae,at,Bt,we,xe,Ee,Mt,bt.data):F.texSubImage3D(Re,ve,Ae,at,Bt,we,xe,Ee,Mt,rn,bt):T.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ve,Ae,at,we,xe,Mt,rn,bt.data):T.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ve,Ae,at,bt.width,bt.height,Mt,bt.data):F.texSubImage2D(F.TEXTURE_2D,ve,Ae,at,we,xe,Mt,rn,bt);Me.pixelStorei(F.UNPACK_ROW_LENGTH,dn),Me.pixelStorei(F.UNPACK_IMAGE_HEIGHT,mt),Me.pixelStorei(F.UNPACK_SKIP_PIXELS,ji),Me.pixelStorei(F.UNPACK_SKIP_ROWS,an),Me.pixelStorei(F.UNPACK_SKIP_IMAGES,Ra),ve===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Re),Me.unbindTexture()},this.initRenderTarget=function(T){ke.get(T).__webglFramebuffer===void 0&&Xe.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Xe.setTextureCube(T,0):T.isData3DTexture?Xe.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Xe.setTexture2DArray(T,0):Xe.setTexture2D(T,0),Me.unbindTexture()},this.resetState=function(){Y=0,O=0,ee=null,Me.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=tt._getUnpackColorSpace()}};var or={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Tn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},c_=new ls(-1,1,1,-1,0,1),bh=class extends ut{constructor(){super(),this.setAttribute("position",new Ze([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ze([0,2,0,0,2,0],2))}},h_=new bh,Yi=class{constructor(e){this._mesh=new kt(h_,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,c_)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Hl=class extends Tn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Qe?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=wi.clone(e.uniforms),this.material=new Qe({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Yi(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ya=class extends Tn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,l;this.inverse?(a=0,l=1):(a=1,l=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(l),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Vl=class extends Tn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Wl=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new ue);this._width=n.width,this._height=n.height,t=new Ft(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Xt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Hl(or),this.copyPass.material.blending=Si,this.timer=new ta}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){let l=this.renderer.getContext(),o=this.renderer.state.buffers.stencil;o.setFunc(l.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),o.setFunc(l.EQUAL,1,4294967295)}this.swapBuffers()}ya!==void 0&&(a instanceof ya?n=!0:a instanceof Vl&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new ue);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Xl=class extends Tn{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new De}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=s}};var Xd={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new De(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var lr=class i extends Tn{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new ue(e.x,e.y):new ue(256,256),this.clearColor=new De(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Ft(r,a,{type:Xt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let f=0;f<this.nMips;f++){let x=new Ft(r,a,{type:Xt,depthBuffer:!1});x.texture.name="UnrealBloomPass.h"+f,x.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(x);let p=new Ft(r,a,{type:Xt,depthBuffer:!1});p.texture.name="UnrealBloomPass.v"+f,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),r=Math.round(r/2),a=Math.round(a/2)}let l=Xd;this.highPassUniforms=wi.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Qe({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];let o=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let f=0;f<this.nMips;f++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(o[f])),this.separableBlurMaterials[f].uniforms.invSize.value=new ue(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=wi.clone(or.uniforms),this.blendMaterial=new Qe({uniforms:this.copyUniforms,vertexShader:or.vertexShader,fragmentShader:or.fragmentShader,premultipliedAlpha:!0,blending:Ut,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new De,this._oldClearAlpha=1,this._basic=new Xn,this._fsQuad=new Yi(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new ue(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let l=this.renderTargetBright;for(let o=0;o<this.nMips;o++)this._fsQuad.material=this.separableBlurMaterials[o],this.separableBlurMaterials[o].uniforms.colorTexture.value=l.texture,this.separableBlurMaterials[o].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[o]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[o].uniforms.colorTexture.value=this.renderTargetsHorizontal[o].texture,this.separableBlurMaterials[o].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[o]),e.clear(),this._fsQuad.render(e),l=this.renderTargetsVertical[o];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let s=[],r=[];for(let a=1;a<e;a+=2){let l=t[a],o=a+1<e?t[a+1]:0,u=l+o;s.push((a*l+(a+1)*o)/u),r.push(u)}return new Qe({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new ue(.5,.5)},direction:{value:new ue(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new Qe({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};lr.BlurDirectionX=new ue(1,0);lr.BlurDirectionY=new ue(0,1);var Ma={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var ql=class extends Tn{constructor(){super(),this.isOutputPass=!0,this.uniforms=wi.clone(Ma.uniforms),this.material=new Ks({name:Ma.name,uniforms:this.uniforms,vertexShader:Ma.vertexShader,fragmentShader:Ma.fragmentShader}),this._fsQuad=new Yi(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},tt.getTransfer(this._outputColorSpace)===ft&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ia?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===sa?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ra?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===hs?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===oa?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===la?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===aa&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var It=Math.PI*2,Q=(i=0,e=0,t=0)=>new P(i,e,t),Sa=i=>Math.min(1,Math.max(0,i)),ba=(i,e,t)=>i+(e-i)*t,Je=i=>(i=Sa(i),i*i*(3-2*i)),Ai=i=>1-Math.pow(1-Sa(i),3),Ri=i=>Math.pow(Sa(i),3),Yl=i=>(i=Sa(i),i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2),Ge=(i,e,t)=>Sa((i-e)/(t-e)),qe=(i,e,t)=>Je(Ge(i,e,t)),Tt=(i,e,t,n=.4)=>Math.min(Ge(i,e,e+n),1-Ge(i,t-n,t)),ze=(i,e,t)=>i.clone().lerp(e,t),Zi=i=>{let e=Math.sin(i*127.1+311.7)*43758.5453;return e-Math.floor(e)};function Bn(i){let e=i>>>0;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Ci(i,e,t,n=20,s=6,r=1){let a=new $s(i),l=new $r(a,n,1,s,!1),o=l.attributes.position,u=new P,f=new P;for(let x=0;x<=n;x++){a.getPointAt(x/n,u);let p=e+(t-e)*Math.pow(x/n,r);for(let g=0;g<=s;g++){let _=x*(s+1)+g;f.fromBufferAttribute(o,_).sub(u).multiplyScalar(p).add(u),o.setXYZ(_,f.x,f.y,f.z)}}return l.computeVertexNormals(),l}var Ji=`
float hash31(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x), mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x), mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise3(p); p=p*2.02+vec3(1.7); a*=.5; } return s; }
`;var u_=new P(0,1,0),Ot=(i,e=1)=>new De(i).multiplyScalar(e),Fe=(i,e={})=>new Gi({color:i,flatShading:!0,roughness:.72,metalness:.05,...e}),lt=(i,e=1,t={})=>new Xn({color:Ot(i,e),...t}),cr=(i,e=1,t={})=>new Xn({color:Ot(i,e),transparent:!0,blending:Ut,depthWrite:!1,side:pt,...t});function k(i,e,t,n=0,s=0,r=0){let a=new kt(i,e);return a.position.set(n,s,r),t&&t.add(a),a}function hr(i,e){return i.quaternion.setFromUnitVectors(u_,e.clone().normalize()),i}var Zl;function d_(){if(Zl)return Zl;let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.2,"rgba(255,255,255,.6)"),t.addColorStop(.55,"rgba(255,255,255,.13)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128),Zl=new yi(i),Zl}function un(i,e,t,n,s=0,r=0,a=0){let l=new Gr(new Ws({map:d_(),color:Ot(i,e),blending:Ut,depthWrite:!1,transparent:!0}));return l.scale.setScalar(t),l.position.set(s,r,a),l.userData.size=t,n&&n.add(l),l}function ur(i,e=1,t=2){return new Qe({uniforms:{uColor:{value:Ot(i)},uK:{value:e},uPow:{value:t}},vertexShader:`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`
      uniform vec3 uColor; uniform float uK,uPow; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*f*uK,1.); }`,transparent:!0,depthWrite:!1,blending:Ut,side:pt})}function dr(i,{base:e=.2,rim:t=1.6,pow:n=2,additive:s=!1,alpha:r=1}={}){return new Qe({uniforms:{uColor:{value:Ot(i)},uBase:{value:e},uRim:{value:t},uPow:{value:n},uAlpha:{value:r}},vertexShader:`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`
      uniform vec3 uColor; uniform float uBase,uRim,uPow,uAlpha; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*(uBase+uRim*f)*uAlpha, uAlpha); }`,transparent:s,depthWrite:!s,blending:s?Ut:Xi,side:s?pt:ii})}var $l=()=>Math.min(window.devicePixelRatio||1,2);function qd(){let e=Bn(7),t=new Float32Array(7e3*3),n=new Float32Array(7e3*3),s=new Float32Array(7e3);for(let o=0;o<7e3;o++){let u=e()*2-1,f=e()*It,x=Math.sqrt(1-u*u);t.set([Math.cos(f)*x*5e3,u*5e3,Math.sin(f)*x*5e3],o*3);let p=.3+Math.pow(e(),5)*2.4,g=e(),_=g<.3?[.7,.82,1]:g<.75?[1,1,1]:[1,.84,.62];n.set([_[0]*p,_[1]*p,_[2]*p],o*3),s[o]=1.3+Math.pow(e(),9)*5}let r=new ut;r.setAttribute("position",new gt(t,3)),r.setAttribute("aCol",new gt(n,3)),r.setAttribute("aSize",new gt(s,1));let a=new Qe({uniforms:{uFade:{value:1},uTime:{value:0},uPR:{value:$l()}},vertexShader:`
      attribute vec3 aCol; attribute float aSize; uniform float uFade,uTime,uPR; varying vec3 vC;
      void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
        float tw = .82+.18*sin(uTime*(1.+aSize*.4)+position.x*.01);
        gl_PointSize = aSize*uPR*tw; vC = aCol*uFade; }`,fragmentShader:`
      varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.05,.5,d)); gl_FragColor = vec4(vC*a*a,1.); }`,transparent:!0,blending:Ut,depthWrite:!1}),l=new vi(r,a);return l.frustumCulled=!1,l.renderOrder=-9,l}function Yd(){let i=new Qe({uniforms:{uA:{value:Ot("#1a2a6c")},uB:{value:Ot("#4a1d6a")},uK:{value:.5},uOff:{value:Q(0,0,0)}},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ji}
      uniform vec3 uA,uB,uOff; uniform float uK; varying vec3 vD;
      void main(){ vec3 d = normalize(vD);
        float n = fbm(d*2.1+uOff); float m = fbm(d*4.6+n*2.+uOff);
        float band = exp(-pow((d.y-.18*sin(d.x*2.+uOff.x))*2.4,2.));
        vec3 c = uA*pow(n,2.4)*1.3 + uB*pow(m,3.)*(.25+band)*1.7;
        gl_FragColor = vec4(c*uK,1.); }`,side:Gt,depthWrite:!1}),e=new kt(new Ve(9e3,32,20),i);return e.frustumCulled=!1,e.renderOrder=-10,e}function Zd(){let e=Bn(11),t=new Float32Array(700*6),n=new Float32Array(700*2),s=new Float32Array(700*2);for(let o=0;o<700;o++){let u=e()*It,f=4+Math.pow(e(),.7)*70,x=e()*300-150,p=e(),g=Math.cos(u)*f,_=Math.sin(u)*f;t.set([g,_,x,g,_,x],o*6),n.set([0,1],o*2),s.set([p,p],o*2)}let r=new ut;r.setAttribute("position",new gt(t,3)),r.setAttribute("aEnd",new gt(n,1)),r.setAttribute("aSeed",new gt(s,1));let a=new Qe({uniforms:{uTime:{value:0},uSpeed:{value:300},uLen:{value:40},uAlpha:{value:0},uColor:{value:Ot("#cfe0ff")}},vertexShader:`
      attribute float aEnd,aSeed; uniform float uTime,uSpeed,uLen,uAlpha; varying float vA;
      void main(){ vec3 p = position; p.z = mod(p.z + uTime*uSpeed*(.5+aSeed) + 150., 300.) - 150.;
        p.z -= aEnd*uLen*(.4+aSeed); vA = (1.-aEnd)*uAlpha*(1.-abs(p.z)/150.);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,fragmentShader:"uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor*vA,1.); }",transparent:!0,blending:Ut,depthWrite:!1}),l=new ss(r,a);return l.frustumCulled=!1,l}var Zn=class{constructor(e,{color:t="#ffffff",k:n=2,size:s=1,flower:r=!1,seed:a=3}={}){let l=Bn(a),o=new Float32Array(e*3),u=new Float32Array(e),f=new Float32Array(e);for(let p=0;p<e;p++){let g,_,c,d;if(r){let h=l()<.3,m=l()*It;d=(.08+.92*Math.pow(Math.abs(Math.cos(m*3+(h?Math.PI/2:0))),2.2))*Math.pow(l(),.35)*(h?.5:1),g=Math.cos(m),_=Math.sin(m),c=(l()-.5)*.1+(h?.12:0)}else{c=l()*2-1;let h=l()*It,m=Math.sqrt(1-c*c);g=Math.cos(h)*m,_=Math.sin(h)*m,d=.25+.75*l()}o.set([g,_,c],p*3),u[p]=d,f[p]=l()}let x=new ut;x.setAttribute("position",new gt(o,3)),x.setAttribute("aSpd",new gt(u,1)),x.setAttribute("aSeed",new gt(f,1)),this.mat=new Qe({uniforms:{uP:{value:0},uR:{value:10},uColor:{value:Ot(t,n)},uSize:{value:s},uPR:{value:$l()},uH:{value:500}},vertexShader:`
        attribute float aSpd,aSeed; uniform float uP,uR,uSize,uPR,uH; varying float vA;
        void main(){ float e = 1.-pow(1.-uP,3.); vec3 p = position*aSpd*uR*e;
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*(.5+aSeed)*(1.-uP*.6)*uPR*uH/max(-mv.z,1.), 1., 26.*uPR);
          vA = (1.-uP)*(.5+.5*aSeed); }`,fragmentShader:`uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.0,.5,d)); gl_FragColor = vec4(uColor*a*a*vA,1.); }`,transparent:!0,blending:Ut,depthWrite:!1}),this.obj=new vi(x,this.mat),this.obj.frustumCulled=!1,this.obj.visible=!1}set(e,t,n,s){let r=e>0&&e<1;this.obj.visible=r,r&&(this.mat.uniforms.uP.value=e,this.mat.uniforms.uR.value=n,s&&(this.mat.uniforms.uSize.value=s),this.obj.position.copy(t))}},Ea=class{constructor(e,{radius:t=9,height:n=6,size:s=1.4,seed:r=5}={}){let a=Bn(r),l=new Float32Array(e*4),o=new Float32Array(e*3);for(let f=0;f<e*4;f++)l[f]=a();let u=new ut;u.setAttribute("position",new gt(o,3)),u.setAttribute("aSeed",new gt(l,4)),this.mat=new Qe({uniforms:{uTime:{value:0},uLevel:{value:0},uR:{value:t},uH:{value:n},uIn:{value:.7},uSize:{value:s},uPR:{value:$l()},uAllYang:{value:0},uScr:{value:600}},vertexShader:`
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
          gl_FragColor = vec4(c*a*a*(1.-vLife)*uLevel*.3,1.); }`,transparent:!0,blending:Ut,depthWrite:!1}),this.obj=new vi(u,this.mat),this.obj.frustumCulled=!1}},Jl=class{constructor(e,t,n=9){this.n=e,this.mesh=new _i(new os(1),t,e),this.mesh.frustumCulled=!1;let s=Bn(n);this.d=[];for(let r=0;r<e;r++){let a=s()*2-1,l=s()*It,o=Math.sqrt(1-a*a);this.d.push({dir:Q(Math.cos(l)*o,a,Math.sin(l)*o),spd:.25+s()*.75,s:.3+s()*1.1,ax:Q(s()-.5,s()-.5,s()-.5).normalize(),sp:1+s()*5})}this.o=new Ct,this.mesh.visible=!1}set(e,t,n,s=1){let r=e>0;if(this.mesh.visible=r,!r)return;let a=1-Math.pow(1-Math.min(e,1),2.2),l=this.o;for(let o=0;o<this.n;o++){let u=this.d[o];l.position.copy(t).addScaledVector(u.dir,u.spd*n*a),l.quaternion.setFromAxisAngle(u.ax,u.sp*(e*3+o)),l.scale.setScalar(u.s*s),l.updateMatrix(),this.mesh.setMatrixAt(o,l.matrix)}this.mesh.instanceMatrix.needsUpdate=!0}};function Eh(i){let e=.5+.5*Math.sin(3*i+1),t=.5+.5*Math.sin(7*i+2.3),n=.5+.5*Math.sin(17*i+.4);return 14+62*e*e+30*t+16*n}function Jd(){let i=new Ce,e=new Qe({uniforms:{uTime:{value:0}},vertexShader:"varying vec3 vP,vN,vV; void main(){ vP = normalize(position); vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:`
      ${Ji}
      uniform float uTime; varying vec3 vP,vN,vV;
      void main(){ float n = fbm(vec3(vP.x*1.6+uTime*.01, vP.y*7., vP.z*1.6));
        float bands = sin(vP.y*15.+n*6.)*.5+.5;
        vec3 c = mix(vec3(.16,.02,.015), vec3(1.25,.36,.07), bands*n*1.5);
        float limb = pow(max(dot(normalize(vN),normalize(vV)),0.), .55);
        gl_FragColor = vec4(c*limb*1.25,1.); }`}),t=k(new Ve(90,48,32),e,i);un("#ff4a1a",.55,520,i);let n=Bn(21),s=(p,g,_)=>{let c=new _i(p,Fe(16777215,{roughness:.85}),g),d=new Ct,h=new De;for(let m=0;m<g;m++){let y=n()*It,M=Eh(y),S=330+(n()+n()+n()-1.5)*46,w=Math.max(0,1-Math.abs(S-330)/60),v=-14+Math.pow(n(),1.7)*M*(.25+.75*w)+(n()-.5)*6;d.position.set(Math.cos(y)*S,v,Math.sin(y)*S),d.rotation.set(n()*6,n()*6,n()*6);let b=1.2+Math.pow(n(),3.5)*9;d.scale.set(b*(.6+n()),b*(.4+n()*.8),b*(.6+n())),d.updateMatrix(),c.setMatrixAt(m,d.matrix);let C=n();C<.45?h.setRGB(.62,.58,.5):C<.8?h.setRGB(.22,.22,.25):h.setRGB(.38,.17,.1),h.multiplyScalar(.55+n()*.6),c.setColorAt(m,h)}c.frustumCulled=!1,i.add(c)};s(new os(1),2600),s(new St(1.4,1.4,1.4),1800),s(new ki(1),900);let r=Fe(14275261,{roughness:.9});for(let p=0;p<64;p++){let g=p/64*It+(n()-.5)*.03,_=Eh(g);if(_<46&&n()<.6)continue;let c=Math.PI*(.62+n()*.38),d=k(new Pt(_*.72+8,1.4+n()*1.4,5,14,c),r,i,Math.cos(g)*330,-12,Math.sin(g)*330);d.rotation.y=-g+(n()-.5)*.25,d.rotation.z=(Math.PI-c)*n()}let a=new Ce;a.position.set(0,55,345),a.scale.setScalar(38),i.add(a),k(new Wt(1,1),r,a).scale.set(1,.85,1.2),k(new St(.72,.46,1.05),r,a,0,-.24,1.12);let l=k(new St(.6,.14,.95),r,a,0,-.86,.9);l.rotation.x=.32;for(let p of[1,-1]){k(new Ve(.27,8,6),lt(0),a,.4*p,.1,.84),k(new Ve(.07,6,5),lt("#ff3a1a",3),a,.4*p,.1,.95),k(Ci([Q(.7*p,.4,.2),Q(1.35*p,.85,0),Q(1.6*p,1.5,.3),Q(1.3*p,2,.8)],.2,.03,16,6),r,a);for(let g=0;g<4;g++){let _=k(new it(.06,.26,4),r,a,(.1+g*.07)*p,-.58,1.6-g*.2);_.rotation.x=Math.PI}}k(new it(9,100,6),r,i,0,130,372);let o=420,u=new Float32Array(o*3);for(let p=0;p<o;p++){let g=n()*It,_=330+(n()-.5)*70;u.set([Math.cos(g)*_,-5+n()*Eh(g)*.8,Math.sin(g)*_],p*3)}let f=new ut;f.setAttribute("position",new gt(u,3));let x=new vi(f,new Zs({color:Ot("#ff3214",2.4),size:5,sizeAttenuation:!0,map:null,transparent:!0,blending:Ut,depthWrite:!1}));return i.add(x),{g:i,dwarfMat:e,lanterns:x,tick(p){e.uniforms.uTime.value=p,t.rotation.y=p*.01}}}function $d(){let i=new Ce,e=new Qe({uniforms:{uL:{value:Q(.5,.6,.6).normalize()}},vertexShader:"varying vec3 vP,vN; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ji}
      uniform vec3 uL; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*2.3+3.); if(n>.56) discard;
        float edge = smoothstep(.49,.56,n);
        vec3 q = vP*42.; float h = hash31(floor(q)); float dot_ = (1.-smoothstep(.1,.45,length(fract(q)-.5)));
        float region = smoothstep(.35,.6,noise3(vP*5.+7.));
        float dif = max(dot(normalize(vN),uL),0.);
        vec3 c = vec3(.07,.06,.065)*(.25+dif*1.3) + vec3(2.2,.3,.08)*step(.84,h)*dot_*region + vec3(1.7,.22,.05)*edge;
        gl_FragColor = vec4(c,1.); }`});k(new Ve(200,96,64),e,i);let t=new Qe({vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ji}
      varying vec3 vP; void main(){ float n = fbm(vP*5.); gl_FragColor = vec4(vec3(.62,.05,.02)*(.25+n*1.5),1.); }`,side:Gt});return k(new Ve(194,48,32),t,i),k(new Ve(206,48,32),dr("#ff2a10",{base:0,rim:.7,pow:3.5,additive:!0}),i),un("#ff2a10",.35,900,i),{g:i,tick(n){i.rotation.y=n*.02}}}function Kl(i,e,t,n=1.2){let s=new Ce,r=new Ve(1,6,5);return r.scale(.34,1,.09),r.translate(0,1,0),[{n:16,tilt:1.2,s:.58,r:.5},{n:12,tilt:.8,s:.5,r:.36},{n:8,tilt:.42,s:.4,r:.2}].forEach((l,o)=>{let u=Fe(o===0?e:t,{emissive:o===0?e:t,emissiveIntensity:.55*n,roughness:.5,side:pt});for(let f=0;f<l.n;f++){let x=new Ce;x.rotation.y=f/l.n*It+o*.3;let p=k(r,u,x,0,0,i*l.r);p.rotation.x=l.tilt,p.scale.setScalar(i*l.s),s.add(x)}}),k(new ot(i*.22,i*.3,i*.12,12),lt("#ffd980",1.5),s,0,i*.05,0),s}function Kd(){let i=new Ce,e=dr("#ffc65a",{base:.22,rim:2,pow:1.8}),t=new Ce;i.add(t),k(new Ve(1,20,14),e,t,0,6,0).scale.set(96,26,66),k(new Ve(1,20,14),e,t,0,46,0).scale.set(52,50,36),k(new Ve(1,16,12),e,t,0,80,0).scale.set(62,16,30),k(new Ve(20,20,16),e,t,0,108,0),k(new Ve(8.5,12,10),e,t,0,128,-1);for(let d of[1,-1])k(new Ve(1,8,8),e,t,20*d,104,0).scale.set(3,9,4),k(Ci([Q(56*d,78,0),Q(64*d,46,12),Q(44*d,24,40),Q(10*d,22,50)],13,9,18,8),e,t);k(new Ve(1,10,8),e,t,0,22,52).scale.set(16,7,9);let n=(d,h)=>new Qe({uniforms:{uTime:{value:0},uK:{value:h},uN:{value:d},uColor:{value:Ot("#ffbf50")}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uK,uN; uniform vec3 uColor; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float rays = pow(abs(sin(a*uN+uTime*.15)),10.)*smoothstep(.2,.5,r)*(1.-smoothstep(.55,1.,r));
        float rings = pow(abs(sin(r*34.-uTime*.8)),24.)*(1.-smoothstep(.25,1.,r));
        float core = exp(-r*3.2);
        gl_FragColor = vec4(uColor*(rays*.7+rings*.55+core*1.3)*uK,1.); }`,transparent:!0,blending:Ut,depthWrite:!1,side:pt}),s=k(new Un(62,64),n(18,1.5),i,0,108,-26),r=k(new Pt(62,1.4,6,64),lt("#ffd070",2.2),i,0,108,-26),a=k(new Un(330,96),n(36,.55),i,0,90,-90),l=Kl(150,15900856,16241290,1.3);l.position.y=-34,i.add(l);let o=new Qe({uniforms:{uTime:{value:0}},vertexShader:"varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`
      ${Ji}
      uniform float uTime; varying vec2 vUv; varying vec3 vW;
      void main(){ float r = length(vUv-.5)*2.; float n = fbm(vec3(vW.xz*.006, uTime*.04));
        gl_FragColor = vec4(vec3(1.,.72,.32)*pow(n,1.8)*1.1*(1.-smoothstep(.15,1.,r)),1.); }`,transparent:!0,blending:Ut,depthWrite:!1,side:pt}),u=k(new Un(1600,48),o,i,0,-30,0);u.rotation.x=-Math.PI/2;let f=1400,x=Bn(33),p=new Float32Array(f*4);for(let d=0;d<f*4;d++)p[d]=x();let g=new ut;g.setAttribute("position",new gt(new Float32Array(f*3),3)),g.setAttribute("aSeed",new gt(p,4));let _=new Qe({uniforms:{uTime:{value:0},uPR:{value:$l()}},vertexShader:`
      attribute vec4 aSeed; uniform float uTime,uPR; varying float vA;
      void main(){ float a = aSeed.x*6.2831853; float rad = 60.+aSeed.y*520.; float life = fract(aSeed.z+uTime*(.02+aSeed.w*.03));
        vec3 p = vec3(cos(a)*rad, -30.+life*330., sin(a)*rad*.9+120.);
        p.x += sin(uTime*.6+aSeed.w*30.)*6.;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((1.+aSeed.w*2.2)*uPR*420./max(-mv.z,1.),1.,14.*uPR); vA = sin(life*3.14159)*(.4+.6*aSeed.y); }`,fragmentShader:"varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(0.,.5,d)); gl_FragColor = vec4(vec3(1.6,1.15,.5)*a*a*vA,1.); }",transparent:!0,blending:Ut,depthWrite:!1}),c=new vi(g,_);return c.frustumCulled=!1,i.add(c),un("#ffb040",.5,900,i,0,100,-60),{g:i,halo:s,ring:r,tick(d){s.material.uniforms.uTime.value=d,a.material.uniforms.uTime.value=d,a.rotation.z=d*.02,o.uniforms.uTime.value=d,_.uniforms.uTime.value=d,l.rotation.y=d*.015}}}function jd(){let i=new Ce,e=dr("#ffbe55",{base:.035,rim:1.1,pow:2.2,additive:!0});k(new Ve(1,24,16),e,i).scale.set(300,46,330);let t=(n,s,r,a,l,o)=>{let u=new Ce;u.position.set(n,0,s),u.rotation.y=l,i.add(u);for(let f=0;f<3;f++){let x=new Ce;x.rotation.x=-(o+f*.5),u.add(x);let p=r*(1-f*.16),g=a*(1-f*.12),_=k(new qr(g,p,4,10),e,x,0,0,p/2+g*.4);_.rotation.x=Math.PI/2,u=new Ce,u.position.set(0,0,p+g*.8),x.add(u)}};return t(-205,250,150,44,-.16,.3),t(-70,300,180,47,-.05,.34),t(70,305,190,48,.05,.36),t(200,260,165,44,.16,.32),t(300,-40,150,52,1,.2),{g:i}}function f_(){let i=document.createElement("canvas");i.width=i.height=512;let e=i.getContext("2d"),t=250,n=256;e.fillStyle="#000",e.fillRect(0,0,512,512),e.fillStyle="#e8eef8",e.beginPath(),e.arc(n,n,t,0,It),e.fill(),e.fillStyle="#0a0c12",e.beginPath(),e.arc(n,n,t,-Math.PI/2,Math.PI/2),e.fill(),e.beginPath(),e.arc(n,n-t/2,t/2,0,It),e.fill(),e.fillStyle="#e8eef8",e.beginPath(),e.arc(n,n+t/2,t/2,0,It),e.fill(),e.beginPath(),e.arc(n,n-t/2,t/7,0,It),e.fill(),e.fillStyle="#0a0c12",e.beginPath(),e.arc(n,n+t/2,t/7,0,It),e.fill(),e.strokeStyle="#e8eef8",e.lineWidth=5,e.beginPath(),e.arc(n,n,t,0,It),e.stroke();let s=new yi(i);return s.colorSpace=nn,s}function Qd(){let i=new Ce,e=[[.01,0],[1.6,0],[2.4,1.4],[2.8,3.4],[2.45,5.4],[1.3,6.9],[.95,7.9],[1.3,8.9],[1.55,9.3]].map(([r,a])=>new ue(r,a)),t=new Qe({uniforms:{uTime:{value:0},uCrack:{value:0}},vertexShader:"varying vec2 vUv; varying vec3 vN,vV,vP; void main(){ vUv = uv; vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:`
      ${Ji}
      uniform float uTime,uCrack; varying vec2 vUv; varying vec3 vN,vV,vP;
      void main(){ float sw = sin(vUv.x*6.2831853 + vUv.y*5. - uTime*1.5);
        vec3 base = mix(vec3(.04,.3,.95), vec3(1.05,.34,.04), smoothstep(-.25,.25,sw));
        float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
        vec3 c = base*(.3+f*1.7) + pow(abs(sin(vUv.y*36.)),40.)*vec3(1.2,.9,.4)*.5;
        float v = abs(noise3(vP*1.25)-.5);
        c += vec3(3.4)*(1.-smoothstep(0.,.006+.05*uCrack,v))*step(.01,uCrack)*(.4+uCrack);
        gl_FragColor = vec4(c,1.); }`,side:pt});k(new rs(e,28),t,i);let n=lt("#ffcf66",1.5);k(new Pt(1,.12,6,20),n,i,0,7.9,0).rotation.x=Math.PI/2,k(new Pt(1.62,.12,6,24),n,i,0,.05,0).rotation.x=Math.PI/2;let s=k(new it(3.2,11,20,1,!0),ur("#8fd8ff",1.2,1.5),i,0,9.3+5.5,0);return s.rotation.x=Math.PI,{g:i,mat:t,beam:s,tick(r){t.uniforms.uTime.value=r}}}function ef(){let i=new Ce,e=new Qe({uniforms:{uTime:{value:0},uGlow:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uGlow; varying vec2 vUv;
      void main(){ float s = sin(vUv.x*6.2831853*3. + vUv.y*16. - uTime*.7);
        float line = smoothstep(.93,1.,abs(s));
        vec3 c = mix(vec3(.08,.4,1.), vec3(1.,.4,.08), step(0.,s))*line*(.12+uGlow*.5);
        c += vec3(.012,.014,.02) + mix(vec3(.02,.1,.3), vec3(.3,.1,.02), step(0.,s))*uGlow*.35*(1.-smoothstep(0.,.5,vUv.y));
        gl_FragColor = vec4(c,1.); }`,side:Gt});k(new ot(9,9,34,48,1,!0),e,i,0,17,0);let t=new Xn({map:f_(),color:Ot("#8fa2c8",.5)}),n=k(new Un(9,48),t,i);n.rotation.x=-Math.PI/2;let s=new Ea(900,{radius:8.7,height:7,size:.5});i.add(s.obj);let r=new Ce;i.add(r);let a=k(new it(.16,1.5,6),lt("#ffe9a8",2.4),r);a.rotation.z=-Math.PI/2;let l=new Ce;r.add(l),k(new Pt(.75,.035,5,14,Math.PI),lt("#ffd070",2),l).rotation.z=Math.PI/2,k(new ot(.012,.012,1.5,4),lt("#ffffff",2.5),l);let o=k(new ot(.05,.05,1,6),cr("#ffffff",1.8),i);o.rotation.z=Math.PI/2;let u=new Zn(120,{color:"#ffe2a0",k:3,size:.07,seed:41});return i.add(u.obj),{g:i,wallMat:e,floorMat:t,flames:s,drill:r,bit:a,bow:l,ray:o,sparks:u,tick(f){e.uniforms.uTime.value=f,s.mat.uniforms.uTime.value=f}}}function tf(){let i=new Ce,e=new Qe({uniforms:{uTime:{value:0},uHit:{value:0}},vertexShader:"varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${Ji}
      uniform float uTime,uHit; varying vec3 vP;
      void main(){ float n = fbm(vP*4.); float v = abs(noise3(vP*8.+3.)-.5); float vein = (1.-smoothstep(0.,.05,v));
        float beat = pow(.5+.5*sin(uTime*5.2),6.);
        vec3 c = vec3(.085,.012,.02)*(.3+n*1.1) + vec3(.75,.06,.05)*vein*(.1+.4*beat) + vec3(1.2,.5,.3)*uHit*(.3+n);
        gl_FragColor = vec4(c,1.); }`,side:Gt});k(new Ve(1,40,28),e,i).scale.set(26,16,48);let t=Fe(12160900,{roughness:.9});for(let g=0;g<9;g++){let _=-36+g*9,c=Math.sqrt(Math.max(.05,1-_/48*(_/48)));k(new Pt(1,.035,5,28),t,i,0,0,_).scale.set(25*c,15.4*c,14)}k(new Ve(1,14,8),Fe(5903392,{roughness:.95}),i,0,-5.2,0).scale.set(9,2.6,8);let n=k(new Wt(2.4,1),Fe(13114922,{emissive:16718362,emissiveIntensity:.8}),i,7,6.5,-9),s=un("#ff2a20",.45,16,i,7,6.5,-9),r=Fe(14254732,{emissive:8002090,emissiveIntensity:.6}),a=[k(new Wt(2.2,1),r,i,-8,7,-12),k(new Wt(2,1),r,i,-3.5,8.2,-14)];a[0].scale.set(1,1.5,.9),a[1].scale.set(1,1.4,.9),k(new Wt(2.1,1),Fe(8006174,{emissive:4853512,emissiveIntensity:.7}),i,12,3.5,-5).scale.set(1.5,.8,1);for(let[g,_,c]of[[7,6.5,-9],[-8,7,-12],[-3.5,8.2,-14],[12,3.5,-5]])k(new ot(.2,.3,9,5),Fe(9054772),i,g,_+5.5,c);let o=new Ce;o.position.set(0,-2.1,0),i.add(o);let u=Fe(1842210,{metalness:.6,roughness:.5});k(new Ve(1.15,14,8,0,It,Math.PI/2,Math.PI/2),u,o,0,.9,0),k(new Pt(1.15,.07,6,20),lt("#e9b64f",1.3),o,0,.9,0).rotation.x=Math.PI/2;let f=k(new Un(1.08,16),lt("#ffb347",1.4),o,0,.82,0);f.rotation.x=-Math.PI/2;for(let g=0;g<3;g++){let _=g/3*It,c=k(new ot(.05,.05,1.3,4),u,o,Math.cos(_)*.9,-.3,Math.sin(_)*.9);c.rotation.z=Math.cos(_)*.35,c.rotation.x=-Math.sin(_)*.35}let x=new Ea(140,{radius:.55,height:1.3,size:.2,seed:77});x.mat.uniforms.uAllYang.value=1,x.mat.uniforms.uLevel.value=1,x.mat.uniforms.uIn.value=1,x.obj.position.y=-.95,o.add(x.obj);let p=new Ea(60,{radius:.5,height:5,size:.4,seed:78});return p.mat.uniforms.uLevel.value=.35,p.mat.uniforms.uIn.value=1,p.mat.fragmentShader=p.mat.fragmentShader.replace("vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang);","vec3 c = vec3(1.2,1.1,1.);"),p.obj.position.y=.9,o.add(p.obj),{g:i,caveMat:e,heart:n,pot:o,tick(g){e.uniforms.uTime.value=g,x.mat.uniforms.uTime.value=g,p.mat.uniforms.uTime.value=g*.5;let _=1+.16*Math.pow(.5+.5*Math.sin(g*5.2),6);n.scale.setScalar(_),s.scale.setScalar(16*_*_),a.forEach((c,d)=>{let h=1+.06*Math.sin(g*1.6+d);c.scale.set(h,1.45*h,.9*h)})}}}function nf(){let i=new Ce,e=Fe(3816774,{metalness:.5,roughness:.6}),t=Fe(2303276,{metalness:.4});return k(new St(9,.45,6),e,i),k(new St(3,.3,2),t,i,-2,.3,1.2),k(new St(1.2,.8,1.2),t,i,3,.5,-1.6),k(new ot(.25,.25,4,6),t,i,1.5,-.4,2.2).rotation.z=Math.PI/2,k(new os(2.4),e,i,-4.8,-.3,-1).rotation.set(.4,.3,.2),k(new St(.1,.06,4),lt("#3a6a8a",.8),i,4.2,.26,.4),i}function rf(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},l=i[0].morphTargetsRelative,o=new ut;o.morphTargetsRelative=l;let u=0;for(let f=0;f<i.length;++f){let x=i[f],p=0,g=0;if(t!==(x.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let _ in x.attributes){if(!n.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;r[_]===void 0&&(r[_]=[]),r[_].push(x.attributes[_]),p++}if(p!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(l!==x.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let _ in x.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;if(x.morphAttributes[_].length!==i[0].morphAttributes[_].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have the same number of morph targets for the "'+_+'" morph attribute.'),null;a[_]===void 0&&(a[_]=[]),a[_].push(x.morphAttributes[_]),g++}if(g!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of morph attributes."),null;if(e){let _;if(t)_=x.index.count;else if(x.attributes.position!==void 0)_=x.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;o.addGroup(u,_,f),u+=_}}if(t){let f=0,x=[];for(let p=0;p<i.length;++p){let g=i[p].index;for(let _=0;_<g.count;++_)x.push(g.getX(_)+f);f+=i[p].attributes.position.count}o.setIndex(x)}for(let f in r){let x=sf(r[f]);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;o.setAttribute(f,x)}for(let f in a){let x=a[f][0].length;if(x!==0){o.morphAttributes=o.morphAttributes||{},o.morphAttributes[f]=[];for(let p=0;p<x;++p){let g=[];for(let c=0;c<a[f].length;++c)g.push(a[f][c][p]);let _=sf(g);if(!_)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;o.morphAttributes[f].push(_)}}}return o}function sf(i){let e,t,n,s=-1,r=0;for(let u=0;u<i.length;++u){let f=i[u];if(e===void 0&&(e=f.array.constructor),e!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=f.itemSize),t!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=f.normalized),n!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=f.gpuType),s!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=f.count*t}let a=new e(r),l=new gt(a,t,n),o=0;for(let u=0;u<i.length;++u){let f=i[u];if(f.isInterleavedBufferAttribute){let x=o/t;for(let p=0,g=f.count;p<g;p++)for(let _=0;_<t;_++){let c=f.getComponent(p,_);l.setComponent(p+x,_,c)}}else a.set(f.array,o);o+=f.count*t}return s!==void 0&&(l.gpuType=s),l}var fr=(i,e,t)=>{let n=new ut;return n.setAttribute("position",new gt(new Float32Array([...i,...e,...t]),3)),n.computeVertexNormals(),n};function af(){let i=new Ce,e=Fe(15331061,{roughness:.35,metalness:.25}),t=Fe(12569564,{roughness:.4,metalness:.35}),n=Fe(14264892,{roughness:.35,metalness:.7,emissive:5913093,emissiveIntensity:.7}),s=Fe(15331061,{roughness:.4,metalness:.2,side:pt}),r=[[.5,-15],[1.6,-12],[2.3,-7],[2.7,0],[2.5,6],[1.9,11],[1.35,14.5],[1.15,16]],a=h=>{for(let m=0;m<r.length-1;m++)if(h<=r[m+1][1]){let y=(h-r[m][1])/(r[m+1][1]-r[m][1]);return r[m][0]+(r[m+1][0]-r[m][0])*y}return 1.1},l=k(new rs(r.map(([h,m])=>new ue(h,m)),10),e,i);l.rotation.x=Math.PI/2,l.scale.set(1.1,1,.82);for(let h of[-7,6])k(new Pt(a(h)+.04,.1,5,20),n,i,0,0,h).scale.set(1.1,.82,1);let o=new Ce;o.position.set(0,.2,16),i.add(o);let u=k(new it(1.9,6.5,5),e,o,0,0,2.6);u.rotation.x=Math.PI/2,u.scale.set(1.15,1,.75);let f=k(new it(1.3,5,4),t,o,0,-.8,2.1);f.rotation.x=Math.PI/2,f.scale.set(1.1,1,.4);let x=lt("#7ff3ff",2.4);for(let h of[1,-1])hr(k(new it(.26,5,5),n,o,1.3*h,2.2,-.8),Q(.22*h,.5,-.84)),hr(k(new it(.16,2.4,5),n,o,1.7*h,1,-.6),Q(.5*h,.25,-.83)),k(new Ve(1,8,6),x,o,1.02*h,.42,2.3).scale.set(.16,.26,.62),k(Ci([Q(.7*h,-.2,5),Q(2.2*h,-.7,4),Q(3.2*h,-1.5,1),Q(3.7*h,-1,-3)],.09,.012,18,5),n,o),k(fr([2.6*h,0,4],[2.5*h,0,-1],[9.5*h,.6,-5]),s,i),k(fr([2.4*h,0,-6],[1.9*h,0,-10],[7*h,.4,-13]),s,i),k(fr([2.6*h,.05,3],[2.55*h,.05,1.5],[8.6*h,.6,-4.4]),Fe(14264892,{side:pt,emissive:5913093}),i);for(let h=0;h<14;h++){let m=12-h*2,y=k(new it(.7,1.6,3),n,i,0,a(m)*.82+.45,m);y.scale.set(.2,1,1),y.rotation.x=-.5}let p=[],g=i;for(let h=0;h<10;h++){let m=new Ce;m.position.set(0,0,h===0?-15:-2.4),g.add(m);let y=.62*(1-h/11.5),M=.62*(1-(h+1)/11.5);k(new ot(y,M,2.4,7),e,m,0,0,-1.2).rotation.x=Math.PI/2;let S=k(new it(.5,1.1,3),n,m,0,y+.3,-1.2);S.scale.set(.2,1,1),S.rotation.x=-.5,p.push(m),g=m}let _=Fe(15251530,{side:pt,emissive:11561488,emissiveIntensity:1});k(fr([0,0,-2.2],[0,2.4,-6.5],[0,-1.6,-5.5]),_,g),k(fr([0,0,-2.2],[1.8,0,-5.8],[-1.8,0,-5.8]),_,g);let c=[];for(let h of[1,-1]){k(new ot(.75,.9,5,8),t,i,2.9*h,-.2,-9).rotation.x=Math.PI/2,k(new Un(.7,12),lt("#8ff0ff",3),i,2.9*h,-.2,-11.55).rotation.y=Math.PI;let m=k(new it(.72,1,10,1,!0),cr("#58d8ff",1.1),i,2.9*h,-.2,-11.6);m.geometry.translate(0,.5,0),m.rotation.x=-Math.PI/2,c.push(m),un("#58d8ff",.8,5,i,2.9*h,-.2,-12);for(let y=0;y<9;y++)k(new Ve(.09,5,4),lt("#ffd9a0",2),i,a(8-y*1.6)*1.1*h,.25,8-y*1.6)}k(new Pt(1.1,.1,5,16),n,i,0,2.15,7).rotation.x=Math.PI/2;let d={thrust:.3,eye:1};return{g:i,st:d,dock:Q(0,3.05,7),bow:Q(0,2.3,16.6),tick(h){p.forEach((y,M)=>{y.rotation.y=Math.sin(h*1.6-M*.55)*.085,y.rotation.x=Math.cos(h*1.1-M*.5)*.04});let m=.85+.15*Math.sin(h*40);c.forEach(y=>{y.scale.set(1,Math.max(.01,d.thrust*13*m),1),y.visible=d.thrust>.01}),x.color.copy(Ot("#7ff3ff",2.4*d.eye))}}}function of(){let i=new Ce;return k(new Ve(1,14,10),new Gi({color:16773580,transparent:!0,opacity:.22,roughness:.1,metalness:.2,emissive:16762992,emissiveIntensity:.5}),i),k(new Pt(1,.06,5,20),lt("#ffd070",1.8),i).rotation.x=Math.PI/2,k(new it(.42,.8,8),Fe(12597790,{emissive:5246984}),i,0,-.25,0),k(new Ve(.2,8,6),Fe(15910814),i,0,.3,0),k(new it(.24,.26,5),Fe(14725184,{metalness:.6}),i,0,.55,0),un("#ffd9a0",.5,4.5,i),{g:i}}function p_(){let i=document.createElement("canvas");i.width=256,i.height=64;let e=i.getContext("2d"),t=Bn(5);e.fillStyle="#e0891d",e.fillRect(0,0,256,64),e.fillStyle="#1c1208";for(let s=0;s<18;s++){let r=s*14.2+t()*5;e.beginPath(),e.moveTo(r,0),e.lineTo(r+5+t()*4,0),e.lineTo(r+2+t()*5,38+t()*22),e.closePath(),e.fill()}e.fillStyle="#f6e6c8",e.fillRect(0,58,256,6);let n=new yi(i);return n.colorSpace=nn,n.wrapS=Bs,n}var m_={armL:[.05,.18,.25],armR:[.05,.18,.25],legL:[0,.06,0,0],legR:[0,.06,0,0],head:[0,0,0],torso:[0,0,0],flip:0,staff:null},$e={stand:{armL:[.1,.28,.35],armR:[.55,.3,.9],legL:[.05,.12,0],legR:[-.05,.12,0],staff:{pos:[-.66,.3,.34],rot:[0,0,.04]}},bare:{armL:[.1,.28,.35],armR:[.1,.28,.35],legL:[.05,.12,0],legR:[-.05,.12,0]},fly:{torso:[.55,0,0],head:[-.45,0,0],armL:[2.15,.25,2],armR:[-.7,.3,.2],legL:[.75,.1,1.3],legR:[-.45,.05,.6],staff:{pos:[-.6,.35,-.55],rot:[1.25,0,0]}},sit:{legL:[1.35,.85,2.3],legR:[1.35,.85,2.3],armL:[.55,.3,1.2],armR:[.55,.3,1.2],staff:{pos:[0,.1,.55],rot:[0,0,Math.PI/2],len:.8}},hug:{torso:[.42,0,0],head:[.3,0,0],legL:[1.85,.1,2.2],legR:[1.85,.1,2.2],armL:[1.25,-.1,1],armR:[1.25,-.1,1]},lie:{armL:[2.85,.75,2.3],armR:[2.85,.75,2.3],legL:[1,.1,1.75],legR:[.45,-.25,1.1],head:[.25,0,0]},akimbo:{armL:[-.35,.85,1.7],armR:[-.35,.85,1.7],legL:[0,.22,0],legR:[0,.22,0],staff:{pos:[-.2,1.02,-.22],rot:[0,0,1.25]}},point:{armL:[-.3,.8,1.6],armR:[1.45,.1,.15],legL:[.15,.2,.1],legR:[-.25,.2,0],staff:{pos:[-.5,.78,1.5],rot:[1.5,0,0]}},arms:{armL:[.2,1.5,.2],armR:[.2,1.5,.2],legL:[.1,.3,.2],legR:[-.1,.3,.2]},up:{armL:[2.9,.3,.2],armR:[2.9,.3,.2],legL:[.3,.15,.7],legR:[.3,.15,.7]}};function lf(){let i=new Ce,e=new Ce;i.add(e);let t=Fe(10119730),n=Fe(7292448),s=Fe(15910814,{roughness:.6}),r=Fe(11740702,{roughness:.55}),a=Fe(1513245),l=Fe(14264107),o=Fe(14725184,{metalness:.75,roughness:.3,emissive:6964230,emissiveIntensity:.8});k(new ot(.36,.27,.72,8),r,e,0,.42,0),k(new ki(.2),o,e,0,.56,.27).scale.set(1.2,1,.35),k(new Pt(.29,.045,6,12),o,e,0,.08,0).rotation.x=Math.PI/2,k(new ot(.29,.52,.5,12,1,!0),new Gi({map:p_(),side:pt,flatShading:!0,roughness:.8}),e,0,-.16,0);for(let B of[1,-1])k(new Ve(.17,6,4,0,It,0,Math.PI/2),o,e,.42*B,.74,0);let u=new Ce;u.position.set(0,.98,0),e.add(u),k(new Wt(.33,1),t,u,0,.25,0),k(new Ve(.26,10,8),s,u,0,.2,.17).scale.set(.95,1.05,.62),k(new Ve(.15,8,6),Fe(16242613),u,0,.09,.3).scale.set(1.1,.78,.8),k(new St(.14,.015,.02),n,u,0,.06,.42);let f=lt("#ffc93a",2.2),x=[];for(let B of[1,-1])k(new Ve(.043,6,5),f,u,.105*B,.27,.335),k(new St(.15,.036,.05),n,u,.115*B,.34,.325).rotation.z=-.38*B,k(new Ve(.1,6,5),s,u,.33*B,.24,0).scale.set(.5,1,1),k(new Pt(.05,.018,5,10),o,u,.07*B,.43,.3),x.push(un("#ffb52a",.9,.01,u,.105*B,.27,.4));let p=k(new Pt(.325,.03,6,18),lt("#ffcc55",1.25),u,0,.4,0);p.rotation.x=Math.PI/2-.16,k(new it(.09,.18,6),o,u,0,.62,0);let g=[];for(let B of[1,-1]){let Y=new Ce;Y.position.set(.09*B,.55,.02),u.add(Y),k(Ci([Q(0,0,0),Q(.12*B,.55,-.1),Q(.3*B,1,-.5),Q(.42*B,1.15,-1.15),Q(.5*B,.95,-1.75)],.032,.008,20,5),Fe(13904426,{emissive:6949900,emissiveIntensity:.8}),Y),g.push(Y)}let _=new Ce;u.add(_);let c=lt("#fff2c0",3);for(let B=0;B<3;B++)k(new ot(.01,.01,.26,4),c,_,(B-1)*.07,.2,-.38).rotation.x=-.95;let d=un("#ffe9a0",.6,.3,_,0,.2,-.42);_.visible=!1;let h=B=>{let Y=new Ce;Y.position.set(.44*B,.72,0),e.add(Y),k(new ot(.1,.085,.42,6),r,Y,0,-.21,0);let O=new Ce;return O.position.y=-.42,Y.add(O),k(new ot(.085,.075,.4,6),t,O,0,-.2,0),k(new ot(.097,.09,.16,6),o,O,0,-.27,0),k(new Ve(.095,6,5),s,O,0,-.44,0),{sh:Y,el:O,s:B}},m=B=>{let Y=new Ce;Y.position.set(.16*B,-.02,0),e.add(Y),k(new ot(.13,.1,.45,6),l,Y,0,-.22,0);let O=new Ce;return O.position.y=-.45,Y.add(O),k(new ot(.1,.085,.4,6),a,O,0,-.2,0),k(new ot(.105,.1,.07,6),o,O,0,-.04,0),k(new St(.15,.1,.3),a,O,0,-.42,.06),{hip:Y,kn:O,s:B}},y=h(1),M=h(-1),S=m(1),w=m(-1),v=new Ce;v.position.set(0,.02,-.24),e.add(v),k(Ci([Q(0,0,0),Q(0,-.15,-.35),Q(0,.1,-.7),Q(0,.5,-.8),Q(0,.75,-.6)],.05,.02,18,5),t,v);let b=12,C=new as(.5,1.5,1,b),R=k(C,Fe(13117470,{side:pt,emissive:4852230,emissiveIntensity:.6}),e),N=new Ce;e.add(N),k(new ot(.04,.04,2.6,8),Fe(4855058,{emissive:10099208,emissiveIntensity:.3,metalness:.6,roughness:.4}),N);for(let B of[1,-1])k(new ot(.054,.054,.3,8),lt("#ffc84a",1.35),N,0,1.45*B,0);let U={eye:0,hairs:0,wind:1};function q(B=$e.stand,Y={}){let O={...m_,...B,...Y};for(let[ee,W]of[[y,O.armL],[M,O.armR]])ee.sh.rotation.set(-W[0],0,ee.s*W[1]),ee.el.rotation.set(-W[2],0,0);for(let[ee,W]of[[S,O.legL],[w,O.legR]])ee.hip.rotation.set(-W[0],ee.s*(W[3]||0),ee.s*W[1]),ee.kn.rotation.set(W[2],0,0);if(u.rotation.set(O.head[0],O.head[1],O.head[2]||0),e.rotation.set(O.torso[0]+O.flip,O.torso[1],O.torso[2]),O.staff){N.visible=!0,N.position.set(...O.staff.pos),N.rotation.set(...O.staff.rot);let ee=O.staff.len??1,W=O.staff.thick??1;N.scale.set(W,ee,W)}else N.visible=!1}function L(B){let Y=C.attributes.position,O=U.wind;for(let ee=0;ee<=b;ee++){let W=ee/b,ie=-.3-W*1.25,se=.84+Math.sin(B*5-ee*.7)*.13*W*O+W*.12-W*W*.5*(1-O),z=Math.sin(B*3.3-ee*.5)*.12*W*O,oe=.24*(1-W*.35);Y.setXYZ(ee*2,-oe+z,se,ie),Y.setXYZ(ee*2+1,oe+z,se,ie)}Y.needsUpdate=!0,C.computeVertexNormals(),g.forEach((ee,W)=>{ee.rotation.x=Math.sin(B*2.2+W)*.1*O,ee.rotation.z=(W?-1:1)*(.04+Math.sin(B*1.7+W*2)*.06)}),v.rotation.y=Math.sin(B*2.6)*.4,v.rotation.x=Math.sin(B*1.9)*.12,f.color.copy(Ot("#ffc93a",1.7+U.eye*1.8)),x.forEach(ee=>ee.scale.setScalar(.01+U.eye*.24)),_.visible=U.hairs>0,c.color.copy(Ot("#fff2c0",1+U.hairs*2)),d.scale.setScalar(.05+U.hairs*.32)}return q(),{g:i,body:e,head:u,staff:N,st:U,pose:q,tick:L}}function cf(){let i=new Ce,e=lt("#ffe6a8",.95,{transparent:!0,opacity:.92}),t=Bn(13);for(let r=0;r<8;r++){let a=r/8*It,l=k(new Wt(.42+t()*.22,1),e,i,Math.cos(a)*.62,t()*.12,Math.sin(a)*.5-.15);l.scale.y=.55}k(new Wt(.6,1),e,i,0,.02,0).scale.set(1.3,.55,1.2),k(new Pt(.3,.12,6,12,Math.PI*1.5),e,i,0,.05,.85).rotation.x=Math.PI/2;let n=k(new it(.75,1,10,1,!0),cr("#ffcf70",.3),i,0,0,-.3);n.geometry.translate(0,.5,0),n.rotation.x=-Math.PI/2,un("#ffcf70",.2,3.4,i);let s={trail:0};return{g:i,st:s,tick(r){n.visible=s.trail>.01,n.scale.set(1,Math.max(.01,s.trail*(.9+.1*Math.sin(r*30))),1)}}}function hf(){let i=new ki(1);i.scale(.75,.48,1.6);let e=n=>{let s=new it(.16,.9,4).toNonIndexed();return s.rotateZ(-.5*n),s.translate(.42*n,.55,-.4),s},t=n=>{let s=new it(.3,1.5,3).toNonIndexed();return s.scale(1,1,.2),s.rotateZ(-1.2*n),s.translate(1*n,.05,-.5),s};return rf([i,e(1),e(-1),t(1),t(-1)])}function uf(i=220){let e=new Ce,t=new _i(hf(),Fe(5919336,{roughness:.55,metalness:.3}),i),n=new Ve(.2,6,5);n.translate(0,-.15,1.75);let s=new _i(n,lt("#ff3a18",3),i);t.frustumCulled=s.frustumCulled=!1,e.add(t,s);let r=new Ct,a=new ht().makeScale(0,0,0);return{g:e,n:i,set(l){for(let o=0;o<i;o++){if(r.position.set(0,0,0),r.rotation.set(0,0,0),r.scale.setScalar(1),l(o,r)===!1){t.setMatrixAt(o,a),s.setMatrixAt(o,a);continue}r.updateMatrix(),t.setMatrixAt(o,r.matrix),s.setMatrixAt(o,r.matrix)}t.instanceMatrix.needsUpdate=s.instanceMatrix.needsUpdate=!0}}}function Th(i=!1){let e=new Ce;k(hf(),Fe(5919336,{roughness:.55,metalness:.3}),e).scale.setScalar(1.5);let t=lt("#ff3a18",3);k(new Ve(.34,8,6),t,e,0,-.25,2.6);let n=un("#ff3a18",.5,3,e,0,-.25,2.6);k(new ot(.02,.02,1.6,4),Fe(9079440),e,0,1.3,-1.2),k(fr([0,2.1,-1.2],[0,1.5,-1.2],[0,1.8,-2.2]),lt("#d8341c",1.2,{side:pt}),e);let s=Fe(11565626),r=[k(new St(.5,.14,.24),s,e,0,.95,.5),k(new St(.06,.06,.7),s,e,.1,1.3,.5)],a=null;i&&(k(new Pt(.95,.07,5,16),lt("#ffcc55",1.6),e,0,0,.6).scale.set(1,.62,1),a=new Ce,a.position.set(0,.1,-2.3),e.add(a),k(Ci([Q(0,0,0),Q(0,.1,-.7),Q(0,.7,-1.3),Q(0,1.4,-1.2),Q(0,1.7,-.8)],.11,.045,18,5),Fe(10119730),a),r.forEach(o=>o.visible=!1));let l={lamp:1,clap:0};return{g:e,st:l,tick(o){t.color.copy(Ot("#ff3a18",3*l.lamp)),n.scale.setScalar(Math.max(.01,3.2*l.lamp)),a&&(a.rotation.y=Math.sin(o*5)*.5),r[1].rotation.x=-.5*l.clap,r[1].position.y=1.3-.22*l.clap}}}function df(){let i=new Ce,e=new Ce;i.add(e);let t=Fe(1927814,{roughness:.6}),n=Fe(2920368,{roughness:.6}),s=Fe(863300),r=Fe(15855590,{emissive:5592400});k(new Wt(1,2),t,e).scale.set(1.05,.95,1),k(new St(.92,.46,.8),n,e,0,-.04,.86),k(new St(.36,.2,.2),s,e,0,.14,1.28),k(new St(.5,.5,.5),t,e,0,.42,.72).rotation.x=.5;let a=lt("#d8ff3a",2.6),l=[];for(let d of[1,-1]){let h=k(new Ve(1,8,6),a,e,.44*d,.3,.86);h.scale.set(.19,.075,.1),h.rotation.z=.35*d,l.push(h),k(new St(.44,.13,.2),s,e,.44*d,.45,.86).rotation.z=.42*d,k(new it(.22,.4,4),t,e,.72*d,.82,.15).rotation.z=-.4*d,k(new it(.085,.36,5),r,e,.33*d,-.42,1.14).rotation.x=Math.PI;for(let m=0;m<3;m++)k(new it(.045,.16,4),r,e,(.06+m*.09)*d,-.33,1.22).rotation.x=Math.PI}let o=new Ce;o.position.set(0,-.3,.3),e.add(o),k(new St(.8,.2,.98),s,o,0,-.1,.48),k(new St(.5,.22,.3),t,o,0,-.24,.4);for(let d of[1,-1]){k(new it(.075,.3,5),r,o,.3*d,.12,.9);for(let h=0;h<3;h++)k(new it(.04,.13,4),r,o,(.05+h*.08)*d,.06,.94)}let u=new Ce;u.position.set(0,-.34,.62),e.add(u),k(new Ve(.3,12,10),lt(0),u,0,0,-.1);let f=new Qe({uniforms:{uTime:{value:0},uK:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uK; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float sw = sin(a*3. + log(r+.04)*7. - uTime*5.)*.5+.5;
        float ring = smoothstep(.2,.3,r)*(1.-smoothstep(.5,1.,r));
        vec3 c = mix(vec3(2.,.75,.18), vec3(.25,1.2,2.), r)*(.25+sw*1.3)*ring;
        c += vec3(2.6,2.,1.3)*(1.-smoothstep(.27,.34,r))*smoothstep(.2,.26,r);
        gl_FragColor = vec4(c*uK,1.); }`,transparent:!0,blending:Ut,depthWrite:!1,side:pt}),x=k(new Un(.62,48),f,u,0,0,.12);x.rotation.x=-.25;let p=un("#6ad8ff",.3,.01,u,0,0,.3),g=[],_=Bn(17);for(let d=0;d<3;d++){let h=14+d*3,m=new De().lerpColors(new De(4839154),new De(801635),d/2),y=Fe(m.getHex(),{emissive:m.getHex(),emissiveIntensity:.25-d*.08,roughness:.5});for(let M=0;M<h;M++){let S=M/h*It+d*.2,w=.85+d*.28+_()*.2;if(d===0&&Math.abs(Math.sin(S)+.95)<.25)continue;let v=Q(Math.cos(S),Math.sin(S),-.25-d*.4).normalize(),b=k(new it(.2+d*.03,w,4),y,e);b.geometry.translate(0,w/2,0),b.position.set(Math.cos(S)*(.8-d*.04),Math.sin(S)*(.74-d*.04),.3-d*.38),hr(b,v),g.push({cone:b,i:M,k:d})}}let c={jaw:.08,eye:1,mane:1,disc:0};return{g:i,u:e,st:c,mouth:Q(0,-.34,.8),tick(d){o.rotation.x=c.jaw*.95,f.uniforms.uTime.value=d,f.uniforms.uK.value=c.disc,u.visible=c.jaw>.25,p.scale.setScalar(.01+c.disc*.8),l.forEach(h=>h.scale.y=.075*c.eye),a.color.copy(Ot("#d8ff3a",.5+2.1*c.eye)),g.forEach(({cone:h,i:m,k:y})=>h.scale.set(1,c.mane*(1+.07*Math.sin(d*2.4+m*1.7+y)),1))}}}function ff(){let i=new Ce,e=new Ce;i.add(e);let t=Fe(15328472,{roughness:.55}),n=Fe(13221812),s=Fe(14198944,{side:pt}),r=Fe(14725184,{metalness:.75,roughness:.3,emissive:6964230,emissiveIntensity:.8});k(new Wt(1,2),t,e).scale.set(1,1.1,.95);let a=[],l=lt("#ff4a2a",2.5);for(let c of[1,-1]){k(new Ve(.55,8,6),t,e,.36*c,.66,.14);let d=new Ce;d.position.set(.82*c,.25,-.1),e.add(d),k(new Ve(.95,9,7),n,d,.82*c,-.1,0).scale.set(1,1.22,.1),k(new Ve(.7,9,7),s,d,.82*c,-.12,.08).scale.set(1,1.2,.06),a.push({ep:d,s:c}),k(Ci([Q(.42*c,-.55,.6),Q(.62*c,-1.25,1.35),Q(.52*c,-1.25,2.1),Q(.34*c,-.55,2.6)],.15,.02,20,7),Fe(16776176,{emissive:2762784}),e),k(new Pt(.16,.04,5,10),r,e,.47*c,-.72,.78).rotation.set(1,0,.2*c),k(new Ve(.06,6,5),l,e,.5*c,.16,.82),k(new Ve(.11,6,5),Fe(3813424),e,.5*c,.16,.77)}k(new it(.34,.6,3),r,e,0,.6,.86).rotation.set(Math.PI+.35,Math.PI,0),k(new Ve(.08,6,5),lt("#ff2a3a",2.5),e,0,.7,.95);let o=[],u=e,f=16,x=.2;for(let c=0;c<f;c++){let d=new Ce;c===0?d.position.set(0,-.3,.86):d.position.y=-x,u.add(d);let h=.3-c*.012,m=.3-(c+1)*.012;k(new ot(h,m,x*1.15,8),c%2?t:n,d,0,-x/2,0),o.push(d),u=d}let p=u;k(new Pt(.12,.03,5,12),lt("#7ff3ff",1.6),p,0,-x,0).rotation.x=Math.PI/2;let g=k(new it(.55,1,16,1,!0),ur("#7ff3ff",1,1.5),p,0,-x,0);g.geometry.translate(0,-.5,0);let _={curl:.16,reach:0,beam:0,beamLen:3};return{g:i,u:e,st:_,tip:p,tick(c){o.forEach((d,h)=>{let m=h===0?-.25:0,y=_.curl*(.4+h/f)+Math.sin(c*1.3-h*.4)*.03;d.rotation.x=m+y*(1-_.reach)-_.reach*(h<6?.2:.02),d.rotation.z=Math.sin(c*.9-h*.35)*.03}),a.forEach(({ep:d,s:h})=>d.rotation.y=h*(-.25+Math.sin(c*1.4)*.22)),g.visible=_.beam>.01,g.scale.set(_.beamLen*.5,_.beamLen,_.beamLen*.5),g.material.uniforms.uK.value=.9*_.beam*(.85+.15*Math.sin(c*30))}}}function pf(){let i=new Ce,e=Fe(14263584,{metalness:.65,roughness:.35,emissive:8014341,emissiveIntensity:.55}),t=Fe(10119188,{metalness:.6,roughness:.4,emissive:4860419,emissiveIntensity:.5,side:pt}),n=Fe(16765514,{metalness:.5,roughness:.3,emissive:16752656,emissiveIntensity:.85,side:pt}),s=Fe(2759690,{metalness:.4});k(new Wt(1,2),e,i).scale.set(2.2,2,6),k(new Wt(1,1),e,i,0,1,4.6).scale.set(1.5,1.6,2.4);let r=new Ce;r.position.set(0,1.9,6.6),i.add(r),k(new Wt(1.5,1),e,r);let a=k(new it(.8,3,5),s,r,0,-.25,2.2);a.rotation.x=Math.PI/2+.12,k(new it(.35,1.1,4),s,r,0,-1,3.3).rotation.x=Math.PI;for(let p of[1,-1])k(new Ve(.2,6,5),lt("#ff3a2a",3),r,.95*p,.4,1),k(new St(.7,.16,.5),s,r,.95*p,.65,1).rotation.z=.35*p;for(let p=0;p<5;p++)hr(k(new it(.22,2.6-Math.abs(p-2)*.4,4),n,r,(p-2)*.45,1.5,-.9),Q((p-2)*.15,.55,-.8));let l=(p,g,_)=>{let c=new it(g,p,4);c.translate(0,p/2,0),c.scale(1,1,.07);let d=new kt(c,_);d.rotation.x=-Math.PI/2;let h=new Ce;return h.add(d),h},o=[];for(let p of[1,-1]){let g=new Ce;g.position.set(1.6*p,1,1.5),i.add(g);let _=new Ce;g.add(_),k(new ot(.5,.36,13.5,6),e,_,6.75*p,0,0).rotation.z=Math.PI/2*p;for(let d=0;d<9;d++){let h=l(9+d*.9,1.25,t);h.position.set((1.2+d*1.45)*p,-.05,-.2),h.rotation.y=-p*(.05+d*.03),_.add(h);let m=l(4.5+d*.4,1.1,e);m.position.set((1.2+d*1.45)*p,.22,.1),m.rotation.y=-p*(.05+d*.03),_.add(m)}let c=new Ce;c.position.set(13.5*p,0,0),_.add(c),k(new ot(.34,.14,14,6),e,c,7*p,0,0).rotation.z=Math.PI/2*p;for(let d=0;d<11;d++){let h=l(14+d*1.1-Math.max(0,d-7)*1.6,1.35,n);h.position.set((.5+d*1.35)*p,-.05,-.2),h.rotation.y=-p*(.3+d*.11),c.add(h);let m=l(6+d*.3,1.1,e);m.position.set((.5+d*1.35)*p,.22,.1),m.rotation.y=-p*(.3+d*.1),c.add(m)}o.push({inner:_,outer:c,s:p})}for(let p=0;p<9;p++){let g=l(13+(4-Math.abs(p-4))*1.2,1.3,p%2?n:t);g.position.set((p-4)*.3,.1,-5),g.rotation.y=(p-4)*.13,i.add(g)}let u=[];for(let p of[1,-1]){let g=new Ce;g.position.set(1.1*p,-1.4,.4),i.add(g),k(new ot(.5,.28,2.2,6),e,g,0,-1.1,0);let _=new Ce;_.position.y=-2.2,g.add(_);for(let[c,d]of[[0,1.9],[.7,1.7],[-.7,1.7],[Math.PI,1.3]]){let h=k(new it(.2,d,4),s,_,Math.sin(c)*d*.42,-.35,Math.cos(c)*d*.42);hr(h,Q(Math.sin(c),-.75,Math.cos(c)))}u.push(g)}let f=un("#ffb030",.2,60,i,0,1,0),x={phase:0,amp:.35,fold:0,talon:0,lift:.12};return{g:i,head:r,st:x,tick(){let p=x.fold;for(let{inner:g,outer:_,s:c}of o)g.rotation.z=c*((x.lift+x.amp*Math.sin(x.phase))*(1-p)-.25*p),_.rotation.z=c*(x.amp*.9*Math.sin(x.phase-1)*(1-p)),g.rotation.y=c*p*1.15,_.rotation.y=c*p*1.1;u.forEach(g=>g.rotation.x=-.5+x.talon*1.1),f.scale.setScalar(60*(1-p*.5))}}}function mf(){let i=new Ce,e=new Ys({color:Ot("#8fe9ff",1.6),transparent:!0,blending:Ut,depthWrite:!1}),t=(r,a,l,o,u=0)=>{let f=new ss(new Yr(r),e);return f.position.set(a,l,o),f.rotation.x=u,i.add(f),f};t(new Wt(.26,1),0,.3,0),t(new ot(.16,.2,.14,8),0,.62,0),t(new ot(.34,.34,.02,10),0,.54,0),t(new it(.15,.75,6),0,-.2,.14,Math.PI),t(new it(.6,1,8,2),0,-.6,0);let n=k(new it(.7,1.9,16,1,!0),cr("#58c8ff",.16),i,0,-.25,0),s={on:1};return{g:i,st:s,tick(r){let a=.55+.45*Math.sin(Math.floor(r*22)*12.9898)**2;e.opacity=s.on*a,n.material.color.copy(Ot("#58c8ff",.16*s.on*a)),i.scale.set(1+(1-s.on)*1.5,Math.max(.001,s.on),1),i.position.x+=Math.floor(r*9)%5===0?.03:0}}}var gs={A:Q(0,110,470),SHIP0:Q(0,100,900),WM:Q(0,112,520),W2:Q(0,138,520),LION0:Q(-78,104,440),ELE0:Q(78,104,440),PENG0:Q(0,187,374),LC:Q(0,108,455),VIN:Q(6e3,0,0),BELLY:Q(-6e3,0,0),PLANET:Q(5200,600,-5200),GRIEF:Q(4930,555,-4300),LING:Q(0,7e3,0),HAND:Q(-7e3,0,3e3)};function gf(i){let e={groups:{}},t=(a,l,o=l.g)=>(e[a]=l,e.groups[a]=o,i.add(o),l);e.stars=qd(),e.sky=Yd(),i.add(e.stars,e.sky),t("speed",{g:Zd()}),t("ridge",Jd()),t("planet",$d()).g.position.copy(gs.PLANET),t("ling",Kd()).g.position.copy(gs.LING),t("hand",jd()).g.position.copy(gs.HAND),t("vin",ef()).g.position.copy(gs.VIN),t("belly",tf()).g.position.copy(gs.BELLY),t("vase",Qd()),t("slab",{g:nf()}),t("ship",af()),t("pod",of()),t("wk",lf()),t("cloud",cf()),t("imps",uf(220)),t("xzf",Th(!1)),t("fake",Th(!0)),t("lion",df()),t("ele",ff()),t("peng",pf()),t("holo",mf()),t("lotusA",{g:Kl(26,4892904,10477823,1.3)}),t("lotusB",{g:Kl(26,16052454,16771504,1.2)});let n=e.fx={};n.gold=new Zn(320,{color:"#ffd070",k:2.2,size:.12,seed:1}),n.flower=new Zn(2600,{color:"#ffffff",k:1.5,size:.6,flower:!0,seed:2}),n.red=[0,1,2].map(a=>new Zn(240,{color:"#ff7a2a",k:2.4,size:.5,seed:10+a})),n.suck=[0,1].map(a=>new Zn(520,{color:"#9fe2ff",k:1,size:.45,seed:20+a})),n.rock=[0,1,2].map(a=>new Zn(260,{color:"#d8cdb4",k:1.3,size:1.6,seed:30+a})),n.blue=new Zn(320,{color:"#8fd0ff",k:2.4,size:1.2,seed:40}),n.white=new Zn(320,{color:"#fff6e0",k:2.4,size:1.2,seed:41});for(let a of[n.gold,n.flower,...n.red,...n.suck,...n.rock,n.blue,n.white])i.add(a.obj);n.shards=new Jl(110,new Qe({vertexShader:`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix*w; vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),1.5);
        vec3 c = mix(vec3(.05,.3,.95), vec3(1.05,.34,.04), step(0., sin(vW.x*.35+vW.y*.2)));
        gl_FragColor = vec4(c*(.25+f*1.6),1.); }`,side:pt})),i.add(n.shards.mesh),n.shell=k(new Ve(1,32,20),dr("#ffffff",{base:.25,rim:1.2,pow:1.5,additive:!0}),i);let s=new ot(1,1,1,32,1,!0);s.translate(0,.5,0),n.shaft=k(s,ur("#ffcf70",.5,2),i),n.haloRing=k(new Pt(34,.9,6,64),lt("#ffd070",2.4),i),n.haloRing.rotation.x=Math.PI/2,n.tear=un("#bfe6ff",1.6,.3,i),n.all=[n.shell,n.shaft,n.haloRing,n.tear],e.hemi=new jr(10135807,2757640,.4),e.key=new er(16773596,1.9),e.rim=new er(16738874,1.6),e.pl1=new Qs(16777215,0,0,2),e.pl2=new Qs(16777215,0,0,2),i.add(e.hemi,e.key,e.key.target,e.rim,e.rim.target,e.pl1,e.pl2);let r=[e.ridge,e.planet,e.ling,e.vin,e.belly,e.vase,e.ship,e.wk,e.cloud,e.xzf,e.fake,e.lion,e.ele,e.peng,e.holo];return e.reset=a=>{for(let l in e.groups){let o=e.groups[l];o.visible=!1,l!=="ridge"&&l!=="planet"&&l!=="ling"&&l!=="hand"&&l!=="vin"&&l!=="belly"&&(o.position.set(0,0,0),o.rotation.set(0,0,0),o.scale.setScalar(1))}e.lion.g.scale.setScalar(22),e.ele.g.scale.setScalar(20),Object.assign(e.ship.st,{thrust:.3,eye:1}),Object.assign(e.wk.st,{eye:0,hairs:0,wind:1}),e.wk.pose($e.stand),e.cloud.st.trail=0,Object.assign(e.lion.st,{jaw:.08,eye:1,mane:1,disc:0}),Object.assign(e.ele.st,{curl:.16,reach:0,beam:0,beamLen:3}),Object.assign(e.peng.st,{phase:a*1.3,amp:.1,fold:0,talon:0,lift:.12}),e.peng.head.rotation.set(0,0,0),Object.assign(e.xzf.st,{lamp:1,clap:0}),e.fake.st.lamp=1,e.holo.st.on=1,e.vase.mat.uniforms.uCrack.value=0,e.vase.beam.visible=!1,e.vin.flames.mat.uniforms.uLevel.value=0,e.vin.wallMat.uniforms.uGlow.value=0,e.vin.drill.visible=!1,e.vin.ray.visible=!1,e.vin.sparks.obj.visible=!1,e.belly.caveMat.uniforms.uHit.value=0,e.ling.halo.material.uniforms.uK.value=1.5;for(let l of[n.gold,n.flower,...n.red,...n.suck,...n.rock,n.blue,n.white])l.obj.visible=!1;n.shards.mesh.visible=!1;for(let l of n.all)l.visible=!1;n.haloRing.scale.setScalar(1),e.groups.speed.material.uniforms.uAlpha.value=0,e.pl1.intensity=0,e.pl2.intensity=0},e.tick=a=>{for(let l of r)l.tick(a);e.stars.material.uniforms.uTime.value=a,e.groups.speed.material.uniforms.uTime.value=a},e}var g_="\u592A\u7A7A\u897F\u6E38\u8BB0",x_="\u5E08\u9A7C\u5CAD\u4E4B\u6218",pr=[{no:"\u5E8F\u5E55",title:"\u65E0\u661F\u4E4B\u591C"},{no:"\u7B2C\u4E00\u5E55",title:"\u5C0F\u94BB\u98CE"},{no:"\u7B2C\u4E8C\u5E55",title:"\u9634\u9633\u4E8C\u6C14\u74F6"},{no:"\u7B2C\u4E09\u5E55",title:"\u72EE\u8179"},{no:"\u7B2C\u56DB\u5E55",title:"\u5927\u9E4F"},{no:"\u7B2C\u4E94\u5E55",title:"\u7075\u5C71"},{no:"\u5C3E\u58F0",title:"\u516B\u4E07\u5149\u5E74"}],Rh=[["\u5B59\u609F\u7A7A","\u53D6\u7ECF\u8230\u300C\u767D\u9F99\u53F7\u300D\u7684\u62A4\u6CD5\u3002\u706B\u773C\u91D1\u775B\uFF0C\u4E00\u6839\u91D1\u7B8D\u68D2\uFF0C\u4E00\u6735\u7B4B\u6597\u4E91\u3002"],["\u5510\u50E7","\u53D6\u7ECF\u4EBA\uFF0C\u5C45\u4E8E\u8230\u80CC\u7684\u7985\u8231\u3002"],["\u516B\u6212\u3001\u6C99\u50E7","\u53EA\u95FB\u5176\u58F0\uFF0C\u5728\u8230\u6865\u901A\u8BAF\u91CC\u3002"],["\u592A\u767D\u91D1\u661F","\u5929\u5EAD\u4FE1\u4F7F\uFF0C\u4EE5\u5168\u606F\u5F71\u50CF\u73B0\u8EAB\u3002"],["\u5C0F\u94BB\u98CE","\u5DE1\u5C71\u5C0F\u5996\uFF0C\u6572\u6886\u5B50\u7684\u90A3\u4E00\u8258\u5DE1\u903B\u8247\u3002"],["\u9752\u72EE","\u5927\u9B54\u5934\u3002\u4E00\u5F20\u53E3\u662F\u4E00\u5EA7\u5F15\u529B\u9631\u3002\u6587\u6B8A\u83E9\u8428\u7684\u5750\u9A91\u3002"],["\u767D\u8C61","\u4E8C\u9B54\u5934\u3002\u957F\u9F3B\u662F\u4E00\u6761\u7275\u5F15\u5149\u675F\u3002\u666E\u8D24\u83E9\u8428\u7684\u5750\u9A91\u3002"],["\u5927\u9E4F","\u4E09\u9B54\u5934\u3002\u53CC\u7FC5\u4E00\u632F\u4E5D\u4E07\u91CC\u3002\u5982\u6765\u7684\u5A18\u8205\u3002"],["\u5982\u6765","\u7075\u5C71\u4E4B\u4E3B\u3002"]],Le=(i,e,t,n)=>({at:i,dur:e,who:t,text:n}),gn=[{id:"0-1",act:0,dur:6,size:"\u5927\u8FDC\u666F",mood:"void",desc:"\u9ED1\u573A\u3002\u66F2\u7387\u822A\u9053\u7684\u661F\u5149\u88AB\u62C9\u6210\u957F\u7EBF\uFF0C\u9AA4\u7136\u6536\u675F\u3002\u53D6\u7ECF\u8230\u300C\u767D\u9F99\u53F7\u300D\u8DC3\u51FA\u822A\u9053\uFF0C\u9F99\u9996\u7834\u5F00\u771F\u7A7A\uFF0C\u51CF\u901F\u60AC\u505C\u3002",lines:[Le(1.2,4.2,"","\u53D6\u7ECF\u8DEF\u4E0A\u7B2C\u5341\u56DB\u5E74\u3002\u767D\u9F99\u53F7\u9A76\u5165\u4E00\u7247\u6CA1\u6709\u661F\u661F\u7684\u7A7A\u57DF\u3002")],sfx:[[.1,"whoosh"],[.5,"boom"]]},{id:"0-2",act:0,dur:5,size:"\u8FC7\u80A9",mood:"void",desc:"\u609F\u7A7A\u7ACB\u5728\u9F99\u9996\uFF0C\u62AB\u98CE\u730E\u730E\u3002\u8D8A\u8FC7\u4ED6\u7684\u80A9\u5934\u671B\u53BB\uFF0C\u524D\u65B9\u4E00\u7247\u6F06\u9ED1\uFF0C\u4E00\u9897\u661F\u4E5F\u6CA1\u6709\u3002",lines:[Le(.6,3.8,"\u516B\u6212","\u7334\u54E5\uFF0C\u524D\u5934\u600E\u4E48\u4E00\u9897\u661F\u90FD\u6CA1\u6709\uFF1F")]},{id:"0-3",act:0,dur:5,size:"\u7279\u5199",mood:"void",desc:"\u609F\u7A7A\u7684\u8138\u3002\u77B3\u5B54\u91CC\u71C3\u8D77\u4E24\u70B9\u91D1\u706B\uFF1A\u706B\u773C\u91D1\u775B\u3002",lines:[Le(.5,1.9,"\u609F\u7A7A","\u4E0D\u662F\u6CA1\u6709\u661F\u3002"),Le(2.6,2.2,"\u609F\u7A7A","\u662F\u88AB\u9AA8\u5934\u6321\u4F4F\u4E86\u3002")],sfx:[[1.4,"shimmer"]]},{id:"0-4",act:0,dur:7,size:"\u5927\u5168\u666F",mood:"ridge",place:"\u5E08\u9A7C\u5CAD",desc:"\u91D1\u5149\u4E00\u95EA\uFF0C\u9ED1\u6697\u663E\u5F62\uFF1A\u788E\u8230\u3001\u6B96\u6C11\u8231\u3001\u5DE8\u517D\u7684\u808B\u9AA8\uFF0C\u5806\u6210\u4E00\u9053\u5C71\u5CAD\uFF0C\u7ED5\u7740\u4E00\u9897\u6B7B\u53BB\u7684\u8910\u77EE\u661F\u7F13\u7F13\u65CB\u8F6C\u3002\u767D\u9F99\u53F7\u5728\u5B83\u9762\u524D\u50CF\u4E00\u7C92\u7C73\u3002",lines:[Le(2,4.4,"","\u65E0\u6570\u6587\u660E\u7684\u9057\u9AA8\uFF0C\u5806\u6210\u4E86\u516B\u767E\u91CC\u5E08\u9A7C\u5CAD\u3002")],sfx:[[0,"boom"],[.2,"bell"]]},{id:"0-5",act:0,dur:8,size:"\u4E2D\u666F",mood:"ridge",desc:"\u592A\u767D\u91D1\u661F\u7684\u5168\u606F\u5F71\u50CF\u5728\u9F99\u9996\u95EA\u70C1\u3001\u7184\u706D\u3002\u609F\u7A7A\u4ECE\u8033\u540E\u62BD\u51FA\u91D1\u7B8D\u68D2\uFF0C\u8FCE\u98CE\u4E00\u6643\u3002",lines:[Le(.4,3.4,"\u592A\u767D\u91D1\u661F","\u4E09\u4E2A\u9B54\u5934\uFF0C\u56DB\u4E07\u516B\u5343\u5C0F\u5996\u3002\u5927\u5723\uFF0C\u7ED5\u8DEF\u5427\u3002"),Le(4.6,1,"\u609F\u7A7A","\u7ED5\u8DEF\uFF1F"),Le(5.7,2.2,"\u609F\u7A7A","\u4FFA\u8001\u5B59\u7684\u5B57\u5178\u91CC\uFF0C\u6CA1\u8FD9\u4E24\u4E2A\u5B57\u3002")],sfx:[[4,"zap"],[4.9,"shimmer"]]},{id:"1-1",act:1,dur:6,size:"\u5168\u666F",mood:"sneak",desc:"\u5CAD\u5916\u3002\u4E00\u961F\u5C0F\u5996\u5DE1\u903B\u8247\u4EAE\u7740\u7EA2\u706F\u7B3C\u5217\u961F\u800C\u8FC7\u3002\u961F\u5C3E\u90A3\u8258\u6572\u7740\u6886\u5B50\uFF1A\u5C0F\u94BB\u98CE\u3002",lines:[Le(2.6,3.2,"\u5C0F\u94BB\u98CE","\u5927\u738B\u53EB\u6211\u6765\u5DE1\u5C71\uFF0C\u5DE1\u5B8C\u5357\u5C71\u5DE1\u5317\u5C71\u2014\u2014")]},{id:"1-2",act:1,dur:5,size:"\u4E2D\u666F",mood:"sneak",desc:"\u609F\u7A7A\u8E0F\u4E91\u5C3E\u968F\u3002\u637B\u8BC0\uFF0C\u91D1\u5149\u4E00\u95EA\uFF0C\u53D8\u6210\u4E00\u8258\u4E00\u6A21\u4E00\u6837\u7684\u5DE1\u903B\u8247\u3002\u53EA\u662F\u8247\u5C3E\u591A\u51FA\u4E00\u6761\u6536\u4E0D\u4F4F\u7684\u7334\u5C3E\u5DF4\u3002",lines:[Le(1.3,1,"\u609F\u7A7A","\u53D8\uFF01")],sfx:[[2,"shimmer"]]},{id:"1-3",act:1,dur:5,size:"\u4E2D\u8FD1\u666F",mood:"sneak",desc:"\u4E24\u8247\u5E76\u884C\u3002\u5047\u5DE1\u903B\u8247\u51D1\u8FD1\u5C0F\u94BB\u98CE\u5957\u8BDD\u3002",lines:[Le(.2,2.5,"\u609F\u7A7A","\u5144\u5F1F\uFF0C\u6211\u65B0\u6765\u7684\u3002\u4E09\u4F4D\u5927\u738B\u90FD\u4EC0\u4E48\u672C\u4E8B\uFF1F"),Le(2.9,2,"\u5C0F\u94BB\u98CE","\u8FD9\u4F60\u90FD\u4E0D\u77E5\u9053\uFF1F\u542C\u597D\u4E86\uFF01")]},{id:"1-4",act:1,dur:5.5,size:"\u5168\u666F",mood:"intel",intel:{name:"\u9752\u72EE",rank:"\u5927\u9B54\u5934",text:"\u4E00\u5F20\u53E3\uFF0C\u5C31\u662F\u4E00\u5EA7\u5F15\u529B\u9631\u3002\u5F53\u5E74\u4E00\u53E3\u541E\u4E86\u5341\u4E07\u5929\u5175\u7684\u8230\u961F\u3002",level:4},desc:"\u3010\u60C5\u62A5\xB7\u9752\u72EE\u3011\u9752\u72EE\u5F20\u53E3\u3002\u53E3\u4E2D\u6CA1\u6709\u5589\u5499\uFF0C\u53EA\u6709\u4E00\u5EA7\u65CB\u8F6C\u7684\u5F15\u529B\u9631\uFF0C\u56DB\u5468\u7684\u6B8B\u9AB8\u88AB\u4E00\u53E3\u5438\u5C3D\u3002",lines:[Le(.3,5,"\u5C0F\u94BB\u98CE","\u5927\u5927\u738B\u9752\u72EE\uFF0C\u4E00\u5F20\u53E3\u5C31\u662F\u4E00\u5EA7\u5F15\u529B\u9631\uFF0C\u4E00\u53E3\u541E\u8FC7\u5341\u4E07\u5929\u5175\u3002")],sfx:[[1,"roar"]]},{id:"1-5",act:1,dur:5.5,size:"\u5168\u666F",mood:"intel",intel:{name:"\u767D\u8C61",rank:"\u4E8C\u9B54\u5934",text:"\u957F\u9F3B\u662F\u4E00\u6761\u7275\u5F15\u5149\u675F\u3002\u5377\u4F4F\u4E86\uFF0C\u4FBF\u6323\u4E0D\u8131\u3002",level:4},desc:"\u3010\u60C5\u62A5\xB7\u767D\u8C61\u3011\u767D\u8C61\u7529\u5F00\u957F\u9F3B\uFF0C\u4E00\u9053\u7275\u5F15\u5149\u675F\u626B\u8FC7\uFF0C\u5377\u4F4F\u4E00\u5757\u8230\u58F3\uFF0C\u62D6\u5230\u773C\u524D\u3002",lines:[Le(.3,5,"\u5C0F\u94BB\u98CE","\u4E8C\u5927\u738B\u767D\u8C61\uFF0C\u9F3B\u5B50\u662F\u4E00\u6761\u7275\u5F15\u5149\u675F\uFF0C\u5377\u4F4F\u4E86\u5C31\u522B\u60F3\u6323\u5F00\u3002")],sfx:[[1.6,"beam"]]},{id:"1-6",act:1,dur:5.5,size:"\u5168\u666F",mood:"intel",intel:{name:"\u5927\u9E4F",rank:"\u4E09\u9B54\u5934",text:"\u53CC\u7FC5\u4E00\u632F\u4E5D\u4E07\u91CC\u3002\u6BD4\u7B4B\u6597\u4E91\u8FD8\u5FEB\u3002",level:5},desc:"\u3010\u60C5\u62A5\xB7\u5927\u9E4F\u3011\u5927\u9E4F\u7ACB\u5728\u9AA8\u5CF0\u9876\u7AEF\uFF0C\u7F13\u7F13\u5F20\u5F00\u91D1\u7FC5\uFF0C\u53EA\u4E00\u6247\uFF0C\u91D1\u7FBD\u5982\u96E8\u3002",lines:[Le(.3,5,"\u5C0F\u94BB\u98CE","\u4E09\u5927\u738B\u5927\u9E4F\uFF0C\u53CC\u7FC5\u4E00\u632F\u4E5D\u4E07\u91CC\uFF0C\u6BD4\u5B59\u609F\u7A7A\u7684\u7B4B\u6597\u4E91\u8FD8\u5FEB\u3002")],sfx:[[2.9,"whoosh"]]},{id:"1-7",act:1,dur:4.5,size:"\u4E2D\u666F",mood:"sneak",desc:"\u91D1\u5149\u518D\u95EA\uFF0C\u609F\u7A7A\u73B0\u51FA\u539F\u5F62\u3002\u91D1\u7B8D\u68D2\u8F7B\u8F7B\u4E00\u6572\uFF0C\u5C0F\u94BB\u98CE\u7684\u706F\u7B3C\u706D\u4E86\uFF0C\u6253\u7740\u65CB\u513F\u98D8\u8FDC\u3002",lines:[Le(2.6,1.6,"\u609F\u7A7A","\u591A\u8C22\u3002")],sfx:[[.7,"shimmer"],[1.75,"bonk"]]},{id:"2-1",act:2,dur:6,size:"\u8DDF\u62CD",mood:"battle",desc:"\u609F\u7A7A\u9A7E\u7B4B\u6597\u4E91\u76F4\u6251\u5C71\u95E8\u3002\u5DE8\u517D\u9885\u9AA8\u4E4B\u524D\uFF0C\u4E09\u9B54\u73B0\u8EAB\uFF1A\u9752\u72EE\u5C45\u5DE6\uFF0C\u767D\u8C61\u5C45\u53F3\uFF0C\u5927\u9E4F\u8E1E\u4E8E\u9AA8\u5CF0\u3002",lines:[Le(2,3.6,"\u609F\u7A7A","\u4E09\u4E2A\u5996\u602A\u542C\u7740\uFF0C\u4F60\u5B59\u5916\u516C\u6765\u4E86\uFF01")],sfx:[[.1,"whoosh"]]},{id:"2-2",act:2,dur:6,size:"\u73AF\u7ED5",mood:"battle",desc:"\u56DB\u4E07\u516B\u5343\u5C0F\u5996\u8702\u62E5\u800C\u4E0A\u3002\u91D1\u7B8D\u68D2\u5316\u4F5C\u4E2D\u5B50\u661F\u94C1\u67F1\uFF0C\u6A2A\u626B\u4E09\u5708\uFF0C\u7EA2\u706F\u7B3C\u6210\u7247\u7184\u706D\u3002",lines:[],sfx:[[1.2,"boom"],[2.7,"boom"],[4.1,"boom"]]},{id:"2-3",act:2,dur:6,size:"\u4EF0\u62CD",mood:"battle",desc:"\u5927\u9E4F\u817E\u7A7A\uFF0C\u722A\u4E2D\u629B\u51FA\u4E00\u53EA\u5B9D\u74F6\u3002\u74F6\u5B50\u8FCE\u98CE\u66B4\u6DA8\uFF0C\u74F6\u53E3\u5012\u6263\uFF0C\u4E00\u9053\u5149\u67F1\u628A\u609F\u7A7A\u5438\u4E86\u8FDB\u53BB\u3002",lines:[Le(.5,2.4,"\u5927\u9E4F","\u7334\u5B50\uFF0C\u8BF7\u5165\u74F6\u3002")],sfx:[[2.6,"beam"],[5,"whoosh"]]},{id:"2-4",act:2,dur:7,size:"\u4FEF\u62CD",mood:"trapped",desc:"\u74F6\u5185\u3002\u65E0\u58F0\uFF0C\u65E0\u5149\u3002\u609F\u7A7A\u76D8\u817F\u5750\u5728\u4E00\u5E45\u592A\u6781\u56FE\u4E0A\u3002",lines:[Le(.6,3,"","\u9634\u9633\u4E8C\u6C14\u74F6\uFF1A\u4E00\u5EA7\u6B63\u53CD\u7269\u8D28\u5BF9\u649E\u7684\u78C1\u7EA6\u675F\u56DA\u7B3C\u3002"),Le(3.9,2.9,"","\u74F6\u4E2D\u4EBA\u53EA\u8981\u5F00\u53E3\uFF0C\u56DB\u58C1\u4FBF\u71C3\u8D77\u6E6E\u706D\u4E4B\u706B\u3002")]},{id:"2-5",act:2,dur:5,size:"\u4E2D\u666F",mood:"trapped",desc:"\u609F\u7A7A\u504F\u8981\u5F00\u53E3\u3002\u8BDD\u97F3\u672A\u843D\uFF0C\u6A59\u706B\u4E0E\u9752\u706B\u81EA\u56DB\u58C1\u6D8C\u51FA\uFF0C\u70E7\u5230\u4E86\u811A\u8E1D\u3002",lines:[Le(.3,1.5,"\u609F\u7A7A","\u8FD9\u74F6\u5B50\u5012\u51C9\u5FEB\u2014\u2014"),Le(2.8,1.6,"\u609F\u7A7A","\u54CE\u54DF\uFF01")],sfx:[[1.8,"fire"]]},{id:"2-6",act:2,dur:6,size:"\u7279\u5199",mood:"trapped",desc:"\u609F\u7A7A\u4F38\u624B\u6478\u5411\u8111\u540E\u3002\u4E09\u6839\u6BEB\u6BDB\u4EAE\u4E86\u8D77\u6765\u3002",lines:[Le(.4,2.3,"","\u4ED6\u6478\u5230\u4E86\u8111\u540E\u4E09\u6839\u6551\u547D\u6BEB\u6BDB\u3002"),Le(2.9,2.8,"","\u89C2\u97F3\u5728\u86C7\u76D8\u661F\u7CFB\u6240\u8D60\uFF0C\u4ED6\u4ECE\u672A\u7528\u8FC7\u3002")],sfx:[[1,"shimmer"]]},{id:"2-7",act:2,dur:5.5,size:"\u8FD1\u666F",mood:"trapped",desc:"\u4E00\u6839\u5316\u94BB\uFF0C\u4E00\u6839\u5316\u5F13\uFF0C\u4E00\u6839\u5316\u5F26\u3002\u5F13\u94BB\u5728\u78C1\u58C1\u4E0A\u94BB\u51FA\u4E00\u4E2A\u9488\u5C16\u5927\u7684\u5B54\uFF0C\u4E00\u7EBF\u767D\u5149\u5C04\u4E86\u8FDB\u6765\u3002",lines:[Le(.3,3.4,"","\u4E00\u6839\u5316\u94BB\uFF0C\u4E00\u6839\u5316\u5F13\uFF0C\u4E00\u6839\u5316\u5F26\u3002")],sfx:[[1.6,"drill"],[3.5,"zap"]]},{id:"2-8",act:2,dur:5.5,size:"\u5168\u666F",mood:"silence",desc:"\u74F6\u5916\u3002\u74F6\u8EAB\u722C\u6EE1\u88C2\u7EB9\u3002\u7EA6\u675F\u573A\u5931\u8861\uFF0C\u74F6\u5B50\u70B8\u6210\u4E00\u6735\u65E0\u58F0\u7684\u767D\u82B1\u3002",lines:[Le(3.2,2.1,"","\u74F6\u5B50\u70B8\u6210\u4E00\u6735\u65E0\u58F0\u7684\u767D\u82B1\u3002")],sfx:[[3,"bell"]]},{id:"2-9",act:2,dur:4.5,size:"\u4EF0\u62CD",mood:"battle",desc:"\u609F\u7A7A\u7AD9\u5728\u6F2B\u5929\u788E\u7247\u4E2D\u95F4\uFF0C\u63B8\u4E86\u63B8\u864E\u76AE\u88D9\u4E0A\u7684\u7070\u3002",lines:[Le(.5,1.6,"\u609F\u7A7A","\u8FD8\u6709\u4EC0\u4E48\u5B9D\u8D1D\uFF1F"),Le(2.3,1.9,"\u609F\u7A7A","\u4E00\u5E76\u62FF\u51FA\u6765\uFF01")]},{id:"3-1",act:3,dur:6,size:"\u8FD1\u666F",mood:"battle",desc:"\u9752\u72EE\u5927\u6012\uFF0C\u9B03\u6BDB\u5012\u7AD6\uFF0C\u5DE8\u53E3\u5F20\u5230\u6781\u9650\u3002\u5F15\u529B\u9631\u5168\u5F00\uFF0C\u661F\u5149\u90FD\u88AB\u626F\u5F2F\u3002",lines:[Le(1.6,3.6,"\u9752\u72EE","\u6211\u4E00\u53E3\u541E\u4E86\u4F60\uFF01")],sfx:[[.2,"roar"]]},{id:"3-2",act:3,dur:6,size:"\u4FA7\u62CD",mood:"battle",desc:"\u609F\u7A7A\u88AB\u5F15\u529B\u626F\u5F97\u8FDE\u7FFB\u8DDF\u5934\u3002\u5FFD\u7136\u8EAB\u5B50\u4E00\u633A\uFF0C\u81EA\u5DF1\u671D\u90A3\u5F20\u5DE8\u53E3\u624E\u4E86\u8FDB\u53BB\u3002\u4E8B\u4EF6\u89C6\u754C\u5408\u62E2\u3002",lines:[Le(2.6,1.9,"\u609F\u7A7A","\u6B63\u60F3\u8FDB\u53BB\u77A7\u77A7\uFF01")],sfx:[[.2,"whoosh"],[4.85,"boom"]]},{id:"3-3",act:3,dur:6.5,size:"\u4E2D\u666F",mood:"comic",desc:"\u767D\u9F99\u53F7\u3002\u8230\u6865\u7684\u706F\u614C\u4E71\u5730\u95EA\u3002",lines:[Le(.3,3,"\u516B\u6212","\u5E08\u7236\uFF01\u7334\u54E5\u6CA1\u4E86\uFF01\u54B1\u4EEC\u5206\u884C\u674E\u5427\u2014\u2014"),Le(3.6,2.6,"\u6C99\u50E7","\u4E8C\u5E08\u5144\uFF0C\u522B\u54ED\u3002\u4F60\u542C\u3002")]},{id:"3-4",act:3,dur:8,size:"\u5168\u666F\u63A8\u4E2D\u666F",mood:"comic",desc:"\u72EE\u8179\u4E4B\u5185\uFF0C\u522B\u6709\u6D1E\u5929\u3002\u808B\u9AA8\u5982\u6881\uFF0C\u5FC3\u810F\u5982\u706F\u3002\u609F\u7A7A\u652F\u8D77\u4E00\u53E3\u9505\uFF0C\u62FF\u7F29\u5C0F\u7684\u91D1\u7B8D\u68D2\u6405\u7740\u6C64\u3002",lines:[Le(.6,3.3,"\u609F\u7A7A","\u8FD9\u809A\u5B50\u91CC\u5012\u5BBD\u655E\u3002\u4FFA\u8001\u5B59\u6253\u7B97\u5728\u6B64\u8FC7\u51AC\u3002"),Le(4.3,3.3,"\u609F\u7A7A","\u652F\u53E3\u9505\uFF0C\u628A\u4F60\u7684\u5FC3\u809D\u80BA\u7096\u4E00\u7096\u3002")]},{id:"3-5",act:3,dur:4,size:"\u5168\u666F",mood:"comic",desc:"\u609F\u7A7A\u7FFB\u7B4B\u6597\u3001\u7AD6\u873B\u8713\uFF0C\u53C8\u628A\u91D1\u7B8D\u68D2\u4E00\u7AD6\uFF0C\u5F53\u6491\u6746\u9876\u4F4F\u4E86\u5929\u7075\u76D6\u3002",lines:[],sfx:[[2.05,"boom"]]},{id:"3-6",act:3,dur:4,size:"\u5168\u666F",mood:"comic",desc:"\u5CAD\u4E0A\u3002\u9752\u72EE\u75BC\u5F97\u6EE1\u5730\u6253\u6EDA\uFF0C\u649E\u788E\u4E86\u4E03\u9897\u5C0F\u884C\u661F\u3002",lines:[Le(.4,3.2,"\u9752\u72EE","\u75BC\uFF01\u75BC\u75BC\u75BC\u2014\u2014")],sfx:[[.7,"boom"],[1.9,"boom"],[3,"boom"]]},{id:"3-7",act:3,dur:6.5,size:"\u4E2D\u666F",mood:"comic",desc:"\u9752\u72EE\u8DB4\u4F0F\u5728\u5730\uFF0C\u4E56\u4E56\u5F20\u5634\u3002\u609F\u7A7A\u9A7E\u4E91\u800C\u51FA\uFF0C\u53C9\u8170\u7ACB\u5728\u5B83\u9F3B\u5C16\u524D\u3002",lines:[Le(2.6,3.6,"\u9752\u72EE","\u5927\u5723\u9976\u547D\uFF01\u6211\u62AC\u8F7F\uFF0C\u9001\u4F60\u5E08\u7236\u8FC7\u5CAD\uFF01")],sfx:[[1.1,"whoosh"]]},{id:"4-1",act:4,dur:5.5,size:"\u4EF0\u62CD",mood:"chase",desc:"\u9AA8\u5CF0\u4E4B\u5DC5\u3002\u5927\u9E4F\u51B7\u773C\u770B\u7740\u8DEA\u5730\u7684\u5144\u957F\uFF0C\u7F13\u7F13\u5F20\u5F00\u53CC\u7FC5\u3002",lines:[Le(1.6,3.2,"\u5927\u9E4F","\u5927\u54E5\u964D\u4E86\uFF0C\u6211\u53EF\u6CA1\u964D\u3002")]},{id:"4-2",act:4,dur:5,size:"\u8DDF\u62CD",mood:"chase",desc:"\u609F\u7A7A\u4E00\u4E2A\u7B4B\u6597\u7FFB\u4E0A\u4E91\u5934\uFF0C\u661F\u5149\u88AB\u62C9\u6210\u4E07\u9053\u957F\u7EBF\u3002",lines:[Le(1.7,2.8,"","\u4E00\u4E2A\u7B4B\u6597\uFF0C\u5341\u4E07\u516B\u5343\u91CC\u3002")],sfx:[[.9,"whoosh"]]},{id:"4-3",act:4,dur:6.5,size:"\u4E2D\u666F",mood:"chase",desc:"\u661F\u7CFB\u8FB9\u7F18\u3002\u609F\u7A7A\u6536\u4F4F\u4E91\u5934\uFF0C\u56DE\u5934\u4E00\u770B\uFF1A\u90A3\u53CC\u91D1\u7FC5\uFF0C\u5DF2\u7ECF\u906E\u4F4F\u4E86\u534A\u8FB9\u661F\u7A7A\u3002",lines:[Le(3.4,2.4,"\u609F\u7A7A","\u2026\u2026\u8FD9\u4E48\u5FEB\uFF1F")]},{id:"4-4",act:4,dur:8.5,size:"\u8FD1\u666F",mood:"chase",desc:"\u5927\u9E4F\u53EA\u6247\u4E86\u4E24\u4E0B\u7FC5\u8180\u3002\u4E00\u53EA\u5229\u722A\u4ECE\u80CC\u540E\u4F38\u6765\uFF0C\u6263\u4F4F\u4E86\u609F\u7A7A\u7684\u80A9\u8180\u3002",lines:[Le(5.6,1,"\u5927\u9E4F","\u7334\u5B50\u3002"),Le(6.7,1.7,"\u5927\u9E4F","\u8FD9\u5B87\u5B99\u91CC\uFF0C\u4F60\u5934\u4E00\u56DE\u8DD1\u4E0D\u8FC7\u522B\u4EBA\u5427\uFF1F")],sfx:[[.4,"whoosh"],[2.9,"whoosh"],[5.3,"boom"]]},{id:"4-5",act:4,dur:6,size:"\u5168\u666F",mood:"chase",desc:"\u5927\u9E4F\u7529\u5F00\u609F\u7A7A\uFF0C\u4FEF\u51B2\u767D\u9F99\u53F7\uFF0C\u4E00\u722A\u6293\u8D70\u4E86\u5510\u50E7\u7684\u7985\u8231\u3002",lines:[Le(2.9,2.4,"\u5510\u50E7","\u609F\u7A7A\u2014\u2014\uFF01")],sfx:[[1.4,"whoosh"],[2.6,"boom"]]},{id:"4-6",act:4,dur:7,size:"\u5927\u8FDC\u666F",mood:"grief",place:"\u72EE\u9A7C\u56FD",desc:"\u72EE\u9A7C\u56FD\u3002\u4E00\u9897\u88AB\u6574\u4E2A\u5403\u7A7A\u7684\u884C\u661F\uFF0C\u53EA\u5269\u4E00\u5C42\u5E03\u6EE1\u7A9F\u7ABF\u7684\u58F3\uFF0C\u91CC\u9762\u900F\u7740\u7EA2\u5149\u3002",lines:[Le(2.6,3.8,"","\u6EE1\u57CE\u7684\u5C45\u6C11\uFF0C\u90FD\u662F\u62AB\u7740\u4EBA\u76AE\u7684\u5996\u3002")],sfx:[[.2,"bell"]]},{id:"4-7",act:4,dur:9,size:"\u8FDC\u666F",mood:"grief",desc:"\u609F\u7A7A\u72EC\u81EA\u5750\u5728\u4E00\u5757\u6F02\u6D6E\u7684\u8230\u58F3\u4E0A\uFF0C\u62B1\u7740\u819D\uFF0C\u671B\u7740\u90A3\u9897\u661F\u7403\u3002\u4E00\u6EF4\u6CEA\u6D6E\u4E86\u8D77\u6765\u3002",lines:[Le(1.6,2.6,"","\u4ED6\u4E0D\u6015\u6253\u4E0D\u8FC7\u8C01\u3002"),Le(5,3.2,"","\u53EA\u6015\u5230\u5934\u6765\uFF0C\u62A4\u4E0D\u4F4F\u5E08\u7236\u3002")]},{id:"5-1",act:5,dur:5,size:"\u5168\u666F",mood:"rise",desc:"\u609F\u7A7A\u62AC\u624B\u62B9\u4E86\u628A\u8138\uFF0C\u7AD9\u8D77\u8EAB\uFF0C\u4E00\u4E2A\u7B4B\u6597\uFF0C\u5F84\u76F4\u649E\u8FDB\u5929\u9876\u7684\u91D1\u5149\u91CC\u3002",lines:[],sfx:[[2.8,"whoosh"],[4,"bell"]]},{id:"5-2",act:5,dur:7,size:"\u5927\u5168\u666F",mood:"lingshan",desc:"\u7075\u5C71\u3002\u4E91\u6D77\u4E4B\u4E0A\uFF0C\u4F5B\u5149\u5982\u8F6E\u3002\u609F\u7A7A\u5728\u4F5B\u524D\u53EA\u662F\u4E00\u7C92\u5FAE\u5C18\uFF0C\u55D3\u95E8\u5374\u4E0D\u5C0F\u3002",lines:[Le(2.6,4,"\u609F\u7A7A","\u5982\u6765\uFF01\u4F60\u5BB6\u4EB2\u621A\u5728\u5E08\u9A7C\u5CAD\u5403\u4EBA\uFF0C\u4F60\u7BA1\u662F\u4E0D\u7BA1\uFF01")],sfx:[[.1,"bell"]]},{id:"5-3",act:5,dur:7,size:"\u8FC7\u80A9",mood:"lingshan",desc:"\u8D8A\u8FC7\u609F\u7A7A\u7684\u80A9\u5934\uFF0C\u4EF0\u671B\u5982\u6765\u3002",lines:[Le(.5,3.4,"\u5982\u6765","\u90A3\u5927\u9E4F\uFF0C\u8BBA\u8D77\u6765\uFF0C\u8FD8\u662F\u6211\u7684\u5A18\u8205\u3002"),Le(4.4,2.2,"\u609F\u7A7A","\u597D\u54C7\uFF01\u539F\u6765\u662F\u4E00\u5BB6\u4EBA\uFF01")],sfx:[[.3,"bell"]]},{id:"5-4",act:5,dur:6,size:"\u5927\u5168\u666F",mood:"lingshan",desc:"\u4F5B\u5149\u81EA\u5929\u9876\u5782\u843D\uFF0C\u7167\u5F7B\u5E08\u9A7C\u5CAD\u3002\u56DB\u4E07\u516B\u5343\u5C0F\u5996\u4F5C\u9E1F\u517D\u6563\u3002",lines:[Le(1.2,4,"","\u4F5B\u7956\u6CA1\u6709\u5206\u8FA9\uFF0C\u4EB2\u81EA\u6765\u5230\u4E86\u5E08\u9A7C\u5CAD\u3002")],sfx:[[.1,"bell"]]},{id:"5-5",act:5,dur:7,size:"\u5168\u666F",mood:"lingshan",desc:"\u9752\u83B2\u4E0E\u767D\u83B2\u964D\u4E0B\u3002\u9752\u72EE\u3001\u767D\u8C61\u7F29\u4F5C\u4E24\u70B9\u5149\uFF0C\u5404\u5F52\u83B2\u53F0\u3002",lines:[Le(2,4.2,"","\u6587\u6B8A\u6536\u4E86\u9752\u72EE\uFF0C\u666E\u8D24\u6536\u4E86\u767D\u8C61\u3002")],sfx:[[3.3,"shimmer"],[4,"shimmer"]]},{id:"5-6",act:5,dur:6,size:"\u8FD1\u666F",mood:"chase",desc:"\u5927\u9E4F\u632F\u7FC5\u75BE\u98DE\uFF0C\u661F\u5149\u6210\u7EBF\u3002\u53EF\u5934\u9876\u90A3\u4E00\u5708\u4F5B\u5149\uFF0C\u600E\u4E48\u4E5F\u7529\u4E0D\u6389\u3002",lines:[Le(1,3.6,"\u5927\u9E4F","\u8BBA\u5FEB\uFF0C\u4E09\u754C\u4E4B\u5185\u8C01\u8FFD\u5F97\u4E0A\u6211\uFF01")],sfx:[[.1,"whoosh"]]},{id:"5-7",act:5,dur:7.5,size:"\u5927\u8FDC\u666F",mood:"lingshan",desc:"\u955C\u5934\u6025\u901F\u62C9\u8FDC\u3002\u5927\u9E4F\u98DE\u4E86\u90A3\u4E48\u4E45\uFF0C\u539F\u6765\u59CB\u7EC8\u5728\u4E00\u53EA\u5DE8\u638C\u7684\u4E0A\u7A7A\u3002",lines:[Le(2.6,4.2,"","\u4ED6\u8FD9\u4E00\u4E16\u98DE\u8FC7\u7684\u8DEF\uFF0C\u90FD\u5728\u5982\u6765\u7684\u638C\u5FC3\u91CC\u3002")],sfx:[[1,"bell"]]},{id:"5-8",act:5,dur:8,size:"\u5168\u666F",mood:"lingshan",desc:"\u7075\u5C71\u3002\u5927\u9E4F\u76D8\u65CB\u800C\u4E0B\uFF0C\u6536\u4E86\u53CC\u7FC5\uFF0C\u843D\u5728\u4F5B\u5149\u4E4B\u9876\u3002",lines:[Le(.5,4,"\u5982\u6765","\u8DDF\u6211\u56DE\u53BB\u3002\u56DB\u5927\u90E8\u6D32\u3001\u65E0\u91CF\u661F\u6D77\uFF0C\u5148\u796D\u4F60\u53E3\u3002"),Le(5.2,2.4,"","\u5927\u9E4F\u6536\u4E86\u7FC5\uFF0C\u505A\u4E86\u62A4\u6CD5\u3002")],sfx:[[.2,"bell"]]},{id:"6-1",act:6,dur:7.5,size:"\u8DDF\u62CD",mood:"home",desc:"\u7985\u8231\u5F52\u4F4D\u3002\u767D\u9F99\u53F7\u91CD\u65B0\u70B9\u706B\uFF0C\u7A7F\u8FC7\u7A7A\u8361\u8361\u7684\u5E08\u9A7C\u5CAD\u3002\u6B8B\u9AB8\u4ECD\u5728\u7F13\u7F13\u65CB\u8F6C\uFF0C\u53EA\u662F\u518D\u6CA1\u6709\u6886\u5B50\u58F0\u3002",lines:[Le(2.6,4.2,"","\u5E08\u9A7C\u5CAD\u4E0A\uFF0C\u518D\u6CA1\u6709\u6886\u5B50\u58F0\u3002")],sfx:[[2.2,"whoosh"]]},{id:"6-2",act:6,dur:5.5,size:"\u8FD1\u666F",mood:"home",desc:"\u609F\u7A7A\u6795\u7740\u80F3\u818A\u8EBA\u5728\u9F99\u9996\uFF0C\u8DF7\u7740\u4E8C\u90CE\u817F\u770B\u661F\u661F\u3002",lines:[Le(1,3.4,"\u516B\u6212","\u7334\u54E5\uFF0C\u4F60\u5F53\u65F6\u2026\u2026\u771F\u54ED\u5566\uFF1F")]},{id:"6-3",act:6,dur:6.5,size:"\u4E2D\u666F",mood:"home",desc:"\u91D1\u7B8D\u68D2\u5F80\u540E\u4E00\u4F38\uFF0C\u5728\u8230\u6865\u4E0A\u8F7B\u8F7B\u6572\u4E86\u4E00\u4E0B\u3002\u549A\u3002",lines:[Le(2,1.6,"\u609F\u7A7A","\u5446\u5B50\uFF0C\u770B\u8DEF\u3002"),Le(3.9,2.2,"\u609F\u7A7A","\u524D\u5934\u8FD8\u6709\u516B\u4E07\u5149\u5E74\u3002")],sfx:[[1.3,"bonk"]]},{id:"6-4",act:6,dur:10,size:"\u5927\u8FDC\u666F",mood:"home",end:!0,desc:"\u767D\u9F99\u53F7\u9A76\u5411\u661F\u6D77\u6DF1\u5904\uFF0C\u8D8A\u6765\u8D8A\u5C0F\uFF0C\u7EC8\u4E8E\u6210\u4E86\u7FA4\u661F\u91CC\u7684\u4E00\u9897\u3002",lines:[]}],Ah=0;for(let i of gn)i.start=Ah,Ah+=i.dur;var vn=Ah;pr.forEach((i,e)=>{let t=gn.filter(n=>n.act===e);i.start=t[0].start,i.end=t[t.length-1].start+t[t.length-1].dur,t[0].first=!0,t[t.length-1].last=!0});function xs(i){let e=0,t=gn.length-1;for(;e<t;){let n=e+t+1>>1;gn[n].start<=i?e=n:t=n-1}return gn[e]}var wh=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function xf(){let i=[`# ${g_} \xB7 ${x_}`,"",`> \u5206\u955C\u5267\u672C \xB7 \u4E00\u51FA\u4E03\u573A\uFF08\u5E8F\u5E55\u3001\u4E94\u5E55\u3001\u5C3E\u58F0\uFF09\xB7 ${gn.length} \u4E2A\u955C\u5934 \xB7 \u5168\u957F ${wh(vn)}`,"","## \u4EBA\u7269",""];for(let[e,t]of Rh)i.push(`- **${e}**\uFF1A${t}`);return pr.forEach((e,t)=>{i.push("",`## ${e.no} \xB7 ${e.title}`,"",`*${wh(e.start)} \u2013 ${wh(e.end)}*`,"");for(let n of gn.filter(s=>s.act===t)){i.push(`### \u955C ${n.id}\u3000${n.size}\u3000${n.dur} \u79D2`,"",n.desc,"");for(let s of n.lines)i.push(s.who?`> **${s.who}**\uFF1A${s.text}`:`> *\uFF08\u65C1\u767D\uFF09${s.text}*`,"");n.place&&i.push(`*\u5B57\u5361\uFF1A${n.place}*`,""),n.end&&i.push("*\u5B57\u5361\uFF1A\u5B8C*","")}}),i.join(`
`).replace(/\n{3,}/g,`

`)+`
`}var{A:oi,SHIP0:_f,WM:wn,W2:Qt,LION0:mr,ELE0:Pi,PENG0:yn,LC:An,VIN:Lt,BELLY:Mn,PLANET:Ta,GRIEF:Jn,LING:li,HAND:jl}=gs,G=(i,e,t,n)=>Q(i.x+e,i.y+t,i.z+n),vf=(i,e,t,n)=>Q((1-n)*(1-n)*i.x+2*(1-n)*n*e.x+n*n*t.x,(1-n)*(1-n)*i.y+2*(1-n)*n*e.y+n*n*t.y,(1-n)*(1-n)*i.z+2*(1-n)*n*e.z+n*n*t.z),__={void:["#1a2a6c","#4a1d6a",.5],ridge:["#5a1a14","#3a1d5a",.55],dark:["#000000","#000000",0],chase:["#1b2f7a","#6a3fb0",.8],red:["#5a0d0d","#2a1030",.6],gold:["#a8701a","#e2b657",.95],home:["#124a5a","#a8701a",.8]},v_={neb:"ridge",nebK:null,stars:.9,key:["#fff1dc",2.4],rim:["#ff6a3a",1.6],hemi:.4,bloom:.65};function Ii(i,e,t){if(t<=0)return i;if(t>=1)return e;let n={};for(let s of["armL","armR","legL","legR","head","torso"]){let r=i[s]||(s[0]==="a"?[.05,.18,.25]:s[0]==="l"?[0,.06,0,0]:[0,0,0]),a=e[s]||(s[0]==="a"?[.05,.18,.25]:s[0]==="l"?[0,.06,0,0]:[0,0,0]);n[s]=[0,1,2,3].map(l=>ba(r[l]||0,a[l]||0,t))}return n.staff=t<.5?i.staff:e.staff,n}function yf(i,e){let t={flash:0,flashColor:"#ffffff",fov:42,bloom:.8},n=new Dn,s=new P,r=new P(1,0,0),a=0,l=null,o={W:i,out:t,only(...c){for(let d of c)i.groups[d].visible=!0},cam(c,d,h=42,m=0){e.position.copy(c),e.up.set(0,1,0),e.lookAt(d),m&&e.rotateZ(m),t.fov=h},shake(c){c<=0||(e.position.x+=(Math.sin(a*37.1)+Math.sin(a*23.3))*.12*c,e.position.y+=(Math.sin(a*41.7)+Math.sin(a*19.9))*.12*c,e.rotateZ(Math.sin(a*29.3)*.006*c))},look(c={}){let d={...v_,...c},h=typeof d.neb=="string"?__[d.neb]:d.neb,m=i.sky.material.uniforms;m.uA.value.set(h[0]),m.uB.value.set(h[1]),m.uK.value=d.nebK??h[2],i.stars.material.uniforms.uFade.value=d.stars,i.key.color.set(d.key[0]),i.key.intensity=d.key[1]*.8,i.rim.color.set(d.rim[0]),i.rim.intensity=d.rim[1],i.hemi.intensity=d.hemi,t.bloom=d.bloom,l=d.keyDir||null},flash(c,d="#ffffff"){c>t.flash&&(t.flash=c,t.flashColor=d)},speed(c,d,h=50,m="#cfe0ff",y=320){let M=i.groups.speed;M.visible=d>.01;let S=M.material.uniforms;S.uAlpha.value=d,S.uLen.value=h,S.uColor.value.set(m),S.uSpeed.value=y,o._speedDir=c},put(c,d,h=0,m){let y=c.g||c;return y.position.copy(d),y.rotation.set(0,h,0),m!==void 0&&y.scale.setScalar(m),y.visible=!0,y},ship(c=_f,d=Math.PI){let h=o.put(i.ship,c,d);return h.updateMatrixWorld(!0),h},sl(c,d,h){return i.ship.g.localToWorld(Q(c,d,h))},rideBow(c=$e.stand,d){let h=i.wk.g;h.visible=!0,h.position.copy(i.ship.g.localToWorld(i.ship.bow.clone())),h.quaternion.copy(i.ship.g.quaternion),h.scale.setScalar(1),i.wk.pose(c,d),h.updateMatrixWorld(!0)},wl(c,d,h){return i.wk.g.updateMatrixWorld(!0),i.wk.g.localToWorld(Q(c,d,h))},onCloud(c,d,h=$e.fly,m,y=0){o.put(i.wk,c,d),i.wk.pose(h,m),o.put(i.cloud,G(c,0,-1.02,0),d),i.cloud.st.trail=y},pod(c){o.put(i.pod,c)},light(c,d,h,m){c.position.copy(d),c.color.set(h),c.intensity=m},face(c,d){(c.g||c).lookAt(d)}},u=(c,d,h="idle")=>{i.groups.imps.visible=!0,i.imps.set((m,y)=>{let M=Zi(m),S=Zi(m+50),w=Zi(m+99),v=m*2.399+d*(.15+M*.3)*(m%2?1:-1);if(h==="flee"){let C=26+M*70+d*46*(.5+S),R=Q(Math.cos(v),(S-.4)*.8,Math.sin(v));y.position.copy(c).addScaledVector(R,C),y.lookAt(s.copy(y.position).add(R));return}let b=34+M*90;y.position.set(c.x+Math.cos(v)*b,c.y+(S-.45)*60+Math.sin(d*2+m)*1.5,c.z+Math.sin(v)*b*.6+10),y.rotation.y=-v+(m%2?0:Math.PI),y.scale.setScalar(.8+w*.7)})},f=c=>{o.put(i.lion,mr,.12,22),o.put(i.ele,Pi,-.12,20),o.put(i.peng,yn),i.lion.g.position.y+=Math.sin(c*.9)*1.5,i.ele.g.position.y+=Math.sin(c*.8+1)*1.5},x=()=>(i.lion.g.updateMatrixWorld(!0),i.lion.u.localToWorld(i.lion.mouth.clone())),p={"0-1"(c,d){o.look({neb:"void",rim:["#6aa8ff",1.4]});let h=900+2600*Math.pow(1-Ge(c,0,4.4),3);o.ship(Q(0,100,h)),i.ship.st.thrust=1.6*(1-d)+.2,o.rideBow(),o.speed(Q(0,0,-1),1-Ge(c,.4,2.4),80),o.flash(Tt(c,.15,1.3,.3)*.55,"#bcd8ff"),o.cam(Q(44,113,842),Q(0,101,h-8),44),o.shake(.5*(1-d))},"0-2"(c,d){o.look({neb:"void",nebK:.06,stars:.02,rim:["#ff5a2a",1],key:["#dfe8ff",1.7]}),o.ship(),o.rideBow(),o.cam(o.sl(...ze(Q(-1.9,4.5,12.2),Q(-1.4,4.1,13.5),Je(d)).toArray()),o.sl(.9,3.5,40),40)},"0-3"(c,d){let h=qe(c,1.3,2.8);o.look({neb:"void",nebK:.15,stars:.12,key:["#ffe2b0",1.5+h*.5],rim:["#ff5a2a",1.2]}),o.ship(),o.rideBow($e.stand,{head:[.05,0,0]}),i.wk.st.eye=h*(.85+.15*Math.sin(c*9)),o.cam(o.wl(...ze(Q(.8,1.42,3.4),Q(.52,1.34,2.5),Je(d)).toArray()),o.wl(0,1.22,0),30),o.flash(Ge(c,4.5,5)*.9,"#ffd070")},"0-4"(c,d){o.look({neb:"ridge"}),o.only("ridge"),o.ship(),o.rideBow(),o.flash(1-Ge(c,0,.9),"#ffd070"),o.cam(ze(Q(36,142,992),Q(125,255,1125),Je(d)),Q(0,35,150),34)},"0-5"(c,d){o.look({neb:"ridge"}),o.only("ridge"),o.ship();let h=qe(c,4.5,5.3),m=qe(c,5.9,6.6),y=.12+.88*Ai(Ge(c,4.7,5.5))+.7*qe(c,6.4,7.6),M={armL:[.1,.3,.4],armR:[2.5,.35,.5],head:[-.1,0,0],legL:[.05,.14,0],legR:[-.05,.14,0],staff:{pos:[-.62,1.75,.2],rot:[.25,0,-.3],len:y}},S={...$e.point,staff:{pos:[-.5,.78,.6+y*1.2],rot:[1.5,0,0],len:y,thick:1+m*.4}},w={...$e.bare,head:[-.12,0,0]};o.rideBow(Ii(Ii(w,M,h),S,m)),o.put(i.holo,o.sl(.15,3.95,18.9)),i.holo.g.quaternion.copy(i.ship.g.quaternion),i.holo.st.on=1-Ge(c,3.9,4.3),o.flash(Tt(c,4.7,5.3,.15)*.25,"#ffd070"),o.cam(o.sl(...ze(Q(-5.6,3.8,21.8),Q(-4.6,3.6,20.5),Je(d)).toArray()),o.sl(.1,3.6,17.7),36)},"1-1"(c,d){o.look({neb:"ridge"}),o.only("ridge","imps");let h=Q(-205,104,455),m=c*6;i.imps.set((M,S)=>{if(M>=8)return!1;S.position.set(h.x+m-M*6+14,h.y+Math.sin(M*1.3+c*1.5)*.5,h.z-M%2*2.4),S.rotation.y=Math.PI/2,S.scale.setScalar(1.5)});let y=h.x+m-35;o.put(i.xzf,Q(y,h.y+Math.sin(c*1.7)*.3,h.z+.8),Math.PI/2),i.xzf.st.clap=c*2%1<.22?1:0,o.cam(Q(-233+m*.55,105.5,468.5),Q(y+5.5,h.y+.5,h.z),40)},"1-2"(c,d){o.look({neb:"ridge"}),o.only("ridge","imps");let h=Q(-262+c*5,104.5,461),m=2.05;if(i.imps.set((y,M)=>{if(y>=8)return!1;M.position.set(h.x+78-y*6,104+Math.sin(y*1.3+c*1.5)*.5,455-y%2*2.4),M.rotation.y=Math.PI/2,M.scale.setScalar(1.5)}),o.put(i.xzf,G(h,30,-.4,-5),Math.PI/2),c<m)o.onCloud(h,Math.PI/2,{armR:[2.5,.25,2.1],armL:[.3,.3,.7],legL:[.2,.15,.3],legR:[-.1,.15,.1],head:[-.1,0,0]});else{let y=Ri(Ge(c,3.3,5))*34;o.put(i.fake,G(h,y,Math.sin(c*4)*.2,0),Math.PI/2),i.fake.g.rotation.z=Math.sin(c*6)*.12*(1-Ge(c,2.1,3.4)),i.fake.g.scale.setScalar(.6+.4*Ai(Ge(c,m,m+.4)))}i.fx.gold.set((c-m+.1)/1,h,6,.1),o.flash(Tt(c,m-.1,m+.5,.12)*.55,"#ffd070"),o.cam(G(h,3.8,1.1,7.2),G(h,1,.3,0),36)},"1-3"(c,d){o.look({neb:"ridge"}),o.only("ridge");let h=Q(-200+c*5,104,455);o.put(i.xzf,G(h,0,Math.sin(c*1.7)*.3,0),Math.PI/2),o.put(i.fake,G(h,-1.4+qe(c,0,1.2)*.8,.3+Math.sin(c*2.1+1)*.3,6-qe(c,0,1.5)*1.2),Math.PI/2+.14),i.fake.g.rotation.z=.12,i.fake.st.lamp=c>.2&&c<2.7?1+.5*Math.sin(c*22):1,i.xzf.st.lamp=c>2.9&&c<4.9?1+.5*Math.sin(c*22):1,i.xzf.st.clap=c>2.9&&c*3%1<.3?1:0,o.cam(G(h,8.2,1.5,9.2),G(h,0,.2,3),34)},"1-4"(c,d){o.look({neb:"ridge",rim:["#3ad0ff",2.2]}),o.only("ridge"),o.put(i.lion,mr,.22,22);let h=qe(c,.8,2.3);Object.assign(i.lion.st,{jaw:.1+.86*h,disc:qe(c,1.2,2.6)*1.4,mane:1+.2*h+.03*Math.sin(c*30)*h});let m=x();i.fx.suck.forEach((y,M)=>y.set(h>.4?1-(c*.5+M*.5)%1:0,m,90)),o.cam(ze(G(mr,36,-15,104),G(mr,25,-10,86),Je(d)),G(mr,-24,-5,8),40),o.shake(.3*h)},"1-5"(c,d){o.look({neb:"ridge",rim:["#7ff3ff",1.8]}),o.only("ridge"),o.put(i.ele,Pi,-.22,20),Object.assign(i.ele.st,{reach:qe(c,.5,1.9),beam:qe(c,1.5,2.1),beamLen:3.2}),i.ele.tick(a),i.ele.g.updateMatrixWorld(!0);let h=3-2*qe(c,2.2,4.8);o.put(i.slab,i.ele.tip.localToWorld(Q(0,-h,0)),0,.8),i.slab.g.rotation.set(c*.9,c*.6,.4),o.cam(ze(G(Pi,-36,-18,108),G(Pi,-24,-13,90),Je(d)),G(Pi,-26,-12,10),40)},"1-6"(c,d){o.look({neb:"ridge",rim:["#ffb040",2.4]}),o.only("ridge"),o.put(i.peng,yn,.2);let h=Tt(c,2.7,4.7,.5);Object.assign(i.peng.st,{fold:1-qe(c,.4,2),phase:Math.PI/2+Math.max(0,c-2.9)*4.6,amp:.1+.7*h,lift:.15}),i.fx.gold.set((c-3.25)/1.8,yn,90,.9),o.cam(ze(G(yn,-27,-23,86),G(yn,-19,-16,72),Je(d)),G(yn,-19,1,0),44)},"1-7"(c,d){o.look({neb:"ridge"}),o.only("ridge");let h=Q(-140,104,455),m=1.75,y=G(h,-1.6,.6,.4),M=Math.max(0,c-m);if(o.put(i.xzf,G(h,2+M*2.6,-M*M*1.7,M*1.1),Math.PI/2),i.xzf.g.rotation.z=M*5,i.xzf.g.rotation.x=M*3,i.xzf.st.lamp=1-Ge(c,m,m+.15),c<.75)o.put(i.fake,G(h,-1.6,.3,.4),Math.PI/2);else{let S=Ri(Ge(c,1.3,m)),w=qe(c,2.2,2.8),v={armL:[-.35,.85,1.7],armR:[2.7-1.5*S,.2,.3],legL:[.2,.2,.2],legR:[-.2,.2,0],torso:[.25*S,0,0],staff:{pos:[-.45,1.5-.6*S,.3+1.2*S],rot:[-.4+1.9*S,0,0],len:1.2}};o.onCloud(y,Math.PI/2,Ii(v,$e.akimbo,w))}i.fx.gold.set((c-.65)/1,y,5,.1),o.flash(Tt(c,.6,1.2,.12)*.5,"#ffd070"),o.cam(G(h,-4.4,1.3,7.8),G(h,.4,.6,0),34),o.shake(Tt(c,m,m+.4,.1)*.5)},"2-1"(c,d){o.look({neb:"ridge"}),o.only("ridge"),f(c),i.lion.st.jaw=.3+.25*Math.sin(c*3),i.lion.st.disc=.4,Object.assign(i.peng.st,{phase:c*2,amp:.22}),u(oi,c);let h=ze(Q(0,104,850),Q(0,111,580),Yl(d));o.onCloud(h,Math.PI,$e.fly,null,7),o.speed(Q(0,0,-1),.5,40),o.cam(G(h,5.5,2.7,10.5),G(h,-1,3.4,-60),50),o.shake(.2)},"2-2"(c,d){o.look({neb:"ridge"}),o.only("ridge","imps"),f(c);let h=[1.2,2.7,4.1];o.put(i.wk,wn,c*5.4),i.wk.pose($e.arms,{staff:{pos:[0,.78,.1],rot:[0,0,Math.PI/2],len:4.6,thick:2}}),i.imps.set((y,M)=>{let S=Zi(y),w=Zi(y+50),v=h[y%3]+Zi(y+3)*.45;if(Zi(y+9)<.88&&c>v)return!1;let b=y*2.399+c*(.5+S*.6)*(y%2?1:-1),C=Math.max(9,16+S*46-c*2.2);M.position.set(wn.x+Math.cos(b)*C,wn.y+(w-.5)*18+Math.sin(c*3+y)*1.2,wn.z+Math.sin(b)*C),M.lookAt(wn)}),h.forEach((y,M)=>{let S=M*2.2+.5;i.fx.red[M].set((c-y)/1.4,G(wn,Math.cos(S)*14,(M-1)*3,Math.sin(S)*14),30,.5),o.flash(Tt(c,y,y+.5,.1)*.3,"#ffb060")});let m=.5+c*.42;o.cam(G(wn,Math.sin(m)*10.5,3.2+Math.sin(c)*1.2,Math.cos(m)*10.5),G(wn,0,.9,0),56),o.shake(h.reduce((y,M)=>Math.max(y,Tt(c,M,M+.5,.1)),0)*.8)},"2-3"(c,d){o.look({neb:"ridge",rim:["#8fd8ff",1.8]}),o.only("ridge"),f(c);let h=Q(0,172,506);o.put(i.peng,h),i.peng.g.rotation.x=.35,Object.assign(i.peng.st,{phase:c*5,amp:.45,talon:.6});let m=qe(c,1,2.6),y=G(Qt,0,8.4,0),M=o.put(i.vase,ze(G(h,0,-6,2),y,m),0,ba(.22,1.8,m));M.rotation.x=Math.PI*m,M.rotation.z=(1-m)*2,i.vase.beam.visible=c>2.5,i.vase.beam.material.uniforms.uK.value=1.3*qe(c,2.5,3)*(.85+.15*Math.sin(c*40));let S=Ri(Ge(c,3.3,5.3));c<5.3&&(o.put(i.wk,G(wn,0,17.2*S,0),Math.PI+S*14,1-.82*S),i.wk.pose(S>0?$e.up:$e.stand,S>0?{flip:Math.sin(c*9)*.4}:{head:[-.55,0,0]})),o.flash(Ge(c,5.2,6)*1,"#ffffff"),o.cam(ze(G(wn,-13,-5.5,21),G(wn,-10,-4.6,17),Je(d)),ze(G(wn,0,10,0),G(wn,0,15,0),Je(d)),52)},"2-4"(c,d){o.look({neb:"dark",stars:0,key:["#9fb8ff",1],rim:["#4060ff",.5],hemi:.14}),o.only("vin"),o.put(i.wk,G(Lt,0,.42,0)),i.wk.pose($e.sit),i.wk.st.wind=0,o.light(i.pl1,G(Lt,0,9,0),"#aab8ff",46),o.flash(1-Ge(c,0,1.2),"#ffffff"),o.cam(ze(G(Lt,0,20,.8),G(Lt,0,8.5,7.8),Je(d)),G(Lt,0,1,0),44)},"2-5"(c,d){let h=qe(c,1.7,3.3),m=.8+.2*Math.sin(c*31);if(o.look({neb:"dark",stars:0,key:["#ffd0a0",.9+h*.8],rim:["#40c0ff",.5+h*1.4],hemi:.14}),o.only("vin"),i.vin.flames.mat.uniforms.uLevel.value=h,i.vin.wallMat.uniforms.uGlow.value=h,c<2.3)o.put(i.wk,G(Lt,0,.42,0)),i.wk.pose($e.sit,{head:[-.2,Math.sin(c*2)*.4,0]});else{let y=Math.sin((c-2.3)*9);o.put(i.wk,G(Lt,0,.94+Math.abs(y)*.5,0),Math.sin(c*5)*.4),i.wk.pose($e.arms,{legL:[Math.max(0,y)*1.3,.2,Math.max(0,y)*1.6],legR:[Math.max(0,-y)*1.3,.2,Math.max(0,-y)*1.6],armL:[.6,1.2+y*.3,.9],armR:[.6,1.2-y*.3,.9]})}i.wk.st.wind=.3,o.light(i.pl1,G(Lt,6,2.5,0),"#ff8a30",90*h*m),o.light(i.pl2,G(Lt,-6,2.5,0),"#30b0ff",90*h*m),o.cam(ze(G(Lt,3.7,2.1,6.7),G(Lt,2.9,2,5.7),Je(d)),G(Lt,0,1.4,0),40),o.shake(.12*h)},"2-6"(c,d){let h=.8+.2*Math.sin(c*31);o.look({neb:"dark",stars:0,key:["#ffd0a0",1.4],rim:["#40c0ff",1.8],hemi:.16}),o.only("vin"),i.vin.flames.mat.uniforms.uLevel.value=1,i.vin.wallMat.uniforms.uGlow.value=1,o.put(i.wk,G(Lt,0,.94,0));let m=qe(c,.3,1.3);i.wk.pose($e.bare,{armR:[.1+2.75*m,.28+.3*m,.35+2*m],head:[.22*m,0,0]}),i.wk.st.hairs=qe(c,1,3),i.wk.st.wind=.3,o.light(i.pl1,G(Lt,6,2.5,0),"#ff8a30",90*h),o.light(i.pl2,G(Lt,-6,2.5,0),"#30b0ff",90*h),o.cam(ze(G(Lt,-1.8,2.6,-3.5),G(Lt,-1.2,2.5,-2.7),Je(d)),G(Lt,0,2.16,0),30)},"2-7"(c,d){let h=.8+.2*Math.sin(c*31),m=Ge(c,3.5,4);o.look({neb:"dark",stars:0,key:["#ffd0a0",1.4],rim:["#40c0ff",1.6],hemi:.16}),o.only("vin"),i.vin.flames.mat.uniforms.uLevel.value=1,i.vin.wallMat.uniforms.uGlow.value=1,o.put(i.wk,G(Lt,3.4,.94,0),Math.PI/2),i.wk.pose($e.bare,{armL:[1.4,-.1,.25],armR:[1.4,-.1,.25],torso:[.22,0,0],legL:[.4,.15,.4],legR:[-.3,.15,.1]}),i.wk.st.wind=.3;let{drill:y,bit:M,bow:S,ray:w,sparks:v}=i.vin,b=1.72;y.visible=!0,y.position.set(5.3+3.2*qe(c,.3,1.6),b,0),M.rotation.x=c*34,S.rotation.x=Math.PI/2,S.position.set(-.3,0,Math.sin(c*15)*.42),v.set(c>1.6&&c<3.8?(c-1.6)*2.4%1:0,Q(8.9,b,0),2.4),w.visible=m>0;let C=15*Ai(Ge(c,3.5,4.3));w.scale.set(1+m,Math.max(.01,C),1+m),w.position.set(9-C/2,b,0),o.light(i.pl1,G(Lt,7.5,b,0),"#ffffff",60*h*(1-m)+90*m),o.light(i.pl2,G(Lt,-6,2.5,0),"#30b0ff",90*h),o.flash(Ge(c,4.9,5.5)*.9,"#ffffff"),o.cam(ze(G(Lt,1,2.7,5.4),G(Lt,2.4,2.3,4.2),Je(d)),G(Lt,6.4,1.85,0),40),o.shake(Tt(c,1.6,3.8,.2)*.1)},"2-8"(c,d){o.look({neb:"ridge"}),o.only("ridge"),f(c);let h=2.2,m=Ai(Ge(c,h,h+1.4)),y=Q(0,172+22*m,506-44*m);o.put(i.peng,y),i.peng.g.rotation.x=.3-.5*m,Object.assign(i.peng.st,{phase:c*5,amp:.45}),i.lion.g.position.z-=14*m,i.ele.g.position.z-=14*m,i.lion.st.eye=1-.6*m;let M=G(Qt,0,8.4,0);if(c<h){let v=Ge(c,.8,h)*.25,b=o.put(i.vase,G(M,Math.sin(c*61)*v,Math.sin(c*47)*v,0),0,1.8);b.rotation.x=Math.PI,i.vase.mat.uniforms.uCrack.value=Ge(c,.2,h-.05)}else o.put(i.wk,Qt,Math.PI);let S=ze(G(Qt,10,3,62),G(Qt,5,6,84),Je(d));i.fx.flower.set((c-h)/3.6,Qt,31,1.7),i.fx.flower.obj.lookAt(S),i.fx.shards.set((c-h)/5,Qt,48,1);let w=i.fx.shell;w.visible=c>h&&c<h+1.9,w.position.copy(Qt),w.scale.setScalar(1+44*m),w.material.uniforms.uAlpha.value=1-Ge(c,h+.2,h+1.9),o.flash(c>h?1-Ge(c,h+.08,h+.95):0,"#ffffff"),o.cam(S,G(Qt,0,5,0),46),o.shake(Ge(c,1,h)*.25+Tt(c,h,h+1.2,.1)*.9)},"2-9"(c,d){o.look({neb:"void",nebK:.7,key:["#fff6e6",2.6],rim:["#ffffff",2.6]});let h=qe(c,1.7,2.4),m={...$e.stand,armL:[.25+.3*Math.sin(c*13),.4,.55],head:[.3,.2,0]};o.put(i.wk,Qt,Math.PI-.25),i.wk.pose(Ii(m,$e.point,h)),i.fx.shards.set((3.3+c)/5,Qt,48,1),i.fx.flower.set(.9+c*.03,Qt,31,.5),o.cam(ze(G(Qt,2.7,-1.1,-4.7),G(Qt,2,-.95,-3.8),Je(d)),G(Qt,0,.5,0),40)},"3-1"(c,d){o.look({neb:"ridge",rim:["#3ad0ff",2.4]}),o.only("ridge"),o.put(i.ele,G(Pi,34,0,-24),-.2,20),o.put(i.peng,yn);let h=Ai(Ge(c,.3,1.4));o.put(i.lion,An,0,22),i.lion.g.rotation.z=Math.sin(c*40)*.012*h,Object.assign(i.lion.st,{jaw:.15+.83*h,disc:1.6*h,mane:1+.35*h+.04*Math.sin(c*34)});let m=x();i.fx.suck.forEach((y,M)=>y.set(1-(c*.7+M*.5)%1,m,100)),o.cam(ze(G(An,10,-9,76),G(An,5,-7,54),Je(d)),G(An,0,-5,12),44),o.shake(.6*h)},"3-2"(c,d){o.look({neb:"ridge",rim:["#3ad0ff",2.2]}),o.only("ridge"),o.put(i.lion,An,0,22);let h=Ge(c,4.7,4.92);Object.assign(i.lion.st,{jaw:.98*(1-h)+.02,disc:1.6*(1-h),mane:1.3});let m=x(),y=Ri(Ge(c,.2,4.6)),M=qe(c,2.5,3.1);if(i.fx.suck.forEach((v,b)=>v.set(h<1?1-(c*.7+b*.5)%1:0,m,100)),c<4.62){let v=ze(Qt,m,y);v.x+=Math.sin(c*3)*5*(1-y),v.y+=Math.cos(c*2.3)*3*(1-y),o.put(i.wk,v,0,1-.55*y).lookAt(m),i.wk.pose(Ii($e.arms,{...$e.up,torso:[1.45,0,0],staff:{pos:[-.3,1.9,.3],rot:[0,0,0]}},M),{flip:(1-M)*c*7})}o.flash(Ge(c,4.72,4.92),"#000000");let S=m.clone().sub(Qt).normalize(),w=ze(Qt,m,Math.min(y,.9));w.addScaledVector(S,-(7.5-3*y)).add(Q(2.8*(1-y*.7),1.9*(1-y*.5),0)),o.cam(w,ze(w,m,.999),50),o.shake(.25+y*.6)},"3-3"(c,d){o.look({neb:"void",rim:["#ff6a3a",1.2]});let h=o.ship();h.rotation.z=Math.sin(c*7)*.02,h.updateMatrixWorld(!0),o.flash(1-Ge(c,.1,.8),"#000000"),o.pod(o.sl(...i.ship.dock.toArray()));let m=c>.3&&c<3.3||c>3.6&&c<6.2;i.ship.st.eye=m?1+.7*Math.sin(c*(c<3.4?26:12)):1,o.cam(o.sl(...ze(Q(-10.5,6.2,29.5),Q(-8.5,5.4,26.5),Je(d)).toArray()),o.sl(0,2.5,13),40)},"3-4"(c,d){let h=Math.pow(.5+.5*Math.sin(a*5.2),6),m=.8+.2*Math.sin(c*29);o.look({neb:"dark",stars:0,key:["#ff9a6a",.9],rim:["#ff2a2a",1.3],hemi:.3}),o.only("belly"),o.put(i.wk,G(Mn,-2.35,-2.2,.2),Math.PI/2),i.wk.pose($e.sit,{armR:[1.2,.05,.45],head:[.1,Math.sin(c*.8)*.3,0],staff:{pos:[-.3+Math.sin(c*3)*.12,1.32,1.55+Math.cos(c*3)*.12],rot:[1.95,0,.1],len:.5}}),i.wk.st.wind=.15,o.light(i.pl1,G(Mn,0,-2.4,.6),"#ff8a30",30*m),o.light(i.pl2,G(Mn,6,5,-6),"#ff2020",60+140*h),o.cam(ze(G(Mn,8.5,2.6,13),G(Mn,3.9,0,6.6),Je(d)),ze(G(Mn,1,1.5,-3),G(Mn,-1,-1.1,0),Je(d)),44)},"3-5"(c,d){let h=Ai(Ge(c,1.6,2.1)),m=Tt(c,2.03,3,.12),y=.8+.2*Math.sin(c*29);if(o.look({neb:"dark",stars:0,key:["#ff9a6a",1+m],rim:["#ff2a2a",1.3],hemi:.3}),o.only("belly"),i.belly.caveMat.uniforms.uHit.value=m,c<1.6)o.put(i.wk,G(Mn,Math.sin(c*4)*4,-1+Math.abs(Math.sin(c*3.9))*7,2),Math.PI/2),i.wk.pose($e.up,{flip:c*9});else{let M=c*5,S=-.5+Math.sin(c*5)*.8;o.put(i.wk,G(Mn,Math.cos(M)*.75,S,2+Math.sin(M)*.75),Math.PI*1.5-M),i.wk.pose($e.bare,{armL:[1.45,-.2,.3],armR:[1.45,-.2,.3],legL:[.9,.3,1.5],legR:[.7,.3,1.3],staff:{pos:[0,-S,.75],rot:[0,0,0],len:.3+9.2*h,thick:2.4}})}o.light(i.pl1,G(Mn,0,-2.4,.6),"#ff8a30",30*y),o.light(i.pl2,G(Mn,6,5,-6),"#ff2020",120),o.cam(ze(G(Mn,11,-3,17),G(Mn,9,-2,14),Je(d)),G(Mn,0,.5,2),56),o.shake(m*1.2)},"3-6"(c,d){o.look({neb:"ridge"}),o.only("ridge"),o.put(i.ele,G(Pi,34,0,-24),-.2,20),o.put(i.peng,yn);let h=M=>G(An,Math.sin(M*1.9)*36,-M*7+Math.sin(M*4)*5,-M*9),m=o.put(i.lion,h(c),0,22);m.rotation.z=c*4.4,m.rotation.x=Math.sin(c*5)*.5,Object.assign(i.lion.st,{jaw:.5+.4*Math.sin(c*10),eye:.25,mane:1.15});let y=[.7,1.9,3];y.forEach((M,S)=>i.fx.rock[S].set((c-M)/1.3,G(h(M),0,-14,6),50,1.6)),o.cam(Q(66,152,568),ze(An,h(c),.85),44),o.shake(y.reduce((M,S)=>Math.max(M,Tt(c,S,S+.5,.1)),0)*.9)},"3-7"(c,d){o.look({neb:"ridge"}),o.only("ridge"),o.put(i.ele,G(Pi,34,0,-24),-.2,20),o.put(i.peng,yn);let h=o.put(i.lion,An,0,22);h.rotation.x=.3;let m=c>2.6&&c<6.2;Object.assign(i.lion.st,{jaw:.1+.7*Tt(c,.4,2.6,.5)+(m?.12+.1*Math.sin(c*13):0),eye:.42,mane:.85});let y=x(),M=G(An,11,5,48),S=Ai(Ge(c,1.1,2.4));c>1.1&&(o.onCloud(ze(y,M,S),2.45,$e.akimbo,{flip:(1-S)*9,head:[.1,-.5,0]}),i.wk.g.scale.setScalar(.35+.65*S),i.cloud.g.scale.setScalar(.35+.65*S)),o.cam(ze(G(An,15.5,5.9,59.5),G(An,14.2,5.6,56.5),Je(d)),G(An,7.5,4.4,38),42)},"4-1"(c,d){o.look({neb:"ridge",rim:["#ffb040",2.6]}),o.only("ridge");let h=o.put(i.lion,An,0,22);h.rotation.x=.3,Object.assign(i.lion.st,{eye:.42,mane:.85}),o.put(i.peng,yn),Object.assign(i.peng.st,{fold:1-qe(c,.5,2.6),amp:.08,lift:.2}),i.peng.head.rotation.x=.4,o.cam(ze(G(yn,11,-26,62),G(yn,6,-18,48),Je(d)),G(yn,0,3,0),50)},"4-2"(c,d){o.look({neb:"chase",stars:.6});let h=Q(1500,300,1500),m=Yl(Ge(c,.15,1.3)),y=qe(c,1.1,1.6),M=G(h,0,Math.sin(m*Math.PI)*2.4,0);o.onCloud(M,Math.PI/2,Ii($e.up,$e.fly,y),{flip:m*It*2},10*y),i.cloud.g.position.y=h.y-1.02+Math.sin(m*Math.PI)*1.2,o.speed(Q(1,0,0),qe(c,.9,1.7),100,"#dfe8ff",420),o.cam(ze(G(h,6.5,1.3,7.6),G(h,4.6,1,6.4),Je(d)),G(h,.6,.8,0),42),o.shake(.25*y)},"4-3"(c,d){let h=Q(3e3,400,3e3),m=Je(Ge(c,1,6.2)),y=qe(c,1,2.1);o.look({neb:"chase",stars:.9,rim:["#ffb040",1.5+2.2*m],key:["#fff1dc",2]}),o.onCloud(h,.25+2.55*y,Ii($e.fly,{...$e.bare,torso:[-.12,0,0],head:[-.35,0,0]},qe(c,.2,1))),o.put(i.peng,G(h,0,ba(330,62,m),ba(-2700,-290,m)),0,2.4),Object.assign(i.peng.st,{phase:c*2.3,amp:.32,lift:.22}),o.cam(ze(G(h,2,1.1,5.8),G(h,1.5,.9,4.8),Je(d)),G(h,-.5,2.3,-8),46)},"4-4"(c,d){let h=Q(4e3,500,3500),m=5.3,y=c>m;o.look({neb:"chase",stars:.6,rim:["#ffb040",3]});let M=-260+150*qe(c,.3,2.4)+109.4*qe(c,2.8,5.2);o.put(i.peng,G(h,M,11-5.6*qe(c,4.5,m),.3),Math.PI/2),Object.assign(i.peng.st,{phase:c*2.7+.6,amp:y?.28:.62,lift:.18,talon:qe(c,4.3,5.2)});let S=y?Math.sin(c*28)*.06*(1-Ge(c,m,m+1.5)):0,w={armL:[1.2+Math.sin(c*11)*.8,.9,.6],armR:[1.2-Math.sin(c*11)*.8,.9,.6],legL:[Math.sin(c*9)*.7,.2,.6],legR:[-Math.sin(c*9)*.7,.2,.6],head:[-.4,0,0]},v={head:[-.45,.9*qe(c,2.6,3.2),0]};y?(o.put(i.wk,G(h,S,-.25+S,0),Math.PI/2),i.wk.pose(w)):o.onCloud(h,Math.PI/2,$e.fly,v,10);let b=y?1-.75*Ge(c,m,m+.8):1;o.speed(Q(1,0,0),b,100,"#ffe9c0",420),o.cam(ze(G(h,13.5,-.8,4.4),G(h,11.5,-.4,3.6),Je(d)),G(h,-6,3.6,.2),50),o.shake(.25+Tt(c,m,m+.7,.1))},"4-5"(c,d){o.look({neb:"void",rim:["#ffb040",2.4]});let h=o.ship(),m=2.6,y=Math.max(0,c-m);h.rotation.z=Math.sin(y*6)*.13*Math.exp(-y)*(c>m?1:0),h.updateMatrixWorld(!0);let M=o.sl(...i.ship.dock.toArray()),S=G(M,0,4.7,0),w=C=>C<m?vf(Q(-150,250,1040),Q(-50,130,950),S,Ri(C/m)*.4+C/m*.6):vf(S,Q(70,120,800),Q(240,250,600),Ai((C-m)/(6-m))),v=w(c);o.put(i.peng,v).lookAt(w(c+.06)),Object.assign(i.peng.st,{phase:c*4.2,amp:.5,talon:qe(c,1.8,2.5)}),o.pod(c<m?M:G(v,0,-4.7,0)),o.cam(Q(38,120,858),ze(M,v,qe(c,m,m+2)*.4),54),o.shake(Tt(c,m,m+.7,.1)*.9)},"4-6"(c,d){o.look({neb:"red",stars:.7,key:["#ffd0c0",1.3],rim:["#ff2a10",2]}),o.only("planet");let h=M=>ze(G(Ta,-300,130,660),G(Ta,20,30,212),Je(M)),m=h(d);o.put(i.peng,m).lookAt(h(d+.01)),Object.assign(i.peng.st,{phase:c*4,amp:.45}),o.pod(G(m,0,-4.7,0)),o.cam(ze(G(Ta,-120,76,810),G(Ta,-64,46,660),Je(d)),G(Ta,70,-6,0),46)},"4-7"(c,d){o.look({neb:"red",stars:.5,key:["#ffd8d0",1.5],rim:["#ff3a20",2.2]}),o.only("planet");let h=o.put(i.slab,G(Jn,.6,-.6,.2),.4);h.rotation.x=.04,o.put(i.wk,Jn,2.85),i.wk.pose($e.hug,{head:[.3+.06*Math.sin(c*.9),0,0],staff:{pos:[.95,-.3,.3],rot:[Math.PI/2,0,.3]}}),i.wk.st.wind=.25;let m=Tt(c,4.2,8.6,.8),y=i.fx.tear;y.visible=m>0,y.position.copy(o.wl(-.3,1.25+(c-4.2)*.2,.3)),y.scale.setScalar(.32*m),o.cam(ze(G(Jn,-3.6,1.7,7.6),G(Jn,-2.4,1.25,5.3),Je(d)),G(Jn,1,.8,0),38)},"5-1"(c,d){let h=qe(c,1.6,3);o.look({neb:"red",stars:.5,key:["#ffe2b0",1.5+h*1.5],rim:["#ffb040",2.2]}),o.only("planet");let m=o.put(i.slab,G(Jn,.6,-.6,.2),.4);m.rotation.x=.04;let y=qe(c,1.5,2.3),M=Tt(c,2.3,2.9,.25),S=Math.max(0,c-2.85),w={...$e.hug,armR:[2.3+.25*Math.sin(c*9),-.35,2.3],head:[-.05,0,0]},v=.58*y-.22*M+42*S*S;o.put(i.wk,G(Jn,0,v,0),2.85),i.wk.pose(Ii(Ii(w,$e.stand,y),$e.up,qe(c,2.8,3.1)),{flip:S*9});let b=i.fx.shaft;b.visible=h>0,b.position.copy(G(Jn,0,-40,0)),b.scale.set(5,1400,5),b.material.uniforms.uK.value=.9*h,o.flash(Ge(c,3.9,4.9),"#ffe2a0"),o.cam(ze(G(Jn,5.6,2,9.6),G(Jn,6.6,.4,11.2),Je(d)),G(Jn,0,1.2+Math.min(v,60)*.55,0),44)},"5-2"(c,d){o.look({neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}),o.only("ling");let h=G(li,6,22,330),m=Math.abs(Math.sin(c*7))*.3;o.onCloud(G(h,0,m,0),Math.PI,$e.point,{torso:[-.3,0,0],armR:[2.2,.15,.15],staff:{pos:[-.5,1.9,.9],rot:[.75,0,0]}}),i.cloud.g.position.y=h.y-1.02,o.flash(1-Ge(c,0,1.1),"#ffe2a0"),o.cam(ze(G(li,0,-10,485),G(li,3.4,24.6,346.5),Je(d)),G(li,0,72,0),46)},"5-3"(c,d){o.look({neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}),o.only("ling");let h=G(li,6,22,330),m=c>4.3,y=m?Math.abs(Math.sin((c-4.3)*8))*.6:0;o.onCloud(G(h,0,y,0),Math.PI,m?$e.up:$e.akimbo,m?{armL:[2.7,.5+Math.sin(c*16)*.3,.3],armR:[2.7,.5-Math.sin(c*16)*.3,.3]}:{head:[-.5,0,0]}),i.cloud.g.position.y=h.y-1.02,c>.5&&c<3.9&&(i.ling.halo.material.uniforms.uK.value=1.9+.7*Math.sin(c*5)),o.cam(ze(G(h,-1.9,-.7,4.9),G(h,-1.6,-.6,4.3),Je(d)),G(li,0,100,0),46)},"5-4"(c,d){let h=qe(c,0,2.6);o.look({neb:"gold",nebK:.3+.5*h,key:["#ffd890",2.2+1.4*h],rim:["#ffb040",2],bloom:.8}),o.only("ridge"),f(c),i.lion.g.rotation.x=.3,Object.assign(i.lion.st,{eye:.42,mane:.85}),i.peng.head.rotation.x=-.5,Object.assign(i.peng.st,{phase:c*6,amp:.2}),u(oi,c,"flee");let m=i.fx.shaft;m.visible=!0,m.position.copy(G(oi,0,-160,-30)),m.scale.set(40+150*h,3e3,40+150*h),m.material.uniforms.uK.value=.5*h,o.flash((1-Ge(c,0,1))*.8,"#ffe2a0"),o.cam(ze(G(oi,175,52,305),G(oi,140,36,250),Je(d)),G(oi,0,45,-40),50)},"5-5"(c,d){o.look({neb:"gold",nebK:.8,key:["#ffd890",3.4],rim:["#ffb040",2],bloom:.8}),o.only("ridge");let h=i.fx.shaft;h.visible=!0,h.position.copy(G(oi,0,-160,-30)),h.scale.set(190,3e3,190),h.material.uniforms.uK.value=.42;let m=46*Ri(Ge(c,5.2,7)),y=(S,w,v,b,C,R)=>{let N=G(w,0,96-56*qe(c,C,C+1.8)+m,0);o.put(v,N,c*.4);let U=qe(c,C+1.9,C+3.5),q=o.put(S,ze(w,G(N,0,6,0),U),U*6,R*(1-.87*U));S===i.lion&&(q.rotation.x=.3*(1-U),Object.assign(i.lion.st,{eye:.42+.4*U,mane:.85})),b.set((c-C-3.3)/1.3,N,44,2.2)};y(i.lion,mr,i.lotusA,i.fx.blue,0,22),y(i.ele,Pi,i.lotusB,i.fx.white,.7,20);let M=Ri(Ge(c,3,6.4));o.put(i.peng,G(yn,0,4+150*M,-160*M)),i.peng.g.rotation.x=-.6*M,Object.assign(i.peng.st,{phase:c*7,amp:.25+.35*qe(c,2.4,3.2)}),o.cam(ze(G(oi,0,6,218),G(oi,0,15,192),Je(d)),G(oi,0,24,-30),50)},"5-6"(c,d){o.look({neb:"chase",stars:.6,key:["#ffe2a8",2.4],rim:["#ffb040",2.6]});let h=G(jl,0,260,-200+c*6);o.put(i.peng,h),Object.assign(i.peng.st,{phase:c*9.5,amp:.62,lift:.1});let m=i.fx.haloRing;m.visible=!0,m.position.copy(G(h,0,30,0)),o.speed(Q(0,0,1),.9,90,"#ffe9c0",420),o.cam(ze(G(h,17,-8,66),G(h,11,-5,52),Je(d)),G(h,0,4,0),48),o.shake(.25)},"5-7"(c,d){o.look({neb:"gold",nebK:.45,stars:.75,key:["#ffe2a8",2.4],rim:["#ffb040",2.6]}),o.only("hand");let h=G(jl,0,260,-164+c*6);o.put(i.peng,h),Object.assign(i.peng.st,{phase:c*9.5,amp:.62,lift:.1});let m=Yl(Ge(c,.2,5.4)),y=i.fx.haloRing;y.visible=!0,y.position.copy(G(h,0,30,0)),y.scale.setScalar(1+1.2*m),i.peng.g.scale.setScalar(1+.8*m),o.speed(Q(0,0,1),.9*(1-Ge(c,0,2.2)),90,"#ffe9c0",420),o.cam(ze(G(h,26,16,-84),G(jl,430,760,-1150),m),ze(h,G(jl,0,40,120),m),50)},"5-8"(c,d){o.look({neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}),o.only("ling");let h=G(li,0,174,-24),m=w=>{let v=Je(Ge(w,0,5.2)),b=(1-v)*5.2,C=(1-v)*250;return G(h,Math.sin(b)*C,(1-v)*150,Math.cos(b)*C+(1-v)*60)},y=m(c),M=o.put(i.peng,y),S=qe(c,4.6,5.4);M.lookAt(m(c+.08)),n.copy(M.quaternion),M.rotation.set(0,0,0),M.quaternion.slerpQuaternions(n,M.quaternion.clone(),S),Object.assign(i.peng.st,{phase:c*4,amp:.4*(1-S)+.04,fold:qe(c,5.2,6.6),talon:S*.4}),c>.5&&c<4.5&&(i.ling.halo.material.uniforms.uK.value=1.9+.7*Math.sin(c*5)),o.cam(ze(G(li,60,150,190),G(li,0,96,445),Je(d)),ze(G(h,0,10,0),G(li,0,92,0),Je(d)),46)},"6-1"(c,d){o.look({neb:"ridge",key:["#ffe9c8",2.6],rim:["#ffb060",1.8]}),o.only("ridge");let h=Ri(Ge(c,2.3,7.5));o.ship(Q(0,100+24*h,900-340*h)),i.ship.st.thrust=.15+1.4*qe(c,2,3),o.rideBow($e.akimbo);let m=o.sl(...i.ship.dock.toArray());o.pod(ze(G(m,0,46,-70),m,qe(c,0,2.1))),o.cam(o.sl(...ze(Q(-13,12,-58),Q(-8,9.5,-49),Je(d)).toArray()),o.sl(0,4,40),50)},"6-2"(c,d){g(c,d,!1)},"6-3"(c,d){g(c,d,!0)},"6-4"(c,d){o.look({neb:"home",nebK:.9,stars:1.3,key:["#fff1dc",2.4],rim:["#58d8ff",1.6]});let h=Q(.8,.1,-.6).normalize(),m=Q(600,150,-420),y=-24+46*c+13*c*c,M=o.ship(G(m,7,-5,0).addScaledVector(h,y),0);M.lookAt(G(m,7,-5,0).addScaledVector(h,y+10)),M.updateMatrixWorld(!0),i.ship.st.thrust=1.3,o.rideBow($e.akimbo),o.pod(o.sl(...i.ship.dock.toArray())),o.cam(m,G(m,2,-1,0).addScaledVector(h,100),42)}};function g(c,d,h){o.look({neb:"home",nebK:.6,stars:1.1,key:["#fff1dc",2.3],rim:["#58d8ff",1.4]}),o.only("ridge");let m=o.ship(Q(420,130,-260),2.214);i.ship.st.thrust=.8,o.pod(o.sl(...i.ship.dock.toArray()));let y=i.wk.g;y.visible=!0,y.position.copy(o.sl(0,1.74,16.35)),y.quaternion.copy(m.quaternion).multiply(n.setFromAxisAngle(r,-Math.PI/2));let M=h?Tt(c,1.05,1.9,.22):0,S=1+2.5*M;i.wk.pose($e.lie,{legR:[.45,-.25,1.1+Math.sin(c*2.4)*.25],armR:h&&c>.7&&c<2.3?[2.85-1.3*M,.75,2.3-1.6*M]:$e.lie.armR,staff:{pos:[-.62,.3+(S-1)*1.6,.02],rot:[0,0,0],len:S}}),i.wk.st.wind=.2,h?(i.fx.gold.set((c-1.3)/.8,o.sl(-.6,3.2,7.4),3,.06),i.ship.st.eye=1+1.5*Tt(c,1.3,1.9,.15),o.cam(o.sl(...ze(Q(-5.6,4.9,25.5),Q(-4.6,4.4,23.6),Je(d)).toArray()),o.sl(0,2.6,11),40),o.shake(Tt(c,1.3,1.7,.1)*.5)):o.cam(o.sl(...ze(Q(3.6,5.6,19.9),Q(2.8,5,18.9),Je(d)).toArray()),o.sl(0,2.3,16.7),38)}function _(){let c=e.quaternion,d=Q(1,0,0).applyQuaternion(c),h=Q(0,1,0).applyQuaternion(c),m=Q(0,0,1).applyQuaternion(c),y=l||d.clone().multiplyScalar(.55).addScaledVector(h,.7).addScaledVector(m,.6);i.key.target.position.copy(e.position).addScaledVector(m,-50),i.key.position.copy(i.key.target.position).addScaledVector(y,100),i.rim.target.position.copy(i.key.target.position),i.rim.position.copy(i.rim.target.position).addScaledVector(d,-55).addScaledVector(h,35).addScaledVector(m,-100),i.stars.position.copy(e.position),i.sky.position.copy(e.position);let M=i.groups.speed;M.visible&&(M.position.copy(e.position),M.lookAt(s.copy(e.position).sub(o._speedDir))),i.tick(a)}return{out:t,frame(c){a=c,t.flash=0;let d=xs(c),h=c-d.start;return i.reset(a),o.look(),p[d.id](h,h/d.dur),_(),d},idle(c){a=c,t.flash=0,i.reset(a),o.look({neb:"ridge"}),o.only("ridge"),o.ship(),o.rideBow(),i.ship.st.thrust=.25;let d=-.62+Math.sin(c*.05)*.08;o.cam(G(_f,Math.sin(d)*78,16+Math.sin(c*.07)*3,Math.cos(d)*78+14),Q(90,62,420),44),_()},has:c=>!!p[c]}}var $i=[0,3,5,7,10],wa=[0,2,4,7,9],ae=null,Ql={void:{bpm:60,drone:.1,cut:220,scale:$i,oct:2,mel:[0,ae,ae,ae,ae,ae,4,ae,ae,ae,2,ae,ae,ae,ae,ae],vel:.1,decay:2.4},ridge:{bpm:66,drone:.15,cut:320,scale:$i,oct:.5,mel:[0,ae,ae,ae,ae,ae,ae,ae,3,ae,ae,ae,ae,ae,ae,ae],vel:.22,decay:2.5,drum:[1,0,0,0,0,0,.6,0]},sneak:{bpm:104,drone:.04,cut:200,scale:$i,oct:1,mel:[0,ae,2,ae,0,ae,3,2,0,ae,2,ae,4,ae,3,ae],vel:.16,decay:.25,block:[1,0,.6,1,0,.6,0,0]},intel:{bpm:80,drone:.15,cut:280,scale:$i,oct:.5,mel:[0,ae,ae,0,ae,ae,1,ae,0,ae,ae,0,ae,ae,3,ae],vel:.22,decay:.9,drum:[1,0,0,0,.7,0,0,0]},battle:{bpm:138,drone:.12,cut:520,scale:$i,oct:1,mel:[0,0,4,0,3,0,2,3,0,0,4,0,5,4,3,2],vel:.15,decay:.3,drum:[1,0,.5,0,1,0,.6,.6]},trapped:{bpm:54,drone:.13,cut:170,scale:$i,oct:2,mel:[ae,ae,ae,ae,4,ae,ae,ae,ae,ae,ae,ae,3,ae,ae,ae],vel:.07,decay:2.5,drum:[.7,.4,0,0,0,0,0,0]},silence:{bpm:60,drone:0,cut:150},comic:{bpm:112,drone:.03,cut:240,scale:wa,oct:1,mel:[0,2,4,ae,2,4,5,ae,4,2,0,ae,2,ae,0,ae],vel:.16,decay:.22,block:[1,0,0,.6,0,.8,0,0]},chase:{bpm:152,drone:.13,cut:620,scale:$i,oct:1,mel:[0,2,4,5,4,2,4,5,7,5,4,2,4,5,7,9],vel:.14,decay:.25,drum:[1,.5,0,.6,1,0,.6,.4]},grief:{bpm:52,drone:.08,cut:240,scale:$i,oct:2,erhu:[7,ae,ae,ae,5,ae,4,ae,2,ae,ae,ae,4,ae,2,ae],vel:.13},rise:{bpm:96,drone:.1,cut:400,scale:wa,oct:1,mel:[0,2,4,5,7,9,10,12,14,15,17,19,20,22,24,25],vel:.14,decay:.8},lingshan:{bpm:60,drone:.12,cut:520,major:!0,scale:wa,oct:2,mel:[ae,ae,5,ae,ae,ae,7,ae,ae,ae,4,ae,ae,ae,2,ae],vel:.1,decay:2.2,bell:[1,0,0,0,0,0,0,0,.6,0,0,0,0,0,0,0]},home:{bpm:84,drone:.07,cut:320,major:!0,scale:wa,oct:2,mel:[4,ae,5,4,2,ae,0,ae,2,ae,4,2,0,ae,ae,ae],mel2:[4,ae,5,7,9,ae,7,ae,5,ae,4,2,4,ae,ae,ae],vel:.15,decay:1.4,drum:[.5,0,0,0,0,0,.3,0]}},y_=146.83,Mf=(i,e)=>y_*i.oct*Math.pow(2,(i.scale[(e%5+5)%5]+12*Math.floor(e/5))/12),ec=class{constructor(e){this.moodAt=e,this.ctx=null,this.muted=!1,this.nextT=null,this.lastT=0}start(){if(this.ctx){this.ctx.resume?.();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=this.muted?0:.85;let n=t.createDynamicsCompressor();this.master.connect(n),n.connect(t.destination);let s=t.sampleRate*3,r=t.createBuffer(2,s,t.sampleRate);for(let x=0;x<2;x++){let p=r.getChannelData(x);for(let g=0;g<s;g++)p[g]=(Math.random()*2-1)*Math.pow(1-g/s,2.8)}let a=t.createConvolver();a.buffer=r;let l=t.createGain();l.gain.value=.42,a.connect(l),l.connect(this.master),this.bus=t.createGain(),this.bus.connect(this.master),this.bus.connect(a);let o=this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate),u=o.getChannelData(0);for(let x=0;x<u.length;x++)u[x]=Math.random()*2-1;this.droneG=t.createGain(),this.droneG.gain.value=0,this.droneF=t.createBiquadFilter(),this.droneF.type="lowpass",this.droneF.frequency.value=200,this.droneF.Q.value=1.2,this.droneF.connect(this.droneG),this.droneG.connect(this.bus);let f=(x,p,g)=>{let _=t.createOscillator(),c=t.createGain();return _.type=x,_.frequency.value=p,c.gain.value=g,_.connect(c),c.connect(this.droneF),_.start(),c};f("sawtooth",73.42,.5),f("sawtooth",73.42*1.006,.5),f("sine",36.71,.9),f("sawtooth",110,.22),this.third=f("sine",185,0)}setMuted(e){this.muted=e,this.ctx&&this.master.gain.setTargetAtTime(e?0:.85,this.ctx.currentTime,.05)}tick(e,t){let n=this.ctx;if(!n)return;let s=n.currentTime,r=Ql[this.moodAt(e)]||Ql.void;if(this.droneG.gain.setTargetAtTime(t?r.drone:0,s,.5),this.droneF.frequency.setTargetAtTime(r.cut,s,.6),this.third.gain.setTargetAtTime(r.major?.35:0,s,.8),!t){this.nextT=null;return}(this.nextT==null||Math.abs(e-this.lastT)>.5)&&(this.nextT=e),this.lastT=e;let a=0;for(;this.nextT<e+.14&&a++<8;){let l=Ql[this.moodAt(this.nextT)]||Ql.void,o=30/l.bpm,u=Math.ceil(this.nextT/o-1e-6),f=u*o;f<e+.14&&this.step(l,u,s+Math.max(0,f-e)),this.nextT=f+o*.999}}step(e,t,n){let s=t%8,r=t%16;e.drum&&e.drum[s]&&this.drum(n,e.drum[s]),e.block&&e.block[s]&&this.block(n,e.block[s]),e.bell&&e.bell[r]&&this.bell(n,e.bell[r]*.2,293.66*(t%32<16?1:1.5));let a=e.mel2&&t%32>=16?e.mel2:e.mel;a&&a[r]!=null&&this.pluck(Mf(e,a[r]),n,e.vel,e.decay),e.erhu&&e.erhu[r]!=null&&this.erhu(Mf(e,e.erhu[r]),n,30/e.bpm*2.6,e.vel)}env(e,t,n,s,r){e.gain.setValueAtTime(1e-4,t),e.gain.exponentialRampToValueAtTime(Math.max(n,2e-4),t+s),e.gain.exponentialRampToValueAtTime(1e-4,t+s+r)}src(e){let t=this.ctx.createBufferSource();return t.buffer=this.noise,t.loop=!0,t.start(e,Math.random()),t}pluck(e,t,n=.15,s=1){let r=this.ctx,a=r.createGain(),l=r.createOscillator(),o=r.createOscillator(),u=r.createGain();l.type="triangle",o.type="sine",u.gain.value=.3,l.frequency.setValueAtTime(e*1.025,t),l.frequency.exponentialRampToValueAtTime(e,t+.05),o.frequency.value=e*2,l.connect(a),o.connect(u),u.connect(a),a.connect(this.bus),this.env(a,t,n,.004,s),l.start(t),o.start(t),l.stop(t+s+.1),o.stop(t+s+.1)}erhu(e,t,n,s=.12){let r=this.ctx,a=r.createOscillator(),l=r.createBiquadFilter(),o=r.createGain(),u=r.createOscillator(),f=r.createGain();a.type="sawtooth",a.frequency.setValueAtTime(e*.97,t),a.frequency.linearRampToValueAtTime(e,t+.12),l.type="lowpass",l.frequency.value=1700,l.Q.value=2,u.frequency.value=5.6,f.gain.setValueAtTime(0,t),f.gain.linearRampToValueAtTime(e*.012,t+.4),u.connect(f),f.connect(a.frequency),a.connect(l),l.connect(o),o.connect(this.bus),o.gain.setValueAtTime(1e-4,t),o.gain.linearRampToValueAtTime(s,t+.16),o.gain.setValueAtTime(s,t+n-.25),o.gain.linearRampToValueAtTime(1e-4,t+n),a.start(t),u.start(t),a.stop(t+n+.05),u.stop(t+n+.05)}drum(e,t=1){let n=this.ctx,s=n.createOscillator(),r=n.createGain();s.frequency.setValueAtTime(120,e),s.frequency.exponentialRampToValueAtTime(44,e+.2),s.connect(r),r.connect(this.bus),this.env(r,e,.5*t,.004,.42),s.start(e),s.stop(e+.6);let a=this.src(e),l=n.createBiquadFilter(),o=n.createGain();l.type="lowpass",l.frequency.value=900,a.connect(l),l.connect(o),o.connect(this.bus),this.env(o,e,.16*t,.002,.07),a.stop(e+.15)}block(e,t=1,n=1150){let s=this.ctx,r=s.createOscillator(),a=s.createGain();r.type="sine",r.frequency.value=n,r.connect(a),a.connect(this.bus),this.env(a,e,.22*t,.001,.07),r.start(e),r.stop(e+.12);let l=this.src(e),o=s.createBiquadFilter(),u=s.createGain();o.type="bandpass",o.frequency.value=n*1.6,o.Q.value=6,l.connect(o),o.connect(u),u.connect(this.bus),this.env(u,e,.3*t,.001,.035),l.stop(e+.08)}bell(e,t=.2,n=293.66){let s=this.ctx;[[1,1,4.5],[2.76,.5,3],[5.4,.25,1.8],[8.93,.12,1]].forEach(([r,a,l])=>{let o=s.createOscillator(),u=s.createGain();o.frequency.value=n*r,o.connect(u),u.connect(this.bus),this.env(u,e,t*a,.005,l),o.start(e),o.stop(e+l+.1)})}sweep(e,t,n,s,r,a=1.5,l="bandpass"){let o=this.ctx,u=this.src(e),f=o.createBiquadFilter(),x=o.createGain();f.type=l,f.Q.value=a,f.frequency.setValueAtTime(n,e),f.frequency.exponentialRampToValueAtTime(s,e+t),u.connect(f),f.connect(x),x.connect(this.bus),x.gain.setValueAtTime(1e-4,e),x.gain.linearRampToValueAtTime(r,e+t*.35),x.gain.linearRampToValueAtTime(1e-4,e+t),u.stop(e+t+.05)}tone(e,t,n,s,r,a,l=0){let o=this.ctx,u=o.createOscillator(),f=o.createGain();if(u.type=n,u.frequency.setValueAtTime(s,e),u.frequency.exponentialRampToValueAtTime(r,e+t),u.connect(f),f.connect(this.bus),f.gain.setValueAtTime(1e-4,e),f.gain.linearRampToValueAtTime(a,e+Math.min(.1,t*.3)),f.gain.linearRampToValueAtTime(1e-4,e+t),l){let x=o.createOscillator(),p=o.createGain();x.frequency.value=l,p.gain.value=a*.6,x.connect(p),p.connect(f.gain),x.start(e),x.stop(e+t)}u.start(e),u.stop(e+t+.05)}sfx(e){let t=this.ctx;if(!t||this.muted)return;let n=t.currentTime+.02;switch(e){case"whoosh":this.sweep(n,1.1,300,3200,.3);break;case"boom":this.sweep(n,1.4,500,60,.6,.7,"lowpass"),this.tone(n,1.2,"sine",70,28,.6);break;case"bell":this.bell(n,.3,220);break;case"shimmer":[0,2,4,5,7,9].forEach((s,r)=>this.pluck(587.33*Math.pow(2,wa[s%5]/12+Math.floor(s/5)),n+r*.055,.09,1.2));break;case"zap":this.sweep(n,.3,6e3,900,.3,4),this.tone(n,.35,"square",1800,200,.06);break;case"roar":this.tone(n,1.8,"sawtooth",95,48,.3,23),this.sweep(n,1.8,700,180,.35,.8,"lowpass");break;case"beam":this.tone(n,1.6,"sine",300,900,.14,14);break;case"fire":this.sweep(n,1.8,900,2600,.22,.8);break;case"drill":this.tone(n,2,"sawtooth",380,520,.07,38);break;case"bonk":this.block(n,1.4,820),this.drum(n,.7);break}}};var dt=i=>document.querySelector(i),sn=(i,e,t)=>{let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n},Ch=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function Sf(i={}){let e;try{e=new zl({canvas:dt("#gl"),antialias:!1,powerPreference:"high-performance"})}catch{dt("#nogl").hidden=!1,dt("#title").hidden=!0;return}e.toneMapping=hs,e.toneMappingExposure=1;let t=new Or,n=new cn(42,1,.3,3e4);t.add(n);let s=gf(t),r=yf(s,n),a=new Ft(4,4,{type:Xt,samples:4}),l=new Wl(e,a);l.addPass(new Xl(t,n));let o=new lr(new ue(4,4),.65,.5,1);l.addPass(o),l.addPass(new ql);let u=new ec(z=>xs(Math.min(Math.max(z,0),vn-.01)).mood),f="title",x=!1,p=0,g=0,_=performance.now(),c=0,d=Math.min(window.devicePixelRatio||1,2),h=0,m=matchMedia("(prefers-reduced-motion: reduce)").matches;function y(){let z=innerWidth,oe=innerHeight;e.setPixelRatio(d),e.setSize(z,oe,!1),l.setPixelRatio(d),l.setSize(z,oe),n.aspect=z/oe,c=f==="film"?Math.round(Math.min(oe*.12,Math.max(oe*.055,(oe-z/2.35)/2))):0,document.documentElement.style.setProperty("--lb",c+"px")}addEventListener("resize",y);function M(z){let oe=innerHeight-2*c,Z=innerWidth/oe,re=Math.tan(z*Math.PI/360);Z<16/9&&(re=Math.min(re*(16/9)/Z,1.25)),n.fov=2*Math.atan(re*innerHeight/oe)*180/Math.PI,n.updateProjectionMatrix()}let S={fade:dt("#fade"),flash:dt("#flash"),act:dt("#actcard"),place:dt("#place"),intel:dt("#intel"),end:dt("#end"),line:dt("#sub .line"),who:dt("#sub .who"),txt:dt("#sub .txt"),fill:dt(".fill"),knob:dt(".knob"),time:dt("#time"),play:dt("#play"),track:dt("#track"),drawer:dt("#drawer"),shots:dt("#shots")};dt("#runtime").textContent=`${Math.floor(vn/60)} \u5206 ${Math.round(vn%60)} \u79D2`,S.track.setAttribute("aria-valuemax",Math.round(vn));let w=dt(".segs");pr.forEach(z=>{let oe=sn("i");oe.style.flex=`${z.end-z.start} 1 0`,oe.append(sn("span",null,z.no==="\u5E8F\u5E55"||z.no==="\u5C3E\u58F0"?z.no:`${z.no.slice(1,2)} ${z.title}`)),oe.title=`${z.no} \xB7 ${z.title}`,w.append(oe)});let v=sn("ul","cast");Rh.forEach(([z,oe])=>{let Z=sn("li");Z.append(sn("b",null,z),document.createTextNode("\u3000"+oe)),v.append(Z)}),S.shots.append(v);let b={};pr.forEach((z,oe)=>{let Z=sn("h3");Z.append(sn("small",null,z.no),document.createTextNode(z.title)),S.shots.append(Z),gn.filter(re=>re.act===oe).forEach(re=>{let ye=sn("button","shot");ye.type="button";let Pe=sn("div","hd");Pe.append(sn("b",null,`\u955C ${re.id}`),sn("span",null,re.size),sn("span",null,`${re.dur}\u2033`),sn("span",null,Ch(re.start))),ye.append(Pe,sn("p","ds",re.desc)),re.lines.forEach(de=>{let Te=sn("p",de.who?"ln":"ln narr");de.who?Te.append(sn("b",null,de.who+"\u3000"),document.createTextNode(de.text)):Te.textContent=de.text,ye.append(Te)}),ye.addEventListener("click",()=>{L(re.start+.01),q(!0)}),S.shots.append(ye),b[re.id]=ye})});let C={},R=(z,oe,Z)=>{C[z]!==oe&&(C[z]=oe,Z(oe))},N=(z,oe,Z)=>R(oe,Math.round(Z*50)/50,re=>{z.style.opacity=re});function U(z,oe){let Z=0;z.first&&(Z=Math.max(Z,1-Ge(oe,.15,z.act===0?1.8:1))),z.last&&(Z=Math.max(Z,Ge(oe,z.dur-(z.end?2.4:.6),z.dur-.05))),N(S.fade,"fade",Z);let re=pr[z.act];N(S.act,"act",z.first&&z.act>0?Tt(oe,.05,2.7,.5):0),R("actName",z.act,()=>{S.act.querySelector(".no").textContent=re.no.split("").join(" "),S.act.querySelector(".name").textContent=re.title}),N(S.place,"place",z.place?Tt(oe,.9,z.dur-.5,.7):0),z.place&&R("placeName",z.place,Te=>{S.place.querySelector(".pl").textContent=Te}),N(S.intel,"intel",z.intel?Tt(oe,.35,z.dur-.25,.4):0),z.intel&&R("intelName",z.intel.name,()=>{let Te=S.intel;Te.querySelector(".nm").textContent=z.intel.name,Te.querySelector(".rank").textContent=z.intel.rank,Te.querySelector("p").textContent=z.intel.text;let xt=Te.querySelector(".lv");xt.textContent="\u5A01\u80C1 ";for(let Oe=0;Oe<5;Oe++)xt.append(sn("i",Oe<z.intel.level?"on":""))});let ye=z.lines.find(Te=>oe>=Te.at&&oe<Te.at+Te.dur);R("line",ye?z.id+ye.at:"",()=>{ye?(S.who.textContent=ye.who,S.who.hidden=!ye.who,S.txt.textContent=ye.text,S.line.className="line on"+(ye.who?"":" narr")):S.line.className=S.line.className.replace(" on","")});let Pe=z.end?Ge(oe,3.6,5.2):0;N(S.end,"end",Pe),R("endOn",Pe>.5,Te=>S.end.classList.toggle("off",!Te));let de=p/vn;S.fill.style.width=de*100+"%",S.knob.style.left=de*100+"%",R("time",Math.floor(p),Te=>{S.time.textContent=`${Ch(Te)} / ${Ch(vn)}`,S.track.setAttribute("aria-valuenow",Te)}),R("shot",z.id,Te=>{for(let xt in b)b[xt].classList.toggle("now",xt===Te);S.drawer.classList.contains("open")&&b[Te].scrollIntoView({block:"center",behavior:"smooth"})})}function q(z){z&&p>=vn-.05&&(p=0),x=z,S.play.textContent=z?"\u6682\u505C":"\u64AD\u653E",z&&u.start(),O()}function L(z){p=Math.min(vn-.01,Math.max(0,z)),u.nextT=null}function B(z=0,oe=!0){f="film",document.body.classList.add("film"),dt("#title").classList.add("gone"),document.activeElement?.blur?.(),L(z),y(),q(oe)}let Y;function O(){document.body.classList.remove("quiet"),clearTimeout(Y),f==="film"&&x&&!S.drawer.classList.contains("open")&&(Y=setTimeout(()=>document.body.classList.add("quiet"),2600))}addEventListener("pointermove",O),addEventListener("pointerdown",O),addEventListener("click",z=>{z.detail>0&&z.target.closest?.("button")?.blur()}),dt("#start").addEventListener("click",()=>{u.start(),B(0,!0)}),S.play.addEventListener("click",()=>q(!x)),dt("#again").addEventListener("click",()=>{L(0),q(!0)}),dt("#mute").addEventListener("click",z=>{u.setMuted(!u.muted),z.currentTarget.textContent=u.muted?"\u5F00\u58F0":"\u9759\u97F3"});let ee=z=>{S.drawer.classList.toggle("open",z),O(),S.drawer.classList.contains("open")&&b[xs(p).id].scrollIntoView({block:"center"})};dt("#openScript").addEventListener("click",()=>ee()),dt("#closeScript").addEventListener("click",()=>ee(!1)),dt("#copy").addEventListener("click",async z=>{let oe=z.currentTarget;try{await navigator.clipboard.writeText(xf()),oe.textContent="\u5DF2\u590D\u5236"}catch{oe.textContent="\u590D\u5236\u5931\u8D25"}setTimeout(()=>oe.textContent="\u590D\u5236\u5168\u6587",1800)}),dt("#fs").addEventListener("click",()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{})}catch{}}),dt("#gl").addEventListener("click",()=>{f==="film"&&q(!x)});let W=z=>{let oe=S.track.getBoundingClientRect();L((z.clientX-oe.left)/oe.width*vn)};S.track.addEventListener("pointerdown",z=>{S.track.setPointerCapture(z.pointerId),W(z)}),S.track.addEventListener("pointermove",z=>{S.track.hasPointerCapture(z.pointerId)&&W(z)});let ie=z=>{let oe=gn.indexOf(xs(p)),Z=Math.min(gn.length-1,Math.max(0,oe+z));L(gn[z<0&&p-gn[oe].start>1.2?oe:Z].start+.01)};addEventListener("keydown",z=>{if(!(z.target.closest?.("button")&&(z.key===" "||z.key==="Enter"))){if(f!=="film"){(z.key==="Enter"||z.key===" ")&&(z.preventDefault(),dt("#start").click());return}z.key===" "?(z.preventDefault(),q(!x)):z.key==="ArrowRight"?ie(1):z.key==="ArrowLeft"?ie(-1):z.key==="m"||z.key==="M"?dt("#mute").click():z.key==="s"||z.key==="S"?ee():z.key==="f"||z.key==="F"?dt("#fs").click():z.key==="Escape"&&ee(!1),O()}});function se(z){requestAnimationFrame(se);let oe=Math.min(.1,(z-_)/1e3);if(_=z,f==="title")m||(g+=oe),r.idle(g);else{if(x){let ye=p;p=Math.min(vn-.001,p+oe);let Pe=xs(p);if(Pe.sfx)for(let[de,Te]of Pe.sfx){let xt=Pe.start+de;ye<xt&&p>=xt&&u.sfx(Te)}p>=vn-.002&&q(!1)}let re=r.frame(p);U(re,p-re.start)}u.tick(p,f==="film"&&x),M(r.out.fov),o.strength=r.out.bloom,l.render();let Z=f==="film"?r.out.flash:0;N(S.flash,"flash",Z),Z>0&&R("flashColor",r.out.flashColor,re=>{S.flash.style.background=re,S.flash.style.mixBlendMode=re==="#000000"?"normal":"screen"}),oe>.045?++h>40&&d>.8&&(d=Math.max(.75,d-.25),h=0,y()):h=Math.max(0,h-1)}y(),i.started&&B(i.T||0,!1),requestAnimationFrame(se),window.claude?.hot?.snapshot?.(()=>({started:f==="film",T:p})),window.__film={SHOTS:gn,TOTAL:vn,show(z){f!=="film"?B(z,!1):(L(z),q(!1))},get T(){return p}}}window.claude?.hot?.ready?window.claude.hot.ready(Sf):Sf(window.claude?.hot?.data??{});})();
