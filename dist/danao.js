(()=>{var Xu=0,Qc=1,qu=2;var uo=1,Yu=2,pr=3,di=0,Yt=1,ft=2,Di=0,Qi=1,Pt=2,eh=3,th=4,Zu=5;var vs=100,$u=101,Ju=102,Ku=103,ju=104,Qu=200,ed=201,td=202,nd=203,nh=204,ih=205,id=206,sd=207,rd=208,od=209,ad=210,ld=211,cd=212,hd=213,ud=214,ya=0,Ma=1,Sa=2,js=3,Ea=4,ba=5,Ta=6,wa=7,sh=0,dd=1,fd=2,fi=0,fo=1,po=2,mo=3,_s=4,go=5,xo=6,vo=7;var rh=300,ys=301,mr=302,sl=303,rl=304,Qs=1e3,ai=1001,Aa=1002,nn=1003,pd=1004;var _o=1005;var Mn=1006,ol=1007;var Ni=1008;var bn=1009,oh=1010,ah=1011,gr=1012,al=1013,Qn=1014,zn=1015,Zt=1016,ll=1017,cl=1018,Ms=1020,lh=35902,ch=35899,hh=1021,uh=1022,ei=1023,Ri=1026,Ui=1027,hl=1028,ul=1029,es=1030,dl=1031;var fl=1033,yo=33776,Mo=33777,So=33778,Eo=33779,pl=35840,ml=35841,gl=35842,xl=35843,vl=36196,_l=37492,yl=37496,Ml=37488,Sl=37489,bo=37490,El=37491,bl=37808,Tl=37809,wl=37810,Al=37811,Rl=37812,Cl=37813,Pl=37814,Il=37815,Ll=37816,Dl=37817,Nl=37818,Ul=37819,Fl=37820,Ol=37821,Bl=36492,Hl=36494,Gl=36495,zl=36283,kl=36284,To=36285,Vl=36286;var Br=2300,Ra=2301,xa=2302,Wc=2303,Xc=2400,qc=2401,Yc=2402;var md=3200;var Wl=0,gd=1,Fi="",qt="srgb",Hr="srgb-linear",Gr="linear",Et="srgb";var va=7680;var xd=519,vd=512,_d=513,yd=514,dh=515,Md=516,Sd=517,fh=518,ph=519,mh=35044;var gh="300 es",Bn=2e3,er=2001;function up(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function dp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function zr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ed(){let i=zr("canvas");return i.style.display="block",i}var lu={},tr=null;function kr(...i){let e="THREE."+i.shift();tr?tr("log",e,...i):console.log(e,...i)}function bd(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ve(...i){i=bd(i);let e="THREE."+i.shift();if(tr)tr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ye(...i){i=bd(i);let e="THREE."+i.shift();if(tr)tr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Ur(...i){let e=i.join(" ");e in lu||(lu[e]=!0,Ve(...i))}function Td(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var wd={[ya]:ya,[Sa]:Ta,[Ea]:Ea,[js]:ba,[Ma]:Ma,[Ta]:Sa,[wa]:wa,[ba]:js},li=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var _a=Math.PI/180,Ca=180/Math.PI;function Ss(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(fn[i&255]+fn[i>>8&255]+fn[i>>16&255]+fn[i>>24&255]+"-"+fn[e&255]+fn[e>>8&255]+"-"+fn[e>>16&15|64]+fn[e>>24&255]+"-"+fn[t&63|128]+fn[t>>8&255]+"-"+fn[t>>16&255]+fn[t>>24&255]+fn[n&255]+fn[n>>8&255]+fn[n>>16&255]+fn[n>>24&255]).toLowerCase()}function ut(i,e,t){return Math.max(e,Math.min(t,i))}function fp(i,e){return(i%e+e)%e}function xc(i,e,t){return(1-t)*i+t*e}function Ad(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Xl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Rd(i,e){if(e.constructor===Float32Array)return i;let t=Xl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Cd(i,e){if(e.constructor===Float32Array)return i;let t=Xl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Sh=class Sh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Sh.prototype.isVector2=!0;var de=Sh,Hn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],f=n[s+3],d=r[o+0],p=r[o+1],g=r[o+2],M=r[o+3];if(f!==M||c!==d||l!==p||u!==g){let v=c*d+l*p+u*g+f*M;v<0&&(d=-d,p=-p,g=-g,M=-M,v=-v);let m=1-a;if(v<.9995){let S=Math.acos(v),C=Math.sin(S);m=Math.sin(m*S)/C,a=Math.sin(a*S)/C,c=c*m+d*a,l=l*m+p*a,u=u*m+g*a,f=f*m+M*a}else{c=c*m+d*a,l=l*m+p*a,u=u*m+g*a,f=f*m+M*a;let S=1/Math.sqrt(c*c+l*l+u*u+f*f);c*=S,l*=S,u*=S,f*=S}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],f=r[o],d=r[o+1],p=r[o+2],g=r[o+3];return e[t]=a*g+u*f+c*p-l*d,e[t+1]=c*g+u*d+l*f-a*p,e[t+2]=l*g+u*p+a*d-c*f,e[t+3]=u*g-a*f-c*d-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),f=a(r/2),d=c(n/2),p=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=d*u*f+l*p*g,this._y=l*p*f-d*u*g,this._z=l*u*g+d*p*f,this._w=l*u*f-d*p*g;break;case"YXZ":this._x=d*u*f+l*p*g,this._y=l*p*f-d*u*g,this._z=l*u*g-d*p*f,this._w=l*u*f+d*p*g;break;case"ZXY":this._x=d*u*f-l*p*g,this._y=l*p*f+d*u*g,this._z=l*u*g+d*p*f,this._w=l*u*f-d*p*g;break;case"ZYX":this._x=d*u*f-l*p*g,this._y=l*p*f+d*u*g,this._z=l*u*g-d*p*f,this._w=l*u*f+d*p*g;break;case"YZX":this._x=d*u*f+l*p*g,this._y=l*p*f+d*u*g,this._z=l*u*g-d*p*f,this._w=l*u*f-d*p*g;break;case"XZY":this._x=d*u*f-l*p*g,this._y=l*p*f-d*u*g,this._z=l*u*g+d*p*f,this._w=l*u*f+d*p*g;break;default:Ve("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],u=t[6],f=t[10],d=n+a+f;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(n>a&&n>f){let p=2*Math.sqrt(1+n-a-f);this._w=(u-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>f){let p=2*Math.sqrt(1+a-n-f);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+f-n-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ut(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Eh=class Eh{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(cu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(cu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),u=2*(a*t-r*s),f=2*(r*n-o*t);return this.x=t+c*l+o*f-a*u,this.y=n+c*u+a*l-r*f,this.z=s+c*f+r*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this.z=ut(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this.z=ut(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return vc.copy(this).projectOnVector(e),this.sub(vc)}reflect(e){return this.sub(vc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Eh.prototype.isVector3=!0;var F=Eh,vc=new F,cu=new Hn,bh=class bh{constructor(e,t,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],f=n[7],d=n[2],p=n[5],g=n[8],M=s[0],v=s[3],m=s[6],S=s[1],C=s[4],T=s[7],P=s[2],w=s[5],_=s[8];return r[0]=o*M+a*S+c*P,r[3]=o*v+a*C+c*w,r[6]=o*m+a*T+c*_,r[1]=l*M+u*S+f*P,r[4]=l*v+u*C+f*w,r[7]=l*m+u*T+f*_,r[2]=d*M+p*S+g*P,r[5]=d*v+p*C+g*w,r[8]=d*m+p*T+g*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],f=u*o-a*l,d=a*c-u*r,p=l*r-o*c,g=t*f+n*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/g;return e[0]=f*M,e[1]=(s*l-u*n)*M,e[2]=(a*n-s*o)*M,e[3]=d*M,e[4]=(u*t-s*c)*M,e[5]=(s*r-a*t)*M,e[6]=p*M,e[7]=(n*c-l*t)*M,e[8]=(o*t-n*r)*M,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return Ur("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(_c.makeScale(e,t)),this}rotate(e){return Ur("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(_c.makeRotation(-e)),this}translate(e,t){return Ur("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(_c.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};bh.prototype.isMatrix3=!0;var $e=bh,_c=new $e,hu=new $e().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),uu=new $e().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function pp(){let i={enabled:!0,workingColorSpace:Hr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Et&&(s.r=Ai(s.r),s.g=Ai(s.g),s.b=Ai(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Et&&(s.r=Ks(s.r),s.g=Ks(s.g),s.b=Ks(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fi?Gr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Hr]:{primaries:e,whitePoint:n,transfer:Gr,toXYZ:hu,fromXYZ:uu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:qt},outputColorSpaceConfig:{drawingBufferColorSpace:qt}},[qt]:{primaries:e,whitePoint:n,transfer:Et,toXYZ:hu,fromXYZ:uu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:qt}}}),i}var ht=pp();function Ai(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ks(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ds,Pa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ds===void 0&&(Ds=zr("canvas")),Ds.width=e.width,Ds.height=e.height;let s=Ds.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ds}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=zr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ai(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ai(t[n]/255)*255):t[n]=Ai(t[n]);return{data:t,width:e.width,height:e.height}}else return Ve("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},mp=0,nr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:mp++}),this.uuid=Ss(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(yc(s[o].image)):r.push(yc(s[o]))}else r=yc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function yc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Pa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ve("Texture: Unable to serialize Texture."),{})}var gp=0,Mc=new F,Sn=class i extends li{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ai,s=ai,r=Mn,o=Ni,a=ei,c=bn,l=i.DEFAULT_ANISOTROPY,u=Fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:gp++}),this.uuid=Ss(),this.name="",this.source=new nr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new de(0,0),this.repeat=new de(1,1),this.center=new de(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $e,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Mc).x}get height(){return this.source.getSize(Mc).y}get depth(){return this.source.getSize(Mc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ve(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ve(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==rh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Qs:e.x=e.x-Math.floor(e.x);break;case ai:e.x=e.x<0?0:1;break;case Aa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Qs:e.y=e.y-Math.floor(e.y);break;case ai:e.y=e.y<0?0:1;break;case Aa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Sn.DEFAULT_IMAGE=null;Sn.DEFAULT_MAPPING=rh;Sn.DEFAULT_ANISOTROPY=1;var Th=class Th{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],u=c[4],f=c[8],d=c[1],p=c[5],g=c[9],M=c[2],v=c[6],m=c[10];if(Math.abs(u-d)<.01&&Math.abs(f-M)<.01&&Math.abs(g-v)<.01){if(Math.abs(u+d)<.1&&Math.abs(f+M)<.1&&Math.abs(g+v)<.1&&Math.abs(l+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let C=(l+1)/2,T=(p+1)/2,P=(m+1)/2,w=(u+d)/4,_=(f+M)/4,h=(g+v)/4;return C>T&&C>P?C<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(C),s=w/n,r=_/n):T>P?T<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),n=w/s,r=h/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=_/r,s=h/r),this.set(n,s,r,t),this}let S=Math.sqrt((v-g)*(v-g)+(f-M)*(f-M)+(d-u)*(d-u));return Math.abs(S)<.001&&(S=1),this.x=(v-g)/S,this.y=(f-M)/S,this.z=(d-u)/S,this.w=Math.acos((l+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this.z=ut(this.z,e.z,t.z),this.w=ut(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this.z=ut(this.z,e,t),this.w=ut(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Th.prototype.isVector4=!0;var Ot=Th,Ia=class extends li{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Ot(0,0,e,t),this.scissorTest=!1,this.viewport=new Ot(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Sn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new nr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gt=class extends Ia{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Vr=class extends Sn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=nn,this.minFilter=nn,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var La=class extends Sn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=nn,this.minFilter=nn,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var il=class il{constructor(e,t,n,s,r,o,a,c,l,u,f,d,p,g,M,v){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,u,f,d,p,g,M,v)}set(e,t,n,s,r,o,a,c,l,u,f,d,p,g,M,v){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=u,m[10]=f,m[14]=d,m[3]=p,m[7]=g,m[11]=M,m[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new il().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Ns.setFromMatrixColumn(e,0).length(),r=1/Ns.setFromMatrixColumn(e,1).length(),o=1/Ns.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){let d=o*u,p=o*f,g=a*u,M=a*f;t[0]=c*u,t[4]=-c*f,t[8]=l,t[1]=p+g*l,t[5]=d-M*l,t[9]=-a*c,t[2]=M-d*l,t[6]=g+p*l,t[10]=o*c}else if(e.order==="YXZ"){let d=c*u,p=c*f,g=l*u,M=l*f;t[0]=d+M*a,t[4]=g*a-p,t[8]=o*l,t[1]=o*f,t[5]=o*u,t[9]=-a,t[2]=p*a-g,t[6]=M+d*a,t[10]=o*c}else if(e.order==="ZXY"){let d=c*u,p=c*f,g=l*u,M=l*f;t[0]=d-M*a,t[4]=-o*f,t[8]=g+p*a,t[1]=p+g*a,t[5]=o*u,t[9]=M-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let d=o*u,p=o*f,g=a*u,M=a*f;t[0]=c*u,t[4]=g*l-p,t[8]=d*l+M,t[1]=c*f,t[5]=M*l+d,t[9]=p*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let d=o*c,p=o*l,g=a*c,M=a*l;t[0]=c*u,t[4]=M-d*f,t[8]=g*f+p,t[1]=f,t[5]=o*u,t[9]=-a*u,t[2]=-l*u,t[6]=p*f+g,t[10]=d-M*f}else if(e.order==="XZY"){let d=o*c,p=o*l,g=a*c,M=a*l;t[0]=c*u,t[4]=-f,t[8]=l*u,t[1]=d*f+M,t[5]=o*u,t[9]=p*f-g,t[2]=g*f-p,t[6]=a*u,t[10]=M*f+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(xp,e,vp)}lookAt(e,t,n){let s=this.elements;return wn.subVectors(e,t),wn.lengthSq()===0&&(wn.z=1),wn.normalize(),ki.crossVectors(n,wn),ki.lengthSq()===0&&(Math.abs(n.z)===1?wn.x+=1e-4:wn.z+=1e-4,wn.normalize(),ki.crossVectors(n,wn)),ki.normalize(),Go.crossVectors(wn,ki),s[0]=ki.x,s[4]=Go.x,s[8]=wn.x,s[1]=ki.y,s[5]=Go.y,s[9]=wn.y,s[2]=ki.z,s[6]=Go.z,s[10]=wn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],f=n[5],d=n[9],p=n[13],g=n[2],M=n[6],v=n[10],m=n[14],S=n[3],C=n[7],T=n[11],P=n[15],w=s[0],_=s[4],h=s[8],E=s[12],x=s[1],y=s[5],A=s[9],D=s[13],I=s[2],U=s[6],H=s[10],O=s[14],Z=s[3],V=s[7],Q=s[11],re=s[15];return r[0]=o*w+a*x+c*I+l*Z,r[4]=o*_+a*y+c*U+l*V,r[8]=o*h+a*A+c*H+l*Q,r[12]=o*E+a*D+c*O+l*re,r[1]=u*w+f*x+d*I+p*Z,r[5]=u*_+f*y+d*U+p*V,r[9]=u*h+f*A+d*H+p*Q,r[13]=u*E+f*D+d*O+p*re,r[2]=g*w+M*x+v*I+m*Z,r[6]=g*_+M*y+v*U+m*V,r[10]=g*h+M*A+v*H+m*Q,r[14]=g*E+M*D+v*O+m*re,r[3]=S*w+C*x+T*I+P*Z,r[7]=S*_+C*y+T*U+P*V,r[11]=S*h+C*A+T*H+P*Q,r[15]=S*E+C*D+T*O+P*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],u=e[2],f=e[6],d=e[10],p=e[14],g=e[3],M=e[7],v=e[11],m=e[15],S=c*p-l*d,C=a*p-l*f,T=a*d-c*f,P=o*p-l*u,w=o*d-c*u,_=o*f-a*u;return t*(M*S-v*C+m*T)-n*(g*S-v*P+m*w)+s*(g*C-M*P+m*_)-r*(g*T-M*w+v*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],c=e[2],l=e[6],u=e[10];return t*(o*u-a*l)-n*(r*u-a*c)+s*(r*l-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],f=e[9],d=e[10],p=e[11],g=e[12],M=e[13],v=e[14],m=e[15],S=t*a-n*o,C=t*c-s*o,T=t*l-r*o,P=n*c-s*a,w=n*l-r*a,_=s*l-r*c,h=u*M-f*g,E=u*v-d*g,x=u*m-p*g,y=f*v-d*M,A=f*m-p*M,D=d*m-p*v,I=S*D-C*A+T*y+P*x-w*E+_*h;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let U=1/I;return e[0]=(a*D-c*A+l*y)*U,e[1]=(s*A-n*D-r*y)*U,e[2]=(M*_-v*w+m*P)*U,e[3]=(d*w-f*_-p*P)*U,e[4]=(c*x-o*D-l*E)*U,e[5]=(t*D-s*x+r*E)*U,e[6]=(v*T-g*_-m*C)*U,e[7]=(u*_-d*T+p*C)*U,e[8]=(o*A-a*x+l*h)*U,e[9]=(n*x-t*A-r*h)*U,e[10]=(g*w-M*T+m*S)*U,e[11]=(f*T-u*w-p*S)*U,e[12]=(a*E-o*y-c*h)*U,e[13]=(t*y-n*E+s*h)*U,e[14]=(M*C-g*P-v*S)*U,e[15]=(u*P-f*C+d*S)*U,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,u=o+o,f=a+a,d=r*l,p=r*u,g=r*f,M=o*u,v=o*f,m=a*f,S=c*l,C=c*u,T=c*f,P=n.x,w=n.y,_=n.z;return s[0]=(1-(M+m))*P,s[1]=(p+T)*P,s[2]=(g-C)*P,s[3]=0,s[4]=(p-T)*w,s[5]=(1-(d+m))*w,s[6]=(v+S)*w,s[7]=0,s[8]=(g+C)*_,s[9]=(v-S)*_,s[10]=(1-(d+M))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=Ns.set(s[0],s[1],s[2]).length(),a=Ns.set(s[4],s[5],s[6]).length(),c=Ns.set(s[8],s[9],s[10]).length();r<0&&(o=-o),qn.copy(this);let l=1/o,u=1/a,f=1/c;return qn.elements[0]*=l,qn.elements[1]*=l,qn.elements[2]*=l,qn.elements[4]*=u,qn.elements[5]*=u,qn.elements[6]*=u,qn.elements[8]*=f,qn.elements[9]*=f,qn.elements[10]*=f,t.setFromRotationMatrix(qn),n.x=o,n.y=a,n.z=c,this}makePerspective(e,t,n,s,r,o,a=Bn,c=!1){let l=this.elements,u=2*r/(t-e),f=2*r/(n-s),d=(t+e)/(t-e),p=(n+s)/(n-s),g,M;if(c)g=r/(o-r),M=o*r/(o-r);else if(a===Bn)g=-(o+r)/(o-r),M=-2*o*r/(o-r);else if(a===er)g=-o/(o-r),M=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=f,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=M,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Bn,c=!1){let l=this.elements,u=2/(t-e),f=2/(n-s),d=-(t+e)/(t-e),p=-(n+s)/(n-s),g,M;if(c)g=1/(o-r),M=o/(o-r);else if(a===Bn)g=-2/(o-r),M=-(o+r)/(o-r);else if(a===er)g=-1/(o-r),M=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=f,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=M,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};il.prototype.isMatrix4=!0;var vt=il,Ns=new F,qn=new vt,xp=new F(0,0,0),vp=new F(1,1,1),ki=new F,Go=new F,wn=new F,du=new vt,fu=new Hn,Ci=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],f=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ut(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(ut(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ut(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ut(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-ut(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:Ve("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return du.makeRotationFromQuaternion(e),this.setFromRotationMatrix(du,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return fu.setFromEuler(this),this.setFromQuaternion(fu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ci.DEFAULT_ORDER="XYZ";var Wr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},_p=0,pu=new F,Us=new Hn,Si=new vt,zo=new F,Tr=new F,yp=new F,Mp=new Hn,mu=new F(1,0,0),gu=new F(0,1,0),xu=new F(0,0,1),vu={type:"added"},Sp={type:"removed"},Fs={type:"childadded",child:null},Sc={type:"childremoved",child:null},At=class i extends li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_p++}),this.uuid=Ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new Ci,n=new Hn,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new vt},normalMatrix:{value:new $e}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Wr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Us.setFromAxisAngle(e,t),this.quaternion.multiply(Us),this}rotateOnWorldAxis(e,t){return Us.setFromAxisAngle(e,t),this.quaternion.premultiply(Us),this}rotateX(e){return this.rotateOnAxis(mu,e)}rotateY(e){return this.rotateOnAxis(gu,e)}rotateZ(e){return this.rotateOnAxis(xu,e)}translateOnAxis(e,t){return pu.copy(e).applyQuaternion(this.quaternion),this.position.add(pu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(mu,e)}translateY(e){return this.translateOnAxis(gu,e)}translateZ(e){return this.translateOnAxis(xu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Si.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?zo.copy(e):zo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Si.lookAt(Tr,zo,this.up):Si.lookAt(zo,Tr,this.up),this.quaternion.setFromRotationMatrix(Si),s&&(Si.extractRotation(s.matrixWorld),Us.setFromRotationMatrix(Si),this.quaternion.premultiply(Us.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ye("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(vu),Fs.child=e,this.dispatchEvent(Fs),Fs.child=null):Ye("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Sp),Sc.child=e,this.dispatchEvent(Sc),Sc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Si.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Si.multiply(e.parent.matrixWorld)),e.applyMatrix4(Si),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(vu),Fs.child=e,this.dispatchEvent(Fs),Fs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,e,yp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,Mp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let f=c[l];r(e.shapes,f)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),f=o(e.shapes),d=o(e.skeletons),p=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};At.DEFAULT_UP=new F(0,1,0);At.DEFAULT_MATRIX_AUTO_UPDATE=!0;At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var fe=class extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ep={type:"move"},ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let M of e.hand.values()){let v=t.getJointPose(M,n),m=this._getHandJoint(l,M);v!==null&&(m.matrix.fromArray(v.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=v.radius),m.visible=v!==null}let u=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],d=u.position.distanceTo(f.position),p=.02,g=.005;l.inputState.pinching&&d>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Ep)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new fe;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Pd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vi={h:0,s:0,l:0},ko={h:0,s:0,l:0};function Ec(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=qt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ht.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ht.workingColorSpace){return this.r=e,this.g=t,this.b=n,ht.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ht.workingColorSpace){if(e=fp(e,1),t=ut(t,0,1),n=ut(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Ec(o,r,e+1/3),this.g=Ec(o,r,e),this.b=Ec(o,r,e-1/3)}return ht.colorSpaceToWorking(this,s),this}setStyle(e,t=qt){function n(r){r!==void 0&&parseFloat(r)<1&&Ve("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ve("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ve("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=qt){let n=Pd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ve("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ai(e.r),this.g=Ai(e.g),this.b=Ai(e.b),this}copyLinearToSRGB(e){return this.r=Ks(e.r),this.g=Ks(e.g),this.b=Ks(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=qt){return ht.workingToColorSpace(pn.copy(this),e),Math.round(ut(pn.r*255,0,255))*65536+Math.round(ut(pn.g*255,0,255))*256+Math.round(ut(pn.b*255,0,255))}getHexString(e=qt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ht.workingColorSpace){ht.workingToColorSpace(pn.copy(this),t);let n=pn.r,s=pn.g,r=pn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let f=o-a;switch(l=u<=.5?f/(o+a):f/(2-o-a),o){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=ht.workingColorSpace){return ht.workingToColorSpace(pn.copy(this),t),e.r=pn.r,e.g=pn.g,e.b=pn.b,e}getStyle(e=qt){ht.workingToColorSpace(pn.copy(this),e);let t=pn.r,n=pn.g,s=pn.b;return e!==qt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Vi),this.setHSL(Vi.h+e,Vi.s+t,Vi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Vi),e.getHSL(ko);let n=xc(Vi.h,ko.h,t),s=xc(Vi.s,ko.s,t),r=xc(Vi.l,ko.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pn=new He;He.NAMES=Pd;var Xr=class extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ci,this.environmentIntensity=1,this.environmentRotation=new Ci,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Yn=new F,Ei=new F,bc=new F,bi=new F,Os=new F,Bs=new F,_u=new F,Tc=new F,wc=new F,Ac=new F,Rc=new Ot,Cc=new Ot,Pc=new Ot,oi=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Yn.subVectors(e,t),s.cross(Yn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Yn.subVectors(s,t),Ei.subVectors(n,t),bc.subVectors(e,t);let o=Yn.dot(Yn),a=Yn.dot(Ei),c=Yn.dot(bc),l=Ei.dot(Ei),u=Ei.dot(bc),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;let d=1/f,p=(l*c-a*u)*d,g=(o*u-a*c)*d;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,bi)===null?!1:bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,bi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,bi.x),c.addScaledVector(o,bi.y),c.addScaledVector(a,bi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return Rc.setScalar(0),Cc.setScalar(0),Pc.setScalar(0),Rc.fromBufferAttribute(e,t),Cc.fromBufferAttribute(e,n),Pc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Rc,r.x),o.addScaledVector(Cc,r.y),o.addScaledVector(Pc,r.z),o}static isFrontFacing(e,t,n,s){return Yn.subVectors(n,t),Ei.subVectors(e,t),Yn.cross(Ei).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Yn.subVectors(this.c,this.b),Ei.subVectors(this.a,this.b),Yn.cross(Ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Os.subVectors(s,n),Bs.subVectors(r,n),Tc.subVectors(e,n);let c=Os.dot(Tc),l=Bs.dot(Tc);if(c<=0&&l<=0)return t.copy(n);wc.subVectors(e,s);let u=Os.dot(wc),f=Bs.dot(wc);if(u>=0&&f<=u)return t.copy(s);let d=c*f-u*l;if(d<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),t.copy(n).addScaledVector(Os,o);Ac.subVectors(e,r);let p=Os.dot(Ac),g=Bs.dot(Ac);if(g>=0&&p<=g)return t.copy(r);let M=p*l-c*g;if(M<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(Bs,a);let v=u*g-p*f;if(v<=0&&f-u>=0&&p-g>=0)return _u.subVectors(r,s),a=(f-u)/(f-u+(p-g)),t.copy(s).addScaledVector(_u,a);let m=1/(v+M+d);return o=M*m,a=d*m,t.copy(n).addScaledVector(Os,o).addScaledVector(Bs,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ci=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Zn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Zn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Zn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Zn):Zn.fromBufferAttribute(r,o),Zn.applyMatrix4(e.matrixWorld),this.expandByPoint(Zn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Vo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Vo.copy(n.boundingBox)),Vo.applyMatrix4(e.matrixWorld),this.union(Vo)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Zn),Zn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(wr),Wo.subVectors(this.max,wr),Hs.subVectors(e.a,wr),Gs.subVectors(e.b,wr),zs.subVectors(e.c,wr),Wi.subVectors(Gs,Hs),Xi.subVectors(zs,Gs),hs.subVectors(Hs,zs);let t=[0,-Wi.z,Wi.y,0,-Xi.z,Xi.y,0,-hs.z,hs.y,Wi.z,0,-Wi.x,Xi.z,0,-Xi.x,hs.z,0,-hs.x,-Wi.y,Wi.x,0,-Xi.y,Xi.x,0,-hs.y,hs.x,0];return!Ic(t,Hs,Gs,zs,Wo)||(t=[1,0,0,0,1,0,0,0,1],!Ic(t,Hs,Gs,zs,Wo))?!1:(Xo.crossVectors(Wi,Xi),t=[Xo.x,Xo.y,Xo.z],Ic(t,Hs,Gs,zs,Wo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Zn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Zn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ti),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ti=[new F,new F,new F,new F,new F,new F,new F,new F],Zn=new F,Vo=new ci,Hs=new F,Gs=new F,zs=new F,Wi=new F,Xi=new F,hs=new F,wr=new F,Wo=new F,Xo=new F,us=new F;function Ic(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){us.fromArray(i,r);let a=s.x*Math.abs(us.x)+s.y*Math.abs(us.y)+s.z*Math.abs(us.z),c=e.dot(us),l=t.dot(us),u=n.dot(us);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var kt=new F,qo=new de,bp=0,St=class extends li{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:bp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=mh,this.updateRanges=[],this.gpuType=zn,this.version=0,this._normalizationScale=e!==void 0?Xl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)qo.fromBufferAttribute(this,t),qo.applyMatrix3(e),this.setXY(t,qo.x,qo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix3(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix4(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyNormalMatrix(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.transformDirection(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Rd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Cd(e,this.array)}};var qr=class extends St{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Yr=class extends St{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var et=class extends St{constructor(e,t,n){super(new Float32Array(e),t,n)}},Tp=new ci,Ar=new F,Lc=new F,hi=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Tp.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ar.subVectors(e,this.center);let t=Ar.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ar,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Lc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ar.copy(e.center).add(Lc)),this.expandByPoint(Ar.copy(e.center).sub(Lc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},wp=0,On=new vt,Dc=new At,ks=new F,An=new ci,Rr=new ci,tn=new F,xt=class i extends li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:wp++}),this.uuid=Ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(up(e)?Yr:qr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new $e().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return On.makeRotationFromQuaternion(e),this.applyMatrix4(On),this}rotateX(e){return On.makeRotationX(e),this.applyMatrix4(On),this}rotateY(e){return On.makeRotationY(e),this.applyMatrix4(On),this}rotateZ(e){return On.makeRotationZ(e),this.applyMatrix4(On),this}translate(e,t,n){return On.makeTranslation(e,t,n),this.applyMatrix4(On),this}scale(e,t,n){return On.makeScale(e,t,n),this.applyMatrix4(On),this}lookAt(e){return Dc.lookAt(e),Dc.updateMatrix(),this.applyMatrix4(Dc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ks).negate(),this.translate(ks.x,ks.y,ks.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new et(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ve("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ci);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];An.setFromBufferAttribute(r),this.morphTargetsRelative?(tn.addVectors(this.boundingBox.min,An.min),this.boundingBox.expandByPoint(tn),tn.addVectors(this.boundingBox.max,An.max),this.boundingBox.expandByPoint(tn)):(this.boundingBox.expandByPoint(An.min),this.boundingBox.expandByPoint(An.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(An.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Rr.setFromBufferAttribute(a),this.morphTargetsRelative?(tn.addVectors(An.min,Rr.min),An.expandByPoint(tn),tn.addVectors(An.max,Rr.max),An.expandByPoint(tn)):(An.expandByPoint(Rr.min),An.expandByPoint(Rr.max))}An.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)tn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(tn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)tn.fromBufferAttribute(a,l),c&&(ks.fromBufferAttribute(e,l),tn.add(ks)),s=Math.max(s,n.distanceToSquared(tn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new St(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let E=0;E<n.count;E++)a[E]=new F,c[E]=new F;let u=new F,f=new F,d=new F,p=new de,g=new de,M=new de,v=new F,m=new F;function S(E,x,y){l[E]=l[x]=l[y]=1,u.fromBufferAttribute(n,E),f.fromBufferAttribute(n,x),d.fromBufferAttribute(n,y),p.fromBufferAttribute(r,E),g.fromBufferAttribute(r,x),M.fromBufferAttribute(r,y),f.sub(u),d.sub(u),g.sub(p),M.sub(p);let A=1/(g.x*M.y-M.x*g.y);isFinite(A)&&(v.copy(f).multiplyScalar(M.y).addScaledVector(d,-g.y).multiplyScalar(A),m.copy(d).multiplyScalar(g.x).addScaledVector(f,-M.x).multiplyScalar(A),a[E].add(v),a[x].add(v),a[y].add(v),c[E].add(m),c[x].add(m),c[y].add(m))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let E=0,x=C.length;E<x;++E){let y=C[E],A=y.start,D=y.count;for(let I=A,U=A+D;I<U;I+=3)S(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let T=new F,P=new F,w=new F,_=new F;function h(E){w.fromBufferAttribute(s,E),_.copy(w);let x=a[E];T.copy(x),T.sub(w.multiplyScalar(w.dot(x))).normalize(),P.crossVectors(_,x);let A=P.dot(c[E])<0?-1:1;o.setXYZW(E,T.x,T.y,T.z,A)}for(let E=0,x=n.count;E<x;++E)l[E]&&h(E);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new St(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new F,r=new F,o=new F,a=new F,c=new F,l=new F,u=new F,f=new F;if(e)for(let d=0,p=e.count;d<p;d+=3){let g=e.getX(d+0),M=e.getX(d+1),v=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,M),o.fromBufferAttribute(t,v),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,M),l.fromBufferAttribute(n,v),a.add(u),c.add(u),l.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(M,c.x,c.y,c.z),n.setXYZ(v,l.x,l.y,l.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)tn.fromBufferAttribute(e,t),tn.normalize(),e.setXYZ(t,tn.x,tn.y,tn.z)}toNonIndexed(){function e(a,c){let l=a.array,u=a.itemSize,f=a.normalized,d=new l.constructor(c.length*u),p=0,g=0;for(let M=0,v=c.length;M<v;M++){a.isInterleavedBufferAttribute?p=c[M]*a.data.stride+a.offset:p=c[M]*u;for(let m=0;m<u;m++)d[g++]=l[p++]}return new St(d,u,f)}if(this.index===null)return Ve("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,f=l.length;u<f;u++){let d=l[u],p=e(d,n);c.push(p)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let f=0,d=l.length;f<d;f++){let p=l[f];u.push(p.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],f=r[l];for(let d=0,p=f.length;d<p;d++)u.push(f[d].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=mh,this.updateRanges=[],this.version=0,this.uuid=Ss()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=yu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=yu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function yu(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Ss()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var yn=new F,sr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Xl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.applyMatrix4(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.applyNormalMatrix(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.transformDirection(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){kr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new St(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){kr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Rd(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Cd(e,this.data.array)}},Nc=new F,Ap=new F,Rp=new $e,$n=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Nc.subVectors(n,t).cross(Ap.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Nc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Rp.getNormalMatrix(e),s=this.coplanarPoint(Nc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Cp=0,Jn=class extends li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=Ss(),this.name="",this.type="Material",this.blending=Qi,this.side=di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=nh,this.blendDst=ih,this.blendEquation=vs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=js,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=va,this.stencilZFail=va,this.stencilZPass=va,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ve(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ve(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new He().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new $n().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new de().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new de().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},rr=class extends Jn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new He(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Vs,Cr=new F,Ws=new F,Xs=new F,qs=new de,Pr=new de,Id=new vt,Yo=new F,Ir=new F,Zo=new F,Mu=new de,Uc=new de,Su=new de,$r=class extends At{constructor(e=new rr){if(super(),this.isSprite=!0,this.type="Sprite",Vs===void 0){Vs=new xt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Zr(t,5);Vs.setIndex([0,1,2,0,2,3]),Vs.setAttribute("position",new sr(n,3,0,!1)),Vs.setAttribute("uv",new sr(n,2,3,!1))}this.geometry=Vs,this.material=e,this.center=new de(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ye('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ws.setFromMatrixScale(this.matrixWorld),Id.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Xs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ws.multiplyScalar(-Xs.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;$o(Yo.set(-.5,-.5,0),Xs,o,Ws,s,r),$o(Ir.set(.5,-.5,0),Xs,o,Ws,s,r),$o(Zo.set(.5,.5,0),Xs,o,Ws,s,r),Mu.set(0,0),Uc.set(1,0),Su.set(1,1);let a=e.ray.intersectTriangle(Yo,Ir,Zo,!1,Cr);if(a===null&&($o(Ir.set(-.5,.5,0),Xs,o,Ws,s,r),Uc.set(0,1),a=e.ray.intersectTriangle(Yo,Zo,Ir,!1,Cr),a===null))return;let c=e.ray.origin.distanceTo(Cr);c<e.near||c>e.far||t.push({distance:c,point:Cr.clone(),uv:oi.getInterpolation(Cr,Yo,Ir,Zo,Mu,Uc,Su,new de),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function $o(i,e,t,n,s,r){qs.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Pr.x=r*qs.x-s*qs.y,Pr.y=s*qs.x+r*qs.y):Pr.copy(qs),i.copy(e),i.x+=Pr.x,i.y+=Pr.y,i.applyMatrix4(Id)}var wi=new F,Fc=new F,Jo=new F,Ko=new F,or=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=wi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(wi.copy(this.origin).addScaledVector(this.direction,t),wi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Fc.copy(e).add(t).multiplyScalar(.5),Jo.copy(t).sub(e).normalize(),Ko.copy(this.origin).sub(Fc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Jo),a=Ko.dot(this.direction),c=-Ko.dot(Jo),l=Ko.lengthSq(),u=Math.abs(1-o*o),f,d,p,g;if(u>0)if(f=o*c-a,d=o*a-c,g=r*u,f>=0)if(d>=-g)if(d<=g){let M=1/u;f*=M,d*=M,p=f*(f+o*d+2*a)+d*(o*f+d+2*c)+l}else d=r,f=Math.max(0,-(o*d+a)),p=-f*f+d*(d+2*c)+l;else d=-r,f=Math.max(0,-(o*d+a)),p=-f*f+d*(d+2*c)+l;else d<=-g?(f=Math.max(0,-(-o*r+a)),d=f>0?-r:Math.min(Math.max(-r,-c),r),p=-f*f+d*(d+2*c)+l):d<=g?(f=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+l):(f=Math.max(0,-(o*r+a)),d=f>0?r:Math.min(Math.max(-r,-c),r),p=-f*f+d*(d+2*c)+l);else d=o>0?-r:r,f=Math.max(0,-(o*d+a)),p=-f*f+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Fc).addScaledVector(Jo,d),p}intersectSphere(e,t){if(e.radius<0)return null;wi.subVectors(e.center,this.origin);let n=wi.dot(this.direction),s=wi.dot(wi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),u>=0?(r=(e.min.y-d.y)*u,o=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,o=(e.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(e.min.z-d.z)*f,c=(e.max.z-d.z)*f):(a=(e.max.z-d.z)*f,c=(e.min.z-d.z)*f),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,wi)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,f=e.x-o.x,d=e.y-o.y,p=e.z-o.z,g=t.x-o.x,M=t.y-o.y,v=t.z-o.z,m=n.x-o.x,S=n.y-o.y,C=n.z-o.z,T=Math.abs(c),P=Math.abs(l),w=Math.abs(u),_,h,E,x,y,A,D,I,U,H,O,Z;if(T>=P&&T>=w?(E=c,A=f,U=g,Z=m,c>=0?(_=l,h=u,x=d,y=p,D=M,I=v,H=S,O=C):(_=u,h=l,x=p,y=d,D=v,I=M,H=C,O=S)):P>=w?(E=l,A=d,U=M,Z=S,l>=0?(_=u,h=c,x=p,y=f,D=v,I=g,H=C,O=m):(_=c,h=u,x=f,y=p,D=g,I=v,H=m,O=C)):(E=u,A=p,U=v,Z=C,u>=0?(_=c,h=l,x=f,y=d,D=g,I=M,H=m,O=S):(_=l,h=c,x=d,y=f,D=M,I=g,H=S,O=m)),E===0)return null;let V=_/E,Q=h/E,re=1/E,W=x-V*A,le=y-Q*A,$=D-V*U,ae=I-Q*U,Ee=H-V*Z,Ne=O-Q*Z,me=Ee*ae-Ne*$,ke=W*Ne-le*Ee,Qe=$*le-ae*W;if(s){if(me<0||ke<0||Qe<0)return null}else if((me<0||ke<0||Qe<0)&&(me>0||ke>0||Qe>0))return null;let Ge=me+ke+Qe;if(Ge===0)return null;let yt=re*(me*A+ke*U+Qe*Z);return(Ge>0?yt<0:yt>0)?null:this.at(yt/Ge,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ln=class extends Jn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ci,this.combine=sh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Eu=new vt,ds=new or,jo=new hi,bu=new F,Qo=new F,ea=new F,ta=new F,Oc=new F,na=new F,Tu=new F,ia=new F,Nt=class extends At{constructor(e=new xt,t=new ln){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){na.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],f=r[c];u!==0&&(Oc.fromBufferAttribute(f,e),o?na.addScaledVector(Oc,u):na.addScaledVector(Oc.sub(t),u))}t.add(na)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),jo.copy(n.boundingSphere),jo.applyMatrix4(r),ds.copy(e.ray).recast(e.near),!(jo.containsPoint(ds.origin)===!1&&(ds.intersectSphere(jo,bu)===null||ds.origin.distanceToSquared(bu)>(e.far-e.near)**2))&&(Eu.copy(r).invert(),ds.copy(e.ray).applyMatrix4(Eu),!(n.boundingBox!==null&&ds.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ds)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,d=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,M=d.length;g<M;g++){let v=d[g],m=o[v.materialIndex],S=Math.max(v.start,p.start),C=Math.min(a.count,Math.min(v.start+v.count,p.start+p.count));for(let T=S,P=C;T<P;T+=3){let w=a.getX(T),_=a.getX(T+1),h=a.getX(T+2);s=sa(this,m,e,n,l,u,f,w,_,h),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),M=Math.min(a.count,p.start+p.count);for(let v=g,m=M;v<m;v+=3){let S=a.getX(v),C=a.getX(v+1),T=a.getX(v+2);s=sa(this,o,e,n,l,u,f,S,C,T),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,M=d.length;g<M;g++){let v=d[g],m=o[v.materialIndex],S=Math.max(v.start,p.start),C=Math.min(c.count,Math.min(v.start+v.count,p.start+p.count));for(let T=S,P=C;T<P;T+=3){let w=T,_=T+1,h=T+2;s=sa(this,m,e,n,l,u,f,w,_,h),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),M=Math.min(c.count,p.start+p.count);for(let v=g,m=M;v<m;v+=3){let S=v,C=v+1,T=v+2;s=sa(this,o,e,n,l,u,f,S,C,T),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}}};function Pp(i,e,t,n,s,r,o,a){let c;if(e.side===Yt?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===di,a),c===null)return null;ia.copy(a),ia.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(ia);return l<t.near||l>t.far?null:{distance:l,point:ia.clone(),object:i}}function sa(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Qo),i.getVertexPosition(c,ea),i.getVertexPosition(l,ta);let u=Pp(i,e,t,n,Qo,ea,ta,Tu);if(u){let f=new F;oi.getBarycoord(Tu,Qo,ea,ta,f),s&&(u.uv=oi.getInterpolatedAttribute(s,a,c,l,f,new de)),r&&(u.uv1=oi.getInterpolatedAttribute(r,a,c,l,f,new de)),o&&(u.normal=oi.getInterpolatedAttribute(o,a,c,l,f,new F),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new F,materialIndex:0};oi.getNormal(Qo,ea,ta,d.normal),u.face=d,u.barycoord=f}return u}var Jr=class extends Sn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=nn,u=nn,f,d){super(null,o,a,c,l,u,s,r,f,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ar=class extends St{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ys=new vt,wu=new vt,ra=[],Au=new ci,Ip=new vt,Lr=new Nt,Dr=new hi,Rn=class extends Nt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ar(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ip)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ci),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ys),Au.copy(e.boundingBox).applyMatrix4(Ys),this.boundingBox.union(Au)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new hi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ys),Dr.copy(e.boundingSphere).applyMatrix4(Ys),this.boundingSphere.union(Dr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Lr.geometry=this.geometry,Lr.material=this.material,Lr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Dr.copy(this.boundingSphere),Dr.applyMatrix4(n),e.ray.intersectsSphere(Dr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ys),wu.multiplyMatrices(n,Ys),Lr.matrixWorld=wu,Lr.raycast(e,ra);for(let o=0,a=ra.length;o<a;o++){let c=ra[o];c.instanceId=r,c.object=this,t.push(c)}ra.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ar(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Jr(new Float32Array(s*this.count),s,this.count,hl,zn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},fs=new hi,Lp=new de(.5,.5),oa=new F,Yi=class{constructor(e=new $n,t=new $n,n=new $n,s=new $n,r=new $n,o=new $n){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Bn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],f=r[5],d=r[6],p=r[7],g=r[8],M=r[9],v=r[10],m=r[11],S=r[12],C=r[13],T=r[14],P=r[15];if(s[0].setComponents(l-o,p-u,m-g,P-S).normalize(),s[1].setComponents(l+o,p+u,m+g,P+S).normalize(),s[2].setComponents(l+a,p+f,m+M,P+C).normalize(),s[3].setComponents(l-a,p-f,m-M,P-C).normalize(),n)s[4].setComponents(c,d,v,T).normalize(),s[5].setComponents(l-c,p-d,m-v,P-T).normalize();else if(s[4].setComponents(l-c,p-d,m-v,P-T).normalize(),t===Bn)s[5].setComponents(l+c,p+d,m+v,P+T).normalize();else if(t===er)s[5].setComponents(c,d,v,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),fs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),fs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(fs)}intersectsSprite(e){fs.center.set(0,0,0);let t=Lp.distanceTo(e.center);return fs.radius=.7071067811865476+t,fs.applyMatrix4(e.matrixWorld),this.intersectsSphere(fs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(oa.x=s.normal.x>0?e.max.x:e.min.x,oa.y=s.normal.y>0?e.max.y:e.min.y,oa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(oa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ru=new vt,Da=class i{constructor(){this.coordinateSystem=Bn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Ru.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Yi),n[s].setFromProjectionMatrix(Ru,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Yi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Zi=class extends Jn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new He(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Na=new F,Ua=new F,Cu=new vt,Nr=new or,aa=new hi,Bc=new F,Pu=new F,Fa=class extends At{constructor(e=new xt,t=new Zi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Na.fromBufferAttribute(t,s-1),Ua.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Na.distanceTo(Ua);e.setAttribute("lineDistance",new et(n,1))}else Ve("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),aa.copy(n.boundingSphere),aa.applyMatrix4(s),aa.radius+=r,e.ray.intersectsSphere(aa)===!1)return;Cu.copy(s).invert(),Nr.copy(e.ray).applyMatrix4(Cu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let p=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let M=p,v=g-1;M<v;M+=l){let m=u.getX(M),S=u.getX(M+1),C=la(this,e,Nr,c,m,S,M);C&&t.push(C)}if(this.isLineLoop){let M=u.getX(g-1),v=u.getX(p),m=la(this,e,Nr,c,M,v,g-1);m&&t.push(m)}}else{let p=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let M=p,v=g-1;M<v;M+=l){let m=la(this,e,Nr,c,M,M+1,M);m&&t.push(m)}if(this.isLineLoop){let M=la(this,e,Nr,c,g-1,p,g-1);M&&t.push(M)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function la(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Na.fromBufferAttribute(a,s),Ua.fromBufferAttribute(a,r),t.distanceSqToSegment(Na,Ua,Bc,Pu)>n)return;Bc.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Bc);if(!(l<e.near||l>e.far))return{distance:l,point:Pu.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Iu=new F,Lu=new F,Pi=class extends Fa{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Iu.fromBufferAttribute(t,s),Lu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Iu.distanceTo(Lu);e.setAttribute("lineDistance",new et(n,1))}else Ve("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Kr=class extends Jn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new He(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Du=new vt,Zc=new or,ca=new hi,ha=new F,ui=class extends At{constructor(e=new xt,t=new Kr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ca.copy(n.boundingSphere),ca.applyMatrix4(s),ca.radius+=r,e.ray.intersectsSphere(ca)===!1)return;Du.copy(s).invert(),Zc.copy(e.ray).applyMatrix4(Du);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,f=n.attributes.position;if(l!==null){let d=Math.max(0,o.start),p=Math.min(l.count,o.start+o.count);for(let g=d,M=p;g<M;g++){let v=l.getX(g);ha.fromBufferAttribute(f,v),Nu(ha,v,c,s,e,t,this)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let g=d,M=p;g<M;g++)ha.fromBufferAttribute(f,g),Nu(ha,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Nu(i,e,t,n,s,r,o){let a=Zc.distanceSqToPoint(i);if(a<t){let c=new F;Zc.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var jr=class extends Sn{constructor(e=[],t=ys,n,s,r,o,a,c,l,u){super(e,t,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Kn=class extends Sn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ii=class extends Sn{constructor(e,t,n=Qn,s,r,o,a=nn,c=nn,l,u=Ri,f=1){if(u!==Ri&&u!==Ui)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:f};super(d,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new nr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Qr=class extends Ii{constructor(e,t=Qn,n=ys,s,r,o=nn,a=nn,c,l=Ri){let u={width:e,height:e,depth:1},f=[u,u,u,u,u,u];super(e,e,t,n,s,r,o,a,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},eo=class extends Sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},qe=class i extends xt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],f=[],d=0,p=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new et(l,3)),this.setAttribute("normal",new et(u,3)),this.setAttribute("uv",new et(f,2));function g(M,v,m,S,C,T,P,w,_,h,E){let x=T/_,y=P/h,A=T/2,D=P/2,I=w/2,U=_+1,H=h+1,O=0,Z=0,V=new F;for(let Q=0;Q<H;Q++){let re=Q*y-D;for(let W=0;W<U;W++){let le=W*x-A;V[M]=le*S,V[v]=re*C,V[m]=I,l.push(V.x,V.y,V.z),V[M]=0,V[v]=0,V[m]=w>0?1:-1,u.push(V.x,V.y,V.z),f.push(W/_),f.push(1-Q/h),O+=1}}for(let Q=0;Q<h;Q++)for(let re=0;re<_;re++){let W=d+re+U*Q,le=d+re+U*(Q+1),$=d+(re+1)+U*(Q+1),ae=d+(re+1)+U*Q;c.push(W,le,ae),c.push(le,$,ae),Z+=6}a.addGroup(p,Z,E),p+=Z,d+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},to=class i extends xt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],c=[],l=[],u=t/2,f=Math.PI/2*e,d=t,p=2*f+d,g=n*2+r,M=s+1,v=new F,m=new F;for(let S=0;S<=g;S++){let C=0,T=0,P=0,w=0;if(S<=n){let E=S/n,x=E*Math.PI/2;T=-u-e*Math.cos(x),P=e*Math.sin(x),w=-e*Math.cos(x),C=E*f}else if(S<=n+r){let E=(S-n)/r;T=-u+E*t,P=e,w=0,C=f+E*d}else{let E=(S-n-r)/n,x=E*Math.PI/2;T=u+e*Math.sin(x),P=e*Math.cos(x),w=e*Math.sin(x),C=f+d+E*f}let _=Math.max(0,Math.min(1,C/p)),h=0;S===0?h=.5/s:S===g&&(h=-.5/s);for(let E=0;E<=s;E++){let x=E/s,y=x*Math.PI*2,A=Math.sin(y),D=Math.cos(y);m.x=-P*D,m.y=T,m.z=P*A,a.push(m.x,m.y,m.z),v.set(-P*D,w,P*A),v.normalize(),c.push(v.x,v.y,v.z),l.push(x+h,_)}if(S>0){let E=(S-1)*M;for(let x=0;x<s;x++){let y=E+x,A=E+x+1,D=S*M+x,I=S*M+x+1;o.push(y,A,D),o.push(A,I,D)}}}this.setIndex(o),this.setAttribute("position",new et(a,3)),this.setAttribute("normal",new et(c,3)),this.setAttribute("uv",new et(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Vt=class i extends xt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],c=[],l=new F,u=new de;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let f=0,d=3;f<=t;f++,d+=3){let p=n+f/t*s;l.x=e*Math.cos(p),l.y=e*Math.sin(p),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[d]/e+1)/2,u.y=(o[d+1]/e+1)/2,c.push(u.x,u.y)}for(let f=1;f<=t;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new et(o,3)),this.setAttribute("normal",new et(a,3)),this.setAttribute("uv",new et(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Pe=class i extends xt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],f=[],d=[],p=[],g=0,M=[],v=n/2,m=0;S(),o===!1&&(e>0&&C(!0),t>0&&C(!1)),this.setIndex(u),this.setAttribute("position",new et(f,3)),this.setAttribute("normal",new et(d,3)),this.setAttribute("uv",new et(p,2));function S(){let T=new F,P=new F,w=0,_=(t-e)/n;for(let h=0;h<=r;h++){let E=[],x=h/r,y=x*(t-e)+e;for(let A=0;A<=s;A++){let D=A/s,I=D*c+a,U=Math.sin(I),H=Math.cos(I);P.x=y*U,P.y=-x*n+v,P.z=y*H,f.push(P.x,P.y,P.z),T.set(U,_,H).normalize(),d.push(T.x,T.y,T.z),p.push(D,1-x),E.push(g++)}M.push(E)}for(let h=0;h<s;h++)for(let E=0;E<r;E++){let x=M[E][h],y=M[E+1][h],A=M[E+1][h+1],D=M[E][h+1];(e>0||E!==0)&&(u.push(x,y,D),w+=3),(t>0||E!==r-1)&&(u.push(y,A,D),w+=3)}l.addGroup(m,w,0),m+=w}function C(T){let P=g,w=new de,_=new F,h=0,E=T===!0?e:t,x=T===!0?1:-1;for(let A=1;A<=s;A++)f.push(0,v*x,0),d.push(0,x,0),p.push(.5,.5),g++;let y=g;for(let A=0;A<=s;A++){let I=A/s*c+a,U=Math.cos(I),H=Math.sin(I);_.x=E*H,_.y=v*x,_.z=E*U,f.push(_.x,_.y,_.z),d.push(0,x,0),w.x=U*.5+.5,w.y=H*.5*x+.5,p.push(w.x,w.y),g++}for(let A=0;A<s;A++){let D=P+A,I=y+A;T===!0?u.push(I,I+1,D):u.push(I+1,I,D),h+=3}l.addGroup(m,h,T===!0?1:2),m+=h}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},We=class i extends Pe{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ps=class i extends xt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),l(n),u(),this.setAttribute("position",new et(r,3)),this.setAttribute("normal",new et(r.slice(),3)),this.setAttribute("uv",new et(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(S){let C=new F,T=new F,P=new F;for(let w=0;w<t.length;w+=3)p(t[w+0],C),p(t[w+1],T),p(t[w+2],P),c(C,T,P,S)}function c(S,C,T,P){let w=P+1,_=[];for(let h=0;h<=w;h++){_[h]=[];let E=S.clone().lerp(T,h/w),x=C.clone().lerp(T,h/w),y=w-h;for(let A=0;A<=y;A++)A===0&&h===w?_[h][A]=E:_[h][A]=E.clone().lerp(x,A/y)}for(let h=0;h<w;h++)for(let E=0;E<2*(w-h)-1;E++){let x=Math.floor(E/2);E%2===0?(d(_[h][x+1]),d(_[h+1][x]),d(_[h][x])):(d(_[h][x+1]),d(_[h+1][x+1]),d(_[h+1][x]))}}function l(S){let C=new F;for(let T=0;T<r.length;T+=3)C.x=r[T+0],C.y=r[T+1],C.z=r[T+2],C.normalize().multiplyScalar(S),r[T+0]=C.x,r[T+1]=C.y,r[T+2]=C.z}function u(){let S=new F;for(let C=0;C<r.length;C+=3){S.x=r[C+0],S.y=r[C+1],S.z=r[C+2];let T=v(S)/2/Math.PI+.5,P=m(S)/Math.PI+.5;o.push(T,1-P)}g(),f()}function f(){for(let S=0;S<o.length;S+=6){let C=o[S+0],T=o[S+2],P=o[S+4],w=Math.max(C,T,P),_=Math.min(C,T,P);w>.9&&_<.1&&(C<.2&&(o[S+0]+=1),T<.2&&(o[S+2]+=1),P<.2&&(o[S+4]+=1))}}function d(S){r.push(S.x,S.y,S.z)}function p(S,C){let T=S*3;C.x=e[T+0],C.y=e[T+1],C.z=e[T+2]}function g(){let S=new F,C=new F,T=new F,P=new F,w=new de,_=new de,h=new de;for(let E=0,x=0;E<r.length;E+=9,x+=6){S.set(r[E+0],r[E+1],r[E+2]),C.set(r[E+3],r[E+4],r[E+5]),T.set(r[E+6],r[E+7],r[E+8]),w.set(o[x+0],o[x+1]),_.set(o[x+2],o[x+3]),h.set(o[x+4],o[x+5]),P.copy(S).add(C).add(T).divideScalar(3);let y=v(P);M(w,x+0,S,y),M(_,x+2,C,y),M(h,x+4,T,y)}}function M(S,C,T,P){P<0&&S.x===1&&(o[C]=S.x-1),T.x===0&&T.z===0&&(o[C]=P/2/Math.PI+.5)}function v(S){return Math.atan2(S.z,-S.x)}function m(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}},ms=class i extends ps{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},ua=new F,da=new F,Hc=new F,fa=new oi,gs=class extends xt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(_a*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],u=["a","b","c"],f=new Array(3),d=new Map,p=[];for(let g=0;g<c;g+=3){o?(l[0]=o.getX(g),l[1]=o.getX(g+1),l[2]=o.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);let{a:M,b:v,c:m}=fa;if(M.fromBufferAttribute(a,l[0]),v.fromBufferAttribute(a,l[1]),m.fromBufferAttribute(a,l[2]),fa.getNormal(Hc),f[0]=`${Math.round(M.x*s)},${Math.round(M.y*s)},${Math.round(M.z*s)}`,f[1]=`${Math.round(v.x*s)},${Math.round(v.y*s)},${Math.round(v.z*s)}`,f[2]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,!(f[0]===f[1]||f[1]===f[2]||f[2]===f[0]))for(let S=0;S<3;S++){let C=(S+1)%3,T=f[S],P=f[C],w=fa[u[S]],_=fa[u[C]],h=`${T}_${P}`,E=`${P}_${T}`,x=d.get(E);x?(Hc.dot(x.normal)<=r&&(p.push(w.x,w.y,w.z),p.push(_.x,_.y,_.z)),d.set(E,null)):d.has(h)||d.set(h,{index0:l[S],index1:l[C],normal:Hc.clone()})}}for(let g of d.values())if(g){let{index0:M,index1:v}=g;ua.fromBufferAttribute(a,M),da.fromBufferAttribute(a,v),p.push(ua.x,ua.y,ua.z),p.push(da.x,da.y,da.z)}this.setAttribute("position",new et(p,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Gn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ve("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let u=n[s],d=n[s+1]-u,p=(o-u)/d;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new de:new F);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],o=[],a=new F,c=new vt;for(let p=0;p<=e;p++){let g=p/e;s[p]=this.getTangentAt(g,new F)}r[0]=new F,o[0]=new F;let l=Number.MAX_VALUE,u=Math.abs(s[0].x),f=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=l&&(l=u,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(ut(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(c.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(ut(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(p=-p);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},no=class extends Gn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new de){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),d=c-this.aX,p=l-this.aY;c=d*u-p*f+this.aX,l=d*f+p*u+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Oa=class extends no{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function xh(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,f){let d=(o-r)/l-(a-r)/(l+u)+(a-o)/u,p=(a-o)/u-(c-o)/(u+f)+(c-a)/f;d*=u,p*=u,s(o,a,d,p)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Uu=new F,Fu=new F,Gc=new xh,zc=new xh,kc=new xh,lr=class extends Gn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(Fu.subVectors(s[0],s[1]).add(s[0]),l=Fu);let f=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(Uu.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Uu),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(f),p),M=Math.pow(f.distanceToSquared(d),p),v=Math.pow(d.distanceToSquared(u),p);M<1e-4&&(M=1),g<1e-4&&(g=M),v<1e-4&&(v=M),Gc.initNonuniformCatmullRom(l.x,f.x,d.x,u.x,g,M,v),zc.initNonuniformCatmullRom(l.y,f.y,d.y,u.y,g,M,v),kc.initNonuniformCatmullRom(l.z,f.z,d.z,u.z,g,M,v)}else this.curveType==="catmullrom"&&(Gc.initCatmullRom(l.x,f.x,d.x,u.x,this.tension),zc.initCatmullRom(l.y,f.y,d.y,u.y,this.tension),kc.initCatmullRom(l.z,f.z,d.z,u.z,this.tension));return n.set(Gc.calc(c),zc.calc(c),kc.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ou(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function Dp(i,e){let t=1-i;return t*t*e}function Np(i,e){return 2*(1-i)*i*e}function Up(i,e){return i*i*e}function Fr(i,e,t,n){return Dp(i,e)+Np(i,t)+Up(i,n)}function Fp(i,e){let t=1-i;return t*t*t*e}function Op(i,e){let t=1-i;return 3*t*t*i*e}function Bp(i,e){return 3*(1-i)*i*i*e}function Hp(i,e){return i*i*i*e}function Or(i,e,t,n,s){return Fp(i,e)+Op(i,t)+Bp(i,n)+Hp(i,s)}var Ba=class extends Gn{constructor(e=new de,t=new de,n=new de,s=new de){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new de){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Or(e,s.x,r.x,o.x,a.x),Or(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ha=class extends Gn{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Or(e,s.x,r.x,o.x,a.x),Or(e,s.y,r.y,o.y,a.y),Or(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ga=class extends Gn{constructor(e=new de,t=new de){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new de){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new de){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},za=class extends Gn{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ka=class extends Gn{constructor(e=new de,t=new de,n=new de){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new de){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Fr(e,s.x,r.x,o.x),Fr(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},io=class extends Gn{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Fr(e,s.x,r.x,o.x),Fr(e,s.y,r.y,o.y),Fr(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Va=class extends Gn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new de){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return n.set(Ou(a,c.x,l.x,u.x,f.x),Ou(a,c.y,l.y,u.y,f.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new de().fromArray(s))}return this}},Gp=Object.freeze({__proto__:null,ArcCurve:Oa,CatmullRomCurve3:lr,CubicBezierCurve:Ba,CubicBezierCurve3:Ha,EllipseCurve:no,LineCurve:Ga,LineCurve3:za,QuadraticBezierCurve:ka,QuadraticBezierCurve3:io,SplineCurve:Va});var gn=class i extends ps{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Li=class i extends xt{constructor(e=[new de(0,-.5),new de(.5,0),new de(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=ut(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],u=1/t,f=new F,d=new de,p=new F,g=new F,M=new F,v=0,m=0;for(let S=0;S<=e.length-1;S++)switch(S){case 0:v=e[S+1].x-e[S].x,m=e[S+1].y-e[S].y,p.x=m*1,p.y=-v,p.z=m*0,M.copy(p),p.normalize(),c.push(p.x,p.y,p.z);break;case e.length-1:M.normalize(),c.push(M.x,M.y,M.z);break;default:v=e[S+1].x-e[S].x,m=e[S+1].y-e[S].y,p.x=m*1,p.y=-v,p.z=m*0,g.copy(p),p.x+=M.x,p.y+=M.y,p.z+=M.z,p.normalize(),c.push(p.x,p.y,p.z),M.copy(g)}for(let S=0;S<=t;S++){let C=n+S*u*s,T=Math.sin(C),P=Math.cos(C);for(let w=0;w<=e.length-1;w++){f.x=e[w].x*T,f.y=e[w].y,f.z=e[w].x*P,o.push(f.x,f.y,f.z),d.x=S/t,d.y=w/(e.length-1),a.push(d.x,d.y);let _=c[3*w+0]*T,h=c[3*w+1],E=c[3*w+0]*P;l.push(_,h,E)}}for(let S=0;S<t;S++)for(let C=0;C<e.length-1;C++){let T=C+S*e.length,P=T,w=T+e.length,_=T+e.length+1,h=T+1;r.push(P,w,h),r.push(_,h,w)}this.setIndex(r),this.setAttribute("position",new et(o,3)),this.setAttribute("uv",new et(a,2)),this.setAttribute("normal",new et(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},jn=class i extends ps{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},xn=class i extends xt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,f=e/a,d=t/c,p=[],g=[],M=[],v=[];for(let m=0;m<u;m++){let S=m*d-o;for(let C=0;C<l;C++){let T=C*f-r;g.push(T,-S,0),M.push(0,0,1),v.push(C/a),v.push(1-m/c)}}for(let m=0;m<c;m++)for(let S=0;S<a;S++){let C=S+l*m,T=S+l*(m+1),P=S+1+l*(m+1),w=S+1+l*m;p.push(C,T,w),p.push(T,P,w)}this.setIndex(p),this.setAttribute("position",new et(g,3)),this.setAttribute("normal",new et(M,3)),this.setAttribute("uv",new et(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ue=class i extends xt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],f=new F,d=new F,p=[],g=[],M=[],v=[];for(let m=0;m<=n;m++){let S=[],C=m/n,T=o+C*a,P=e*Math.cos(T),w=Math.sqrt(e*e-P*P),_=0;m===0&&o===0?_=.5/t:m===n&&c===Math.PI&&(_=-.5/t);for(let h=0;h<=t;h++){let E=h/t,x=s+E*r;f.x=-w*Math.cos(x),f.y=P,f.z=w*Math.sin(x),g.push(f.x,f.y,f.z),d.copy(f).normalize(),M.push(d.x,d.y,d.z),v.push(E+_,1-C),S.push(l++)}u.push(S)}for(let m=0;m<n;m++)for(let S=0;S<t;S++){let C=u[m][S+1],T=u[m][S],P=u[m+1][S],w=u[m+1][S+1];(m!==0||o>0)&&p.push(C,T,w),(m!==n-1||c<Math.PI)&&p.push(T,P,w)}this.setIndex(p),this.setAttribute("position",new et(g,3)),this.setAttribute("normal",new et(M,3)),this.setAttribute("uv",new et(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},so=class i extends ps{constructor(e=1,t=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},it=class i extends xt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],u=[],f=[],d=new F,p=new F,g=new F;for(let M=0;M<=n;M++){let v=o+M/n*a;for(let m=0;m<=s;m++){let S=m/s*r;p.x=(e+t*Math.cos(v))*Math.cos(S),p.y=(e+t*Math.cos(v))*Math.sin(S),p.z=t*Math.sin(v),l.push(p.x,p.y,p.z),d.x=e*Math.cos(S),d.y=e*Math.sin(S),g.subVectors(p,d).normalize(),u.push(g.x,g.y,g.z),f.push(m/s),f.push(M/n)}}for(let M=1;M<=n;M++)for(let v=1;v<=s;v++){let m=(s+1)*M+v-1,S=(s+1)*(M-1)+v-1,C=(s+1)*(M-1)+v,T=(s+1)*M+v;c.push(m,S,T),c.push(S,C,T)}this.setIndex(c),this.setAttribute("position",new et(l,3)),this.setAttribute("normal",new et(u,3)),this.setAttribute("uv",new et(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var ro=class i extends xt{constructor(e=new io(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new F,c=new F,l=new de,u=new F,f=[],d=[],p=[],g=[];M(),this.setIndex(g),this.setAttribute("position",new et(f,3)),this.setAttribute("normal",new et(d,3)),this.setAttribute("uv",new et(p,2));function M(){for(let C=0;C<t;C++)v(C);v(r===!1?t:0),S(),m()}function v(C){u=e.getPointAt(C/t,u);let T=o.normals[C],P=o.binormals[C];for(let w=0;w<=s;w++){let _=w/s*Math.PI*2,h=Math.sin(_),E=-Math.cos(_);c.x=E*T.x+h*P.x,c.y=E*T.y+h*P.y,c.z=E*T.z+h*P.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=u.x+n*c.x,a.y=u.y+n*c.y,a.z=u.z+n*c.z,f.push(a.x,a.y,a.z)}}function m(){for(let C=1;C<=t;C++)for(let T=1;T<=s;T++){let P=(s+1)*(C-1)+(T-1),w=(s+1)*C+(T-1),_=(s+1)*C+T,h=(s+1)*(C-1)+T;g.push(P,w,h),g.push(w,_,h)}}function S(){for(let C=0;C<=t;C++)for(let T=0;T<=s;T++)l.x=C/t,l.y=T/s,p.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Gp[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Es(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Bu(s))s.isRenderTargetTexture?(Ve("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Bu(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function vn(i){let e={};for(let t=0;t<i.length;t++){let n=Es(i[t]);for(let s in n)e[s]=n[s]}return e}function Bu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function zp(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function vh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ht.workingColorSpace}var Oi={clone:Es,merge:vn},kp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,rt=class extends Jn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=kp,this.fragmentShader=Vp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Es(e.uniforms),this.uniformsGroups=zp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new He().setHex(s.value);break;case"v2":this.uniforms[n].value=new de().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ot().fromArray(s.value);break;case"m3":this.uniforms[n].value=new $e().fromArray(s.value);break;case"m4":this.uniforms[n].value=new vt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},cr=class extends rt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},$i=class extends Jn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Wl,this.normalScale=new de(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ci,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Wa=class extends Jn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=md,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Xa=class extends Jn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Zs(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function pa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ji=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},qa=class extends Ji{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xc,endingEnd:Xc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case qc:r=e,a=2*t-n;break;case Yc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case qc:o=e,c=2*n-t;break;case Yc:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),M=g*g,v=M*g,m=-d*v+2*d*M-d*g,S=(1+d)*v+(-1.5-2*d)*M+(-.5+d)*g+1,C=(-1-p)*v+(1.5+p)*M+.5*g,T=p*v-p*M;for(let P=0;P!==a;++P)r[P]=m*o[u+P]+S*o[l+P]+C*o[c+P]+T*o[f+P];return r}},Ya=class extends Ji{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=(n-t)/(s-t),f=1-u;for(let d=0;d!==a;++d)r[d]=o[l+d]*f+o[c+d]*u;return r}},Za=class extends Ji{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},$a=class extends Ji{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this.inTangents,f=this.outTangents;if(!u||!f){let g=(n-t)/(s-t),M=1-g;for(let v=0;v!==a;++v)r[v]=o[l+v]*M+o[c+v]*g;return r}let d=a*2,p=e-1;for(let g=0;g!==a;++g){let M=o[l+g],v=o[c+g],m=p*d+g*2,S=f[m],C=f[m+1],T=e*d+g*2,P=u[T],w=u[T+1],_=Xp(n,t,S,P,s);r[g]=Ld(_,M,C,w,v)}return r}};function Ld(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Wp(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Xp(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=Ld(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Wp(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var Cn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Zs(t,this.TimeBufferType),this.values=Zs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Zs(e.times,Array),values:Zs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),pa(e.settings)&&(n.settings={inTangents:Zs(e.settings.inTangents,Array),outTangents:Zs(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Za(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new qa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new $a(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Br:t=this.InterpolantFactoryMethodDiscrete;break;case Ra:t=this.InterpolantFactoryMethodLinear;break;case xa:t=this.InterpolantFactoryMethodSmooth;break;case Wc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ve("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Br;case this.InterpolantFactoryMethodLinear:return Ra;case this.InterpolantFactoryMethodSmooth:return xa;case this.InterpolantFactoryMethodBezier:return Wc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;pa(this.settings)&&(Hu(this.settings.inTangents,e),Hu(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;pa(this.settings)&&(Gu(this.settings.inTangents,e),Gu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ye("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ye("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Ye("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){Ye("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&dp(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){Ye("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===xa,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],u=e[a+1];if(l!==u&&(a!==1||l!==e[0]))if(s)c=!0;else{let f=a*n,d=f-n,p=f+n;for(let g=0;g!==n;++g){let M=t[f+g];if(M!==t[d+g]||M!==t[p+g]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let f=a*n,d=o*n;for(let p=0;p!==n;++p)t[d+p]=t[f+p]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,pa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Hu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Gu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Cn.prototype.ValueTypeName="";Cn.prototype.TimeBufferType=Float32Array;Cn.prototype.ValueBufferType=Float32Array;Cn.prototype.DefaultInterpolation=Ra;var Ki=class extends Cn{constructor(e,t,n){super(e,t,n)}};Ki.prototype.ValueTypeName="bool";Ki.prototype.ValueBufferType=Array;Ki.prototype.DefaultInterpolation=Br;Ki.prototype.InterpolantFactoryMethodLinear=void 0;Ki.prototype.InterpolantFactoryMethodSmooth=void 0;var Ja=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Ja.prototype.ValueTypeName="color";var Ka=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Ka.prototype.ValueTypeName="number";var ja=class extends Ji{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let u=l+a;l!==u;l+=4)Hn.slerpFlat(r,0,o,l-a,o,l,c);return r}},oo=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ja(this.times,this.values,this.getValueSize(),e)}};oo.prototype.ValueTypeName="quaternion";oo.prototype.InterpolantFactoryMethodSmooth=void 0;var ji=class extends Cn{constructor(e,t,n){super(e,t,n)}};ji.prototype.ValueTypeName="string";ji.prototype.ValueBufferType=Array;ji.prototype.DefaultInterpolation=Br;ji.prototype.InterpolantFactoryMethodLinear=void 0;ji.prototype.InterpolantFactoryMethodSmooth=void 0;var Qa=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Qa.prototype.ValueTypeName="vector";var el=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,f){return l.push(u,f),this},this.removeHandler=function(u){let f=l.indexOf(u);return f!==-1&&l.splice(f,2),this},this.getHandler=function(u){for(let f=0,d=l.length;f<d;f+=2){let p=l[f],g=l[f+1];if(p.global&&(p.lastIndex=0),p.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Dd=new el,tl=class{constructor(e){this.manager=e!==void 0?e:Dd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};tl.DEFAULT_MATERIAL_NAME="__DEFAULT";var hr=class extends At{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ao=class extends hr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Vc=new vt,zu=new F,ku=new F,lo=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new de(512,512),this.mapType=bn,this.map=null,this.mapPass=null,this.matrix=new vt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Yi,this._frameExtents=new de(1,1),this._viewportCount=1,this._viewports=[new Ot(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;zu.setFromMatrixPosition(e.matrixWorld),t.position.copy(zu),ku.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(ku),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Vc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Vc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===er||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(Vc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ma=new F,ga=new Hn,ri=new F,co=class extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ma,ga,ri),ri.x===1&&ri.y===1&&ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ma,ga,ri.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ma,ga,ri),ri.x===1&&ri.y===1&&ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ma,ga,ri.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},qi=new F,Vu=new de,Wu=new de,mn=class extends co{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ca*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(_a*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ca*2*Math.atan(Math.tan(_a*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(qi.x,qi.y).multiplyScalar(-e/qi.z),qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qi.x,qi.y).multiplyScalar(-e/qi.z)}getViewSize(e,t){return this.getViewBounds(e,Vu,Wu),t.subVectors(Wu,Vu)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(_a*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var $c=class extends lo{constructor(){super(new mn(90,1,.5,500)),this.isPointLightShadow=!0}},ur=class extends hr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new $c}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},xs=class extends co{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Jc=class extends lo{constructor(){super(new xs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},dr=class extends hr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new Jc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var $s=-90,Js=1,fr=class extends At{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new mn($s,Js,e,t);s.layers=this.layers,this.add(s);let r=new mn($s,Js,e,t);r.layers=this.layers,this.add(r);let o=new mn($s,Js,e,t);o.layers=this.layers,this.add(o);let a=new mn($s,Js,e,t);a.layers=this.layers,this.add(a);let c=new mn($s,Js,e,t);c.layers=this.layers,this.add(c);let l=new mn($s,Js,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===er)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,f=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let v=!1;e.isWebGLRenderer===!0?v=e.state.buffers.depth.getReversed():v=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=M,e.setRenderTarget(n,5,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(f,d,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},nl=class extends mn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ho=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=qp.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function qp(){this._document.hidden===!1&&this.reset()}var _h="\\[\\]\\.:\\/",Yp=new RegExp("["+_h+"]","g"),yh="[^"+_h+"]",Zp="[^"+_h.replace("\\.","")+"]",$p=/((?:WC+[\/:])*)/.source.replace("WC",yh),Jp=/(WCOD+)?/.source.replace("WCOD",Zp),Kp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",yh),jp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",yh),Qp=new RegExp("^"+$p+Jp+Kp+jp+"$"),e0=["material","materials","bones","map"],Kc=class{constructor(e,t,n){let s=n||Dt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Dt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Yp,"")}static parseTrackName(e){let t=Qp.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);e0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ve("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ye("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ye("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ye("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ye("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Ye("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;Ye("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Dt.Composite=Kc;Dt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Dt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Dt.prototype.GetterByBindingType=[Dt.prototype._getValue_direct,Dt.prototype._getValue_array,Dt.prototype._getValue_arrayElement,Dt.prototype._getValue_toArray];Dt.prototype.SetterByBindingTypeAndVersioning=[[Dt.prototype._setValue_direct,Dt.prototype._setValue_direct_setNeedsUpdate,Dt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Dt.prototype._setValue_array,Dt.prototype._setValue_array_setNeedsUpdate,Dt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Dt.prototype._setValue_arrayElement,Dt.prototype._setValue_arrayElement_setNeedsUpdate,Dt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Dt.prototype._setValue_fromArray,Dt.prototype._setValue_fromArray_setNeedsUpdate,Dt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var p_=new Float32Array(1);var wh=class wh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};wh.prototype.isMatrix2=!0;var jc=wh;function Mh(i,e,t,n){let s=t0(n);switch(t){case hh:return i*e;case hl:return i*e/s.components*s.byteLength;case ul:return i*e/s.components*s.byteLength;case es:return i*e*2/s.components*s.byteLength;case dl:return i*e*2/s.components*s.byteLength;case uh:return i*e*3/s.components*s.byteLength;case ei:return i*e*4/s.components*s.byteLength;case fl:return i*e*4/s.components*s.byteLength;case yo:case Mo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case So:case Eo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ml:case xl:return Math.max(i,16)*Math.max(e,8)/4;case pl:case gl:return Math.max(i,8)*Math.max(e,8)/2;case vl:case _l:case Ml:case Sl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case yl:case bo:case El:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Tl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case wl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Al:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Rl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Cl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Pl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Il:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Dl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Nl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ul:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Fl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Ol:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Bl:case Hl:case Gl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case zl:case kl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case To:case Vl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function t0(i){switch(i){case bn:case oh:return{byteLength:1,components:1};case gr:case ah:case Zt:return{byteLength:2,components:1};case ll:case cl:return{byteLength:2,components:4};case Qn:case al:case zn:return{byteLength:4,components:1};case lh:case ch:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ve("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function tf(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function a0(i){let e=new WeakMap;function t(a,c){let l=a.array,u=a.usage,f=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,u),a.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,c,l){let u=c.array,f=c.updateRanges;if(i.bindBuffer(l,a),f.length===0)i.bufferSubData(l,0,u);else{f.sort((p,g)=>p.start-g.start);let d=0;for(let p=1;p<f.length;p++){let g=f[d],M=f[p];M.start<=g.start+g.count+1?g.count=Math.max(g.count,M.start+M.count-g.start):(++d,f[d]=M)}f.length=d+1;for(let p=0,g=f.length;p<g;p++){let M=f[p];i.bufferSubData(l,M.start*u.BYTES_PER_ELEMENT,u,M.start,M.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var l0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,c0=`#ifdef USE_ALPHAHASH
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
#endif`,h0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,u0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,d0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,f0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,p0=`#ifdef USE_AOMAP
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
#endif`,m0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,g0=`#ifdef USE_BATCHING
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
#endif`,x0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,v0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,_0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,y0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,M0=`#ifdef USE_IRIDESCENCE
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
#endif`,S0=`#ifdef USE_BUMPMAP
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
#endif`,E0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,b0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,T0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,w0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,A0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,R0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,C0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,P0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,I0=`#define PI 3.141592653589793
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
} // validated`,L0=`vec3 transformedNormal = objectNormal;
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
#endif`,D0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,N0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,U0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,F0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,O0="gl_FragColor = linearToOutputTexel( gl_FragColor );",B0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,H0=`#ifdef USE_ENVMAP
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
#endif`,G0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,z0=`#ifdef USE_ENVMAP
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
#endif`,k0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,V0=`#ifdef USE_ENVMAP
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
#endif`,W0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,X0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,q0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Y0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Z0=`#ifdef USE_GRADIENTMAP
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
}`,$0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,J0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,K0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,j0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Q0=`#ifdef USE_ENVMAP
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
#endif`,em=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,tm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,nm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,im=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sm=`PhysicalMaterial material;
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
#endif`,rm=`uniform sampler2D dfgLUT;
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
}`,om=`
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
#endif`,am=`#if defined( RE_IndirectDiffuse )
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
#endif`,lm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,cm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,hm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,um=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,pm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,xm=`#if defined( USE_POINTS_UV )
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
#endif`,vm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,_m=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ym=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mm=`#if defined( USE_MORPHCOLORS )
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
#endif`,Sm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Em=`#ifdef USE_MORPHTARGETS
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
#endif`,bm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,wm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Am=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Pm=`#ifdef USE_NORMALMAP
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
#endif`,Im=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Um=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Fm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Om=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,km=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,qm=`float getShadowMask() {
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
}`,Ym=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zm=`#ifdef USE_SKINNING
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
#endif`,$m=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jm=`#ifdef USE_SKINNING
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
#endif`,Km=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Qm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,eg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,tg=`#ifdef USE_TRANSMISSION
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
#endif`,ng=`#ifdef USE_TRANSMISSION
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
#endif`,ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,og=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ag=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lg=`uniform sampler2D t2D;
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
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hg=`uniform float backgroundBlurriness;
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
}`,ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fg=`#include <common>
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
}`,pg=`#if DEPTH_PACKING == 3200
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
}`,mg=`#define DISTANCE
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
}`,gg=`#define DISTANCE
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
}`,xg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,vg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_g=`uniform float scale;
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
}`,yg=`uniform vec3 diffuse;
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
}`,Mg=`#include <common>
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
}`,Sg=`uniform vec3 diffuse;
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
}`,Eg=`#define LAMBERT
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
}`,bg=`#define LAMBERT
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
}`,Tg=`#define MATCAP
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
}`,wg=`#define MATCAP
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
}`,Ag=`#define NORMAL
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
}`,Rg=`#define NORMAL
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
}`,Cg=`#define PHONG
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
}`,Pg=`#define PHONG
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
}`,Ig=`#define STANDARD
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
}`,Lg=`#define STANDARD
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
}`,Dg=`#define TOON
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
}`,Ng=`#define TOON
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
}`,Ug=`uniform float size;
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
}`,Fg=`uniform vec3 diffuse;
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
}`,Og=`#include <common>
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
}`,Bg=`uniform vec3 color;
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
}`,Hg=`uniform float rotation;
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
}`,Gg=`uniform vec3 diffuse;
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
}`,ot={alphahash_fragment:l0,alphahash_pars_fragment:c0,alphamap_fragment:h0,alphamap_pars_fragment:u0,alphatest_fragment:d0,alphatest_pars_fragment:f0,aomap_fragment:p0,aomap_pars_fragment:m0,batching_pars_vertex:g0,batching_vertex:x0,begin_vertex:v0,beginnormal_vertex:_0,bsdfs:y0,iridescence_fragment:M0,bumpmap_pars_fragment:S0,clipping_planes_fragment:E0,clipping_planes_pars_fragment:b0,clipping_planes_pars_vertex:T0,clipping_planes_vertex:w0,color_fragment:A0,color_pars_fragment:R0,color_pars_vertex:C0,color_vertex:P0,common:I0,defaultnormal_vertex:L0,displacementmap_pars_vertex:D0,displacementmap_vertex:N0,emissivemap_fragment:U0,emissivemap_pars_fragment:F0,colorspace_fragment:O0,colorspace_pars_fragment:B0,envmap_fragment:H0,envmap_common_pars_fragment:G0,envmap_pars_fragment:z0,envmap_pars_vertex:k0,envmap_physical_pars_fragment:Q0,envmap_vertex:V0,fog_vertex:W0,fog_pars_vertex:X0,fog_fragment:q0,fog_pars_fragment:Y0,gradientmap_pars_fragment:Z0,lightmap_pars_fragment:$0,lights_lambert_fragment:J0,lights_lambert_pars_fragment:K0,lights_pars_begin:j0,lights_toon_fragment:em,lights_toon_pars_fragment:tm,lights_phong_fragment:nm,lights_phong_pars_fragment:im,lights_physical_fragment:sm,lights_physical_pars_fragment:rm,lights_fragment_begin:om,lights_fragment_maps:am,lights_fragment_end:lm,lightprobes_pars_fragment:cm,logdepthbuf_fragment:hm,logdepthbuf_pars_fragment:um,logdepthbuf_pars_vertex:dm,logdepthbuf_vertex:fm,map_fragment:pm,map_pars_fragment:mm,map_particle_fragment:gm,map_particle_pars_fragment:xm,metalnessmap_fragment:vm,metalnessmap_pars_fragment:_m,morphinstance_vertex:ym,morphcolor_vertex:Mm,morphnormal_vertex:Sm,morphtarget_pars_vertex:Em,morphtarget_vertex:bm,normal_fragment_begin:Tm,normal_fragment_maps:wm,normal_pars_fragment:Am,normal_pars_vertex:Rm,normal_vertex:Cm,normalmap_pars_fragment:Pm,clearcoat_normal_fragment_begin:Im,clearcoat_normal_fragment_maps:Lm,clearcoat_pars_fragment:Dm,iridescence_pars_fragment:Nm,opaque_fragment:Um,packing:Fm,premultiplied_alpha_fragment:Om,project_vertex:Bm,dithering_fragment:Hm,dithering_pars_fragment:Gm,roughnessmap_fragment:zm,roughnessmap_pars_fragment:km,shadowmap_pars_fragment:Vm,shadowmap_pars_vertex:Wm,shadowmap_vertex:Xm,shadowmask_pars_fragment:qm,skinbase_vertex:Ym,skinning_pars_vertex:Zm,skinning_vertex:$m,skinnormal_vertex:Jm,specularmap_fragment:Km,specularmap_pars_fragment:jm,tonemapping_fragment:Qm,tonemapping_pars_fragment:eg,transmission_fragment:tg,transmission_pars_fragment:ng,uv_pars_fragment:ig,uv_pars_vertex:sg,uv_vertex:rg,worldpos_vertex:og,background_vert:ag,background_frag:lg,backgroundCube_vert:cg,backgroundCube_frag:hg,cube_vert:ug,cube_frag:dg,depth_vert:fg,depth_frag:pg,distance_vert:mg,distance_frag:gg,equirect_vert:xg,equirect_frag:vg,linedashed_vert:_g,linedashed_frag:yg,meshbasic_vert:Mg,meshbasic_frag:Sg,meshlambert_vert:Eg,meshlambert_frag:bg,meshmatcap_vert:Tg,meshmatcap_frag:wg,meshnormal_vert:Ag,meshnormal_frag:Rg,meshphong_vert:Cg,meshphong_frag:Pg,meshphysical_vert:Ig,meshphysical_frag:Lg,meshtoon_vert:Dg,meshtoon_frag:Ng,points_vert:Ug,points_frag:Fg,shadow_vert:Og,shadow_frag:Bg,sprite_vert:Hg,sprite_frag:Gg},we={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $e}},envmap:{envMap:{value:null},envMapRotation:{value:new $e},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $e},normalScale:{value:new de(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0},uvTransform:{value:new $e}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new de(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}}},mi={basic:{uniforms:vn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:ot.meshbasic_vert,fragmentShader:ot.meshbasic_frag},lambert:{uniforms:vn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new He(0)},envMapIntensity:{value:1}}]),vertexShader:ot.meshlambert_vert,fragmentShader:ot.meshlambert_frag},phong:{uniforms:vn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ot.meshphong_vert,fragmentShader:ot.meshphong_frag},standard:{uniforms:vn([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag},toon:{uniforms:vn([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new He(0)}}]),vertexShader:ot.meshtoon_vert,fragmentShader:ot.meshtoon_frag},matcap:{uniforms:vn([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:ot.meshmatcap_vert,fragmentShader:ot.meshmatcap_frag},points:{uniforms:vn([we.points,we.fog]),vertexShader:ot.points_vert,fragmentShader:ot.points_frag},dashed:{uniforms:vn([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ot.linedashed_vert,fragmentShader:ot.linedashed_frag},depth:{uniforms:vn([we.common,we.displacementmap]),vertexShader:ot.depth_vert,fragmentShader:ot.depth_frag},normal:{uniforms:vn([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:ot.meshnormal_vert,fragmentShader:ot.meshnormal_frag},sprite:{uniforms:vn([we.sprite,we.fog]),vertexShader:ot.sprite_vert,fragmentShader:ot.sprite_frag},background:{uniforms:{uvTransform:{value:new $e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ot.background_vert,fragmentShader:ot.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $e}},vertexShader:ot.backgroundCube_vert,fragmentShader:ot.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ot.cube_vert,fragmentShader:ot.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ot.equirect_vert,fragmentShader:ot.equirect_frag},distance:{uniforms:vn([we.common,we.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ot.distance_vert,fragmentShader:ot.distance_frag},shadow:{uniforms:vn([we.lights,we.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:ot.shadow_vert,fragmentShader:ot.shadow_frag}};mi.physical={uniforms:vn([mi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $e},clearcoatNormalScale:{value:new de(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $e},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new $e},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $e},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $e},transmissionSamplerSize:{value:new de},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $e},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $e},anisotropyVector:{value:new de},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $e}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag};var ql={r:0,b:0,g:0},zg=new vt,nf=new $e;nf.set(-1,0,0,0,1,0,0,0,1);function kg(i,e,t,n,s,r){let o=new He(0),a=s===!0?0:1,c,l,u=null,f=0,d=null;function p(S){let C=S.isScene===!0?S.background:null;if(C&&C.isTexture){let T=S.backgroundBlurriness>0;C=e.get(C,T)}return C}function g(S){let C=!1,T=p(S);T===null?v(o,a):T&&T.isColor&&(v(T,1),C=!0);let P=i.xr.getEnvironmentBlendMode();P==="additive"?t.buffers.color.setClear(0,0,0,1,r):P==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||C)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(S,C){let T=p(C);T&&T.isCubeTexture?(l===void 0&&(l=new Nt(new qe(1,1,1),new rt({name:"BackgroundCubeMaterial",uniforms:Es(mi.backgroundCube.uniforms),vertexShader:mi.backgroundCube.vertexShader,fragmentShader:mi.backgroundCube.fragmentShader,side:Yt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(P,w,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=T,l.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(zg.makeRotationFromEuler(C.backgroundRotation)).transpose(),T.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(nf),l.material.toneMapped=ht.getTransfer(T.colorSpace)!==Et,(u!==T||f!==T.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=T,f=T.version,d=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new Nt(new xn(2,2),new rt({name:"BackgroundMaterial",uniforms:Es(mi.background.uniforms),vertexShader:mi.background.vertexShader,fragmentShader:mi.background.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,c.material.toneMapped=ht.getTransfer(T.colorSpace)!==Et,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||f!==T.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=T,f=T.version,d=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function v(S,C){S.getRGB(ql,vh(i)),t.buffers.color.setClear(ql.r,ql.g,ql.b,C,r)}function m(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,C=1){o.set(S),a=C,v(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(S){a=S,v(o,a)},render:g,addToRenderList:M,dispose:m}}function Vg(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(y,A,D,I,U){let H=!1,O=f(y,I,D,A);r!==O&&(r=O,l(r.object)),H=p(y,I,D,U),H&&g(y,I,D,U),U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,T(y,A,D,I),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function c(){return i.createVertexArray()}function l(y){return i.bindVertexArray(y)}function u(y){return i.deleteVertexArray(y)}function f(y,A,D,I){let U=I.wireframe===!0,H=n[A.id];H===void 0&&(H={},n[A.id]=H);let O=y.isInstancedMesh===!0?y.id:0,Z=H[O];Z===void 0&&(Z={},H[O]=Z);let V=Z[D.id];V===void 0&&(V={},Z[D.id]=V);let Q=V[U];return Q===void 0&&(Q=d(c()),V[U]=Q),Q}function d(y){let A=[],D=[],I=[];for(let U=0;U<t;U++)A[U]=0,D[U]=0,I[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:D,attributeDivisors:I,object:y,attributes:{},index:null}}function p(y,A,D,I){let U=r.attributes,H=A.attributes,O=0,Z=D.getAttributes();for(let V in Z)if(Z[V].location>=0){let re=U[V],W=H[V];if(W===void 0&&(V==="instanceMatrix"&&y.instanceMatrix&&(W=y.instanceMatrix),V==="instanceColor"&&y.instanceColor&&(W=y.instanceColor)),re===void 0||re.attribute!==W||W&&re.data!==W.data)return!0;O++}return r.attributesNum!==O||r.index!==I}function g(y,A,D,I){let U={},H=A.attributes,O=0,Z=D.getAttributes();for(let V in Z)if(Z[V].location>=0){let re=H[V];re===void 0&&(V==="instanceMatrix"&&y.instanceMatrix&&(re=y.instanceMatrix),V==="instanceColor"&&y.instanceColor&&(re=y.instanceColor));let W={};W.attribute=re,re&&re.data&&(W.data=re.data),U[V]=W,O++}r.attributes=U,r.attributesNum=O,r.index=I}function M(){let y=r.newAttributes;for(let A=0,D=y.length;A<D;A++)y[A]=0}function v(y){m(y,0)}function m(y,A){let D=r.newAttributes,I=r.enabledAttributes,U=r.attributeDivisors;D[y]=1,I[y]===0&&(i.enableVertexAttribArray(y),I[y]=1),U[y]!==A&&(i.vertexAttribDivisor(y,A),U[y]=A)}function S(){let y=r.newAttributes,A=r.enabledAttributes;for(let D=0,I=A.length;D<I;D++)A[D]!==y[D]&&(i.disableVertexAttribArray(D),A[D]=0)}function C(y,A,D,I,U,H,O){O===!0?i.vertexAttribIPointer(y,A,D,U,H):i.vertexAttribPointer(y,A,D,I,U,H)}function T(y,A,D,I){M();let U=I.attributes,H=D.getAttributes(),O=A.defaultAttributeValues;for(let Z in H){let V=H[Z];if(V.location>=0){let Q=U[Z];if(Q===void 0&&(Z==="instanceMatrix"&&y.instanceMatrix&&(Q=y.instanceMatrix),Z==="instanceColor"&&y.instanceColor&&(Q=y.instanceColor)),Q!==void 0){let re=Q.normalized,W=Q.itemSize,le=e.get(Q);if(le===void 0)continue;let $=le.buffer,ae=le.type,Ee=le.bytesPerElement,Ne=ae===i.INT||ae===i.UNSIGNED_INT||Q.gpuType===al;if(Q.isInterleavedBufferAttribute){let me=Q.data,ke=me.isInterleavedBuffer===!0?me.stride:me.itemSize,Qe=Q.offset;if(me.isInstancedInterleavedBuffer||me.isInstancedBufferAttribute){for(let Ge=0;Ge<V.locationSize;Ge++)m(V.location+Ge,me.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let Ge=0;Ge<V.locationSize;Ge++)v(V.location+Ge);i.bindBuffer(i.ARRAY_BUFFER,$);for(let Ge=0;Ge<V.locationSize;Ge++)C(V.location+Ge,W/V.locationSize,ae,re,ke*Ee,(Qe+W/V.locationSize*Ge)*Ee,Ne)}else{if(Q.isInstancedBufferAttribute){for(let me=0;me<V.locationSize;me++)m(V.location+me,Q.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let me=0;me<V.locationSize;me++)v(V.location+me);i.bindBuffer(i.ARRAY_BUFFER,$);for(let me=0;me<V.locationSize;me++)C(V.location+me,W/V.locationSize,ae,re,W*Ee,W/V.locationSize*me*Ee,Ne)}}else if(O!==void 0){let re=O[Z];if(re!==void 0)switch(re.length){case 2:i.vertexAttrib2fv(V.location,re);break;case 3:i.vertexAttrib3fv(V.location,re);break;case 4:i.vertexAttrib4fv(V.location,re);break;default:i.vertexAttrib1fv(V.location,re)}}}}S()}function P(){E();for(let y in n){let A=n[y];for(let D in A){let I=A[D];for(let U in I){let H=I[U];for(let O in H)u(H[O].object),delete H[O];delete I[U]}}delete n[y]}}function w(y){if(n[y.id]===void 0)return;let A=n[y.id];for(let D in A){let I=A[D];for(let U in I){let H=I[U];for(let O in H)u(H[O].object),delete H[O];delete I[U]}}delete n[y.id]}function _(y){for(let A in n){let D=n[A];for(let I in D){let U=D[I];if(U[y.id]===void 0)continue;let H=U[y.id];for(let O in H)u(H[O].object),delete H[O];delete U[y.id]}}}function h(y){for(let A in n){let D=n[A],I=y.isInstancedMesh===!0?y.id:0,U=D[I];if(U!==void 0){for(let H in U){let O=U[H];for(let Z in O)u(O[Z].object),delete O[Z];delete U[H]}delete D[I],Object.keys(D).length===0&&delete n[A]}}}function E(){x(),o=!0,r!==s&&(r=s,l(r.object))}function x(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:E,resetDefaultState:x,dispose:P,releaseStatesOfGeometry:w,releaseStatesOfObject:h,releaseStatesOfProgram:_,initAttributes:M,enableAttribute:v,disableUnusedAttributes:S}}function Wg(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function o(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),t.update(l,n,u))}function a(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let d=0;for(let p=0;p<u;p++)d+=l[p];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Xg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==ei&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let h=_===Zt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==bn&&_!==zn&&!h&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(Ve("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&Ve("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),v=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),C=i.getParameter(i.MAX_VARYING_VECTORS),T=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:M,maxCubemapSize:v,maxAttributes:m,maxVertexUniforms:S,maxVaryings:C,maxFragmentUniforms:T,maxSamples:P,samples:w}}function qg(i){let e=this,t=null,n=0,s=!1,r=!1,o=new $n,a=new $e,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){let p=f.length!==0||d||n!==0||s;return s=d,n=f.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){t=u(f,d,0)},this.setState=function(f,d,p){let g=f.clippingPlanes,M=f.clipIntersection,v=f.clipShadows,m=i.get(f);if(!s||g===null||g.length===0||r&&!v)r?u(null):l();else{let S=r?0:n,C=S*4,T=m.clippingState||null;c.value=T,T=u(g,d,C,p);for(let P=0;P!==C;++P)T[P]=t[P];m.clippingState=T,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(f,d,p,g){let M=f!==null?f.length:0,v=null;if(M!==0){if(v=c.value,g!==!0||v===null){let m=p+M*4,S=d.matrixWorldInverse;a.getNormalMatrix(S),(v===null||v.length<m)&&(v=new Float32Array(m));for(let C=0,T=p;C!==M;++C,T+=4)o.copy(f[C]).applyMatrix4(S,a),o.normal.toArray(v,T),v[T+3]=o.constant}c.value=v,c.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,v}}var Ro=class extends Gt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new jr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new qe(5,5,5),r=new rt({name:"CubemapFromEquirect",uniforms:Es(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Yt,blending:Di});r.uniforms.tEquirect.value=t;let o=new Nt(s,r),a=t.minFilter;return t.minFilter===Ni&&(t.minFilter=Mn),new fr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Nd=256,Yg=3,Zg=20,sf=256,rf=16,$g=3,Jg=new F,Kg=new He,Zl=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new fr(1,10,null),this._boxMesh=new Nt(new qe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=Jg}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let f=c.autoClear,d=c.autoClearColor,p=c.autoClearDepth,g=c.autoClearStencil,M=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,M===null&&(e.background=c.getClearColor(Kg));let v=new fr(n,s,u);return v.position.copy(a),v.update(c,e),c.autoClear=f,c.autoClearColor=d,c.autoClearDepth=p,c.autoClearStencil=g,e.background=M,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Od(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Nd,Ad(e))}_fromTexture(e,t){e.mapping===ys||e.mapping===mr?this._setSize(e.image.length===0?Nd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Ud(e,!1,!1),n=Math.log2(e)-Yg;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ud(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ys||e.mapping===mr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Od()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Fd()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=jg(),this._integrationMaterial=Qg());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/rf);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-$g)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(sf*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=ex());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Ud(i,e,t){return new Ro(i,{minFilter:Ni,generateMipmaps:e,type:Zt,colorSpace:Hr,depthBuffer:t})}function Co(i,e,t){return new rt({name:i,uniforms:e,vertexShader:ot.cube_vert,fragmentShader:t,side:Yt,blending:Di,depthTest:!1,depthWrite:!1})}function jg(){return Co("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${sf}u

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
	`)}function Qg(){return Co("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:rf}},`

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
	`)}function ex(){return Co("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Zg}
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
	`)}function Fd(){return Co("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Od(){return Co("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function tx(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,p=!1){return d==null?null:p?o(d):r(d)}function r(d){if(d&&d.isTexture){let p=d.mapping;if(p===sl||p===rl)if(e.has(d)){let g=e.get(d).texture;return a(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let M=new Ro(g.height);return M.fromEquirectangularTexture(i,d),e.set(d,M),d.addEventListener("dispose",l),a(M.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let p=d.mapping,g=p===sl||p===rl,M=p===ys||p===mr;if(g||M){let v=t.get(d),m=v!==void 0?v.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Zl(i)),v=g?n.fromEquirectangular(d,v):n.fromCubemap(d,v),v.texture.pmremVersion=d.pmremVersion,t.set(d,v),v.texture;if(v!==void 0)return v.texture;{let S=d.image;return g&&S&&S.height>0||M&&S&&c(S)?(n===null&&(n=new Zl(i)),v=g?n.fromEquirectangular(d):n.fromCubemap(d),v.texture.pmremVersion=d.pmremVersion,t.set(d,v),d.addEventListener("dispose",u),v.texture):null}}}return d}function a(d,p){return p===sl?d.mapping=ys:p===rl&&(d.mapping=mr),d}function c(d){let p=0,g=6;for(let M=0;M<g;M++)d[M]!==void 0&&p++;return p===g}function l(d){let p=d.target;p.removeEventListener("dispose",l);let g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function u(d){let p=d.target;p.removeEventListener("dispose",u);let g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function nx(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Ur("WebGLRenderer: "+n+" extension not supported."),s}}}function ix(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(g=>delete s[g]);function a(g){c(g.target)}function c(g){g.index!==null&&e.remove(g.index);for(let v in g.attributes)e.remove(g.attributes[v]);g.removeEventListener("dispose",a),delete s[g.id],o.unregister(g);let M=r.get(g);M&&(e.remove(M),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function l(g,M){return s[M.id]!==void 0||(M.addEventListener("dispose",a),s[M.id]=new WeakRef(M),o.register(M,M.id,M),t.memory.geometries++),M}function u(g){let M=g.attributes;for(let v in M)e.update(M[v],i.ARRAY_BUFFER)}function f(g){let M=g.index,v=g.attributes.position,m=0;if(v===void 0)return;let S=M!==null?M.array.length:v.array.length/3-1,C=v.count>=65535?Yr:qr,T=new C(Math.ceil(S/3)*6,1),P=T.array;if(M!==null){let _=M.array;m=M.version;for(let h=0,E=0;h<S;h+=3){let x=_[h+0],y=_[h+1],A=_[h+2];P[E++]=x,P[E++]=y,P[E++]=y,P[E++]=A,P[E++]=A,P[E++]=x}}else{m=v.version;for(let _=0,h=0;_<S;_+=3){let E=_+0,x=_+1,y=_+2;P[h++]=E,P[h++]=x,P[h++]=x,P[h++]=y,P[h++]=y,P[h++]=E}}T.version=m;let w=r.get(g);w&&e.remove(w),r.set(g,T)}function d(g){let M=r.get(g);if(M){let v=g.index;v!==null&&M.version<v.version&&f(g)}else f(g);return r.get(g)}function p(){for(let g in s){let M=s[g].deref();M!==void 0&&c(M)}}return{get:l,update:u,getWireframeAttribute:d,dispose:p}}function sx(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),t.update(d,n,1)}function l(f,d,p){p!==0&&(i.drawElementsInstanced(n,d,r,f*o,p),t.update(d,n,p))}function u(f,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,p);let M=0;for(let v=0;v<p;v++)M+=d[v];t.update(M,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function rx(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:Ye("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function ox(i,e,t){let n=new WeakMap,s=new Ot;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=u!==void 0?u.length:0,d=n.get(a);if(d===void 0||d.count!==f){let E=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,v=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],C=0;p===!0&&(C=1),g===!0&&(C=2),M===!0&&(C=3);let T=a.attributes.position.count*C,P=1;T>e.maxTextureSize&&(P=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);let w=new Float32Array(T*P*4*f),_=new Vr(w,T,P,f);_.type=zn,_.needsUpdate=!0;let h=C*4;for(let x=0;x<f;x++){let y=v[x],A=m[x],D=S[x],I=T*P*4*x;for(let U=0;U<y.count;U++){let H=U*h;p===!0&&(s.fromBufferAttribute(y,U),w[I+H+0]=s.x,w[I+H+1]=s.y,w[I+H+2]=s.z,w[I+H+3]=0),g===!0&&(s.fromBufferAttribute(A,U),w[I+H+4]=s.x,w[I+H+5]=s.y,w[I+H+6]=s.z,w[I+H+7]=0),M===!0&&(s.fromBufferAttribute(D,U),w[I+H+8]=s.x,w[I+H+9]=s.y,w[I+H+10]=s.z,w[I+H+11]=D.itemSize===4?s.w:1)}}d={count:f,texture:_,size:new de(T,P)},n.set(a,d),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let p=0;for(let M=0;M<l.length;M++)p+=l[M];let g=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function ax(i,e,t,n,s){let r=new WeakMap;function o(l){let u=s.render.frame,f=l.geometry,d=e.get(l,f);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let p=l.skeleton;r.get(p)!==u&&(p.update(),r.set(p,u))}return d}function a(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var lx={[fo]:"LINEAR_TONE_MAPPING",[po]:"REINHARD_TONE_MAPPING",[mo]:"CINEON_TONE_MAPPING",[_s]:"ACES_FILMIC_TONE_MAPPING",[xo]:"AGX_TONE_MAPPING",[vo]:"NEUTRAL_TONE_MAPPING",[go]:"CUSTOM_TONE_MAPPING"};function cx(i,e,t,n,s,r){let o=new Gt(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,u=new xt;u.setAttribute("position",new et([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new et([0,2,0,0,2,0],2));let f=new cr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Nt(u,f),p=new xs(-1,1,1,-1,0,1),g=null,M=null,v=!1,m,S=null,C=[],T=!1;this.setSize=function(P,w){o.setSize(P,w),a!==null&&a.setSize(P,w),c!==null&&c.setSize(P,w);for(let _=0;_<C.length;_++){let h=C[_];h.setSize&&h.setSize(P,w)}},this.setEffects=function(P){C=P,T=C.length>0&&C[0].isRenderPass===!0;let w=o.width,_=o.height;C.length>0&&a===null&&(a=new Gt(w,_,{type:Zt,depthBuffer:!1,stencilBuffer:!1}),c=new Gt(w,_,{type:Zt,depthBuffer:!1,stencilBuffer:!1}));let h=s===!0&&C.some(E=>E.needsDepthTexture===!0);h!==(o.depthTexture!==null)&&(h===!0&&l===null&&(l=new Ii(w,_),r===!0&&(l.format=Ui,l.type=Ms)),o.dispose(),o.depthTexture=h?l:null,o.resolveDepthBuffer=h,o.storeMultisampledDepthBuffer=h);for(let E=0;E<C.length;E++){let x=C[E];x.setSize&&x.setSize(w,_),h&&x.needsDepthTexture===!0&&x.setDepthTexture&&x.setDepthTexture(l)}},this.begin=function(P,w){if(v||P.toneMapping===fi&&C.length===0)return!1;if(S=w,w!==null){let _=w.width,h=w.height;(o.width!==_||o.height!==h)&&this.setSize(_,h)}return T===!1&&P.setRenderTarget(o),m=P.toneMapping,P.toneMapping=fi,!0},this.hasRenderPass=function(){return T},this.end=function(P,w){P.toneMapping=m,v=!0;let _=o,h=a;for(let E=0;E<C.length;E++){let x=C[E];x.enabled!==!1&&(x.render(P,h,_,w),x.needsSwap!==!1&&(_=h,h=h===a?c:a))}if(g!==P.outputColorSpace||M!==P.toneMapping){g=P.outputColorSpace,M=P.toneMapping,f.defines={},ht.getTransfer(g)===Et&&(f.defines.SRGB_TRANSFER="");let E=lx[M];E&&(f.defines[E]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=_.texture,P.setRenderTarget(S),P.render(d,p),S=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),u.dispose(),f.dispose()}}var of=new Sn,af=new Ii(1,1),lf=new Qr(1),cf=new Vr,hf=new La,uf=new jr,Bd=[],Hd=[],Gd=new Float32Array(16),zd=new Float32Array(9),kd=new Float32Array(4);function vr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Bd[s];if(r===void 0&&(r=new Float32Array(s),Bd[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function $t(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Jt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Jl(i,e){let t=Hd[e];t===void 0&&(t=new Int32Array(e),Hd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function hx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function ux(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if($t(t,e))return;i.uniform2fv(this.addr,e),Jt(t,e)}}function dx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if($t(t,e))return;i.uniform3fv(this.addr,e),Jt(t,e)}}function fx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if($t(t,e))return;i.uniform4fv(this.addr,e),Jt(t,e)}}function px(i,e){let t=this.cache,n=e.elements;if(n===void 0){if($t(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Jt(t,e)}else{if($t(t,n))return;kd.set(n),i.uniformMatrix2fv(this.addr,!1,kd),Jt(t,n)}}function mx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if($t(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Jt(t,e)}else{if($t(t,n))return;zd.set(n),i.uniformMatrix3fv(this.addr,!1,zd),Jt(t,n)}}function gx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if($t(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Jt(t,e)}else{if($t(t,n))return;Gd.set(n),i.uniformMatrix4fv(this.addr,!1,Gd),Jt(t,n)}}function xx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function vx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if($t(t,e))return;i.uniform2iv(this.addr,e),Jt(t,e)}}function _x(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if($t(t,e))return;i.uniform3iv(this.addr,e),Jt(t,e)}}function yx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if($t(t,e))return;i.uniform4iv(this.addr,e),Jt(t,e)}}function Mx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Sx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if($t(t,e))return;i.uniform2uiv(this.addr,e),Jt(t,e)}}function Ex(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if($t(t,e))return;i.uniform3uiv(this.addr,e),Jt(t,e)}}function bx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if($t(t,e))return;i.uniform4uiv(this.addr,e),Jt(t,e)}}function Kl(i){return i.version===0&&(i.compareFunction=ph,i.needsUpdate=!0),i}function Tx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Kl(af):r=of,t.setTexture2D(e||r,s)}function wx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||hf,s)}function Ax(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Kl(lf):r=uf,t.setTextureCube(e||r,s)}function Rx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||cf,s)}function Cx(i){switch(i){case 5126:return hx;case 35664:return ux;case 35665:return dx;case 35666:return fx;case 35674:return px;case 35675:return mx;case 35676:return gx;case 5124:case 35670:return xx;case 35667:case 35671:return vx;case 35668:case 35672:return _x;case 35669:case 35673:return yx;case 5125:return Mx;case 36294:return Sx;case 36295:return Ex;case 36296:return bx;case 35678:case 36198:case 36298:case 36306:case 35682:return Tx;case 35679:case 36299:case 36307:return wx;case 35680:case 36300:case 36308:case 36293:return Ax;case 36289:case 36303:case 36311:case 36292:return Rx}}function Px(i,e){i.uniform1fv(this.addr,e)}function Ix(i,e){let t=vr(e,this.size,2);i.uniform2fv(this.addr,t)}function Lx(i,e){let t=vr(e,this.size,3);i.uniform3fv(this.addr,t)}function Dx(i,e){let t=vr(e,this.size,4);i.uniform4fv(this.addr,t)}function Nx(i,e){let t=vr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Ux(i,e){let t=vr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Fx(i,e){let t=vr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Ox(i,e){i.uniform1iv(this.addr,e)}function Bx(i,e){i.uniform2iv(this.addr,e)}function Hx(i,e){i.uniform3iv(this.addr,e)}function Gx(i,e){i.uniform4iv(this.addr,e)}function zx(i,e){i.uniform1uiv(this.addr,e)}function kx(i,e){i.uniform2uiv(this.addr,e)}function Vx(i,e){i.uniform3uiv(this.addr,e)}function Wx(i,e){i.uniform4uiv(this.addr,e)}function Xx(i,e,t){let n=this.cache,s=e.length,r=Jl(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Kl(af):o=of;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function qx(i,e,t){let n=this.cache,s=e.length,r=Jl(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||hf,r[o])}function Yx(i,e,t){let n=this.cache,s=e.length,r=Jl(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Kl(lf):o=uf;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function Zx(i,e,t){let n=this.cache,s=e.length,r=Jl(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Jt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||cf,r[o])}function $x(i){switch(i){case 5126:return Px;case 35664:return Ix;case 35665:return Lx;case 35666:return Dx;case 35674:return Nx;case 35675:return Ux;case 35676:return Fx;case 5124:case 35670:return Ox;case 35667:case 35671:return Bx;case 35668:case 35672:return Hx;case 35669:case 35673:return Gx;case 5125:return zx;case 36294:return kx;case 36295:return Vx;case 36296:return Wx;case 35678:case 36198:case 36298:case 36306:case 35682:return Xx;case 35679:case 36299:case 36307:return qx;case 35680:case 36300:case 36308:case 36293:return Yx;case 36289:case 36303:case 36311:case 36292:return Zx}}var Ch=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Cx(t.type)}},Ph=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=$x(t.type)}},Ih=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Ah=/(\w+)(\])?(\[|\.)?/g;function Vd(i,e){i.seq.push(e),i.map[e.id]=e}function Jx(i,e,t){let n=i.name,s=n.length;for(Ah.lastIndex=0;;){let r=Ah.exec(n),o=Ah.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Vd(t,l===void 0?new Ch(a,i,e):new Ph(a,i,e));break}else{let f=t.map[a];f===void 0&&(f=new Ih(a),Vd(t,f)),t=f}}}var xr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);Jx(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Wd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Kx=37297,jx=0;function Qx(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Xd=new $e;function ev(i){ht._getMatrix(Xd,ht.workingColorSpace,i);let e=`mat3( ${Xd.elements.map(t=>t.toFixed(4))} )`;switch(ht.getTransfer(i)){case Gr:return[e,"LinearTransferOETF"];case Et:return[e,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function qd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Qx(i.getShaderSource(e),a)}else return r}function tv(i,e){let t=ev(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var nv={[fo]:"Linear",[po]:"Reinhard",[mo]:"Cineon",[_s]:"ACESFilmic",[xo]:"AgX",[vo]:"Neutral",[go]:"Custom"};function iv(i,e){let t=nv[e];return t===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Yl=new F;function sv(){ht.getLuminanceCoefficients(Yl);let i=Yl.x.toFixed(4),e=Yl.y.toFixed(4),t=Yl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function rv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ao).join(`
`)}function ov(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function av(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Ao(i){return i!==""}function Yd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Zd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var lv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lh(i){return i.replace(lv,cv)}function cv(i,e){let t=ot[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Lh(t)}var hv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function $d(i){return i.replace(hv,uv)}function uv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Jd(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var dv={[uo]:"SHADOWMAP_TYPE_PCF",[pr]:"SHADOWMAP_TYPE_VSM"};function fv(i){return dv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var pv={[mr]:"ENVMAP_MODE_REFRACTION"};function mv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":pv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var gv={[sh]:"ENVMAP_BLENDING_MULTIPLY",[dd]:"ENVMAP_BLENDING_MIX",[fd]:"ENVMAP_BLENDING_ADD"};function xv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":gv[i.combine]||"ENVMAP_BLENDING_NONE"}function vv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=fv(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=mv(t),f=xv(t),d=rv(t),p=ov(r),g=s.createProgram(),M,v,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Ao).join(`
`),M.length>0&&(M+=`
`),v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Ao).join(`
`),v.length>0&&(v+=`
`)):(M=[Jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ao).join(`
`),v=[Jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==fi?"#define TONE_MAPPING":"",t.toneMapping!==fi?ot.tonemapping_pars_fragment:"",t.toneMapping!==fi?iv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ot.colorspace_pars_fragment,tv("linearToOutputTexel",t.outputColorSpace),sv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ao).join(`
`)),o=Lh(o),o=Yd(o,t),o=Zd(o,t),a=Lh(a),a=Yd(a,t),a=Zd(a,t),o=$d(o),a=$d(a),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,M=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,v=["#define varying in",t.glslVersion===gh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===gh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+v);let S=m+M+o,C=m+v+a,T=Wd(s,s.VERTEX_SHADER,S),P=Wd(s,s.FRAGMENT_SHADER,C);s.attachShader(g,T),s.attachShader(g,P),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function w(x){if(i.debug.checkShaderErrors){let y=s.getProgramInfoLog(g)||"",A=s.getShaderInfoLog(T)||"",D=s.getShaderInfoLog(P)||"",I=y.trim(),U=A.trim(),H=D.trim(),O=!0,Z=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,T,P);else{let V=qd(s,T,"vertex"),Q=qd(s,P,"fragment");Ye("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+x.name+`
Material Type: `+x.type+`

Program Info Log: `+I+`
`+V+`
`+Q)}else I!==""?Ve("WebGLProgram: Program Info Log:",I):(U===""||H==="")&&(Z=!1);Z&&(x.diagnostics={runnable:O,programLog:I,vertexShader:{log:U,prefix:M},fragmentShader:{log:H,prefix:v}})}s.deleteShader(T),s.deleteShader(P),_=new xr(s,g),h=av(s,g)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let h;this.getAttributes=function(){return h===void 0&&w(this),h};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(g,Kx)),E},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=jx++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=T,this.fragmentShader=P,this}var _v=0,Dh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Nh(e),t.set(e,n)),n}},Nh=class{constructor(e){this.id=_v++,this.code=e,this.usedTimes=0}};function yv(i){return i===es||i===bo||i===To}function Mv(i,e,t,n,s,r){let o=new Wr,a=new Dh,c=new Set,l=[],u=new Map,f=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return c.add(_),_===0?"uv":`uv${_}`}function g(_,h,E,x,y,A){let D=x.fog,I=y.geometry,U=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?x.environment:null,H=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,O=e.get(_.envMap||U,H),Z=d[_.type],V=n.precision;_.precision!==null&&(V=n.getMaxPrecision(_.precision),V!==_.precision&&Ve("WebGLProgram.getParameters:",_.precision,"not supported, using",V,"instead."));let Q=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,re=Q!==void 0?Q.length:0,W=0;I.morphAttributes.position!==void 0&&(W=1),I.morphAttributes.normal!==void 0&&(W=2),I.morphAttributes.color!==void 0&&(W=3);let le,$,ae,Ee;if(Z){let Te=mi[Z];le=Te.vertexShader,$=Te.fragmentShader}else{le=_.vertexShader,$=_.fragmentShader;let Te=a.getVertexShaderStage(_),wt=a.getFragmentShaderStage(_);a.update(_,Te,wt),ae=Te.id,Ee=wt.id}let Ne=i.getRenderTarget(),me=i.state.buffers.depth.getReversed(),ke=y.isInstancedMesh===!0,Qe=y.isBatchedMesh===!0,Ge=!!_.map,yt=!!_.matcap,Rt=!!O,pt=Rt&&O.isPMREMTexture===!0,on=!!_.aoMap,Wt=!!_.lightMap,En=!!_.bumpMap&&_.wireframe===!1,Bt=!!_.normalMap,si=!!_.displacementMap,jt=!!_.emissiveMap,Dn=!!_.metalnessMap,Nn=!!_.roughnessMap,Un=_.anisotropy>0,k=_.clearcoat>0,Fn=_.diffuseRoughness>0,Ut=_.dispersion>0,Ft=_.retroreflectivity>0,be=_.iridescence>0,Xt=_.sheen>0,Xe=_.transmission>0,Je=Un&&!!_.anisotropyMap,L=k&&!!_.clearcoatMap,b=k&&!!_.clearcoatNormalMap,q=k&&!!_.clearcoatRoughnessMap,ce=Fn&&!!_.diffuseRoughnessMap,ie=be&&!!_.iridescenceMap,ge=be&&!!_.iridescenceThicknessMap,Me=Xt&&!!_.sheenColorMap,ee=Xt&&!!_.sheenRoughnessMap,te=!!_.specularMap,ve=!!_.specularColorMap,B=!!_.specularIntensityMap,ne=Xe&&!!_.transmissionMap,K=Xe&&!!_.thicknessMap,_e=!!_.gradientMap,pe=!!_.alphaMap,xe=_.alphaTest>0,Be=!!_.alphaHash,st=!!_.extensions,he=fi;_.toneMapped&&(Ne===null||Ne.isXRRenderTarget===!0)&&(he=i.toneMapping);let ze=pt?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,nt={shaderID:Z,shaderType:_.type,shaderName:_.name,vertexShader:le,fragmentShader:$,defines:_.defines,customVertexShaderID:ae,customFragmentShaderID:Ee,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:V,batching:Qe,batchingColor:Qe&&y._colorsTexture!==null,instancing:ke,instancingColor:ke&&y.instanceColor!==null,instancingMorph:ke&&y.morphTexture!==null,outputColorSpace:Ne===null?i.outputColorSpace:Ne.isXRRenderTarget===!0?Ne.texture.colorSpace:ht.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ge,matcap:yt,envMap:Rt,envMapMode:Rt&&O.mapping,envMapPMREM:pt,envMapMaxLod:pt?ze.length-1:null,envMapSize:pt?ze[0].width:null,aoMap:on,lightMap:Wt,bumpMap:En,normalMap:Bt,displacementMap:si,emissiveMap:jt,normalMapObjectSpace:Bt&&_.normalMapType===gd,normalMapTangentSpace:Bt&&_.normalMapType===Wl,packedNormalMap:Bt&&_.normalMapType===Wl&&yv(_.normalMap.format),metalnessMap:Dn,roughnessMap:Nn,anisotropy:Un,anisotropyMap:Je,clearcoat:k,clearcoatMap:L,clearcoatNormalMap:b,clearcoatRoughnessMap:q,diffuseRoughness:Fn,diffuseRoughnessMap:ce,dispersion:Ut,retroreflection:Ft,iridescence:be,iridescenceMap:ie,iridescenceThicknessMap:ge,sheen:Xt,sheenColorMap:Me,sheenRoughnessMap:ee,specularMap:te,specularColorMap:ve,specularIntensityMap:B,transmission:Xe,transmissionMap:ne,thicknessMap:K,gradientMap:_e,opaque:_.transparent===!1&&_.blending===Qi&&_.alphaToCoverage===!1,alphaMap:pe,alphaTest:xe,alphaHash:Be,combine:_.combine,mapUv:Ge&&p(_.map.channel),aoMapUv:on&&p(_.aoMap.channel),lightMapUv:Wt&&p(_.lightMap.channel),bumpMapUv:En&&p(_.bumpMap.channel),normalMapUv:Bt&&p(_.normalMap.channel),displacementMapUv:si&&p(_.displacementMap.channel),emissiveMapUv:jt&&p(_.emissiveMap.channel),metalnessMapUv:Dn&&p(_.metalnessMap.channel),roughnessMapUv:Nn&&p(_.roughnessMap.channel),anisotropyMapUv:Je&&p(_.anisotropyMap.channel),clearcoatMapUv:L&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:b&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&p(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ce&&p(_.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:Me&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:ee&&p(_.sheenRoughnessMap.channel),specularMapUv:te&&p(_.specularMap.channel),specularColorMapUv:ve&&p(_.specularColorMap.channel),specularIntensityMapUv:B&&p(_.specularIntensityMap.channel),transmissionMapUv:ne&&p(_.transmissionMap.channel),thicknessMapUv:K&&p(_.thicknessMap.channel),alphaMapUv:pe&&p(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(Bt||Un),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:y.isPoints===!0&&!!I.attributes.uv&&(Ge||pe),fog:!!D,useFog:_.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&Bt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:me,skinning:y.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:re,morphTextureStride:W,numSunLights:h.sun.length,numDirLights:h.directional.length,numPointLights:h.point.length,numSpotLights:h.spot.length,numSpotLightMaps:h.spotLightMap.length,numRectAreaLights:h.rectArea.length,numHemiLights:h.hemi.length,numSunLightShadows:h.sunShadowMap.length,numDirLightShadows:h.directionalShadowMap.length,numPointLightShadows:h.pointShadowMap.length,numSpotLightShadows:h.spotShadowMap.length,numSpotLightShadowsWithMaps:h.numSpotLightShadowsWithMaps,numLightProbes:h.numLightProbes,numLightProbeGrids:A.filter(Te=>Te.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&E.length>0,shadowMapType:i.shadowMap.type,toneMapping:he,decodeVideoTexture:Ge&&_.map.isVideoTexture===!0&&ht.getTransfer(_.map.colorSpace)===Et,decodeVideoTextureEmissive:jt&&_.emissiveMap.isVideoTexture===!0&&ht.getTransfer(_.emissiveMap.colorSpace)===Et,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===ft,flipSided:_.side===Yt,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:st&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(st&&_.extensions.multiDraw===!0||Qe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return nt.vertexUv1s=c.has(1),nt.vertexUv2s=c.has(2),nt.vertexUv3s=c.has(3),c.clear(),nt}function M(_){let h=[];if(_.shaderID?h.push(_.shaderID):(h.push(_.customVertexShaderID),h.push(_.customFragmentShaderID)),_.defines!==void 0)for(let E in _.defines)h.push(E),h.push(_.defines[E]);return _.isRawShaderMaterial===!1&&(v(h,_),m(h,_),h.push(i.outputColorSpace)),h.push(_.customProgramCacheKey),h.join()}function v(_,h){_.push(h.precision),_.push(h.outputColorSpace),_.push(h.envMapMode),_.push(h.envMapPMREM),_.push(h.envMapMaxLod),_.push(h.envMapSize),_.push(h.mapUv),_.push(h.alphaMapUv),_.push(h.lightMapUv),_.push(h.aoMapUv),_.push(h.bumpMapUv),_.push(h.normalMapUv),_.push(h.displacementMapUv),_.push(h.emissiveMapUv),_.push(h.metalnessMapUv),_.push(h.roughnessMapUv),_.push(h.anisotropyMapUv),_.push(h.clearcoatMapUv),_.push(h.clearcoatNormalMapUv),_.push(h.clearcoatRoughnessMapUv),_.push(h.diffuseRoughnessMapUv),_.push(h.iridescenceMapUv),_.push(h.iridescenceThicknessMapUv),_.push(h.sheenColorMapUv),_.push(h.sheenRoughnessMapUv),_.push(h.specularMapUv),_.push(h.specularColorMapUv),_.push(h.specularIntensityMapUv),_.push(h.transmissionMapUv),_.push(h.thicknessMapUv),_.push(h.combine),_.push(h.fogExp2),_.push(h.sizeAttenuation),_.push(h.morphTargetsCount),_.push(h.numSunLights),_.push(h.numDirLights),_.push(h.numPointLights),_.push(h.numSpotLights),_.push(h.numSpotLightMaps),_.push(h.numHemiLights),_.push(h.numRectAreaLights),_.push(h.numSunLightShadows),_.push(h.numDirLightShadows),_.push(h.numPointLightShadows),_.push(h.numSpotLightShadows),_.push(h.numSpotLightShadowsWithMaps),_.push(h.numLightProbes),_.push(h.numLightProbeGrids),_.push(h.shadowMapType),_.push(h.toneMapping),_.push(h.numClippingPlanes),_.push(h.numClipIntersection),_.push(h.depthPacking)}function m(_,h){o.disableAll(),h.instancing&&o.enable(0),h.instancingColor&&o.enable(1),h.instancingMorph&&o.enable(2),h.matcap&&o.enable(3),h.envMap&&o.enable(4),h.normalMapObjectSpace&&o.enable(5),h.normalMapTangentSpace&&o.enable(6),h.clearcoat&&o.enable(7),h.iridescence&&o.enable(8),h.alphaTest&&o.enable(9),h.vertexColors&&o.enable(10),h.vertexAlphas&&o.enable(11),h.vertexUv1s&&o.enable(12),h.vertexUv2s&&o.enable(13),h.vertexUv3s&&o.enable(14),h.vertexTangents&&o.enable(15),h.anisotropy&&o.enable(16),h.alphaHash&&o.enable(17),h.batching&&o.enable(18),h.dispersion&&o.enable(19),h.retroreflection&&o.enable(24),h.diffuseRoughness&&o.enable(25),h.batchingColor&&o.enable(20),h.gradientMap&&o.enable(21),h.packedNormalMap&&o.enable(22),h.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),h.fog&&o.enable(0),h.useFog&&o.enable(1),h.flatShading&&o.enable(2),h.logarithmicDepthBuffer&&o.enable(3),h.reversedDepthBuffer&&o.enable(4),h.skinning&&o.enable(5),h.morphTargets&&o.enable(6),h.morphNormals&&o.enable(7),h.morphColors&&o.enable(8),h.premultipliedAlpha&&o.enable(9),h.shadowMapEnabled&&o.enable(10),h.doubleSided&&o.enable(11),h.flipSided&&o.enable(12),h.useDepthPacking&&o.enable(13),h.dithering&&o.enable(14),h.transmission&&o.enable(15),h.sheen&&o.enable(16),h.opaque&&o.enable(17),h.pointsUvs&&o.enable(18),h.decodeVideoTexture&&o.enable(19),h.decodeVideoTextureEmissive&&o.enable(20),h.alphaToCoverage&&o.enable(21),h.numLightProbeGrids>0&&o.enable(22),h.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function S(_){let h=d[_.type],E;if(h){let x=mi[h];E=Oi.clone(x.uniforms)}else E=_.uniforms;return E}function C(_,h){let E=u.get(h);return E!==void 0?++E.usedTimes:(E=new vv(i,h,_,s),l.push(E),u.set(h,E)),E}function T(_){if(--_.usedTimes===0){let h=l.indexOf(_);l[h]=l[l.length-1],l.pop(),u.delete(_.cacheKey),_.destroy()}}function P(_){a.remove(_)}function w(){a.dispose()}return{getParameters:g,getProgramCacheKey:M,getUniforms:S,acquireProgram:C,releaseProgram:T,releaseShaderCache:P,programs:l,dispose:w}}function Sv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Ev(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Kd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function jd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function a(d,p,g,M,v,m){let S=i[e];return S===void 0?(S={id:d.id,object:d,geometry:p,material:g,materialVariant:o(d),groupOrder:M,renderOrder:d.renderOrder,z:v,group:m},i[e]=S):(S.id=d.id,S.object=d,S.geometry=p,S.material=g,S.materialVariant=o(d),S.groupOrder=M,S.renderOrder=d.renderOrder,S.z=v,S.group=m),e++,S}function c(d,p,g,M,v,m,S){S.reversedDepth===!0&&(v=-v);let C=a(d,p,g,M,v,m);g.transmission>0?n.push(C):g.transparent===!0?s.push(C):t.push(C)}function l(d,p,g,M,v,m){let S=a(d,p,g,M,v,m);g.transmission>0?n.unshift(S):g.transparent===!0?s.unshift(S):t.unshift(S)}function u(d,p){t.length>1&&t.sort(d||Ev),n.length>1&&n.sort(p||Kd),s.length>1&&s.sort(p||Kd)}function f(){for(let d=e,p=i.length;d<p;d++){let g=i[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:f,sort:u}}function bv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new jd,i.set(n,[o])):s>=r.length?(o=new jd,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Tv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new He};break;case"SpotLight":t={position:new F,direction:new F,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function wv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Av=0;function Rv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Cv(i){let e=new Tv,t=wv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new F);let s=new F,r=new vt,o=new vt;function a(l){let u=0,f=0,d=0;for(let A=0;A<9;A++)n.probe[A].set(0,0,0);let p=0,g=0,M=0,v=0,m=0,S=0,C=0,T=0,P=0,w=0,_=0,h=0,E=0,x=0;l.sort(Rv);for(let A=0,D=l.length;A<D;A++){let I=l[A],U=I.color,H=I.intensity,O=I.distance,Z=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===es?Z=I.shadow.map.texture:Z=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=U.r*H,f+=U.g*H,d+=U.b*H;else if(I.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(I.sh.coefficients[V],H);x++}else if(I.isSunLight){let V=e.get(I);if(V.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,re=t.get(I);re.shadowIntensity=Q.intensity,re.shadowBias=Q.bias,re.shadowNormalBias=Q.normalBias,re.shadowRadius=Q.radius,re.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),n.sunShadow[g]=re,n.sunShadowMap[g]=Z;let W=Q.getViewportCount();for(let le=0;le<W;le++)n.sunShadowMatrix[M+le]=Q.getMatrix(le),n.sunShadowCascade[M+le]=Q._cascadeData[le];M+=W,g++}n.sun[p]=V,p++}else if(I.isDirectionalLight){let V=e.get(I);if(V.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,re=t.get(I);re.shadowIntensity=Q.intensity,re.shadowBias=Q.bias,re.shadowNormalBias=Q.normalBias,re.shadowRadius=Q.radius,re.shadowMapSize=Q.mapSize,n.directionalShadow[v]=re,n.directionalShadowMap[v]=Z,n.directionalShadowMatrix[v]=I.shadow.matrix,P++}n.directional[v]=V,v++}else if(I.isSpotLight){let V=e.get(I);V.position.setFromMatrixPosition(I.matrixWorld),V.color.copy(U).multiplyScalar(H),V.distance=O,V.coneCos=Math.cos(I.angle),V.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),V.decay=I.decay,n.spot[S]=V;let Q=I.shadow;if(I.map&&(n.spotLightMap[h]=I.map,h++,Q.updateMatrices(I),I.castShadow&&E++),n.spotLightMatrix[S]=Q.matrix,I.castShadow){let re=t.get(I);re.shadowIntensity=Q.intensity,re.shadowBias=Q.bias,re.shadowNormalBias=Q.normalBias,re.shadowRadius=Q.radius,re.shadowMapSize=Q.mapSize,n.spotShadow[S]=re,n.spotShadowMap[S]=Z,_++}S++}else if(I.isRectAreaLight){let V=e.get(I);V.color.copy(U).multiplyScalar(H),V.halfWidth.set(I.width*.5,0,0),V.halfHeight.set(0,I.height*.5,0),n.rectArea[C]=V,C++}else if(I.isPointLight){let V=e.get(I);if(V.color.copy(I.color).multiplyScalar(I.intensity),V.distance=I.distance,V.decay=I.decay,I.castShadow){let Q=I.shadow,re=t.get(I);re.shadowIntensity=Q.intensity,re.shadowBias=Q.bias,re.shadowNormalBias=Q.normalBias,re.shadowRadius=Q.radius,re.shadowMapSize=Q.mapSize,re.shadowCameraNear=Q.camera.near,re.shadowCameraFar=Q.camera.far,n.pointShadow[m]=re,n.pointShadowMap[m]=Z,n.pointShadowMatrix[m]=I.shadow.matrix,w++}n.point[m]=V,m++}else if(I.isHemisphereLight){let V=e.get(I);V.skyColor.copy(I.color).multiplyScalar(H),V.groundColor.copy(I.groundColor).multiplyScalar(H),n.hemi[T]=V,T++}}C>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=we.LTC_FLOAT_1,n.rectAreaLTC2=we.LTC_FLOAT_2):(n.rectAreaLTC1=we.LTC_HALF_1,n.rectAreaLTC2=we.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=d;let y=n.hash;(y.sunLength!==p||y.directionalLength!==v||y.pointLength!==m||y.spotLength!==S||y.rectAreaLength!==C||y.hemiLength!==T||y.numSunShadows!==g||y.numDirectionalShadows!==P||y.numPointShadows!==w||y.numSpotShadows!==_||y.numSpotMaps!==h||y.numLightProbes!==x)&&(n.sun.length=p,n.directional.length=v,n.spot.length=S,n.rectArea.length=C,n.point.length=m,n.hemi.length=T,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.directionalShadowMatrix.length=P,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+h-E,n.spotLightMap.length=h,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=x,y.sunLength=p,y.directionalLength=v,y.pointLength=m,y.spotLength=S,y.rectAreaLength=C,y.hemiLength=T,y.numSunShadows=g,y.numDirectionalShadows=P,y.numPointShadows=w,y.numSpotShadows=_,y.numSpotMaps=h,y.numLightProbes=x,n.version=Av++)}function c(l,u){let f=0,d=0,p=0,g=0,M=0,v=0,m=u.matrixWorldInverse;for(let S=0,C=l.length;S<C;S++){let T=l[S];if(T.isSunLight){let P=n.sun[f];P.direction.setFromMatrixPosition(T.matrixWorld),P.direction.transformDirection(m),f++}else if(T.isDirectionalLight){let P=n.directional[d];P.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(m),d++}else if(T.isSpotLight){let P=n.spot[g];P.position.setFromMatrixPosition(T.matrixWorld),P.position.applyMatrix4(m),P.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(m),g++}else if(T.isRectAreaLight){let P=n.rectArea[M];P.position.setFromMatrixPosition(T.matrixWorld),P.position.applyMatrix4(m),o.identity(),r.copy(T.matrixWorld),r.premultiply(m),o.extractRotation(r),P.halfWidth.set(T.width*.5,0,0),P.halfHeight.set(0,T.height*.5,0),P.halfWidth.applyMatrix4(o),P.halfHeight.applyMatrix4(o),M++}else if(T.isPointLight){let P=n.point[p];P.position.setFromMatrixPosition(T.matrixWorld),P.position.applyMatrix4(m),p++}else if(T.isHemisphereLight){let P=n.hemi[v];P.direction.setFromMatrixPosition(T.matrixWorld),P.direction.transformDirection(m),v++}}}return{setup:a,setupView:c,state:n}}function Qd(i){let e=new Cv(i),t=[],n=[],s=[];function r(f){u.camera=f,t.length=0,n.length=0,s.length=0}function o(f){f.isLightProbeGrid?s.push(f):t.push(f)}function a(f){n.push(f)}function c(){e.setup(t),s.sort((f,d)=>f.priority-d.priority||f.id-d.id)}function l(f){e.setupView(t,f)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Pv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Qd(i),e.set(s,[a])):r>=o.length?(a=new Qd(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Iv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Lv=`uniform sampler2D shadow_pass;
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
}`,Dv=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Nv=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],ef=new vt,wo=new F,Rh=new F;function Uv(i,e,t){let n=new Yi,s=new de,r=new de,o=new Ot,a=new Wa,c=new Xa,l={},u=t.maxTextureSize,f={[di]:Yt,[Yt]:di,[ft]:ft},d=new rt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new de},radius:{value:4}},vertexShader:Iv,fragmentShader:Lv}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new xt;g.setAttribute("position",new St(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new Nt(g,d),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=uo;let m=this.type;this.render=function(w,_,h){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||w.length===0)return;this.type===Yu&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=uo);let E=i.getRenderTarget(),x=i.getActiveCubeFace(),y=i.getActiveMipmapLevel(),A=i.state;A.setBlending(Di),A.buffers.depth.getReversed()===!0?A.buffers.color.setClear(0,0,0,0):A.buffers.color.setClear(1,1,1,1),A.buffers.depth.setTest(!0),A.setScissorTest(!1);let D=m!==this.type;D&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(U=>U.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,U=w.length;I<U;I++){let H=w[I],O=H.shadow;if(O===void 0){Ve("WebGLShadowMap:",H,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let Z=O.getFrameExtents();s.multiply(Z),r.copy(O.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Z.x),s.x=r.x*Z.x,O.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Z.y),s.y=r.y*Z.y,O.mapSize.y=r.y));let V=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=V,O.map===null||D===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===pr){if(H.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Gt(s.x,s.y,{format:es,type:Zt,minFilter:Mn,magFilter:Mn,generateMipmaps:!1}),O.map.texture.name=H.name+".shadowMap",O.map.depthTexture=new Ii(s.x,s.y,zn),O.map.depthTexture.name=H.name+".shadowMapDepth",O.map.depthTexture.format=Ri,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=nn,O.map.depthTexture.magFilter=nn}else H.isPointLight?(O.map=new Ro(s.x),O.map.depthTexture=new Qr(s.x,Qn)):(O.map=new Gt(s.x,s.y),O.map.depthTexture=new Ii(s.x,s.y,Qn)),O.map.depthTexture.name=H.name+".shadowMap",O.map.depthTexture.format=Ri,this.type===uo?(O.map.depthTexture.compareFunction=V?fh:dh,O.map.depthTexture.minFilter=Mn,O.map.depthTexture.magFilter=Mn):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=nn,O.map.depthTexture.magFilter=nn);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let Q=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();H.isPointLight!==!0&&O.updateMatrices(H,h);let re=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:h.layers;for(let W=0;W<Q;W++){let le=O.getCamera(W);if(H.isPointLight){let $=O.camera,ae=O.matrix,Ee=H.distance||$.far;Ee!==$.far&&($.far=Ee,$.updateProjectionMatrix()),wo.setFromMatrixPosition(H.matrixWorld),$.position.copy(wo),Rh.copy($.position),Rh.add(Dv[W]),$.up.copy(Nv[W]),$.lookAt(Rh),$.updateMatrixWorld(),ae.makeTranslation(-wo.x,-wo.y,-wo.z),ef.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),O._frustum.setFromProjectionMatrix(ef,$.coordinateSystem,$.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,W),i.clear();else{W===0&&(i.setRenderTarget(O.map),i.clear());let $=O.getViewport(W);o.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),A.viewport(o)}n=O.getFrustum(W),T(_,h,le,H,re,this.type)}O.isPointLightShadow!==!0&&this.type===pr&&S(O,h),O.needsUpdate=!1}m=this.type,v.needsUpdate=!1,i.setRenderTarget(E,x,y)};function S(w,_){let h=e.update(M);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null?w.mapPass=new Gt(s.x,s.y,{format:es,type:Zt}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),d.uniforms.shadow_pass.value=w.map.depthTexture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(_,null,h,d,M,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value.set(w.map.width,w.map.height),p.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(_,null,h,p,M,null)}function C(w,_,h,E){let x=null,y=h.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(y!==void 0)x=y;else if(x=h.isPointLight===!0?c:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let A=x.uuid,D=_.uuid,I=l[A];I===void 0&&(I={},l[A]=I);let U=I[D];U===void 0&&(U=x.clone(),I[D]=U,_.addEventListener("dispose",P)),x=U}if(x.visible=_.visible,x.wireframe=_.wireframe,E===pr?x.side=_.shadowSide!==null?_.shadowSide:_.side:x.side=_.shadowSide!==null?_.shadowSide:f[_.side],x.alphaMap=_.alphaMap,x.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,x.map=_.map,x.clipShadows=_.clipShadows,x.clippingPlanes=_.clippingPlanes,x.clipIntersection=_.clipIntersection,x.displacementMap=_.displacementMap,x.displacementScale=_.displacementScale,x.displacementBias=_.displacementBias,x.wireframeLinewidth=_.wireframeLinewidth,x.linewidth=_.linewidth,h.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let A=i.properties.get(x);A.light=h}return x}function T(w,_,h,E,x,y){if(w.visible===!1)return;if(w.layers.test(x)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&y===pr)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(h.matrixWorldInverse,w.matrixWorld);let I=e.update(w),U=w.material;if(Array.isArray(U)){let H=I.groups;for(let O=0,Z=H.length;O<Z;O++){let V=H[O],Q=U[V.materialIndex];if(Q&&Q.visible){let re=C(w,Q,E,y);w.onBeforeShadow(i,w,_,h,I,re,V),i.renderBufferDirect(h,null,I,re,w,V),w.onAfterShadow(i,w,_,h,I,re,V)}}}else if(U.visible){let H=C(w,U,E,y);w.onBeforeShadow(i,w,_,h,I,H,null),i.renderBufferDirect(h,null,I,H,w,null),w.onAfterShadow(i,w,_,h,I,H,null)}}let D=w.children;for(let I=0,U=D.length;I<U;I++)T(D[I],_,h,E,x,y)}function P(w){w.target.removeEventListener("dispose",P);for(let h in l){let E=l[h],x=w.target.uuid;x in E&&(E[x].dispose(),delete E[x])}}}function Fv(i,e){function t(){let B=!1,ne=new Ot,K=null,_e=new Ot(0,0,0,0);return{setMask:function(pe){K!==pe&&!B&&(i.colorMask(pe,pe,pe,pe),K=pe)},setLocked:function(pe){B=pe},setClear:function(pe,xe,Be,st,he){he===!0&&(pe*=st,xe*=st,Be*=st),ne.set(pe,xe,Be,st),_e.equals(ne)===!1&&(i.clearColor(pe,xe,Be,st),_e.copy(ne))},reset:function(){B=!1,K=null,_e.set(-1,0,0,0)}}}function n(){let B=!1,ne=!1,K=null,_e=null,pe=null;return{setReversed:function(xe){if(ne!==xe){let Be=e.get("EXT_clip_control");xe?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT),ne=xe;let st=pe;pe=null,this.setClear(st)}},getReversed:function(){return ne},setTest:function(xe){xe?me(i.DEPTH_TEST):ke(i.DEPTH_TEST)},setMask:function(xe){K!==xe&&!B&&(i.depthMask(xe),K=xe)},setFunc:function(xe){if(ne&&(xe=wd[xe]),_e!==xe){switch(xe){case ya:i.depthFunc(i.NEVER);break;case Ma:i.depthFunc(i.ALWAYS);break;case Sa:i.depthFunc(i.LESS);break;case js:i.depthFunc(i.LEQUAL);break;case Ea:i.depthFunc(i.EQUAL);break;case ba:i.depthFunc(i.GEQUAL);break;case Ta:i.depthFunc(i.GREATER);break;case wa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}_e=xe}},setLocked:function(xe){B=xe},setClear:function(xe){pe!==xe&&(pe=xe,ne&&(xe=1-xe),i.clearDepth(xe))},reset:function(){B=!1,K=null,_e=null,pe=null,ne=!1}}}function s(){let B=!1,ne=null,K=null,_e=null,pe=null,xe=null,Be=null,st=null,he=null;return{setTest:function(ze){B||(ze?me(i.STENCIL_TEST):ke(i.STENCIL_TEST))},setMask:function(ze){ne!==ze&&!B&&(i.stencilMask(ze),ne=ze)},setFunc:function(ze,nt,Te){(K!==ze||_e!==nt||pe!==Te)&&(i.stencilFunc(ze,nt,Te),K=ze,_e=nt,pe=Te)},setOp:function(ze,nt,Te){(xe!==ze||Be!==nt||st!==Te)&&(i.stencilOp(ze,nt,Te),xe=ze,Be=nt,st=Te)},setLocked:function(ze){B=ze},setClear:function(ze){he!==ze&&(i.clearStencil(ze),he=ze)},reset:function(){B=!1,ne=null,K=null,_e=null,pe=null,xe=null,Be=null,st=null,he=null}}}let r=new t,o=new n,a=new s,c={},l=new WeakMap,u={},f={},d={},p=new WeakMap,g=[],M=null,v=!1,m=null,S=null,C=null,T=null,P=null,w=null,_=null,h=new He(0,0,0),E=0,x=!1,y=null,A=null,D=null,I=null,U=null,H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,Z=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(V)[1]),O=Z>=1):V.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),O=Z>=2);let Q=null,re={},W=i.getParameter(i.SCISSOR_BOX),le=i.getParameter(i.VIEWPORT),$=new Ot().fromArray(W),ae=new Ot().fromArray(le);function Ee(B,ne,K,_e){let pe=new Uint8Array(4),xe=i.createTexture();i.bindTexture(B,xe),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Be=0;Be<K;Be++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,_e,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(ne+Be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return xe}let Ne={};Ne[i.TEXTURE_2D]=Ee(i.TEXTURE_2D,i.TEXTURE_2D,1),Ne[i.TEXTURE_CUBE_MAP]=Ee(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ne[i.TEXTURE_2D_ARRAY]=Ee(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ne[i.TEXTURE_3D]=Ee(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),me(i.DEPTH_TEST),o.setFunc(js),En(!1),Bt(Qc),me(i.CULL_FACE),on(Di);function me(B){u[B]!==!0&&(i.enable(B),u[B]=!0)}function ke(B){u[B]!==!1&&(i.disable(B),u[B]=!1)}function Qe(B,ne){return d[B]!==ne?(i.bindFramebuffer(B,ne),d[B]=ne,B===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ne),B===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function Ge(B,ne){let K=g,_e=!1;if(B){K=p.get(ne),K===void 0&&(K=[],p.set(ne,K));let pe=B.textures;if(K.length!==pe.length||K[0]!==i.COLOR_ATTACHMENT0){for(let xe=0,Be=pe.length;xe<Be;xe++)K[xe]=i.COLOR_ATTACHMENT0+xe;K.length=pe.length,_e=!0}}else K[0]!==i.BACK&&(K[0]=i.BACK,_e=!0);_e&&i.drawBuffers(K)}function yt(B){return M!==B?(i.useProgram(B),M=B,!0):!1}let Rt={[vs]:i.FUNC_ADD,[$u]:i.FUNC_SUBTRACT,[Ju]:i.FUNC_REVERSE_SUBTRACT};Rt[Ku]=i.MIN,Rt[ju]=i.MAX;let pt={[Qu]:i.ZERO,[ed]:i.ONE,[td]:i.SRC_COLOR,[nh]:i.SRC_ALPHA,[ad]:i.SRC_ALPHA_SATURATE,[rd]:i.DST_COLOR,[id]:i.DST_ALPHA,[nd]:i.ONE_MINUS_SRC_COLOR,[ih]:i.ONE_MINUS_SRC_ALPHA,[od]:i.ONE_MINUS_DST_COLOR,[sd]:i.ONE_MINUS_DST_ALPHA,[ld]:i.CONSTANT_COLOR,[cd]:i.ONE_MINUS_CONSTANT_COLOR,[hd]:i.CONSTANT_ALPHA,[ud]:i.ONE_MINUS_CONSTANT_ALPHA};function on(B,ne,K,_e,pe,xe,Be,st,he,ze){if(B===Di){v===!0&&(ke(i.BLEND),v=!1);return}if(v===!1&&(me(i.BLEND),v=!0),B!==Zu){if(B!==m||ze!==x){if((S!==vs||P!==vs)&&(i.blendEquation(i.FUNC_ADD),S=vs,P=vs),ze)switch(B){case Qi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pt:i.blendFunc(i.ONE,i.ONE);break;case eh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case th:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ye("WebGLState: Invalid blending: ",B);break}else switch(B){case Qi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pt:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case eh:Ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case th:Ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ye("WebGLState: Invalid blending: ",B);break}C=null,T=null,w=null,_=null,h.set(0,0,0),E=0,m=B,x=ze}return}pe=pe||ne,xe=xe||K,Be=Be||_e,(ne!==S||pe!==P)&&(i.blendEquationSeparate(Rt[ne],Rt[pe]),S=ne,P=pe),(K!==C||_e!==T||xe!==w||Be!==_)&&(i.blendFuncSeparate(pt[K],pt[_e],pt[xe],pt[Be]),C=K,T=_e,w=xe,_=Be),(st.equals(h)===!1||he!==E)&&(i.blendColor(st.r,st.g,st.b,he),h.copy(st),E=he),m=B,x=!1}function Wt(B,ne){B.side===ft?ke(i.CULL_FACE):me(i.CULL_FACE);let K=B.side===Yt;ne&&(K=!K),En(K),B.blending===Qi&&B.transparent===!1?on(Di):on(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),o.setFunc(B.depthFunc),o.setTest(B.depthTest),o.setMask(B.depthWrite),r.setMask(B.colorWrite);let _e=B.stencilWrite;a.setTest(_e),_e&&(a.setMask(B.stencilWriteMask),a.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),a.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),jt(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?me(i.SAMPLE_ALPHA_TO_COVERAGE):ke(i.SAMPLE_ALPHA_TO_COVERAGE)}function En(B){y!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),y=B)}function Bt(B){B!==Xu?(me(i.CULL_FACE),B!==A&&(B===Qc?i.cullFace(i.BACK):B===qu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ke(i.CULL_FACE),A=B}function si(B){B!==D&&(O&&i.lineWidth(B),D=B)}function jt(B,ne,K){B?(me(i.POLYGON_OFFSET_FILL),(I!==ne||U!==K)&&(I=ne,U=K,o.getReversed()&&(ne=-ne,K=-K),i.polygonOffset(ne,K))):ke(i.POLYGON_OFFSET_FILL)}function Dn(B){B?me(i.SCISSOR_TEST):ke(i.SCISSOR_TEST)}function Nn(B){B===void 0&&(B=i.TEXTURE0+H-1),Q!==B&&(i.activeTexture(B),Q=B)}function Un(B,ne,K){K===void 0&&(Q===null?K=i.TEXTURE0+H-1:K=Q);let _e=re[K];_e===void 0&&(_e={type:void 0,texture:void 0},re[K]=_e),(_e.type!==B||_e.texture!==ne)&&(Q!==K&&(i.activeTexture(K),Q=K),i.bindTexture(B,ne||Ne[B]),_e.type=B,_e.texture=ne)}function k(){let B=re[Q];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function Fn(){try{i.compressedTexImage2D(...arguments)}catch(B){Ye("WebGLState:",B)}}function Ut(){try{i.compressedTexImage3D(...arguments)}catch(B){Ye("WebGLState:",B)}}function Ft(){try{i.texSubImage2D(...arguments)}catch(B){Ye("WebGLState:",B)}}function be(){try{i.texSubImage3D(...arguments)}catch(B){Ye("WebGLState:",B)}}function Xt(){try{i.compressedTexSubImage2D(...arguments)}catch(B){Ye("WebGLState:",B)}}function Xe(){try{i.compressedTexSubImage3D(...arguments)}catch(B){Ye("WebGLState:",B)}}function Je(){try{i.texStorage2D(...arguments)}catch(B){Ye("WebGLState:",B)}}function L(){try{i.texStorage3D(...arguments)}catch(B){Ye("WebGLState:",B)}}function b(){try{i.texImage2D(...arguments)}catch(B){Ye("WebGLState:",B)}}function q(){try{i.texImage3D(...arguments)}catch(B){Ye("WebGLState:",B)}}function ce(B){return f[B]!==void 0?f[B]:i.getParameter(B)}function ie(B,ne){f[B]!==ne&&(i.pixelStorei(B,ne),f[B]=ne)}function ge(B){$.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),$.copy(B))}function Me(B){ae.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),ae.copy(B))}function ee(B,ne){let K=l.get(ne);K===void 0&&(K=new WeakMap,l.set(ne,K));let _e=K.get(B);_e===void 0&&(_e=i.getUniformBlockIndex(ne,B.name),i.uniformBlockBinding(ne,_e,_e),K.set(B,_e))}function te(B,ne,K){let pe=l.get(ne).get(B);c[pe]!==K&&(i.bindBufferBase(i.UNIFORM_BUFFER,pe,K),c[pe]=K)}function ve(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},f={},Q=null,re={},d={},c={},p=new WeakMap,g=[],M=null,v=!1,m=null,S=null,C=null,T=null,P=null,w=null,_=null,h=new He(0,0,0),E=0,x=!1,y=null,A=null,D=null,I=null,U=null,$.set(0,0,i.canvas.width,i.canvas.height),ae.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:me,disable:ke,bindFramebuffer:Qe,drawBuffers:Ge,useProgram:yt,setBlending:on,setMaterial:Wt,setFlipSided:En,setCullFace:Bt,setLineWidth:si,setPolygonOffset:jt,setScissorTest:Dn,activeTexture:Nn,bindTexture:Un,unbindTexture:k,compressedTexImage2D:Fn,compressedTexImage3D:Ut,texImage2D:b,texImage3D:q,pixelStorei:ie,getParameter:ce,updateUBOMapping:ee,uniformBlockBinding:te,texStorage2D:Je,texStorage3D:L,texSubImage2D:Ft,texSubImage3D:be,compressedTexSubImage2D:Xt,compressedTexSubImage3D:Xe,scissor:ge,viewport:Me,reset:ve}}function Ov(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new de,u=new WeakMap,f=new Set,d,p=new WeakMap,g=new Set,M=new FinalizationRegistry(L=>g.delete(L)),v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(L,b){return v?new OffscreenCanvas(L,b):zr("canvas")}function S(L,b,q){let ce=1,ie=Je(L);if((ie.width>q||ie.height>q)&&(ce=q/Math.max(ie.width,ie.height)),ce<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let ge=Math.floor(ce*ie.width),Me=Math.floor(ce*ie.height);d===void 0&&(d=m(ge,Me));let ee=b?m(ge,Me):d;return ee.width=ge,ee.height=Me,ee.getContext("2d").drawImage(L,0,0,ge,Me),Ve("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+ge+"x"+Me+")."),ee}else return"data"in L&&Ve("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),L;return L}function C(L){return L.generateMipmaps}function T(L){i.generateMipmap(L)}function P(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(L,b,q,ce,ie,ge=!1){if(L!==null){if(i[L]!==void 0)return i[L];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Me;ce&&(Me=e.get("EXT_texture_norm16"),Me||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ee=b;if(b===i.RED&&(q===i.FLOAT&&(ee=i.R32F),q===i.HALF_FLOAT&&(ee=i.R16F),q===i.UNSIGNED_BYTE&&(ee=i.R8),q===i.UNSIGNED_SHORT&&Me&&(ee=Me.R16_EXT),q===i.SHORT&&Me&&(ee=Me.R16_SNORM_EXT)),b===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.R8UI),q===i.UNSIGNED_SHORT&&(ee=i.R16UI),q===i.UNSIGNED_INT&&(ee=i.R32UI),q===i.BYTE&&(ee=i.R8I),q===i.SHORT&&(ee=i.R16I),q===i.INT&&(ee=i.R32I)),b===i.RG&&(q===i.FLOAT&&(ee=i.RG32F),q===i.HALF_FLOAT&&(ee=i.RG16F),q===i.UNSIGNED_BYTE&&(ee=i.RG8),q===i.UNSIGNED_SHORT&&Me&&(ee=Me.RG16_EXT),q===i.SHORT&&Me&&(ee=Me.RG16_SNORM_EXT)),b===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.RG8UI),q===i.UNSIGNED_SHORT&&(ee=i.RG16UI),q===i.UNSIGNED_INT&&(ee=i.RG32UI),q===i.BYTE&&(ee=i.RG8I),q===i.SHORT&&(ee=i.RG16I),q===i.INT&&(ee=i.RG32I)),b===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.RGB8UI),q===i.UNSIGNED_SHORT&&(ee=i.RGB16UI),q===i.UNSIGNED_INT&&(ee=i.RGB32UI),q===i.BYTE&&(ee=i.RGB8I),q===i.SHORT&&(ee=i.RGB16I),q===i.INT&&(ee=i.RGB32I)),b===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(ee=i.RGBA16UI),q===i.UNSIGNED_INT&&(ee=i.RGBA32UI),q===i.BYTE&&(ee=i.RGBA8I),q===i.SHORT&&(ee=i.RGBA16I),q===i.INT&&(ee=i.RGBA32I)),b===i.RGB&&(q===i.UNSIGNED_SHORT&&Me&&(ee=Me.RGB16_EXT),q===i.SHORT&&Me&&(ee=Me.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(ee=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(ee=i.R11F_G11F_B10F)),b===i.RGBA){let te=ge?Gr:ht.getTransfer(ie);q===i.FLOAT&&(ee=i.RGBA32F),q===i.HALF_FLOAT&&(ee=i.RGBA16F),q===i.UNSIGNED_BYTE&&(ee=te===Et?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&Me&&(ee=Me.RGBA16_EXT),q===i.SHORT&&Me&&(ee=Me.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(ee=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(ee=i.RGB5_A1)}return(ee===i.R16F||ee===i.R32F||ee===i.RG16F||ee===i.RG32F||ee===i.RGBA16F||ee===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function _(L,b){let q;return L?b===null||b===Qn||b===Ms?q=i.DEPTH24_STENCIL8:b===zn?q=i.DEPTH32F_STENCIL8:b===gr&&(q=i.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Qn||b===Ms?q=i.DEPTH_COMPONENT24:b===zn?q=i.DEPTH_COMPONENT32F:b===gr&&(q=i.DEPTH_COMPONENT16),q}function h(L,b){return C(L)===!0||L.isFramebufferTexture&&L.minFilter!==nn&&L.minFilter!==Mn?Math.log2(Math.max(b.width,b.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?b.mipmaps.length:1}function E(L){let b=new WeakRef(L);n.get(L).__ref=b,g.add(b),M.register(L,b,b)}function x(L){let b=n.get(L).__ref;b!==void 0&&(g.delete(b),M.unregister(b))}function y(L){D(L.target)}function A(L){I(L.target)}function D(L){L.removeEventListener("dispose",y),x(L),H(L),L.isVideoTexture&&u.delete(L),L.isHTMLTexture&&f.delete(L)}function I(L){L.removeEventListener("dispose",A),x(L),Z(L)}function U(){for(let L of g){let b=L.deref();b!==void 0&&(b.isRenderTarget===!0?I(b):D(b))}g.clear(),f.clear()}function H(L){let b=n.get(L);if(b.__webglInit===void 0)return;let q=L.source,ce=p.get(q);if(ce){let ie=ce[b.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&O(L),Object.keys(ce).length===0&&p.delete(q)}n.remove(L)}function O(L){let b=n.get(L);i.deleteTexture(b.__webglTexture);let q=L.source,ce=p.get(q);delete ce[b.__cacheKey],o.memory.textures--}function Z(L){let b=n.get(L);b.__depthDisposeCallback&&b.__depthDisposeCallback();let q=L.depthTexture;if(q&&q.renderTarget===L&&D(q),L.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(b.__webglFramebuffer[ie]))for(let ge=0;ge<b.__webglFramebuffer[ie].length;ge++)i.deleteFramebuffer(b.__webglFramebuffer[ie][ge]);else i.deleteFramebuffer(b.__webglFramebuffer[ie]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[ie])}else{if(Array.isArray(b.__webglFramebuffer))for(let ie=0;ie<b.__webglFramebuffer.length;ie++)i.deleteFramebuffer(b.__webglFramebuffer[ie]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let ie=0;ie<b.__webglColorRenderbuffer.length;ie++)b.__webglColorRenderbuffer[ie]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[ie]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let ce=L.textures;for(let ie=0,ge=ce.length;ie<ge;ie++){let Me=n.get(ce[ie]);Me.__webglTexture&&(i.deleteTexture(Me.__webglTexture),o.memory.textures--),n.remove(ce[ie])}n.remove(L)}let V=0;function Q(){V=0}function re(){return V}function W(L){V=L}function le(){let L=V;return L>=s.maxTextures&&Ve("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),V+=1,L}function $(L){let b=[];return b.push(L.wrapS),b.push(L.wrapT),b.push(L.wrapR||0),b.push(L.magFilter),b.push(L.minFilter),b.push(L.anisotropy),b.push(L.internalFormat),b.push(L.format),b.push(L.type),b.push(L.generateMipmaps),b.push(L.mipmapsAutoUpdate),b.push(L.premultiplyAlpha),b.push(L.flipY),b.push(L.unpackAlignment),b.push(L.colorSpace),b.join()}function ae(L,b){let q=n.get(L);if(L.isVideoTexture&&Xt(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&q.__version!==L.version){let ce=L.image;if(ce===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{Wt(q,L,b);return}}else L.isExternalTexture&&(q.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+b)}function Ee(L,b){let q=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&q.__version!==L.version){Wt(q,L,b);return}else L.isExternalTexture&&(q.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+b)}function Ne(L,b){let q=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&q.__version!==L.version){Wt(q,L,b);return}t.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+b)}function me(L,b){let q=n.get(L);if(L.version>0&&q.__version!==L.version){En(q,L,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+b)}let ke={[Qs]:i.REPEAT,[ai]:i.CLAMP_TO_EDGE,[Aa]:i.MIRRORED_REPEAT},Qe={[nn]:i.NEAREST,[pd]:i.NEAREST_MIPMAP_NEAREST,[_o]:i.NEAREST_MIPMAP_LINEAR,[Mn]:i.LINEAR,[ol]:i.LINEAR_MIPMAP_NEAREST,[Ni]:i.LINEAR_MIPMAP_LINEAR},Ge={[vd]:i.NEVER,[ph]:i.ALWAYS,[_d]:i.LESS,[dh]:i.LEQUAL,[yd]:i.EQUAL,[fh]:i.GEQUAL,[Md]:i.GREATER,[Sd]:i.NOTEQUAL};function yt(L,b){if(b.type===zn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Mn||b.magFilter===ol||b.magFilter===_o||b.magFilter===Ni||b.minFilter===Mn||b.minFilter===ol||b.minFilter===_o||b.minFilter===Ni)&&Ve("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,ke[b.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,ke[b.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,ke[b.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,Qe[b.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,Qe[b.minFilter]),b.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,Ge[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===nn||b.minFilter!==_o&&b.minFilter!==Ni||b.type===zn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");i.texParameterf(L,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Rt(L,b){let q=!1;L.__webglInit===void 0&&(L.__webglInit=!0,b.addEventListener("dispose",y),E(b));let ce=b.source,ie=p.get(ce);ie===void 0&&(ie={},p.set(ce,ie));let ge=$(b);if(ge!==L.__cacheKey){ie[ge]===void 0&&(ie[ge]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,q=!0),ie[ge].usedTimes++;let Me=ie[L.__cacheKey];Me!==void 0&&(ie[L.__cacheKey].usedTimes--,Me.usedTimes===0&&O(b)),L.__cacheKey=ge,L.__webglTexture=ie[ge].texture}return q}function pt(L,b,q){return Math.floor(Math.floor(L/q)/b)}function on(L,b,q,ce){let ge=L.updateRanges;if(ge.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,q,ce,b.data);else{ge.sort((B,ne)=>B.start-ne.start);let Me=0;for(let B=1;B<ge.length;B++){let ne=ge[Me],K=ge[B],_e=ne.start+ne.count,pe=pt(K.start,b.width,4),xe=pt(ne.start,b.width,4);K.start<=_e+1&&pe===xe&&pt(K.start+K.count-1,b.width,4)===pe?ne.count=Math.max(ne.count,K.start+K.count-ne.start):(++Me,ge[Me]=K)}ge.length=Me+1;let ee=t.getParameter(i.UNPACK_ROW_LENGTH),te=t.getParameter(i.UNPACK_SKIP_PIXELS),ve=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let B=0,ne=ge.length;B<ne;B++){let K=ge[B],_e=Math.floor(K.start/4),pe=Math.ceil(K.count/4),xe=_e%b.width,Be=Math.floor(_e/b.width),st=pe,he=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,xe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Be),t.texSubImage2D(i.TEXTURE_2D,0,xe,Be,st,he,q,ce,b.data)}L.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ee),t.pixelStorei(i.UNPACK_SKIP_PIXELS,te),t.pixelStorei(i.UNPACK_SKIP_ROWS,ve)}}function Wt(L,b,q){let ce=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ce=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ce=i.TEXTURE_3D);let ie=Rt(L,b),ge=b.source;t.bindTexture(ce,L.__webglTexture,i.TEXTURE0+q);let Me=n.get(ge);if(ge.version!==Me.__version||ie===!0){if(t.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let he=ht.getPrimaries(ht.workingColorSpace),ze=b.colorSpace===Fi?null:ht.getPrimaries(b.colorSpace),nt=b.colorSpace===Fi||he===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,nt)}t.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment);let te=S(b.image,!1,s.maxTextureSize);te=Xe(b,te);let ve=r.convert(b.format,b.colorSpace),B=r.convert(b.type),ne=w(b.internalFormat,ve,B,b.normalized,b.colorSpace,b.isVideoTexture);yt(ce,b);let K,_e=b.mipmaps,pe=b.isVideoTexture!==!0,xe=Me.__version===void 0||ie===!0,Be=ge.dataReady,st=h(b,te);if(b.isDepthTexture)ne=_(b.format===Ui,b.type),xe&&(pe?t.texStorage2D(i.TEXTURE_2D,1,ne,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,ne,te.width,te.height,0,ve,B,null));else if(b.isDataTexture)if(_e.length>0){pe&&xe&&t.texStorage2D(i.TEXTURE_2D,st,ne,_e[0].width,_e[0].height);for(let he=0,ze=_e.length;he<ze;he++)K=_e[he],pe?Be&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,K.width,K.height,ve,B,K.data):t.texImage2D(i.TEXTURE_2D,he,ne,K.width,K.height,0,ve,B,K.data);b.generateMipmaps=!1}else pe?(xe&&t.texStorage2D(i.TEXTURE_2D,st,ne,te.width,te.height),Be&&on(b,te,ve,B)):t.texImage2D(i.TEXTURE_2D,0,ne,te.width,te.height,0,ve,B,te.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){pe&&xe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,st,ne,_e[0].width,_e[0].height,te.depth);for(let he=0,ze=_e.length;he<ze;he++)if(K=_e[he],b.format!==ei)if(ve!==null)if(pe){if(Be)if(b.layerUpdates.size>0){let nt=Mh(K.width,K.height,b.format,b.type);for(let Te of b.layerUpdates){let wt=K.data.subarray(Te*nt/K.data.BYTES_PER_ELEMENT,(Te+1)*nt/K.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,Te,K.width,K.height,1,ve,wt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,K.width,K.height,te.depth,ve,K.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,he,ne,K.width,K.height,te.depth,0,K.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pe?Be&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,K.width,K.height,te.depth,ve,B,K.data):t.texImage3D(i.TEXTURE_2D_ARRAY,he,ne,K.width,K.height,te.depth,0,ve,B,K.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{pe&&xe&&t.texStorage2D(i.TEXTURE_2D,st,ne,_e[0].width,_e[0].height);for(let he=0,ze=_e.length;he<ze;he++)K=_e[he],b.format!==ei?ve!==null?pe?Be&&t.compressedTexSubImage2D(i.TEXTURE_2D,he,0,0,K.width,K.height,ve,K.data):t.compressedTexImage2D(i.TEXTURE_2D,he,ne,K.width,K.height,0,K.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pe?Be&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,K.width,K.height,ve,B,K.data):t.texImage2D(i.TEXTURE_2D,he,ne,K.width,K.height,0,ve,B,K.data)}else if(b.isDataArrayTexture)if(pe){if(xe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,st,ne,te.width,te.height,te.depth),Be)if(b.layerUpdates.size>0){let he=Mh(te.width,te.height,b.format,b.type);for(let ze of b.layerUpdates){let nt=te.data.subarray(ze*he/te.data.BYTES_PER_ELEMENT,(ze+1)*he/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,te.width,te.height,1,ve,B,nt)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,ve,B,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ne,te.width,te.height,te.depth,0,ve,B,te.data);else if(b.isData3DTexture)pe?(xe&&t.texStorage3D(i.TEXTURE_3D,st,ne,te.width,te.height,te.depth),Be&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,ve,B,te.data)):t.texImage3D(i.TEXTURE_3D,0,ne,te.width,te.height,te.depth,0,ve,B,te.data);else if(b.isFramebufferTexture){if(xe)if(pe)t.texStorage2D(i.TEXTURE_2D,st,ne,te.width,te.height);else{let he=te.width,ze=te.height;for(let nt=0;nt<st;nt++)t.texImage2D(i.TEXTURE_2D,nt,ne,he,ze,0,ve,B,null),he>>=1,ze>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in i){let he=i.canvas;if(he.hasAttribute("layoutsubtree")||he.setAttribute("layoutsubtree","true"),te.parentNode!==he){he.appendChild(te),f.add(b),he.onpaint=ze=>{let nt=ze.changedElements;for(let Te of f)nt.includes(Te.image)&&(Te.needsUpdate=!0)},he.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,te);else{let nt=i.RGBA,Te=i.RGBA,wt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,nt,Te,wt,te)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(_e.length>0){if(pe&&xe){let he=Je(_e[0]);t.texStorage2D(i.TEXTURE_2D,st,ne,he.width,he.height)}for(let he=0,ze=_e.length;he<ze;he++)K=_e[he],pe?Be&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ve,B,K):t.texImage2D(i.TEXTURE_2D,he,ne,ve,B,K);b.generateMipmaps=!1}else if(pe){if(xe){let he=Je(te);t.texStorage2D(i.TEXTURE_2D,st,ne,he.width,he.height)}Be&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ve,B,te)}else t.texImage2D(i.TEXTURE_2D,0,ne,ve,B,te);C(b)&&b.mipmapsAutoUpdate===!0&&T(ce),Me.__version=ge.version,b.onUpdate&&b.onUpdate(b)}L.__version=b.version}function En(L,b,q){if(b.image.length!==6)return;let ce=Rt(L,b),ie=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+q);let ge=n.get(ie);if(ie.version!==ge.__version||ce===!0){t.activeTexture(i.TEXTURE0+q);let Me=ht.getPrimaries(ht.workingColorSpace),ee=b.colorSpace===Fi?null:ht.getPrimaries(b.colorSpace),te=b.colorSpace===Fi||Me===ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let ve=b.isCompressedTexture||b.image[0].isCompressedTexture,B=b.image[0]&&b.image[0].isDataTexture,ne=[];for(let Te=0;Te<6;Te++)!ve&&!B?ne[Te]=S(b.image[Te],!0,s.maxCubemapSize):ne[Te]=B?b.image[Te].image:b.image[Te],ne[Te]=Xe(b,ne[Te]);let K=ne[0],_e=r.convert(b.format,b.colorSpace),pe=r.convert(b.type),xe=w(b.internalFormat,_e,pe,b.normalized,b.colorSpace),Be=b.isVideoTexture!==!0,st=ge.__version===void 0||ce===!0,he=ie.dataReady,ze=h(b,K);yt(i.TEXTURE_CUBE_MAP,b);let nt;if(b.isDepthTexture){if(xe=_(b.format===Ui,b.type),st)if(Be)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,xe,K.width,K.height);else for(let Te=0;Te<6;Te++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,xe,K.width,K.height,0,_e,pe,null)}else if(ve){Be&&st&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,xe,K.width,K.height);for(let Te=0;Te<6;Te++){nt=ne[Te].mipmaps;for(let wt=0;wt<nt.length;wt++){let Qt=nt[wt];b.format!==ei?_e!==null?Be?he&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,0,0,Qt.width,Qt.height,_e,Qt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,xe,Qt.width,Qt.height,0,Qt.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Be?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,0,0,Qt.width,Qt.height,_e,pe,Qt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,xe,Qt.width,Qt.height,0,_e,pe,Qt.data)}}}else{if(nt=b.mipmaps,Be&&st){nt.length>0&&ze++;let Te=Je(ne[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,xe,Te.width,Te.height)}for(let Te=0;Te<6;Te++)if(B){Be?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,0,0,ne[Te].width,ne[Te].height,_e,pe,ne[Te].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,xe,ne[Te].width,ne[Te].height,0,_e,pe,ne[Te].data);for(let wt=0;wt<nt.length;wt++){let Gi=nt[wt].image[Te].image;Be?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,0,0,Gi.width,Gi.height,_e,pe,Gi.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,xe,Gi.width,Gi.height,0,_e,pe,Gi.data)}}else{Be?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,0,0,_e,pe,ne[Te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,xe,_e,pe,ne[Te]);for(let wt=0;wt<nt.length;wt++){let Qt=nt[wt];Be?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,0,0,_e,pe,Qt.image[Te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,xe,_e,pe,Qt.image[Te])}}}C(b)&&b.mipmapsAutoUpdate===!0&&T(i.TEXTURE_CUBE_MAP),ge.__version=ie.version,b.onUpdate&&b.onUpdate(b)}L.__version=b.version}function Bt(L,b,q,ce,ie,ge){let Me=r.convert(q.format,q.colorSpace),ee=r.convert(q.type),te=w(q.internalFormat,Me,ee,q.normalized,q.colorSpace),ve=n.get(b),B=n.get(q);if(B.__renderTarget=b,!ve.__hasExternalTextures){let ne=Math.max(1,b.width>>ge),K=Math.max(1,b.height>>ge);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,ge,te,ne,K,b.depth,0,Me,ee,null):t.texImage2D(ie,ge,te,ne,K,0,Me,ee,null)}t.bindFramebuffer(i.FRAMEBUFFER,L),be(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,ie,B.__webglTexture,0,Ft(b)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ce,ie,B.__webglTexture,ge),t.bindFramebuffer(i.FRAMEBUFFER,null)}function si(L,b,q){if(i.bindRenderbuffer(i.RENDERBUFFER,L),b.depthBuffer){let ce=b.depthTexture,ie=ce&&ce.isDepthTexture?ce.type:null,ge=_(b.stencilBuffer,ie),Me=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;be(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ft(b),ge,b.width,b.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ft(b),ge,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,ge,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Me,i.RENDERBUFFER,L)}else{let ce=b.textures;for(let ie=0;ie<ce.length;ie++){let ge=ce[ie],Me=r.convert(ge.format,ge.colorSpace),ee=r.convert(ge.type),te=w(ge.internalFormat,Me,ee,ge.normalized,ge.colorSpace);be(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ft(b),te,b.width,b.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ft(b),te,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,te,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function jt(L,b,q){let ce=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,L),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ie=n.get(b.depthTexture);ie.__renderTarget=b;let ge=ce?b.depthTexture.image[0]:b.depthTexture.image;(!ie.__webglTexture||ge.width!==b.width||ge.height!==b.height)&&(ge.width=b.width,ge.height=b.height,b.depthTexture.needsUpdate=!0),ce?me(b.depthTexture,0):ae(b.depthTexture,0);let Me=ie.__webglTexture,ee=Ft(b),te=ce?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,ve=b.depthTexture.format===Ui?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(b.depthTexture.format===Ri)be(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ve,te,Me,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,ve,te,Me,0);else if(b.depthTexture.format===Ui)be(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ve,te,Me,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,ve,te,Me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Dn(L){let b=n.get(L),q=L.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==L.depthTexture){let ce=L.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ce){let ie=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ce.removeEventListener("dispose",ie)};ce.addEventListener("dispose",ie),b.__depthDisposeCallback=ie}b.__boundDepthTexture=ce}if(L.depthTexture&&!b.__autoAllocateDepthBuffer)if(q)for(let ce=0;ce<6;ce++)jt(b.__webglFramebuffer[ce],L,ce);else L.texture.mipmaps.length>0?jt(b.__webglFramebuffer[0],L,0):jt(b.__webglFramebuffer,L,0);else if(q){b.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[ce]),b.__webglDepthbuffer[ce]===void 0)b.__webglDepthbuffer[ce]=i.createRenderbuffer(),si(b.__webglDepthbuffer[ce],L,!1);else{let ie=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=b.__webglDepthbuffer[ce];i.bindRenderbuffer(i.RENDERBUFFER,ge),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,ge)}}else if(L.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),si(b.__webglDepthbuffer,L,!1);else{let ie=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ge),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,ge)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Nn(L,b,q){let ce=n.get(L);b!==void 0&&Bt(ce.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&Dn(L)}function Un(L){let b=L.texture,q=n.get(L),ce=n.get(b);L.addEventListener("dispose",A),E(L);let ie=L.textures,ge=L.isWebGLCubeRenderTarget===!0,Me=ie.length>1;if(Me||(ce.__webglTexture===void 0&&(ce.__webglTexture=i.createTexture()),ce.__version=b.version,o.memory.textures++),ge){q.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(b.mipmaps.length>0){q.__webglFramebuffer[ee]=[];for(let te=0;te<b.mipmaps.length;te++)q.__webglFramebuffer[ee][te]=i.createFramebuffer()}else q.__webglFramebuffer[ee]=i.createFramebuffer()}else{if(b.mipmaps.length>0){q.__webglFramebuffer=[];for(let ee=0;ee<b.mipmaps.length;ee++)q.__webglFramebuffer[ee]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(Me)for(let ee=0,te=ie.length;ee<te;ee++){let ve=n.get(ie[ee]);ve.__webglTexture===void 0&&(ve.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&be(L)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let ee=0;ee<ie.length;ee++){let te=ie[ee];q.__webglColorRenderbuffer[ee]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[ee]);let ve=r.convert(te.format,te.colorSpace),B=r.convert(te.type),ne=w(te.internalFormat,ve,B,te.normalized,te.colorSpace,L.isXRRenderTarget===!0),K=Ft(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,K,ne,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,q.__webglColorRenderbuffer[ee])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),si(q.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ge){t.bindTexture(i.TEXTURE_CUBE_MAP,ce.__webglTexture),yt(i.TEXTURE_CUBE_MAP,b);for(let ee=0;ee<6;ee++)if(b.mipmaps.length>0)for(let te=0;te<b.mipmaps.length;te++)Bt(q.__webglFramebuffer[ee][te],L,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,te);else Bt(q.__webglFramebuffer[ee],L,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);C(b)?T(i.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(Me){for(let ee=0,te=ie.length;ee<te;ee++){let ve=ie[ee],B=n.get(ve),ne=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ne=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ne,B.__webglTexture),yt(ne,ve),Bt(q.__webglFramebuffer,L,ve,i.COLOR_ATTACHMENT0+ee,ne,0),C(ve)&&T(ne)}t.unbindTexture()}else{let ee=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ee=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ee,ce.__webglTexture),yt(ee,b),b.mipmaps.length>0)for(let te=0;te<b.mipmaps.length;te++)Bt(q.__webglFramebuffer[te],L,b,i.COLOR_ATTACHMENT0,ee,te);else Bt(q.__webglFramebuffer,L,b,i.COLOR_ATTACHMENT0,ee,0);C(b)?T(ee):b.mipmaps.length>0&&i.texParameteri(ee,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}L.depthBuffer&&Dn(L)}function k(L){let b=L.textures;for(let q=0,ce=b.length;q<ce;q++){let ie=b[q];if(C(ie)&&ie.mipmapsAutoUpdate===!0){let ge=P(L),Me=n.get(ie).__webglTexture;t.bindTexture(ge,Me),T(ge),t.unbindTexture()}}}let Fn=[];function Ut(L){if(L.samples>0){if(be(L)===!1){let b=L.textures,q=L.width,ce=L.height,ie=i.COLOR_BUFFER_BIT,ge=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Me=n.get(L),ee=b.length>1;if(ee)for(let ve=0;ve<b.length;ve++)t.bindFramebuffer(i.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Me.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Me.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Me.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Me.__webglFramebuffer);for(let ve=0;ve<b.length;ve++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),ee){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Me.__webglColorRenderbuffer[ve]);let B=n.get(b[ve]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,B,0)}i.blitFramebuffer(0,0,q,ce,0,0,q,ce,ie,i.NEAREST),c===!0&&(Fn.length=0,Fn.push(i.COLOR_ATTACHMENT0+ve),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&Fn.push(ge),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Fn))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ee)for(let ve=0;ve<b.length;ve++){t.bindFramebuffer(i.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.RENDERBUFFER,Me.__webglColorRenderbuffer[ve]);let B=n.get(b[ve]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Me.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.TEXTURE_2D,B,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Me.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&c){let b=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function Ft(L){return Math.min(s.maxSamples,L.samples)}function be(L){let b=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Xt(L){let b=o.render.frame;u.get(L)!==b&&(u.set(L,b),L.update())}function Xe(L,b){let q=L.colorSpace,ce=L.format,ie=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||q!==Hr&&q!==Fi&&(ht.getTransfer(q)===Et?(ce!==ei||ie!==bn)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ye("WebGLTextures: Unsupported texture color space:",q)),b}function Je(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=le,this.resetTextureUnits=Q,this.getTextureUnits=re,this.setTextureUnits=W,this.setTexture2D=ae,this.setTexture2DArray=Ee,this.setTexture3D=Ne,this.setTextureCube=me,this.rebindTextures=Nn,this.setupRenderTarget=Un,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=Ut,this.setupDepthRenderbuffer=Dn,this.setupFrameBufferTexture=Bt,this.useMultisampledRTT=be,this.dispose=U}function Bv(i,e){function t(n,s=Fi){let r,o=ht.getTransfer(s);if(n===bn)return i.UNSIGNED_BYTE;if(n===ll)return i.UNSIGNED_SHORT_4_4_4_4;if(n===cl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===lh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ch)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===oh)return i.BYTE;if(n===ah)return i.SHORT;if(n===gr)return i.UNSIGNED_SHORT;if(n===al)return i.INT;if(n===Qn)return i.UNSIGNED_INT;if(n===zn)return i.FLOAT;if(n===Zt)return i.HALF_FLOAT;if(n===hh)return i.ALPHA;if(n===uh)return i.RGB;if(n===ei)return i.RGBA;if(n===Ri)return i.DEPTH_COMPONENT;if(n===Ui)return i.DEPTH_STENCIL;if(n===hl)return i.RED;if(n===ul)return i.RED_INTEGER;if(n===es)return i.RG;if(n===dl)return i.RG_INTEGER;if(n===fl)return i.RGBA_INTEGER;if(n===yo||n===Mo||n===So||n===Eo)if(o===Et)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===yo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===So)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===yo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Mo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===So)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Eo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===pl||n===ml||n===gl||n===xl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===pl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ml)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===gl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===xl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===vl||n===_l||n===yl||n===Ml||n===Sl||n===bo||n===El)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===vl||n===_l)return o===Et?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===yl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ml)return r.COMPRESSED_R11_EAC;if(n===Sl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===bo)return r.COMPRESSED_RG11_EAC;if(n===El)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===bl||n===Tl||n===wl||n===Al||n===Rl||n===Cl||n===Pl||n===Il||n===Ll||n===Dl||n===Nl||n===Ul||n===Fl||n===Ol)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Tl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===wl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Al)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Rl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Cl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Pl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Il)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ll)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Dl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Nl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ul)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Fl)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ol)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Bl||n===Hl||n===Gl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Bl)return o===Et?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Hl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Gl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===zl||n===kl||n===To||n===Vl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===zl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===To)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Vl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ms?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Hv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Gv=`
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

}`,Uh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new eo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new rt({vertexShader:Hv,fragmentShader:Gv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Nt(new xn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Fh=class extends li{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,f=null,d=null,p=null,g=null,M=typeof XRWebGLBinding<"u",v=new Uh,m={},S=t.getContextAttributes(),C=null,T=null,P=[],w=[],_=new de,h=null,E=null,x=new mn;x.viewport=new Ot;let y=new mn;y.viewport=new Ot;let A=[x,y],D=new nl,I=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let ae=P[$];return ae===void 0&&(ae=new ir,P[$]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function($){let ae=P[$];return ae===void 0&&(ae=new ir,P[$]=ae),ae.getGripSpace()},this.getHand=function($){let ae=P[$];return ae===void 0&&(ae=new ir,P[$]=ae),ae.getHandSpace()};function H($){let ae=w.indexOf($.inputSource);if(ae===-1)return;let Ee=P[ae];Ee!==void 0&&(Ee.update($.inputSource,$.frame,l||o),Ee.dispatchEvent({type:$.type,data:$.inputSource}))}function O(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",Z);for(let $=0;$<P.length;$++){let ae=w[$];ae!==null&&(w[$]=null,P[$].disconnect(ae))}I=null,U=null,v.reset();for(let $ in m)delete m[$];if(e.setRenderTarget(C),p=null,d=null,f=null,s=null,T=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(h),e.setSize(_.width,_.height,!1),E!==null){let $=E.camera;$.fov=E.fov,$.zoom=E.zoom,$.updateProjectionMatrix(),E=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function($){l=$},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return f===null&&M&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(C=e.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",O),s.addEventListener("inputsourceschange",Z),S.xrCompatible!==!0&&await t.makeXRCompatible(),h=e.getPixelRatio(),e.getSize(_),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,Ne=null,me=null;S.depth&&(me=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=S.stencil?Ui:Ri,Ne=S.stencil?Ms:Qn);let ke={colorFormat:t.RGBA8,depthFormat:me,scaleFactor:r};f=this.getBinding(),d=f.createProjectionLayer(ke),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),T=new Gt(d.textureWidth,d.textureHeight,{format:ei,type:bn,depthTexture:new Ii(d.textureWidth,d.textureHeight,Ne,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Ee={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Ee),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),T=new Gt(p.framebufferWidth,p.framebufferHeight,{format:ei,type:bn,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),le.setContext(s),le.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Z($){for(let ae=0;ae<$.removed.length;ae++){let Ee=$.removed[ae],Ne=w.indexOf(Ee);Ne>=0&&(w[Ne]=null,P[Ne].disconnect(Ee))}for(let ae=0;ae<$.added.length;ae++){let Ee=$.added[ae],Ne=w.indexOf(Ee);if(Ne===-1){for(let ke=0;ke<P.length;ke++)if(ke>=w.length){w.push(Ee),Ne=ke;break}else if(w[ke]===null){w[ke]=Ee,Ne=ke;break}if(Ne===-1)break}let me=P[Ne];me&&me.connect(Ee)}}function V($,ae){ae===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(ae.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let ae=$.near,Ee=$.far;v.texture!==null&&(v.depthNear>0&&(ae=v.depthNear),v.depthFar>0&&(Ee=v.depthFar)),D.near=y.near=x.near=ae,D.far=y.far=x.far=Ee,(I!==D.near||U!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),I=D.near,U=D.far),D.layers.mask=$.layers.mask|6,x.layers.mask=D.layers.mask&-5,y.layers.mask=D.layers.mask&-3;let Ne=$.parent,me=D.cameras;V(D,Ne);for(let ke=0;ke<me.length;ke++)V(me[ke],Ne);D.projectionMatrix.copy(x.projectionMatrix),D.projectionMatrixInverse.copy(x.projectionMatrixInverse),E===null&&$.isPerspectiveCamera&&(E={camera:$,fov:$.fov,zoom:$.zoom}),Q($,D,Ne)};function Q($,ae,Ee){Ee===null?$.matrix.copy(ae.matrixWorld):($.matrix.copy(Ee.matrixWorld),$.matrix.invert(),$.matrix.multiply(ae.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(ae.projectionMatrix),$.projectionMatrixInverse.copy(ae.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Ca*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function($){c=$,d!==null&&(d.fixedFoveation=$),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=$)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(D)},this.getCameraTexture=function($){return m[$]};let re=null;function W($,ae){if(u=ae.getViewerPose(l||o),g=ae,u!==null){let Ee=u.views;p!==null&&(e.setRenderTargetFramebuffer(T,p.framebuffer),e.setRenderTarget(T));let Ne=!1;Ee.length!==D.cameras.length&&(D.cameras.length=0,Ne=!0);for(let Ge=0;Ge<Ee.length;Ge++){let yt=Ee[Ge],Rt=null;if(p!==null)Rt=p.getViewport(yt);else{let on=f.getViewSubImage(d,yt);Rt=on.viewport,Ge===0&&(e.setRenderTargetTextures(T,on.colorTexture,on.depthStencilTexture),e.setRenderTarget(T))}let pt=A[Ge];pt===void 0&&(pt=new mn,pt.layers.enable(Ge),pt.viewport=new Ot,A[Ge]=pt),pt.matrix.fromArray(yt.transform.matrix),pt.matrix.decompose(pt.position,pt.quaternion,pt.scale),pt.projectionMatrix.fromArray(yt.projectionMatrix),pt.projectionMatrixInverse.copy(pt.projectionMatrix).invert(),pt.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),Ge===0&&(D.matrix.copy(pt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Ne===!0&&D.cameras.push(pt)}let me=s.enabledFeatures;if(me&&me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){f=n.getBinding();let Ge=f.getDepthInformation(Ee[0]);Ge&&Ge.isValid&&Ge.texture&&v.init(Ge,s.renderState)}if(me&&me.includes("camera-access")&&M){e.state.unbindTexture(),f=n.getBinding();for(let Ge=0;Ge<Ee.length;Ge++){let yt=Ee[Ge].camera;if(yt){let Rt=m[yt];Rt||(Rt=new eo,m[yt]=Rt);let pt=f.getCameraImage(yt);Rt.sourceTexture=pt}}}}for(let Ee=0;Ee<P.length;Ee++){let Ne=w[Ee],me=P[Ee];Ne!==null&&me!==void 0&&me.update(Ne,ae,l||o)}re&&re($,ae),ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ae}),g=null}let le=new tf;le.setAnimationLoop(W),this.setAnimationLoop=function($){re=$},this.dispose=function(){}}},zv=new vt,df=new $e;df.set(-1,0,0,0,1,0,0,0,1);function kv(i,e){function t(v,m){v.matrixAutoUpdate===!0&&v.updateMatrix(),m.value.copy(v.matrix)}function n(v,m){m.color.getRGB(v.fogColor.value,vh(i)),m.isFog?(v.fogNear.value=m.near,v.fogFar.value=m.far):m.isFogExp2&&(v.fogDensity.value=m.density)}function s(v,m,S,C,T){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(v,m):m.isMeshLambertMaterial?(r(v,m),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(v,m),f(v,m)):m.isMeshPhongMaterial?(r(v,m),u(v,m),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(v,m),d(v,m),m.isMeshPhysicalMaterial&&p(v,m,T)):m.isMeshMatcapMaterial?(r(v,m),g(v,m)):m.isMeshDepthMaterial?r(v,m):m.isMeshDistanceMaterial?(r(v,m),M(v,m)):m.isMeshNormalMaterial?r(v,m):m.isLineBasicMaterial?(o(v,m),m.isLineDashedMaterial&&a(v,m)):m.isPointsMaterial?c(v,m,S,C):m.isSpriteMaterial?l(v,m):m.isShadowMaterial?(v.color.value.copy(m.color),v.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(v,m){v.opacity.value=m.opacity,m.color&&v.diffuse.value.copy(m.color),m.emissive&&v.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(v.map.value=m.map,t(m.map,v.mapTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,t(m.alphaMap,v.alphaMapTransform)),m.bumpMap&&(v.bumpMap.value=m.bumpMap,t(m.bumpMap,v.bumpMapTransform),v.bumpScale.value=m.bumpScale,m.side===Yt&&(v.bumpScale.value*=-1)),m.normalMap&&(v.normalMap.value=m.normalMap,t(m.normalMap,v.normalMapTransform),v.normalScale.value.copy(m.normalScale),m.side===Yt&&v.normalScale.value.negate()),m.displacementMap&&(v.displacementMap.value=m.displacementMap,t(m.displacementMap,v.displacementMapTransform),v.displacementScale.value=m.displacementScale,v.displacementBias.value=m.displacementBias),m.emissiveMap&&(v.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,v.emissiveMapTransform)),m.specularMap&&(v.specularMap.value=m.specularMap,t(m.specularMap,v.specularMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest);let S=e.get(m),C=S.envMap,T=S.envMapRotation;C&&(v.envMap.value=C,v.envMapRotation.value.setFromMatrix4(zv.makeRotationFromEuler(T)).transpose(),C.isCubeTexture&&C.isRenderTargetTexture===!1&&v.envMapRotation.value.premultiply(df),v.reflectivity.value=m.reflectivity,v.ior.value=m.ior,v.refractionRatio.value=m.refractionRatio),m.lightMap&&(v.lightMap.value=m.lightMap,v.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,v.lightMapTransform)),m.aoMap&&(v.aoMap.value=m.aoMap,v.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,v.aoMapTransform))}function o(v,m){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,m.map&&(v.map.value=m.map,t(m.map,v.mapTransform))}function a(v,m){v.dashSize.value=m.dashSize,v.totalSize.value=m.dashSize+m.gapSize,v.scale.value=m.scale}function c(v,m,S,C){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,v.size.value=m.size*S,v.scale.value=C*.5,m.map&&(v.map.value=m.map,t(m.map,v.uvTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,t(m.alphaMap,v.alphaMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest)}function l(v,m){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,v.rotation.value=m.rotation,m.map&&(v.map.value=m.map,t(m.map,v.mapTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,t(m.alphaMap,v.alphaMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest)}function u(v,m){v.specular.value.copy(m.specular),v.shininess.value=Math.max(m.shininess,1e-4)}function f(v,m){m.gradientMap&&(v.gradientMap.value=m.gradientMap)}function d(v,m){v.metalness.value=m.metalness,m.metalnessMap&&(v.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,v.metalnessMapTransform)),v.roughness.value=m.roughness,m.roughnessMap&&(v.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,v.roughnessMapTransform)),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)}function p(v,m,S){v.ior.value=m.ior,m.diffuseRoughness>0&&(v.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(v.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,v.diffuseRoughnessMapTransform))),m.sheen>0&&(v.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),v.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(v.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,v.sheenColorMapTransform)),m.sheenRoughnessMap&&(v.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,v.sheenRoughnessMapTransform))),m.clearcoat>0&&(v.clearcoat.value=m.clearcoat,v.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(v.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,v.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(v.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,v.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(v.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,v.clearcoatNormalMapTransform),v.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Yt&&v.clearcoatNormalScale.value.negate())),m.dispersion>0&&(v.dispersion.value=m.dispersion),m.retroreflectivity>0&&(v.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(v.iridescence.value=m.iridescence,v.iridescenceIOR.value=m.iridescenceIOR,v.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,v.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(v.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,v.iridescenceMapTransform)),m.iridescenceThicknessMap&&(v.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,v.iridescenceThicknessMapTransform))),m.transmission>0&&(v.transmission.value=m.transmission,v.transmissionSamplerMap.value=S.texture,v.transmissionSamplerSize.value.set(S.width,S.height),m.transmissionMap&&(v.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,v.transmissionMapTransform)),v.thickness.value=m.thickness,m.thicknessMap&&(v.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,v.thicknessMapTransform)),v.attenuationDistance.value=m.attenuationDistance,v.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(v.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(v.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,v.anisotropyMapTransform))),v.specularIntensity.value=m.specularIntensity,v.specularColor.value.copy(m.specularColor),m.specularColorMap&&(v.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,v.specularColorMapTransform)),m.specularIntensityMap&&(v.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,v.specularIntensityMapTransform))}function g(v,m){m.matcap&&(v.matcap.value=m.matcap)}function M(v,m){let S=e.get(m).light;v.referencePosition.value.setFromMatrixPosition(S.matrixWorld),v.nearDistance.value=S.shadow.camera.near,v.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Vv(i,e,t,n){let s={},r={};function o(S,C){let T=C.program;n.uniformBlockBinding(S,T,s[S.id])}function a(S,C){let T=s[S.id];T===void 0&&(g(S),T=c(S),s[S.id]=T,S.addEventListener("dispose",v));let P=C.program;n.updateUBOMapping(S,P);let w=e.render.frame;r[S.id]!==w&&(l(S),r[S.id]=w)}function c(S){let C=i.createBuffer(),T=S.__size,P=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,C),i.bufferData(i.UNIFORM_BUFFER,T,P),i.bindBuffer(i.UNIFORM_BUFFER,null),C}function l(S){let C=s[S.id],T=S.uniforms,P=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,C);for(let w=0,_=T.length;w<_;w++){let h=T[w];if(Array.isArray(h))for(let E=0,x=h.length;E<x;E++)u(h[E],w,E,P);else u(h,w,0,P)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(S,C,T,P){if(d(S,C,T,P)===!0){let w=S.__offset,_=S.value;if(Array.isArray(_)){let h=0;for(let E=0;E<_.length;E++){let x=_[E],y=M(x,!0);f(x,S.__data,h),h+=y.storage/Float32Array.BYTES_PER_ELEMENT}}else f(_,S.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,S.__data)}}function f(S,C,T){typeof S=="number"||typeof S=="boolean"?C[T]=S:S.isMatrix3?(C[T]=S.elements[0],C[T+1]=S.elements[1],C[T+2]=S.elements[2],C[T+3]=0,C[T+4]=S.elements[3],C[T+5]=S.elements[4],C[T+6]=S.elements[5],C[T+7]=0,C[T+8]=S.elements[6],C[T+9]=S.elements[7],C[T+10]=S.elements[8],C[T+11]=0):ArrayBuffer.isView(S)?C.set(S.subarray(0,C.length-T),T):S.toArray(C,T)}function d(S,C,T,P){let w=S.value,_=C+"_"+T;if(Array.isArray(w)){P[_]===void 0&&(P[_]=[]);let h=P[_],E=!1;for(let x=0;x<w.length;x++)p(w[x],h,x)===!0&&(E=!0);return E}return p(w,P,_)}function p(S,C,T){if(C[T]===void 0)return typeof S=="number"||typeof S=="boolean"?C[T]=S:ArrayBuffer.isView(S)?C[T]=S.slice():C[T]=S.clone(),!0;{let P=C[T];if(typeof S=="number"||typeof S=="boolean"){if(P!==S)return C[T]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(P.equals(S)===!1)return P.copy(S),!0}}return!1}function g(S){let C=S.uniforms,T=0,P=16;for(let _=0,h=C.length;_<h;_++){let E=Array.isArray(C[_])?C[_]:[C[_]];for(let x=0,y=E.length;x<y;x++){let A=E[x],D=Array.isArray(A.value)?A.value:[A.value],I=Array.isArray(C[_])||Array.isArray(A.value),U=T;for(let O=0,Z=D.length;O<Z;O++){let V=D[O],Q=M(V,I),re=T%P,W=re%Q.boundary,le=re+W;T+=W,le!==0&&P-le<Q.storage&&(T+=P-le),O===0&&(U=T),T+=Q.storage}let H=A.type==="int"?Int32Array:A.type==="uint"?Uint32Array:Float32Array;A.__data=new H((T-U)/Float32Array.BYTES_PER_ELEMENT),A.__offset=U}}let w=T%P;return w>0&&(T+=P-w),S.__size=T,S.__cache={},this}function M(S,C){let T={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(T.boundary=4,T.storage=4):S.isVector2?(T.boundary=8,T.storage=8):S.isVector3||S.isColor?(T.boundary=16,T.storage=12):S.isVector4?(T.boundary=16,T.storage=16):S.isMatrix3?(T.boundary=16,T.storage=48):S.isMatrix4?(T.boundary=16,T.storage=64):S.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(T.boundary=16,T.storage=S.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",S),C===!0&&(T.boundary=16,T.storage=Math.ceil(T.storage/16)*16),T}function v(S){let C=S.target;C.removeEventListener("dispose",v),i.deleteBuffer(s[C.id]),delete s[C.id],delete r[C.id]}function m(){for(let S in s)i.deleteBuffer(s[S]);s={},r={}}return{bind:o,update:a,dispose:m}}var Wv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),pi=null;function Xv(){return pi===null&&(pi=new Jr(Wv,16,16,es,Zt),pi.name="DFG_LUT",pi.minFilter=Mn,pi.magFilter=Mn,pi.wrapS=ai,pi.wrapT=ai,pi.generateMipmaps=!1,pi.needsUpdate=!0),pi}var $l=class{constructor(e={}){let{canvas:t=Ed(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1,outputBufferType:p=bn}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=o;let M=p,v=new Set([fl,dl,ul]),m=new Set([bn,Qn,gr,Ms,ll,cl]),S=new Uint32Array(4),C=new Int32Array(4),T={textures:[],min:[],max:[],resolution:[]},P=null,w=null,_=[],h=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=fi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,y=!1,A=null,D=null,I=null,U=null;this._outputColorSpace=qt;let H=0,O=0,Z=null,V=-1,Q=null,re=new Ot,W=new Ot,le=null,$=new He(0),ae=0,Ee=t.width,Ne=t.height,me=1,ke=null,Qe=null,Ge=new Ot(0,0,Ee,Ne),yt=new Ot(0,0,Ee,Ne),Rt=!1,pt=new Yi,on=new Da,Wt=!1,En=!1,Bt=new vt,si=new F,jt=new Ot,Dn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Nn=!1;function Un(){return Z===null?me:1}let k=n;function Fn(R,G){return t.getContext(R,G)}let Ut,Ft,be,Xt,Xe,Je,L,b,q,ce,ie,ge,Me,ee,te,ve,B,ne,K,_e,pe,xe,Be;try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",nt,!1),t.addEventListener("webglcontextcreationerror",Te,!1),k===null){let G="webgl2";if(k=Fn(G,R),k===null)throw Fn(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}st()}catch(R){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",nt,!1),t.removeEventListener("webglcontextcreationerror",Te,!1),Ye("WebGLRenderer: "+R.message),R}function st(){Ut=new nx(k),Ut.init(),pe=new Bv(k,Ut),Ft=new Xg(k,Ut,e,pe),be=new Fv(k,Ut),Ft.reversedDepthBuffer&&d&&be.buffers.depth.setReversed(!0),D=k.createFramebuffer(),I=k.createFramebuffer(),U=k.createFramebuffer(),Xt=new rx(k),Xe=new Sv,Je=new Ov(k,Ut,be,Xe,Ft,pe,Xt),L=new tx(x),b=new a0(k),xe=new Vg(k,b),q=new ix(k,b,Xt,xe),ce=new ax(k,q,b,xe,Xt),ne=new ox(k,Ft,Je),te=new qg(Xe),ie=new Mv(x,L,Ut,Ft,xe,te),ge=new kv(x,Xe),Me=new bv,ee=new Pv(Ut),B=new kg(x,L,be,ce,g,c),ve=new Uv(x,ce,Ft),Be=new Vv(k,Xt,Ft,be),K=new Wg(k,Ut,Xt),_e=new sx(k,Ut,Xt),Xt.programs=ie.programs,x.capabilities=Ft,x.extensions=Ut,x.properties=Xe,x.renderLists=Me,x.shadowMap=ve,x.state=be,x.info=Xt}M!==bn&&(E=new cx(M,t.width,t.height,a,s,r));let he=new Fh(x,k);this.xr=he,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let R=Ut.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=Ut.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(R){R!==void 0&&(me=R,this.setSize(Ee,Ne,!1))},this.getSize=function(R){return R.set(Ee,Ne)},this.setSize=function(R,G,J=!0){if(he.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}Ee=R,Ne=G,t.width=Math.floor(R*me),t.height=Math.floor(G*me),J===!0&&(t.style.width=R+"px",t.style.height=G+"px"),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,R,G)},this.getDrawingBufferSize=function(R){return R.set(Ee*me,Ne*me).floor()},this.setDrawingBufferSize=function(R,G,J){Ee=R,Ne=G,me=J,t.width=Math.floor(R*J),t.height=Math.floor(G*J),this.setViewport(0,0,R,G)},this.setEffects=function(R){if(M===bn){Ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let G=0;G<R.length;G++)if(R[G].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(re)},this.getViewport=function(R){return R.copy(Ge)},this.setViewport=function(R,G,J,X){R.isVector4?Ge.set(R.x,R.y,R.z,R.w):Ge.set(R,G,J,X),be.viewport(re.copy(Ge).multiplyScalar(Un()).round())},this.getScissor=function(R){return R.copy(yt)},this.setScissor=function(R,G,J,X){R.isVector4?yt.set(R.x,R.y,R.z,R.w):yt.set(R,G,J,X),be.scissor(W.copy(yt).multiplyScalar(Un()).round())},this.getScissorTest=function(){return Rt},this.setScissorTest=function(R){be.setScissorTest(Rt=R)},this.setOpaqueSort=function(R){ke=R},this.setTransparentSort=function(R){Qe=R},this.getClearColor=function(R){return R.copy(B.getClearColor())},this.setClearColor=function(){B.setClearColor(...arguments)},this.getClearAlpha=function(){return B.getClearAlpha()},this.setClearAlpha=function(){B.setClearAlpha(...arguments)},this.clear=function(R=!0,G=!0,J=!0){let X=0;if(R){let Y=!1;if(Z!==null){let Se=Z.texture.format;Y=v.has(Se)}if(Y){let Se=Z.texture.type,Ie=m.has(Se),ye=B.getClearColor(),Ae=B.getClearAlpha(),Fe=ye.r,Ke=ye.g,mt=ye.b;Ie?(S[0]=Fe,S[1]=Ke,S[2]=mt,S[3]=Ae,k.clearBufferuiv(k.COLOR,0,S)):(C[0]=Fe,C[1]=Ke,C[2]=mt,C[3]=Ae,k.clearBufferiv(k.COLOR,0,C))}else X|=k.COLOR_BUFFER_BIT}G&&(X|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(X|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&k.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),A=R},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",nt,!1),t.removeEventListener("webglcontextcreationerror",Te,!1),B.dispose(),Me.dispose(),ee.dispose(),Je.dispose(),Xe.dispose(),L.dispose(),ce.dispose(),q.dispose(),xe.dispose(),Be.dispose(),ie.dispose(),he.dispose(),he.removeEventListener("sessionstart",jh),he.removeEventListener("sessionend",Qh),as.stop()};function ze(R){R.preventDefault(),kr("WebGLRenderer: Context Lost."),y=!0}function nt(){kr("WebGLRenderer: Context Restored."),y=!1;let R=Xt.autoReset,G=ve.enabled,J=ve.autoUpdate,X=ve.needsUpdate,Y=ve.type;st(),Xt.autoReset=R,ve.enabled=G,ve.autoUpdate=J,ve.needsUpdate=X,ve.type=Y}function Te(R){Ye("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function wt(R){let G=R.target;G.removeEventListener("dispose",wt),Qt(G)}function Qt(R){Gi(R),Xe.remove(R)}function Gi(R){let G=Xe.get(R).programs;G!==void 0&&(G.forEach(function(J){ie.releaseProgram(J)}),R.isShaderMaterial&&ie.releaseShaderCache(R))}this.renderBufferDirect=function(R,G,J,X,Y,Se){G===null&&(G=Dn);let Ie=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,ye=lp(R,G,J,X,Y);be.setMaterial(X,Ie);let Ae=J.index,Fe=1;if(X.wireframe===!0){if(Ae=q.getWireframeAttribute(J),Ae===void 0)return;Fe=2}let Ke=J.drawRange,mt=J.attributes.position,Le=Ke.start*Fe,gt=(Ke.start+Ke.count)*Fe;Se!==null&&(Le=Math.max(Le,Se.start*Fe),gt=Math.min(gt,(Se.start+Se.count)*Fe)),Ae!==null?(Le=Math.max(Le,0),gt=Math.min(gt,Ae.count)):mt!=null&&(Le=Math.max(Le,0),gt=Math.min(gt,mt.count));let zt=gt-Le;if(zt<0||zt===1/0)return;xe.setup(Y,X,ye,J,Ae);let It,Ct=K;if(Ae!==null&&(It=b.get(Ae),Ct=_e,Ct.setIndex(It)),Y.isMesh)X.wireframe===!0?(be.setLineWidth(X.wireframeLinewidth*Un()),Ct.setMode(k.LINES)):Ct.setMode(k.TRIANGLES);else if(Y.isLine){let un=X.linewidth;un===void 0&&(un=1),be.setLineWidth(un*Un()),Y.isLineSegments?Ct.setMode(k.LINES):Y.isLineLoop?Ct.setMode(k.LINE_LOOP):Ct.setMode(k.LINE_STRIP)}else Y.isPoints?Ct.setMode(k.POINTS):Y.isSprite&&Ct.setMode(k.TRIANGLES);if(Y.isBatchedMesh)if(Ut.get("WEBGL_multi_draw"))Ct.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let un=Y._multiDrawStarts,De=Y._multiDrawCounts,_n=Y._multiDrawCount,bt=Ae?b.get(Ae).bytesPerElement:1,ls=Xe.get(X).currentProgram.getUniforms();for(let dn=0;dn<_n;dn++)ls.setValue(k,"_gl_DrawID",dn),Ct.render(un[dn]/bt,De[dn])}else if(Y.isInstancedMesh)Ct.renderInstances(Le,zt,Y.count);else if(J.isInstancedBufferGeometry){let un=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,De=Math.min(J.instanceCount,un);Ct.renderInstances(Le,zt,De)}else Ct.render(Le,zt)};function Kh(R,G,J,X){A!==null&&R.isNodeMaterial&&A.setObject(X,R),Wt===!0&&te.setState(R,J,!1),R.transparent===!0&&R.side===ft&&R.forceSinglePass===!1?(R.side=Yt,R.needsUpdate=!0,br(R,G,X),R.side=di,R.needsUpdate=!0,br(R,G,X),R.side=ft):br(R,G,X)}this.compile=function(R,G,J=null){J===null&&(J=R),A!==null&&A.renderStart(R,G,J),w=ee.get(J),w.init(G),h.push(w),J.traverseVisible(function(Y){Y.isLight&&Y.layers.test(G.layers)&&(w.pushLight(Y),Y.castShadow&&w.pushShadow(Y))}),R!==J&&R.traverseVisible(function(Y){Y.isLight&&Y.layers.test(G.layers)&&(w.pushLight(Y),Y.castShadow&&w.pushShadow(Y))}),w.setupLights(),A!==null&&A.updateLights(w.state.lightsArray),En=this.localClippingEnabled,Wt=te.init(this.clippingPlanes,En),Wt===!0&&te.setGlobalState(this.clippingPlanes,G),A!==null&&ve.render(w.state.shadowsArray,J,G);let X=new Set;return R.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let Se=Y.material;if(Se)if(Array.isArray(Se))for(let Ie=0;Ie<Se.length;Ie++){let ye=Se[Ie];Kh(ye,J,G,Y),X.add(ye)}else Kh(Se,J,G,Y),X.add(Se)}),w=h.pop(),A!==null&&A.renderEnd(),X},this.compileAsync=function(R,G,J=null){let X=this.compile(R,G,J);return new Promise(Y=>{function Se(){if(X.forEach(function(Ie){let Ae=Xe.get(Ie).currentProgram;(Ae===void 0||Ae.isReady())&&X.delete(Ie)}),X.size===0){Y(R);return}setTimeout(Se,10)}Ut.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let mc=null;function op(R){mc&&mc(R)}function jh(){as.stop()}function Qh(){as.start()}let as=new tf;as.setAnimationLoop(op),typeof self<"u"&&as.setContext(self),this.setAnimationLoop=function(R){mc=R,he.setAnimationLoop(R),R===null?as.stop():as.start()},he.addEventListener("sessionstart",jh),he.addEventListener("sessionend",Qh),this.render=function(R,G){if(G!==void 0&&G.isCamera!==!0){Ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;A!==null&&A.renderStart(R,G);let J=he.enabled===!0&&he.isPresenting===!0,X=E!==null&&(Z===null||J)&&E.begin(x,Z);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(G),G=he.getCamera()),R.isScene===!0&&R.onBeforeRender(x,R,G,Z),w=ee.get(R,h.length),w.init(G),w.state.textureUnits=Je.getTextureUnits(),h.push(w),Bt.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),G.isArrayCamera?on.setFromArrayCamera(G):pt.setFromProjectionMatrix(Bt,Bn,G.reversedDepth),En=this.localClippingEnabled,Wt=te.init(this.clippingPlanes,En),P=Me.get(R,_.length),P.init(),_.push(P),this.info.render.frame++,he.enabled===!0&&he.isPresenting===!0){let Ie=x.xr.getDepthSensingMesh();Ie!==null&&gc(Ie,G,-1/0,x.sortObjects)}gc(R,G,0,x.sortObjects),P.finish(),A!==null&&A.updateLights(w.state.lightsArray),x.sortObjects===!0&&P.sort(ke,Qe),Nn=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,Nn&&B.addToRenderList(P,R),this.info.autoReset===!0&&this.info.reset(),Wt===!0&&te.beginShadows();let Y=w.state.shadowsArray;if(ve.render(Y,R,G),Wt===!0&&te.endShadows(),(X&&E.hasRenderPass())===!1){let Ie=P.opaque,ye=P.transmissive;if(w.setupLights(),G.isArrayCamera){let Ae=G.cameras;if(ye.length>0)for(let Fe=0,Ke=Ae.length;Fe<Ke;Fe++){let mt=Ae[Fe];tu(Ie,ye,R,mt)}Nn&&B.render(R);for(let Fe=0,Ke=Ae.length;Fe<Ke;Fe++){let mt=Ae[Fe];eu(P,R,mt,mt.viewport)}}else ye.length>0&&tu(Ie,ye,R,G),Nn&&B.render(R),eu(P,R,G)}Z!==null&&O===0&&(Je.updateMultisampleRenderTarget(Z),Je.updateRenderTargetMipmap(Z)),X&&E.end(x),R.isScene===!0&&R.onAfterRender(x,R,G),xe.resetDefaultState(),V=-1,Q=null,h.pop(),h.length>0?(w=h[h.length-1],Je.setTextureUnits(w.state.textureUnits),Wt===!0&&te.setGlobalState(x.clippingPlanes,w.state.camera)):w=null,_.pop(),_.length>0?P=_[_.length-1]:P=null,A!==null&&A.renderEnd()};function gc(R,G,J,X){if(R.visible===!1)return;if(R.layers.test(G.layers)){if(R.isGroup)J=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(G);else if(R.isLight)w.pushLight(R),R.castShadow&&w.pushShadow(R);else if(R.isSprite){let Ie=G.isArrayCamera?on:pt;if(!R.frustumCulled||R.intersectsFrustum(Ie)){X&&jt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Bt);let ye=ce.update(R),Ae=R.material;Ae.visible&&P.push(R,ye,Ae,J,jt.z,null,G)}}else if(R.isMesh||R.isLine||R.isPoints){let Ie=G.isArrayCamera?on:pt;if(!R.frustumCulled||R.intersectsFrustum(Ie)){let ye=ce.update(R),Ae=R.material;if(X&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),jt.copy(R.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),jt.copy(ye.boundingSphere.center)),jt.applyMatrix4(R.matrixWorld).applyMatrix4(Bt)),Array.isArray(Ae)){let Fe=ye.groups;for(let Ke=0,mt=Fe.length;Ke<mt;Ke++){let Le=Fe[Ke],gt=Ae[Le.materialIndex];gt&&gt.visible&&P.push(R,ye,gt,J,jt.z,Le,G)}}else Ae.visible&&P.push(R,ye,Ae,J,jt.z,null,G)}}}let Se=R.children;for(let Ie=0,ye=Se.length;Ie<ye;Ie++)gc(Se[Ie],G,J,X)}function eu(R,G,J,X){let{opaque:Y,transmissive:Se,transparent:Ie}=R;w.setupLightsView(J),Wt===!0&&te.setGlobalState(x.clippingPlanes,J),X&&be.viewport(re.copy(X)),Y.length>0&&Bo(Y,G,J),Se.length>0&&Bo(Se,G,J),Ie.length>0&&Bo(Ie,G,J),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function tu(R,G,J,X){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[X.id]===void 0){let Le=Ut.has("EXT_color_buffer_half_float")||Ut.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[X.id]=new Gt(1,1,{generateMipmaps:!0,type:Le?Zt:bn,minFilter:Ni,samples:Math.max(4,Ft.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ht.workingColorSpace})}let Se=w.state.transmissionRenderTarget[X.id],Ie=X.viewport||re;Se.setSize(Ie.z*x.transmissionResolutionScale,Ie.w*x.transmissionResolutionScale);let ye=x.getRenderTarget(),Ae=x.getActiveCubeFace(),Fe=x.getActiveMipmapLevel();x.setRenderTarget(Se),x.getClearColor($),ae=x.getClearAlpha(),ae<1&&x.setClearColor(16777215,.5),x.clear(),Nn&&B.render(J);let Ke=x.toneMapping;x.toneMapping=fi;let mt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),w.setupLightsView(X),Wt===!0&&te.setGlobalState(x.clippingPlanes,X),Bo(R,J,X),Je.updateMultisampleRenderTarget(Se),Je.updateRenderTargetMipmap(Se),Ut.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let gt=0,zt=G.length;gt<zt;gt++){let It=G[gt],{object:Ct,geometry:un,material:De,group:_n}=It;if(De.side===ft&&Ct.layers.test(X.layers)){let bt=De.side;De.side=Yt,De.needsUpdate=!0,nu(Ct,J,X,un,De,_n),De.side=bt,De.needsUpdate=!0,Le=!0}}Le===!0&&(Je.updateMultisampleRenderTarget(Se),Je.updateRenderTargetMipmap(Se))}x.setRenderTarget(ye,Ae,Fe),x.setClearColor($,ae),mt!==void 0&&(X.viewport=mt),x.toneMapping=Ke}function Bo(R,G,J){let X=G.isScene===!0?G.overrideMaterial:null;for(let Y=0,Se=R.length;Y<Se;Y++){let Ie=R[Y],{object:ye,geometry:Ae,group:Fe}=Ie,Ke=Ie.material;Ke.allowOverride===!0&&X!==null&&(Ke=X),ye.layers.test(J.layers)&&nu(ye,G,J,Ae,Ke,Fe)}}function nu(R,G,J,X,Y,Se){A!==null&&Y.isNodeMaterial&&A.setObject(R,Y),R.onBeforeRender(x,G,J,X,Y,Se),R.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),Y.onBeforeRender(x,G,J,X,R,Se),Y.transparent===!0&&Y.side===ft&&Y.forceSinglePass===!1?(Y.side=Yt,Y.needsUpdate=!0,x.renderBufferDirect(J,G,X,Y,R,Se),Y.side=di,Y.needsUpdate=!0,x.renderBufferDirect(J,G,X,Y,R,Se),Y.side=ft):x.renderBufferDirect(J,G,X,Y,R,Se),R.onAfterRender(x,G,J,X,Y,Se)}function iu(R){let G=0;for(let J of R)J.texture!==null&&G++;return G}function br(R,G,J){G.isScene!==!0&&(G=Dn);let X=Xe.get(R),Y=w.state.lights,Se=w.state.shadowsArray,Ie=Y.state.version,ye=ie.getParameters(R,Y.state,Se,G,J,w.state.lightProbeGridArray),Ae=ie.getProgramCacheKey(ye),Fe=X.programs;X.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?G.environment:null,X.fog=G.fog;let Ke=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;X.envMap=L.get(R.envMap||X.environment,Ke),X.envMapRotation=X.environment!==null&&R.envMap===null?G.environmentRotation:R.envMapRotation,Fe===void 0&&(R.addEventListener("dispose",wt),Fe=new Map,X.programs=Fe,X.programVariants=new Map);let mt=Fe.get(Ae);if(mt!==void 0){if(X.currentProgram===mt&&X.lightsStateVersion===Ie)return ru(R,ye),mt}else ye.uniforms=ie.getUniforms(R),A!==null&&R.isNodeMaterial&&A.build(R,J,ye),R.onBeforeCompile(ye,x),mt=ie.acquireProgram(ye,Ae),Fe.set(Ae,mt),X.uniforms=ye.uniforms;let Le=X.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Le.clippingPlanes=te.uniform),ru(R,ye),X.needsLights=hp(R),X.lightsStateVersion=Ie,X.needsLights&&(Le.ambientLightColor.value=Y.state.ambient,Le.lightProbe.value=Y.state.probe,Le.sunLights.value=Y.state.sun,Le.sunLightShadows.value=Y.state.sunShadow,Le.directionalLights.value=Y.state.directional,Le.directionalLightShadows.value=Y.state.directionalShadow,Le.spotLights.value=Y.state.spot,Le.spotLightShadows.value=Y.state.spotShadow,Le.rectAreaLights.value=Y.state.rectArea,Le.ltc_1.value=Y.state.rectAreaLTC1,Le.ltc_2.value=Y.state.rectAreaLTC2,Le.pointLights.value=Y.state.point,Le.pointLightShadows.value=Y.state.pointShadow,Le.hemisphereLights.value=Y.state.hemi,Le.sunShadowMatrix.value=Y.state.sunShadowMatrix,Le.sunShadowCascade.value=Y.state.sunShadowCascade,Le.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Le.spotLightMatrix.value=Y.state.spotLightMatrix,Le.spotLightMap.value=Y.state.spotLightMap,Le.pointShadowMatrix.value=Y.state.pointShadowMatrix),X.numLightProbeGrids=iu(w.state.lightProbeGridArray),X.currentProgram=mt,X.uniformsList=null,mt}function ap(R,G,J,X,Y){let Se=Xe.get(R),Ie=Se.currentProgram.id+","+X+","+Y,ye=Se.programVariants.get(Ie);return ye===void 0?(ye=br(R,G,J),Se.programVariants.set(Ie,ye)):(Se.currentProgram=ye,Se.uniformsList=null,Se.outputColorSpace=X,Se.toneMapping=Y),ye}function su(R){if(R.uniformsList===null){let G=R.currentProgram.getUniforms();R.uniformsList=xr.seqWithValue(G.seq,R.uniforms)}return R.uniformsList}function ru(R,G){let J=Xe.get(R);J.outputColorSpace=G.outputColorSpace,J.batching=G.batching,J.batchingColor=G.batchingColor,J.instancing=G.instancing,J.instancingColor=G.instancingColor,J.instancingMorph=G.instancingMorph,J.skinning=G.skinning,J.morphTargets=G.morphTargets,J.morphNormals=G.morphNormals,J.morphColors=G.morphColors,J.morphTargetsCount=G.morphTargetsCount,J.numClippingPlanes=G.numClippingPlanes,J.numIntersection=G.numClipIntersection,J.vertexAlphas=G.vertexAlphas,J.vertexTangents=G.vertexTangents,J.toneMapping=G.toneMapping}function lp(R,G,J,X,Y){G.isScene!==!0&&(G=Dn),Je.resetTextureUnits();let Se=G.fog,Ie=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?G.environment:null,ye=Z===null?x.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:ht.workingColorSpace,Ae=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Fe=L.get(X.envMap||Ie,Ae),Ke=X.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,mt=!!J.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Le=!!J.morphAttributes.position,gt=!!J.morphAttributes.normal,zt=!!J.morphAttributes.color,It=fi;X.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(It=x.toneMapping);let Ct=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,un=Ct!==void 0?Ct.length:0,De=Xe.get(X),_n=w.state.lights;if(Wt===!0&&(En===!0||R!==Q)){let Ht=R===Q&&X.id===V;te.setState(X,R,Ht)}let bt=!1,ls=!1;X.version===De.__version?De.needsLights&&De.lightsStateVersion!==_n.state.version||Y.isBatchedMesh&&De.batching===!1||!Y.isBatchedMesh&&De.batching===!0||Y.isBatchedMesh&&De.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&De.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&De.instancing===!1||!Y.isInstancedMesh&&De.instancing===!0||Y.isSkinnedMesh&&De.skinning===!1||!Y.isSkinnedMesh&&De.skinning===!0||Y.isInstancedMesh&&De.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&De.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&De.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&De.instancingMorph===!1&&Y.morphTexture!==null||De.envMap!==Fe||X.fog===!0&&De.fog!==Se||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==te.numPlanes||De.numIntersection!==te.numIntersection)||De.vertexAlphas!==Ke||De.vertexTangents!==mt||De.morphTargets!==Le||De.morphNormals!==gt||De.morphColors!==zt||De.morphTargetsCount!==un||De.numLightProbeGrids!==iu(w.state.lightProbeGridArray)?bt=!0:(De.outputColorSpace!==ye||De.toneMapping!==It)&&(ls=!0):(bt=!0,De.__version=X.version);let dn=De.currentProgram;(bt===!0||ls===!0)&&(dn=ls===!0?ap(X,G,Y,ye,It):br(X,G,Y),A&&X.isNodeMaterial&&A.onUpdateProgram(X,dn,De));let Ho=!1,zi=!1,cs=!1,Mt=dn.getUniforms(),an=De.uniforms;if(be.useProgram(dn.program)&&(Ho=!0,zi=!0,cs=!0),X.id!==V&&(V=X.id,zi=!0),Ho||Q!==R){be.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),Mt.setValue(k,"projectionMatrix",R.projectionMatrix),Mt.setValue(k,"viewMatrix",R.matrixWorldInverse);let en=Mt.map.cameraPosition;en!==void 0&&en.setValue(k,si.setFromMatrixPosition(R.matrixWorld)),Ft.logarithmicDepthBuffer&&Mt.setValue(k,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Mt.setValue(k,"isOrthographic",R.isOrthographicCamera===!0),Q!==R&&(Q=R,zi=!0,cs=!0)}if(De.needsLights&&(_n.state.sunShadowMap.length>0&&Mt.setValue(k,"sunShadowMap",_n.state.sunShadowMap,Je),_n.state.directionalShadowMap.length>0&&Mt.setValue(k,"directionalShadowMap",_n.state.directionalShadowMap,Je),_n.state.spotShadowMap.length>0&&Mt.setValue(k,"spotShadowMap",_n.state.spotShadowMap,Je),_n.state.pointShadowMap.length>0&&Mt.setValue(k,"pointShadowMap",_n.state.pointShadowMap,Je)),Y.isSkinnedMesh){Mt.setOptional(k,Y,"bindMatrix"),Mt.setOptional(k,Y,"bindMatrixInverse");let Ht=Y.skeleton;Ht&&(Ht.boneTexture===null&&Ht.computeBoneTexture(),Mt.setValue(k,"boneTexture",Ht.boneTexture,Je))}Y.isBatchedMesh&&(Mt.setOptional(k,Y,"batchingTexture"),Mt.setValue(k,"batchingTexture",Y._matricesTexture,Je),Mt.setOptional(k,Y,"batchingIdTexture"),Mt.setValue(k,"batchingIdTexture",Y._indirectTexture,Je),Mt.setOptional(k,Y,"batchingColorTexture"),Y._colorsTexture!==null&&Mt.setValue(k,"batchingColorTexture",Y._colorsTexture,Je));let Xn=J.morphAttributes;if((Xn.position!==void 0||Xn.normal!==void 0||Xn.color!==void 0)&&ne.update(Y,J,dn),(zi||De.receiveShadow!==Y.receiveShadow)&&(De.receiveShadow=Y.receiveShadow,Mt.setValue(k,"receiveShadow",Y.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&G.environment!==null&&(an.envMapIntensity.value=G.environmentIntensity),an.dfgLUT!==void 0&&(an.dfgLUT.value=Xv()),zi){if(Mt.setValue(k,"toneMappingExposure",x.toneMappingExposure),De.needsLights&&cp(an,cs),Se&&X.fog===!0&&ge.refreshFogUniforms(an,Se),ge.refreshMaterialUniforms(an,X,me,Ne,w.state.transmissionRenderTarget[R.id]),De.needsLights&&De.numLightProbeGrids>0){let Ht=T,en=0;for(let Mi of w.state.lightProbeGridArray)Mi.texture!==null&&(Ht.textures[en]=Mi.texture,Ht.min[en]=Mi.boundingBox.min,Ht.max[en]=Mi.boundingBox.max,Ht.resolution[en]=Mi.resolution,en++);for(let Mi in Ht)Ht[Mi].length=en;an.probesSH.value=Ht.textures,an.probesMin.value=Ht.min,an.probesMax.value=Ht.max,an.probesResolution.value=Ht.resolution}xr.upload(k,su(De),an,Je)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(xr.upload(k,su(De),an,Je),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Mt.setValue(k,"center",Y.center),Mt.setValue(k,"modelViewMatrix",Y.modelViewMatrix),Mt.setValue(k,"normalMatrix",Y.normalMatrix),Mt.setValue(k,"modelMatrix",Y.matrixWorld),X.uniformsGroups!==void 0){let Ht=X.uniformsGroups;for(let en=0,Mi=Ht.length;en<Mi;en++){let au=Ht[en];Be.update(au,dn),Be.bind(au,dn)}}return dn}function cp(R,G){R.ambientLightColor.needsUpdate=G,R.lightProbe.needsUpdate=G,R.sunLights.needsUpdate=G,R.sunLightShadows.needsUpdate=G,R.directionalLights.needsUpdate=G,R.directionalLightShadows.needsUpdate=G,R.pointLights.needsUpdate=G,R.pointLightShadows.needsUpdate=G,R.spotLights.needsUpdate=G,R.spotLightShadows.needsUpdate=G,R.rectAreaLights.needsUpdate=G,R.hemisphereLights.needsUpdate=G}function hp(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return Z},this.setRenderTargetTextures=function(R,G,J){let X=Xe.get(R);X.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Xe.get(R.texture).__webglTexture=G,Xe.get(R.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:J,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,G){let J=Xe.get(R);J.__webglFramebuffer=G,J.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(R,G=0,J=0){Z=R,H=G,O=J;let X=null,Y=!1,Se=!1;if(R){let ye=Xe.get(R);if(ye.__useDefaultFramebuffer!==void 0){be.bindFramebuffer(k.FRAMEBUFFER,ye.__webglFramebuffer),re.copy(R.viewport),W.copy(R.scissor),le=R.scissorTest,be.viewport(re),be.scissor(W),be.setScissorTest(le),V=-1;return}else if(ye.__webglFramebuffer===void 0)Je.setupRenderTarget(R);else if(ye.__hasExternalTextures)Je.rebindTextures(R,Xe.get(R.texture).__webglTexture,Xe.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Ke=R.depthTexture;if(ye.__boundDepthTexture!==Ke){if(Ke!==null&&Xe.has(Ke)&&(R.width!==Ke.image.width||R.height!==Ke.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Je.setupDepthRenderbuffer(R)}}let Ae=R.texture;(Ae.isData3DTexture||Ae.isDataArrayTexture||Ae.isCompressedArrayTexture)&&(Se=!0);let Fe=Xe.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Fe[G])?X=Fe[G][J]:X=Fe[G],Y=!0):R.samples>0&&Je.useMultisampledRTT(R)===!1?X=Xe.get(R).__webglMultisampledFramebuffer:Array.isArray(Fe)?X=Fe[J]:X=Fe,re.copy(R.viewport),W.copy(R.scissor),le=R.scissorTest}else re.copy(Ge).multiplyScalar(me).floor(),W.copy(yt).multiplyScalar(me).floor(),le=Rt;if(J!==0&&(X=D),be.bindFramebuffer(k.FRAMEBUFFER,X)&&be.drawBuffers(R,X),be.viewport(re),be.scissor(W),be.setScissorTest(le),Y){let ye=Xe.get(R.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+G,ye.__webglTexture,J)}else if(Se){let ye=G;for(let Ae=0;Ae<R.textures.length;Ae++){let Fe=Xe.get(R.textures[Ae]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+Ae,Fe.__webglTexture,J,ye)}}else if(R!==null&&J!==0){let ye=Xe.get(R.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ye.__webglTexture,J)}V=-1};function ou(R){let G=Xe.get(R);return(G.__readFormat!==R.format||G.__readType!==R.type)&&(G.__readFormat=R.format,G.__readType=R.type,G.__formatReadable=Ft.textureFormatReadable(R.format),G.__typeReadable=Ft.textureTypeReadable(R.type)),G}this.readRenderTargetPixels=function(R,G,J,X,Y,Se,Ie,ye=0){if(!(R&&R.isWebGLRenderTarget)){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=Xe.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ie!==void 0&&(Ae=Ae[Ie],Array.isArray(Ae)&&(Ae=Ae[0])),Ae){be.bindFramebuffer(k.FRAMEBUFFER,Ae);try{let Fe=R.textures[ye],Ke=Fe.format,mt=Fe.type;R.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ye);let Le=ou(Fe);if(Le.__formatReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Le.__typeReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=R.width-X&&J>=0&&J<=R.height-Y&&k.readPixels(G,J,X,Y,pe.convert(Ke),pe.convert(mt),Se)}finally{let Fe=Z!==null?Xe.get(Z).__webglFramebuffer:null;be.bindFramebuffer(k.FRAMEBUFFER,Fe)}}},this.readRenderTargetPixelsAsync=async function(R,G,J,X,Y,Se,Ie,ye=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=Xe.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ie!==void 0&&(Ae=Ae[Ie],Array.isArray(Ae)&&(Ae=Ae[0])),Ae)if(G>=0&&G<=R.width-X&&J>=0&&J<=R.height-Y){be.bindFramebuffer(k.FRAMEBUFFER,Ae);let Fe=R.textures[ye],Ke=Fe.format,mt=Fe.type;R.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ye);let Le=ou(Fe);if(Le.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Le.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let gt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,gt),k.bufferData(k.PIXEL_PACK_BUFFER,Se.byteLength,k.STREAM_READ),k.readPixels(G,J,X,Y,pe.convert(Ke),pe.convert(mt),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);let zt=Z!==null?Xe.get(Z).__webglFramebuffer:null;be.bindFramebuffer(k.FRAMEBUFFER,zt);let It=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Td(k,It,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,gt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,Se),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(gt),k.deleteSync(It),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,G=null,J=0){let X=Math.pow(2,-J),Y=Math.floor(R.image.width*X),Se=Math.floor(R.image.height*X),Ie=G!==null?G.x:0,ye=G!==null?G.y:0;Je.setTexture2D(R,0),k.copyTexSubImage2D(k.TEXTURE_2D,J,0,0,Ie,ye,Y,Se),be.unbindTexture()},this.copyTextureToTexture=function(R,G,J=null,X=null,Y=0,Se=0){let Ie,ye,Ae,Fe,Ke,mt,Le,gt,zt,It=R.isCompressedTexture?R.mipmaps[Se]:R.image;if(J!==null)Ie=J.max.x-J.min.x,ye=J.max.y-J.min.y,Ae=J.isBox3?J.max.z-J.min.z:1,Fe=J.min.x,Ke=J.min.y,mt=J.isBox3?J.min.z:0;else{let Mt=Math.pow(2,-Y);Ie=Math.floor(It.width*Mt),ye=Math.floor(It.height*Mt),R.isDataArrayTexture?Ae=It.depth:R.isData3DTexture?Ae=Math.floor(It.depth*Mt):Ae=1,Fe=0,Ke=0,mt=0}X!==null?(Le=X.x,gt=X.y,zt=X.z):(Le=0,gt=0,zt=0);let Ct=pe.convert(G.format),un=pe.convert(G.type),De;G.isData3DTexture?(Je.setTexture3D(G,0),De=k.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(Je.setTexture2DArray(G,0),De=k.TEXTURE_2D_ARRAY):(Je.setTexture2D(G,0),De=k.TEXTURE_2D),be.activeTexture(k.TEXTURE0),be.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,G.flipY),be.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),be.pixelStorei(k.UNPACK_ALIGNMENT,G.unpackAlignment);let _n=be.getParameter(k.UNPACK_ROW_LENGTH),bt=be.getParameter(k.UNPACK_IMAGE_HEIGHT),ls=be.getParameter(k.UNPACK_SKIP_PIXELS),dn=be.getParameter(k.UNPACK_SKIP_ROWS),Ho=be.getParameter(k.UNPACK_SKIP_IMAGES);be.pixelStorei(k.UNPACK_ROW_LENGTH,It.width),be.pixelStorei(k.UNPACK_IMAGE_HEIGHT,It.height),be.pixelStorei(k.UNPACK_SKIP_PIXELS,Fe),be.pixelStorei(k.UNPACK_SKIP_ROWS,Ke),be.pixelStorei(k.UNPACK_SKIP_IMAGES,mt);let zi=R.isDataArrayTexture||R.isData3DTexture,cs=G.isDataArrayTexture||G.isData3DTexture;if(R.isDepthTexture){let Mt=Xe.get(R),an=Xe.get(G),Xn=Xe.get(Mt.__renderTarget),Ht=Xe.get(an.__renderTarget);be.bindFramebuffer(k.READ_FRAMEBUFFER,Xn.__webglFramebuffer),be.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ht.__webglFramebuffer);for(let en=0;en<Ae;en++)zi&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Xe.get(R).__webglTexture,Y,mt+en),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Xe.get(G).__webglTexture,Se,zt+en)),k.blitFramebuffer(Fe,Ke,Fe+Ie,Ke+ye,Le,gt,Le+Ie,gt+ye,k.DEPTH_BUFFER_BIT,k.NEAREST);be.bindFramebuffer(k.READ_FRAMEBUFFER,null),be.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(Y!==0||R.isRenderTargetTexture||Xe.has(R)){let Mt=Xe.get(R),an=Xe.get(G);be.bindFramebuffer(k.READ_FRAMEBUFFER,I),be.bindFramebuffer(k.DRAW_FRAMEBUFFER,U);for(let Xn=0;Xn<Ae;Xn++)zi?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Mt.__webglTexture,Y,mt+Xn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Mt.__webglTexture,Y),cs?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,an.__webglTexture,Se,zt+Xn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,an.__webglTexture,Se),Y!==0?k.blitFramebuffer(Fe,Ke,Fe+Ie,Ke+ye,Le,gt,Le+Ie,gt+ye,k.COLOR_BUFFER_BIT,k.NEAREST):cs?k.copyTexSubImage3D(De,Se,Le,gt,zt+Xn,Fe,Ke,Ie,ye):k.copyTexSubImage2D(De,Se,Le,gt,Fe,Ke,Ie,ye);be.bindFramebuffer(k.READ_FRAMEBUFFER,null),be.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else cs?R.isDataTexture||R.isData3DTexture?k.texSubImage3D(De,Se,Le,gt,zt,Ie,ye,Ae,Ct,un,It.data):G.isCompressedArrayTexture?k.compressedTexSubImage3D(De,Se,Le,gt,zt,Ie,ye,Ae,Ct,It.data):k.texSubImage3D(De,Se,Le,gt,zt,Ie,ye,Ae,Ct,un,It):R.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,Se,Le,gt,Ie,ye,Ct,un,It.data):R.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,Se,Le,gt,It.width,It.height,Ct,It.data):k.texSubImage2D(k.TEXTURE_2D,Se,Le,gt,Ie,ye,Ct,un,It);be.pixelStorei(k.UNPACK_ROW_LENGTH,_n),be.pixelStorei(k.UNPACK_IMAGE_HEIGHT,bt),be.pixelStorei(k.UNPACK_SKIP_PIXELS,ls),be.pixelStorei(k.UNPACK_SKIP_ROWS,dn),be.pixelStorei(k.UNPACK_SKIP_IMAGES,Ho),Se===0&&G.generateMipmaps===!0&&G.mipmapsAutoUpdate===!0&&k.generateMipmap(De),be.unbindTexture()},this.initRenderTarget=function(R){Xe.get(R).__webglFramebuffer===void 0&&Je.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Je.setTextureCube(R,0):R.isData3DTexture?Je.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Je.setTexture2DArray(R,0):Je.setTexture2D(R,0),be.unbindTexture()},this.resetState=function(){H=0,O=0,Z=null,be.reset(),xe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ht._getDrawingBufferColorSpace(e),t.unpackColorSpace=ht._getUnpackColorSpace()}};var _r={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Pn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},qv=new xs(-1,1,1,-1,0,1),Oh=class extends xt{constructor(){super(),this.setAttribute("position",new et([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new et([0,2,0,0,2,0],2))}},Yv=new Oh,ts=class{constructor(e){this._mesh=new Nt(Yv,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,qv)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var jl=class extends Pn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof rt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Oi.clone(e.uniforms),this.material=new rt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ts(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Po=class extends Pn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Ql=class extends Pn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ec=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new de);this._width=n.width,this._height=n.height,t=new Gt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Zt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new jl(_r),this.copyPass.material.blending=Di,this.timer=new ho}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),o.needsSwap){if(n){let a=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Po!==void 0&&(o instanceof Po?n=!0:o instanceof Ql&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new de);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var tc=class extends Pn{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new He}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=s}};var ff={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new He(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var yr=class i extends Pn{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new de(e.x,e.y):new de(256,256),this.clearColor=new He(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Gt(r,o,{type:Zt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let f=new Gt(r,o,{type:Zt,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+u,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let d=new Gt(r,o,{type:Zt,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+u,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}let a=ff;this.highPassUniforms=Oi.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new rt({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let c=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new de(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new F(1,1,1),new F(1,1,1),new F(1,1,1),new F(1,1,1),new F(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Oi.clone(_r.uniforms),this.blendMaterial=new rt({uniforms:this.copyUniforms,vertexShader:_r.vertexShader,fragmentShader:_r.fragmentShader,premultipliedAlpha:!0,blending:Pt,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new He,this._oldClearAlpha=1,this._basic=new ln,this._fsQuad=new ts(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new de(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let s=[],r=[];for(let o=1;o<e;o+=2){let a=t[o],c=o+1<e?t[o+1]:0,l=a+c;s.push((o*a+(o+1)*c)/l),r.push(l)}return new rt({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new de(.5,.5)},direction:{value:new de(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new rt({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};yr.BlurDirectionX=new de(1,0);yr.BlurDirectionY=new de(0,1);var Io={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var nc=class extends Pn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Oi.clone(Io.uniforms),this.material=new cr({name:Io.name,uniforms:this.uniforms,vertexShader:Io.vertexShader,fragmentShader:Io.fragmentShader}),this._fsQuad=new ts(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ht.getTransfer(this._outputColorSpace)===Et&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===fo?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===po?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===mo?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===_s?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===xo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===vo?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===go&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var lt=Math.PI*2,z=(i=0,e=0,t=0)=>new F(i,e,t),Lo=i=>Math.min(1,Math.max(0,i)),Do=(i,e,t)=>i+(e-i)*t,Ze=i=>(i=Lo(i),i*i*(3-2*i)),sn=i=>1-Math.pow(1-Lo(i),3),In=i=>Math.pow(Lo(i),3),bs=i=>(i=Lo(i),i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2),Oe=(i,e,t)=>Lo((i-e)/(t-e)),tt=(i,e,t)=>Ze(Oe(i,e,t)),ct=(i,e,t,n=.4)=>Math.min(Oe(i,e,e+n),1-Oe(i,t-n,t)),Re=(i,e,t)=>i.clone().lerp(e,t),Ln=i=>{let e=Math.sin(i*127.1+311.7)*43758.5453;return e-Math.floor(e)};function Kt(i){let e=i>>>0;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function kn(i,e,t,n=20,s=6,r=1){let o=new lr(i),a=new ro(o,n,1,s,!1),c=a.attributes.position,l=new F,u=new F;for(let f=0;f<=n;f++){o.getPointAt(f/n,l);let d=e+(t-e)*Math.pow(f/n,r);for(let p=0;p<=s;p++){let g=f*(s+1)+p;u.fromBufferAttribute(c,g).sub(l).multiplyScalar(d).add(l),c.setXYZ(g,u.x,u.y,u.z)}}return a.computeVertexNormals(),a}var xi=`
float hash31(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x), mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x), mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise3(p); p=p*2.02+vec3(1.7); a*=.5; } return s; }
`;var Zv=new F(0,1,0),Tt=(i,e=1)=>new He(i).multiplyScalar(e),oe=(i,e={})=>new $i({color:i,flatShading:!0,roughness:.72,metalness:.05,...e}),Ce=(i,e=1,t={})=>new ln({color:Tt(i,e),...t}),vi=(i,e=1,t={})=>new ln({color:Tt(i,e),transparent:!0,blending:Pt,depthWrite:!1,side:ft,...t});function N(i,e,t,n=0,s=0,r=0){let o=new Nt(i,e);return o.position.set(n,s,r),t&&t.add(o),o}function ti(i,e){return i.quaternion.setFromUnitVectors(Zv,e.clone().normalize()),i}var ic;function $v(){if(ic)return ic;let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.2,"rgba(255,255,255,.6)"),t.addColorStop(.55,"rgba(255,255,255,.13)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128),ic=new Kn(i),ic}function Lt(i,e,t,n,s=0,r=0,o=0){let a=new $r(new rr({map:$v(),color:Tt(i,e),blending:Pt,depthWrite:!1,transparent:!0}));return a.scale.setScalar(t),a.position.set(s,r,o),a.userData.size=t,n&&n.add(a),a}function Ts(i,e=1,t=2){return new rt({uniforms:{uColor:{value:Tt(i)},uK:{value:e},uPow:{value:t}},vertexShader:`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`
      uniform vec3 uColor; uniform float uK,uPow; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*f*uK,1.); }`,transparent:!0,depthWrite:!1,blending:Pt,side:ft})}function ws(i,{base:e=.2,rim:t=1.6,pow:n=2,additive:s=!1,alpha:r=1}={}){return new rt({uniforms:{uColor:{value:Tt(i)},uBase:{value:e},uRim:{value:t},uPow:{value:n},uAlpha:{value:r}},vertexShader:`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,fragmentShader:`
      uniform vec3 uColor; uniform float uBase,uRim,uPow,uAlpha; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*(uBase+uRim*f)*uAlpha, uAlpha); }`,transparent:s,depthWrite:!s,blending:s?Pt:Qi,side:s?ft:di})}var sc=()=>Math.min(window.devicePixelRatio||1,2);function pf(){let e=Kt(7),t=new Float32Array(7e3*3),n=new Float32Array(7e3*3),s=new Float32Array(7e3);for(let c=0;c<7e3;c++){let l=e()*2-1,u=e()*lt,f=Math.sqrt(1-l*l);t.set([Math.cos(u)*f*5e3,l*5e3,Math.sin(u)*f*5e3],c*3);let d=.3+Math.pow(e(),5)*2.4,p=e(),g=p<.3?[.7,.82,1]:p<.75?[1,1,1]:[1,.84,.62];n.set([g[0]*d,g[1]*d,g[2]*d],c*3),s[c]=1.3+Math.pow(e(),9)*5}let r=new xt;r.setAttribute("position",new St(t,3)),r.setAttribute("aCol",new St(n,3)),r.setAttribute("aSize",new St(s,1));let o=new rt({uniforms:{uFade:{value:1},uTime:{value:0},uPR:{value:sc()}},vertexShader:`
      attribute vec3 aCol; attribute float aSize; uniform float uFade,uTime,uPR; varying vec3 vC;
      void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
        float tw = .82+.18*sin(uTime*(1.+aSize*.4)+position.x*.01);
        gl_PointSize = aSize*uPR*tw; vC = aCol*uFade; }`,fragmentShader:`
      varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.05,.5,d)); gl_FragColor = vec4(vC*a*a,1.); }`,transparent:!0,blending:Pt,depthWrite:!1}),a=new ui(r,o);return a.frustumCulled=!1,a.renderOrder=-9,a}function mf(){let i=new rt({uniforms:{uA:{value:Tt("#1a2a6c")},uB:{value:Tt("#4a1d6a")},uK:{value:.5},uOff:{value:z(0,0,0)}},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${xi}
      uniform vec3 uA,uB,uOff; uniform float uK; varying vec3 vD;
      void main(){ vec3 d = normalize(vD);
        float n = fbm(d*2.1+uOff); float m = fbm(d*4.6+n*2.+uOff);
        float band = exp(-pow((d.y-.18*sin(d.x*2.+uOff.x))*2.4,2.));
        vec3 c = uA*pow(n,2.4)*1.3 + uB*pow(m,3.)*(.25+band)*1.7;
        gl_FragColor = vec4(c*uK,1.); }`,side:Yt,depthWrite:!1}),e=new Nt(new Ue(9e3,32,20),i);return e.frustumCulled=!1,e.renderOrder=-10,e}function gf(){let e=Kt(11),t=new Float32Array(700*6),n=new Float32Array(700*2),s=new Float32Array(700*2);for(let c=0;c<700;c++){let l=e()*lt,u=4+Math.pow(e(),.7)*70,f=e()*300-150,d=e(),p=Math.cos(l)*u,g=Math.sin(l)*u;t.set([p,g,f,p,g,f],c*6),n.set([0,1],c*2),s.set([d,d],c*2)}let r=new xt;r.setAttribute("position",new St(t,3)),r.setAttribute("aEnd",new St(n,1)),r.setAttribute("aSeed",new St(s,1));let o=new rt({uniforms:{uTime:{value:0},uSpeed:{value:300},uLen:{value:40},uAlpha:{value:0},uColor:{value:Tt("#cfe0ff")}},vertexShader:`
      attribute float aEnd,aSeed; uniform float uTime,uSpeed,uLen,uAlpha; varying float vA;
      void main(){ vec3 p = position; p.z = mod(p.z + uTime*uSpeed*(.5+aSeed) + 150., 300.) - 150.;
        p.z -= aEnd*uLen*(.4+aSeed); vA = (1.-aEnd)*uAlpha*(1.-abs(p.z)/150.);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,fragmentShader:"uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor*vA,1.); }",transparent:!0,blending:Pt,depthWrite:!1}),a=new Pi(r,o);return a.frustumCulled=!1,a}var ns=class{constructor(e,{color:t="#ffffff",k:n=2,size:s=1,flower:r=!1,seed:o=3}={}){let a=Kt(o),c=new Float32Array(e*3),l=new Float32Array(e),u=new Float32Array(e);for(let d=0;d<e;d++){let p,g,M,v;if(r){let m=a()<.3,S=a()*lt;v=(.08+.92*Math.pow(Math.abs(Math.cos(S*3+(m?Math.PI/2:0))),2.2))*Math.pow(a(),.35)*(m?.5:1),p=Math.cos(S),g=Math.sin(S),M=(a()-.5)*.1+(m?.12:0)}else{M=a()*2-1;let m=a()*lt,S=Math.sqrt(1-M*M);p=Math.cos(m)*S,g=Math.sin(m)*S,v=.25+.75*a()}c.set([p,g,M],d*3),l[d]=v,u[d]=a()}let f=new xt;f.setAttribute("position",new St(c,3)),f.setAttribute("aSpd",new St(l,1)),f.setAttribute("aSeed",new St(u,1)),this.mat=new rt({uniforms:{uP:{value:0},uR:{value:10},uColor:{value:Tt(t,n)},uSize:{value:s},uPR:{value:sc()},uH:{value:500}},vertexShader:`
        attribute float aSpd,aSeed; uniform float uP,uR,uSize,uPR,uH; varying float vA;
        void main(){ float e = 1.-pow(1.-uP,3.); vec3 p = position*aSpd*uR*e;
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*(.5+aSeed)*(1.-uP*.6)*uPR*uH/max(-mv.z,1.), 1., 26.*uPR);
          vA = (1.-uP)*(.5+.5*aSeed); }`,fragmentShader:`uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.0,.5,d)); gl_FragColor = vec4(uColor*a*a*vA,1.); }`,transparent:!0,blending:Pt,depthWrite:!1}),this.obj=new ui(f,this.mat),this.obj.frustumCulled=!1,this.obj.visible=!1}set(e,t,n,s){let r=e>0&&e<1;this.obj.visible=r,r&&(this.mat.uniforms.uP.value=e,this.mat.uniforms.uR.value=n,s&&(this.mat.uniforms.uSize.value=s),this.obj.position.copy(t))}},As=class{constructor(e,{radius:t=9,height:n=6,size:s=1.4,seed:r=5}={}){let o=Kt(r),a=new Float32Array(e*4),c=new Float32Array(e*3);for(let u=0;u<e*4;u++)a[u]=o();let l=new xt;l.setAttribute("position",new St(c,3)),l.setAttribute("aSeed",new St(a,4)),this.mat=new rt({uniforms:{uTime:{value:0},uLevel:{value:0},uR:{value:t},uH:{value:n},uIn:{value:.7},uSize:{value:s},uPR:{value:sc()},uAllYang:{value:0},uScr:{value:600}},vertexShader:`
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
          gl_FragColor = vec4(c*a*a*(1.-vLife)*uLevel*.3,1.); }`,transparent:!0,blending:Pt,depthWrite:!1}),this.obj=new ui(l,this.mat),this.obj.frustumCulled=!1}},No=class{constructor(e,t,n=9){this.n=e,this.mesh=new Rn(new so(1),t,e),this.mesh.frustumCulled=!1;let s=Kt(n);this.d=[];for(let r=0;r<e;r++){let o=s()*2-1,a=s()*lt,c=Math.sqrt(1-o*o);this.d.push({dir:z(Math.cos(a)*c,o,Math.sin(a)*c),spd:.25+s()*.75,s:.3+s()*1.1,ax:z(s()-.5,s()-.5,s()-.5).normalize(),sp:1+s()*5})}this.o=new At,this.mesh.visible=!1}set(e,t,n,s=1){let r=e>0;if(this.mesh.visible=r,!r)return;let o=1-Math.pow(1-Math.min(e,1),2.2),a=this.o;for(let c=0;c<this.n;c++){let l=this.d[c];a.position.copy(t).addScaledVector(l.dir,l.spd*n*o),a.quaternion.setFromAxisAngle(l.ax,l.sp*(e*3+c)),a.scale.setScalar(l.s*s),a.updateMatrix(),this.mesh.setMatrixAt(c,a.matrix)}this.mesh.instanceMatrix.needsUpdate=!0}};function Jv(i,e,t,n=1.2){let s=new fe,r=new Ue(1,6,5);return r.scale(.34,1,.09),r.translate(0,1,0),[{n:16,tilt:1.2,s:.58,r:.5},{n:12,tilt:.8,s:.5,r:.36},{n:8,tilt:.42,s:.4,r:.2}].forEach((a,c)=>{let l=oe(c===0?e:t,{emissive:c===0?e:t,emissiveIntensity:.55*n,roughness:.5,side:ft});for(let u=0;u<a.n;u++){let f=new fe;f.rotation.y=u/a.n*lt+c*.3;let d=N(r,l,f,0,0,i*a.r);d.rotation.x=a.tilt,d.scale.setScalar(i*a.s),s.add(f)}}),N(new Pe(i*.22,i*.3,i*.12,12),Ce("#ffd980",1.5),s,0,i*.05,0),s}function xf(){let i=new fe,e=ws("#ffc65a",{base:.22,rim:2,pow:1.8}),t=new fe;i.add(t),N(new Ue(1,20,14),e,t,0,6,0).scale.set(96,26,66),N(new Ue(1,20,14),e,t,0,46,0).scale.set(52,50,36),N(new Ue(1,16,12),e,t,0,80,0).scale.set(62,16,30),N(new Ue(20,20,16),e,t,0,108,0),N(new Ue(8.5,12,10),e,t,0,128,-1);for(let v of[1,-1])N(new Ue(1,8,8),e,t,20*v,104,0).scale.set(3,9,4),N(kn([z(56*v,78,0),z(64*v,46,12),z(44*v,24,40),z(10*v,22,50)],13,9,18,8),e,t);N(new Ue(1,10,8),e,t,0,22,52).scale.set(16,7,9);let n=(v,m)=>new rt({uniforms:{uTime:{value:0},uK:{value:m},uN:{value:v},uColor:{value:Tt("#ffbf50")}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      uniform float uTime,uK,uN; uniform vec3 uColor; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float rays = pow(abs(sin(a*uN+uTime*.15)),10.)*smoothstep(.2,.5,r)*(1.-smoothstep(.55,1.,r));
        float rings = pow(abs(sin(r*34.-uTime*.8)),24.)*(1.-smoothstep(.25,1.,r));
        float core = exp(-r*3.2);
        gl_FragColor = vec4(uColor*(rays*.7+rings*.55+core*1.3)*uK,1.); }`,transparent:!0,blending:Pt,depthWrite:!1,side:ft}),s=N(new Vt(62,64),n(18,1.5),i,0,108,-26),r=N(new it(62,1.4,6,64),Ce("#ffd070",2.2),i,0,108,-26),o=N(new Vt(330,96),n(36,.55),i,0,90,-90),a=Jv(150,15900856,16241290,1.3);a.position.y=-34,i.add(a);let c=new rt({uniforms:{uTime:{value:0}},vertexShader:"varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`
      ${xi}
      uniform float uTime; varying vec2 vUv; varying vec3 vW;
      void main(){ float r = length(vUv-.5)*2.; float n = fbm(vec3(vW.xz*.006, uTime*.04));
        gl_FragColor = vec4(vec3(1.,.72,.32)*pow(n,1.8)*1.1*(1.-smoothstep(.15,1.,r)),1.); }`,transparent:!0,blending:Pt,depthWrite:!1,side:ft}),l=N(new Vt(1600,48),c,i,0,-30,0);l.rotation.x=-Math.PI/2;let u=1400,f=Kt(33),d=new Float32Array(u*4);for(let v=0;v<u*4;v++)d[v]=f();let p=new xt;p.setAttribute("position",new St(new Float32Array(u*3),3)),p.setAttribute("aSeed",new St(d,4));let g=new rt({uniforms:{uTime:{value:0},uPR:{value:sc()}},vertexShader:`
      attribute vec4 aSeed; uniform float uTime,uPR; varying float vA;
      void main(){ float a = aSeed.x*6.2831853; float rad = 60.+aSeed.y*520.; float life = fract(aSeed.z+uTime*(.02+aSeed.w*.03));
        vec3 p = vec3(cos(a)*rad, -30.+life*330., sin(a)*rad*.9+120.);
        p.x += sin(uTime*.6+aSeed.w*30.)*6.;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((1.+aSeed.w*2.2)*uPR*420./max(-mv.z,1.),1.,14.*uPR); vA = sin(life*3.14159)*(.4+.6*aSeed.y); }`,fragmentShader:"varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(0.,.5,d)); gl_FragColor = vec4(vec3(1.6,1.15,.5)*a*a*vA,1.); }",transparent:!0,blending:Pt,depthWrite:!1}),M=new ui(p,g);return M.frustumCulled=!1,i.add(M),Lt("#ffb040",.5,900,i,0,100,-60),{g:i,halo:s,ring:r,tick(v){s.material.uniforms.uTime.value=v,o.material.uniforms.uTime.value=v,o.rotation.z=v*.02,c.uniforms.uTime.value=v,g.uniforms.uTime.value=v,a.rotation.y=v*.015}}}function vf(){let i=new fe,e=ws("#ffbe55",{base:.035,rim:1.1,pow:2.2,additive:!0});N(new Ue(1,24,16),e,i).scale.set(300,46,330);let t=(n,s,r,o,a,c)=>{let l=new fe;l.position.set(n,0,s),l.rotation.y=a,i.add(l);for(let u=0;u<3;u++){let f=new fe;f.rotation.x=-(c+u*.5),l.add(f);let d=r*(1-u*.16),p=o*(1-u*.12),g=N(new to(p,d,4,10),e,f,0,0,d/2+p*.4);g.rotation.x=Math.PI/2,l=new fe,l.position.set(0,0,d+p*.8),f.add(l)}};return t(-205,250,150,44,-.16,.3),t(-70,300,180,47,-.05,.34),t(70,305,190,48,.05,.36),t(200,260,165,44,.16,.32),t(300,-40,150,52,1,.2),{g:i}}function Bh(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new xt;c.morphTargetsRelative=a;let l=0;for(let u=0;u<i.length;++u){let f=i[u],d=0,p=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let g in f.attributes){if(!n.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(f.attributes[g]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let g in f.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[g].length!==i[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;o[g]===void 0&&(o[g]=[]),o[g].push(f.morphAttributes[g]),p++}if(p!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(e){let g;if(t)g=f.index.count;else if(f.attributes.position!==void 0)g=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,g,u),l+=g}}if(t){let u=0,f=[];for(let d=0;d<i.length;++d){let p=i[d].index;for(let g=0;g<p.count;++g)f.push(p.getX(g)+u);u+=i[d].attributes.position.count}c.setIndex(f)}for(let u in r){let f=_f(r[u]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,f)}for(let u in o){let f=o[u][0].length;if(f!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let d=0;d<f;++d){let p=[];for(let M=0;M<o[u].length;++M)p.push(o[u][M][d]);let g=_f(p);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(g)}}}return c}function _f(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let u=i[l];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=u.gpuType),s!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}let o=new e(r),a=new St(o,t,n),c=0;for(let l=0;l<i.length;++l){let u=i[l];if(u.isInterleavedBufferAttribute){let f=c/t;for(let d=0,p=u.count;d<p;d++)for(let g=0;g<t;g++){let M=u.getComponent(d,g);a.setComponent(d+f,g,M)}}else o.set(u.array,c);c+=u.count*t}return s!==void 0&&(a.gpuType=s),a}var Uo=(i,e,t)=>{let n=new xt;return n.setAttribute("position",new St(new Float32Array([...i,...e,...t]),3)),n.computeVertexNormals(),n};function yf(){let i=new fe,e=oe(15331061,{roughness:.35,metalness:.25}),t=oe(12569564,{roughness:.4,metalness:.35}),n=oe(14264892,{roughness:.35,metalness:.7,emissive:5913093,emissiveIntensity:.7}),s=oe(15331061,{roughness:.4,metalness:.2,side:ft}),r=[[.5,-15],[1.6,-12],[2.3,-7],[2.7,0],[2.5,6],[1.9,11],[1.35,14.5],[1.15,16]],o=m=>{for(let S=0;S<r.length-1;S++)if(m<=r[S+1][1]){let C=(m-r[S][1])/(r[S+1][1]-r[S][1]);return r[S][0]+(r[S+1][0]-r[S][0])*C}return 1.1},a=N(new Li(r.map(([m,S])=>new de(m,S)),10),e,i);a.rotation.x=Math.PI/2,a.scale.set(1.1,1,.82);for(let m of[-7,6])N(new it(o(m)+.04,.1,5,20),n,i,0,0,m).scale.set(1.1,.82,1);let c=new fe;c.position.set(0,.2,16),i.add(c);let l=N(new We(1.9,6.5,5),e,c,0,0,2.6);l.rotation.x=Math.PI/2,l.scale.set(1.15,1,.75);let u=N(new We(1.3,5,4),t,c,0,-.8,2.1);u.rotation.x=Math.PI/2,u.scale.set(1.1,1,.4);let f=Ce("#7ff3ff",2.4);for(let m of[1,-1])ti(N(new We(.26,5,5),n,c,1.3*m,2.2,-.8),z(.22*m,.5,-.84)),ti(N(new We(.16,2.4,5),n,c,1.7*m,1,-.6),z(.5*m,.25,-.83)),N(new Ue(1,8,6),f,c,1.02*m,.42,2.3).scale.set(.16,.26,.62),N(kn([z(.7*m,-.2,5),z(2.2*m,-.7,4),z(3.2*m,-1.5,1),z(3.7*m,-1,-3)],.09,.012,18,5),n,c),N(Uo([2.6*m,0,4],[2.5*m,0,-1],[9.5*m,.6,-5]),s,i),N(Uo([2.4*m,0,-6],[1.9*m,0,-10],[7*m,.4,-13]),s,i),N(Uo([2.6*m,.05,3],[2.55*m,.05,1.5],[8.6*m,.6,-4.4]),oe(14264892,{side:ft,emissive:5913093}),i);for(let m=0;m<14;m++){let S=12-m*2,C=N(new We(.7,1.6,3),n,i,0,o(S)*.82+.45,S);C.scale.set(.2,1,1),C.rotation.x=-.5}let d=[],p=i;for(let m=0;m<10;m++){let S=new fe;S.position.set(0,0,m===0?-15:-2.4),p.add(S);let C=.62*(1-m/11.5),T=.62*(1-(m+1)/11.5);N(new Pe(C,T,2.4,7),e,S,0,0,-1.2).rotation.x=Math.PI/2;let P=N(new We(.5,1.1,3),n,S,0,C+.3,-1.2);P.scale.set(.2,1,1),P.rotation.x=-.5,d.push(S),p=S}let g=oe(15251530,{side:ft,emissive:11561488,emissiveIntensity:1});N(Uo([0,0,-2.2],[0,2.4,-6.5],[0,-1.6,-5.5]),g,p),N(Uo([0,0,-2.2],[1.8,0,-5.8],[-1.8,0,-5.8]),g,p);let M=[];for(let m of[1,-1]){N(new Pe(.75,.9,5,8),t,i,2.9*m,-.2,-9).rotation.x=Math.PI/2,N(new Vt(.7,12),Ce("#8ff0ff",3),i,2.9*m,-.2,-11.55).rotation.y=Math.PI;let S=N(new We(.72,1,10,1,!0),vi("#58d8ff",1.1),i,2.9*m,-.2,-11.6);S.geometry.translate(0,.5,0),S.rotation.x=-Math.PI/2,M.push(S),Lt("#58d8ff",.8,5,i,2.9*m,-.2,-12);for(let C=0;C<9;C++)N(new Ue(.09,5,4),Ce("#ffd9a0",2),i,o(8-C*1.6)*1.1*m,.25,8-C*1.6)}N(new it(1.1,.1,5,16),n,i,0,2.15,7).rotation.x=Math.PI/2;let v={thrust:.3,eye:1};return{g:i,st:v,dock:z(0,3.05,7),bow:z(0,2.3,16.6),tick(m){d.forEach((C,T)=>{C.rotation.y=Math.sin(m*1.6-T*.55)*.085,C.rotation.x=Math.cos(m*1.1-T*.5)*.04});let S=.85+.15*Math.sin(m*40);M.forEach(C=>{C.scale.set(1,Math.max(.01,v.thrust*13*S),1),C.visible=v.thrust>.01}),f.color.copy(Tt("#7ff3ff",2.4*v.eye))}}}function Mf(){let i=new fe;return N(new Ue(1,14,10),new $i({color:16773580,transparent:!0,opacity:.22,roughness:.1,metalness:.2,emissive:16762992,emissiveIntensity:.5}),i),N(new it(1,.06,5,20),Ce("#ffd070",1.8),i).rotation.x=Math.PI/2,N(new We(.42,.8,8),oe(12597790,{emissive:5246984}),i,0,-.25,0),N(new Ue(.2,8,6),oe(15910814),i,0,.3,0),N(new We(.24,.26,5),oe(14725184,{metalness:.6}),i,0,.55,0),Lt("#ffd9a0",.5,4.5,i),{g:i}}function Kv(){let i=document.createElement("canvas");i.width=256,i.height=64;let e=i.getContext("2d"),t=Kt(5);e.fillStyle="#e0891d",e.fillRect(0,0,256,64),e.fillStyle="#1c1208";for(let s=0;s<18;s++){let r=s*14.2+t()*5;e.beginPath(),e.moveTo(r,0),e.lineTo(r+5+t()*4,0),e.lineTo(r+2+t()*5,38+t()*22),e.closePath(),e.fill()}e.fillStyle="#f6e6c8",e.fillRect(0,58,256,6);let n=new Kn(i);return n.colorSpace=qt,n.wrapS=Qs,n}var jv={armL:[.05,.18,.25],armR:[.05,.18,.25],legL:[0,.06,0,0],legR:[0,.06,0,0],head:[0,0,0],torso:[0,0,0],flip:0,staff:null},je={stand:{armL:[.1,.28,.35],armR:[.55,.3,.9],legL:[.05,.12,0],legR:[-.05,.12,0],staff:{pos:[-.66,.3,.34],rot:[0,0,.04]}},bare:{armL:[.1,.28,.35],armR:[.1,.28,.35],legL:[.05,.12,0],legR:[-.05,.12,0]},fly:{torso:[.55,0,0],head:[-.45,0,0],armL:[2.15,.25,2],armR:[-.7,.3,.2],legL:[.75,.1,1.3],legR:[-.45,.05,.6],staff:{pos:[-.6,.35,-.55],rot:[1.25,0,0]}},sit:{legL:[1.35,.85,2.3],legR:[1.35,.85,2.3],armL:[.55,.3,1.2],armR:[.55,.3,1.2],staff:{pos:[0,.1,.55],rot:[0,0,Math.PI/2],len:.8}},hug:{torso:[.42,0,0],head:[.3,0,0],legL:[1.85,.1,2.2],legR:[1.85,.1,2.2],armL:[1.25,-.1,1],armR:[1.25,-.1,1]},lie:{armL:[2.85,.75,2.3],armR:[2.85,.75,2.3],legL:[1,.1,1.75],legR:[.45,-.25,1.1],head:[.25,0,0]},akimbo:{armL:[-.35,.85,1.7],armR:[-.35,.85,1.7],legL:[0,.22,0],legR:[0,.22,0],staff:{pos:[-.2,1.02,-.22],rot:[0,0,1.25]}},point:{armL:[-.3,.8,1.6],armR:[1.45,.1,.15],legL:[.15,.2,.1],legR:[-.25,.2,0],staff:{pos:[-.5,.78,1.5],rot:[1.5,0,0]}},arms:{armL:[.2,1.5,.2],armR:[.2,1.5,.2],legL:[.1,.3,.2],legR:[-.1,.3,.2]},up:{armL:[2.9,.3,.2],armR:[2.9,.3,.2],legL:[.3,.15,.7],legR:[.3,.15,.7]}};function Sf(){let i=new fe,e=new fe;i.add(e);let t=oe(10119730),n=oe(7292448),s=oe(15910814,{roughness:.6}),r=oe(11740702,{roughness:.55}),o=oe(1513245),a=oe(14264107),c=oe(14725184,{metalness:.75,roughness:.3,emissive:6964230,emissiveIntensity:.8});N(new Pe(.36,.27,.72,8),r,e,0,.42,0),N(new jn(.2),c,e,0,.56,.27).scale.set(1.2,1,.35),N(new it(.29,.045,6,12),c,e,0,.08,0).rotation.x=Math.PI/2,N(new Pe(.29,.52,.5,12,1,!0),new $i({map:Kv(),side:ft,flatShading:!0,roughness:.8}),e,0,-.16,0);for(let U of[1,-1])N(new Ue(.17,6,4,0,lt,0,Math.PI/2),c,e,.42*U,.74,0);let l=new fe;l.position.set(0,.98,0),e.add(l),N(new gn(.33,1),t,l,0,.25,0),N(new Ue(.26,10,8),s,l,0,.2,.17).scale.set(.95,1.05,.62),N(new Ue(.15,8,6),oe(16242613),l,0,.09,.3).scale.set(1.1,.78,.8),N(new qe(.14,.015,.02),n,l,0,.06,.42);let u=Ce("#ffc93a",2.2),f=[];for(let U of[1,-1])N(new Ue(.043,6,5),u,l,.105*U,.27,.335),N(new qe(.15,.036,.05),n,l,.115*U,.34,.325).rotation.z=-.38*U,N(new Ue(.1,6,5),s,l,.33*U,.24,0).scale.set(.5,1,1),N(new it(.05,.018,5,10),c,l,.07*U,.43,.3),f.push(Lt("#ffb52a",.9,.01,l,.105*U,.27,.4));let d=N(new it(.325,.03,6,18),Ce("#ffcc55",1.25),l,0,.4,0);d.rotation.x=Math.PI/2-.16,N(new We(.09,.18,6),c,l,0,.62,0);let p=[];for(let U of[1,-1]){let H=new fe;H.position.set(.09*U,.55,.02),l.add(H),N(kn([z(0,0,0),z(.12*U,.55,-.1),z(.3*U,1,-.5),z(.42*U,1.15,-1.15),z(.5*U,.95,-1.75)],.032,.008,20,5),oe(13904426,{emissive:6949900,emissiveIntensity:.8}),H),p.push(H)}let g=new fe;l.add(g);let M=Ce("#fff2c0",3);for(let U=0;U<3;U++)N(new Pe(.01,.01,.26,4),M,g,(U-1)*.07,.2,-.38).rotation.x=-.95;let v=Lt("#ffe9a0",.6,.3,g,0,.2,-.42);g.visible=!1;let m=U=>{let H=new fe;H.position.set(.44*U,.72,0),e.add(H),N(new Pe(.1,.085,.42,6),r,H,0,-.21,0);let O=new fe;return O.position.y=-.42,H.add(O),N(new Pe(.085,.075,.4,6),t,O,0,-.2,0),N(new Pe(.097,.09,.16,6),c,O,0,-.27,0),N(new Ue(.095,6,5),s,O,0,-.44,0),{sh:H,el:O,s:U}},S=U=>{let H=new fe;H.position.set(.16*U,-.02,0),e.add(H),N(new Pe(.13,.1,.45,6),a,H,0,-.22,0);let O=new fe;return O.position.y=-.45,H.add(O),N(new Pe(.1,.085,.4,6),o,O,0,-.2,0),N(new Pe(.105,.1,.07,6),c,O,0,-.04,0),N(new qe(.15,.1,.3),o,O,0,-.42,.06),{hip:H,kn:O,s:U}},C=m(1),T=m(-1),P=S(1),w=S(-1),_=new fe;_.position.set(0,.02,-.24),e.add(_),N(kn([z(0,0,0),z(0,-.15,-.35),z(0,.1,-.7),z(0,.5,-.8),z(0,.75,-.6)],.05,.02,18,5),t,_);let h=12,E=new xn(.5,1.5,1,h),x=N(E,oe(13117470,{side:ft,emissive:4852230,emissiveIntensity:.6}),e),y=new fe;e.add(y),N(new Pe(.04,.04,2.6,8),oe(4855058,{emissive:10099208,emissiveIntensity:.3,metalness:.6,roughness:.4}),y);for(let U of[1,-1])N(new Pe(.054,.054,.3,8),Ce("#ffc84a",1.35),y,0,1.45*U,0);let A={eye:0,hairs:0,wind:1};function D(U=je.stand,H={}){let O={...jv,...U,...H};for(let[Z,V]of[[C,O.armL],[T,O.armR]])Z.sh.rotation.set(-V[0],0,Z.s*V[1]),Z.el.rotation.set(-V[2],0,0);for(let[Z,V]of[[P,O.legL],[w,O.legR]])Z.hip.rotation.set(-V[0],Z.s*(V[3]||0),Z.s*V[1]),Z.kn.rotation.set(V[2],0,0);if(l.rotation.set(O.head[0],O.head[1],O.head[2]||0),e.rotation.set(O.torso[0]+O.flip,O.torso[1],O.torso[2]),O.staff){y.visible=!0,y.position.set(...O.staff.pos),y.rotation.set(...O.staff.rot);let Z=O.staff.len??1,V=O.staff.thick??1;y.scale.set(V,Z,V)}else y.visible=!1}function I(U){let H=E.attributes.position,O=A.wind;for(let Z=0;Z<=h;Z++){let V=Z/h,Q=-.3-V*1.25,re=.84+Math.sin(U*5-Z*.7)*.13*V*O+V*.12-V*V*.5*(1-O),W=Math.sin(U*3.3-Z*.5)*.12*V*O,le=.24*(1-V*.35);H.setXYZ(Z*2,-le+W,re,Q),H.setXYZ(Z*2+1,le+W,re,Q)}H.needsUpdate=!0,E.computeVertexNormals(),p.forEach((Z,V)=>{Z.rotation.x=Math.sin(U*2.2+V)*.1*O,Z.rotation.z=(V?-1:1)*(.04+Math.sin(U*1.7+V*2)*.06)}),_.rotation.y=Math.sin(U*2.6)*.4,_.rotation.x=Math.sin(U*1.9)*.12,u.color.copy(Tt("#ffc93a",1.7+A.eye*1.8)),f.forEach(Z=>Z.scale.setScalar(.01+A.eye*.24)),g.visible=A.hairs>0,M.color.copy(Tt("#fff2c0",1+A.hairs*2)),v.scale.setScalar(.05+A.hairs*.32)}return D(),{g:i,body:e,head:l,staff:y,st:A,pose:D,tick:I}}function Hh(){let i=new fe,e=Ce("#ffe6a8",.95,{transparent:!0,opacity:.92}),t=Kt(13);for(let r=0;r<8;r++){let o=r/8*lt,a=N(new gn(.42+t()*.22,1),e,i,Math.cos(o)*.62,t()*.12,Math.sin(o)*.5-.15);a.scale.y=.55}N(new gn(.6,1),e,i,0,.02,0).scale.set(1.3,.55,1.2),N(new it(.3,.12,6,12,Math.PI*1.5),e,i,0,.05,.85).rotation.x=Math.PI/2;let n=N(new We(.75,1,10,1,!0),vi("#ffcf70",.3),i,0,0,-.3);n.geometry.translate(0,.5,0),n.rotation.x=-Math.PI/2,Lt("#ffcf70",.2,3.4,i);let s={trail:0};return{g:i,st:s,tick(r){n.visible=s.trail>.01,n.scale.set(1,Math.max(.01,s.trail*(.9+.1*Math.sin(r*30))),1)}}}function Ef(){let i=new fe,e=new Zi({color:Tt("#8fe9ff",1.6),transparent:!0,blending:Pt,depthWrite:!1}),t=(r,o,a,c,l=0)=>{let u=new Pi(new gs(r),e);return u.position.set(o,a,c),u.rotation.x=l,i.add(u),u};t(new gn(.26,1),0,.3,0),t(new Pe(.16,.2,.14,8),0,.62,0),t(new Pe(.34,.34,.02,10),0,.54,0),t(new We(.15,.75,6),0,-.2,.14,Math.PI),t(new We(.6,1,8,2),0,-.6,0);let n=N(new We(.7,1.9,16,1,!0),vi("#58c8ff",.16),i,0,-.25,0),s={on:1};return{g:i,st:s,tick(r){let o=.55+.45*Math.sin(Math.floor(r*22)*12.9898)**2;e.opacity=s.on*o,n.material.color.copy(Tt("#58c8ff",.16*s.on*o)),i.scale.set(1+(1-s.on)*1.5,Math.max(.001,s.on),1),i.position.x+=Math.floor(r*9)%5===0?.03:0}}}var Qv=()=>oe(14725184,{metalness:.75,roughness:.3,emissive:6964230,emissiveIntensity:.8}),e_={armL:[.05,.18,.25],armR:[.05,.18,.25],legL:[0,.06,0,0],legR:[0,.06,0,0],head:[0,0,0],torso:[0,0,0],flip:0,staff:null};function rc(i){let e=new fe,t=new fe;e.add(t);let n={nezha:{robe:14172202,skirt:15906890,sleeve:14172202,limb:15910814,leg:14172202},erlang:{robe:12898013,skirt:2771594,sleeve:12898013,limb:11187912,leg:2767450},jade:{robe:15250734,skirt:13120030,sleeve:15250734,limb:15250734,leg:13120030}}[i],s=i==="erlang"?{metalness:.6,roughness:.35}:{roughness:.6},r=oe(n.robe,s),o=oe(n.sleeve,s),a=oe(n.limb,i==="erlang"?s:{}),c=oe(15910814,{roughness:.6}),l=oe(1513245),u=Qv();N(new Pe(.36,.27,.72,8),r,t,0,.42,0),N(new it(.29,.045,6,12),u,t,0,.08,0).rotation.x=Math.PI/2,N(new Pe(.29,i==="jade"?.7:.5,i==="jade"?.9:.5,12,1,!0),oe(n.skirt,{side:ft,roughness:.7}),t,0,i==="jade"?-.36:-.16,0);for(let w of[1,-1])N(new Ue(.17,6,4,0,lt,0,Math.PI/2),u,t,.42*w,.74,0);let f=new fe;f.position.set(0,.98,0),t.add(f),N(new Ue(.3,12,10),c,f,0,.24,0).scale.set(.95,1.05,.95);for(let w of[1,-1])N(new Ue(.035,6,5),l,f,.105*w,.27,.27),N(new qe(.13,.03,.04),l,f,.11*w,.345,.26).rotation.z=-.3*w;N(new qe(.1,.014,.02),l,f,0,.1,.285);let d={eye3:0,spin:1},p={};if(i==="nezha"){for(let E of[1,-1])N(new Ue(.13,8,6),l,f,.2*E,.52,-.02),N(new it(.07,.025,5,10),Ce("#ff4a2a",1.4),f,.2*E,.44,-.02).rotation.x=Math.PI/2;N(new Ue(.3,10,6,0,lt,0,Math.PI*.42),l,f,0,.26,-.02),N(new Ue(.03,6,5),Ce("#ff3a2a",2),f,0,.36,.285),N(new it(.5,.045,6,20),Ce("#ffd070",1.6),t,0,.42,0).rotation.set(.3,0,.75);let _=N(new it(.62,.05,5,20,Math.PI*1.25),Ce("#ff3a2a",1.3),t,0,.82,-.12);_.rotation.set(Math.PI/2-.25,0,-.6),p.silk=_;let h=[];for(let E of[1,-1]){let x=new fe;x.position.set(.3*E,-1.05,0),t.add(x);let y=new fe;y.rotation.y=Math.PI/2,x.add(y),N(new it(.42,.06,6,20),Ce("#ffb040",2),y);for(let A=0;A<4;A++)N(new qe(.8,.035,.035),Ce("#ffd070",1.5),y).rotation.z=A/4*Math.PI;for(let A=0;A<6;A++){let D=A/6*lt,I=N(new We(.09,.4,4),Ce("#ff6a1a",2.2),y,Math.cos(D)*.5,Math.sin(D)*.5,0);I.rotation.z=D-.5}Lt("#ff7a1a",.7,1.7,x),h.push(y)}p.wheels=h}else if(i==="erlang"){N(new Ue(.33,10,6,0,lt,0,Math.PI*.45),oe(11187912,s),f,0,.27,-.02),N(new We(.1,.42,5),u,f,0,.72,-.05);for(let x of[1,-1])ti(N(new We(.07,.5,4),u,f,.28*x,.52,-.08),z(.55*x,.8,-.2));let w=Ce("#7fe9ff",.3),_=N(new Ue(1,8,6),w,f,0,.42,.265);_.scale.set(.028,.06,.02);let h=Lt("#7fe9ff",1,.01,f,0,.42,.33);p.eye={eye:_,eyeMat:w,flare:h};let E=N(new xn(.9,1.7,1,4),oe(2047882,{side:ft,emissive:662090,emissiveIntensity:.6}),t,0,0,-.36);E.rotation.x=.22}else{let w=new fe;w.position.set(0,.6,0),w.rotation.x=.12,f.add(w),N(new Pe(.2,.24,.16,8),u,w,0,-.06,0),N(new qe(.62,.035,.95),oe(1842210,{metalness:.4}),w,0,.05,0),N(new qe(.64,.02,.97),u,w,0,.025,0);let _=[];for(let h of[.46,-.46])for(let E=0;E<6;E++){let x=new fe;x.position.set(-.26+E*.104,.03,h),w.add(x),N(new Pe(.014,.014,.3,4),Ce(E%2?"#ffd070":"#7fe9c8",1.5),x,0,-.15,0),_.push(x)}p.beads=_,N(new We(.1,.42,5),l,f,0,-.12,.2).rotation.x=Math.PI-.25;for(let h of[1,-1])N(new We(.03,.3,4),l,f,.1*h,.02,.28).rotation.set(Math.PI,0,.9*h)}let g=w=>{let _=new fe;_.position.set(.44*w,.72,0),t.add(_),N(new Pe(.1,i==="jade"?.15:.085,.42,6),o,_,0,-.21,0);let h=new fe;return h.position.y=-.42,_.add(h),N(new Pe(i==="jade"?.14:.085,i==="jade"?.2:.075,.4,6),a,h,0,-.2,0),i!=="jade"&&N(new Pe(.097,.09,.14,6),u,h,0,-.27,0),N(new Ue(.095,6,5),c,h,0,-.44,0),{sh:_,el:h,s:w}},M=w=>{let _=new fe;_.position.set(.16*w,-.02,0),t.add(_),N(new Pe(.13,.1,.45,6),oe(n.leg),_,0,-.22,0);let h=new fe;return h.position.y=-.45,_.add(h),N(new Pe(.1,.085,.4,6),l,h,0,-.2,0),N(new qe(.15,.1,.3),l,h,0,-.42,.06),{hip:_,kn:h,s:w}},v=g(1),m=g(-1),S=M(1),C=M(-1),T=new fe;if(t.add(T),T.visible=!1,i==="nezha")N(new Pe(.03,.03,2.8,6),oe(9054746,{emissive:4852229}),T),N(new We(.09,.5,4),Ce("#ffe2a0",2.2),T,0,1.62,0),N(new it(.07,.03,5,10),Ce("#ff3a2a",1.6),T,0,1.36,0).rotation.x=Math.PI/2,Lt("#ff7a1a",.8,1.1,T,0,1.6,0);else if(i==="erlang"){N(new Pe(.035,.035,3,6),oe(3752271,{metalness:.7,roughness:.35}),T);let w=Ce("#dff4ff",1.5);N(new We(.1,.7,4),w,T,0,1.85,0).scale.z=.3;for(let _ of[1,-1]){let h=N(new We(.07,.5,4),w,T,.16*_,1.66,0);h.scale.z=.3,h.rotation.z=-.5*_}N(new it(.08,.03,5,10),u,T,0,1.46,0).rotation.x=Math.PI/2}function P(w={},_={}){let h={...e_,...w,..._};for(let[E,x]of[[v,h.armL],[m,h.armR]])E.sh.rotation.set(-x[0],0,E.s*x[1]),E.el.rotation.set(-x[2],0,0);for(let[E,x]of[[S,h.legL],[C,h.legR]])E.hip.rotation.set(-x[0],E.s*(x[3]||0),E.s*x[1]),E.kn.rotation.set(x[2],0,0);f.rotation.set(h.head[0],h.head[1],h.head[2]||0),t.rotation.set(h.torso[0]+h.flip,h.torso[1],h.torso[2]),h.staff&&i!=="jade"?(T.visible=!0,T.position.set(...h.staff.pos),T.rotation.set(...h.staff.rot),T.scale.set(1,h.staff.len??1,1)):T.visible=!1}return P(),{g:e,body:t,head:f,st:d,pose:P,tick(w){if(p.wheels&&p.wheels.forEach((_,h)=>_.rotation.z=w*14*d.spin*(h?1:-1)),p.silk&&(p.silk.rotation.z=-.6+Math.sin(w*3)*.15),p.eye){let _=d.eye3;p.eye.eyeMat.color.copy(Tt("#7fe9ff",.3+3.2*_)),p.eye.eye.scale.y=.02+.06*_,p.eye.flare.scale.setScalar(.01+.5*_*(.85+.15*Math.sin(w*17)))}p.beads&&p.beads.forEach((_,h)=>_.rotation.x=Math.sin(w*2.3+h*.7)*.12)}}}function bf(i,e,t,n,s){let r=new fe,o=new Rn(i,e,s),a=new Rn(t,n,s);o.frustumCulled=a.frustumCulled=!1,r.add(o,a);let c=new At,l=new vt().makeScale(0,0,0);return{g:r,n:s,set(u){for(let f=0;f<s;f++){if(c.position.set(0,0,0),c.rotation.set(0,0,0),c.scale.setScalar(1),u(f,c)===!1){o.setMatrixAt(f,l),a.setMatrixAt(f,l);continue}c.updateMatrix(),o.setMatrixAt(f,c.matrix),a.setMatrixAt(f,c.matrix)}o.instanceMatrix.needsUpdate=a.instanceMatrix.needsUpdate=!0}}}var ni=(i,e)=>{let t=i.index?i.toNonIndexed():i;return e?.(t),t};function Tf(i=320){let e=Bh([ni(new jn(1),n=>n.scale(.7,.42,2.2)),ni(new We(.34,1.1,4),n=>n.translate(0,.7,-.5)),ni(new qe(3.2,.07,.9),n=>{n.rotateZ(.16),n.translate(.9,.12,-.6)}),ni(new qe(3.2,.07,.9),n=>{n.rotateZ(-.16),n.translate(-.9,.12,-.6)}),ni(new We(.3,1.2,3),n=>{n.scale(.2,1,1),n.rotateX(-.6),n.translate(0,.5,-1.7)})]),t=new Ue(.22,6,5);return t.translate(0,.05,2.15),bf(e,oe(15128756,{roughness:.35,metalness:.55,emissive:5913093,emissiveIntensity:.35}),t,Ce("#ffe2a0",3),i)}function wf(i=80){let e=(s,r,o)=>ni(new qe(.11,.95,.11),a=>{a.translate(0,-.47,0),a.rotateX(o),a.translate(s,-.3,r)}),t=Bh([ni(new jn(1),s=>s.scale(.42,.48,1.25)),ni(new qe(.28,1,.36),s=>{s.rotateX(.7),s.translate(0,.62,1)}),ni(new qe(.24,.3,.72),s=>{s.rotateX(.35),s.translate(0,1.08,1.55)}),ni(new We(.1,1.2,3),s=>{s.scale(.3,1,1),s.rotateX(.7-Math.PI),s.translate(0,.86,.72)}),ni(new We(.16,1.4,4),s=>{s.rotateX(-2.2),s.translate(0,0,-1.7)}),e(.2,.75,.55),e(-.2,.7,.2),e(.2,-.7,-.5),e(-.2,-.75,-.2)]),n=new Ue(.16,6,5);return n.scale(1,1,2.4),n.translate(0,.02,-2.2),bf(t,oe(15856632,{roughness:.3,metalness:.3,emissive:3162186,emissiveIntensity:.5}),n,Ce("#8fe9ff",2.6),i)}function Af(){let i=new fe,e=[],t=[],n=["#ff5a5a","#ff9a3a","#ffd84a","#5ad87a","#4ad0e0","#5a8aff","#b06aff"],s=oe(16242613),r=oe(1513245),o=oe(11041338);n.forEach(c=>{let l=new fe;i.add(l);let u=new He(c),f=oe(u.getHex(),{emissive:u.getHex(),emissiveIntensity:.35,roughness:.6});N(new We(.6,1.7,8),f,l,0,-.25,0),N(new Pe(.2,.17,.5,6),f,l,0,.62,0),N(new Ue(.2,8,6),s,l,0,1.05,0),N(new Ue(.21,8,5,0,lt,0,Math.PI*.5),r,l,0,1.07,-.03);for(let g of[1,-1])N(new it(.09,.03,5,8),r,l,.1*g,1.3,-.03);N(new it(.78,.035,5,20,Math.PI*1.3),Ce(c,1.6),l,0,.75,-.1).rotation.set(Math.PI/2-.5,0,-.65),N(new Pe(.2,.15,.2,7,1,!0),o,l,.5,.2,.2),N(new Ue(.11,6,5),Ce("#ffb0a0",1.6),l,.5,.28,.2);let p=N(new it(.95,.03,5,24),Ce("#ffd070",2.4),l,0,.3,0);p.rotation.x=Math.PI/2,Lt(c,.35,2.6,l,0,.4,0),e.push(l),t.push(p)});let a={frozen:0};return{g:i,list:e,st:a,tick(c){t.forEach((l,u)=>{l.visible=a.frozen>.01,l.scale.setScalar(a.frozen),l.rotation.z=c*2+u})}}}function Rf(){let i=yf(),e=new Set;return i.g.traverse(t=>{let n=t.material;if(!n||!n.isMeshStandardMaterial||e.has(n))return;e.add(n);let s=n.color;Math.min(s.r,s.g,s.b)>.4&&(s.set(s.r>.7?2068346:1337958),n.emissive.set(274474),n.emissiveIntensity=.6,n.metalness=.45)}),i.st.thrust=0,i}var t_=()=>Math.min(window.devicePixelRatio||1,2),n_='"Ma Shan Zheng","STKaiti","KaiTi","Kaiti SC","Noto Serif SC","Songti SC",serif',zh="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }";function lc(i,{w:e=256,h:t=512,vertical:n=!0,color:s="#ffd070",bg:r=null,border:o=null,size:a=.82}={}){let c=document.createElement("canvas");c.width=e,c.height=t;let l=new Kn(c);l.colorSpace=qt;let u=[...i],f=()=>{let d=c.getContext("2d");if(d.clearRect(0,0,e,t),r&&(d.fillStyle=r,d.fillRect(0,0,e,t)),o){let M=Math.min(e,t)*.06;d.strokeStyle=o,d.lineWidth=M,d.strokeRect(M/2,M/2,e-M,t-M)}let p=(n?t:e)/u.length,g=Math.min(p,n?e:t)*a;d.font=`${g}px ${n_}`,d.textAlign="center",d.textBaseline="middle",d.fillStyle=s,u.forEach((M,v)=>n?d.fillText(M,e/2,p*(v+.5)):d.fillText(M,p*(v+.5),t/2)),l.needsUpdate=!0};f();try{document.fonts?.load?.('40px "Ma Shan Zheng"',i).then(f,()=>{})}catch{}return l}var cc=(i,e,t,n={},s=1.1)=>new Nt(new xn(e,t),new ln({map:lc(i,n),color:Tt("#ffffff",s),side:ft,transparent:!n.bg}));function kh(i,e={},t=2.2){return new rt({uniforms:{map:{value:lc(i,{...e,color:"#ffffff",bg:null})},uReveal:{value:1},uColor:{value:Tt(e.color||"#ffd070",t)}},vertexShader:zh,fragmentShader:`uniform sampler2D map; uniform float uReveal; uniform vec3 uColor; varying vec2 vUv;
      void main(){ float a = texture2D(map, vUv).a * step(1.-uReveal, vUv.y); if (a < .02) discard; gl_FragColor = vec4(uColor*a, a); }`,transparent:!0,depthWrite:!1,side:ft})}function Fo({n:i=1200,color:e=[.5,1.2,1.6],box:t=[400,200,400],vel:n=[0,3,0],size:s=1.6,sway:r=4,seed:o=61}={}){let a=Kt(o),c=new Float32Array(i*4);for(let p=0;p<i*4;p++)c[p]=a();let l=new xt;l.setAttribute("position",new St(new Float32Array(i*3),3)),l.setAttribute("aSeed",new St(c,4));let u=new rt({uniforms:{uTime:{value:0},uPR:{value:t_()},uBox:{value:z(...t)},uVel:{value:z(...n)},uColor:{value:z(...e)},uSize:{value:s},uSway:{value:r},uAlpha:{value:1}},vertexShader:`
      attribute vec4 aSeed; uniform float uTime,uPR,uSize,uSway,uAlpha; uniform vec3 uBox,uVel; varying float vA;
      void main(){ vec3 p = aSeed.xyz*uBox + uVel*uTime*(.5+aSeed.w); p = mod(p, uBox) - uBox*.5;
        p.x += sin(uTime*.6+aSeed.w*30.)*uSway; p.z += cos(uTime*.5+aSeed.x*30.)*uSway;
        vec3 e = 1.-abs(p)/(uBox*.5); float edge = smoothstep(0.,.12,min(e.x,min(e.y,e.z)));
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((1.+aSeed.w*2.)*uSize*uPR*300./max(-mv.z,1.),1.,18.*uPR); vA = (.35+.65*aSeed.y)*edge*uAlpha; }`,fragmentShader:"uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(0.,.5,d)); gl_FragColor = vec4(uColor*a*a*vA,1.); }",transparent:!0,blending:Pt,depthWrite:!1}),f=new ui(l,u);f.frustumCulled=!1;let d={alpha:1};return{g:f,st:d,tick(p){u.uniforms.uTime.value=p,u.uniforms.uAlpha.value=d.alpha}}}function Vh(i,e,t,n,s,r,o,a,c){let l=new fe;l.position.set(e,t,n),l.scale.setScalar(s),i.add(l);let u=0;for(let f=0;f<r;f++){let d=5-f*.7,p=7-f*.5;N(new Pe(d,d*1.06,p,8),o,l,0,u+p/2,0),N(new it(d*1.02,.22,4,8),c,l,0,u+p*.55,0).rotation.x=Math.PI/2,N(new We(d*1.75,p*.45,8),a,l,0,u+p+p*.2,0),u+=p+p*.28}return N(new We(.5,5,5),c,l,0,u+2,0),l}var Cf=z(0,24,0);function Pf(){let i=new fe,e=300,t=Kt(101),n=new rt({uniforms:{uL:{value:z(.45,.75,.5).normalize()}},vertexShader:"varying vec3 vP,vN; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${xi}
      uniform vec3 uL; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*3.2+1.5); float land = smoothstep(.44,.5,n);
        vec3 sea = vec3(.015,.12,.24) + vec3(.04,.42,.5)*pow(noise3(vP*16.),3.);
        vec3 grn = mix(vec3(.04,.2,.09), vec3(.22,.4,.12), fbm(vP*9.+4.));
        grn = mix(grn, vec3(.5,.48,.4), smoothstep(.62,.72,n));
        float bl = step(.86, hash31(floor(vP*70.)))*land*(1.-smoothstep(.6,.66,n));
        vec3 c = mix(sea, grn, land) + vec3(.95,.4,.55)*bl*.55 + vec3(.2,.7,.8)*(1.-land)*smoothstep(.4,.44,n)*.5;
        float dif = max(dot(normalize(vN),uL),0.);
        gl_FragColor = vec4(c*(.2+dif*1.1),1.); }`});N(new Ue(e,96,64),n,i,0,-e,0),N(new Ue(e*1.035,48,32),ws("#5ad8c0",{base:0,rim:.55,pow:3.2,additive:!0}),i,0,-e,0),Lt("#3ac8b0",.28,e*4.4,i,0,-e,0);let s=oe(7107178,{roughness:.95}),r=oe(4870216,{roughness:.95});N(new Pe(9,17,44,7),s,i,0,2,0);for(let f=0;f<9;f++){let d=f/9*lt+t()*.4,p=13+t()*9,g=14+t()*22;N(new We(4+t()*4,g,5),f%2?s:r,i,Math.cos(d)*p,-14+g/2,Math.sin(d)*p).rotation.y=t()*3}for(let f=0;f<7;f++){let d=t()*lt,p=6.5+t()*2;N(new ms(.5+t()*.7),r,i,Math.cos(d)*p,24.2,Math.sin(d)*p).rotation.set(t()*3,t()*3,0)}let o=new rt({uniforms:{uTime:{value:0}},vertexShader:zh,fragmentShader:`
      ${xi}
      uniform float uTime; varying vec2 vUv;
      void main(){ float n = fbm(vec3(vUv.x*9., vUv.y*5.+uTime*1.6, 1.)); float e = 1.-abs(vUv.x-.5)*2.;
        gl_FragColor = vec4(vec3(.55,.95,1.15)*pow(n,1.6)*2.2*smoothstep(0.,.5,e)*smoothstep(0.,.12,vUv.y),1.); }`,transparent:!0,blending:Pt,depthWrite:!1,side:ft});N(new Pe(9.25,17.25,44,10,1,!0,-.32,.64),o,i,0,2,0),Lt("#9fe9ff",.35,26,i,0,-19,18);let a=300,c=new Rn(new gn(1,1),oe(16777215,{roughness:.8}),a),l=new At,u=new He;for(let f=0;f<a;f++){let d=.07+Math.pow(t(),.7)*.75,p=t()*lt,g=2+t()*4;l.position.set(Math.sin(d)*Math.cos(p)*(e+g*.5),Math.cos(d)*(e+g*.5)-e,Math.sin(d)*Math.sin(p)*(e+g*.5)),l.scale.set(g,g*.8,g),l.rotation.set(t()*3,t()*3,0),l.updateMatrix(),c.setMatrixAt(f,l.matrix),t()<.5?u.setRGB(.95,.5+t()*.15,.62):u.setRGB(.16,.42+t()*.2,.2),c.setColorAt(f,u)}return c.frustumCulled=!1,i.add(c),{g:i,tick(f){o.uniforms.uTime.value=f}}}function If(){let i=new fe,e=new rt({uniforms:{uCrack:{value:0}},vertexShader:"varying vec3 vP,vN; void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      ${xi}
      uniform float uCrack; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*2.2); vec3 c = mix(vec3(.2,.21,.2), vec3(.5,.5,.46), n)*(.25+max(dot(normalize(vN),normalize(vec3(.4,.8,.5))),0.));
        float v = abs(noise3(vP*1.7+2.)-.5);
        c += vec3(3.2,2.1,.7)*(1.-smoothstep(0.,.004+.07*uCrack,v))*step(.01,uCrack)*(.3+uCrack*1.2);
        gl_FragColor = vec4(c,1.); }`});N(new gn(1.5,2),e,i).scale.set(1,1.2,1);let t={crack:0};return{g:i,st:t,tick(){e.uniforms.uCrack.value=t.crack}}}function Lf(){let i=new fe,e=4.6,t=9.6,n=4,s=8;N(new Pe(.12,.16,15,6),oe(6964262),i,0,7.5,0),N(new We(.3,.9,5),Ce("#ffd070",1.6),i,0,15.4,0);let r=new xn(e,t,n,s);r.translate(e/2,-t/2,0);let o=r.attributes.position.array.slice(),a=N(r,new ln({map:lc("\u9F50\u5929\u5927\u5723",{w:256,h:512,bg:"#b3261e",border:"#ffd070"}),side:ft}),i,.14,14.6,0),c={unfurl:1};return{g:i,st:c,tick(l){let u=r.attributes.position;for(let f=0;f<u.count;f++){let d=o[f*3],p=o[f*3+1];u.setZ(f,Math.sin(l*3.2+d*1.3-p*.5)*.11*d)}u.needsUpdate=!0,a.scale.y=Math.max(.02,c.unfurl)}}}var ss=z(0,0,-60);function Df(){let i=new fe,e=Kt(51);N(new Vt(900,48),oe(402478,{roughness:.95}),i).rotation.x=-Math.PI/2;let t=520,n=new Rn(new gn(1,0),oe(16777215,{roughness:.9}),t),s=new At,r=new He;for(let d=0;d<t;d++){let p,g;do p=(e()-.5)*900,g=(e()-.5)*900-80;while(Math.hypot(p,g+60)<26||Math.abs(p)<40&&g>-40&&g<120);let M=2+Math.pow(e(),3)*16;s.position.set(p,M*.3,g),s.scale.set(M,M*(.6+e()*1.6),M),s.rotation.set(e()*3,e()*3,e()*3),s.updateMatrix(),n.setMatrixAt(d,s.matrix),r.setRGB(.05+e()*.05,.22+e()*.2,.26+e()*.2),n.setColorAt(d,r)}n.frustumCulled=!1,i.add(n);let o=new fe;i.add(o);let a=oe(2062962,{roughness:.5,metalness:.3,emissive:340012,emissiveIntensity:.8}),c=oe(801604,{roughness:.5,metalness:.4}),l=Ce("#ffd98a",1.9);for(let[d,p,g,M]of[[-150,-190,3.2,4],[-78,-250,4.2,5],[0,-300,5.4,6],[78,-250,4.2,5],[150,-190,3.2,4],[-230,-120,2.4,3],[230,-120,2.4,3]])Vh(o,d,0,p,g,M,a,c,l);let u=Ce("#1fd0a8",.55);for(let d=0;d<46;d++){let p=e()*lt,g=40+e()*320,M=Math.cos(p)*g,v=Math.sin(p)*g-60,m=18+e()*50;Math.abs(M)<36&&v>-40||N(kn([z(M,0,v),z(M+3,m*.35,v+2),z(M-3,m*.7,v-1),z(M+2,m,v+2)],.6,.08,10,4),u,i)}for(let d=0;d<7;d++){let p=N(new We(46+e()*30,620,16,1,!0),Ts("#6fe0ff",.16,2),i,(e()-.5)*560,300,-60+(e()-.5)*420);p.rotation.z=(e()-.5)*.2}let f=Fo({n:1600,color:[.45,1.1,1.5],box:[520,240,520],vel:[1.5,4,0],size:1.5,sway:5});return f.g.position.set(0,110,0),i.add(f.g),{g:i,towers:o,tick(d){f.tick(d)}}}function Nf(){let i=new fe,e=260,t=5,n=new rt({uniforms:{uTime:{value:0},uGlow:{value:.15}},vertexShader:"varying vec2 vUv; varying vec3 vN,vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:`
      ${xi}
      uniform float uTime,uGlow; varying vec2 vUv; varying vec3 vN,vV;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
        vec2 q = vec2(vUv.x*28., vUv.y*240. - uTime*1.5); float h = hash31(vec3(floor(q),3.));
        float glyph = step(.55,h)*step(.2,fract(q.x))*step(.25,fract(q.y))*step(.3,fract(vUv.y*8.))*step(fract(vUv.y*8.),.8);
        float band = pow(abs(sin(vUv.y*3.14159*16.)),60.);
        vec3 c = vec3(.1,.03,.025)*(.5+f*1.6) + vec3(2.4,1.5,.45)*(glyph*uGlow + band*(.25+uGlow*.5));
        gl_FragColor = vec4(c,1.); }`}),s=new Pe(t,t,e,28,1,!0);s.translate(0,e/2,0),N(s,n,i);for(let o of[4,e-4])N(new Pe(t*1.14,t*1.14,8,28),Ce("#ffc84a",1.3),i,0,o,0);let r={glow:.15};return{g:i,st:r,H:e,tick(o){n.uniforms.uTime.value=o,n.uniforms.uGlow.value=r.glow}}}var iS=z(0,23,0),Rs=z(0,40,-360);function Uf(){let i=new fe,e=Kt(71),t=new rt({uniforms:{uTime:{value:0}},vertexShader:"varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`
      ${xi}
      uniform float uTime; varying vec2 vUv; varying vec3 vW;
      void main(){ float rr = length(vUv-.5)*2.; float n = fbm(vec3(vW.xz*.004, uTime*.03));
        gl_FragColor = vec4(mix(vec3(.55,.7,1.), vec3(1.,.8,.5), n)*pow(n,1.7)*1.15*(1.-smoothstep(.2,1.,rr)),1.); }`,transparent:!0,blending:Pt,depthWrite:!1,side:ft});N(new Vt(3200,48),t,i).rotation.x=-Math.PI/2;let n=oe(15131350,{roughness:.55}),s=oe(11740702,{roughness:.5}),r=oe(14725184,{metalness:.7,roughness:.3,emissive:6964230,emissiveIntensity:.8}),o=oe(14263584,{metalness:.5,roughness:.4,emissive:5913093,emissiveIntensity:.6}),a=oe(2054778,{roughness:.5,emissive:401454,emissiveIntensity:.7}),c=(w,_,h,E,x,y,A)=>{let D=N(new We(1,1,4),o,w,_,h+y/2,E);return D.rotation.y=Math.PI/4,D.scale.set(x*.72,y,A*.72),N(new qe(x*1.04,y*.08,A*1.06),r,w,_,h,E),D},l=new fe;i.add(l),N(new qe(150,6,70),n,l,0,20,0);for(let w=0;w<4;w++)N(new qe(64-w*4,1.5,9),n,l,0,21.2-w*1.5,39+w*8);let u=w=>{let _=new Pe(6,6.6,100,14);_.translate(0,50,0),N(_,s,w);for(let h of[3,34,66,97])N(new it(6.5,.9,5,16),r,w,0,h,0).rotation.x=Math.PI/2},f=new fe;f.position.set(-38,23,0),l.add(f),u(f);let d=new fe;d.position.set(38,23,0),l.add(d),u(d);let p=new fe;p.position.set(-38,123,0),l.add(p),N(new qe(112,10,13),a,p,38,5,0),c(p,38,10.5,0,132,26,30);for(let w of[1,-1])ti(N(new We(2.4,14,5),r,p,38+66*w,15,0),z(.8*w,.6,0));let g=cc("\u5357\u5929\u95E8",34,12,{w:768,h:256,vertical:!1,bg:"#12356a",border:"#ffd070"});g.position.set(38,-6.5,6.8),p.add(g);let M=new fe;M.position.copy(Rs),i.add(M),N(new Pe(120,128,6,48),oe(14673632,{roughness:.4,metalness:.1}),M,0,-3,0),N(new it(117,1.1,5,64),Ce("#ffd070",1.3),M,0,.3,0).rotation.x=Math.PI/2,N(new qe(20,.3,190),oe(10494490,{roughness:.8}),M,0,.15,20);for(let w of[1,-1]){for(let _ of[-50,-10,30,70])N(new Pe(3,3.3,56,10),s,M,40*w,28,_),N(new qe(9,3,9),r,M,40*w,57.5,_),N(new it(3.3,.5,5,12),r,M,40*w,4,_).rotation.x=Math.PI/2;N(new qe(5,4,136),a,M,40*w,61,10)}N(new qe(76,4,34),n,M,0,2,-62),N(new qe(54,4,26),n,M,0,6,-64),N(new qe(24,34,2),r,M,0,25,-76),N(new qe(17,5,10),s,M,0,10.5,-67);let v=vi("#ffd070",.35);N(new Vt(26,40),v,M,0,34,-78),N(new it(26,.6,5,48),Ce("#ffd070",1.8),M,0,34,-78),N(new qe(30,1.2,8),oe(8002068,{roughness:.4}),M,0,15,-52),N(new qe(30.4,.3,8.4),r,M,0,15.7,-52),N(new qe(30,6.4,.3),oe(13120030,{roughness:.7}),M,0,11.4,-48.1),N(new qe(12,4.4,.34),r,M,0,11.4,-48.05);for(let w of[1,-1])for(let _ of[1,-1])N(new qe(1,6.4,1),oe(5902862),M,14*w,11.2,-52+3.3*_);let m=oe(13620962,{roughness:.6}),S=oe(10103328,{roughness:.6}),C=Ce("#ffe2a0",1.6),T=oe(9080732,{roughness:.9});for(let w=0;w<12;w++){let _=w/12*lt+e()*.3,h=620+e()*900,E=Math.cos(_)*h,x=Math.sin(_)*h-200,y=40+e()*260,A=3+e()*5,D=N(new We(14*A,16*A,7),T,i,E,y-8*A,x);D.rotation.x=Math.PI,Vh(i,E,y,x,A,3+Math.floor(e()*3),m,S,C)}let P={fall:0};return{g:i,st:P,tick(w){t.uniforms.uTime.value=w;let _=P.fall;d.rotation.z=-_*1.25,d.rotation.x=_*.35,p.rotation.z=-_*.2,v.color.copy(Tt("#ffd070",.3+.08*Math.sin(w*1.3)))}}}function Ff(){let i=new fe,e=oe(11740702,{roughness:.5}),t=oe(14725184,{metalness:.7,roughness:.3,emissive:6964230,emissiveIntensity:.8});for(let o of[1,-1])N(new Pe(.5,.6,11,8),e,i,8*o,5.5,0),N(new Ue(.75,8,6),Ce("#ffd98a",2),i,8*o,11.6,0);N(new qe(19,1.1,1.3),oe(2054778,{roughness:.5}),i,0,10.6,0),N(new qe(21,.3,2.2),t,i,0,11.3,0);let n=new fe;n.position.set(0,10,.75),i.add(n);let s=cc("\u5FA1\u9A6C\u76D1",10.5,3.6,{w:768,h:256,vertical:!1,bg:"#12356a",border:"#ffd070"});s.position.y=-1.9,n.add(s),N(new it(60,.25,5,80),Ce("#ffd070",1.2),i,0,0,-66).rotation.x=Math.PI/2;for(let o=0;o<16;o++){let a=o/16*lt;N(new Ue(.7,6,5),Ce("#8fe9ff",2),i,Math.cos(a)*60,.8,Math.sin(a)*60-66)}let r={fall:0};return{g:i,st:r,tick(){let o=r.fall;n.position.set(o*2.5,10-o*o*16,.75+o*3),n.rotation.set(o*1.4,0,o*1.9)}}}var sS=z(7,12.05,.1);function Of(){let i=new fe,e=Kt(81);N(new Pe(76,70,6,40),oe(4160068,{roughness:.9}),i,0,-3,0);let t=N(new We(70,80,9),oe(6975352,{roughness:.95}),i,0,-46,0);t.rotation.x=Math.PI;let n=oe(5913122,{roughness:.9}),s=oe(15769784,{roughness:.8,emissive:8006213,emissiveIntensity:.35}),r=oe(6266965,{roughness:.8}),o=Ce("#ffb69a",1.7),a=(d,p,g,M,v)=>{for(let m=0;m<6;m++){let S=N(new gn(1,1),m%3===2?r:s,d,p+(e()-.5)*3.4*v,g+(e()-.3)*2.2*v,M+(e()-.5)*3.4*v);S.scale.setScalar(v*(1.5+e()*.9)),S.rotation.set(e()*3,e()*3,0)}for(let m=0;m<7;m++){let S=e()*lt,C=(1.4+e()*1.6)*v;N(new Ue(.42,8,6),o,d,p+Math.cos(S)*C,g-(.9+e()*.8)*v,M+Math.sin(S)*C)}Lt("#ff9a8a",.22,9*v,d,p,g-v,M)},c=(d,p,g)=>{let M=new fe;M.position.set(d,0,p),M.rotation.y=e()*lt,M.scale.setScalar(g),i.add(M),N(kn([z(0,0,0),z(.5,2.5,.2),z(-.3,5,-.2),z(.2,7,0)],.7,.3,10,6),n,M),a(M,.2,8,0,1)};for(let d=0;d<8;d++){let p=d/8*lt+.3;c(Math.cos(p)*30,Math.sin(p)*30,1.1+e()*.5)}for(let d=0;d<13;d++){let p=d/13*lt;Math.abs(Math.sin(p)-1)<.12||c(Math.cos(p)*54,Math.sin(p)*54,1+e()*.7)}N(kn([z(0,0,0),z(1,6,.5),z(-.6,12,-.4),z(.4,18,0)],1.7,.8,14,7),n,i),N(kn([z(0,10,0),z(4,11.5,.4),z(9,11.4,.1),z(13.5,12.6,-.5)],.8,.28,12,6),n,i),a(i,0,21,0,2.6),a(i,13.5,15,-.5,1.2);let l=oe(11740702,{roughness:.5});for(let d of[1,-1])N(new Pe(.7,.8,13,8),l,i,9*d,6.5,66);N(new qe(22,1.4,1.6),oe(2054778),i,0,13,66);let u=cc("\u87E0\u6843\u56ED",12,4.2,{w:768,h:256,vertical:!1,bg:"#12356a",border:"#ffd070"});u.position.set(0,10,66.9),i.add(u);let f=Fo({n:500,color:[1.5,.7,.9],box:[150,60,150],vel:[2,-2.5,1],size:1.3,sway:3,seed:83});return f.g.position.y=26,i.add(f.g),{g:i,tick(d){f.tick(d)}}}var Bf=()=>{let i=new fe;return N(new Ue(.2,10,8),Ce("#ffb69a",1.5),i).scale.set(1,1.08,1),N(new We(.07,.14,4),oe(5212730),i,.05,.22,0).rotation.z=-.6,i},Hf=()=>{let i=new fe;return N(new Ue(.08,6,5),oe(8014370),i).scale.set(1,1.4,.8),i},i_=[[.01,0],[.34,0],[.5,.3],[.52,.62],[.36,.9],[.22,1],[.26,1.12]].map(([i,e])=>new de(i,e));function oc(){let i=new fe;N(new Li(i_,12),oe(9054750,{roughness:.45,side:ft}),i),N(new it(.5,.03,5,14),Ce("#ffd070",1.5),i,0,.5,0).rotation.x=Math.PI/2;let e=cc("\u9152",.36,.36,{w:128,h:128,bg:"#c8321e",color:"#ffe9b0"});return e.position.set(0,.5,.525),i.add(e),i}function Gf(){let i=new fe,e=Kt(91);N(new Pe(44,46,3,40),oe(12174534,{roughness:.95}),i,0,-1.5,0),N(new Vt(30,40),Ce("#3ad8c8",.5),i,0,.05,-10).rotation.x=-Math.PI/2,N(new it(30,.7,5,48),oe(15131350),i,0,.2,-10).rotation.x=Math.PI/2,Lt("#3ad8c8",.25,70,i,0,2,-10);let t=oe(10475712,{roughness:.3,metalness:.2,emissive:670250,emissiveIntensity:.5}),n=oe(14725184,{metalness:.7,roughness:.3,emissive:6964230,emissiveIntensity:.8});N(new qe(40,.5,6),t,i,0,3.05,6),N(new qe(40.4,.14,6.4),n,i,0,3.34,6);for(let s of[-1,-.33,.33,1])for(let r of[1,-1])N(new Pe(.3,.3,2.8,6),t,i,18.5*s,1.4,6+2.4*r);for(let s=0;s<13;s++){let r=-18+s*3,o=6+(e()-.5)*3.4;if(!(Math.abs(r+3)<2.6))if(s%3===0){let a=oc();a.position.set(r,3.41,o),i.add(a)}else if(s%3===1){N(new Pe(.75,.5,.16,12),n,i,r,3.5,o);for(let a=0;a<3;a++)N(new Ue(.24,8,6),Ce("#ffb69a",1.5),i,r+Math.cos(a*2.1)*.3,3.8,o+Math.sin(a*2.1)*.3)}else{let a=oc();a.position.set(r,3.92,o),a.rotation.set(Math.PI/2,0,e()*3),i.add(a)}}for(let s of[1,-1])Vh(i,34*s,0,-30,1.3,3,oe(13620962),oe(10103328),Ce("#ffe2a0",1.6));return{g:i}}var s_=[[1,1,1],[0,1,1],[1,0,1],[0,0,1],[1,1,0],[0,1,0],[1,0,0],[0,0,0]];function Gh(i){let e=document.createElement("canvas"),t=e.getContext("2d");e.width=i?1024:2048,e.height=i?1024:256;let n=(r,o)=>r.forEach((a,c)=>{let l=(c-1)*o*.34;a?t.fillRect(-o/2,l-o*.1,o,o*.2):(t.fillRect(-o/2,l-o*.1,o*.42,o*.2),t.fillRect(o*.08,l-o*.1,o*.42,o*.2))});if(t.fillStyle=i?"#000":"#3a2408",t.fillRect(0,0,e.width,e.height),t.fillStyle="#ffd070",s_.forEach((r,o)=>{t.save(),i?(t.translate(512,512),t.rotate(o/8*lt),t.translate(0,-390),n(r,150)):(t.translate(128+o*256,128),n(r,130)),t.restore()}),i){t.strokeStyle="#ffd070",t.lineWidth=8;for(let r of[250,500])t.beginPath(),t.arc(512,512,r,0,lt),t.stroke()}let s=new Kn(e);return s.colorSpace=qt,s}function ac(){let i=new fe,e=oe(14721072,{roughness:.35,metalness:.3,emissive:8014341,emissiveIntensity:.7});N(new Ue(.34,10,8),e,i,0,.34,0),N(new Ue(.22,10,8),e,i,0,.8,0),N(new Pe(.06,.09,.2,6),e,i,0,1.06,0),N(new it(.16,.03,5,10),Ce("#c8321e",1.3),i,0,.6,0).rotation.x=Math.PI/2;let t=[];for(let s=0;s<5;s++)t.push(N(new Ue(.05,6,5),Ce("#ffe9a0",3),i));let n={pour:0};return{g:i,st:n,tick(s){t.forEach((r,o)=>{let a=(s*2.2+o/5)%1;r.visible=n.pour>.5,r.position.set(Math.sin(o*2.4)*.03,1.15+a*.75,Math.cos(o*2.4)*.03)})}}}var is=z(0,0,-6);function zf(){let i=new fe;N(new Pe(34,36,3,40),oe(2765640,{roughness:.6}),i,0,-1.5,0);let e=N(new Vt(30,48),new ln({map:Gh(!0),color:Tt("#ffd9a0",.5),transparent:!0,blending:Pt,depthWrite:!1}),i,0,.06,-6);e.rotation.x=-Math.PI/2;let t=new fe;t.position.copy(is),i.add(t);let n=oe(8018474,{metalness:.7,roughness:.4,emissive:3807749,emissiveIntensity:.6,side:ft}),s=[[4.5,3],[8,5],[9.4,9],[9.4,13],[8,16.5],[6,18]].map(([d,p])=>new de(d,p));N(new Li(s,24),n,t),N(new Vt(4.5,20),n,t,0,3,0).rotation.x=Math.PI/2;let r=new ln({map:Gh(!1),color:Tt("#ffffff",1.2)});N(new Pe(9.55,9.55,3.2,32,1,!0),r,t,0,11,0),N(new it(6.1,.4,6,24),Ce("#ffc84a",1.3),t,0,18,0).rotation.x=Math.PI/2;for(let d=0;d<3;d++){let p=d/3*lt+.5;N(new Pe(.9,.6,5.5,6),n,t,Math.cos(p)*6,2.4,Math.sin(p)*6).rotation.set(-Math.sin(p)*.3,0,Math.cos(p)*.3)}let o=new fe;o.position.set(0,18,-6.2),t.add(o),N(new Ue(6.4,20,8,0,lt,0,Math.PI/2),n,o,0,0,6.2).scale.y=.6,N(new Ue(.9,8,6),Ce("#ffc84a",1.3),o,0,4.2,6.2);let a=N(new Vt(5.9,24),Ce("#ff8a2a",1),t,0,17.6,0);a.rotation.x=-Math.PI/2;let c=new As(260,{radius:4.6,height:7,size:.9,seed:71});c.mat.uniforms.uAllYang.value=1,c.mat.uniforms.uIn.value=.9,c.obj.position.y=.2,t.add(c.obj);let l=Lt("#ff7a1a",.8,1,t,0,3,0),u=oe(4860440,{roughness:.8});N(new qe(9,.3,2),u,i,15,2.2,6);for(let d of[1,-1])N(new qe(.3,2.2,2),u,i,15+4.2*d,1.1,6);for(let d=0;d<3;d++){let p=ac();p.g.position.set(12.6+d*2.4,2.35,6),i.add(p.g)}for(let[d,p,g]of[[6.5,9,.4],[11.5,9.8,2.2],[5.4,4.6,4.1]]){let M=ac();M.g.position.set(d,.34,p),M.g.rotation.set(Math.PI/2,0,g),i.add(M.g)}let f={lid:0,fire:.25,tip:0};return{g:i,st:f,furnace:t,tick(d){o.rotation.x=-f.lid*1.35,c.mat.uniforms.uTime.value=d,c.mat.uniforms.uLevel.value=f.fire,l.scale.setScalar(1+f.fire*26*(.9+.1*Math.sin(d*23))),a.material.color.copy(Tt("#ff8a2a",.3+f.fire*2.2)),a.visible=f.lid>.02,t.rotation.z=f.tip*1.5,t.position.set(is.x-f.tip*9,f.tip*2,is.z)}}}var _i=z(-6.4,0,6.4);function kf(){let i=new fe,e=new rt({uniforms:{uTime:{value:0},uK:{value:1}},vertexShader:zh,fragmentShader:`
      ${xi}
      uniform float uTime,uK; varying vec2 vUv;
      void main(){ float n = fbm(vec3(vUv.x*14., vUv.y*5.-uTime*.9, uTime*.2)); float h = 1.-vUv.y;
        vec3 c = mix(vec3(.5,.03,.0), vec3(2.2,.85,.12), pow(n,1.6)*h*1.6) * (.25+h*.9) * uK;
        c += vec3(1.6,.9,.3)*pow(abs(sin(vUv.x*6.2831853*4.)),80.)*.25;
        gl_FragColor = vec4(c,1.); }`,side:Yt});N(new Pe(14,14,34,48,1,!0),e,i,0,17,0),N(new Vt(14,48),oe(1706502,{roughness:.9}),i).rotation.x=-Math.PI/2;let t=N(new Vt(13.4,64),new ln({map:Gh(!0),color:Tt("#ffb060",1.5),transparent:!0,blending:Pt,depthWrite:!1}),i,0,.05,0);t.rotation.x=-Math.PI/2;let n=new As(1100,{radius:12.6,height:11,size:.7,seed:73});n.mat.uniforms.uAllYang.value=1,n.mat.uniforms.uIn.value=.72,i.add(n.obj);let s=new As(220,{radius:2.4,height:9,size:1.1,seed:79});s.mat.uniforms.uIn.value=1,s.mat.uniforms.uLevel.value=.55,s.mat.fragmentShader=s.mat.fragmentShader.replace("vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang);","vec3 c = vec3(.75,.8,.9);"),s.obj.position.copy(_i),i.add(s.obj);let r=new Nt(new xn(3.4,3.4),kh("\u5DFD",{w:256,h:256,color:"#bfe9ff"},2.6));r.position.set(_i.x*1.42,.09,_i.z*1.42),r.rotation.set(-Math.PI/2,0,Math.PI/4),i.add(r);let o={spin:0,fire:1};return{g:i,st:o,tick(a){e.uniforms.uTime.value=a,n.mat.uniforms.uTime.value=a,n.mat.uniforms.uLevel.value=o.fire,s.mat.uniforms.uTime.value=a*.6,t.rotation.z=o.spin}}}function Vf(){let i=new fe;N(new Pe(13,15,3,8),oe(3817292,{roughness:.8}),i,0,-1.5,0),N(new it(12.4,.3,5,8),Ce("#8fd0ff",1.4),i,0,.1,0).rotation.x=Math.PI/2,N(new Pe(.55,.7,7,8),oe(2303276,{metalness:.6,roughness:.4}),i,0,3.5,0),N(new We(.9,1.6,6),Ce("#ffd070",1.4),i,0,7.8,0);let e=[];for(let s=0;s<4;s++){let r=N(new it(.78,.035,5,20),Ce("#8fe9ff",1),i,0,1+s*.42,.35);r.rotation.x=Math.PI/2+(s%2?.12:-.12),e.push(r)}for(let s=0;s<4;s++){let r=s/4*lt+.78;N(new Pe(.3,.4,5,6),oe(2303276,{metalness:.6}),i,Math.cos(r)*11,2.5,Math.sin(r)*11),N(new Ue(.6,6,5),Ce("#8fd0ff",2.2),i,Math.cos(r)*11,5.4,Math.sin(r)*11)}let t=new As(320,{radius:2.6,height:5.5,size:.7,seed:87});t.mat.uniforms.uAllYang.value=1,t.mat.uniforms.uIn.value=.8,i.add(t.obj);let n={fire:0};return{g:i,st:n,tick(s){t.mat.uniforms.uTime.value=s,t.mat.uniforms.uLevel.value=n.fire,e.forEach((r,o)=>r.rotation.z=s*(o%2?1.5:-1.5))}}}var hc=z(0,-.35,-9.4),uc=z(0,72,-22.5);function Wf(){let i=new fe,e=Kt(111);N(new gn(600,6),oe(4866104,{roughness:1}),i,0,-600,0);let t=[11575408,5666906,5204608,9325626,8152648],n=[62,92,112,88,58],s=[];n.forEach((u,f)=>{let d=new fe;d.position.set((f-2)*23,0,-30-Math.abs(f-2)*3),i.add(d);let p=oe(t[f],{roughness:.95});N(new We(19,u,6),p,d,0,u/2-2,0).rotation.y=e()*2,N(new We(11,u*.6,5),p,d,9*(e()-.5)*2,u*.3-2,7).rotation.y=e()*2,N(new We(8,u*.45,5),p,d,12*(e()-.5)*2,u*.22-2,-8).rotation.y=e()*2,s.push(d)});let r=new Rn(new ms(1,0),oe(5918792,{roughness:1}),220),o=new At;for(let u=0;u<220;u++){let f,d;do f=(e()-.5)*150,d=-24+(e()-.3)*60;while(Math.hypot(f,d+9.4)<2.6||Math.abs(f)<3&&d>-9);let p=.4+Math.pow(e(),2.5)*4.5;o.position.set(f,p*.25-(f*f+d*d)/1200,d),o.scale.set(p,p*.7,p),o.rotation.set(e()*3,e()*3,e()*3),o.updateMatrix(),r.setMatrixAt(u,o.matrix)}r.frustumCulled=!1,i.add(r),N(new Pe(34,80,5,32),oe(4866104,{roughness:1}),i,0,-2.56,-12);let a=new fe;a.position.copy(hc),i.add(a);let c=oe(6971220,{roughness:1});for(let[u,f,d,p]of[[-.95,.5,-.1,.75],[.95,.5,-.1,.75],[0,.42,-1,1],[-.6,.3,.55,.42],[.72,.28,.5,.4],[0,1.9,-1.9,1.5]])N(new ms(p,0),c,a,u,f,d).rotation.set(u*2,f*3,d);let l={split:0};return{g:i,st:l,tick(){let u=l.split;s.forEach((f,d)=>{let p=d-2;f.position.x=p*23+(p||.4)*22*u,f.position.y=-u*u*30,f.rotation.z=-(p||.4)*.22*u,f.rotation.x=-.25*u*(d%2?1:-1)}),a.scale.setScalar(Math.max(.001,1-u*3)),a.visible=u<.33}}}function Xf(){let i=new fe;return N(new xn(5.2,15),new ln({map:lc("\u5535\u561B\u5462\u53ED\u54AA\u543D",{w:256,h:768,bg:"#e8c04a",color:"#8a1a10",border:"#8a1a10"}),color:Tt("#ffffff",1.7),side:ft}),i),Lt("#ffd070",.5,30,i),{g:i}}function qf(){let i=new fe,e=oe(6270538,{emissive:1722898,emissiveIntensity:.5});for(let n=0;n<6;n++){let s=n/6*lt;N(new We(.025,.3,4),e,i,Math.cos(s)*.06,.12,Math.sin(s)*.06).rotation.set(Math.sin(s)*.5,0,-Math.cos(s)*.5)}N(new Pe(.012,.012,.36,4),e,i,0,.18,0);let t=new fe;t.position.y=.38,i.add(t);for(let n=0;n<5;n++){let s=n/5*lt;N(new Ue(.045,6,5),Ce("#ffb0c8",1.6),t,Math.cos(s)*.06,0,Math.sin(s)*.06).scale.y=.5}return N(new Ue(.03,6,5),Ce("#ffe070",2),t),{g:i,flower:t}}function Yf(){let i=new fe;N(new qe(3,2,2.4),oe(15129798,{roughness:.8}),i,0,1,0);let e=N(new We(1,1,4),oe(9054752,{roughness:.6}),i,0,2.6,0);e.rotation.y=Math.PI/4,e.scale.set(2.7,1.3,2.3),N(new qe(.9,1.1,.1),oe(2757132),i,0,.55,1.2);for(let r of[1,-1])N(new Vt(.26,12),Ce("#ffc93a",2.2),i,.85*r,1.35,1.21),N(new qe(.5,.07,.06),oe(7292448),i,.85*r,1.72,1.22).rotation.z=-.3*r;N(new it(1,.05,5,16),Ce("#ffcc55",1.6),i,0,2.05,0).rotation.x=Math.PI/2;let t=new fe;t.position.set(.5,1.4,-1.5),i.add(t),N(kn([z(0,0,0),z(0,1.2,-.1),z(0,2.4,.05),z(0,3.4,0)],.1,.06,12,5),oe(10119730),t),N(new Ue(.13,6,5),oe(7292448),t,0,3.45,0);let n=new Nt(new xt().setFromPoints([z(0,3.3,0),z(0,2.6,0),z(.9,2.95,0)]),Ce("#d8341c",1.2,{side:ft}));t.add(n);let s={wag:1};return{g:i,st:s,pole:t,tick(r){t.rotation.z=Math.sin(r*4*s.wag)*.07*s.wag,t.rotation.x=Math.sin(r*2.7*s.wag)*.04*s.wag}}}function Zf(){let i=new fe;return N(new it(1,.13,8,32),Ce("#f4f8ff",2.6),i).rotation.x=Math.PI/2,Lt("#cfe8ff",.7,4.5,i),{g:i}}function $f(){let i=new fe,e=[];for(let t=0;t<5;t++){let n=Lt("#ffe070",2.2,.22,i);N(new jn(.06),Ce("#fff2b0",3),n),e.push(n)}return{g:i,tick(t){e.forEach((n,s)=>{let r=t*5+s/5*lt;n.position.set(Math.cos(r)*.55,Math.sin(r*2)*.06,Math.sin(r)*.55)})}}}function Jf(){let i=new Zi({color:Tt("#ffd070",1.3),transparent:!0,opacity:0,blending:Pt,depthWrite:!1}),e=new Pi(new gs(new gn(1,3)),i);e.frustumCulled=!1;let t={on:0};return{g:e,st:t,tick(n){i.opacity=t.on*(.42+.12*Math.sin(n*2)),e.rotation.y=n*.02}}}function Kf(){let i=new fe,e=Kt(131),t=[];for(let n=0;n<=12;n++)t.push(z(n===0?0:(e()-.5)*5*Math.min(1,n/3),n*7,n===0?0:(e()-.5)*3));for(let n=0;n<12;n++){let s=t[n],r=t[n+1],o=r.clone().sub(s),a=N(new Pe(.16,.16,o.length(),5),Ce("#dff0ff",5),i,(s.x+r.x)/2,(s.y+r.y)/2,(s.z+r.z)/2);ti(a,o)}return Lt("#bfe0ff",1.6,14,i,0,1,0),{g:i}}var Cs={STB:z(520,90,60),GAR:z(-420,110,260),FE:z(-560,80,-260),TU:z(420,160,-420),AL:z(-260,70,-520)};function Wh(i){let e={groups:{}},t=[],n=[],s={},r=(l,u,f)=>(u.isObject3D&&(u={g:u}),e[l]=u,e.groups[l]=u.g,i.add(u.g),u.tick&&t.push(u),u.st&&n.push([u.st,{...u.st}]),f&&(s[l]=f),u);e.stars=pf(),e.sky=mf(),i.add(e.stars,e.sky),r("speed",gf()),r("huaguo",Pf()),r("sea",Df()),r("heaven",Uf()),r("stable",Ff(),Cs.STB),r("garden",Of(),Cs.GAR),r("feast",Gf(),Cs.FE),r("tushita",zf(),Cs.TU),r("altar",Vf(),Cs.AL),r("furnaceIn",kf()),r("wuxing",Wf()),r("ling",xf()),r("hand",vf()),r("egg",If()),r("banner",Lf()),r("pin",Nf()),r("peach",Bf()),r("jar",oc()),r("gourd",ac()),r("temple",Yf()),r("ring",Zf()),r("dizzy",$f()),r("net",Jf()),r("bolt",Kf()),r("seal",Xf()),r("sprout",qf()),r("snow",Fo({n:500,color:[1.3,1.4,1.6],box:[30,16,30],vel:[.6,-1.6,.2],size:.5,sway:.5,seed:141})),r("petals",Fo({n:300,color:[1.6,.75,.95],box:[30,16,30],vel:[1.2,-.9,.4],size:.55,sway:.8,seed:143})),e.pits=[0,1,2,3].map(l=>r("pit"+l,Hf())),r("wk",Sf()),r("cloud",Hh()),r("cloud2",Hh()),r("holo",Ef()),r("pod",Mf()),r("dragon",Rf()),r("jade",rc("jade")),r("nezha",rc("nezha")),r("erlang",rc("erlang")),r("fleet",Tf(320)),r("horses",wf(80)),r("fairies",Af());{let l=e.hand.g.children[3].children[0].children[1].children[0],u=190*.84,f=48*.88;e.grafMat=kh("\u9F50\u5929\u5927\u5723\u5230\u6B64\u4E00\u6E38",{w:256,h:2048,color:"#ffe08a"},2.6);let d=new Nt(new xn(26,132),e.grafMat);d.position.set(0,f+.6,u/2+f*.4),d.rotation.set(-Math.PI/2,0,Math.PI),l.add(d),e.graf=d}let o=e.fx={};o.gold=new ns(320,{color:"#ffd070",k:2.2,size:.12,seed:1}),o.flower=new ns(2600,{color:"#fff0c0",k:1.5,size:.6,flower:!0,seed:2}),o.red=[0,1,2].map(l=>new ns(240,{color:"#ff9a3a",k:2.4,size:.5,seed:10+l})),o.rock=[0,1,2].map(l=>new ns(260,{color:"#d8cdb4",k:1.3,size:1.6,seed:30+l})),o.blue=new ns(420,{color:"#6fd8ff",k:1.6,size:1.2,seed:40}),o.bursts=[o.gold,o.flower,...o.red,...o.rock,o.blue];for(let l of o.bursts)i.add(l.obj);o.shards=new No(90,oe(7107178,{roughness:.95})),o.bricks=new No(26,Ce("#ff7a2a",2.6),19),i.add(o.shards.mesh,o.bricks.mesh),o.shell=N(new Ue(1,32,20),ws("#ffe9b0",{base:.25,rim:1.2,pow:1.5,additive:!0}),i);let a=l=>(l.translate(0,.5,0),l);o.shaft=N(a(new Pe(1,1,1,32,1,!0)),Ts("#ffcf70",.5,2),i),o.eyes=[0,1].map(()=>N(a(new Pe(1,1,1,8,1,!0)),vi("#ffc93a",2.4),i));let c=new We(1,1,20,1,!0);return c.translate(0,-.5,0),o.scan=N(c,Ts("#7fe9ff",1.3,1.2),i),o.ripples=[0,1,2].map(()=>N(new it(1,.012,4,48),vi("#8fe9ff",1.6),i)),o.spark=Lt("#ffe9a0",2.4,1,i),o.five=["#ffd870","#6ae08a","#6ab8ff","#ff6a4a","#d8a860"].map(l=>Lt(l,1.3,1,i)),o.cap=N(new Ue(.34,10,6,0,Math.PI*2,0,Math.PI*.42),oe(16054527,{emissive:8425632,emissiveIntensity:.6}),i),o.all=[o.shell,o.shaft,...o.eyes,o.scan,...o.ripples,o.spark,...o.five,o.cap],e.hemi=new ao(10135807,2757640,.4),e.key=new dr(16773596,1.9),e.rim=new dr(16738874,1.6),e.pl1=new ur(16777215,0,0,2),e.pl2=new ur(16777215,0,0,2),i.add(e.hemi,e.key,e.key.target,e.rim,e.rim.target,e.pl1,e.pl2),e.reset=()=>{for(let l in e.groups){let u=e.groups[l];u.visible=!1,u.rotation.set(0,0,0),u.scale.setScalar(1),s[l]?u.position.copy(s[l]):u.position.set(0,0,0)}for(let[l,u]of n)Object.assign(l,u);e.wk.pose(je.stand),e.wk.body.position.set(0,0,0),e.sprout.flower.scale.setScalar(1),e.sea.towers.rotation.set(0,0,0),e.ling.halo.material.uniforms.uK.value=1.5,e.grafMat.uniforms.uReveal.value=0;for(let l of o.bursts)l.obj.visible=!1;o.shards.mesh.visible=!1,o.bricks.mesh.visible=!1;for(let l of o.all)l.visible=!1,l.rotation.set(0,0,0);e.groups.speed.material.uniforms.uAlpha.value=0,e.pl1.intensity=0,e.pl2.intensity=0},e.tick=l=>{for(let u of t)u.tick(l);e.stars.material.uniforms.uTime.value=l,e.groups.speed.material.uniforms.uTime.value=l},e}var ue=(i,e,t,n)=>({at:i,dur:e,who:t,text:n}),Xh=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function jf(i,e){let t=0;for(let s of e)s.start=t,t+=s.dur;return i.forEach((s,r)=>{let o=e.filter(a=>a.act===r);s.start=o[0].start,s.end=o[o.length-1].start+o[o.length-1].dur,o[0].first=!0,o[o.length-1].last=!0}),{TOTAL:t,shotAt:s=>{let r=0,o=e.length-1;for(;r<o;){let a=r+o+1>>1;e[a].start<=s?r=a:o=a-1}return e[r]}}}function Qf({TITLE:i,SUBTITLE:e,FORM:t,CAST:n,ACTS:s,SHOTS:r,TOTAL:o}){let a=[`# ${i} \xB7 ${e}`,"",`> \u5206\u955C\u5267\u672C \xB7 ${t}${t.endsWith("\uFF09")?"":" "}\xB7 ${r.length} \u4E2A\u955C\u5934 \xB7 \u5168\u957F ${Xh(o)}`,"","## \u4EBA\u7269",""];for(let[c,l]of n)a.push(`- **${c}**\uFF1A${l}`);return s.forEach((c,l)=>{a.push("",`## ${c.no} \xB7 ${c.title}`,"",`*${Xh(c.start)} \u2013 ${Xh(c.end)}*`,"");for(let u of r.filter(f=>f.act===l)){a.push(`### \u955C ${u.id}\u3000${u.size}\u3000${u.dur} \u79D2`,"",u.desc,"");for(let f of u.lines)a.push(f.who?`> **${f.who}**\uFF1A${f.text}`:`> *\uFF08\u65C1\u767D\uFF09${f.text}*`,"");u.place&&a.push(`*\u5B57\u5361\uFF1A${u.place}*`,""),u.end&&a.push("*\u5B57\u5361\uFF1A\u5B8C*","")}}),a.join(`
`).replace(/\n{3,}/g,`

`)+`
`}var r_="\u592A\u7A7A\u897F\u6E38\u8BB0",o_="\u5927\u95F9\u5929\u7A7A",Mr=[{no:"\u5E8F\u5E55",title:"\u77F3\u7834"},{no:"\u7B2C\u4E00\u5E55",title:"\u5B9A\u6D77\u795E\u9488"},{no:"\u7B2C\u4E8C\u5E55",title:"\u5F3C\u9A6C\u6E29"},{no:"\u7B2C\u4E09\u5E55",title:"\u87E0\u6843"},{no:"\u7B2C\u56DB\u5E55",title:"\u5341\u4E07\u5929\u5175"},{no:"\u7B2C\u4E94\u5E55",title:"\u516B\u5366\u7089"},{no:"\u7B2C\u516D\u5E55",title:"\u638C\u5FC3"},{no:"\u5C3E\u58F0",title:"\u4E94\u767E\u5E74"}],qh=[["\u5B59\u609F\u7A7A","\u82B1\u679C\u5C71\u9876\u4E00\u5757\u77F3\u5934\u91CC\u8E66\u51FA\u6765\u7684\u7334\u5B50\u3002\u8FD9\u65F6\u5019\u8FD8\u6CA1\u6709\u5E08\u7236\uFF0C\u4E5F\u6CA1\u6709\u7D27\u7B8D\u3002"],["\u4E1C\u6D77\u9F99\u738B","\u4E00\u8258\u6D3B\u4E86\u5341\u4E07\u5E74\u7684\u9752\u9CDE\u9F99\u8230\uFF0C\u5B88\u7740\u4E1C\u6D77\u661F\u4E91\u7684\u6F6E\u6C50\u3002"],["\u7389\u7687\u5927\u5E1D","\u5929\u5EAD\u4E4B\u4E3B\u3002\u51CC\u9704\u6BBF\u5EFA\u5728\u4E91\u6D77\u4E4B\u4E0A\u3002"],["\u592A\u767D\u91D1\u661F","\u5929\u5EAD\u4FE1\u4F7F\uFF0C\u4EE5\u5168\u606F\u5F71\u50CF\u73B0\u8EAB\u3002"],["\u4E03\u4ED9\u5973","\u5949\u738B\u6BCD\u4E4B\u547D\uFF0C\u6765\u6458\u87E0\u6843\u7684\u4E03\u9053\u8679\u5149\u3002"],["\u54EA\u5412","\u4E09\u575B\u6D77\u4F1A\u5927\u795E\u3002\u811A\u8E0F\u98CE\u706B\u8F6E\uFF0C\u624B\u6301\u706B\u5C16\u67AA\u3002"],["\u4E8C\u90CE\u795E","\u663E\u5723\u771F\u541B\u3002\u989D\u4E0A\u7B2C\u4E09\u53EA\u773C\uFF0C\u662F\u4E00\u53F0\u770B\u5F97\u7A7F\u4E00\u5207\u53D8\u5316\u7684\u5168\u8C31\u626B\u63CF\u4EEA\u3002"],["\u592A\u4E0A\u8001\u541B","\u53EA\u95FB\u5176\u58F0\u3002\u515C\u7387\u5BAB\u3001\u516B\u5366\u7089\u3001\u91D1\u521A\u7422\uFF0C\u90FD\u662F\u4ED6\u7684\u3002"],["\u5982\u6765","\u7075\u5C71\u4E4B\u4E3B\u3002"],["\u5510\u50E7","\u4E94\u767E\u5E74\u540E\u7684\u8FC7\u8DEF\u4EBA\u3002"]],ep={eyebrow:"\u5929\u5EAD\u6863\u6848",meter:"\u6218\u529B "},ii=[{id:"0-1",act:0,dur:7,size:"\u5927\u8FDC\u666F",mood:"void",place:"\u82B1\u679C\u5C71",desc:"\u9ED1\u573A\u6E10\u4EAE\u3002\u4E1C\u80DC\u795E\u6D32\uFF0C\u4E00\u9897\u9752\u7EFF\u8272\u7684\u5C0F\u884C\u661F\u6D6E\u5728\u661F\u6D77\u91CC\uFF0C\u4E00\u9053\u7011\u5E03\u4ECE\u5C71\u5DC5\u5782\u8FDB\u4E91\u5C42\u3002",lines:[ue(1.6,4.6,"","\u53D6\u7ECF\u4E4B\u524D\u4E94\u767E\u5E74\u3002\u4E1C\u80DC\u795E\u6D32\uFF0C\u4E00\u9897\u6CA1\u4EBA\u8BA4\u9886\u7684\u5C0F\u884C\u661F\u3002")],sfx:[[.6,"bell"]]},{id:"0-2",act:0,dur:6,size:"\u8FD1\u666F",mood:"void",desc:"\u5C71\u9876\u4E00\u5757\u77F3\u5934\uFF0C\u53D7\u4E86\u4EBF\u4E07\u5E74\u7684\u661F\u5149\u3002\u88C2\u7EB9\u91CC\u900F\u51FA\u91D1\u5149\uFF0C\u8D8A\u6765\u8D8A\u4EAE\u3002\u4E00\u58F0\u8106\u54CD\uFF0C\u77F3\u7834\u5929\u60CA\u3002",lines:[ue(.5,3.4,"","\u5C71\u9876\u6709\u4E00\u5757\u77F3\u5934\uFF0C\u6652\u4E86\u4EBF\u4E07\u5E74\u7684\u661F\u5149\u3002")],sfx:[[1,"drill"],[4.4,"boom"],[4.5,"shimmer"]]},{id:"0-3",act:0,dur:6.5,size:"\u4E2D\u666F",mood:"rise",desc:"\u788E\u77F3\u4E2D\u95F4\uFF0C\u4E00\u53EA\u7334\u5B50\u4F38\u4E86\u4E2A\u61D2\u8170\uFF0C\u62AC\u8D77\u5934\u3002\u4E24\u9053\u91D1\u5149\u81EA\u773C\u4E2D\u5C04\u51FA\uFF0C\u7A7F\u8FC7\u5927\u6C14\u5C42\uFF0C\u76F4\u51B2\u5929\u9876\u3002",lines:[ue(.6,2.2,"","\u77F3\u5934\u91CC\uFF0C\u8E66\u51FA\u4E00\u53EA\u7334\u5B50\u3002"),ue(3.4,2.8,"","\u4ED6\u4E00\u7741\u773C\uFF0C\u4E24\u9053\u91D1\u5149\u5C04\u7A7F\u4E86\u5929\u3002")],sfx:[[3.2,"beam"],[3.3,"whoosh"]]},{id:"0-4",act:0,dur:7,size:"\u5168\u666F",mood:"heaven",place:"\u51CC\u9704\u6BBF",desc:"\u5929\u5EAD\uFF0C\u51CC\u9704\u6BBF\u3002\u4E24\u9053\u91D1\u5149\u81EA\u4E91\u6D77\u4E4B\u4E0B\u7A7F\u4E0A\u6765\uFF0C\u6643\u8FC7\u6BBF\u524D\u3002\u7389\u5E1D\u9AD8\u5750\uFF0C\u773C\u76AE\u4E5F\u6CA1\u62AC\u3002",lines:[ue(1.4,2.6,"\u7389\u5E1D","\u4E0B\u754C\u4E4B\u7269\uFF0C\u5929\u5730\u7CBE\u534E\u6240\u751F\u3002"),ue(4.4,1.8,"\u7389\u5E1D","\u4E0D\u8DB3\u4E3A\u5F02\u3002")],sfx:[[.2,"gong"]]},{id:"1-1",act:1,dur:6.5,size:"\u8DDF\u62CD",mood:"sea",desc:"\u4E1C\u6D77\u661F\u4E91\u3002\u609F\u7A7A\u9A7E\u7740\u521A\u5B66\u4F1A\u7684\u7B4B\u6597\u4E91\uFF0C\u4E00\u5934\u624E\u8FDB\u5E7D\u84DD\u7684\u661F\u6F6E\u3002\u6F6E\u6C34\u6DF1\u5904\uFF0C\u9F99\u5BAB\u7684\u5854\u5F71\u6E10\u6E10\u6D6E\u73B0\u3002",lines:[ue(2.8,3.4,"","\u51E0\u767E\u5E74\u540E\uFF0C\u7334\u5B50\u5B66\u6210\u4E86\u672C\u4E8B\uFF0C\u53EA\u7F3A\u4E00\u4EF6\u8D81\u624B\u7684\u5175\u5668\u3002")],sfx:[[.1,"whoosh"]]},{id:"1-2",act:1,dur:6.5,size:"\u4E2D\u666F",mood:"sea",desc:"\u4E1C\u6D77\u9F99\u738B\u2014\u2014\u4E00\u8258\u9752\u9CDE\u8001\u9F99\u8230\u2014\u2014\u60AC\u5728\u5BAB\u524D\u3002\u609F\u7A7A\u53C9\u7740\u8170\uFF0C\u50CF\u6765\u90BB\u5C45\u5BB6\u501F\u9504\u5934\u3002",lines:[ue(.4,2.2,"\u609F\u7A7A","\u8001\u90BB\u5C45\uFF0C\u501F\u4EF6\u5175\u5668\u4F7F\u4F7F\u3002"),ue(3.2,2.9,"\u9F99\u738B","\u4E0A\u4ED9\u2026\u2026\u5E93\u91CC\u90A3\u4E9B\uFF0C\u60A8\u90FD\u5ACC\u8F7B\u3002")]},{id:"1-3",act:1,dur:7,size:"\u5927\u5168\u666F",mood:"intel",intel:{eyebrow:"\u4E1C\u6D77\u5E93\u85CF",meter:"\u5206\u91CF ",name:"\u5B9A\u6D77\u795E\u9488",rank:"\u5982\u610F\u91D1\u7B8D\u68D2",text:"\u4E2D\u5B50\u661F\u7269\u8D28\u6240\u94F8\uFF0C\u5927\u79B9\u6CBB\u6C34\u65F6\u7528\u6765\u5B9A\u6F6E\u6C50\u3002\u91CD\u4E00\u4E07\u4E09\u5343\u4E94\u767E\u65A4\u2014\u2014\u6309\u5929\u5EAD\u7684\u65A4\u3002",level:5},desc:"\u3010\u5E93\u85CF\xB7\u5B9A\u6D77\u795E\u9488\u3011\u5BAB\u540E\uFF0C\u4E00\u6839\u94C1\u67F1\u81EA\u6D77\u5E95\u76F4\u63D2\u5929\u9876\uFF0C\u671B\u4E0D\u5230\u5934\u3002\u609F\u7A7A\u4E00\u8D70\u8FD1\uFF0C\u67F1\u8EAB\u7684\u94ED\u6587\u81EA\u5DF1\u4EAE\u4E86\u8D77\u6765\u3002",lines:[ue(.5,3,"\u9F99\u738B","\u53EA\u5269\u5BAB\u540E\u90A3\u6839\u5B9A\u6F6E\u6C50\u7684\u94C1\u67F1\u3002"),ue(3.9,2.6,"\u9F99\u738B","\u51E0\u5343\u5E74\u4E86\uFF0C\u8C01\u4E5F\u642C\u4E0D\u52A8\u3002")],sfx:[[2,"shimmer"]]},{id:"1-4",act:1,dur:6.5,size:"\u4E2D\u666F",mood:"sea",desc:"\u609F\u7A7A\u62B1\u4F4F\u94C1\u67F1\u3002\u64CE\u5929\u4E4B\u67F1\u5E94\u58F0\u6536\u7F29\uFF0C\u7F29\u6210\u4E00\u6839\u4E24\u5934\u7B8D\u91D1\u7684\u68D2\u5B50\uFF0C\u843D\u8FDB\u4ED6\u624B\u91CC\u3002",lines:[ue(.4,1.5,"\u609F\u7A7A","\u592A\u7C97\uFF0C\u592A\u957F\u3002"),ue(2,1.2,"\u609F\u7A7A","\u7EC6\u4E9B\u2014\u2014"),ue(3.3,1.2,"\u609F\u7A7A","\u518D\u77ED\u4E9B\uFF01")],sfx:[[1.7,"beam"],[4.6,"shimmer"]]},{id:"1-5",act:1,dur:5,size:"\u8FD1\u666F",mood:"comic",desc:"\u609F\u7A7A\u821E\u4E86\u4E2A\u68CD\u82B1\uFF0C\u628A\u661F\u6F6E\u6405\u51FA\u4E00\u5708\u5708\u6D9F\u6F2A\u3002",lines:[ue(2.5,2.2,"\u609F\u7A7A","\u597D\u5B9D\u8D1D\u3002\u5C31\u53EB\u4F60\uFF0C\u91D1\u7B8D\u68D2\u3002")],sfx:[[.2,"whoosh"],[1.2,"whoosh"]]},{id:"1-6",act:1,dur:6,size:"\u5168\u666F",mood:"comic",desc:"\u5B9A\u6D77\u795E\u9488\u4E00\u8D70\uFF0C\u4E1C\u6D77\u7684\u6F6E\u6C50\u5168\u4E71\u4E86\u3002\u9F99\u5BAB\u7684\u5854\u4E1C\u5012\u897F\u6B6A\u3002\u609F\u7A7A\u9A7E\u4E91\u800C\u53BB\uFF0C\u5934\u4E5F\u4E0D\u56DE\u3002",lines:[ue(.5,1.8,"\u9F99\u738B","\u90A3\u662F\u5B9A\u6D77\u7684\u2014\u2014\uFF01"),ue(2.8,2.2,"\u609F\u7A7A","\u591A\u8C22\u8001\u90BB\u5C45\uFF01")],sfx:[[.1,"boom"],[2.6,"whoosh"]]},{id:"2-1",act:2,dur:7.5,size:"\u5927\u5168\u666F",mood:"heaven",place:"\u5357\u5929\u95E8",desc:"\u5357\u5929\u95E8\u3002\u4E91\u6D77\u4E4B\u4E0A\uFF0C\u4E00\u5EA7\u6731\u7EA2\u5DE8\u95E8\uFF0C\u95E8\u540E\u6BBF\u5B87\u91CD\u91CD\u3002\u592A\u767D\u91D1\u661F\u7684\u5168\u606F\u5F71\u50CF\u5728\u524D\u5F15\u8DEF\uFF0C\u609F\u7A7A\u8E0F\u4E91\u800C\u5165\u3002",lines:[ue(1,2.6,"\u592A\u767D\u91D1\u661F","\u965B\u4E0B\u6709\u65E8\uFF1A\u62DB\u5B89\u3002\u5C01\u4F60\u4E2A\u5B98\u505A\u3002"),ue(4.4,2.2,"\u609F\u7A7A","\u5B98\uFF1F\u597D\u73A9\u4E48\uFF1F")],sfx:[[.2,"gong"]]},{id:"2-2",act:2,dur:6.5,size:"\u8FC7\u80A9",mood:"heaven",desc:"\u51CC\u9704\u6BBF\u3002\u7389\u5E1D\u9AD8\u5750\u3002\u609F\u7A7A\u7ACB\u800C\u4E0D\u8DEA\uFF0C\u4E1C\u5F20\u897F\u671B\u3002",lines:[ue(.8,2.6,"\u7389\u5E1D","\u5FA1\u9A6C\u76D1\uFF0C\u6B63\u7F3A\u4E2A\u7BA1\u4E8B\u7684\u3002"),ue(4,2,"\u7389\u5E1D","\u5C31\u5C01\u4ED6\uFF1A\u5F3C\u9A6C\u6E29\u3002")]},{id:"2-3",act:2,dur:6.5,size:"\u8DDF\u62CD",mood:"comic",desc:"\u5FA1\u9A6C\u76D1\u3002\u4E09\u5343\u5339\u5929\u9A6C\u2014\u2014\u4F1A\u5403\u8349\u7684\u66F2\u7387\u8247\u2014\u2014\u7ED5\u7740\u4E91\u6D77\u5954\u6210\u4E00\u9053\u94F6\u73AF\u3002\u609F\u7A7A\u9A91\u5728\u5934\u9A6C\u4E0A\uFF0C\u4E50\u4E0D\u53EF\u652F\u3002",lines:[ue(.8,2.4,"","\u5F3C\u9A6C\u6E29\uFF0C\u7BA1\u4E09\u5343\u5339\u5929\u9A6C\u3002"),ue(3.8,2.2,"","\u4ED6\u5E72\u5F97\u5F88\u8BA4\u771F\u3002")],sfx:[[.1,"whoosh"]]},{id:"2-4",act:2,dur:7.5,size:"\u4E2D\u8FD1\u666F",mood:"comic",desc:"\u609F\u7A7A\u7ED9\u4E00\u5339\u5929\u9A6C\u5237\u7740\u6BDB\uFF0C\u968F\u53E3\u95EE\u65C1\u8FB9\u5F53\u503C\u7684\u5C0F\u5929\u5175\u3002",lines:[ue(.4,2.2,"\u609F\u7A7A","\u6211\u8FD9\u5F3C\u9A6C\u6E29\uFF0C\u662F\u51E0\u54C1\u5B98\uFF1F"),ue(3,1.1,"\u5929\u5175","\u6CA1\u6709\u54C1\u3002"),ue(4.4,1,"\u609F\u7A7A","\u6CA1\u54C1\uFF1F"),ue(5.7,1.5,"\u5929\u5175","\u2026\u2026\u672A\u5165\u6D41\u3002")]},{id:"2-5",act:2,dur:5.5,size:"\u8FD1\u666F",mood:"battle",desc:"\u5237\u5B50\u505C\u4E86\u3002\u91D1\u7B8D\u68D2\u4ECE\u8033\u6735\u91CC\u6ED1\u51FA\u6765\uFF0C\u89C1\u98CE\u5C31\u957F\uFF0C\u4E00\u68D2\u6345\u7A7F\u4E86\u300C\u5FA1\u9A6C\u76D1\u300D\u7684\u533E\u989D\u3002\u5929\u9A6C\u56DB\u6563\u3002",lines:[ue(.3,2.2,"\u609F\u7A7A","\u672A\u2014\u2014\u5165\u2014\u2014\u6D41\uFF1F")],sfx:[[2.4,"shimmer"],[3,"boom"]]},{id:"2-6",act:2,dur:7.5,size:"\u4EF0\u62CD",mood:"ridge",desc:"\u82B1\u679C\u5C71\u3002\u5C71\u5DC5\u7AD6\u8D77\u4E00\u9762\u5927\u65D7\uFF0C\u8FCE\u98CE\u5C55\u5F00\uFF1A\u9F50\u5929\u5927\u5723\u3002",lines:[ue(.5,3.2,"","\u4ED6\u4E0D\u5E72\u4E86\u3002\u56DE\u5230\u82B1\u679C\u5C71\uFF0C\u81EA\u5DF1\u5C01\u4E86\u81EA\u5DF1\u4E00\u4E2A\u5B98\u3002"),ue(4.6,2.4,"\u609F\u7A7A","\u9F50\u5929\u5927\u5723\u3002\u8FD9\u4E2A\u54C1\u7EA7\uFF0C\u591F\u4E0D\u591F\uFF1F")],sfx:[[1.2,"whoosh"]]},{id:"3-1",act:3,dur:7,size:"\u5168\u666F",mood:"home",place:"\u87E0\u6843\u56ED",desc:"\u5929\u5EAD\u7684\u6D6E\u5C9B\u679C\u56ED\u3002\u6EE1\u56ED\u6843\u6811\uFF0C\u679C\u5B50\u5728\u679D\u5934\u81EA\u5DF1\u53D1\u7740\u5149\u3002\u609F\u7A7A\u80CC\u7740\u624B\uFF0C\u8E31\u8FDB\u56ED\u95E8\u3002",lines:[ue(.6,3.4,"","\u5929\u5EAD\u8BA4\u4E86\u8FD9\u4E2A\u540D\u53F7\u3002\u53C8\u6015\u4ED6\u95F2\u7740\uFF0C\u6D3E\u4ED6\u53BB\u770B\u87E0\u6843\u56ED\u3002"),ue(4.8,1.6,"","\u8BA9\u7334\u5B50\uFF0C\u770B\u6843\u3002")]},{id:"3-2",act:3,dur:6,size:"\u8FD1\u666F",mood:"comic",desc:"\u609F\u7A7A\u8EBA\u5728\u6700\u9AD8\u90A3\u68F5\u6811\u7684\u679D\u6748\u4E0A\uFF0C\u8DF7\u7740\u817F\uFF0C\u5543\u4E00\u53E3\uFF0C\u6254\u4E00\u4E2A\u3002\u6843\u6838\u6392\u7740\u961F\u98D8\u8D70\u3002",lines:[ue(.6,2.2,"","\u87E0\u6843\u4E5D\u5343\u5E74\u4E00\u719F\u3002"),ue(3.4,2,"","\u4ED6\u5403\u4E86\u4E00\u4E2A\u4E0B\u5348\u3002")]},{id:"3-3",act:3,dur:7.5,size:"\u5168\u666F",mood:"comic",desc:"\u4E03\u9053\u8679\u5149\u843D\u8FDB\u56ED\u4E2D\uFF1A\u4E03\u4ED9\u5973\u63D0\u7740\u7BEE\u5B50\u6765\u6458\u6843\u3002",lines:[ue(1.6,2.2,"\u4ED9\u5973","\u5949\u738B\u6BCD\u65E8\u610F\uFF0C\u6458\u6843\u5F00\u87E0\u6843\u4F1A\u3002"),ue(4.2,1.6,"\u609F\u7A7A","\u87E0\u6843\u4F1A\uFF1F\u8BF7\u6211\u4E86\u6CA1\u6709\uFF1F"),ue(6.1,1.2,"\u4ED9\u5973","\u2026\u2026\u6CA1\u542C\u8BF4\u3002")],sfx:[[.2,"shimmer"]]},{id:"3-4",act:3,dur:4.5,size:"\u8FC7\u80A9",mood:"sneak",desc:"\u609F\u7A7A\u62AC\u624B\u4E00\u6307\u3002\u4E03\u4ED9\u5973\u5B9A\u5728\u534A\u7A7A\uFF0C\u7BEE\u5B50\u8FD8\u60AC\u7740\u3002\u4ED6\u4E00\u4E2A\u7B4B\u6597\u7FFB\u51FA\u4E86\u56ED\u5B50\u3002",lines:[ue(.5,1,"\u609F\u7A7A","\u5B9A\uFF01")],sfx:[[1,"zap"],[2.7,"whoosh"]]},{id:"3-5",act:3,dur:7,size:"\u4E2D\u666F",mood:"comic",desc:"\u7476\u6C60\u3002\u5E2D\u8FD8\u6CA1\u5F00\uFF0C\u957F\u684C\u4E0A\u6446\u6EE1\u7389\u6DB2\u743C\u6D46\u3002\u609F\u7A7A\u5750\u5728\u684C\u4E0A\u62B1\u7740\u9152\u575B\uFF0C\u4E1C\u5012\u897F\u6B6A\u3002",lines:[ue(.5,3.2,"","\u5E2D\u8FD8\u6CA1\u5F00\u3002\u4ED6\u66FF\u5BA2\u4EBA\u4EEC\u5148\u5C1D\u4E86\u5C1D\u3002"),ue(4.5,2,"\u609F\u7A7A","\u597D\u9152\u2026\u2026\u55DD\u3002")]},{id:"3-6",act:3,dur:7.5,size:"\u4E2D\u666F",mood:"comic",desc:"\u515C\u7387\u5BAB\u3002\u516B\u5366\u7089\u8FB9\uFF0C\u4E00\u6392\u846B\u82A6\u3002\u609F\u7A7A\u4EF0\u7740\u8116\u5B50\uFF0C\u628A\u91D1\u4E39\u4E00\u846B\u82A6\u4E00\u846B\u82A6\u5012\u8FDB\u5634\u91CC\u3002",lines:[ue(.4,3,"","\u9189\u4E86\uFF0C\u8D70\u9519\u4E86\u95E8\uFF0C\u8FDB\u4E86\u592A\u4E0A\u8001\u541B\u7684\u515C\u7387\u5BAB\u3002"),ue(4.1,2.8,"","\u4E94\u846B\u82A6\u91D1\u4E39\uFF0C\u4ED6\u5F53\u7092\u8C46\u5403\u4E86\u3002")],sfx:[[3.6,"shimmer"]]},{id:"3-7",act:3,dur:5.5,size:"\u8FD1\u666F",mood:"sneak",desc:"\u9152\u9192\u4E86\u3002\u609F\u7A7A\u770B\u770B\u6EE1\u5730\u7684\u7A7A\u846B\u82A6\uFF0C\u6320\u4E86\u6320\u5934\uFF0C\u8E29\u4E0A\u7B4B\u6597\u4E91\u5C31\u6E9C\u3002",lines:[ue(.5,1,"\u609F\u7A7A","\u4E0D\u597D\u3002"),ue(1.8,2.2,"\u609F\u7A7A","\u8FD9\u7978\uFF0C\u95EF\u5F97\u6BD4\u5929\u8FD8\u5927\u3002")],sfx:[[3.9,"whoosh"]]},{id:"4-1",act:4,dur:7,size:"\u5927\u5168\u666F",mood:"ridge",desc:"\u82B1\u679C\u5C71\u3002\u5929\u7A79\u4E0A\u4E00\u76CF\u4E00\u76CF\u4EAE\u8D77\u706F\u706B\uFF1A\u5341\u4E07\u5929\u5175\u7684\u8230\u961F\u7ED3\u6210\u5929\u7F57\u5730\u7F51\uFF0C\u628A\u6574\u9897\u5C0F\u884C\u661F\u7F69\u5728\u5F53\u4E2D\u3002",lines:[ue(1.6,4.2,"","\u7389\u5E1D\u53D1\u4E86\u5341\u4E07\u5929\u5175\uFF0C\u5E03\u4E0B\u5341\u516B\u67B6\u5929\u7F57\u5730\u7F51\u3002")],sfx:[[.2,"gong"],[3.4,"beam"]]},{id:"4-2",act:4,dur:6.5,size:"\u4E2D\u666F",mood:"intel",intel:{...ep,name:"\u54EA\u5412",rank:"\u4E09\u575B\u6D77\u4F1A\u5927\u795E",text:"\u811A\u8E0F\u98CE\u706B\u8F6E\uFF0C\u624B\u6301\u706B\u5C16\u67AA\u3002\u770B\u7740\u662F\u4E2A\u5B69\u5B50\uFF0C\u6253\u8FC7\u7684\u4ED7\u6BD4\u4F60\u5403\u8FC7\u7684\u6843\u8FD8\u591A\u3002",level:4},desc:"\u3010\u5929\u5EAD\u6863\u6848\xB7\u54EA\u5412\u3011\u4E00\u5BF9\u98CE\u706B\u8F6E\u7834\u7A7A\u800C\u6765\u3002\u8F6E\u4E0A\u7ACB\u7740\u4E2A\u5B69\u5B50\uFF0C\u706B\u5C16\u67AA\u4E00\u6307\u3002",lines:[ue(1.4,4.4,"\u54EA\u5412","\u5996\u7334\uFF01\u4E09\u575B\u6D77\u4F1A\u5927\u795E\u54EA\u5412\uFF0C\u5949\u65E8\u62FF\u4F60\uFF01")],sfx:[[.1,"whoosh"],[.6,"fire"]]},{id:"4-3",act:4,dur:6.5,size:"\u73AF\u7ED5",mood:"battle",desc:"\u67AA\u68D2\u76F8\u4EA4\uFF0C\u706B\u661F\u5982\u96E8\u3002\u6597\u4E86\u4E09\u5341\u56DE\u5408\uFF0C\u609F\u7A7A\u4E00\u68D2\u626B\u4E2D\u98CE\u706B\u8F6E\uFF0C\u54EA\u5412\u6253\u7740\u65CB\u513F\u98DE\u51FA\u5929\u9645\u3002",lines:[ue(4.6,1.7,"\u609F\u7A7A","\u5C0F\u54E5\uFF0C\u56DE\u53BB\u518D\u957F\u51E0\u5E74\uFF01")],sfx:[[.6,"clang"],[1.5,"clang"],[2.4,"clang"],[3.2,"clang"],[3.9,"boom"]]},{id:"4-4",act:4,dur:7,size:"\u4EF0\u62CD",mood:"intel",intel:{...ep,name:"\u4E8C\u90CE\u795E",rank:"\u663E\u5723\u771F\u541B",text:"\u989D\u4E0A\u7B2C\u4E09\u53EA\u773C\uFF0C\u662F\u4E00\u53F0\u5168\u8C31\u626B\u63CF\u4EEA\u3002\u4E03\u5341\u4E8C\u822C\u53D8\u5316\uFF0C\u5728\u5B83\u9762\u524D\u90FD\u662F\u900F\u660E\u7684\u3002",level:5},desc:"\u3010\u5929\u5EAD\u6863\u6848\xB7\u4E8C\u90CE\u795E\u3011\u4E91\u5934\u4E0A\uFF0C\u4E00\u5458\u94F6\u7532\u795E\u5C06\u3002\u989D\u4E0A\u7684\u7B2C\u4E09\u53EA\u773C\u7F13\u7F13\u7741\u5F00\u3002",lines:[ue(1,1.8,"\u4E8C\u90CE\u795E","\u704C\u6C5F\u53E3\uFF0C\u6768\u622C\u3002"),ue(3.8,2.4,"\u4E8C\u90CE\u795E","\u7334\u5B50\uFF0C\u4F1A\u53D8\u5316\u4E48\uFF1F")],sfx:[[2.3,"beam"]]},{id:"4-5",act:4,dur:6,size:"\u4E2D\u666F",mood:"sneak",desc:"\u609F\u7A7A\u4E00\u6643\uFF0C\u4E0D\u89C1\u4E86\u3002\u5C71\u9876\u591A\u51FA\u4E00\u5EA7\u5C0F\u5C0F\u7684\u571F\u5730\u5E99\uFF1A\u95E8\u662F\u5634\uFF0C\u7A97\u662F\u773C\u3002\u53EA\u662F\u5C3E\u5DF4\u6CA1\u5904\u85CF\uFF0C\u7AD6\u5728\u5E99\u540E\uFF0C\u53D8\u4E86\u6839\u65D7\u6746\u3002",lines:[ue(.5,.9,"\u609F\u7A7A","\u53D8\uFF01"),ue(2.6,2.8,"","\u53EA\u662F\u5C3E\u5DF4\u6CA1\u5904\u85CF\uFF0C\u53D8\u4E86\u6839\u65D7\u6746\u3002")],sfx:[[1.3,"shimmer"]]},{id:"4-6",act:4,dur:7,size:"\u8FC7\u80A9",mood:"sneak",desc:"\u7B2C\u4E09\u53EA\u773C\u7684\u84DD\u5149\u626B\u8FC7\u5C0F\u5E99\uFF0C\u4ECE\u95E8\u626B\u5230\u5C4B\u810A\uFF0C\u505C\u5728\u65D7\u6746\u4E0A\u3002\u65D7\u6746\u5FC3\u865A\u5730\u6643\u4E86\u6643\u3002",lines:[ue(.6,2.8,"\u4E8C\u90CE\u795E","\u6211\u89C1\u8FC7\u7684\u5E99\uFF0C\u65D7\u6746\u90FD\u7ACB\u5728\u524D\u5934\u3002"),ue(4,2.4,"\u4E8C\u90CE\u795E","\u7AD6\u5728\u540E\u5934\u7684\u2014\u2014\u662F\u5C3E\u5DF4\u3002")],sfx:[[.9,"beam"]]},{id:"4-7",act:4,dur:7.5,size:"\u5168\u666F",mood:"battle",desc:"\u5C0F\u5E99\u70B8\u6210\u4E00\u56E2\u91D1\u5149\u3002\u609F\u7A7A\u8DC3\u51FA\uFF0C\u4E0E\u4E8C\u90CE\u795E\u6597\u5728\u4E00\u5904\uFF0C\u96BE\u5206\u9AD8\u4E0B\u3002\u9AD8\u5929\u4E4B\u4E0A\uFF0C\u4E00\u53EA\u767D\u5708\u60A0\u60A0\u843D\u4E0B\u3002",lines:[ue(4,3,"\u8001\u541B","\u8BA9\u4E00\u8BA9\u3002\u8001\u9053\u4E22\u4E2A\u5708\u5B50\u3002")],sfx:[[.8,"boom"],[1.9,"clang"],[2.8,"clang"],[3.7,"clang"]]},{id:"4-8",act:4,dur:5.5,size:"\u8FD1\u666F",mood:"comic",desc:"\u91D1\u521A\u7422\u6B63\u4E2D\u5929\u7075\u76D6\u3002\u609F\u7A7A\u773C\u5192\u91D1\u661F\uFF0C\u76F4\u633A\u633A\u5411\u540E\u5012\u53BB\u3002",lines:[ue(1.4,3.4,"","\u91D1\u521A\u7422\u3002\u592A\u4E0A\u8001\u541B\u7684\u5708\u5B50\uFF0C\u4E13\u6253\u806A\u660E\u7684\u8111\u888B\u3002")],sfx:[[.35,"bonk"]]},{id:"5-1",act:5,dur:7.5,size:"\u5168\u666F",mood:"trapped",desc:"\u65A9\u5996\u53F0\u3002\u609F\u7A7A\u88AB\u5149\u7D22\u7F1A\u5728\u67F1\u4E0A\u3002\u96F7\u5288\u4E0B\u6765\uFF0C\u706B\u70E7\u4E0A\u6765\u3002\u4ED6\u6253\u4E86\u4E2A\u5475\u6B20\u3002",lines:[ue(.6,2.6,"","\u5200\u780D\uFF0C\u65A7\u5241\uFF0C\u96F7\u5288\uFF0C\u706B\u70E7\u3002"),ue(4,3,"","\u4F24\u4E0D\u4E86\u4ED6\u4E00\u6839\u6BEB\u6BDB\u3002\u91D1\u4E39\uFF0C\u5DF2\u7ECF\u70BC\u8FDB\u4E86\u9AA8\u5934\u91CC\u3002")],sfx:[[1,"thunder"],[2.3,"thunder"],[3.4,"thunder"],[4,"fire"]]},{id:"5-2",act:5,dur:6.5,size:"\u5168\u666F",mood:"trapped",place:"\u516B\u5366\u7089",desc:"\u515C\u7387\u5BAB\u3002\u609F\u7A7A\u88AB\u4E22\u8FDB\u516B\u5366\u7089\u3002\u7089\u76D6\u5408\u62E2\uFF0C\u7089\u5E95\u8D77\u706B\u3002",lines:[ue(1.4,4.4,"\u8001\u541B","\u4EA4\u7ED9\u8001\u9053\u3002\u70BC\u4ED6\u4E03\u4E03\u56DB\u5341\u4E5D\u5929\uFF0C\u628A\u91D1\u4E39\u70BC\u51FA\u6765\u3002")],sfx:[[2.2,"bonk"],[2.6,"fire"]]},{id:"5-3",act:5,dur:7.5,size:"\u4FEF\u62CD",mood:"trapped",desc:"\u7089\u5185\u3002\u516B\u5366\u65B9\u4F4D\u5728\u811A\u4E0B\u7F13\u7F13\u65CB\u8F6C\uFF0C\u70C8\u706B\u56DB\u8D77\u3002\u609F\u7A7A\u4E00\u5934\u94BB\u8FDB\u300C\u5DFD\u300D\u4F4D\u3002",lines:[ue(.5,2.6,"","\u7089\u5206\u516B\u5366\u3002\u4ED6\u4E00\u5934\u94BB\u8FDB\u5DFD\u4F4D\u3002"),ue(3.8,3.2,"","\u5DFD\u662F\u98CE\u3002\u6709\u98CE\u7684\u5730\u65B9\uFF0C\u6CA1\u6709\u706B\uFF0C\u53EA\u6709\u70DF\u3002")],sfx:[[.3,"fire"]]},{id:"5-4",act:5,dur:7,size:"\u7279\u5199",mood:"trapped",desc:"\u70DF\u718F\u4E86\u56DB\u5341\u4E5D\u5929\u3002\u609F\u7A7A\u63C9\u7740\u773C\u775B\uFF0C\u653E\u4E0B\u624B\uFF1A\u77B3\u5B54\u70BC\u6210\u4E86\u91D1\u8272\u3002",lines:[ue(.4,2.6,"","\u53EA\u662F\u70DF\u592A\u5927\uFF0C\u718F\u4E86\u56DB\u5341\u4E5D\u5929\u3002"),ue(3.8,2.8,"","\u540E\u6765\uFF0C\u4EBA\u4EEC\u7BA1\u8FD9\u53CC\u773C\u775B\u53EB\uFF1A\u706B\u773C\u91D1\u775B\u3002")],sfx:[[3.5,"shimmer"]]},{id:"5-5",act:5,dur:6.5,size:"\u5168\u666F",mood:"battle",desc:"\u56DB\u5341\u4E5D\u5929\u6EE1\u3002\u7089\u76D6\u521A\u5F00\u4E00\u7EBF\uFF0C\u4E00\u9053\u91D1\u5149\u51B2\u5929\u800C\u8D77\u3002\u609F\u7A7A\u56DE\u8EAB\u4E00\u811A\uFF0C\u8E6C\u7FFB\u4E86\u516B\u5366\u7089\u3002",lines:[ue(3.6,2.4,"\u609F\u7A7A","\u8001\u5B98\u513F\uFF0C\u591A\u8C22\u4F60\u7684\u7089\u5B50\uFF01")],sfx:[[1.2,"boom"],[1.3,"whoosh"],[2.9,"boom"]]},{id:"5-6",act:5,dur:6.5,size:"\u5927\u8FDC\u666F",mood:"silence",desc:"\u51E0\u5757\u7089\u7816\u5E26\u7740\u4F59\u706B\uFF0C\u7A7F\u8FC7\u4E91\u6D77\uFF0C\u5760\u5411\u4E0B\u754C\u3002",lines:[ue(.6,3.2,"","\u51E0\u5757\u7089\u7816\u843D\u5230\u4E0B\u754C\uFF0C\u70E7\u6210\u4E86\u516B\u767E\u91CC\u706B\u7130\u5C71\u3002"),ue(4.4,1.5,"","\u90A3\u662F\u540E\u8BDD\u3002")],sfx:[[.3,"fire"]]},{id:"6-1",act:6,dur:6.5,size:"\u73AF\u7ED5",mood:"battle",desc:"\u609F\u7A7A\u6253\u51FA\u515C\u7387\u5BAB\u3002\u91D1\u7B8D\u68D2\u89C1\u98CE\u5C31\u957F\uFF0C\u6A2A\u626B\u8FC7\u53BB\uFF0C\u5929\u5175\u7684\u8230\u9635\u50CF\u9EA6\u5B50\u4E00\u6837\u5012\u4F0F\u3002",lines:[ue(2,3.2,"","\u8FD9\u4E00\u56DE\uFF0C\u6CA1\u4EBA\u62E6\u5F97\u4F4F\u4ED6\u3002")],sfx:[[1,"boom"],[2.5,"boom"],[3.9,"boom"]]},{id:"6-2",act:6,dur:6.5,size:"\u4EF0\u62CD",mood:"battle",desc:"\u5357\u5929\u95E8\u3002\u4E24\u6839\u64CE\u5929\u6731\u67F1\uFF0C\u88AB\u4ED6\u4E00\u68D2\u626B\u65AD\u4E00\u6839\u3002\u95E8\u697C\u6B6A\u4E86\u4E0B\u6765\u3002",lines:[ue(2.6,1.6,"\u609F\u7A7A","\u7687\u5E1D\u8F6E\u6D41\u505A\u2014\u2014"),ue(4.5,1.6,"\u609F\u7A7A","\u660E\u5E74\u5230\u6211\u5BB6\uFF01")],sfx:[[1.7,"boom"],[1.8,"clang"]]},{id:"6-3",act:6,dur:6.5,size:"\u4E2D\u666F",mood:"comic",desc:"\u51CC\u9704\u6BBF\u3002\u7389\u5E1D\u94BB\u5728\u5FA1\u6848\u5E95\u4E0B\uFF0C\u62B1\u7740\u819D\u76D6\u53D1\u6296\u3002\u6BBF\u5916\u706B\u5149\u51B2\u5929\u3002",lines:[ue(.8,4.4,"\u7389\u5E1D","\u5FEB\u2026\u2026\u5FEB\u53BB\u897F\u5929\uFF0C\u8BF7\u5982\u6765\uFF01")],sfx:[[2.6,"boom"]]},{id:"6-4",act:6,dur:8,size:"\u5927\u5168\u666F",mood:"lingshan",desc:"\u91D1\u5149\u81EA\u897F\u65B9\u94FA\u6765\u3002\u4E91\u6D77\u5C3D\u5934\uFF0C\u5982\u6765\u73B0\u8EAB\uFF0C\u5927\u5982\u5C71\u5CB3\u3002\u609F\u7A7A\u5728\u4F5B\u524D\u53EA\u662F\u4E00\u7C92\u5FAE\u5C18\uFF0C\u55D3\u95E8\u7167\u65E7\u4E0D\u5C0F\u3002",lines:[ue(1.8,2.4,"\u5982\u6765","\u4F60\u6709\u4F55\u80FD\uFF0C\u6562\u5360\u8FD9\u5929\u5BAB\uFF1F"),ue(4.8,2.8,"\u609F\u7A7A","\u4E03\u5341\u4E8C\u53D8\uFF0C\u7B4B\u6597\u5341\u4E07\u516B\u5343\u91CC\u3002\u5750\u4E0D\u5F97\u4E48\uFF1F")],sfx:[[.1,"bell"]]},{id:"6-5",act:6,dur:7.5,size:"\u8FC7\u80A9",mood:"lingshan",desc:"\u5982\u6765\u644A\u5F00\u53F3\u638C\u3002\u609F\u7A7A\u8E29\u7740\u4E91\uFF0C\u4F4E\u5934\u770B\u4E86\u770B\u90A3\u53EA\u624B\u638C\u3002",lines:[ue(.4,1.4,"\u5982\u6765","\u4E0E\u4F60\u6253\u4E2A\u8D4C\u3002"),ue(2.1,2.7,"\u5982\u6765","\u4E00\u7B4B\u6597\u7FFB\u5F97\u51FA\u6211\u8FD9\u638C\u5FC3\uFF0C\u5929\u5BAB\u8BA9\u4F60\u3002"),ue(5.3,1.9,"\u609F\u7A7A","\u8FD9\u5DF4\u638C\uFF0C\u4E0D\u5230\u4E00\u5C3A\u3002\u7B49\u7740\uFF01")],sfx:[[.3,"bell"]]},{id:"6-6",act:6,dur:5,size:"\u8DDF\u62CD",mood:"chase",desc:"\u609F\u7A7A\u4E00\u4E2A\u7B4B\u6597\u7FFB\u4E0A\u4E91\u5934\uFF0C\u661F\u5149\u88AB\u62C9\u6210\u4E07\u9053\u957F\u7EBF\u3002",lines:[ue(1.7,2.8,"","\u4E00\u4E2A\u7B4B\u6597\uFF0C\u5341\u4E07\u516B\u5343\u91CC\u3002")],sfx:[[.9,"whoosh"]]},{id:"6-7",act:6,dur:8,size:"\u5168\u666F",mood:"void",desc:"\u5929\u5C3D\u5934\u3002\u4E94\u6839\u91D1\u7EA2\u7684\u5DE8\u67F1\uFF0C\u6491\u7740\u4E00\u7247\u9752\u6C14\u3002\u609F\u7A7A\u62D4\u6839\u6BEB\u6BDB\u53D8\u4F5C\u7B14\uFF0C\u5728\u4E2D\u95F4\u90A3\u6839\u67F1\u5B50\u4E0A\u5199\u4E0B\u4E00\u884C\u5927\u5B57\uFF1A\u9F50\u5929\u5927\u5723\u5230\u6B64\u4E00\u6E38\u3002",lines:[ue(1.4,1.4,"\u609F\u7A7A","\u5230\u5934\u4E86\u3002"),ue(3.3,3.2,"\u609F\u7A7A","\u7559\u4E2A\u8BB0\u53F7\uFF0C\u514D\u5F97\u90A3\u548C\u5C1A\u8D56\u8D26\u3002")],sfx:[[3.4,"shimmer"]]},{id:"6-8",act:6,dur:7.5,size:"\u5927\u8FDC\u666F",mood:"lingshan",desc:"\u955C\u5934\u6025\u901F\u62C9\u8FDC\u3002\u67F1\u5B50\u539F\u6765\u662F\u624B\u6307\u3002\u90A3\u4E00\u884C\u5B57\uFF0C\u5199\u5728\u5982\u6765\u7684\u4E2D\u6307\u4E0A\u3002",lines:[ue(1.4,2,"","\u4ED6\u7FFB\u4E86\u5341\u4E07\u516B\u5343\u91CC\u3002"),ue(4.4,2.6,"","\u6CA1\u6709\u7FFB\u51FA\u4E00\u53EA\u624B\u638C\u3002")],sfx:[[1,"bell"]]},{id:"6-9",act:6,dur:6.5,size:"\u5168\u666F",mood:"chase",desc:"\u609F\u7A7A\u626D\u5934\u8981\u8D70\u3002\u5DE8\u638C\u4E00\u7FFB\uFF0C\u4E94\u6307\u5316\u4F5C\u91D1\u3001\u6728\u3001\u6C34\u3001\u706B\u3001\u571F\u4E94\u5EA7\u8FDE\u5C71\uFF0C\u538B\u4E86\u4E0B\u6765\u3002",lines:[ue(.3,1.5,"\u609F\u7A7A","\u4E0D\u7B97\uFF01\u518D\u6765\u2014\u2014"),ue(2.4,1.4,"\u5982\u6765","\u4E0B\u53BB\u5427\u3002")],sfx:[[1.6,"roar"],[4.3,"boom"]]},{id:"7-1",act:7,dur:8,size:"\u5927\u8FDC\u666F",mood:"grief",place:"\u4E94\u884C\u5C71",desc:"\u4E94\u884C\u5C71\u3002\u4E94\u5EA7\u5C71\u5CF0\u50CF\u4E94\u6839\u5E76\u62E2\u7684\u624B\u6307\u3002\u5C71\u9876\u8D34\u7740\u4E00\u9053\u91D1\u8272\u7684\u7B26\u3002\u5C71\u811A\u77F3\u7F1D\u91CC\uFF0C\u9732\u7740\u4E00\u9897\u7334\u5934\uFF0C\u4E00\u53EA\u624B\u3002",lines:[ue(4.2,3.2,"","\u5C71\u9876\u4E00\u9053\u7B26\uFF0C\u516D\u4E2A\u5B57\uFF0C\u6BD4\u5C71\u8FD8\u91CD\u3002")],sfx:[[.3,"bell"]]},{id:"7-2",act:7,dur:9.5,size:"\u7279\u5199",mood:"grief",desc:"\u6625\u53BB\u79CB\u6765\u3002\u96EA\u843D\u5728\u4ED6\u5934\u4E0A\uFF0C\u5316\u4E86\uFF1B\u8349\u4ECE\u4ED6\u5934\u9876\u957F\u51FA\u6765\uFF0C\u5F00\u4E86\u4E00\u6735\u82B1\u3002\u4ED6\u4E00\u76F4\u4EF0\u7740\u8138\u3002",lines:[ue(.8,2.2,"","\u5929\u5BAB\uFF0C\u4ED6\u95F9\u8FC7\u4E86\u3002"),ue(4.4,4,"","\u53EF\u4E00\u62AC\u5934\uFF0C\u5929\u7A7A\u8FD8\u5728\u90A3\u91CC\u3002\u4E00\u9897\u661F\u4E5F\u6CA1\u5C11\u3002")]},{id:"7-3",act:7,dur:8.5,size:"\u4E2D\u666F",mood:"home",desc:"\u7B2C\u4E94\u767E\u4E2A\u5E74\u5934\u3002\u4E00\u70B9\u6696\u9EC4\u7684\u5149\u4ECE\u5929\u8FB9\u98D8\u6765\uFF1A\u4E00\u53EA\u5C0F\u5C0F\u7684\u7985\u8231\uFF0C\u91CC\u9762\u5750\u7740\u4E2A\u548C\u5C1A\u3002",lines:[ue(3.2,2.4,"\u5510\u50E7","\u4F60\u5C31\u662F\u90A3\u53EA\u2026\u2026\u95F9\u8FC7\u5929\u7684\u7334\u5B50\uFF1F"),ue(6.2,.9,"\u609F\u7A7A","\u5E08\u7236\u3002"),ue(7.2,1.2,"\u609F\u7A7A","\u4F60\u600E\u4E48\u624D\u6765\u3002")]},{id:"7-4",act:7,dur:6.5,size:"\u5168\u666F",mood:"rise",desc:"\u548C\u5C1A\u63ED\u4E0B\u5C71\u9876\u7684\u7B26\u3002\u4E94\u884C\u5C71\u81EA\u5185\u800C\u5916\u88C2\u5F00\uFF0C\u91D1\u5149\u8FF8\u5C04\u3002",lines:[ue(.4,2,"","\u516D\u4E2A\u5B57\uFF0C\u63ED\u4E86\u4E0B\u6765\u3002")],sfx:[[1.2,"shimmer"],[3.5,"boom"],[3.7,"whoosh"]]},{id:"7-5",act:7,dur:12,size:"\u5927\u8FDC\u666F",mood:"home",end:!0,endAt:8.2,desc:"\u7B4B\u6597\u4E91\u6258\u7740\u609F\u7A7A\uFF0C\u62A4\u7740\u90A3\u53EA\u5C0F\u5C0F\u7684\u7985\u8231\uFF0C\u98DE\u8FDB\u661F\u6D77\u6DF1\u5904\u3002",lines:[ue(1.2,2.2,"","\u524D\u5934\uFF0C\u5341\u4E07\u516B\u5343\u91CC\u3002"),ue(4,3.4,"","\u8FD9\u4E00\u56DE\uFF0C\u4ED6\u966A\u4E00\u4E2A\u4EBA\uFF0C\u4E00\u6B65\u4E00\u6B65\u8D70\u3002")]}],{TOTAL:Tn,shotAt:Ps}=jf(Mr,ii),a_=ii.findIndex(i=>i.id==="5-5");ii.forEach((i,e)=>{i.gold=e>=a_});var tp=()=>Qf({TITLE:r_,SUBTITLE:o_,FORM:"\u4E00\u51FA\u516B\u573A\uFF08\u5E8F\u5E55\u3001\u516D\u5E55\u3001\u5C3E\u58F0\uFF09",CAST:qh,ACTS:Mr,SHOTS:ii,TOTAL:Tn});var se=(i,e,t,n)=>z(i.x+e,i.y+t,i.z+n),Sr=(i,e,t,n)=>z((1-n)*(1-n)*i.x+2*(1-n)*n*e.x+n*n*t.x,(1-n)*(1-n)*i.y+2*(1-n)*n*e.y+n*n*t.y,(1-n)*(1-n)*i.z+2*(1-n)*n*e.z+n*n*t.z);function yi(i,e,t){if(t<=0)return i;if(t>=1)return e;let n={};for(let s of["armL","armR","legL","legR","head","torso"]){let r=i[s]||(s[0]==="a"?[.05,.18,.25]:s[0]==="l"?[0,.06,0,0]:[0,0,0]),o=e[s]||(s[0]==="a"?[.05,.18,.25]:s[0]==="l"?[0,.06,0,0]:[0,0,0]);n[s]=[0,1,2,3].map(a=>Do(r[a]||0,o[a]||0,t))}return n.staff=t<.5?i.staff:e.staff,n}function np(i,e,t,n){let s={flash:0,flashColor:"#ffffff",fov:42,bloom:.8},r=new F,o=0,a=null,c={W:i,out:s,only(...l){for(let u of l)i.groups[u].visible=!0},cam(l,u,f=42,d=0){e.position.copy(l),e.up.set(0,1,0),e.lookAt(u),d&&e.rotateZ(d),s.fov=f},shake(l){l<=0||(e.position.x+=(Math.sin(o*37.1)+Math.sin(o*23.3))*.12*l,e.position.y+=(Math.sin(o*41.7)+Math.sin(o*19.9))*.12*l,e.rotateZ(Math.sin(o*29.3)*.006*l))},look(l={}){let u={...n,...l},f=typeof u.neb=="string"?t[u.neb]:u.neb,d=i.sky.material.uniforms;d.uA.value.set(f[0]),d.uB.value.set(f[1]),d.uK.value=u.nebK??f[2],i.stars.material.uniforms.uFade.value=u.stars,i.key.color.set(u.key[0]),i.key.intensity=u.key[1]*.8,i.rim.color.set(u.rim[0]),i.rim.intensity=u.rim[1],i.hemi.intensity=u.hemi,s.bloom=u.bloom,a=u.keyDir||null},flash(l,u="#ffffff"){l>s.flash&&(s.flash=l,s.flashColor=u)},speed(l,u,f=50,d="#cfe0ff",p=320){let g=i.groups.speed;g.visible=u>.01;let M=g.material.uniforms;M.uAlpha.value=u,M.uLen.value=f,M.uColor.value.set(d),M.uSpeed.value=p,c._speedDir=l},put(l,u,f=0,d){let p=l.g||l;return p.position.copy(u),p.rotation.set(0,f,0),d!==void 0&&p.scale.setScalar(d),p.visible=!0,p},wl(l,u,f){return i.wk.g.updateMatrixWorld(!0),i.wk.g.localToWorld(z(l,u,f))},onCloud(l,u,f,d,p=0){c.put(i.wk,l,u),i.wk.pose(f,d),c.put(i.cloud,se(l,0,-1.02,0),u),i.cloud.st.trail=p},light(l,u,f,d){l.position.copy(u),l.color.set(f),l.intensity=d},face(l,u){(l.g||l).lookAt(u)}};return{c,out:s,begin(l){o=l,s.flash=0},finish(){let l=e.quaternion,u=z(1,0,0).applyQuaternion(l),f=z(0,1,0).applyQuaternion(l),d=z(0,0,1).applyQuaternion(l),p=a||u.clone().multiplyScalar(.55).addScaledVector(f,.7).addScaledVector(d,.6);i.key.target.position.copy(e.position).addScaledVector(d,-50),i.key.position.copy(i.key.target.position).addScaledVector(p,100),i.rim.target.position.copy(i.key.target.position),i.rim.position.copy(i.rim.target.position).addScaledVector(u,-55).addScaledVector(f,35).addScaledVector(d,-100),i.stars.position.copy(e.position),i.sky.position.copy(e.position);let g=i.groups.speed;g.visible&&(g.position.copy(e.position),g.lookAt(r.copy(e.position).sub(c._speedDir))),i.tick(o)}}}var{STB:rs,GAR:l_,FE:c_,TU:Is,AL:h_}=Cs,Ls=i=>(e,t,n)=>se(i,e,t,n),dt=Ls(Cf),rn=Ls(Rs),cn=Ls(l_),dc=Ls(c_),Vn=Ls(Is),Bi=Ls(h_),Wn=Ls(hc),Yh=z(0,-300,0),os=(i,e)=>Math.atan2(e.x-i.x,e.z-i.z),ip={staff:null},u_={void:["#1a2a6c","#4a1d6a",.5],dawn:["#1c5a6a","#b0507a",.7],sea:["#06344a","#0a6a6a",.9],heaven:["#27408f","#d9a04a",.8],peach:["#7a2a5a","#e08a70",.8],war:["#5a1a14","#3a1d5a",.6],storm:["#141a3a","#3a2a5a",.5],fire:["#7a1a05","#e0701a",.8],dark:["#000000","#000000",0],chase:["#1b2f7a","#6a3fb0",.8],gold:["#a8701a","#e2b657",.95],edge:["#0a4a3a","#1a6a7a",.75],stone:["#1a2233","#3a2a4a",.45],home:["#124a5a","#a8701a",.8]},d_={neb:"void",nebK:null,stars:.9,key:["#fff1dc",2.4],rim:["#ffb060",1.5],hemi:.4,bloom:.65},at={dawn:{neb:"dawn",key:["#fff1dc",2.3],rim:["#5ad8c0",1.5]},sea:{neb:"sea",stars:.12,key:["#bfe8ff",1.9],rim:["#3ad0c0",1.7],hemi:.55},heaven:{neb:"heaven",stars:.5,key:["#fff4dc",2.5],rim:["#ffc060",1.6],hemi:.6,bloom:.7},peach:{neb:"peach",stars:.4,key:["#fff0e0",2.4],rim:["#ff9ab0",1.5],hemi:.6},war:{neb:"war",stars:.8,key:["#ffe9d0",2.3],rim:["#ff5a2a",1.8]},storm:{neb:"storm",stars:.3,key:["#cfd8ff",1.8],rim:["#6a8aff",1.6],hemi:.35},gold:{neb:"gold",stars:.25,key:["#ffe2a8",2.2],rim:["#ffb040",2.4],hemi:.6,bloom:.8}},Zh={armL:[1.15,.3,1.1],armR:[1.15,.3,1.1],legL:[1.5,.15,1.5],legR:[1.5,.15,1.5]},Oo=(i,e)=>({armL:[1.2,.4,.6],armR:[1.4,.2,.5],legL:[.3,.3,.4],legR:[-.3,.3,.2],torso:[.15,0,0],staff:{pos:[-.2,.95,.75],rot:[.5,0,i*e*1.25],len:1.15}});function $h(i,e){let t=np(i,e,u_,d_),{c:n,out:s,finish:r}=t,o=new Hn,a=new F(1,0,0),c=new F(0,1,0),l=i.fx,u=0;Object.assign(n,{god(h,E,x,y,A,D){let I=n.put(h,E,x,D);return h.pose(y,A),I},lie(h,E,x,y){let A=i.wk.g;A.visible=!0,A.position.copy(h),A.quaternion.setFromAxisAngle(c,E).multiply(o.setFromAxisAngle(a,-Math.PI/2)),i.wk.pose(x,y)},big(h){i.wk.g.scale.setScalar(h),i.cloud.g.scale.setScalar(h),i.cloud.g.position.y=i.wk.g.position.y-1.02*h}});let f=(h,E)=>{i.groups.fleet.visible=!0,i.fleet.set((x,y)=>x<h?E(x,y):!1)},d=(h,E=1)=>f(320,(x,y)=>{if(x/320>=E)return!1;let A=Ln(x),D=Ln(x+50),I=Ln(x+99),U=-.25+1.2*A,H=D*lt+h*.015,O=440+I*150,Z=Math.sqrt(Math.max(0,1-U*U));y.position.set(Z*Math.cos(H)*O,Yh.y+U*O,Z*Math.sin(H)*O),y.lookAt(Yh),y.scale.setScalar(4+I*3)}),p=(h=1)=>{n.put(i.net,Yh,0,432),i.net.st.on=h},g=(h=1)=>{n.put(i.banner,dt(-3.6,0,-2.2),.35),i.banner.st.unfurl=h},M=h=>f(12,(E,x)=>{let y=E%2?1:-1,A=E>>1;x.position.set(Rs.x+25*y,Rs.y+7+Math.sin(h*1.2+E)*.4,Rs.z-30+A*18),x.rotation.y=-y*Math.PI/2,x.scale.setScalar(1.6)}),v=(h,E,x,y=0)=>{i.groups.horses.visible=!0,i.horses.set((A,D)=>{let I=Ln(A),U=Ln(A+50),H=(A===0?36:30+I*22)+y*(40+U*110),O=A===0?-h*x:A*2.399-h*x*(.8+I*.4),Z=A===0?Math.sin(h*6)*.5:(U-.5)*12+Math.sin(h*6+A)*.5;D.position.set(E.x+Math.cos(O)*H,E.y+Z+y*(I-.3)*40,E.z+Math.sin(O)*H),D.rotation.set(Math.sin(h*8+A)*.1,Math.atan2(Math.sin(O),-Math.cos(O)),0),D.scale.setScalar(1.5)})},m=(h,E)=>{i.groups.fairies.visible=!0,i.fairies.st.frozen=E,i.fairies.list.forEach((x,y)=>{let A=1-sn(Oe(h,.2+y*.12,1.8+y*.12));x.position.copy(cn(-7.5+y*2.5,9.6+(E?0:Math.sin(h*2+y)*.25)+A*18,15-Math.abs(y-3)*.9)),x.rotation.set(0,Math.PI-(3-y)*.12,0)})},S=(h,E,x,y=1)=>{let A=E.filter(D=>D<=h).pop();return A===void 0?0:(l.red[0].set((h-A)/.55,x,5*y,.22),n.flash(ct(h,A,A+.25,.06)*.25,"#ffd9a0"),ct(h,A,A+.3,.06))},C=h=>{n.put(i.wk,hc,0),i.wk.st.wind=0,i.wk.st.eye=.6,i.wk.pose({armL:[.1,.2,.2],armR:[1.25,.3,.35],legL:[0,.05,0],legR:[0,.05,0],head:[-.3,0,0],...h}),i.wk.g.updateMatrixWorld(!0)},T=(h,E)=>{let x=n.put(i.sprout,i.wk.head.localToWorld(z(.06,.55,.02)));i.wk.head.getWorldQuaternion(x.quaternion),x.scale.setScalar(.01+1.3*h),i.sprout.flower.scale.setScalar(Math.max(.001,E))},P=()=>{let h=n.put(i.seal,uc);return h.rotation.x=-.17,h},w=()=>{i.hand.g.updateMatrixWorld(!0);let h=i.graf.matrixWorld;return{C:z().setFromMatrixPosition(h),U:z(0,1,0).transformDirection(h),N:z(0,0,1).transformDirection(h)}},_={"0-1"(h,E){n.look(at.dawn),n.only("huaguo"),n.put(i.egg,dt(0,1.7,0)),n.cam(Re(z(300,210,820),z(220,150,640),Ze(E)),z(80,-170,0),40)},"0-2"(h,E){let x=Oe(h,.6,4.3),y=4.4,A=dt(0,1.7,0);if(n.look(at.dawn),n.only("huaguo"),h<y){let U=x*x*.05;n.put(i.egg,se(A,Math.sin(h*53)*U,Math.sin(h*41)*U,0)),i.egg.st.crack=x}else n.put(i.wk,dt(0,.55,0),.3),i.wk.pose(je.hug);n.light(i.pl1,se(A,0,.5,2.5),"#ffd070",30*x*x*(h<y?1:Math.max(0,1-(h-y)))),l.shards.set((h-y)/4,A,16,.45),l.gold.set((h-y)/1.4,A,9,.3);let D=l.shell,I=Oe(h,y,y+1.2);D.visible=h>y&&I<1,D.position.copy(A),D.scale.setScalar(1+14*sn(I)),D.material.uniforms.uAlpha.value=1-I,n.flash(h>y?1-Oe(h,y+.05,y+.9):0,"#ffe9b0"),n.cam(Re(dt(7,2.4,11.5),dt(4.6,1.9,7.6),Ze(E)),A,38),n.shake(x*x*.35+ct(h,y,y+.8,.1)*.9)},"0-3"(h,E){n.look(at.dawn),n.only("huaguo");let x=tt(h,.3,1.4),y=tt(h,2,2.9),A=tt(h,2.7,3.4),D={armL:[2.9,.6,.2],armR:[2.9,.6,.2],legL:[.05,.2,0],legR:[-.05,.2,0],head:[-.3,0,0],torso:[-.15,0,0]},I={...je.bare,head:[-.75,0,0],torso:[-.1,0,0]};n.put(i.wk,dt(0,.55+.35*x,0),.3),i.wk.pose(yi(yi(je.hug,D,x),I,y)),i.wk.st.eye=A,l.shards.set(.4+h*.02,dt(0,1.7,0),16,.45);let U=2600*sn(Oe(h,3.2,4.4));i.wk.g.updateMatrixWorld(!0),l.eyes.forEach((H,O)=>{let Z=O?1:-1,V=i.wk.head.localToWorld(z(.105*Z,.27,.36)),Q=i.wk.head.localToWorld(z(.105*Z,.27,10)).sub(V);H.visible=U>1,H.position.copy(V),ti(H,Q),H.scale.set(.045,Math.max(U,.01),.045)}),n.light(i.pl1,n.wl(0,1.6,1.2),"#ffc93a",6*A),n.flash(ct(h,3.2,3.8,.15)*.35,"#ffd070"),n.cam(Re(dt(-3.4,.9,6.6),dt(-5,.2,9),Ze(E)),Re(dt(0,1.5,0),dt(.6,5.5,2.5),tt(h,2.8,5)),42)},"0-4"(h,E){n.look(at.heaven),n.only("heaven"),M(h);let x=h>1.4&&h<4||h>4.4&&h<6.2;n.god(i.jade,rn(0,14,-66),0,Zh,{head:[.12+(x?.05*Math.sin(h*8):0),0,0]},5);let y=ct(h,.3,4.8,.8);l.eyes.forEach((A,D)=>{A.visible=y>0,A.position.copy(rn(-92-D*6+h*4,-80,-14+h*5)),A.rotation.set(0,0,-.05),A.scale.set(1.3*y,2600,1.3*y)}),n.cam(Re(rn(-15,7,58),rn(-10,8.5,40),Ze(E)),rn(8,20,-60),44)},"1-1"(h,E){n.look(at.sea),n.only("sea"),n.put(i.pin,ss);let x=Re(z(70,210,300),z(12,44,84),bs(E));n.onCloud(x,Math.PI+.28,je.fly,ip,7),n.speed(z(.25,-.5,-.83).normalize(),.35*(1-E),60,"#9fe9ff",200),n.cam(se(x,5.5,3,11.5),se(x,-3,-3.5,-40),50),n.shake(.15)},"1-2"(h,E){n.look(at.sea),n.only("sea"),n.put(i.pin,ss),n.put(i.dragon,z(-14,26+Math.sin(h*.8)*.6,30),.9,1.6),i.dragon.st.eye=h>3.2&&h<6.1?1+.7*Math.sin(h*14):1;let x=z(17,27.6,60);n.onCloud(x,os(x,z(10,0,49)),je.akimbo,{staff:null,head:[-.05,Math.sin(h*1.3)*.15,0]}),n.cam(Re(z(25,29.8,73),z(23,29.2,69.5),Ze(E)),z(11.5,27.2,53),40)},"1-3"(h,E){n.look({...at.sea,rim:["#ffc84a",1.2]}),n.only("sea"),n.put(i.pin,ss);let x=tt(h,1.8,4.6);i.pin.st.glow=.15+1.5*x;let y=Re(z(34,50,70),z(15,46,-30),Ze(E));n.onCloud(y,os(y,ss),je.fly,ip,3),n.light(i.pl1,se(ss,0,50,14),"#ffc84a",500*x),n.cam(Re(z(74,12,96),z(56,9,66),Ze(E)),z(-34,112,-60),52)},"1-4"(h,E){n.look({...at.sea,rim:["#ffc84a",1.6]}),n.only("sea");let x=z(0,30,-53.4),y=tt(h,1.7,4.6),A=h>=4.6,D={armL:[1.4,-.15,.3],armR:[1.4,-.15,.3],torso:[.12,0,0],legL:[.3,.15,.5],legR:[-.2,.15,.2],head:[-.5*(1-y),0,0]},I={armL:[.2,.3,.5],armR:[1.5,.1,.25],legL:[.1,.2,.1],legR:[-.15,.2,0],head:[-.15,0,0],staff:{pos:[-.5,.8,.62],rot:[0,0,0]}};n.onCloud(x,Math.PI,A?I:yi(D,{...I,staff:null},tt(h,3.6,4.6)));let U=n.wl(-.5,.8,.62);if(!A){let H=Math.pow(.01,y),O=Ze(y);n.put(i.pin,Re(ss,se(U,0,-1.3,0),O*O),0,H),i.pin.st.glow=1.6}l.gold.set((h-4.6)/1,U,5,.1),n.flash(ct(h,4.5,5.1,.12)*.5,"#ffd070"),n.light(i.pl1,se(x,0,2,3),"#ffc84a",40),n.cam(Re(z(15,34,-40),z(8,31.6,-45),Ze(E)),Re(z(-2,48,-62),se(x,-.4,.8,-.5),tt(h,.8,2.8)),46)},"1-5"(h,E){n.look({...at.sea,rim:["#ffc84a",1.5]}),n.only("sea");let x=8.195,y=Math.min(Math.max(h-2,0),.6),A=h<2?x*h:x*(2+y-y*y/1.2),D=tt(h,2,2.6);n.onCloud(z(0,30,-50),0,{armL:[.3,.5,.6],armR:[1.35,.15,.3],legL:[.15,.25,.2],legR:[-.2,.25,.1],staff:{pos:[-.5,.85,.62],rot:[0,0,A],len:1.15}});let I=n.wl(-.5,.85,.62);l.ripples.forEach((U,H)=>{let O=(h*.8+H/3)%1;U.visible=D<1,U.position.copy(I),U.scale.setScalar(1.6+O*7),U.material.color.copy(Tt("#8fe9ff",1.6*(1-O)*(1-D)))}),n.cam(Re(z(2.6,31,-43),z(1.9,30.8,-44.2),Ze(E)),z(-.3,30.75,-50),38)},"1-6"(h,E){n.look(at.sea),n.only("sea"),i.sea.towers.rotation.z=Math.sin(h*7)*.035,i.sea.towers.rotation.x=Math.sin(h*5.3)*.025;let x=n.put(i.dragon,z(-14,26+Math.sin(h*6)*1.2,30),.9,1.6);x.rotation.z=Math.sin(h*5)*.16,i.dragon.st.eye=1+.8*Math.sin(h*20);let y=Sr(z(18,30,56),z(40,60,40),z(150,250,-160),In(Oe(h,1.6,6)));h<2.2?n.onCloud(y,2.6,je.akimbo,{head:[0,-.5,0]}):n.onCloud(y,os(z(18,0,56),z(150,0,-160)),je.fly,null,8),l.blue.set(h*.55%1,ss,240,2.6),n.cam(z(64,20,122),Re(z(0,36,-20),y,.3*Oe(h,2,6)),52),n.shake(.55)},"2-1"(h,E){n.look(at.heaven),n.only("heaven"),f(24,(y,A)=>{let D=y%2?1:-1,I=y>>1;A.position.set(58*D,34+Math.sin(h+y)*.8,60+I*24),A.rotation.y=-D*Math.PI/2,A.scale.setScalar(3)});let x=Re(z(16,-6,330),z(5,34,74),Ze(E));n.onCloud(x,Math.PI,je.akimbo,{head:[-.3,Math.sin(h*1.1)*.5,0]},2),n.put(i.holo,se(x,-2.6,1.3,-5.5)),i.holo.st.on=.9,n.cam(Re(z(-90,16,430),z(-56,30,300),Ze(E)),z(34,74,0),46)},"2-2"(h,E){n.look(at.heaven),n.only("heaven"),M(h);let x=h>.8&&h<3.4||h>4&&h<6;n.god(i.jade,rn(0,14,-66),0,Zh,{head:[.1+(x?.05*Math.sin(h*8):0),0,0],armR:h>4?[1.5,.2,.5]:Zh.armR},5),n.put(i.wk,rn(0,.9,6),Math.PI),i.wk.pose(je.akimbo,{head:[-.25,Math.sin(h*1.6)*.9,0]}),n.cam(Re(rn(3.2,2.4,13.5),rn(2.5,2.2,12),Ze(E)),rn(-1,13,-60),44)},"2-3"(h,E){n.look(at.heaven),n.only("heaven","stable");let x=se(rs,0,8,-66),y=-h*.75,A=(U,H,O)=>z(x.x+Math.cos(U)*H,x.y+O,x.z+Math.sin(U)*H);v(h,x,.75);let D=A(y,36,Math.sin(h*6)*.5),I=n.put(i.wk,se(D,0,1.15,0),Math.atan2(Math.sin(y),-Math.cos(y)));i.wk.pose({legL:[.95,.55,1.3],legR:[.95,.55,1.3],armL:[2.7+Math.sin(h*9)*.2,.5,.3],armR:[1.2,.2,.5],head:[-.2,0,0],torso:[Math.sin(h*8)*.1,0,0]}),I.updateMatrixWorld(!0),n.cam(A(y+.42,23,2.2),se(D,0,1.6,0),50)},"2-4"(h,E){n.look(at.heaven),n.only("heaven","stable");let x=se(rs,0,8,-66);i.groups.horses.visible=!0,i.horses.set((U,H)=>{if(H.scale.setScalar(1.5),U===0)return H.position.copy(se(x,0,Math.sin(h*1.4)*.12,0)),H.rotation.set(0,Math.PI/2,Math.sin(h*1.9)*.03),!0;let O=Ln(U),Z=Ln(U+50),V=U*2.399+h*.04,Q=24+O*30;return H.position.set(x.x+Math.cos(V)*Q,x.y+(Z-.5)*10-2,x.z+Math.sin(V)*Q-12),H.rotation.y=V*3,H.position.z<x.z-4});let y=h>3&&h<4.1||h>5.7&&h<7.2;f(1,(U,H)=>{H.position.copy(se(x,5.6,1.3+Math.sin(h*(y?16:2))*(y?.12:.2),3.2)),H.lookAt(se(x,-.3,1.3,2.4)),H.scale.setScalar(.9)});let A=tt(h,2.5,3),D=Oe(h,5.6,6),I=Math.sin(h*6)*.28*(1-D);n.onCloud(se(x,-.2,.55,2.5),2.5,{armL:[.1,.3,.4],armR:[1.25+I,.1,.55],legL:[.05,.15,0],legR:[-.05,.15,0],head:[0,-.9*A,0],torso:[0,-.15*A,0]}),n.cam(Re(se(x,3.4,1.9,9.4),se(x,2.7,1.7,8),Ze(E)),se(x,1.6,1.2,2.2),38)},"2-5"(h,E){n.look({...at.heaven,rim:["#ff5a2a",2]}),n.only("heaven","stable");let x=se(rs,0,8,-66),y=2.95;v(h,x,.2+2*Oe(h,y,y+.5),sn(Oe(h,y,5.5)));let A=sn(Oe(h,2.4,y)),D=.12+1.95*A,I=-1;n.onCloud(se(rs,0,5,4.5),0,{armL:[.2,.9,1.5],armR:[1.9,.2,.4],legL:[.1,.3,.1],legR:[-.1,.3,0],head:[-.2*A,0,Math.sin(h*40)*.03*Oe(h,.3,2.4)],staff:h>2.2?{pos:[-.5,.8+Math.cos(I)*1.3*D,.45+Math.sin(I)*1.3*D],rot:[I,0,0],len:D}:null}),i.stable.st.fall=In(Oe(h,y,4.6)),l.red[0].set((h-y)/1,se(rs,0,8.4,.8),9,.4),l.gold.set((h-2.3)/.8,n.wl(-.3,1.3,.1),2,.06),n.flash(ct(h,y,y+.4,.08)*.6,"#ffb060"),n.cam(Re(se(rs,3.2,6,18.5),se(rs,2.4,6.2,16.5),Ze(E)),se(rs,0,7,3),42),n.shake(Oe(h,.4,2.4)*.12+ct(h,y,y+.6,.1)*.9)},"2-6"(h,E){n.look(at.dawn),n.only("huaguo"),g(sn(Oe(h,1.2,2.8))),n.put(i.wk,dt(1.8,.9,1.2),.45),i.wk.pose(je.akimbo,{head:[-.2,.5*tt(h,3.8,4.6),0]}),n.cam(Re(dt(8.5,.8,12.5),dt(6.4,.5,9.8),Ze(E)),dt(-1.2,6,-1),46)},"3-1"(h,E){n.look(at.peach),n.only("heaven","garden");let x=Math.sin(h*5);n.put(i.wk,cn(0,.9+Math.abs(x)*.08,74-20*Ze(E)),Math.PI),i.wk.pose({armL:[-.5,.3,.9],armR:[-.5,.3,.9],legL:[x*.4,.1,.2],legR:[-x*.4,.1,.2],head:[-.3,Math.sin(h*.9)*.6,0]}),n.cam(Re(cn(40,26,112),cn(26,18,92),Ze(E)),cn(0,9,10),44)},"3-2"(h,E){n.look(at.peach),n.only("heaven","garden");let x=Math.max(0,Math.sin(h*4.2));n.lie(cn(7,12.3,.1),-Math.PI/2,je.lie,{armL:[1.5+.35*x,.15,2.2+.25*x],legR:[.45,-.25,1.1+Math.sin(h*2.4)*.25]}),n.put(i.peach,n.wl(.2,1.08,.44+.1*x));let y=n.wl(.1,1.1,.5);i.pits.forEach((A,D)=>{let I=h-(.9+D*1.25);I<0||(A.g.visible=!0,A.g.position.set(y.x-I*2.2,y.y+I*2.4-I*I*.4,y.z+1+I*1.6),A.g.rotation.set(I*6,I*4,0),A.g.scale.setScalar(1.6))}),n.cam(Re(cn(10.8,13.9,7.6),cn(9.8,13.5,6.2),Ze(E)),cn(7.5,12.6,0),38)},"3-3"(h,E){n.look(at.peach),n.only("heaven","garden"),m(h,0),n.put(i.wk,cn(7,12.4,.1),0),i.wk.pose(je.sit,{staff:null,head:[.25,-.45,0],armR:h>4.2&&h<5.8?[1.2,.3,1.9]:[.55,.3,1.2]}),n.cam(Re(cn(1,17.5,36),cn(1.5,15.5,31),Ze(E)),cn(2,10.6,4),44)},"3-4"(h,E){n.look(at.peach),n.only("heaven","garden");let x=h>1;m(x?11:h+10,x?sn(Oe(h,1,1.35)):0);let y=Math.max(0,h-2.7);n.put(i.wk,cn(7,12.4+y*y*9,.1-y*3),0),i.wk.pose(y>0?je.up:{...je.sit,armR:[1.3,.05,.15],head:[.2,-.35,0]},{staff:null,flip:y*7}),l.gold.set((h-1)/.9,cn(0,10,14.5),11,.25),n.flash(ct(h,1,1.45,.1)*.45,"#ffd070"),n.cam(cn(9.2,14.2,-3.6),cn(1,10.2,13),48)},"3-5"(h,E){n.look({...at.peach,neb:"heaven"}),n.only("heaven","feast");let x=Math.sin(h*1.5)*.2,y=ct(h,4.4,4.9,.12),A=.5+.5*Math.sin(h*1.1),D=n.put(i.wk,dc(-3,3.83+y*.25,6),-.6);D.rotation.z=x,i.wk.pose(je.sit,{staff:null,armL:[1.5+.5*A,.1,1.3],armR:[1.5+.5*A,.1,1.3],head:[-.35*A+.2*y,0,x*.5]});let I=n.put(i.jar,n.wl(0,.5+.5*A,.66));I.quaternion.copy(D.quaternion),I.rotateX(-1.1*A-.2),I.scale.setScalar(.55),n.cam(Re(dc(-8.5,5.8,12.5),dc(-7,5.3,10.6),Ze(E)),dc(-2.9,4.8,6),42)},"3-6"(h,E){n.look({...at.heaven,neb:"storm",key:["#ffe2c0",2]}),n.only("heaven","tushita"),i.tushita.st.fire=.3;let x=n.put(i.wk,Vn(8.6,.47,7.2),.15);i.wk.pose(je.sit,{staff:null,head:[-.62,0,0],armL:[.5,.3,1.2],armR:[2.6,.1,.6],torso:[-.12,0,Math.sin(h*1.3)*.06]});let y=n.put(i.gourd,n.wl(-.12,2.85,.42));y.quaternion.copy(x.quaternion),y.rotateZ(Math.PI-.12),i.gourd.st.pour=h>.6?1:0,n.light(i.pl1,n.wl(0,1.2,1),"#ffd070",6+4*Math.sin(h*9)),n.cam(Re(Vn(13.6,2.6,16.5),Vn(11.6,2.1,13),Ze(E)),Vn(8.4,1.7,6.5),40)},"3-7"(h,E){n.look({...at.heaven,neb:"storm",key:["#ffe2c0",2]}),n.only("heaven","tushita"),i.tushita.st.fire=.3;let x=In(Oe(h,3.9,5.5)),y=Vn(8.6+x*60,.92+x*30,7.2-x*50);h<3.9?(n.put(i.wk,y,.15),i.wk.pose({armL:[.1,.3,.4],armR:[2.75+Math.sin(h*15)*.1,.45,2.3],legL:[.05,.15,0],legR:[-.05,.15,0],head:[.25,Math.sin(h*2.2)*.7,0]})):n.onCloud(y,os(z(),z(60,0,-50)),je.fly,null,9),n.cam(Re(Vn(11.4,1.9,11.6),Vn(10.8,1.75,10.6),Ze(E)),Re(Vn(8.7,1.6,7.2),y,.5),38)},"4-1"(h,E){n.look(at.war),n.only("huaguo"),g(),d(h,Oe(h,.2,3.6)),p(tt(h,3.2,5.6)),n.cam(Re(z(440,280,940),z(340,210,780),Ze(E)),z(0,-190,0),46)},"4-2"(h,E){n.look(at.war),n.only("huaguo"),g(),d(h),p();let x=dt(0,14,16),y=1-sn(Oe(h,0,1.3));n.god(i.nezha,se(x,y*16,y*7+Math.sin(h*2.2)*.15,-y*12),-.35,{armL:[-.3,.8,1.6],armR:[1.45,.1,.15],legL:[.15,.2,.1],legR:[-.25,.2,0],staff:{pos:[-.5,.78,1.1],rot:[1.5,0,0]}}),n.light(i.pl1,se(x,0,-1,1.5),"#ff7a1a",14),n.cam(Re(se(x,-2.6,-.5,6.4),se(x,-2,-.3,5.2),Ze(E)),se(x,-1.3,.35,0),40)},"4-3"(h,E){n.look(at.war),n.only("huaguo"),d(h),p();let x=dt(0,12.6,0),y=3.9,A=Math.max(0,h-y),D=A?0:Math.sin(h*7)*.35,I=Math.sin(h*10.5);n.onCloud(se(x,-2+D,0,0),Math.PI/2,yi(Oo(1,I),je.akimbo,tt(h,y+.3,y+.8)));let U=n.god(i.nezha,se(x,2-D+A*24,A*7+A*A*5,-A*15),-Math.PI/2,Oo(-1,I));U.rotation.z=A*13;let H=S(h<y?h:0,[.6,1.5,2.4,3.2],se(x,0,.9,.3));l.gold.set(A/.9,se(x,1.5,-.6,0),8,.3),n.flash(ct(h,y,y+.4,.08)*.6,"#ffb060");let O=.5+h*.45;n.cam(se(x,Math.sin(O)*9.5,1.6+Math.sin(h*.8)*.6,Math.cos(O)*9.5),se(x,0,.7,0),50),n.shake(H*.5+ct(h,y,y+.6,.1)*.9)},"4-4"(h,E){n.look({...at.war,rim:["#7fb8ff",1.8]}),n.only("huaguo"),d(h),p();let x=dt(0,22+Math.sin(h*1.1)*.12,-6),y=tt(h,2.3,3.5);n.god(i.erlang,x,-.3,je.stand,{head:[.18,.1,0]}),n.put(i.cloud2,se(x,0,-1.02,0),-.3),i.erlang.st.eye3=y,n.light(i.pl1,se(x,0,1.6,1.5),"#7fe9ff",5*y),n.cam(Re(se(x,2.4,-2.8,5.8),se(x,1.7,-2.1,4.7),Ze(E)),se(x,-.9,.75,0),40)},"4-5"(h,E){n.look(at.war),n.only("huaguo"),d(h),p(),g();let x=dt(2.6,0,1.6),y=1.4;h<y?(n.put(i.wk,se(x,0,.9,0),.4),i.wk.pose({armR:[2.5,.25,2.1],armL:[.3,.3,.7],legL:[.1,.2,.1],legR:[-.1,.2,0],head:[-.1,.6,0]})):n.put(i.temple,x,.4,.55+.45*sn(Oe(h,y,y+.45))),l.gold.set((h-y+.1)/1,se(x,0,1.4,0),6,.1),n.flash(ct(h,y-.1,y+.5,.12)*.55,"#ffd070"),n.cam(Re(dt(8.4,2.4,11.2),dt(7.2,2.1,9.6),Ze(E)),se(x,-.3,1.9,0),38)},"4-6"(h,E){n.look({...at.war,rim:["#7fb8ff",1.8]}),n.only("huaguo"),d(h),p(),g();let x=dt(2.6,0,1.6),y=tt(h,3.3,3.9),A=dt(-6.5,7.4,6.5);n.put(i.temple,x,.4),i.temple.st.wag=1+2.6*y,n.god(i.erlang,A,os(A,x),je.stand,{head:[.5,0,0]}),n.put(i.cloud2,se(A,0,-1.02,0)),i.erlang.st.eye3=1,i.temple.g.updateMatrixWorld(!0),i.erlang.g.updateMatrixWorld(!0);let D=i.erlang.head.localToWorld(z(0,.42,.3)),I=i.temple.g.localToWorld(z(0,.6,1.2)),U=i.temple.g.localToWorld(z(0,3,0)),H=i.temple.pole.localToWorld(z(0,2.9,0)),O=Re(Re(I,U,tt(h,.9,2)),H,tt(h,2.2,3.3)),Z=tt(h,.7,1.1),V=l.scan,Q=O.clone().sub(D),re=Q.length();V.visible=Z>0,V.position.copy(D),ti(V,Q.clone().negate()),V.scale.set(re*.035,re,re*.035),V.material.uniforms.uK.value=1.3*Z*(.85+.15*Math.sin(h*30)),n.light(i.pl1,O,"#7fe9ff",8*Z),n.cam(Re(dt(-10.5,9,17.5),dt(-9.3,8.4,16),Ze(E)),dt(.6,3.6,3.5),40)},"4-7"(h,E){n.look(at.war),n.only("huaguo"),d(h),p(),g();let x=dt(2.6,0,1.6),y=.8,A=dt(0,13,0),D=dt(-6.5,7.4,6.5);h<y&&(n.put(i.temple,x,.4),i.temple.st.wag=4),l.gold.set((h-y)/1.1,se(x,0,1.5,0),12,.3),n.flash(ct(h,y,y+.5,.1)*.7,"#ffd070");let I=sn(Oe(h,y,1.7)),U=Math.sin(h*10.5),H=Math.sin(h*7)*.35*I;h>=y&&n.onCloud(Re(se(x,0,1.2,0),se(A,-2.1+H,0,0),I),Math.PI/2,Oo(1,U),{flip:(1-I)*9});let O=n.god(i.erlang,Re(D,se(A,2.1-H,0,0),I),Do(os(D,x),-Math.PI/2,I),h<y?je.stand:Oo(-1,U));i.erlang.st.eye3=1,n.put(i.cloud2,se(O.position,0,-1.02,0),O.rotation.y);let Z=S(h,[1.9,2.8,3.7,4.9,5.8],se(A,0,.9,.3));h>3.2&&n.put(i.ring,se(A,-2.1,2.4+52*(1-In(Oe(h,3.2,7.5))),0),0,.55).rotation.set(h*3,0,h*2.2),n.cam(Re(dt(-3,9,19),dt(-2,11,14.5),Ze(E)),Re(dt(0,13.5,0),dt(-1,16.5,0),tt(h,3,5.5)),54),n.shake(ct(h,y,y+.5,.1)*.7+Z*.3)},"4-8"(h,E){n.look(at.war),n.only("huaguo"),d(h),p();let x=dt(-2.1,13,0),y=.35,A=Math.max(0,h-y),D=In(Oe(h,2,3.8)),I=n.put(i.wk,se(x,0,-D*D*5,-D*1.2),.35);I.rotation.x=-D*1.45;let U={armL:[.1,.5,.2],armR:[.1,.5,.2],legL:[.05,.1,.1],legR:[-.05,.1,.1],head:[.1,0,Math.sin(h*5)*.25],torso:[0,0,Math.sin(h*2.5)*.12]};i.wk.pose(yi(Oo(1,.5),U,Oe(h,y,y+.3))),h<2&&n.put(i.cloud,se(x,0,-1.02,0),.35),A<2.4&&n.put(i.ring,se(x,A*1.6,h<y?1.95+(y-h)*9:1.95+A*3.2-A*A*1.2,A*.4),0,.5).rotation.set(A*7,0,A*5),h>y&&h<3.6&&n.put(i.dizzy,n.wl(0,1.85,0)),l.gold.set(A/.6,se(x,0,1.8,.2),3,.12),n.flash(ct(h,y,y+.3,.06)*.6,"#ffffff"),n.shake(ct(h,y,y+.5,.08)*.9),n.cam(Re(se(x,1.5,.9,4.9),se(x,1,.6,4.1),Ze(E)),se(x,0,1.05-D*D*4.4,-D),36)},"5-1"(h,E){n.look({...at.storm,hemi:.7,bloom:.3}),n.only("heaven","altar");let x=[1,2.3,3.4],y=x.reduce((U,H)=>Math.max(U,ct(h,H,H+.24,.04)),0),A=x.findIndex(U=>h>=U&&h<U+.24),D=ct(h,4.6,6.8,.5),I=tt(h,3.9,5);n.put(i.wk,Bi(0,.9,.42),0),i.wk.pose({armL:[0,.06,.1],armR:[0,.06,.1],legL:[0,.05,0],legR:[0,.05,0],head:[-.4*D,Math.sin(h*.7)*.25*(1-D),0]}),i.wk.st.wind=.3,A>=0&&n.put(i.bolt,Bi(0,8.4,0),A*2.1),i.altar.st.fire=I,f(10,(U,H)=>{let O=U/10*lt+h*.1;H.position.copy(Bi(Math.cos(O)*17,7+Math.sin(h+U)*.5,Math.sin(O)*17)),H.lookAt(Bi(0,3,0)),H.scale.setScalar(1.3)}),n.light(i.pl1,Bi(0,6,3),"#cfe0ff",300*y),n.light(i.pl2,Bi(0,1,2.5),"#ff8a30",40*I),n.flash(y*.55,"#cfe0ff"),n.cam(Re(Bi(3.6,2.6,8),Bi(2.4,2.2,5.4),Ze(E)),Bi(0,2.1,.4),42),n.shake(y*.7)},"5-2"(h,E){n.look({...at.storm,key:["#ffe2c0",2],rim:["#ff7a2a",1.8]}),n.only("heaven","tushita");let x=se(Is,is.x,0,is.z),y=.15+.85*tt(h,2.6,4.4);if(i.tushita.st.lid=1-tt(h,1.5,2.4),i.tushita.st.fire=y,h<1.5){let A=In(Oe(h,0,1.5)),D=n.put(i.wk,Sr(se(x,-16,30,6),se(x,-4,36,2),se(x,0,15,0),A),0,1.6-.8*A);D.rotation.x=h*9,i.wk.pose(je.hug)}n.light(i.pl1,se(x,0,1,9),"#ff7a1a",120*y),n.cam(Re(Vn(22,7.5,22),Vn(16,6.5,15),Ze(E)),se(x,-2,9.5,0),46),n.shake(ct(h,2.2,2.6,.08)*.5)},"5-3"(h,E){n.look({neb:"dark",stars:0,key:["#ffb070",1.2],rim:["#ff4a1a",1.4],hemi:.25,bloom:.3}),n.only("furnaceIn"),i.furnaceIn.st.fire=.45;let x=tt(h,.9,2.6),y=x>0&&x<1,A=Math.sin(h*12);n.put(i.wk,Re(z(0,.9,0),se(_i,0,.5,0),x).add(z(0,y?Math.abs(A)*.3:0,0)),os(z(),_i)+Math.PI*tt(h,2.6,3.3)),i.wk.pose(x<1?{armL:[.6,1.2,.9],armR:[.6,1.2,.9],legL:[A*.8,.2,.8],legR:[-A*.8,.2,.8],head:[-.2,0,0]}:je.hug),i.wk.st.wind=.3,n.light(i.pl1,z(0,5,0),"#ff8a30",40*(.85+.15*Math.sin(h*23))),n.light(i.pl2,se(_i,0,3,0),"#bfe0ff",26*x),n.cam(Re(z(1,27,-3),z(-1.5,15.5,-6.5),Ze(E)),Re(z(),se(_i,0,.5,0),tt(h,.8,3)),48),n.shake(.1)},"5-4"(h,E){n.look({neb:"dark",stars:0,key:["#ffc090",1.5],rim:["#ff5a1a",1.6],hemi:.3,bloom:.3}),n.only("furnaceIn"),i.furnaceIn.st.fire=.45;let x=tt(h,3.2,4),y=Math.sin(h*9)*.12,A=tt(h,3.5,5.2),D=se(_i,0,.45,0);n.put(i.wk,D,os(_i,z())),i.wk.pose(yi({...je.sit,staff:null,armL:[2.3,-.25,2.5+y],armR:[2.3,-.25,2.5-y],head:[.15,0,0]},{...je.sit,staff:null,head:[-.1,0,0]},x)),i.wk.st.eye=A*(.85+.15*Math.sin(h*9)),i.wk.st.wind=.2,n.light(i.pl1,se(D,2,2,-2),"#ffd0a0",14),n.light(i.pl2,z(0,5,0),"#ff8a30",30),n.cam(Re(se(D,2.6,1.5,-1.9),se(D,1.9,1.35,-1.45),Ze(E)),se(D,0,1.22,0),30)},"5-5"(h,E){n.look({...at.storm,key:["#ffe2c0",2.2],rim:["#ff7a2a",2]}),n.only("heaven","tushita");let x=se(Is,is.x,0,is.z),y=1.2,A=2.9;i.tushita.st.lid=.25*tt(h,.5,1)+.75*sn(Oe(h,y,y+.25)),i.tushita.st.fire=1-.6*Oe(h,A,A+1.5),i.tushita.st.tip=In(Oe(h,A,4.5));let D=l.shaft;if(D.visible=h>y&&h<A,D.position.copy(se(x,0,17,0)),D.scale.set(5,900,5),D.material.uniforms.uK.value=1.2*(1-Oe(h,y+.4,A)),h>y){let I=h<A?Sr(se(x,0,18,0),se(x,3,52,2),se(x,9.5,13,1),bs(Oe(h,y,A))):Re(se(x,9.5,13,1),se(x,13,15,4),sn(Oe(h,A,A+.8))),U=tt(h,A+.3,A+1);n.onCloud(I,-Math.PI/2+1.2*U,yi({armL:[.4,1.2,.5],armR:[.4,1.2,.5],legL:[1.5,.05,.05],legR:[.2,.2,1.6],torso:[-.2,0,0]},je.akimbo,U),{flip:(1-Oe(h,y,A-.5))*-10}),h<A&&(i.groups.cloud.visible=!1)}l.bricks.set((h-A)/3.4,se(x,-6,9,0),30,.7),l.red[0].set((h-A)/1.2,se(x,5,11,0),16,.6),l.gold.set((h-y)/1,se(x,0,19,0),14,.3),n.flash(Math.max(ct(h,y,y+.5,.08)*.8,ct(h,A,A+.35,.06)*.5),"#ffe2a0"),n.cam(Re(Vn(24,9,27),Vn(29,12.5,32),Ze(E)),se(x,1,13,0),48),n.shake(ct(h,y,y+.6,.1)*.8+ct(h,A,A+.7,.1))},"5-6"(h,E){n.look({neb:"heaven",nebK:.5,stars:.6,key:["#ffe2c0",1.8],rim:["#ff7a2a",1.6]}),n.only("huaguo"),n.put(i.huaguo,z(Is.x-200,-2500,Is.z),0,2.6);let x=se(Is,-40,60-h*95,20);l.bricks.set(.2+h*.04,x,46,2.2),l.red[0].set(h*.9%1,se(x,0,20,0),40,2.4),l.red[1].set((h*.9+.5)%1,se(x,0,26,0),34,2),n.cam(se(Is,60,170-h*60,150),se(x,0,-60,0),46)},"6-1"(h,E){n.look({...at.war,neb:"fire",key:["#ffe9d0",2.5]}),n.only("heaven");let x=z(0,70,-170),y=[1,2.5,3.9];n.put(i.wk,x,h*5.4),i.wk.pose(je.arms,{staff:{pos:[0,.78,.1],rot:[0,0,Math.PI/2],len:4.8,thick:2}}),f(200,(D,I)=>{let U=Ln(D),H=Ln(D+50),O=y[D%3]+Ln(D+3)*.5,Z=Math.max(0,h-O),V=D*2.399+Math.min(h,O)*(.4+U*.5)*(D%2?1:-1),Q=Math.max(10,18+U*50-Math.min(h,O)*2.2)+Z*26;I.position.set(x.x+Math.cos(V)*Q,x.y+(H-.5)*22+Math.sin(h*3+D)*1.2-Z*Z*14,x.z+Math.sin(V)*Q),I.lookAt(x),Z>0&&(I.rotateX(Z*5),I.rotateZ(Z*7)),I.scale.setScalar(1.4)}),y.forEach((D,I)=>{let U=I*2.2+.5;l.red[I].set((h-D)/1.4,se(x,Math.cos(U)*14,(I-1)*3,Math.sin(U)*14),30,.5),n.flash(ct(h,D,D+.5,.1)*.3,"#ffb060")});let A=.5+h*.42;n.cam(se(x,Math.sin(A)*11.5,3.4+Math.sin(h)*1.2,Math.cos(A)*11.5),se(x,0,.9,0),56),n.shake(y.reduce((D,I)=>Math.max(D,ct(h,I,I+.5,.1)),0)*.8)},"6-2"(h,E){n.look({...at.war,neb:"fire",key:["#ffe9d0",2.5]}),n.only("heaven");let x=1.7,y=tt(h,x+.9,x+1.6),A=h<x?Sr(z(-70,96,90),z(-10,70,50),z(30,78,14),In(h/x)):Sr(z(30,78,14),z(72,92,40),z(4,60,60),sn(Oe(h,x,x+1.3))),D={...je.arms,staff:{pos:[0,.78,.6],rot:[0,0,Math.PI/2+h*6],len:3.4,thick:2}},I={armL:[-.35,.85,1.7],armR:[2.7,.2,.1],legL:[.1,.25,.1],legR:[-.15,.25,0],head:[-.25,0,0],staff:{pos:[-.5,2.5,.2],rot:[.12,0,0],len:1.3}};n.onCloud(A,Do(2.2,-.25,y),yi(D,I,y),null,h<x?8:0),n.big(2.4),i.heaven.st.fall=In(Oe(h,x,5.6)),l.rock[0].set((h-x)/1.6,z(38,84,2),40,2.2),l.red[0].set((h-x)/1,z(36,80,6),22,.9),n.flash(ct(h,x,x+.4,.08)*.6,"#ffb060"),n.cam(Re(z(-30,30,128),z(-6,58,84),tt(h,x+.5,x+2.2)),Re(z(12,76,0),se(A,4,3,0),tt(h,x+.5,x+2.2)),50),n.shake(ct(h,x,x+.9,.1))},"6-3"(h,E){n.look({...at.heaven,rim:["#ff5a2a",2.2]}),n.only("heaven"),n.god(i.jade,rn(1.5+Math.sin(h*31)*.05,9.3,-51.5),2.3,je.hug,{head:[.25,Math.sin(h*3)*.3,0]},3.3),f(40,(x,y)=>{let A=Ln(x),D=Ln(x+50),I=(h*.25+A)%1;y.position.copy(rn(-120+240*D+I*40,70-I*90+A*30,40+A*120)),y.rotation.set(I*9+x,I*7,x),y.scale.setScalar(2.2)}),l.red.forEach((x,y)=>x.set((h*.6+y/3)%1,rn((y-1)*60,30,150+y*40),70,4)),n.light(i.pl1,rn(0,20,60),"#ff7a2a",900*(.7+.3*Math.sin(h*9))),n.cam(Re(rn(16.5,12.4,-63),rn(13.5,11.8,-60.5),Ze(E)),rn(-1.5,10.6,-44),44),n.shake(ct(h,2.6,3.3,.1)*.5)},"6-4"(h,E){n.look(at.gold),n.only("heaven"),n.put(i.ling,z(-1500,-560+380*sn(Oe(h,0,3.4)),-360),Math.PI/2,5),h>1.8&&h<4.2&&(i.ling.halo.material.uniforms.uK.value=1.9+.7*Math.sin(h*5));let x=rn(-70,52+Math.abs(Math.sin(h*7))*(h>4.8?.3:0),0);n.onCloud(x,-Math.PI/2,je.point,{torso:[-.25,0,0],armR:[2,.15,.15],staff:{pos:[-.5,1.8,1],rot:[.8,0,0]}}),i.cloud.g.position.y=Rs.y+52-1.02,n.flash(1-Oe(h,0,1.2),"#ffe2a0"),n.cam(Re(se(x,7,1.2,3.4),se(x,5.2,.9,2.6),Ze(E)),z(-1500,330,-360),50)},"6-5"(h,E){n.look(at.gold),n.only("ling");let x=z(6,17,326),y=se(x,0,3.7,0);n.put(i.hand,x,0,.06),(h>.4&&h<1.8||h>2.1&&h<4.8)&&(i.ling.halo.material.uniforms.uK.value=1.9+.7*Math.sin(h*5));let A=ct(h,3.4,5.4,.5);n.put(i.wk,se(y,0,Math.abs(Math.sin(h*3))*.1,0),Math.PI),i.wk.pose(je.akimbo,{head:[-.5+.9*A,0,0]}),n.cam(Re(se(y,-5.5,1.6,12),se(y,-4.2,1.2,9.5),Ze(E)),z(0,62,0),46)},"6-6"(h,E){n.look({neb:"chase",stars:.6});let x=z(1500,300,1500),y=bs(Oe(h,.15,1.3)),A=tt(h,1.1,1.6);n.onCloud(se(x,0,Math.sin(y*Math.PI)*2.4,0),Math.PI/2,yi(je.up,je.fly,A),{flip:y*lt*2},10*A),i.cloud.g.position.y=x.y-1.02+Math.sin(y*Math.PI)*1.2,n.speed(z(1,0,0),tt(h,.9,1.7),100,"#dfe8ff",420),n.cam(Re(se(x,6.5,1.3,7.6),se(x,4.6,1,6.4),Ze(E)),se(x,.6,.8,0),42),n.shake(.25*A)},"6-7"(h,E){n.look({neb:"edge",stars:.55,key:["#e8fff4",2.2],rim:["#ffb060",2],hemi:.5}),n.only("hand");let{C:x,U:y,N:A}=w(),D=Oe(h,3.6,7.4);i.grafMat.uniforms.uReveal.value=D;let I=x.clone().addScaledVector(y,66-132*D),U=Re(z(70,150,250),z(70,196,440),sn(Oe(h,0,1.8))),H=Re(U,I.clone().addScaledVector(A,5),tt(h,3.1,3.6)),O=h>3.3;n.onCloud(H,0,O?{armL:[.2,.4,.5],armR:[1.5+Math.sin(h*13)*.25,.1+Math.cos(h*11)*.15,.3],legL:[.1,.2,.2],legR:[-.1,.2,0],head:[-.2,0,0]}:je.akimbo,O?null:{head:[-.5,0,0]}),n.big(6);let Z=l.spark;Z.visible=h>3.6,Z.position.copy(I).addScaledVector(A,.8),Z.scale.setScalar(9),n.cam(Re(z(30,128,150),z(46,236,342),Ze(Oe(h,0,3.4))),Re(z(70,205,520),x,tt(h,2.2,4.2)),50)},"6-8"(h,E){n.look({neb:"gold",nebK:.45,stars:.75,key:["#ffe2a8",2.4],rim:["#ffb040",2.6]}),n.only("hand");let{C:x,U:y,N:A}=w(),D=bs(Oe(h,.3,5.8));i.grafMat.uniforms.uReveal.value=1;let I=x.clone().addScaledVector(y,-70).addScaledVector(A,6);n.onCloud(I,Math.PI,je.akimbo),n.big(6+4*D);let U=l.spark;U.visible=!0,U.position.copy(I),U.scale.setScalar(8+50*D),n.cam(Re(z(46,236,342),z(460,820,-1150),D),Re(x,z(0,40,120),D),50)},"6-9"(h,E){n.look({neb:"gold",nebK:.6,stars:.6,key:["#ffe2a8",2.4],rim:["#ffb040",2.6],bloom:.8});let x=bs(Oe(h,1.6,4.6)),y=n.put(i.hand,z(0,-x*260,0));y.rotation.z=x*Math.PI,y.updateMatrixWorld(!0),i.grafMat.uniforms.uReveal.value=1;let A=sn(Oe(h,.2,1.8)),D=Re(z(40+A*260,70+A*120,200-A*80),z(160,-330,160),In(Oe(h,2.6,4.6)));n.onCloud(D,1.3,je.fly,null,8),n.big(10);let I=l.spark;I.visible=!0,I.position.copy(D),I.scale.setScalar(60);let U=[[-205,150,520],[-70,190,600],[70,200,610],[200,160,540],[430,60,80]];l.five.forEach((H,O)=>{H.visible=x>.05,H.position.copy(y.localToWorld(z(...U[O]))),H.scale.setScalar(380*x)}),n.flash(Oe(h,4.3,5.3),"#ffe2a0"),n.cam(Re(z(-520,560,-980),z(-600,380,-1100),Ze(E)),z(0,-60-x*120,150),50),n.shake(x*.8)},"7-1"(h,E){n.look({neb:"stone",stars:1,key:["#dfe6ff",2],rim:["#8a9aff",1.2],hemi:.35}),n.only("wuxing"),C(),P(),n.cam(Re(z(70,30,170),z(40,15,100),Ze(E)),z(14,40,-30),46)},"7-2"(h,E){let x=tt(h,4.2,6);n.look({neb:"stone",stars:1+.2*x,key:x>.5?["#fff1dc",2.2]:["#cfd8ff",1.9],rim:x>.5?["#ffb060",1.3]:["#8a9aff",1.3],hemi:.35}),n.only("wuxing"),C({head:[-.3-.3*Ze(E),0,0]}),n.put(i.snow,Wn(0,6,2)),i.snow.st.alpha=ct(h,.3,4.6,1),n.put(i.petals,Wn(0,6,2)),i.petals.st.alpha=ct(h,4.6,9.4,1);let y=l.cap,A=ct(h,1.2,4.8,.9);y.visible=A>.01,y.position.copy(i.wk.head.localToWorld(z(0,.25,0))),i.wk.head.getWorldQuaternion(y.quaternion),y.scale.set(1,Math.max(.01,A),1),T(tt(h,4.8,6.6),tt(h,6.4,7.6)),n.cam(Re(Wn(1.7,1.5,4.4),Wn(1.2,1.35,3.3),Ze(E)),Wn(0,1.25,0),34)},"7-3"(h,E){n.look({neb:"home",nebK:.5,stars:1.1,key:["#fff1dc",2.2],rim:["#ffc070",1.5],hemi:.4}),n.only("wuxing");let x=sn(Oe(h,0,3.6)),y=Re(Wn(14,30,30),Wn(1.7,1.75,3),x).add(z(0,Math.sin(h*1.5)*.08,0));C({head:[-.45+.3*x,.55*tt(h,1.2,3),0]}),T(1,1),n.put(i.pod,y),n.light(i.pl1,y,"#ffd9a0",12),n.cam(Re(Wn(-1.5,1.5,8.6),Wn(-1.1,1.3,6.8),Ze(E)),Wn(.7,1.3,1.5),40)},"7-4"(h,E){n.look({neb:"home",nebK:.6,stars:1.1,key:["#fff1dc",2.4],rim:["#ffc070",1.8]}),n.only("wuxing");let x=In(Oe(h,1,2.6)),y=3.5,A=In(Oe(h,y-.3,6.2));if(x<1){let H=n.put(i.seal,se(uc,x*6,x*40,x*26));H.rotation.set(-.17-x*2,x*3,x*1.5),H.scale.setScalar(1-.6*x)}n.put(i.pod,Re(se(uc,3.6,-1+Math.sin(h*2)*.1,4),z(40,50,60),bs(Oe(h,1.4,3.4)))),i.wuxing.st.split=A;let D=l.shaft,I=tt(h,2.6,y);if(D.visible=I>0,D.position.copy(Wn(0,-10,0)),D.scale.set(3+20*A,1600,3+20*A),D.material.uniforms.uK.value=1.1*I,h<y)C({head:[-.6,0,0]}),T(1,1);else{let H=h-y;n.put(i.wk,Wn(0,.35+H*H*26+H*8,H*3),0),i.wk.pose(je.up,{flip:H*8})}let U=Re(z(46,20,118),z(60,28,142),Ze(E));l.rock.forEach((H,O)=>H.set((h-y-O*.25)/1.8,z((O-1)*30,30,-26),70,2.4)),l.shards.set((h-y)/4,z(0,30,-24),90,2.2),l.flower.set((h-y)/3,z(0,36,-20),60,2),l.flower.obj.lookAt(U),n.flash(h>y?1-Oe(h,y+.1,y+1.2):0,"#ffe9b0"),n.cam(U,z(4,42,-25),48),n.shake(Oe(h,2.6,y)*.3+ct(h,y,y+1.4,.1))},"7-5"(h,E){n.look({neb:"home",nebK:.9,stars:1.3,key:["#fff1dc",2.4],rim:["#58d8ff",1.6]});let x=z(.8,.12,-.6).normalize(),y=z(600,150,-420),A=4+1.2*h+.35*h*h,D=se(y,2.2,-1.6,0).addScaledVector(x,A);n.onCloud(D,Math.atan2(x.x,x.z),je.fly,null,6),n.put(i.pod,se(D,-1.9,.9,1.2).addScaledVector(x,1.5)),n.cam(y,se(y,2,-1,0).addScaledVector(x,100),42)}};return{out:s,frame(h){u=h,t.begin(h);let E=Ps(h),x=h-E.start;return i.reset(u),n.look(),i.wk.st.eye=E.gold?.8:0,_[E.id](x,x/E.dur),r(),E},idle(h){u=h,t.begin(h),i.reset(u),n.look(at.dawn),n.only("huaguo"),g(),n.put(i.wk,dt(1.8,.9,1.2),.45),i.wk.pose(je.akimbo,{head:[-.3,0,0]});let E=-.5+Math.sin(h*.05)*.1;n.cam(dt(Math.sin(E)*25,2.5+Math.sin(h*.07),Math.cos(E)*25),dt(4,6.8,0),44),r()},has:h=>!!_[h]}}var Hi=[0,3,5,7,10],Er=[0,2,4,7,9],j=null,fc={void:{bpm:60,drone:.1,cut:220,scale:Hi,oct:2,mel:[0,j,j,j,j,j,4,j,j,j,2,j,j,j,j,j],vel:.1,decay:2.4},ridge:{bpm:66,drone:.15,cut:320,scale:Hi,oct:.5,mel:[0,j,j,j,j,j,j,j,3,j,j,j,j,j,j,j],vel:.22,decay:2.5,drum:[1,0,0,0,0,0,.6,0]},sneak:{bpm:104,drone:.04,cut:200,scale:Hi,oct:1,mel:[0,j,2,j,0,j,3,2,0,j,2,j,4,j,3,j],vel:.16,decay:.25,block:[1,0,.6,1,0,.6,0,0]},intel:{bpm:80,drone:.15,cut:280,scale:Hi,oct:.5,mel:[0,j,j,0,j,j,1,j,0,j,j,0,j,j,3,j],vel:.22,decay:.9,drum:[1,0,0,0,.7,0,0,0]},battle:{bpm:138,drone:.12,cut:520,scale:Hi,oct:1,mel:[0,0,4,0,3,0,2,3,0,0,4,0,5,4,3,2],vel:.15,decay:.3,drum:[1,0,.5,0,1,0,.6,.6]},trapped:{bpm:54,drone:.13,cut:170,scale:Hi,oct:2,mel:[j,j,j,j,4,j,j,j,j,j,j,j,3,j,j,j],vel:.07,decay:2.5,drum:[.7,.4,0,0,0,0,0,0]},silence:{bpm:60,drone:0,cut:150},comic:{bpm:112,drone:.03,cut:240,scale:Er,oct:1,mel:[0,2,4,j,2,4,5,j,4,2,0,j,2,j,0,j],vel:.16,decay:.22,block:[1,0,0,.6,0,.8,0,0]},chase:{bpm:152,drone:.13,cut:620,scale:Hi,oct:1,mel:[0,2,4,5,4,2,4,5,7,5,4,2,4,5,7,9],vel:.14,decay:.25,drum:[1,.5,0,.6,1,0,.6,.4]},grief:{bpm:52,drone:.08,cut:240,scale:Hi,oct:2,erhu:[7,j,j,j,5,j,4,j,2,j,j,j,4,j,2,j],vel:.13},rise:{bpm:96,drone:.1,cut:400,scale:Er,oct:1,mel:[0,2,4,5,7,9,10,12,14,15,17,19,20,22,24,25],vel:.14,decay:.8},lingshan:{bpm:60,drone:.12,cut:520,major:!0,scale:Er,oct:2,mel:[j,j,5,j,j,j,7,j,j,j,4,j,j,j,2,j],vel:.1,decay:2.2,bell:[1,0,0,0,0,0,0,0,.6,0,0,0,0,0,0,0]},heaven:{bpm:72,drone:.1,cut:460,major:!0,scale:Er,oct:1,mel:[0,j,2,j,4,j,j,j,7,j,5,j,4,j,j,j],mel2:[4,j,5,j,7,j,j,j,9,j,7,j,5,j,j,j],vel:.13,decay:1.6,drum:[1,0,0,0,.5,0,0,0],bell:[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},sea:{bpm:66,drone:.11,cut:260,scale:Hi,oct:2,mel:[0,j,j,2,j,j,4,j,j,3,j,j,2,j,j,j],vel:.1,decay:2.2},home:{bpm:84,drone:.07,cut:320,major:!0,scale:Er,oct:2,mel:[4,j,5,4,2,j,0,j,2,j,4,2,0,j,j,j],mel2:[4,j,5,7,9,j,7,j,5,j,4,2,4,j,j,j],vel:.15,decay:1.4,drum:[.5,0,0,0,0,0,.3,0]}},f_=146.83,sp=(i,e)=>f_*i.oct*Math.pow(2,(i.scale[(e%5+5)%5]+12*Math.floor(e/5))/12),pc=class{constructor(e){this.moodAt=e,this.ctx=null,this.muted=!1,this.nextT=null,this.lastT=0}start(){if(this.ctx){this.ctx.resume?.();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=this.muted?0:.85;let n=t.createDynamicsCompressor();this.master.connect(n),n.connect(t.destination);let s=t.sampleRate*3,r=t.createBuffer(2,s,t.sampleRate);for(let f=0;f<2;f++){let d=r.getChannelData(f);for(let p=0;p<s;p++)d[p]=(Math.random()*2-1)*Math.pow(1-p/s,2.8)}let o=t.createConvolver();o.buffer=r;let a=t.createGain();a.gain.value=.42,o.connect(a),a.connect(this.master),this.bus=t.createGain(),this.bus.connect(this.master),this.bus.connect(o);let c=this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate),l=c.getChannelData(0);for(let f=0;f<l.length;f++)l[f]=Math.random()*2-1;this.droneG=t.createGain(),this.droneG.gain.value=0,this.droneF=t.createBiquadFilter(),this.droneF.type="lowpass",this.droneF.frequency.value=200,this.droneF.Q.value=1.2,this.droneF.connect(this.droneG),this.droneG.connect(this.bus);let u=(f,d,p)=>{let g=t.createOscillator(),M=t.createGain();return g.type=f,g.frequency.value=d,M.gain.value=p,g.connect(M),M.connect(this.droneF),g.start(),M};u("sawtooth",73.42,.5),u("sawtooth",73.42*1.006,.5),u("sine",36.71,.9),u("sawtooth",110,.22),this.third=u("sine",185,0)}setMuted(e){this.muted=e,this.ctx&&this.master.gain.setTargetAtTime(e?0:.85,this.ctx.currentTime,.05)}tick(e,t){let n=this.ctx;if(!n)return;let s=n.currentTime,r=fc[this.moodAt(e)]||fc.void;if(this.droneG.gain.setTargetAtTime(t?r.drone:0,s,.5),this.droneF.frequency.setTargetAtTime(r.cut,s,.6),this.third.gain.setTargetAtTime(r.major?.35:0,s,.8),!t){this.nextT=null;return}(this.nextT==null||Math.abs(e-this.lastT)>.5)&&(this.nextT=e),this.lastT=e;let o=0;for(;this.nextT<e+.14&&o++<8;){let a=fc[this.moodAt(this.nextT)]||fc.void,c=30/a.bpm,l=Math.ceil(this.nextT/c-1e-6),u=l*c;u<e+.14&&this.step(a,l,s+Math.max(0,u-e)),this.nextT=u+c*.999}}step(e,t,n){let s=t%8,r=t%16;e.drum&&e.drum[s]&&this.drum(n,e.drum[s]),e.block&&e.block[s]&&this.block(n,e.block[s]),e.bell&&e.bell[r]&&this.bell(n,e.bell[r]*.2,293.66*(t%32<16?1:1.5));let o=e.mel2&&t%32>=16?e.mel2:e.mel;o&&o[r]!=null&&this.pluck(sp(e,o[r]),n,e.vel,e.decay),e.erhu&&e.erhu[r]!=null&&this.erhu(sp(e,e.erhu[r]),n,30/e.bpm*2.6,e.vel)}env(e,t,n,s,r){e.gain.setValueAtTime(1e-4,t),e.gain.exponentialRampToValueAtTime(Math.max(n,2e-4),t+s),e.gain.exponentialRampToValueAtTime(1e-4,t+s+r)}src(e){let t=this.ctx.createBufferSource();return t.buffer=this.noise,t.loop=!0,t.start(e,Math.random()),t}pluck(e,t,n=.15,s=1){let r=this.ctx,o=r.createGain(),a=r.createOscillator(),c=r.createOscillator(),l=r.createGain();a.type="triangle",c.type="sine",l.gain.value=.3,a.frequency.setValueAtTime(e*1.025,t),a.frequency.exponentialRampToValueAtTime(e,t+.05),c.frequency.value=e*2,a.connect(o),c.connect(l),l.connect(o),o.connect(this.bus),this.env(o,t,n,.004,s),a.start(t),c.start(t),a.stop(t+s+.1),c.stop(t+s+.1)}erhu(e,t,n,s=.12){let r=this.ctx,o=r.createOscillator(),a=r.createBiquadFilter(),c=r.createGain(),l=r.createOscillator(),u=r.createGain();o.type="sawtooth",o.frequency.setValueAtTime(e*.97,t),o.frequency.linearRampToValueAtTime(e,t+.12),a.type="lowpass",a.frequency.value=1700,a.Q.value=2,l.frequency.value=5.6,u.gain.setValueAtTime(0,t),u.gain.linearRampToValueAtTime(e*.012,t+.4),l.connect(u),u.connect(o.frequency),o.connect(a),a.connect(c),c.connect(this.bus),c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(s,t+.16),c.gain.setValueAtTime(s,t+n-.25),c.gain.linearRampToValueAtTime(1e-4,t+n),o.start(t),l.start(t),o.stop(t+n+.05),l.stop(t+n+.05)}drum(e,t=1){let n=this.ctx,s=n.createOscillator(),r=n.createGain();s.frequency.setValueAtTime(120,e),s.frequency.exponentialRampToValueAtTime(44,e+.2),s.connect(r),r.connect(this.bus),this.env(r,e,.5*t,.004,.42),s.start(e),s.stop(e+.6);let o=this.src(e),a=n.createBiquadFilter(),c=n.createGain();a.type="lowpass",a.frequency.value=900,o.connect(a),a.connect(c),c.connect(this.bus),this.env(c,e,.16*t,.002,.07),o.stop(e+.15)}block(e,t=1,n=1150){let s=this.ctx,r=s.createOscillator(),o=s.createGain();r.type="sine",r.frequency.value=n,r.connect(o),o.connect(this.bus),this.env(o,e,.22*t,.001,.07),r.start(e),r.stop(e+.12);let a=this.src(e),c=s.createBiquadFilter(),l=s.createGain();c.type="bandpass",c.frequency.value=n*1.6,c.Q.value=6,a.connect(c),c.connect(l),l.connect(this.bus),this.env(l,e,.3*t,.001,.035),a.stop(e+.08)}bell(e,t=.2,n=293.66){let s=this.ctx;[[1,1,4.5],[2.76,.5,3],[5.4,.25,1.8],[8.93,.12,1]].forEach(([r,o,a])=>{let c=s.createOscillator(),l=s.createGain();c.frequency.value=n*r,c.connect(l),l.connect(this.bus),this.env(l,e,t*o,.005,a),c.start(e),c.stop(e+a+.1)})}sweep(e,t,n,s,r,o=1.5,a="bandpass"){let c=this.ctx,l=this.src(e),u=c.createBiquadFilter(),f=c.createGain();u.type=a,u.Q.value=o,u.frequency.setValueAtTime(n,e),u.frequency.exponentialRampToValueAtTime(s,e+t),l.connect(u),u.connect(f),f.connect(this.bus),f.gain.setValueAtTime(1e-4,e),f.gain.linearRampToValueAtTime(r,e+t*.35),f.gain.linearRampToValueAtTime(1e-4,e+t),l.stop(e+t+.05)}tone(e,t,n,s,r,o,a=0){let c=this.ctx,l=c.createOscillator(),u=c.createGain();if(l.type=n,l.frequency.setValueAtTime(s,e),l.frequency.exponentialRampToValueAtTime(r,e+t),l.connect(u),u.connect(this.bus),u.gain.setValueAtTime(1e-4,e),u.gain.linearRampToValueAtTime(o,e+Math.min(.1,t*.3)),u.gain.linearRampToValueAtTime(1e-4,e+t),a){let f=c.createOscillator(),d=c.createGain();f.frequency.value=a,d.gain.value=o*.6,f.connect(d),d.connect(u.gain),f.start(e),f.stop(e+t)}l.start(e),l.stop(e+t+.05)}sfx(e){let t=this.ctx;if(!t||this.muted)return;let n=t.currentTime+.02;switch(e){case"whoosh":this.sweep(n,1.1,300,3200,.3);break;case"boom":this.sweep(n,1.4,500,60,.6,.7,"lowpass"),this.tone(n,1.2,"sine",70,28,.6);break;case"bell":this.bell(n,.3,220);break;case"shimmer":[0,2,4,5,7,9].forEach((s,r)=>this.pluck(587.33*Math.pow(2,Er[s%5]/12+Math.floor(s/5)),n+r*.055,.09,1.2));break;case"zap":this.sweep(n,.3,6e3,900,.3,4),this.tone(n,.35,"square",1800,200,.06);break;case"roar":this.tone(n,1.8,"sawtooth",95,48,.3,23),this.sweep(n,1.8,700,180,.35,.8,"lowpass");break;case"beam":this.tone(n,1.6,"sine",300,900,.14,14);break;case"fire":this.sweep(n,1.8,900,2600,.22,.8);break;case"drill":this.tone(n,2,"sawtooth",380,520,.07,38);break;case"gong":this.bell(n,.5,98),this.tone(n,2.2,"sine",98,92,.25);break;case"thunder":this.sweep(n,.12,5e3,900,.5,.7),this.sweep(n+.05,1.8,420,50,.6,.6,"lowpass");break;case"clang":this.block(n,1.2,1900),this.bell(n,.12,1244);break;case"bonk":this.block(n,1.4,820),this.drum(n,.7);break}}};var _t=i=>document.querySelector(i),hn=(i,e,t)=>{let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n},Jh=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function rp(i={}){let e;try{e=new $l({canvas:_t("#gl"),antialias:!1,powerPreference:"high-performance"})}catch{_t("#nogl").hidden=!1,_t("#title").hidden=!0;return}e.toneMapping=_s,e.toneMappingExposure=1;let t=new Xr,n=new mn(42,1,.3,3e4);t.add(n);let s=Wh(t),r=$h(s,n),o=new Gt(4,4,{type:Zt,samples:4}),a=new ec(e,o);a.addPass(new tc(t,n));let c=new yr(new de(4,4),.65,.5,1);a.addPass(c),a.addPass(new nc);let l=new pc(W=>Ps(Math.min(Math.max(W,0),Tn-.01)).mood),u="title",f=!1,d=0,p=0,g=performance.now(),M=0,v=Math.min(window.devicePixelRatio||1,2),m=0,S=matchMedia("(prefers-reduced-motion: reduce)").matches;function C(){let W=innerWidth,le=innerHeight;e.setPixelRatio(v),e.setSize(W,le,!1),a.setPixelRatio(v),a.setSize(W,le),n.aspect=W/le,M=u==="film"?Math.round(Math.min(le*.12,Math.max(le*.055,(le-W/2.35)/2))):0,document.documentElement.style.setProperty("--lb",M+"px")}addEventListener("resize",C);function T(W){let le=innerHeight-2*M,$=innerWidth/le,ae=Math.tan(W*Math.PI/360);$<16/9&&(ae=Math.min(ae*(16/9)/$,1.25)),n.fov=2*Math.atan(ae*innerHeight/le)*180/Math.PI,n.updateProjectionMatrix()}let P={fade:_t("#fade"),flash:_t("#flash"),act:_t("#actcard"),place:_t("#place"),intel:_t("#intel"),end:_t("#end"),line:_t("#sub .line"),who:_t("#sub .who"),txt:_t("#sub .txt"),fill:_t(".fill"),knob:_t(".knob"),time:_t("#time"),play:_t("#play"),track:_t("#track"),drawer:_t("#drawer"),shots:_t("#shots"),eyebrow0:_t("#intel .eyebrow").textContent};_t("#runtime").textContent=`${Math.floor(Tn/60)} \u5206 ${Math.round(Tn%60)} \u79D2`,P.track.setAttribute("aria-valuemax",Math.round(Tn));let w=_t(".segs");Mr.forEach(W=>{let le=hn("i");le.style.flex=`${W.end-W.start} 1 0`,le.append(hn("span",null,W.no==="\u5E8F\u5E55"||W.no==="\u5C3E\u58F0"?W.no:`${W.no.slice(1,2)} ${W.title}`)),le.title=`${W.no} \xB7 ${W.title}`,w.append(le)});let _=hn("ul","cast");qh.forEach(([W,le])=>{let $=hn("li");$.append(hn("b",null,W),document.createTextNode("\u3000"+le)),_.append($)}),P.shots.append(_);let h={};Mr.forEach((W,le)=>{let $=hn("h3");$.append(hn("small",null,W.no),document.createTextNode(W.title)),P.shots.append($),ii.filter(ae=>ae.act===le).forEach(ae=>{let Ee=hn("button","shot");Ee.type="button";let Ne=hn("div","hd");Ne.append(hn("b",null,`\u955C ${ae.id}`),hn("span",null,ae.size),hn("span",null,`${ae.dur}\u2033`),hn("span",null,Jh(ae.start))),Ee.append(Ne,hn("p","ds",ae.desc)),ae.lines.forEach(me=>{let ke=hn("p",me.who?"ln":"ln narr");me.who?ke.append(hn("b",null,me.who+"\u3000"),document.createTextNode(me.text)):ke.textContent=me.text,Ee.append(ke)}),Ee.addEventListener("click",()=>{I(ae.start+.01),D(!0)}),P.shots.append(Ee),h[ae.id]=Ee})});let E={},x=(W,le,$)=>{E[W]!==le&&(E[W]=le,$(le))},y=(W,le,$)=>x(le,Math.round($*50)/50,ae=>{W.style.opacity=ae});function A(W,le){let $=0;W.first&&($=Math.max($,1-Oe(le,.15,W.act===0?1.8:1))),W.last&&($=Math.max($,Oe(le,W.dur-(W.end?2.4:.6),W.dur-.05))),y(P.fade,"fade",$);let ae=Mr[W.act];y(P.act,"act",W.first&&W.act>0?ct(le,.05,2.7,.5):0),x("actName",W.act,()=>{P.act.querySelector(".no").textContent=ae.no.split("").join(" "),P.act.querySelector(".name").textContent=ae.title}),y(P.place,"place",W.place?ct(le,.9,W.dur-.5,.7):0),W.place&&x("placeName",W.place,Qe=>{P.place.querySelector(".pl").textContent=Qe}),y(P.intel,"intel",W.intel?ct(le,.35,W.dur-.25,.4):0),W.intel&&x("intelName",W.intel.name,()=>{let Qe=P.intel;Qe.querySelector(".nm").textContent=W.intel.name,Qe.querySelector(".rank").textContent=W.intel.rank,Qe.querySelector("p").textContent=W.intel.text,Qe.querySelector(".eyebrow").textContent=W.intel.eyebrow||P.eyebrow0;let Ge=Qe.querySelector(".lv");Ge.textContent=W.intel.meter||"\u5A01\u80C1 ";for(let yt=0;yt<5;yt++)Ge.append(hn("i",yt<W.intel.level?"on":""))});let Ee=W.lines.find(Qe=>le>=Qe.at&&le<Qe.at+Qe.dur);x("line",Ee?W.id+Ee.at:"",()=>{Ee?(P.who.textContent=Ee.who,P.who.hidden=!Ee.who,P.txt.textContent=Ee.text,P.line.className="line on"+(Ee.who?"":" narr")):P.line.className=P.line.className.replace(" on","")});let Ne=W.endAt??3.6,me=W.end?Oe(le,Ne,Ne+1.6):0;y(P.end,"end",me),x("endOn",me>.5,Qe=>P.end.classList.toggle("off",!Qe));let ke=d/Tn;P.fill.style.width=ke*100+"%",P.knob.style.left=ke*100+"%",x("time",Math.floor(d),Qe=>{P.time.textContent=`${Jh(Qe)} / ${Jh(Tn)}`,P.track.setAttribute("aria-valuenow",Qe)}),x("shot",W.id,Qe=>{for(let Ge in h)h[Ge].classList.toggle("now",Ge===Qe);P.drawer.classList.contains("open")&&h[Qe].scrollIntoView({block:"center",behavior:"smooth"})})}function D(W){W&&d>=Tn-.05&&(d=0),f=W,P.play.textContent=W?"\u6682\u505C":"\u64AD\u653E",W&&l.start(),O()}function I(W){d=Math.min(Tn-.01,Math.max(0,W)),l.nextT=null}function U(W=0,le=!0){u="film",document.body.classList.add("film"),_t("#title").classList.add("gone"),document.activeElement?.blur?.(),I(W),C(),D(le)}let H;function O(){document.body.classList.remove("quiet"),clearTimeout(H),u==="film"&&f&&!P.drawer.classList.contains("open")&&(H=setTimeout(()=>document.body.classList.add("quiet"),2600))}addEventListener("pointermove",O),addEventListener("pointerdown",O),addEventListener("click",W=>{W.detail>0&&W.target.closest?.("button")?.blur()}),_t("#start").addEventListener("click",()=>{l.start(),U(0,!0)}),P.play.addEventListener("click",()=>D(!f)),_t("#again").addEventListener("click",()=>{I(0),D(!0)}),_t("#mute").addEventListener("click",W=>{l.setMuted(!l.muted),W.currentTarget.textContent=l.muted?"\u5F00\u58F0":"\u9759\u97F3"});let Z=W=>{P.drawer.classList.toggle("open",W),O(),P.drawer.classList.contains("open")&&h[Ps(d).id].scrollIntoView({block:"center"})};_t("#openScript").addEventListener("click",()=>Z()),_t("#closeScript").addEventListener("click",()=>Z(!1)),_t("#copy").addEventListener("click",async W=>{let le=W.currentTarget;try{await navigator.clipboard.writeText(tp()),le.textContent="\u5DF2\u590D\u5236"}catch{le.textContent="\u590D\u5236\u5931\u8D25"}setTimeout(()=>le.textContent="\u590D\u5236\u5168\u6587",1800)}),_t("#fs").addEventListener("click",()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{})}catch{}}),_t("#gl").addEventListener("click",()=>{u==="film"&&D(!f)});let V=W=>{let le=P.track.getBoundingClientRect();I((W.clientX-le.left)/le.width*Tn)};P.track.addEventListener("pointerdown",W=>{P.track.setPointerCapture(W.pointerId),V(W)}),P.track.addEventListener("pointermove",W=>{P.track.hasPointerCapture(W.pointerId)&&V(W)});let Q=W=>{let le=ii.indexOf(Ps(d)),$=Math.min(ii.length-1,Math.max(0,le+W));I(ii[W<0&&d-ii[le].start>1.2?le:$].start+.01)};addEventListener("keydown",W=>{if(!(W.target.closest?.("button")&&(W.key===" "||W.key==="Enter"))){if(u!=="film"){(W.key==="Enter"||W.key===" ")&&(W.preventDefault(),_t("#start").click());return}W.key===" "?(W.preventDefault(),D(!f)):W.key==="ArrowRight"?Q(1):W.key==="ArrowLeft"?Q(-1):W.key==="m"||W.key==="M"?_t("#mute").click():W.key==="s"||W.key==="S"?Z():W.key==="f"||W.key==="F"?_t("#fs").click():W.key==="Escape"&&Z(!1),O()}});function re(W){requestAnimationFrame(re);let le=Math.min(.1,(W-g)/1e3);if(g=W,u==="title")S||(p+=le),r.idle(p);else{if(f){let Ee=d;d=Math.min(Tn-.001,d+le);let Ne=Ps(d);if(Ne.sfx)for(let[me,ke]of Ne.sfx){let Qe=Ne.start+me;Ee<Qe&&d>=Qe&&l.sfx(ke)}d>=Tn-.002&&D(!1)}let ae=r.frame(d);A(ae,d-ae.start)}l.tick(d,u==="film"&&f),T(r.out.fov),c.strength=r.out.bloom,a.render();let $=u==="film"?r.out.flash:0;y(P.flash,"flash",$),$>0&&x("flashColor",r.out.flashColor,ae=>{P.flash.style.background=ae,P.flash.style.mixBlendMode=ae==="#000000"?"normal":"screen"}),le>.045?++m>40&&v>.8&&(v=Math.max(.75,v-.25),m=0,C()):m=Math.max(0,m-1)}C(),i.started&&U(i.T||0,!1),requestAnimationFrame(re),window.claude?.hot?.snapshot?.(()=>({started:u==="film",T:d})),window.__film={SHOTS:ii,TOTAL:Tn,W:s,camera:n,show(W){u!=="film"?U(W,!1):(I(W),D(!1))},get T(){return d}}}window.claude?.hot?.ready?window.claude.hot.ready(rp):rp(window.claude?.hot?.data??{});})();
