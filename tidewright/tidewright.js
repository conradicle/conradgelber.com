(()=>{var Jd=0,Xh=1,Kd=2;var Xs=1,Qd=2,Wr=3,Ri=0,pn=1,Yn=2,qs=0,ws=1,Es=2,qh=3,Yh=4,jd=5;var Ys=100,tf=101,ef=102,nf=103,sf=104,rf=200,of=201,af=202,lf=203,$h=204,Zh=205,cf=206,hf=207,uf=208,df=209,ff=210,pf=211,mf=212,gf=213,xf=214,tl=0,el=1,nl=2,Rr=3,il=4,sl=5,rl=6,ol=7,Jh=0,_f=1,yf=2,ri=0,Kh=1,Qh=2,jh=3,tu=4,eu=5,nu=6,iu=7;var su=300,$s=301,Xr=302,Fl=303,Ol=304,al=1e3,wi=1001,ll=1002,Ke=1003,vf=1004;var na=1005;var tn=1006,Bl=1007;var Ki=1008;var Fn=1009,ru=1010,ou=1011,qr=1012,kl=1013,mi=1014,oi=1015,gi=1016,zl=1017,Hl=1018,Zs=1020,au=35902,lu=35899,cu=1021,hu=1022,$n=1023,Xi=1026,Qi=1027,Yr=1028,Gl=1029,Ts=1030,Vl=1031;var Wl=1033,ia=33776,sa=33777,ra=33778,oa=33779,Xl=35840,ql=35841,Yl=35842,$l=35843,Zl=36196,Jl=37492,Kl=37496,Ql=37488,jl=37489,aa=37490,tc=37491,ec=37808,nc=37809,ic=37810,sc=37811,rc=37812,oc=37813,ac=37814,lc=37815,cc=37816,hc=37817,uc=37818,dc=37819,fc=37820,pc=37821,mc=36492,gc=36494,xc=36495,_c=36283,yc=36284,la=36285,vc=36286;var To=2300,cl=2301,Qa=2302,Nh=2303,Uh=2400,Fh=2401,Oh=2402;var Mf=3200;var Mc=0,Sf=1,ji="",An="srgb",Ao="srgb-linear",Ro="linear",De="srgb";var ja=7680;var bf=519,wf=512,Ef=513,Tf=514,uu=515,Af=516,Rf=517,du=518,fu=519,pu=35044,$r=35048;var mu="300 es",jn=2e3,Cr=2001;function U0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function F0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Co(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Cf(){let i=Co("canvas");return i.style.display="block",i}var gd={},Ir=null;function Io(...i){let t="THREE."+i.shift();Ir?Ir("log",t,...i):console.log(t,...i)}function If(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ce(...i){i=If(i);let t="THREE."+i.shift();if(Ir)Ir("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ue(...i){i=If(i);let t="THREE."+i.shift();if(Ir)Ir("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function bo(...i){let t=i.join(" ");t in gd||(gd[t]=!0,ce(...i))}function Pf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Lf={[tl]:tl,[nl]:rl,[il]:il,[Rr]:sl,[el]:el,[rl]:nl,[ol]:ol,[sl]:Rr},Ti=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},_n=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var lh=Math.PI/180,hl=180/Math.PI;function As(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(_n[i&255]+_n[i>>8&255]+_n[i>>16&255]+_n[i>>24&255]+"-"+_n[t&255]+_n[t>>8&255]+"-"+_n[t>>16&15|64]+_n[t>>24&255]+"-"+_n[e&63|128]+_n[e>>8&255]+"-"+_n[e>>16&255]+_n[e>>24&255]+_n[n&255]+_n[n>>8&255]+_n[n>>16&255]+_n[n>>24&255]).toLowerCase()}function Me(i,t,e){return Math.max(t,Math.min(e,i))}function O0(i,t){return(i%t+t)%t}function ch(i,t,e){return(1-e)*i+e*t}function Df(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Sc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nf(i,t){if(t.constructor===Float32Array)return i;let e=Sc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Uf(i,t){if(t.constructor===Float32Array)return i;let e=Sc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Mu=class Mu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Mu.prototype.isVector2=!0;var Et=Mu,ti=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],d=n[s+3],u=r[o+0],f=r[o+1],p=r[o+2],v=r[o+3];if(d!==v||c!==u||l!==f||h!==p){let m=c*u+l*f+h*p+d*v;m<0&&(u=-u,f=-f,p=-p,v=-v,m=-m);let g=1-a;if(m<.9995){let _=Math.acos(m),S=Math.sin(_);g=Math.sin(g*_)/S,a=Math.sin(a*_)/S,c=c*g+u*a,l=l*g+f*a,h=h*g+p*a,d=d*g+v*a}else{c=c*g+u*a,l=l*g+f*a,h=h*g+p*a,d=d*g+v*a;let _=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=_,l*=_,h*=_,d*=_}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],d=r[o],u=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+h*d+c*f-l*u,t[e+1]=c*p+h*u+l*d-a*f,t[e+2]=l*p+h*f+a*u-c*d,t[e+3]=h*p-a*d-c*u-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),d=a(r/2),u=c(n/2),f=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=u*h*d+l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d+u*f*p;break;case"YZX":this._x=u*h*d+l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d-u*f*p;break;case"XZY":this._x=u*h*d-l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d+u*f*p;break;default:ce("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],u=n+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>d){let f=2*Math.sqrt(1+n-a-d);this._w=(h-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>d){let f=2*Math.sqrt(1+a-n-d);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+d-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Su=class Su{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(xd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(xd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),d=2*(r*n-o*e);return this.x=e+c*l+o*d-a*h,this.y=n+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return hh.copy(this).projectOnVector(t),this.sub(hh)}reflect(t){return this.sub(hh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Su.prototype.isVector3=!0;var F=Su,hh=new F,xd=new ti,bu=class bu{constructor(t,e,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],v=s[0],m=s[3],g=s[6],_=s[1],S=s[4],y=s[7],E=s[2],b=s[5],x=s[8];return r[0]=o*v+a*_+c*E,r[3]=o*m+a*S+c*b,r[6]=o*g+a*y+c*x,r[1]=l*v+h*_+d*E,r[4]=l*m+h*S+d*b,r[7]=l*g+h*y+d*x,r[2]=u*v+f*_+p*E,r[5]=u*m+f*S+p*b,r[8]=u*g+f*y+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*o-a*l,u=a*c-h*r,f=l*r-o*c,p=e*d+n*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=d*v,t[1]=(s*l-h*n)*v,t[2]=(a*n-s*o)*v,t[3]=u*v,t[4]=(h*e-s*c)*v,t[5]=(s*r-a*e)*v,t[6]=f*v,t[7]=(n*c-l*e)*v,t[8]=(o*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return bo("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(uh.makeScale(t,e)),this}rotate(t){return bo("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(uh.makeRotation(-t)),this}translate(t,e){return bo("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(uh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};bu.prototype.isMatrix3=!0;var me=bu,uh=new me,_d=new me().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),yd=new me().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function B0(){let i={enabled:!0,workingColorSpace:Ao,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===De&&(s.r=Wi(s.r),s.g=Wi(s.g),s.b=Wi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===De&&(s.r=Ar(s.r),s.g=Ar(s.g),s.b=Ar(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ji?Ro:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ao]:{primaries:t,whitePoint:n,transfer:Ro,toXYZ:_d,fromXYZ:yd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:An},outputColorSpaceConfig:{drawingBufferColorSpace:An}},[An]:{primaries:t,whitePoint:n,transfer:De,toXYZ:_d,fromXYZ:yd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:An}}}),i}var we=B0();function Wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ar(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var cr,ul=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{cr===void 0&&(cr=Co("canvas")),cr.width=t.width,cr.height=t.height;let s=cr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=cr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Co("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Wi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Wi(e[n]/255)*255):e[n]=Wi(e[n]);return{data:e,width:t.width,height:t.height}}else return ce("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},k0=0,Pr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:k0++}),this.uuid=As(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(dh(s[o].image)):r.push(dh(s[o]))}else r=dh(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function dh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ul.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ce("Texture: Unable to serialize Texture."),{})}var z0=0,fh=new F,Ln=class i extends Ti{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=wi,s=wi,r=tn,o=Ki,a=$n,c=Fn,l=i.DEFAULT_ANISOTROPY,h=ji){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:z0++}),this.uuid=As(),this.name="",this.source=new Pr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Et(0,0),this.repeat=new Et(1,1),this.center=new Et(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new me,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(fh).x}get height(){return this.source.getSize(fh).y}get depth(){return this.source.getSize(fh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){ce(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ce(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==su)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case al:t.x=t.x-Math.floor(t.x);break;case wi:t.x=t.x<0?0:1;break;case ll:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case al:t.y=t.y-Math.floor(t.y);break;case wi:t.y=t.y<0?0:1;break;case ll:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ln.DEFAULT_IMAGE=null;Ln.DEFAULT_MAPPING=su;Ln.DEFAULT_ANISOTROPY=1;var wu=class wu{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],d=c[8],u=c[1],f=c[5],p=c[9],v=c[2],m=c[6],g=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(l+1)/2,y=(f+1)/2,E=(g+1)/2,b=(h+u)/4,x=(d+v)/4,M=(p+m)/4;return S>y&&S>E?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=b/n,r=x/n):y>E?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=M/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=x/r,s=M/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-p)*(m-p)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(d-v)/_,this.z=(u-h)/_,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this.w=Me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this.w=Me(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};wu.prototype.isVector4=!0;var He=wu,dl=class extends Ti{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new He(0,0,t,e),this.scissorTest=!1,this.viewport=new He(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Ln({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:tn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Pr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rn=class extends dl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Po=class extends Ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var fl=class extends Ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Ul=class Ul{constructor(t,e,n,s,r,o,a,c,l,h,d,u,f,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,d,u,f,p,v,m)}set(t,e,n,s,r,o,a,c,l,h,d,u,f,p,v,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ul().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/hr.setFromMatrixColumn(t,0).length(),r=1/hr.setFromMatrixColumn(t,1).length(),o=1/hr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=o*h,f=o*d,p=a*h,v=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=f+p*l,e[5]=u-v*l,e[9]=-a*c,e[2]=v-u*l,e[6]=p+f*l,e[10]=o*c}else if(t.order==="YXZ"){let u=c*h,f=c*d,p=l*h,v=l*d;e[0]=u+v*a,e[4]=p*a-f,e[8]=o*l,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=f*a-p,e[6]=v+u*a,e[10]=o*c}else if(t.order==="ZXY"){let u=c*h,f=c*d,p=l*h,v=l*d;e[0]=u-v*a,e[4]=-o*d,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*h,e[9]=v-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let u=o*h,f=o*d,p=a*h,v=a*d;e[0]=c*h,e[4]=p*l-f,e[8]=u*l+v,e[1]=c*d,e[5]=v*l+u,e[9]=f*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let u=o*c,f=o*l,p=a*c,v=a*l;e[0]=c*h,e[4]=v-u*d,e[8]=p*d+f,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=f*d+p,e[10]=u-v*d}else if(t.order==="XZY"){let u=o*c,f=o*l,p=a*c,v=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=u*d+v,e[5]=o*h,e[9]=f*d-p,e[2]=p*d-f,e[6]=a*h,e[10]=v*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(H0,t,G0)}lookAt(t,e,n){let s=this.elements;return Hn.subVectors(t,e),Hn.lengthSq()===0&&(Hn.z=1),Hn.normalize(),us.crossVectors(n,Hn),us.lengthSq()===0&&(Math.abs(n.z)===1?Hn.x+=1e-4:Hn.z+=1e-4,Hn.normalize(),us.crossVectors(n,Hn)),us.normalize(),Ta.crossVectors(Hn,us),s[0]=us.x,s[4]=Ta.x,s[8]=Hn.x,s[1]=us.y,s[5]=Ta.y,s[9]=Hn.y,s[2]=us.z,s[6]=Ta.z,s[10]=Hn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],v=n[6],m=n[10],g=n[14],_=n[3],S=n[7],y=n[11],E=n[15],b=s[0],x=s[4],M=s[8],R=s[12],T=s[1],I=s[5],D=s[9],z=s[13],C=s[2],G=s[6],W=s[10],B=s[14],et=s[3],H=s[7],Q=s[11],ot=s[15];return r[0]=o*b+a*T+c*C+l*et,r[4]=o*x+a*I+c*G+l*H,r[8]=o*M+a*D+c*W+l*Q,r[12]=o*R+a*z+c*B+l*ot,r[1]=h*b+d*T+u*C+f*et,r[5]=h*x+d*I+u*G+f*H,r[9]=h*M+d*D+u*W+f*Q,r[13]=h*R+d*z+u*B+f*ot,r[2]=p*b+v*T+m*C+g*et,r[6]=p*x+v*I+m*G+g*H,r[10]=p*M+v*D+m*W+g*Q,r[14]=p*R+v*z+m*B+g*ot,r[3]=_*b+S*T+y*C+E*et,r[7]=_*x+S*I+y*G+E*H,r[11]=_*M+S*D+y*W+E*Q,r[15]=_*R+S*z+y*B+E*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],u=t[10],f=t[14],p=t[3],v=t[7],m=t[11],g=t[15],_=c*f-l*u,S=a*f-l*d,y=a*u-c*d,E=o*f-l*h,b=o*u-c*h,x=o*d-a*h;return e*(v*_-m*S+g*y)-n*(p*_-m*E+g*b)+s*(p*S-v*E+g*x)-r*(p*y-v*b+m*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],h=t[10];return e*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],u=t[10],f=t[11],p=t[12],v=t[13],m=t[14],g=t[15],_=e*a-n*o,S=e*c-s*o,y=e*l-r*o,E=n*c-s*a,b=n*l-r*a,x=s*l-r*c,M=h*v-d*p,R=h*m-u*p,T=h*g-f*p,I=d*m-u*v,D=d*g-f*v,z=u*g-f*m,C=_*z-S*D+y*I+E*T-b*R+x*M;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/C;return t[0]=(a*z-c*D+l*I)*G,t[1]=(s*D-n*z-r*I)*G,t[2]=(v*x-m*b+g*E)*G,t[3]=(u*b-d*x-f*E)*G,t[4]=(c*T-o*z-l*R)*G,t[5]=(e*z-s*T+r*R)*G,t[6]=(m*y-p*x-g*S)*G,t[7]=(h*x-u*y+f*S)*G,t[8]=(o*D-a*T+l*M)*G,t[9]=(n*T-e*D-r*M)*G,t[10]=(p*b-v*y+g*_)*G,t[11]=(d*y-h*b-f*_)*G,t[12]=(a*R-o*I-c*M)*G,t[13]=(e*I-n*R+s*M)*G,t[14]=(v*S-p*E-m*_)*G,t[15]=(h*E-d*S+u*_)*G,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,d=a+a,u=r*l,f=r*h,p=r*d,v=o*h,m=o*d,g=a*d,_=c*l,S=c*h,y=c*d,E=n.x,b=n.y,x=n.z;return s[0]=(1-(v+g))*E,s[1]=(f+y)*E,s[2]=(p-S)*E,s[3]=0,s[4]=(f-y)*b,s[5]=(1-(u+g))*b,s[6]=(m+_)*b,s[7]=0,s[8]=(p+S)*x,s[9]=(m-_)*x,s[10]=(1-(u+v))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=hr.set(s[0],s[1],s[2]).length(),a=hr.set(s[4],s[5],s[6]).length(),c=hr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),hi.copy(this);let l=1/o,h=1/a,d=1/c;return hi.elements[0]*=l,hi.elements[1]*=l,hi.elements[2]*=l,hi.elements[4]*=h,hi.elements[5]*=h,hi.elements[6]*=h,hi.elements[8]*=d,hi.elements[9]*=d,hi.elements[10]*=d,e.setFromRotationMatrix(hi),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,s,r,o,a=jn,c=!1){let l=this.elements,h=2*r/(e-t),d=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s),p,v;if(c)p=r/(o-r),v=o*r/(o-r);else if(a===jn)p=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Cr)p=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=jn,c=!1){let l=this.elements,h=2/(e-t),d=2/(n-s),u=-(e+t)/(e-t),f=-(n+s)/(n-s),p,v;if(c)p=1/(o-r),v=o/(o-r);else if(a===jn)p=-2/(o-r),v=-(o+r)/(o-r);else if(a===Cr)p=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=d,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Ul.prototype.isMatrix4=!0;var Se=Ul,hr=new F,hi=new Se,H0=new F(0,0,0),G0=new F(1,1,1),us=new F,Ta=new F,Hn=new F,vd=new Se,Md=new ti,gs=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Me(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Me(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:ce("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return vd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(vd,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Md.setFromEuler(this),this.setFromQuaternion(Md,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gs.DEFAULT_ORDER="XYZ";var Lo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},V0=0,Sd=new F,ur=new ti,Bi=new Se,Aa=new F,fo=new F,W0=new F,X0=new ti,bd=new F(1,0,0),wd=new F(0,1,0),Ed=new F(0,0,1),Td={type:"added"},q0={type:"removed"},dr={type:"childadded",child:null},ph={type:"childremoved",child:null},sn=class i extends Ti{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:V0++}),this.uuid=As(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new F,e=new gs,n=new ti,s=new F(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Se},normalMatrix:{value:new me}}),this.matrix=new Se,this.matrixWorld=new Se,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Lo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ur.setFromAxisAngle(t,e),this.quaternion.multiply(ur),this}rotateOnWorldAxis(t,e){return ur.setFromAxisAngle(t,e),this.quaternion.premultiply(ur),this}rotateX(t){return this.rotateOnAxis(bd,t)}rotateY(t){return this.rotateOnAxis(wd,t)}rotateZ(t){return this.rotateOnAxis(Ed,t)}translateOnAxis(t,e){return Sd.copy(t).applyQuaternion(this.quaternion),this.position.add(Sd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(bd,t)}translateY(t){return this.translateOnAxis(wd,t)}translateZ(t){return this.translateOnAxis(Ed,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Bi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Aa.copy(t):Aa.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),fo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bi.lookAt(fo,Aa,this.up):Bi.lookAt(Aa,fo,this.up),this.quaternion.setFromRotationMatrix(Bi),s&&(Bi.extractRotation(s.matrixWorld),ur.setFromRotationMatrix(Bi),this.quaternion.premultiply(ur.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ue("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Td),dr.child=t,this.dispatchEvent(dr),dr.child=null):ue("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(q0),ph.child=t,this.dispatchEvent(ph),ph.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Bi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Bi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Bi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Td),dr.child=t,this.dispatchEvent(dr),dr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fo,t,W0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fo,X0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),d=o(t.shapes),u=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};sn.DEFAULT_UP=new F(0,1,0);sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Fe=class extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Y0={type:"move"},Lr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,n),g=this._getHandJoint(l,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;l.inputState.pinching&&u>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Y0)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Fe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Ff={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ds={h:0,s:0,l:0},Ra={h:0,s:0,l:0};function mh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Jt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=An){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,we.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=we.workingColorSpace){return this.r=t,this.g=e,this.b=n,we.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=we.workingColorSpace){if(t=O0(t,1),e=Me(e,0,1),n=Me(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=mh(o,r,t+1/3),this.g=mh(o,r,t),this.b=mh(o,r,t-1/3)}return we.colorSpaceToWorking(this,s),this}setStyle(t,e=An){function n(r){r!==void 0&&parseFloat(r)<1&&ce("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ce("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);ce("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=An){let n=Ff[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ce("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Wi(t.r),this.g=Wi(t.g),this.b=Wi(t.b),this}copyLinearToSRGB(t){return this.r=Ar(t.r),this.g=Ar(t.g),this.b=Ar(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=An){return we.workingToColorSpace(yn.copy(this),t),Math.round(Me(yn.r*255,0,255))*65536+Math.round(Me(yn.g*255,0,255))*256+Math.round(Me(yn.b*255,0,255))}getHexString(t=An){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=we.workingColorSpace){we.workingToColorSpace(yn.copy(this),e);let n=yn.r,s=yn.g,r=yn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=we.workingColorSpace){return we.workingToColorSpace(yn.copy(this),e),t.r=yn.r,t.g=yn.g,t.b=yn.b,t}getStyle(t=An){we.workingToColorSpace(yn.copy(this),t);let e=yn.r,n=yn.g,s=yn.b;return t!==An?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ds),this.setHSL(ds.h+t,ds.s+e,ds.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ds),t.getHSL(Ra);let n=ch(ds.h,Ra.h,e),s=ch(ds.s,Ra.s,e),r=ch(ds.l,Ra.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},yn=new Jt;Jt.NAMES=Ff;var ks=class extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gs,this.environmentIntensity=1,this.environmentRotation=new gs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ui=new F,ki=new F,gh=new F,zi=new F,fr=new F,pr=new F,Ad=new F,xh=new F,_h=new F,yh=new F,vh=new He,Mh=new He,Sh=new He,Vi=class i{constructor(t=new F,e=new F,n=new F){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ui.subVectors(t,e),s.cross(ui);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ui.subVectors(s,e),ki.subVectors(n,e),gh.subVectors(t,e);let o=ui.dot(ui),a=ui.dot(ki),c=ui.dot(gh),l=ki.dot(ki),h=ki.dot(gh),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(l*c-a*h)*u,p=(o*h-a*c)*u;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,zi)===null?!1:zi.x>=0&&zi.y>=0&&zi.x+zi.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,zi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,zi.x),c.addScaledVector(o,zi.y),c.addScaledVector(a,zi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return vh.setScalar(0),Mh.setScalar(0),Sh.setScalar(0),vh.fromBufferAttribute(t,e),Mh.fromBufferAttribute(t,n),Sh.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(vh,r.x),o.addScaledVector(Mh,r.y),o.addScaledVector(Sh,r.z),o}static isFrontFacing(t,e,n,s){return ui.subVectors(n,e),ki.subVectors(t,e),ui.cross(ki).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ui.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),ui.cross(ki).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;fr.subVectors(s,n),pr.subVectors(r,n),xh.subVectors(t,n);let c=fr.dot(xh),l=pr.dot(xh);if(c<=0&&l<=0)return e.copy(n);_h.subVectors(t,s);let h=fr.dot(_h),d=pr.dot(_h);if(h>=0&&d<=h)return e.copy(s);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),e.copy(n).addScaledVector(fr,o);yh.subVectors(t,r);let f=fr.dot(yh),p=pr.dot(yh);if(p>=0&&f<=p)return e.copy(r);let v=f*l-c*p;if(v<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(n).addScaledVector(pr,a);let m=h*p-f*d;if(m<=0&&d-h>=0&&f-p>=0)return Ad.subVectors(r,s),a=(d-h)/(d-h+(f-p)),e.copy(s).addScaledVector(Ad,a);let g=1/(m+v+u);return o=v*g,a=u*g,e.copy(n).addScaledVector(fr,o).addScaledVector(pr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ai=class{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(di.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(di.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=di.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,di):di.fromBufferAttribute(r,o),di.applyMatrix4(t.matrixWorld),this.expandByPoint(di);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ca.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ca.copy(n.boundingBox)),Ca.applyMatrix4(t.matrixWorld),this.union(Ca)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,di),di.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(po),Ia.subVectors(this.max,po),mr.subVectors(t.a,po),gr.subVectors(t.b,po),xr.subVectors(t.c,po),fs.subVectors(gr,mr),ps.subVectors(xr,gr),Us.subVectors(mr,xr);let e=[0,-fs.z,fs.y,0,-ps.z,ps.y,0,-Us.z,Us.y,fs.z,0,-fs.x,ps.z,0,-ps.x,Us.z,0,-Us.x,-fs.y,fs.x,0,-ps.y,ps.x,0,-Us.y,Us.x,0];return!bh(e,mr,gr,xr,Ia)||(e=[1,0,0,0,1,0,0,0,1],!bh(e,mr,gr,xr,Ia))?!1:(Pa.crossVectors(fs,ps),e=[Pa.x,Pa.y,Pa.z],bh(e,mr,gr,xr,Ia))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,di).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(di).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Hi=[new F,new F,new F,new F,new F,new F,new F,new F],di=new F,Ca=new Ai,mr=new F,gr=new F,xr=new F,fs=new F,ps=new F,Us=new F,po=new F,Ia=new F,Pa=new F,Fs=new F;function bh(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Fs.fromArray(i,r);let a=s.x*Math.abs(Fs.x)+s.y*Math.abs(Fs.y)+s.z*Math.abs(Fs.z),c=t.dot(Fs),l=e.dot(Fs),h=n.dot(Fs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var je=new F,La=new Et,$0=0,Ye=class extends Ti{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=pu,this.updateRanges=[],this.gpuType=oi,this.version=0,this._normalizationScale=t!==void 0?Sc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)La.fromBufferAttribute(this,e),La.applyMatrix3(t),this.setXY(e,La.x,La.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyMatrix3(t),this.setXYZ(e,je.x,je.y,je.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyMatrix4(t),this.setXYZ(e,je.x,je.y,je.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyNormalMatrix(t),this.setXYZ(e,je.x,je.y,je.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.transformDirection(t),this.setXYZ(e,je.x,je.y,je.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nf(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Uf(t,this.array)}};var Do=class extends Ye{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var No=class extends Ye{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var he=class extends Ye{constructor(t,e,n){super(new Float32Array(t),e,n)}},Z0=new Ai,mo=new F,wh=new F,ei=class{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Z0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;mo.subVectors(t,this.center);let e=mo.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(mo,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(mo.copy(t.center).add(wh)),this.expandByPoint(mo.copy(t.center).sub(wh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},J0=0,Qn=new Se,Eh=new sn,_r=new F,Gn=new Ai,go=new Ai,dn=new F,Ne=class i extends Ti{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:J0++}),this.uuid=As(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(U0(t)?No:Do)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new me().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Qn.makeRotationFromQuaternion(t),this.applyMatrix4(Qn),this}rotateX(t){return Qn.makeRotationX(t),this.applyMatrix4(Qn),this}rotateY(t){return Qn.makeRotationY(t),this.applyMatrix4(Qn),this}rotateZ(t){return Qn.makeRotationZ(t),this.applyMatrix4(Qn),this}translate(t,e,n){return Qn.makeTranslation(t,e,n),this.applyMatrix4(Qn),this}scale(t,e,n){return Qn.makeScale(t,e,n),this.applyMatrix4(Qn),this}lookAt(t){return Eh.lookAt(t),Eh.updateMatrix(),this.applyMatrix4(Eh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(_r).negate(),this.translate(_r.x,_r.y,_r.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new he(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ce("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ai);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ue("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Gn.setFromBufferAttribute(r),this.morphTargetsRelative?(dn.addVectors(this.boundingBox.min,Gn.min),this.boundingBox.expandByPoint(dn),dn.addVectors(this.boundingBox.max,Gn.max),this.boundingBox.expandByPoint(dn)):(this.boundingBox.expandByPoint(Gn.min),this.boundingBox.expandByPoint(Gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ue('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ei);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ue("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){let n=this.boundingSphere.center;if(Gn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];go.setFromBufferAttribute(a),this.morphTargetsRelative?(dn.addVectors(Gn.min,go.min),Gn.expandByPoint(dn),dn.addVectors(Gn.max,go.max),Gn.expandByPoint(dn)):(Gn.expandByPoint(go.min),Gn.expandByPoint(go.max))}Gn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)dn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(dn));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)dn.fromBufferAttribute(a,l),c&&(_r.fromBufferAttribute(t,l),dn.add(_r)),s=Math.max(s,n.distanceToSquared(dn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ue('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ue("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ye(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let R=0;R<n.count;R++)a[R]=new F,c[R]=new F;let h=new F,d=new F,u=new F,f=new Et,p=new Et,v=new Et,m=new F,g=new F;function _(R,T,I){l[R]=l[T]=l[I]=1,h.fromBufferAttribute(n,R),d.fromBufferAttribute(n,T),u.fromBufferAttribute(n,I),f.fromBufferAttribute(r,R),p.fromBufferAttribute(r,T),v.fromBufferAttribute(r,I),d.sub(h),u.sub(h),p.sub(f),v.sub(f);let D=1/(p.x*v.y-v.x*p.y);isFinite(D)&&(m.copy(d).multiplyScalar(v.y).addScaledVector(u,-p.y).multiplyScalar(D),g.copy(u).multiplyScalar(p.x).addScaledVector(d,-v.x).multiplyScalar(D),a[R].add(m),a[T].add(m),a[I].add(m),c[R].add(g),c[T].add(g),c[I].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let R=0,T=S.length;R<T;++R){let I=S[R],D=I.start,z=I.count;for(let C=D,G=D+z;C<G;C+=3)_(t.getX(C+0),t.getX(C+1),t.getX(C+2))}let y=new F,E=new F,b=new F,x=new F;function M(R){b.fromBufferAttribute(s,R),x.copy(b);let T=a[R];y.copy(T),y.sub(b.multiplyScalar(b.dot(T))).normalize(),E.crossVectors(x,T);let D=E.dot(c[R])<0?-1:1;o.setXYZW(R,y.x,y.y,y.z,D)}for(let R=0,T=n.count;R<T;++R)l[R]&&M(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ye(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new F,r=new F,o=new F,a=new F,c=new F,l=new F,h=new F,d=new F;if(t)for(let u=0,f=t.count;u<f;u+=3){let p=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)dn.fromBufferAttribute(t,e),dn.normalize(),t.setXYZ(e,dn.x,dn.y,dn.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,d=a.normalized,u=new l.constructor(c.length*h),f=0,p=0;for(let v=0,m=c.length;v<m;v++){a.isInterleavedBufferAttribute?f=c[v]*a.data.stride+a.offset:f=c[v]*h;for(let g=0;g<h;g++)u[p++]=l[f++]}return new Ye(u,h,d)}if(this.index===null)return ce("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){let u=l[h],f=t(u,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let f=l[d];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],d=r[l];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Uo=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=pu,this.updateRanges=[],this.version=0,this.uuid=As()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Rd(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Rd(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Rd(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=As()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Tn=new F,Dr=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?Sc(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Tn.fromBufferAttribute(this,e),Tn.applyMatrix4(t),this.setXYZ(e,Tn.x,Tn.y,Tn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Tn.fromBufferAttribute(this,e),Tn.applyNormalMatrix(t),this.setXYZ(e,Tn.x,Tn.y,Tn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Tn.fromBufferAttribute(this,e),Tn.transformDirection(t),this.setXYZ(e,Tn.x,Tn.y,Tn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Io("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ye(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Io("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nf(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Uf(t,this.data.array)}},Th=new F,K0=new F,Q0=new me,fi=class{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Th.subVectors(n,e).cross(K0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Th),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Q0.getNormalMatrix(t),s=this.coplanarPoint(Th).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},j0=0,qi=class extends Ti{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:j0++}),this.uuid=As(),this.name="",this.type="Material",this.blending=ws,this.side=Ri,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$h,this.blendDst=Zh,this.blendEquation=Ys,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Jt(0,0,0),this.blendAlpha=0,this.depthFunc=Rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=bf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ja,this.stencilZFail=ja,this.stencilZPass=ja,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){ce(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ce(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Jt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new fi().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Et().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Et().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Nr=class extends qi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Jt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},yr,xo=new F,vr=new F,Mr=new F,Sr=new Et,_o=new Et,Of=new Se,Da=new F,yo=new F,Na=new F,Cd=new Et,Ah=new Et,Id=new Et,Fo=class extends sn{constructor(t=new Nr){if(super(),this.isSprite=!0,this.type="Sprite",yr===void 0){yr=new Ne;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Uo(e,5);yr.setIndex([0,1,2,0,2,3]),yr.setAttribute("position",new Dr(n,3,0,!1)),yr.setAttribute("uv",new Dr(n,2,3,!1))}this.geometry=yr,this.material=t,this.center=new Et(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&ue('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),vr.setFromMatrixScale(this.matrixWorld),Of.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Mr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&vr.multiplyScalar(-Mr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Ua(Da.set(-.5,-.5,0),Mr,o,vr,s,r),Ua(yo.set(.5,-.5,0),Mr,o,vr,s,r),Ua(Na.set(.5,.5,0),Mr,o,vr,s,r),Cd.set(0,0),Ah.set(1,0),Id.set(1,1);let a=t.ray.intersectTriangle(Da,yo,Na,!1,xo);if(a===null&&(Ua(yo.set(-.5,.5,0),Mr,o,vr,s,r),Ah.set(0,1),a=t.ray.intersectTriangle(Da,Na,yo,!1,xo),a===null))return;let c=t.ray.origin.distanceTo(xo);c<t.near||c>t.far||e.push({distance:c,point:xo.clone(),uv:Vi.getInterpolation(xo,Da,yo,Na,Cd,Ah,Id,new Et),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e}};function Ua(i,t,e,n,s,r){Sr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(_o.x=r*Sr.x-s*Sr.y,_o.y=s*Sr.x+r*Sr.y):_o.copy(Sr),i.copy(t),i.x+=_o.x,i.y+=_o.y,i.applyMatrix4(Of)}var Gi=new F,Rh=new F,Fa=new F,Oa=new F,pl=class{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Gi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gi.copy(this.origin).addScaledVector(this.direction,e),Gi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Rh.copy(t).add(e).multiplyScalar(.5),Fa.copy(e).sub(t).normalize(),Oa.copy(this.origin).sub(Rh);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Fa),a=Oa.dot(this.direction),c=-Oa.dot(Fa),l=Oa.lengthSq(),h=Math.abs(1-o*o),d,u,f,p;if(h>0)if(d=o*c-a,u=o*a-c,p=r*h,d>=0)if(u>=-p)if(u<=p){let v=1/h;d*=v,u*=v,f=d*(d+o*u+2*a)+u*(o*d+u+2*c)+l}else u=r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;else u<=-p?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l):u<=p?(d=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Rh).addScaledVector(Fa,u),f}intersectSphere(t,e){if(t.radius<0)return null;Gi.subVectors(t.center,this.origin);let n=Gi.dot(this.direction),s=Gi.dot(Gi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-u.z)*d,c=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,c=(t.min.z-u.z)*d),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Gi)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,d=t.x-o.x,u=t.y-o.y,f=t.z-o.z,p=e.x-o.x,v=e.y-o.y,m=e.z-o.z,g=n.x-o.x,_=n.y-o.y,S=n.z-o.z,y=Math.abs(c),E=Math.abs(l),b=Math.abs(h),x,M,R,T,I,D,z,C,G,W,B,et;if(y>=E&&y>=b?(R=c,D=d,G=p,et=g,c>=0?(x=l,M=h,T=u,I=f,z=v,C=m,W=_,B=S):(x=h,M=l,T=f,I=u,z=m,C=v,W=S,B=_)):E>=b?(R=l,D=u,G=v,et=_,l>=0?(x=h,M=c,T=f,I=d,z=m,C=p,W=S,B=g):(x=c,M=h,T=d,I=f,z=p,C=m,W=g,B=S)):(R=h,D=f,G=m,et=S,h>=0?(x=c,M=l,T=d,I=u,z=p,C=v,W=g,B=_):(x=l,M=c,T=u,I=d,z=v,C=p,W=_,B=g)),R===0)return null;let H=x/R,Q=M/R,ot=1/R,$=T-H*D,Ct=I-Q*D,j=z-H*G,Mt=C-Q*G,bt=W-H*et,zt=B-Q*et,ut=bt*Mt-zt*j,At=$*zt-Ct*bt,ee=j*Ct-Mt*$;if(s){if(ut<0||At<0||ee<0)return null}else if((ut<0||At<0||ee<0)&&(ut>0||At>0||ee>0))return null;let Zt=ut+At+ee;if(Zt===0)return null;let Lt=ot*(ut*D+At*G+ee*et);return(Zt>0?Lt<0:Lt>0)?null:this.at(Lt/Zt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Dn=class extends qi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gs,this.combine=Jh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Pd=new Se,Os=new pl,Ba=new ei,Ld=new F,ka=new F,za=new F,Ha=new F,Ch=new F,Ga=new F,Dd=new F,Va=new F,qt=class extends sn{constructor(t=new Ne,e=new Dn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Ga.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],d=r[c];h!==0&&(Ch.fromBufferAttribute(d,t),o?Ga.addScaledVector(Ch,h):Ga.addScaledVector(Ch.sub(e),h))}e.add(Ga)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ba.copy(n.boundingSphere),Ba.applyMatrix4(r),Os.copy(t.ray).recast(t.near),!(Ba.containsPoint(Os.origin)===!1&&(Os.intersectSphere(Ba,Ld)===null||Os.origin.distanceToSquared(Ld)>(t.far-t.near)**2))&&(Pd.copy(r).invert(),Os.copy(t.ray).applyMatrix4(Pd),!(n.boundingBox!==null&&Os.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Os)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o[m.materialIndex],_=Math.max(m.start,f.start),S=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=_,E=S;y<E;y+=3){let b=a.getX(y),x=a.getX(y+1),M=a.getX(y+2);s=Wa(this,g,t,n,l,h,d,b,x,M),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=p,g=v;m<g;m+=3){let _=a.getX(m),S=a.getX(m+1),y=a.getX(m+2);s=Wa(this,o,t,n,l,h,d,_,S,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o[m.materialIndex],_=Math.max(m.start,f.start),S=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=_,E=S;y<E;y+=3){let b=y,x=y+1,M=y+2;s=Wa(this,g,t,n,l,h,d,b,x,M),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=p,g=v;m<g;m+=3){let _=m,S=m+1,y=m+2;s=Wa(this,o,t,n,l,h,d,_,S,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function tg(i,t,e,n,s,r,o,a){let c;if(t.side===pn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Ri,a),c===null)return null;Va.copy(a),Va.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Va);return l<e.near||l>e.far?null:{distance:l,point:Va.clone(),object:i}}function Wa(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,ka),i.getVertexPosition(c,za),i.getVertexPosition(l,Ha);let h=tg(i,t,e,n,ka,za,Ha,Dd);if(h){let d=new F;Vi.getBarycoord(Dd,ka,za,Ha,d),s&&(h.uv=Vi.getInterpolatedAttribute(s,a,c,l,d,new Et)),r&&(h.uv1=Vi.getInterpolatedAttribute(r,a,c,l,d,new Et)),o&&(h.normal=Vi.getInterpolatedAttribute(o,a,c,l,d,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new F,materialIndex:0};Vi.getNormal(ka,za,Ha,u.normal),h.face=u,h.barycoord=d}return h}var Yi=class extends Ln{constructor(t=null,e=1,n=1,s,r,o,a,c,l=Ke,h=Ke,d,u){super(null,o,a,c,l,h,s,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ur=class extends Ye{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},br=new Se,Nd=new Se,Xa=[],Ud=new Ai,eg=new Se,vo=new qt,Mo=new ei,Nn=class extends qt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ur(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,eg)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ai),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,br),Ud.copy(t.boundingBox).applyMatrix4(br),this.boundingBox.union(Ud)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ei),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,br),Mo.copy(t.boundingSphere).applyMatrix4(br),this.boundingSphere.union(Mo)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(vo.geometry=this.geometry,vo.material=this.material,vo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Mo.copy(this.boundingSphere),Mo.applyMatrix4(n),t.ray.intersectsSphere(Mo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,br),Nd.multiplyMatrices(n,br),vo.matrixWorld=Nd,vo.raycast(t,Xa);for(let o=0,a=Xa.length;o<a;o++){let c=Xa[o];c.instanceId=r,c.object=this,e.push(c)}Xa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ur(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Yi(new Float32Array(s*this.count),s,this.count,Yr,oi));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Bs=new ei,ng=new Et(.5,.5),qa=new F,xs=class{constructor(t=new fi,e=new fi,n=new fi,s=new fi,r=new fi,o=new fi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=jn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],v=r[9],m=r[10],g=r[11],_=r[12],S=r[13],y=r[14],E=r[15];if(s[0].setComponents(l-o,f-h,g-p,E-_).normalize(),s[1].setComponents(l+o,f+h,g+p,E+_).normalize(),s[2].setComponents(l+a,f+d,g+v,E+S).normalize(),s[3].setComponents(l-a,f-d,g-v,E-S).normalize(),n)s[4].setComponents(c,u,m,y).normalize(),s[5].setComponents(l-c,f-u,g-m,E-y).normalize();else if(s[4].setComponents(l-c,f-u,g-m,E-y).normalize(),e===jn)s[5].setComponents(l+c,f+u,g+m,E+y).normalize();else if(e===Cr)s[5].setComponents(c,u,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Bs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Bs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Bs)}intersectsSprite(t){Bs.center.set(0,0,0);let e=ng.distanceTo(t.center);return Bs.radius=.7071067811865476+e,Bs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Bs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(qa.x=s.normal.x>0?t.max.x:t.min.x,qa.y=s.normal.y>0?t.max.y:t.min.y,qa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(qa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Fd=new Se,ml=class i{constructor(){this.coordinateSystem=jn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Fd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new xs),n[s].setFromProjectionMatrix(Fd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new xs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Oo=class extends Ln{constructor(t=[],e=$s,n,s,r,o,a,c,l,h){super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var $i=class extends Ln{constructor(t,e,n=mi,s,r,o,a=Ke,c=Ke,l,h=Xi,d=1){if(h!==Xi&&h!==Qi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:d};super(u,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Pr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Bo=class extends $i{constructor(t,e=mi,n=$s,s,r,o=Ke,a=Ke,c,l=Xi){let h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ko=class extends Ln{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ni=class i extends Ne{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],d=[],u=0,f=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new he(l,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(d,2));function p(v,m,g,_,S,y,E,b,x,M,R){let T=y/x,I=E/M,D=y/2,z=E/2,C=b/2,G=x+1,W=M+1,B=0,et=0,H=new F;for(let Q=0;Q<W;Q++){let ot=Q*I-z;for(let $=0;$<G;$++){let Ct=$*T-D;H[v]=Ct*_,H[m]=ot*S,H[g]=C,l.push(H.x,H.y,H.z),H[v]=0,H[m]=0,H[g]=b>0?1:-1,h.push(H.x,H.y,H.z),d.push($/x),d.push(1-Q/M),B+=1}}for(let Q=0;Q<M;Q++)for(let ot=0;ot<x;ot++){let $=u+ot+G*Q,Ct=u+ot+G*(Q+1),j=u+(ot+1)+G*(Q+1),Mt=u+(ot+1)+G*Q;c.push($,Ct,Mt),c.push(Ct,j,Mt),et+=6}a.addGroup(f,et,R),f+=et,u+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},zs=class i extends Ne{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],c=[],l=[],h=e/2,d=Math.PI/2*t,u=e,f=2*d+u,p=n*2+r,v=s+1,m=new F,g=new F;for(let _=0;_<=p;_++){let S=0,y=0,E=0,b=0;if(_<=n){let R=_/n,T=R*Math.PI/2;y=-h-t*Math.cos(T),E=t*Math.sin(T),b=-t*Math.cos(T),S=R*d}else if(_<=n+r){let R=(_-n)/r;y=-h+R*e,E=t,b=0,S=d+R*u}else{let R=(_-n-r)/n,T=R*Math.PI/2;y=h+t*Math.sin(T),E=t*Math.cos(T),b=t*Math.sin(T),S=d+u+R*d}let x=Math.max(0,Math.min(1,S/f)),M=0;_===0?M=.5/s:_===p&&(M=-.5/s);for(let R=0;R<=s;R++){let T=R/s,I=T*Math.PI*2,D=Math.sin(I),z=Math.cos(I);g.x=-E*z,g.y=y,g.z=E*D,a.push(g.x,g.y,g.z),m.set(-E*z,b,E*D),m.normalize(),c.push(m.x,m.y,m.z),l.push(T+M,x)}if(_>0){let R=(_-1)*v;for(let T=0;T<s;T++){let I=R+T,D=R+T+1,z=_*v+T,C=_*v+T+1;o.push(I,D,z),o.push(D,C,z)}}}this.setIndex(o),this.setAttribute("position",new he(a,3)),this.setAttribute("normal",new he(c,3)),this.setAttribute("uv",new he(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Vn=class i extends Ne{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new F,h=new Et;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){let f=n+d/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[u]/t+1)/2,h.y=(o[u+1]/t+1)/2,c.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new he(o,3)),this.setAttribute("normal",new he(a,3)),this.setAttribute("uv",new he(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Zi=class i extends Ne{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],f=[],p=0,v=[],m=n/2,g=0;_(),o===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new he(d,3)),this.setAttribute("normal",new he(u,3)),this.setAttribute("uv",new he(f,2));function _(){let y=new F,E=new F,b=0,x=(e-t)/n;for(let M=0;M<=r;M++){let R=[],T=M/r,I=T*(e-t)+t;for(let D=0;D<=s;D++){let z=D/s,C=z*c+a,G=Math.sin(C),W=Math.cos(C);E.x=I*G,E.y=-T*n+m,E.z=I*W,d.push(E.x,E.y,E.z),y.set(G,x,W).normalize(),u.push(y.x,y.y,y.z),f.push(z,1-T),R.push(p++)}v.push(R)}for(let M=0;M<s;M++)for(let R=0;R<r;R++){let T=v[R][M],I=v[R+1][M],D=v[R+1][M+1],z=v[R][M+1];(t>0||R!==0)&&(h.push(T,I,z),b+=3),(e>0||R!==r-1)&&(h.push(I,D,z),b+=3)}l.addGroup(g,b,0),g+=b}function S(y){let E=p,b=new Et,x=new F,M=0,R=y===!0?t:e,T=y===!0?1:-1;for(let D=1;D<=s;D++)d.push(0,m*T,0),u.push(0,T,0),f.push(.5,.5),p++;let I=p;for(let D=0;D<=s;D++){let C=D/s*c+a,G=Math.cos(C),W=Math.sin(C);x.x=R*W,x.y=m*T,x.z=R*G,d.push(x.x,x.y,x.z),u.push(0,T,0),b.x=G*.5+.5,b.y=W*.5*T+.5,f.push(b.x,b.y),p++}for(let D=0;D<s;D++){let z=E+D,C=I+D;y===!0?h.push(C,C+1,z):h.push(C+1,C,z),M+=3}l.addGroup(g,M,y===!0?1:2),g+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},pi=class i extends Zi{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},zo=class i extends Ne{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new he(r,3)),this.setAttribute("normal",new he(r.slice(),3)),this.setAttribute("uv",new he(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let S=new F,y=new F,E=new F;for(let b=0;b<e.length;b+=3)f(e[b+0],S),f(e[b+1],y),f(e[b+2],E),c(S,y,E,_)}function c(_,S,y,E){let b=E+1,x=[];for(let M=0;M<=b;M++){x[M]=[];let R=_.clone().lerp(y,M/b),T=S.clone().lerp(y,M/b),I=b-M;for(let D=0;D<=I;D++)D===0&&M===b?x[M][D]=R:x[M][D]=R.clone().lerp(T,D/I)}for(let M=0;M<b;M++)for(let R=0;R<2*(b-M)-1;R++){let T=Math.floor(R/2);R%2===0?(u(x[M][T+1]),u(x[M+1][T]),u(x[M][T])):(u(x[M][T+1]),u(x[M+1][T+1]),u(x[M+1][T]))}}function l(_){let S=new F;for(let y=0;y<r.length;y+=3)S.x=r[y+0],S.y=r[y+1],S.z=r[y+2],S.normalize().multiplyScalar(_),r[y+0]=S.x,r[y+1]=S.y,r[y+2]=S.z}function h(){let _=new F;for(let S=0;S<r.length;S+=3){_.x=r[S+0],_.y=r[S+1],_.z=r[S+2];let y=m(_)/2/Math.PI+.5,E=g(_)/Math.PI+.5;o.push(y,1-E)}p(),d()}function d(){for(let _=0;_<o.length;_+=6){let S=o[_+0],y=o[_+2],E=o[_+4],b=Math.max(S,y,E),x=Math.min(S,y,E);b>.9&&x<.1&&(S<.2&&(o[_+0]+=1),y<.2&&(o[_+2]+=1),E<.2&&(o[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function f(_,S){let y=_*3;S.x=t[y+0],S.y=t[y+1],S.z=t[y+2]}function p(){let _=new F,S=new F,y=new F,E=new F,b=new Et,x=new Et,M=new Et;for(let R=0,T=0;R<r.length;R+=9,T+=6){_.set(r[R+0],r[R+1],r[R+2]),S.set(r[R+3],r[R+4],r[R+5]),y.set(r[R+6],r[R+7],r[R+8]),b.set(o[T+0],o[T+1]),x.set(o[T+2],o[T+3]),M.set(o[T+4],o[T+5]),E.copy(_).add(S).add(y).divideScalar(3);let I=m(E);v(b,T+0,_,I),v(x,T+2,S,I),v(M,T+4,y,I)}}function v(_,S,y,E){E<0&&_.x===1&&(o[S]=_.x-1),y.x===0&&y.z===0&&(o[S]=E/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function g(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Wn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ce("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],u=n[s+1]-h,f=(o-h)/u;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new Et:new F);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new F,s=[],r=[],o=[],a=new F,c=new Se;for(let f=0;f<=t;f++){let p=f/t;s[f]=this.getTangentAt(p,new F)}r[0]=new F,o[0]=new F;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),u<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(Me(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Me(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Fr=class extends Wn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new Et){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*h-f*d+this.aX,l=u*d+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},gl=class extends Fr{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function gu(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,d){let u=(o-r)/l-(a-r)/(l+h)+(a-o)/h,f=(a-o)/h-(c-o)/(h+d)+(c-a)/d;u*=h,f*=h,s(o,a,u,f)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Od=new F,Bd=new F,Ih=new gu,Ph=new gu,Lh=new gu,Or=class extends Wn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new F){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Bd.subVectors(s[0],s[1]).add(s[0]),l=Bd);let d=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Od.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Od),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(h),f);v<1e-4&&(v=1),p<1e-4&&(p=v),m<1e-4&&(m=v),Ih.initNonuniformCatmullRom(l.x,d.x,u.x,h.x,p,v,m),Ph.initNonuniformCatmullRom(l.y,d.y,u.y,h.y,p,v,m),Lh.initNonuniformCatmullRom(l.z,d.z,u.z,h.z,p,v,m)}else this.curveType==="catmullrom"&&(Ih.initCatmullRom(l.x,d.x,u.x,h.x,this.tension),Ph.initCatmullRom(l.y,d.y,u.y,h.y,this.tension),Lh.initCatmullRom(l.z,d.z,u.z,h.z,this.tension));return n.set(Ih.calc(c),Ph.calc(c),Lh.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new F().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function kd(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function ig(i,t){let e=1-i;return e*e*t}function sg(i,t){return 2*(1-i)*i*t}function rg(i,t){return i*i*t}function wo(i,t,e,n){return ig(i,t)+sg(i,e)+rg(i,n)}function og(i,t){let e=1-i;return e*e*e*t}function ag(i,t){let e=1-i;return 3*e*e*i*t}function lg(i,t){return 3*(1-i)*i*i*t}function cg(i,t){return i*i*i*t}function Eo(i,t,e,n,s){return og(i,t)+ag(i,e)+lg(i,n)+cg(i,s)}var Ho=class extends Wn{constructor(t=new Et,e=new Et,n=new Et,s=new Et){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new Et){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Eo(t,s.x,r.x,o.x,a.x),Eo(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},xl=class extends Wn{constructor(t=new F,e=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new F){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Eo(t,s.x,r.x,o.x,a.x),Eo(t,s.y,r.y,o.y,a.y),Eo(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Go=class extends Wn{constructor(t=new Et,e=new Et){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Et){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Et){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},_l=class extends Wn{constructor(t=new F,e=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new F){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new F){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Vo=class extends Wn{constructor(t=new Et,e=new Et,n=new Et){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Et){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(wo(t,s.x,r.x,o.x),wo(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Wo=class extends Wn{constructor(t=new F,e=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new F){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(wo(t,s.x,r.x,o.x),wo(t,s.y,r.y,o.y),wo(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Xo=class extends Wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Et){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return n.set(kd(a,c.x,l.x,h.x,d.x),kd(a,c.y,l.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new Et().fromArray(s))}return this}},yl=Object.freeze({__proto__:null,ArcCurve:gl,CatmullRomCurve3:Or,CubicBezierCurve:Ho,CubicBezierCurve3:xl,EllipseCurve:Fr,LineCurve:Go,LineCurve3:_l,QuadraticBezierCurve:Vo,QuadraticBezierCurve3:Wo,SplineCurve:Xo}),vl=class extends Wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new yl[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new yl[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Ji=class extends vl{constructor(t){super(),this.type="Path",this.currentPoint=new Et,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Go(this.currentPoint.clone(),new Et(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Vo(this.currentPoint.clone(),new Et(t,e),new Et(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new Ho(this.currentPoint.clone(),new Et(t,e),new Et(n,s),new Et(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Xo(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new Fr(t,e,n,s,r,o,a,c);if(this.curves.length>0){let d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Un=class extends Ji{constructor(t){super(t),this.uuid=As(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Ji().fromJSON(s))}return this}};function hg(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Bf(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=mg(i,t,r,e)),i.length>80*e){a=i[0],c=i[1];let h=a,d=c;for(let u=e;u<s;u+=e){let f=i[u],p=i[u+1];f<a&&(a=f),p<c&&(c=p),f>h&&(h=f),p>d&&(d=p)}l=Math.max(h-a,d-c),l=l!==0?32767/l:0}return qo(r,o,e,a,c,l,0),o}function Bf(i,t,e,n,s){let r;if(s===Tg(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=zd(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=zd(o/n|0,i[o],i[o+1],r);return r&&Br(r,r.next)&&($o(r),r=r.next),r}function Hs(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Br(e,e.next)||qe(e.prev,e,e.next)===0)){if($o(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function qo(i,t,e,n,s,r,o){if(!i)return;!o&&r&&vg(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?dg(i,n,s,r):ug(i)){t.push(c.i,i.i,l.i),$o(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=fg(Hs(i),t),qo(i,t,e,n,s,r,2)):o===2&&pg(i,t,e,n,s,r):qo(Hs(i),t,e,n,s,r,1);break}}}function ug(i){let t=i.prev,e=i,n=i.next;if(qe(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,h=Math.min(s,r,o),d=Math.min(a,c,l),u=Math.max(s,r,o),f=Math.max(a,c,l),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=u&&p.y>=d&&p.y<=f&&So(s,a,r,c,o,l,p.x,p.y)&&qe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function dg(i,t,e,n){let s=i.prev,r=i,o=i.next;if(qe(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,d=r.y,u=o.y,f=Math.min(a,c,l),p=Math.min(h,d,u),v=Math.max(a,c,l),m=Math.max(h,d,u),g=Bh(f,p,t,e,n),_=Bh(v,m,t,e,n),S=i.prevZ,y=i.nextZ;for(;S&&S.z>=g&&y&&y.z<=_;){if(S.x>=f&&S.x<=v&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&So(a,h,c,d,l,u,S.x,S.y)&&qe(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=f&&y.x<=v&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&So(a,h,c,d,l,u,y.x,y.y)&&qe(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=g;){if(S.x>=f&&S.x<=v&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&So(a,h,c,d,l,u,S.x,S.y)&&qe(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=v&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&So(a,h,c,d,l,u,y.x,y.y)&&qe(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function fg(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Br(n,s)&&zf(n,e,e.next,s)&&Yo(n,s)&&Yo(s,n)&&(t.push(n.i,e.i,s.i),$o(e),$o(e.next),e=i=s),e=e.next}while(e!==i);return Hs(e)}function pg(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&bg(o,a)){let c=Hf(o,a);o=Hs(o,o.next),c=Hs(c,c.next),qo(o,t,e,n,s,r,0),qo(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function mg(i,t,e,n){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=Bf(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(Sg(l))}s.sort(gg);for(let r=0;r<s.length;r++)e=xg(s[r],e);return e}function gg(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function xg(i,t){let e=_g(i,t);if(!e)return t;let n=Hf(e,i);return Hs(n,n.next),Hs(e,e.next)}function _g(i,t){let e=t,n=i.x,s=i.y,r=-1/0,o;if(Br(i,e))return e;do{if(Br(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=n&&d>r&&(r=d,o=e.x<e.next.x?e:e.next,d===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;e=o;do{if(n>=e.x&&e.x>=c&&n!==e.x&&kf(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){let d=Math.abs(s-e.y)/(n-e.x);Yo(e,i)&&(d<h||d===h&&(e.x>o.x||e.x===o.x&&yg(o,e)))&&(o=e,h=d)}e=e.next}while(e!==a);return o}function yg(i,t){return qe(i.prev,i,t.prev)<0&&qe(t.next,i,i.next)<0}function vg(i,t,e,n){let s=i;do s.z===0&&(s.z=Bh(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Mg(s)}function Mg(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Bh(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Sg(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function kf(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function So(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&kf(i,t,e,n,s,r,o,a)}function bg(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!wg(i,t)&&(Yo(i,t)&&Yo(t,i)&&Eg(i,t)&&(qe(i.prev,i,t.prev)||qe(i,t.prev,t))||Br(i,t)&&qe(i.prev,i,i.next)>0&&qe(t.prev,t,t.next)>0)}function qe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Br(i,t){return i.x===t.x&&i.y===t.y}function zf(i,t,e,n){let s=$a(qe(i,t,e)),r=$a(qe(i,t,n)),o=$a(qe(e,n,i)),a=$a(qe(e,n,t));return!!(s!==r&&o!==a||s===0&&Ya(i,e,t)||r===0&&Ya(i,n,t)||o===0&&Ya(e,i,n)||a===0&&Ya(e,t,n))}function Ya(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function $a(i){return i>0?1:i<0?-1:0}function wg(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&zf(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Yo(i,t){return qe(i.prev,i,i.next)<0?qe(i,t,i.next)>=0&&qe(i,i.prev,t)>=0:qe(i,t,i.prev)<0||qe(i,i.next,t)<0}function Eg(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Hf(i,t){let e=kh(i.i,i.x,i.y),n=kh(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function zd(i,t,e,n){let s=kh(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function $o(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function kh(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Tg(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var zh=class{static triangulate(t,e,n=2){return hg(t,e,n)}},Ei=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Hd(t),Gd(n,t);let o=t.length;e.forEach(Hd);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,Gd(n,e[c]);let a=zh.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function Hd(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Gd(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var _s=class i extends Ne{constructor(t=new Un([new Et(.5,.5),new Et(-.5,.5),new Et(-.5,-.5),new Et(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new he(s,3)),this.setAttribute("uv",new he(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,_=e.UVGenerator!==void 0?e.UVGenerator:Ag,S,y=!1,E,b,x,M;if(g){S=g.getSpacedPoints(h),y=!0,u=!1;let it=g.isCatmullRomCurve3?g.closed:!1;E=g.computeFrenetFrames(h,it),b=new F,x=new F,M=new F}u||(m=0,f=0,p=0,v=0);let R=a.extractPoints(l),T=R.shape,I=R.holes;if(!Ei.isClockWise(T)){T=T.reverse();for(let it=0,vt=I.length;it<vt;it++){let tt=I[it];Ei.isClockWise(tt)&&(I[it]=tt.reverse())}}function z(it){let tt=10000000000000001e-36,Y=it[0];for(let L=1;L<=it.length;L++){let Z=L%it.length,J=it[Z],nt=J.x-Y.x,st=J.y-Y.y,yt=nt*nt+st*st,U=Math.max(Math.abs(J.x),Math.abs(J.y),Math.abs(Y.x),Math.abs(Y.y)),ne=tt*U*U;if(yt<=ne){it.splice(Z,1),L--;continue}Y=J}}z(T),I.forEach(z);let C=I.length,G=T;for(let it=0;it<C;it++){let vt=I[it];T=T.concat(vt)}function W(it,vt,tt){return vt||ue("ExtrudeGeometry: vec does not exist"),it.clone().addScaledVector(vt,tt)}let B=T.length;function et(it,vt,tt){let Y,L,Z,J=it.x-vt.x,nt=it.y-vt.y,st=tt.x-it.x,yt=tt.y-it.y,U=J*J+nt*nt,ne=J*yt-nt*st;if(Math.abs(ne)>Number.EPSILON){let Nt=Math.sqrt(U),St=Math.sqrt(st*st+yt*yt),ft=vt.x-nt/Nt,jt=vt.y+J/Nt,Pt=tt.x-yt/St,Qt=tt.y+st/St,P=((Pt-ft)*yt-(Qt-jt)*st)/(J*yt-nt*st);Y=ft+J*P-it.x,L=jt+nt*P-it.y;let w=Y*Y+L*L;if(w<=2)return new Et(Y,L);Z=Math.sqrt(w/2)}else{let Nt=!1;J>Number.EPSILON?st>Number.EPSILON&&(Nt=!0):J<-Number.EPSILON?st<-Number.EPSILON&&(Nt=!0):Math.sign(nt)===Math.sign(yt)&&(Nt=!0),Nt?(Y=-nt,L=J,Z=Math.sqrt(U)):(Y=J,L=nt,Z=Math.sqrt(U/2))}return new Et(Y/Z,L/Z)}let H=[];for(let it=0,vt=G.length,tt=vt-1,Y=it+1;it<vt;it++,tt++,Y++)tt===vt&&(tt=0),Y===vt&&(Y=0),H[it]=et(G[it],G[tt],G[Y]);let Q=[],ot,$=H.concat();for(let it=0,vt=C;it<vt;it++){let tt=I[it];ot=[];for(let Y=0,L=tt.length,Z=L-1,J=Y+1;Y<L;Y++,Z++,J++)Z===L&&(Z=0),J===L&&(J=0),ot[Y]=et(tt[Y],tt[Z],tt[J]);Q.push(ot),$=$.concat(ot)}let Ct;if(m===0)Ct=Ei.triangulateShape(G,I);else{let it=[],vt=[];for(let tt=0;tt<m;tt++){let Y=tt/m,L=f*Math.cos(Y*Math.PI/2),Z=p*Math.sin(Y*Math.PI/2)+v;for(let J=0,nt=G.length;J<nt;J++){let st=W(G[J],H[J],Z);At(st.x,st.y,-L),Y===0&&it.push(st)}for(let J=0,nt=C;J<nt;J++){let st=I[J];ot=Q[J];let yt=[];for(let U=0,ne=st.length;U<ne;U++){let Nt=W(st[U],ot[U],Z);At(Nt.x,Nt.y,-L),Y===0&&yt.push(Nt)}Y===0&&vt.push(yt)}}Ct=Ei.triangulateShape(it,vt)}let j=Ct.length,Mt=p+v;for(let it=0;it<B;it++){let vt=u?W(T[it],$[it],Mt):T[it];y?(x.copy(E.normals[0]).multiplyScalar(vt.x),b.copy(E.binormals[0]).multiplyScalar(vt.y),M.copy(S[0]).add(x).add(b),At(M.x,M.y,M.z)):At(vt.x,vt.y,0)}for(let it=1;it<=h;it++)for(let vt=0;vt<B;vt++){let tt=u?W(T[vt],$[vt],Mt):T[vt];y?(x.copy(E.normals[it]).multiplyScalar(tt.x),b.copy(E.binormals[it]).multiplyScalar(tt.y),M.copy(S[it]).add(x).add(b),At(M.x,M.y,M.z)):At(tt.x,tt.y,d/h*it)}for(let it=m-1;it>=0;it--){let vt=it/m,tt=f*Math.cos(vt*Math.PI/2),Y=p*Math.sin(vt*Math.PI/2)+v;for(let L=0,Z=G.length;L<Z;L++){let J=W(G[L],H[L],Y);At(J.x,J.y,d+tt)}for(let L=0,Z=I.length;L<Z;L++){let J=I[L];ot=Q[L];for(let nt=0,st=J.length;nt<st;nt++){let yt=W(J[nt],ot[nt],Y);y?At(yt.x,yt.y+S[h-1].y,S[h-1].x+tt):At(yt.x,yt.y,d+tt)}}}bt(),zt();function bt(){let it=s.length/3;if(u){let vt=0,tt=B*vt;for(let Y=0;Y<j;Y++){let L=Ct[Y];ee(L[2]+tt,L[1]+tt,L[0]+tt)}vt=h+m*2,tt=B*vt;for(let Y=0;Y<j;Y++){let L=Ct[Y];ee(L[0]+tt,L[1]+tt,L[2]+tt)}}else{for(let vt=0;vt<j;vt++){let tt=Ct[vt];ee(tt[2],tt[1],tt[0])}for(let vt=0;vt<j;vt++){let tt=Ct[vt];ee(tt[0]+B*h,tt[1]+B*h,tt[2]+B*h)}}n.addGroup(it,s.length/3-it,0)}function zt(){let it=s.length/3,vt=0;ut(G,vt),vt+=G.length;for(let tt=0,Y=I.length;tt<Y;tt++){let L=I[tt];ut(L,vt),vt+=L.length}n.addGroup(it,s.length/3-it,1)}function ut(it,vt){let tt=it.length;for(;--tt>=0;){let Y=tt,L=tt-1;L<0&&(L=it.length-1);for(let Z=0,J=h+m*2;Z<J;Z++){let nt=B*Z,st=B*(Z+1),yt=vt+Y+nt,U=vt+L+nt,ne=vt+L+st,Nt=vt+Y+st;Zt(yt,U,ne,Nt)}}}function At(it,vt,tt){c.push(it),c.push(vt),c.push(tt)}function ee(it,vt,tt){Lt(it),Lt(vt),Lt(tt);let Y=s.length/3,L=_.generateTopUV(n,s,Y-3,Y-2,Y-1);Yt(L[0]),Yt(L[1]),Yt(L[2])}function Zt(it,vt,tt,Y){Lt(it),Lt(vt),Lt(Y),Lt(vt),Lt(tt),Lt(Y);let L=s.length/3,Z=_.generateSideWallUV(n,s,L-6,L-3,L-2,L-1);Yt(Z[0]),Yt(Z[1]),Yt(Z[3]),Yt(Z[1]),Yt(Z[2]),Yt(Z[3])}function Lt(it){s.push(c[it*3+0]),s.push(c[it*3+1]),s.push(c[it*3+2])}function Yt(it){r.push(it.x),r.push(it.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Rg(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new yl[s.type]().fromJSON(s)),new i(n,t.options)}},Ag={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new Et(r,o),new Et(a,c),new Et(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],d=t[n*3+2],u=t[s*3],f=t[s*3+1],p=t[s*3+2],v=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new Et(o,1-c),new Et(l,1-d),new Et(u,1-p),new Et(v,1-g)]:[new Et(a,1-c),new Et(h,1-d),new Et(f,1-p),new Et(m,1-g)]}};function Rg(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ii=class i extends zo{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Zo=class i extends Ne{constructor(t=[new Et(0,-.5),new Et(.5,0),new Et(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Me(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,d=new F,u=new Et,f=new F,p=new F,v=new F,m=0,g=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:m=t[_+1].x-t[_].x,g=t[_+1].y-t[_].y,f.x=g*1,f.y=-m,f.z=g*0,v.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:v.normalize(),c.push(v.x,v.y,v.z);break;default:m=t[_+1].x-t[_].x,g=t[_+1].y-t[_].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),c.push(f.x,f.y,f.z),v.copy(p)}for(let _=0;_<=e;_++){let S=n+_*h*s,y=Math.sin(S),E=Math.cos(S);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*y,d.y=t[b].y,d.z=t[b].x*E,o.push(d.x,d.y,d.z),u.x=_/e,u.y=b/(t.length-1),a.push(u.x,u.y);let x=c[3*b+0]*y,M=c[3*b+1],R=c[3*b+0]*E;l.push(x,M,R)}}for(let _=0;_<e;_++)for(let S=0;S<t.length-1;S++){let y=S+_*t.length,E=y,b=y+t.length,x=y+t.length+1,M=y+1;r.push(E,b,M),r.push(x,M,b)}this.setIndex(r),this.setAttribute("position",new he(o,3)),this.setAttribute("uv",new he(a,2)),this.setAttribute("normal",new he(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}},Gs=class i extends zo{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},si=class i extends Ne{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,d=t/a,u=e/c,f=[],p=[],v=[],m=[];for(let g=0;g<h;g++){let _=g*u-o;for(let S=0;S<l;S++){let y=S*d-r;p.push(y,-_,0),v.push(0,0,1),m.push(S/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let _=0;_<a;_++){let S=_+l*g,y=_+l*(g+1),E=_+1+l*(g+1),b=_+1+l*g;f.push(S,y,b),f.push(y,E,b)}this.setIndex(f),this.setAttribute("position",new he(p,3)),this.setAttribute("normal",new he(v,3)),this.setAttribute("uv",new he(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},ys=class i extends Ne{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],c=[],l=[],h=[],d=t,u=(e-t)/s,f=new F,p=new Et;for(let v=0;v<=s;v++){for(let m=0;m<=n;m++){let g=r+m/n*o;f.x=d*Math.cos(g),f.y=d*Math.sin(g),c.push(f.x,f.y,f.z),l.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,h.push(p.x,p.y)}d+=u}for(let v=0;v<s;v++){let m=v*(n+1);for(let g=0;g<n;g++){let _=g+m,S=_,y=_+n+1,E=_+n+2,b=_+1;a.push(S,y,b),a.push(y,E,b)}}this.setIndex(a),this.setAttribute("position",new he(c,3)),this.setAttribute("normal",new he(l,3)),this.setAttribute("uv",new he(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},vs=class i extends Ne{constructor(t=new Un([new Et(0,.5),new Et(-.5,-.5),new Et(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new he(s,3)),this.setAttribute("normal",new he(r,3)),this.setAttribute("uv",new he(o,2));function l(h){let d=s.length/3,u=h.extractPoints(e),f=u.shape,p=u.holes;Ei.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){let _=p[m];Ei.isClockWise(_)===!0&&(p[m]=_.reverse())}let v=Ei.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){let _=p[m];f=f.concat(_)}for(let m=0,g=f.length;m<g;m++){let _=f[m];s.push(_.x,_.y,0),r.push(0,0,1),o.push(_.x,_.y)}for(let m=0,g=v.length;m<g;m++){let _=v[m],S=_[0]+d,y=_[1]+d,E=_[2]+d;n.push(S,y,E),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return Cg(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let o=e[t.shapes[s]];n.push(o)}return new i(n,t.curveSegments)}};function Cg(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}var kr=class i extends Ne{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],d=new F,u=new F,f=[],p=[],v=[],m=[];for(let g=0;g<=n;g++){let _=[],S=g/n,y=o+S*a,E=t*Math.cos(y),b=Math.sqrt(t*t-E*E),x=0;g===0&&o===0?x=.5/e:g===n&&c===Math.PI&&(x=-.5/e);for(let M=0;M<=e;M++){let R=M/e,T=s+R*r;d.x=-b*Math.cos(T),d.y=E,d.z=b*Math.sin(T),p.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),m.push(R+x,1-S),_.push(l++)}h.push(_)}for(let g=0;g<n;g++)for(let _=0;_<e;_++){let S=h[g][_+1],y=h[g][_],E=h[g+1][_],b=h[g+1][_+1];(g!==0||o>0)&&f.push(S,y,b),(g!==n-1||c<Math.PI)&&f.push(y,E,b)}this.setIndex(f),this.setAttribute("position",new he(p,3)),this.setAttribute("normal",new he(v,3)),this.setAttribute("uv",new he(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Vs=class i extends Ne{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],d=[],u=new F,f=new F,p=new F;for(let v=0;v<=n;v++){let m=o+v/n*a;for(let g=0;g<=s;g++){let _=g/s*r;f.x=(t+e*Math.cos(m))*Math.cos(_),f.y=(t+e*Math.cos(m))*Math.sin(_),f.z=e*Math.sin(m),l.push(f.x,f.y,f.z),u.x=t*Math.cos(_),u.y=t*Math.sin(_),p.subVectors(f,u).normalize(),h.push(p.x,p.y,p.z),d.push(g/s),d.push(v/n)}}for(let v=1;v<=n;v++)for(let m=1;m<=s;m++){let g=(s+1)*v+m-1,_=(s+1)*(v-1)+m-1,S=(s+1)*(v-1)+m,y=(s+1)*v+m;c.push(g,_,y),c.push(_,S,y)}this.setIndex(c),this.setAttribute("position",new he(l,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var zr=class i extends Ne{constructor(t=new Wo(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new F,c=new F,l=new Et,h=new F,d=[],u=[],f=[],p=[];v(),this.setIndex(p),this.setAttribute("position",new he(d,3)),this.setAttribute("normal",new he(u,3)),this.setAttribute("uv",new he(f,2));function v(){for(let S=0;S<e;S++)m(S);m(r===!1?e:0),_(),g()}function m(S){h=t.getPointAt(S/e,h);let y=o.normals[S],E=o.binormals[S];for(let b=0;b<=s;b++){let x=b/s*Math.PI*2,M=Math.sin(x),R=-Math.cos(x);c.x=R*y.x+M*E.x,c.y=R*y.y+M*E.y,c.z=R*y.z+M*E.z,c.normalize(),u.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,d.push(a.x,a.y,a.z)}}function g(){for(let S=1;S<=e;S++)for(let y=1;y<=s;y++){let E=(s+1)*(S-1)+(y-1),b=(s+1)*S+(y-1),x=(s+1)*S+y,M=(s+1)*(S-1)+y;p.push(E,b,M),p.push(b,x,M)}}function _(){for(let S=0;S<=e;S++)for(let y=0;y<=s;y++)l.x=S/e,l.y=y/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new yl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Js(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Vd(s))s.isRenderTargetTexture?(ce("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Vd(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Mn(i){let t={};for(let e=0;e<i.length;e++){let n=Js(i[e]);for(let s in n)t[s]=n[s]}return t}function Vd(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Ig(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function xu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:we.workingColorSpace}var Gf={clone:Js,merge:Mn},Pg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Lg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Xn=class extends qi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Pg,this.fragmentShader=Lg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Js(t.uniforms),this.uniformsGroups=Ig(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Jt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Et().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new He().fromArray(s.value);break;case"m3":this.uniforms[n].value=new me().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Se().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ml=class extends Xn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Hr=class extends qi{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Jt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Mc,this.normalScale=new Et(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Sl=class extends qi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Mf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},bl=class extends qi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function wr(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Za(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ms=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},wl=class extends Ms{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Uh,endingEnd:Uh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Fh:r=t,a=2*e-n;break;case Oh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Fh:o=t,c=2*n-e;break;case Oh:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(n-e)/(s-e),v=p*p,m=v*p,g=-u*m+2*u*v-u*p,_=(1+u)*m+(-1.5-2*u)*v+(-.5+u)*p+1,S=(-1-f)*m+(1.5+f)*v+.5*p,y=f*m-f*v;for(let E=0;E!==a;++E)r[E]=g*o[h+E]+_*o[l+E]+S*o[c+E]+y*o[d+E];return r}},El=class extends Ms{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),d=1-h;for(let u=0;u!==a;++u)r[u]=o[l+u]*d+o[c+u]*h;return r}},Tl=class extends Ms{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Al=class extends Ms{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(n-e)/(s-e),v=1-p;for(let m=0;m!==a;++m)r[m]=o[l+m]*v+o[c+m]*p;return r}let u=a*2,f=t-1;for(let p=0;p!==a;++p){let v=o[l+p],m=o[c+p],g=f*u+p*2,_=d[g],S=d[g+1],y=t*u+p*2,E=h[y],b=h[y+1],x=Ng(n,e,_,E,s);r[p]=Vf(x,v,S,b,m)}return r}};function Vf(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Dg(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Ng(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=Vf(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Dg(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var qn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=wr(e,this.TimeBufferType),this.values=wr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:wr(t.times,Array),values:wr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Za(t.settings)&&(n.settings={inTangents:wr(t.settings.inTangents,Array),outTangents:wr(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Tl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new El(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new wl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Al(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case To:e=this.InterpolantFactoryMethodDiscrete;break;case cl:e=this.InterpolantFactoryMethodLinear;break;case Qa:e=this.InterpolantFactoryMethodSmooth;break;case Nh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ce("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return To;case this.InterpolantFactoryMethodLinear:return cl;case this.InterpolantFactoryMethodSmooth:return Qa;case this.InterpolantFactoryMethodBezier:return Nh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Za(this.settings)&&(Wd(this.settings.inTangents,t),Wd(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Za(this.settings)&&(Xd(this.settings.inTangents,t),Xd(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ue("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ue("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){ue("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){ue("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&F0(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){ue("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Qa,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let d=a*n,u=d-n,f=d+n;for(let p=0;p!==n;++p){let v=e[d+p];if(v!==e[u+p]||v!==e[f+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let d=a*n,u=o*n;for(let f=0;f!==n;++f)e[u+f]=e[d+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Za(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Wd(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Xd(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}qn.prototype.ValueTypeName="";qn.prototype.TimeBufferType=Float32Array;qn.prototype.ValueBufferType=Float32Array;qn.prototype.DefaultInterpolation=cl;var Ss=class extends qn{constructor(t,e,n){super(t,e,n)}};Ss.prototype.ValueTypeName="bool";Ss.prototype.ValueBufferType=Array;Ss.prototype.DefaultInterpolation=To;Ss.prototype.InterpolantFactoryMethodLinear=void 0;Ss.prototype.InterpolantFactoryMethodSmooth=void 0;var Rl=class extends qn{constructor(t,e,n,s){super(t,e,n,s)}};Rl.prototype.ValueTypeName="color";var Cl=class extends qn{constructor(t,e,n,s){super(t,e,n,s)}};Cl.prototype.ValueTypeName="number";var Il=class extends Ms{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)ti.slerpFlat(r,0,o,l-a,o,l,c);return r}},Jo=class extends qn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Il(this.times,this.values,this.getValueSize(),t)}};Jo.prototype.ValueTypeName="quaternion";Jo.prototype.InterpolantFactoryMethodSmooth=void 0;var bs=class extends qn{constructor(t,e,n){super(t,e,n)}};bs.prototype.ValueTypeName="string";bs.prototype.ValueBufferType=Array;bs.prototype.DefaultInterpolation=To;bs.prototype.InterpolantFactoryMethodLinear=void 0;bs.prototype.InterpolantFactoryMethodSmooth=void 0;var Pl=class extends qn{constructor(t,e,n,s){super(t,e,n,s)}};Pl.prototype.ValueTypeName="vector";var Ll=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let f=l[d],p=l[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Wf=new Ll,Dl=class{constructor(t){this.manager=t!==void 0?t:Wf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Dl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Gr=class extends sn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Jt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Ko=class extends Gr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Jt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Dh=new Se,qd=new F,Yd=new F,Qo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Et(512,512),this.mapType=Fn,this.map=null,this.mapPass=null,this.matrix=new Se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xs,this._frameExtents=new Et(1,1),this._viewportCount=1,this._viewports=[new He(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;qd.setFromMatrixPosition(t.matrixWorld),e.position.copy(qd),Yd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Yd),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Dh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Dh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Cr||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(Dh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ja=new F,Ka=new ti,bi=new F,jo=class extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Se,this.projectionMatrix=new Se,this.projectionMatrixInverse=new Se,this.coordinateSystem=jn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ja,Ka,bi),bi.x===1&&bi.y===1&&bi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ja,Ka,bi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(Ja,Ka,bi),bi.x===1&&bi.y===1&&bi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ja,Ka,bi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ms=new F,$d=new Et,Zd=new Et,vn=class extends jo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=hl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(lh*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return hl*2*Math.atan(Math.tan(lh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ms.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ms.x,ms.y).multiplyScalar(-t/ms.z),ms.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ms.x,ms.y).multiplyScalar(-t/ms.z)}getViewSize(t,e){return this.getViewBounds(t,$d,Zd),e.subVectors(Zd,$d)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(lh*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Hh=class extends Qo{constructor(){super(new vn(90,1,.5,500)),this.isPointLightShadow=!0}},ta=class extends Gr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Hh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Ws=class extends jo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Gh=class extends Qo{constructor(){super(new Ws(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ea=class extends Gr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.shadow=new Gh}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Er=-90,Tr=1,Vr=class extends sn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new vn(Er,Tr,t,e);s.layers=this.layers,this.add(s);let r=new vn(Er,Tr,t,e);r.layers=this.layers,this.add(r);let o=new vn(Er,Tr,t,e);o.layers=this.layers,this.add(o);let a=new vn(Er,Tr,t,e);a.layers=this.layers,this.add(a);let c=new vn(Er,Tr,t,e);c.layers=this.layers,this.add(c);let l=new vn(Er,Tr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===jn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Cr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Nl=class extends vn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var _u="\\[\\]\\.:\\/",Ug=new RegExp("["+_u+"]","g"),yu="[^"+_u+"]",Fg="[^"+_u.replace("\\.","")+"]",Og=/((?:WC+[\/:])*)/.source.replace("WC",yu),Bg=/(WCOD+)?/.source.replace("WCOD",Fg),kg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",yu),zg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",yu),Hg=new RegExp("^"+Og+Bg+kg+zg+"$"),Gg=["material","materials","bones","map"],Vh=class{constructor(t,e,n){let s=n||ze.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ze=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ug,"")}static parseTrackName(t){let e=Hg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Gg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ce("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ue("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ue("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ue("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){ue("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){ue("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;ue("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ze.Composite=Vh;ze.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ze.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ze.prototype.GetterByBindingType=[ze.prototype._getValue_direct,ze.prototype._getValue_array,ze.prototype._getValue_arrayElement,ze.prototype._getValue_toArray];ze.prototype.SetterByBindingTypeAndVersioning=[[ze.prototype._setValue_direct,ze.prototype._setValue_direct_setNeedsUpdate,ze.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ze.prototype._setValue_array,ze.prototype._setValue_array_setNeedsUpdate,ze.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ze.prototype._setValue_arrayElement,ze.prototype._setValue_arrayElement_setNeedsUpdate,ze.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ze.prototype._setValue_fromArray,ze.prototype._setValue_fromArray_setNeedsUpdate,ze.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var CS=new Float32Array(1);var Eu=class Eu{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Eu.prototype.isMatrix2=!0;var Wh=Eu;function vu(i,t,e,n){let s=Vg(n);switch(e){case cu:return i*t;case Yr:return i*t/s.components*s.byteLength;case Gl:return i*t/s.components*s.byteLength;case Ts:return i*t*2/s.components*s.byteLength;case Vl:return i*t*2/s.components*s.byteLength;case hu:return i*t*3/s.components*s.byteLength;case $n:return i*t*4/s.components*s.byteLength;case Wl:return i*t*4/s.components*s.byteLength;case ia:case sa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ra:case oa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ql:case $l:return Math.max(i,16)*Math.max(t,8)/4;case Xl:case Yl:return Math.max(i,8)*Math.max(t,8)/2;case Zl:case Jl:case Ql:case jl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Kl:case aa:case tc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ec:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case nc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ic:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case sc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case rc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case oc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ac:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case lc:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case cc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case hc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case uc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case dc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case fc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case pc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case mc:case gc:case xc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case _c:case yc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case la:case vc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Vg(i){switch(i){case Fn:case ru:return{byteLength:1,components:1};case qr:case ou:case gi:return{byteLength:2,components:1};case zl:case Hl:return{byteLength:2,components:4};case mi:case kl:case oi:return{byteLength:4,components:1};case au:case lu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?ce("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function dp(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Zg(i){let t=new WeakMap;function e(a,c){let l=a.array,h=a.usage,d=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,l){let h=c.array,d=c.updateRanges;if(i.bindBuffer(l,a),d.length===0)i.bufferSubData(l,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){let p=d[u],v=d[f];v.start<=p.start+p.count+1?p.count=Math.max(p.count,v.start+v.count-p.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){let v=d[f];i.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Jg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Kg=`#ifdef USE_ALPHAHASH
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
#endif`,Qg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,jg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,tx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ex=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,nx=`#ifdef USE_AOMAP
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
#endif`,ix=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,sx=`#ifdef USE_BATCHING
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
#endif`,rx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ox=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ax=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,cx=`#ifdef USE_IRIDESCENCE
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
#endif`,hx=`#ifdef USE_BUMPMAP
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
#endif`,ux=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,dx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,fx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,px=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,mx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,gx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,xx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_x=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,yx=`#define PI 3.141592653589793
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
} // validated`,vx=`vec3 transformedNormal = objectNormal;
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
#endif`,Mx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Sx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,bx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,wx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ex="gl_FragColor = linearToOutputTexel( gl_FragColor );",Tx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ax=`#ifdef USE_ENVMAP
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
#endif`,Rx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Cx=`#ifdef USE_ENVMAP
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
#endif`,Ix=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Px=`#ifdef USE_ENVMAP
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
#endif`,Lx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Dx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Nx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ux=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Fx=`#ifdef USE_GRADIENTMAP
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
}`,Ox=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,kx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,zx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Hx=`#ifdef USE_ENVMAP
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
#endif`,Gx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Vx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Wx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Xx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,qx=`PhysicalMaterial material;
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
#endif`,Yx=`uniform sampler2D dfgLUT;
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
}`,$x=`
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
#endif`,Zx=`#if defined( RE_IndirectDiffuse )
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
#endif`,Jx=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kx=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Qx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,jx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,t_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,n_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,i_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,s_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,r_=`#if defined( USE_POINTS_UV )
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
#endif`,o_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,a_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,l_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,c_=`#if defined( USE_MORPHCOLORS )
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
#endif`,h_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,u_=`#ifdef USE_MORPHTARGETS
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
#endif`,d_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,p_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,m_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,g_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,__=`#ifdef USE_NORMALMAP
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
#endif`,y_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,v_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,M_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,S_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,b_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,w_=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,E_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,T_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,A_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,R_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,C_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,I_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,P_=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,L_=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,D_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,N_=`float getShadowMask() {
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
}`,U_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,F_=`#ifdef USE_SKINNING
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
#endif`,O_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,B_=`#ifdef USE_SKINNING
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
#endif`,k_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,z_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,H_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,G_=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,V_=`#ifdef USE_TRANSMISSION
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
#endif`,W_=`#ifdef USE_TRANSMISSION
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
#endif`,X_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,q_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Y_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Z_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,J_=`uniform sampler2D t2D;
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
}`,K_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q_=`uniform float backgroundBlurriness;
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
}`,j_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ty=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ey=`#include <common>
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
}`,ny=`#if DEPTH_PACKING == 3200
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
}`,iy=`#define DISTANCE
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
}`,sy=`#define DISTANCE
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
}`,ry=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,oy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ay=`uniform float scale;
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
}`,ly=`uniform vec3 diffuse;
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
}`,cy=`#include <common>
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
}`,hy=`uniform vec3 diffuse;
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
}`,uy=`#define LAMBERT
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
}`,dy=`#define LAMBERT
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
}`,fy=`#define MATCAP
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
}`,py=`#define MATCAP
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
}`,my=`#define NORMAL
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
}`,gy=`#define NORMAL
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
}`,xy=`#define PHONG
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
}`,_y=`#define PHONG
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
}`,yy=`#define STANDARD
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
}`,vy=`#define STANDARD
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
}`,My=`#define TOON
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
}`,Sy=`#define TOON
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
}`,by=`uniform float size;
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
}`,wy=`uniform vec3 diffuse;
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
}`,Ey=`#include <common>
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
}`,Ty=`uniform vec3 color;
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
}`,Ay=`uniform float rotation;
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
}`,Ry=`uniform vec3 diffuse;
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
}`,ve={alphahash_fragment:Jg,alphahash_pars_fragment:Kg,alphamap_fragment:Qg,alphamap_pars_fragment:jg,alphatest_fragment:tx,alphatest_pars_fragment:ex,aomap_fragment:nx,aomap_pars_fragment:ix,batching_pars_vertex:sx,batching_vertex:rx,begin_vertex:ox,beginnormal_vertex:ax,bsdfs:lx,iridescence_fragment:cx,bumpmap_pars_fragment:hx,clipping_planes_fragment:ux,clipping_planes_pars_fragment:dx,clipping_planes_pars_vertex:fx,clipping_planes_vertex:px,color_fragment:mx,color_pars_fragment:gx,color_pars_vertex:xx,color_vertex:_x,common:yx,defaultnormal_vertex:vx,displacementmap_pars_vertex:Mx,displacementmap_vertex:Sx,emissivemap_fragment:bx,emissivemap_pars_fragment:wx,colorspace_fragment:Ex,colorspace_pars_fragment:Tx,envmap_fragment:Ax,envmap_common_pars_fragment:Rx,envmap_pars_fragment:Cx,envmap_pars_vertex:Ix,envmap_physical_pars_fragment:Hx,envmap_vertex:Px,fog_vertex:Lx,fog_pars_vertex:Dx,fog_fragment:Nx,fog_pars_fragment:Ux,gradientmap_pars_fragment:Fx,lightmap_pars_fragment:Ox,lights_lambert_fragment:Bx,lights_lambert_pars_fragment:kx,lights_pars_begin:zx,lights_toon_fragment:Gx,lights_toon_pars_fragment:Vx,lights_phong_fragment:Wx,lights_phong_pars_fragment:Xx,lights_physical_fragment:qx,lights_physical_pars_fragment:Yx,lights_fragment_begin:$x,lights_fragment_maps:Zx,lights_fragment_end:Jx,lightprobes_pars_fragment:Kx,logdepthbuf_fragment:Qx,logdepthbuf_pars_fragment:jx,logdepthbuf_pars_vertex:t_,logdepthbuf_vertex:e_,map_fragment:n_,map_pars_fragment:i_,map_particle_fragment:s_,map_particle_pars_fragment:r_,metalnessmap_fragment:o_,metalnessmap_pars_fragment:a_,morphinstance_vertex:l_,morphcolor_vertex:c_,morphnormal_vertex:h_,morphtarget_pars_vertex:u_,morphtarget_vertex:d_,normal_fragment_begin:f_,normal_fragment_maps:p_,normal_pars_fragment:m_,normal_pars_vertex:g_,normal_vertex:x_,normalmap_pars_fragment:__,clearcoat_normal_fragment_begin:y_,clearcoat_normal_fragment_maps:v_,clearcoat_pars_fragment:M_,iridescence_pars_fragment:S_,opaque_fragment:b_,packing:w_,premultiplied_alpha_fragment:E_,project_vertex:T_,dithering_fragment:A_,dithering_pars_fragment:R_,roughnessmap_fragment:C_,roughnessmap_pars_fragment:I_,shadowmap_pars_fragment:P_,shadowmap_pars_vertex:L_,shadowmap_vertex:D_,shadowmask_pars_fragment:N_,skinbase_vertex:U_,skinning_pars_vertex:F_,skinning_vertex:O_,skinnormal_vertex:B_,specularmap_fragment:k_,specularmap_pars_fragment:z_,tonemapping_fragment:H_,tonemapping_pars_fragment:G_,transmission_fragment:V_,transmission_pars_fragment:W_,uv_pars_fragment:X_,uv_pars_vertex:q_,uv_vertex:Y_,worldpos_vertex:$_,background_vert:Z_,background_frag:J_,backgroundCube_vert:K_,backgroundCube_frag:Q_,cube_vert:j_,cube_frag:ty,depth_vert:ey,depth_frag:ny,distance_vert:iy,distance_frag:sy,equirect_vert:ry,equirect_frag:oy,linedashed_vert:ay,linedashed_frag:ly,meshbasic_vert:cy,meshbasic_frag:hy,meshlambert_vert:uy,meshlambert_frag:dy,meshmatcap_vert:fy,meshmatcap_frag:py,meshnormal_vert:my,meshnormal_frag:gy,meshphong_vert:xy,meshphong_frag:_y,meshphysical_vert:yy,meshphysical_frag:vy,meshtoon_vert:My,meshtoon_frag:Sy,points_vert:by,points_frag:wy,shadow_vert:Ey,shadow_frag:Ty,sprite_vert:Ay,sprite_frag:Ry},Wt={common:{diffuse:{value:new Jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new me},alphaMap:{value:null},alphaMapTransform:{value:new me},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new me}},envmap:{envMap:{value:null},envMapRotation:{value:new me},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new me}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new me}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new me},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new me},normalScale:{value:new Et(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new me},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new me}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new me}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new me}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Jt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new me},alphaTest:{value:0},uvTransform:{value:new me}},sprite:{diffuse:{value:new Jt(16777215)},opacity:{value:1},center:{value:new Et(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new me},alphaMap:{value:null},alphaMapTransform:{value:new me},alphaTest:{value:0}}},Ii={basic:{uniforms:Mn([Wt.common,Wt.specularmap,Wt.envmap,Wt.aomap,Wt.lightmap,Wt.fog]),vertexShader:ve.meshbasic_vert,fragmentShader:ve.meshbasic_frag},lambert:{uniforms:Mn([Wt.common,Wt.specularmap,Wt.envmap,Wt.aomap,Wt.lightmap,Wt.emissivemap,Wt.bumpmap,Wt.normalmap,Wt.displacementmap,Wt.fog,Wt.lights,{emissive:{value:new Jt(0)},envMapIntensity:{value:1}}]),vertexShader:ve.meshlambert_vert,fragmentShader:ve.meshlambert_frag},phong:{uniforms:Mn([Wt.common,Wt.specularmap,Wt.envmap,Wt.aomap,Wt.lightmap,Wt.emissivemap,Wt.bumpmap,Wt.normalmap,Wt.displacementmap,Wt.fog,Wt.lights,{emissive:{value:new Jt(0)},specular:{value:new Jt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ve.meshphong_vert,fragmentShader:ve.meshphong_frag},standard:{uniforms:Mn([Wt.common,Wt.envmap,Wt.aomap,Wt.lightmap,Wt.emissivemap,Wt.bumpmap,Wt.normalmap,Wt.displacementmap,Wt.roughnessmap,Wt.metalnessmap,Wt.fog,Wt.lights,{emissive:{value:new Jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag},toon:{uniforms:Mn([Wt.common,Wt.aomap,Wt.lightmap,Wt.emissivemap,Wt.bumpmap,Wt.normalmap,Wt.displacementmap,Wt.gradientmap,Wt.fog,Wt.lights,{emissive:{value:new Jt(0)}}]),vertexShader:ve.meshtoon_vert,fragmentShader:ve.meshtoon_frag},matcap:{uniforms:Mn([Wt.common,Wt.bumpmap,Wt.normalmap,Wt.displacementmap,Wt.fog,{matcap:{value:null}}]),vertexShader:ve.meshmatcap_vert,fragmentShader:ve.meshmatcap_frag},points:{uniforms:Mn([Wt.points,Wt.fog]),vertexShader:ve.points_vert,fragmentShader:ve.points_frag},dashed:{uniforms:Mn([Wt.common,Wt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ve.linedashed_vert,fragmentShader:ve.linedashed_frag},depth:{uniforms:Mn([Wt.common,Wt.displacementmap]),vertexShader:ve.depth_vert,fragmentShader:ve.depth_frag},normal:{uniforms:Mn([Wt.common,Wt.bumpmap,Wt.normalmap,Wt.displacementmap,{opacity:{value:1}}]),vertexShader:ve.meshnormal_vert,fragmentShader:ve.meshnormal_frag},sprite:{uniforms:Mn([Wt.sprite,Wt.fog]),vertexShader:ve.sprite_vert,fragmentShader:ve.sprite_frag},background:{uniforms:{uvTransform:{value:new me},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ve.background_vert,fragmentShader:ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new me}},vertexShader:ve.backgroundCube_vert,fragmentShader:ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ve.cube_vert,fragmentShader:ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ve.equirect_vert,fragmentShader:ve.equirect_frag},distance:{uniforms:Mn([Wt.common,Wt.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ve.distance_vert,fragmentShader:ve.distance_frag},shadow:{uniforms:Mn([Wt.lights,Wt.fog,{color:{value:new Jt(0)},opacity:{value:1}}]),vertexShader:ve.shadow_vert,fragmentShader:ve.shadow_frag}};Ii.physical={uniforms:Mn([Ii.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new me},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new me},clearcoatNormalScale:{value:new Et(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new me},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new me},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new me},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new me},sheen:{value:0},sheenColor:{value:new Jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new me},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new me},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new me},transmissionSamplerSize:{value:new Et},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new me},attenuationDistance:{value:0},attenuationColor:{value:new Jt(0)},specularColor:{value:new Jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new me},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new me},anisotropyVector:{value:new Et},anisotropyMap:{value:null},anisotropyMapTransform:{value:new me}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag};var bc={r:0,b:0,g:0},Cy=new Se,fp=new me;fp.set(-1,0,0,0,1,0,0,0,1);function Iy(i,t,e,n,s,r){let o=new Jt(0),a=s===!0?0:1,c,l,h=null,d=0,u=null;function f(_){let S=_.isScene===!0?_.background:null;if(S&&S.isTexture){let y=_.backgroundBlurriness>0;S=t.get(S,y)}return S}function p(_){let S=!1,y=f(_);y===null?m(o,a):y&&y.isColor&&(m(y,1),S=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(_,S){let y=f(S);y&&y.isCubeTexture?(l===void 0&&(l=new qt(new ni(1,1,1),new Xn({name:"BackgroundCubeMaterial",uniforms:Js(Ii.backgroundCube.uniforms),vertexShader:Ii.backgroundCube.vertexShader,fragmentShader:Ii.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(E,b,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=y,l.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Cy.makeRotationFromEuler(S.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(fp),l.material.toneMapped=we.getTransfer(y.colorSpace)!==De,(h!==y||d!==y.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=y,d=y.version,u=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new qt(new si(2,2),new Xn({name:"BackgroundMaterial",uniforms:Js(Ii.background.uniforms),vertexShader:Ii.background.vertexShader,fragmentShader:Ii.background.fragmentShader,side:Ri,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=we.getTransfer(y.colorSpace)!==De,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||d!==y.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=y,d=y.version,u=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function m(_,S){_.getRGB(bc,xu(i)),e.buffers.color.setClear(bc.r,bc.g,bc.b,S,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,S=1){o.set(_),a=S,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(_){a=_,m(o,a)},render:p,addToRenderList:v,dispose:g}}function Py(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(I,D,z,C,G){let W=!1,B=d(I,C,z,D);r!==B&&(r=B,l(r.object)),W=f(I,C,z,G),W&&p(I,C,z,G),G!==null&&t.update(G,i.ELEMENT_ARRAY_BUFFER),(W||o)&&(o=!1,y(I,D,z,C),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function c(){return i.createVertexArray()}function l(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function d(I,D,z,C){let G=C.wireframe===!0,W=n[D.id];W===void 0&&(W={},n[D.id]=W);let B=I.isInstancedMesh===!0?I.id:0,et=W[B];et===void 0&&(et={},W[B]=et);let H=et[z.id];H===void 0&&(H={},et[z.id]=H);let Q=H[G];return Q===void 0&&(Q=u(c()),H[G]=Q),Q}function u(I){let D=[],z=[],C=[];for(let G=0;G<e;G++)D[G]=0,z[G]=0,C[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:z,attributeDivisors:C,object:I,attributes:{},index:null}}function f(I,D,z,C){let G=r.attributes,W=D.attributes,B=0,et=z.getAttributes();for(let H in et)if(et[H].location>=0){let ot=G[H],$=W[H];if($===void 0&&(H==="instanceMatrix"&&I.instanceMatrix&&($=I.instanceMatrix),H==="instanceColor"&&I.instanceColor&&($=I.instanceColor)),ot===void 0||ot.attribute!==$||$&&ot.data!==$.data)return!0;B++}return r.attributesNum!==B||r.index!==C}function p(I,D,z,C){let G={},W=D.attributes,B=0,et=z.getAttributes();for(let H in et)if(et[H].location>=0){let ot=W[H];ot===void 0&&(H==="instanceMatrix"&&I.instanceMatrix&&(ot=I.instanceMatrix),H==="instanceColor"&&I.instanceColor&&(ot=I.instanceColor));let $={};$.attribute=ot,ot&&ot.data&&($.data=ot.data),G[H]=$,B++}r.attributes=G,r.attributesNum=B,r.index=C}function v(){let I=r.newAttributes;for(let D=0,z=I.length;D<z;D++)I[D]=0}function m(I){g(I,0)}function g(I,D){let z=r.newAttributes,C=r.enabledAttributes,G=r.attributeDivisors;z[I]=1,C[I]===0&&(i.enableVertexAttribArray(I),C[I]=1),G[I]!==D&&(i.vertexAttribDivisor(I,D),G[I]=D)}function _(){let I=r.newAttributes,D=r.enabledAttributes;for(let z=0,C=D.length;z<C;z++)D[z]!==I[z]&&(i.disableVertexAttribArray(z),D[z]=0)}function S(I,D,z,C,G,W,B){B===!0?i.vertexAttribIPointer(I,D,z,G,W):i.vertexAttribPointer(I,D,z,C,G,W)}function y(I,D,z,C){v();let G=C.attributes,W=z.getAttributes(),B=D.defaultAttributeValues;for(let et in W){let H=W[et];if(H.location>=0){let Q=G[et];if(Q===void 0&&(et==="instanceMatrix"&&I.instanceMatrix&&(Q=I.instanceMatrix),et==="instanceColor"&&I.instanceColor&&(Q=I.instanceColor)),Q!==void 0){let ot=Q.normalized,$=Q.itemSize,Ct=t.get(Q);if(Ct===void 0)continue;let j=Ct.buffer,Mt=Ct.type,bt=Ct.bytesPerElement,zt=Mt===i.INT||Mt===i.UNSIGNED_INT||Q.gpuType===kl;if(Q.isInterleavedBufferAttribute){let ut=Q.data,At=ut.isInterleavedBuffer===!0?ut.stride:ut.itemSize,ee=Q.offset;if(ut.isInstancedInterleavedBuffer||ut.isInstancedBufferAttribute){for(let Zt=0;Zt<H.locationSize;Zt++)g(H.location+Zt,ut.meshPerAttribute);I.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let Zt=0;Zt<H.locationSize;Zt++)m(H.location+Zt);i.bindBuffer(i.ARRAY_BUFFER,j);for(let Zt=0;Zt<H.locationSize;Zt++)S(H.location+Zt,$/H.locationSize,Mt,ot,At*bt,(ee+$/H.locationSize*Zt)*bt,zt)}else{if(Q.isInstancedBufferAttribute){for(let ut=0;ut<H.locationSize;ut++)g(H.location+ut,Q.meshPerAttribute);I.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let ut=0;ut<H.locationSize;ut++)m(H.location+ut);i.bindBuffer(i.ARRAY_BUFFER,j);for(let ut=0;ut<H.locationSize;ut++)S(H.location+ut,$/H.locationSize,Mt,ot,$*bt,$/H.locationSize*ut*bt,zt)}}else if(B!==void 0){let ot=B[et];if(ot!==void 0)switch(ot.length){case 2:i.vertexAttrib2fv(H.location,ot);break;case 3:i.vertexAttrib3fv(H.location,ot);break;case 4:i.vertexAttrib4fv(H.location,ot);break;default:i.vertexAttrib1fv(H.location,ot)}}}}_()}function E(){R();for(let I in n){let D=n[I];for(let z in D){let C=D[z];for(let G in C){let W=C[G];for(let B in W)h(W[B].object),delete W[B];delete C[G]}}delete n[I]}}function b(I){if(n[I.id]===void 0)return;let D=n[I.id];for(let z in D){let C=D[z];for(let G in C){let W=C[G];for(let B in W)h(W[B].object),delete W[B];delete C[G]}}delete n[I.id]}function x(I){for(let D in n){let z=n[D];for(let C in z){let G=z[C];if(G[I.id]===void 0)continue;let W=G[I.id];for(let B in W)h(W[B].object),delete W[B];delete G[I.id]}}}function M(I){for(let D in n){let z=n[D],C=I.isInstancedMesh===!0?I.id:0,G=z[C];if(G!==void 0){for(let W in G){let B=G[W];for(let et in B)h(B[et].object),delete B[et];delete G[W]}delete z[C],Object.keys(z).length===0&&delete n[D]}}}function R(){T(),o=!0,r!==s&&(r=s,l(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:T,dispose:E,releaseStatesOfGeometry:b,releaseStatesOfObject:M,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:m,disableUnusedAttributes:_}}function Ly(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function a(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let f=0;f<h;f++)u+=l[f];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Dy(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(x){return!(x!==$n&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){let M=x===gi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==Fn&&x!==oi&&!M&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(ce("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&ce("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&ce("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:_,maxVaryings:S,maxFragmentUniforms:y,maxSamples:E,samples:b}}function Ny(i){let t=this,e=null,n=0,s=!1,r=!1,o=new fi,a=new me,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){let p=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,g=i.get(d);if(!s||p===null||p.length===0||r&&!m)r?h(null):l();else{let _=r?0:n,S=_*4,y=g.clippingState||null;c.value=y,y=h(p,u,S,f);for(let E=0;E!==S;++E)y[E]=e[E];g.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,p){let v=d!==null?d.length:0,m=null;if(v!==0){if(m=c.value,p!==!0||m===null){let g=f+v*4,_=u.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,y=f;S!==v;++S,y+=4)o.copy(d[S]).applyMatrix4(_,a),o.normal.toArray(m,y),m[y+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}var ua=class extends Rn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Oo(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ni(5,5,5),r=new Xn({name:"CubemapFromEquirect",uniforms:Js(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:qs});r.uniforms.tEquirect.value=e;let o=new qt(s,r),a=e.minFilter;return e.minFilter===Ki&&(e.minFilter=tn),new Vr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Xf=256,Uy=3,Fy=20,pp=256,mp=16,Oy=3,By=new F,ky=new Jt,Ec=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Vr(1,10,null),this._boxMesh=new qt(new ni(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=By}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,u=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,v=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,v===null&&(t.background=c.getClearColor(ky));let m=new Vr(n,s,h);return m.position.copy(a),m.update(c,t),c.autoClear=d,c.autoClearColor=u,c.autoClearDepth=f,c.autoClearStencil=p,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$f(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Xf,Df(t))}_fromTexture(t,e){t.mapping===$s||t.mapping===Xr?this._setSize(t.image.length===0?Xf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=qf(t,!1,!1),n=Math.log2(t)-Uy;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=qf(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===$s||t.mapping===Xr?(this._cubemapMaterial===null&&(this._cubemapMaterial=$f()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Yf()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=zy(),this._integrationMaterial=Hy());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/mp);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-Oy)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let c=a>0?Math.log2(e)+.5*Math.log2(6/(pp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Gy());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}};function qf(i,t,e){return new ua(i,{minFilter:Ki,generateMipmaps:t,type:gi,colorSpace:Ao,depthBuffer:e})}function da(i,t,e){return new Xn({name:i,uniforms:t,vertexShader:ve.cube_vert,fragmentShader:e,side:pn,blending:qs,depthTest:!1,depthWrite:!1})}function zy(){return da("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${pp}u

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
	`)}function Hy(){return da("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:mp}},`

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
	`)}function Gy(){return da("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Fy}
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
	`)}function Yf(){return da("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function $f(){return da("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Vy(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?o(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Fl||f===Ol)if(t.has(u)){let p=t.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let v=new ua(p.height);return v.fromEquirectangularTexture(i,u),t.set(u,v),u.addEventListener("dispose",l),a(v.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,p=f===Fl||f===Ol,v=f===$s||f===Xr;if(p||v){let m=e.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new Ec(i)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let _=u.image;return p&&_&&_.height>0||v&&_&&c(_)?(n===null&&(n=new Ec(i)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,f){return f===Fl?u.mapping=$s:f===Ol&&(u.mapping=Xr),u}function c(u){let f=0,p=6;for(let v=0;v<p;v++)u[v]!==void 0&&f++;return f===p}function l(u){let f=u.target;f.removeEventListener("dispose",l);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function Wy(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&bo("WebGLRenderer: "+n+" extension not supported."),s}}}function Xy(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",a),s[v.id]=new WeakRef(v),o.register(v,v.id,v),e.memory.geometries++),v}function h(p){let v=p.attributes;for(let m in v)t.update(v[m],i.ARRAY_BUFFER)}function d(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let _=v!==null?v.array.length:m.array.length/3-1,S=m.count>=65535?No:Do,y=new S(Math.ceil(_/3)*6,1),E=y.array;if(v!==null){let x=v.array;g=v.version;for(let M=0,R=0;M<_;M+=3){let T=x[M+0],I=x[M+1],D=x[M+2];E[R++]=T,E[R++]=I,E[R++]=I,E[R++]=D,E[R++]=D,E[R++]=T}}else{g=m.version;for(let x=0,M=0;x<_;x+=3){let R=x+0,T=x+1,I=x+2;E[M++]=R,E[M++]=T,E[M++]=T,E[M++]=I,E[M++]=I,E[M++]=R}}y.version=g;let b=r.get(p);b&&t.remove(b),r.set(p,y)}function u(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in s){let v=s[p].deref();v!==void 0&&c(v)}}return{get:l,update:h,getWireframeAttribute:u,dispose:f}}function qy(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,u){i.drawElements(n,u,r,d*o),e.update(u,n,1)}function l(d,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,d*o,f),e.update(u,n,f))}function h(d,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let v=0;for(let m=0;m<f;m++)v+=u[m];e.update(v,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Yy(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:ue("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function $y(i,t,e){let n=new WeakMap,s=new He;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==d){let R=function(){x.dispose(),n.delete(a),a.removeEventListener("dispose",R)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),v===!0&&(S=3);let y=a.attributes.position.count*S,E=1;y>t.maxTextureSize&&(E=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let b=new Float32Array(y*E*4*d),x=new Po(b,y,E,d);x.type=oi,x.needsUpdate=!0;let M=S*4;for(let T=0;T<d;T++){let I=m[T],D=g[T],z=_[T],C=y*E*4*T;for(let G=0;G<I.count;G++){let W=G*M;f===!0&&(s.fromBufferAttribute(I,G),b[C+W+0]=s.x,b[C+W+1]=s.y,b[C+W+2]=s.z,b[C+W+3]=0),p===!0&&(s.fromBufferAttribute(D,G),b[C+W+4]=s.x,b[C+W+5]=s.y,b[C+W+6]=s.z,b[C+W+7]=0),v===!0&&(s.fromBufferAttribute(z,G),b[C+W+8]=s.x,b[C+W+9]=s.y,b[C+W+10]=s.z,b[C+W+11]=z.itemSize===4?s.w:1)}}u={count:d,texture:x,size:new Et(y,E)},n.set(a,u),a.addEventListener("dispose",R)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let v=0;v<l.length;v++)f+=l[v];let p=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Zy(i,t,e,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,d=l.geometry,u=t.get(l,d);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var Jy={[Kh]:"LINEAR_TONE_MAPPING",[Qh]:"REINHARD_TONE_MAPPING",[jh]:"CINEON_TONE_MAPPING",[tu]:"ACES_FILMIC_TONE_MAPPING",[nu]:"AGX_TONE_MAPPING",[iu]:"NEUTRAL_TONE_MAPPING",[eu]:"CUSTOM_TONE_MAPPING"};function Ky(i,t,e,n,s,r){let o=new Rn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new Ne;h.setAttribute("position",new he([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new he([0,2,0,0,2,0],2));let d=new Ml({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new qt(h,d),f=new Ws(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,_=null,S=[],y=!1;this.setSize=function(E,b){o.setSize(E,b),a!==null&&a.setSize(E,b),c!==null&&c.setSize(E,b);for(let x=0;x<S.length;x++){let M=S[x];M.setSize&&M.setSize(E,b)}},this.setEffects=function(E){S=E,y=S.length>0&&S[0].isRenderPass===!0;let b=o.width,x=o.height;S.length>0&&a===null&&(a=new Rn(b,x,{type:gi,depthBuffer:!1,stencilBuffer:!1}),c=new Rn(b,x,{type:gi,depthBuffer:!1,stencilBuffer:!1}));let M=s===!0&&S.some(R=>R.needsDepthTexture===!0);M!==(o.depthTexture!==null)&&(M===!0&&l===null&&(l=new $i(b,x),r===!0&&(l.format=Qi,l.type=Zs)),o.dispose(),o.depthTexture=M?l:null,o.resolveDepthBuffer=M,o.storeMultisampledDepthBuffer=M);for(let R=0;R<S.length;R++){let T=S[R];T.setSize&&T.setSize(b,x),M&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(l)}},this.begin=function(E,b){if(m||E.toneMapping===ri&&S.length===0)return!1;if(_=b,b!==null){let x=b.width,M=b.height;(o.width!==x||o.height!==M)&&this.setSize(x,M)}return y===!1&&E.setRenderTarget(o),g=E.toneMapping,E.toneMapping=ri,!0},this.hasRenderPass=function(){return y},this.end=function(E,b){E.toneMapping=g,m=!0;let x=o,M=a;for(let R=0;R<S.length;R++){let T=S[R];T.enabled!==!1&&(T.render(E,M,x,b),T.needsSwap!==!1&&(x=M,M=M===a?c:a))}if(p!==E.outputColorSpace||v!==E.toneMapping){p=E.outputColorSpace,v=E.toneMapping,d.defines={},we.getTransfer(p)===De&&(d.defines.SRGB_TRANSFER="");let R=Jy[v];R&&(d.defines[R]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=x.texture,E.setRenderTarget(_),E.render(u,f),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var gp=new Ln,xp=new $i(1,1),_p=new Bo(1),yp=new Po,vp=new fl,Mp=new Oo,Zf=[],Jf=[],Kf=new Float32Array(16),Qf=new Float32Array(9),jf=new Float32Array(4);function Jr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Zf[s];if(r===void 0&&(r=new Float32Array(s),Zf[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function rn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function on(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ac(i,t){let e=Jf[t];e===void 0&&(e=new Int32Array(t),Jf[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Qy(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function jy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(rn(e,t))return;i.uniform2fv(this.addr,t),on(e,t)}}function tv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(rn(e,t))return;i.uniform3fv(this.addr,t),on(e,t)}}function ev(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(rn(e,t))return;i.uniform4fv(this.addr,t),on(e,t)}}function nv(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(rn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),on(e,t)}else{if(rn(e,n))return;jf.set(n),i.uniformMatrix2fv(this.addr,!1,jf),on(e,n)}}function iv(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(rn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),on(e,t)}else{if(rn(e,n))return;Qf.set(n),i.uniformMatrix3fv(this.addr,!1,Qf),on(e,n)}}function sv(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(rn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),on(e,t)}else{if(rn(e,n))return;Kf.set(n),i.uniformMatrix4fv(this.addr,!1,Kf),on(e,n)}}function rv(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ov(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(rn(e,t))return;i.uniform2iv(this.addr,t),on(e,t)}}function av(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(rn(e,t))return;i.uniform3iv(this.addr,t),on(e,t)}}function lv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(rn(e,t))return;i.uniform4iv(this.addr,t),on(e,t)}}function cv(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function hv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(rn(e,t))return;i.uniform2uiv(this.addr,t),on(e,t)}}function uv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(rn(e,t))return;i.uniform3uiv(this.addr,t),on(e,t)}}function dv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(rn(e,t))return;i.uniform4uiv(this.addr,t),on(e,t)}}function Rc(i){return i.version===0&&(i.compareFunction=fu,i.needsUpdate=!0),i}function fv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Rc(xp):r=gp,e.setTexture2D(t||r,s)}function pv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||vp,s)}function mv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Rc(_p):r=Mp,e.setTextureCube(t||r,s)}function gv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||yp,s)}function xv(i){switch(i){case 5126:return Qy;case 35664:return jy;case 35665:return tv;case 35666:return ev;case 35674:return nv;case 35675:return iv;case 35676:return sv;case 5124:case 35670:return rv;case 35667:case 35671:return ov;case 35668:case 35672:return av;case 35669:case 35673:return lv;case 5125:return cv;case 36294:return hv;case 36295:return uv;case 36296:return dv;case 35678:case 36198:case 36298:case 36306:case 35682:return fv;case 35679:case 36299:case 36307:return pv;case 35680:case 36300:case 36308:case 36293:return mv;case 36289:case 36303:case 36311:case 36292:return gv}}function _v(i,t){i.uniform1fv(this.addr,t)}function yv(i,t){let e=Jr(t,this.size,2);i.uniform2fv(this.addr,e)}function vv(i,t){let e=Jr(t,this.size,3);i.uniform3fv(this.addr,e)}function Mv(i,t){let e=Jr(t,this.size,4);i.uniform4fv(this.addr,e)}function Sv(i,t){let e=Jr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function bv(i,t){let e=Jr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function wv(i,t){let e=Jr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Ev(i,t){i.uniform1iv(this.addr,t)}function Tv(i,t){i.uniform2iv(this.addr,t)}function Av(i,t){i.uniform3iv(this.addr,t)}function Rv(i,t){i.uniform4iv(this.addr,t)}function Cv(i,t){i.uniform1uiv(this.addr,t)}function Iv(i,t){i.uniform2uiv(this.addr,t)}function Pv(i,t){i.uniform3uiv(this.addr,t)}function Lv(i,t){i.uniform4uiv(this.addr,t)}function Dv(i,t,e){let n=this.cache,s=t.length,r=Ac(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),on(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Rc(xp):o=gp;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Nv(i,t,e){let n=this.cache,s=t.length,r=Ac(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),on(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||vp,r[o])}function Uv(i,t,e){let n=this.cache,s=t.length,r=Ac(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),on(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Rc(_p):o=Mp;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function Fv(i,t,e){let n=this.cache,s=t.length,r=Ac(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),on(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||yp,r[o])}function Ov(i){switch(i){case 5126:return _v;case 35664:return yv;case 35665:return vv;case 35666:return Mv;case 35674:return Sv;case 35675:return bv;case 35676:return wv;case 5124:case 35670:return Ev;case 35667:case 35671:return Tv;case 35668:case 35672:return Av;case 35669:case 35673:return Rv;case 5125:return Cv;case 36294:return Iv;case 36295:return Pv;case 36296:return Lv;case 35678:case 36198:case 36298:case 36306:case 35682:return Dv;case 35679:case 36299:case 36307:return Nv;case 35680:case 36300:case 36308:case 36293:return Uv;case 36289:case 36303:case 36311:case 36292:return Fv}}var Ru=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=xv(e.type)}},Cu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ov(e.type)}},Iu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Tu=/(\w+)(\])?(\[|\.)?/g;function tp(i,t){i.seq.push(t),i.map[t.id]=t}function Bv(i,t,e){let n=i.name,s=n.length;for(Tu.lastIndex=0;;){let r=Tu.exec(n),o=Tu.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){tp(e,l===void 0?new Ru(a,i,t):new Cu(a,i,t));break}else{let d=e.map[a];d===void 0&&(d=new Iu(a),tp(e,d)),e=d}}}var Zr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);Bv(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function ep(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var kv=37297,zv=0;function Hv(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var np=new me;function Gv(i){we._getMatrix(np,we.workingColorSpace,i);let t=`mat3( ${np.elements.map(e=>e.toFixed(4))} )`;switch(we.getTransfer(i)){case Ro:return[t,"LinearTransferOETF"];case De:return[t,"sRGBTransferOETF"];default:return ce("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function ip(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Hv(i.getShaderSource(t),a)}else return r}function Vv(i,t){let e=Gv(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Wv={[Kh]:"Linear",[Qh]:"Reinhard",[jh]:"Cineon",[tu]:"ACESFilmic",[nu]:"AgX",[iu]:"Neutral",[eu]:"Custom"};function Xv(i,t){let e=Wv[t];return e===void 0?(ce("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var wc=new F;function qv(){we.getLuminanceCoefficients(wc);let i=wc.x.toFixed(4),t=wc.y.toFixed(4),e=wc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Yv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ha).join(`
`)}function $v(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Zv(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ha(i){return i!==""}function sp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function rp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Jv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Pu(i){return i.replace(Jv,Kv)}function Kv(i,t){let e=ve[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Pu(e)}var Qv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function op(i){return i.replace(Qv,jv)}function jv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ap(i){let t=`precision ${i.precision} float;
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
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var tM={[Xs]:"SHADOWMAP_TYPE_PCF",[Wr]:"SHADOWMAP_TYPE_VSM"};function eM(i){return tM[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var nM={[Xr]:"ENVMAP_MODE_REFRACTION"};function iM(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":nM[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var sM={[Jh]:"ENVMAP_BLENDING_MULTIPLY",[_f]:"ENVMAP_BLENDING_MIX",[yf]:"ENVMAP_BLENDING_ADD"};function rM(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":sM[i.combine]||"ENVMAP_BLENDING_NONE"}function oM(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=eM(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=iM(e),d=rM(e),u=Yv(e),f=$v(r),p=s.createProgram(),v,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(ha).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(ha).join(`
`),m.length>0&&(m+=`
`)):(v=[ap(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ha).join(`
`),m=[ap(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ri?"#define TONE_MAPPING":"",e.toneMapping!==ri?ve.tonemapping_pars_fragment:"",e.toneMapping!==ri?Xv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ve.colorspace_pars_fragment,Vv("linearToOutputTexel",e.outputColorSpace),qv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ha).join(`
`)),o=Pu(o),o=sp(o,e),o=rp(o,e),a=Pu(a),a=sp(a,e),a=rp(a,e),o=op(o),a=op(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",e.glslVersion===mu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===mu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=g+v+o,S=g+m+a,y=ep(s,s.VERTEX_SHADER,_),E=ep(s,s.FRAGMENT_SHADER,S);s.attachShader(p,y),s.attachShader(p,E),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(T){if(i.debug.checkShaderErrors){let I=s.getProgramInfoLog(p)||"",D=s.getShaderInfoLog(y)||"",z=s.getShaderInfoLog(E)||"",C=I.trim(),G=D.trim(),W=z.trim(),B=!0,et=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,y,E);else{let H=ip(s,y,"vertex"),Q=ip(s,E,"fragment");ue("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+C+`
`+H+`
`+Q)}else C!==""?ce("WebGLProgram: Program Info Log:",C):(G===""||W==="")&&(et=!1);et&&(T.diagnostics={runnable:B,programLog:C,vertexShader:{log:G,prefix:v},fragmentShader:{log:W,prefix:m}})}s.deleteShader(y),s.deleteShader(E),x=new Zr(s,p),M=Zv(s,p)}let x;this.getUniforms=function(){return x===void 0&&b(this),x};let M;this.getAttributes=function(){return M===void 0&&b(this),M};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(p,kv)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=zv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=E,this}var aM=0,Lu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Du(t),e.set(t,n)),n}},Du=class{constructor(t){this.id=aM++,this.code=t,this.usedTimes=0}};function lM(i){return i===Ts||i===aa||i===la}function cM(i,t,e,n,s,r){let o=new Lo,a=new Lu,c=new Set,l=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return c.add(x),x===0?"uv":`uv${x}`}function p(x,M,R,T,I,D){let z=T.fog,C=I.geometry,G=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?T.environment:null,W=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,B=t.get(x.envMap||G,W),et=u[x.type],H=n.precision;x.precision!==null&&(H=n.getMaxPrecision(x.precision),H!==x.precision&&ce("WebGLProgram.getParameters:",x.precision,"not supported, using",H,"instead."));let Q=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,ot=Q!==void 0?Q.length:0,$=0;C.morphAttributes.position!==void 0&&($=1),C.morphAttributes.normal!==void 0&&($=2),C.morphAttributes.color!==void 0&&($=3);let Ct,j,Mt,bt;if(et){let Ht=Ii[et];Ct=Ht.vertexShader,j=Ht.fragmentShader}else{Ct=x.vertexShader,j=x.fragmentShader;let Ht=a.getVertexShaderStage(x),Ie=a.getFragmentShaderStage(x);a.update(x,Ht,Ie),Mt=Ht.id,bt=Ie.id}let zt=i.getRenderTarget(),ut=i.state.buffers.depth.getReversed(),At=I.isInstancedMesh===!0,ee=I.isBatchedMesh===!0,Zt=!!x.map,Lt=!!x.matcap,Yt=!!B,it=Yt&&B.isPMREMTexture===!0,vt=!!x.aoMap,tt=!!x.lightMap,Y=!!x.bumpMap&&x.wireframe===!1,L=!!x.normalMap,Z=!!x.displacementMap,J=!!x.emissiveMap,nt=!!x.metalnessMap,st=!!x.roughnessMap,yt=x.anisotropy>0,U=x.clearcoat>0,ne=x.diffuseRoughness>0,Nt=x.dispersion>0,St=x.retroreflectivity>0,ft=x.iridescence>0,jt=x.sheen>0,Pt=x.transmission>0,Qt=yt&&!!x.anisotropyMap,P=U&&!!x.clearcoatMap,w=U&&!!x.clearcoatNormalMap,q=U&&!!x.clearcoatRoughnessMap,xt=ne&&!!x.diffuseRoughnessMap,pt=ft&&!!x.iridescenceMap,It=ft&&!!x.iridescenceThicknessMap,Bt=jt&&!!x.sheenColorMap,rt=jt&&!!x.sheenRoughnessMap,dt=!!x.specularMap,Ft=!!x.specularColorMap,k=!!x.specularIntensityMap,gt=Pt&&!!x.transmissionMap,ht=Pt&&!!x.thicknessMap,wt=!!x.gradientMap,Ut=!!x.alphaMap,kt=x.alphaTest>0,ie=!!x.alphaHash,pe=!!x.extensions,Tt=ri;x.toneMapped&&(zt===null||zt.isXRRenderTarget===!0)&&(Tt=i.toneMapping);let te=it?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,xe={shaderID:et,shaderType:x.type,shaderName:x.name,vertexShader:Ct,fragmentShader:j,defines:x.defines,customVertexShaderID:Mt,customFragmentShaderID:bt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:H,batching:ee,batchingColor:ee&&I._colorsTexture!==null,instancing:At,instancingColor:At&&I.instanceColor!==null,instancingMorph:At&&I.morphTexture!==null,outputColorSpace:zt===null?i.outputColorSpace:zt.isXRRenderTarget===!0?zt.texture.colorSpace:we.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Zt,matcap:Lt,envMap:Yt,envMapMode:Yt&&B.mapping,envMapPMREM:it,envMapMaxLod:it?te.length-1:null,envMapSize:it?te[0].width:null,aoMap:vt,lightMap:tt,bumpMap:Y,normalMap:L,displacementMap:Z,emissiveMap:J,normalMapObjectSpace:L&&x.normalMapType===Sf,normalMapTangentSpace:L&&x.normalMapType===Mc,packedNormalMap:L&&x.normalMapType===Mc&&lM(x.normalMap.format),metalnessMap:nt,roughnessMap:st,anisotropy:yt,anisotropyMap:Qt,clearcoat:U,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:q,diffuseRoughness:ne,diffuseRoughnessMap:xt,dispersion:Nt,retroreflection:St,iridescence:ft,iridescenceMap:pt,iridescenceThicknessMap:It,sheen:jt,sheenColorMap:Bt,sheenRoughnessMap:rt,specularMap:dt,specularColorMap:Ft,specularIntensityMap:k,transmission:Pt,transmissionMap:gt,thicknessMap:ht,gradientMap:wt,opaque:x.transparent===!1&&x.blending===ws&&x.alphaToCoverage===!1,alphaMap:Ut,alphaTest:kt,alphaHash:ie,combine:x.combine,mapUv:Zt&&f(x.map.channel),aoMapUv:vt&&f(x.aoMap.channel),lightMapUv:tt&&f(x.lightMap.channel),bumpMapUv:Y&&f(x.bumpMap.channel),normalMapUv:L&&f(x.normalMap.channel),displacementMapUv:Z&&f(x.displacementMap.channel),emissiveMapUv:J&&f(x.emissiveMap.channel),metalnessMapUv:nt&&f(x.metalnessMap.channel),roughnessMapUv:st&&f(x.roughnessMap.channel),anisotropyMapUv:Qt&&f(x.anisotropyMap.channel),clearcoatMapUv:P&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:w&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xt&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:pt&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:It&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:Bt&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:rt&&f(x.sheenRoughnessMap.channel),specularMapUv:dt&&f(x.specularMap.channel),specularColorMapUv:Ft&&f(x.specularColorMap.channel),specularIntensityMapUv:k&&f(x.specularIntensityMap.channel),transmissionMapUv:gt&&f(x.transmissionMap.channel),thicknessMapUv:ht&&f(x.thicknessMap.channel),alphaMapUv:Ut&&f(x.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(L||yt),vertexNormals:!!C.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!C.attributes.uv&&(Zt||Ut),fog:!!z,useFog:x.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||C.attributes.normal===void 0&&L===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ut,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:C.attributes.position!==void 0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:$,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:D.filter(Ht=>Ht.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Tt,decodeVideoTexture:Zt&&x.map.isVideoTexture===!0&&we.getTransfer(x.map.colorSpace)===De,decodeVideoTextureEmissive:J&&x.emissiveMap.isVideoTexture===!0&&we.getTransfer(x.emissiveMap.colorSpace)===De,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Yn,flipSided:x.side===pn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:pe&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(pe&&x.extensions.multiDraw===!0||ee)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return xe.vertexUv1s=c.has(1),xe.vertexUv2s=c.has(2),xe.vertexUv3s=c.has(3),c.clear(),xe}function v(x){let M=[];if(x.shaderID?M.push(x.shaderID):(M.push(x.customVertexShaderID),M.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)M.push(R),M.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(m(M,x),g(M,x),M.push(i.outputColorSpace)),M.push(x.customProgramCacheKey),M.join()}function m(x,M){x.push(M.precision),x.push(M.outputColorSpace),x.push(M.envMapMode),x.push(M.envMapPMREM),x.push(M.envMapMaxLod),x.push(M.envMapSize),x.push(M.mapUv),x.push(M.alphaMapUv),x.push(M.lightMapUv),x.push(M.aoMapUv),x.push(M.bumpMapUv),x.push(M.normalMapUv),x.push(M.displacementMapUv),x.push(M.emissiveMapUv),x.push(M.metalnessMapUv),x.push(M.roughnessMapUv),x.push(M.anisotropyMapUv),x.push(M.clearcoatMapUv),x.push(M.clearcoatNormalMapUv),x.push(M.clearcoatRoughnessMapUv),x.push(M.diffuseRoughnessMapUv),x.push(M.iridescenceMapUv),x.push(M.iridescenceThicknessMapUv),x.push(M.sheenColorMapUv),x.push(M.sheenRoughnessMapUv),x.push(M.specularMapUv),x.push(M.specularColorMapUv),x.push(M.specularIntensityMapUv),x.push(M.transmissionMapUv),x.push(M.thicknessMapUv),x.push(M.combine),x.push(M.fogExp2),x.push(M.sizeAttenuation),x.push(M.morphTargetsCount),x.push(M.numSunLights),x.push(M.numDirLights),x.push(M.numPointLights),x.push(M.numSpotLights),x.push(M.numSpotLightMaps),x.push(M.numHemiLights),x.push(M.numRectAreaLights),x.push(M.numSunLightShadows),x.push(M.numDirLightShadows),x.push(M.numPointLightShadows),x.push(M.numSpotLightShadows),x.push(M.numSpotLightShadowsWithMaps),x.push(M.numLightProbes),x.push(M.numLightProbeGrids),x.push(M.shadowMapType),x.push(M.toneMapping),x.push(M.numClippingPlanes),x.push(M.numClipIntersection),x.push(M.depthPacking)}function g(x,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.retroreflection&&o.enable(24),M.diffuseRoughness&&o.enable(25),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),M.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function _(x){let M=u[x.type],R;if(M){let T=Ii[M];R=Gf.clone(T.uniforms)}else R=x.uniforms;return R}function S(x,M){let R=h.get(M);return R!==void 0?++R.usedTimes:(R=new oM(i,M,x,s),l.push(R),h.set(M,R)),R}function y(x){if(--x.usedTimes===0){let M=l.indexOf(x);l[M]=l[l.length-1],l.pop(),h.delete(x.cacheKey),x.destroy()}}function E(x){a.remove(x)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:_,acquireProgram:S,releaseProgram:y,releaseShaderCache:E,programs:l,dispose:b}}function hM(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function uM(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function lp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function cp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function a(u,f,p,v,m,g){let _=i[t];return _===void 0?(_={id:u.id,object:u,geometry:f,material:p,materialVariant:o(u),groupOrder:v,renderOrder:u.renderOrder,z:m,group:g},i[t]=_):(_.id=u.id,_.object=u,_.geometry=f,_.material=p,_.materialVariant=o(u),_.groupOrder=v,_.renderOrder=u.renderOrder,_.z=m,_.group=g),t++,_}function c(u,f,p,v,m,g,_){_.reversedDepth===!0&&(m=-m);let S=a(u,f,p,v,m,g);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):e.push(S)}function l(u,f,p,v,m,g){let _=a(u,f,p,v,m,g);p.transmission>0?n.unshift(_):p.transparent===!0?s.unshift(_):e.unshift(_)}function h(u,f){e.length>1&&e.sort(u||uM),n.length>1&&n.sort(f||lp),s.length>1&&s.sort(f||lp)}function d(){for(let u=t,f=i.length;u<f;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:d,sort:h}}function dM(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new cp,i.set(n,[o])):s>=r.length?(o=new cp,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function fM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new F,color:new Jt};break;case"SpotLight":e={position:new F,direction:new F,color:new Jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new Jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new Jt,groundColor:new Jt};break;case"RectAreaLight":e={color:new Jt,position:new F,halfWidth:new F,halfHeight:new F};break}return i[t.id]=e,e}}}function pM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Et};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Et};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Et,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var mM=0;function gM(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function xM(i){let t=new fM,e=pM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new F);let s=new F,r=new Se,o=new Se;function a(l){let h=0,d=0,u=0;for(let D=0;D<9;D++)n.probe[D].set(0,0,0);let f=0,p=0,v=0,m=0,g=0,_=0,S=0,y=0,E=0,b=0,x=0,M=0,R=0,T=0;l.sort(gM);for(let D=0,z=l.length;D<z;D++){let C=l[D],G=C.color,W=C.intensity,B=C.distance,et=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Ts?et=C.shadow.map.texture:et=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=G.r*W,d+=G.g*W,u+=G.b*W;else if(C.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(C.sh.coefficients[H],W);T++}else if(C.isSunLight){let H=t.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let Q=C.shadow,ot=e.get(C);ot.shadowIntensity=Q.intensity,ot.shadowBias=Q.bias,ot.shadowNormalBias=Q.normalBias,ot.shadowRadius=Q.radius,ot.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),n.sunShadow[p]=ot,n.sunShadowMap[p]=et;let $=Q.getViewportCount();for(let Ct=0;Ct<$;Ct++)n.sunShadowMatrix[v+Ct]=Q.getMatrix(Ct),n.sunShadowCascade[v+Ct]=Q._cascadeData[Ct];v+=$,p++}n.sun[f]=H,f++}else if(C.isDirectionalLight){let H=t.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let Q=C.shadow,ot=e.get(C);ot.shadowIntensity=Q.intensity,ot.shadowBias=Q.bias,ot.shadowNormalBias=Q.normalBias,ot.shadowRadius=Q.radius,ot.shadowMapSize=Q.mapSize,n.directionalShadow[m]=ot,n.directionalShadowMap[m]=et,n.directionalShadowMatrix[m]=C.shadow.matrix,E++}n.directional[m]=H,m++}else if(C.isSpotLight){let H=t.get(C);H.position.setFromMatrixPosition(C.matrixWorld),H.color.copy(G).multiplyScalar(W),H.distance=B,H.coneCos=Math.cos(C.angle),H.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),H.decay=C.decay,n.spot[_]=H;let Q=C.shadow;if(C.map&&(n.spotLightMap[M]=C.map,M++,Q.updateMatrices(C),C.castShadow&&R++),n.spotLightMatrix[_]=Q.matrix,C.castShadow){let ot=e.get(C);ot.shadowIntensity=Q.intensity,ot.shadowBias=Q.bias,ot.shadowNormalBias=Q.normalBias,ot.shadowRadius=Q.radius,ot.shadowMapSize=Q.mapSize,n.spotShadow[_]=ot,n.spotShadowMap[_]=et,x++}_++}else if(C.isRectAreaLight){let H=t.get(C);H.color.copy(G).multiplyScalar(W),H.halfWidth.set(C.width*.5,0,0),H.halfHeight.set(0,C.height*.5,0),n.rectArea[S]=H,S++}else if(C.isPointLight){let H=t.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),H.distance=C.distance,H.decay=C.decay,C.castShadow){let Q=C.shadow,ot=e.get(C);ot.shadowIntensity=Q.intensity,ot.shadowBias=Q.bias,ot.shadowNormalBias=Q.normalBias,ot.shadowRadius=Q.radius,ot.shadowMapSize=Q.mapSize,ot.shadowCameraNear=Q.camera.near,ot.shadowCameraFar=Q.camera.far,n.pointShadow[g]=ot,n.pointShadowMap[g]=et,n.pointShadowMatrix[g]=C.shadow.matrix,b++}n.point[g]=H,g++}else if(C.isHemisphereLight){let H=t.get(C);H.skyColor.copy(C.color).multiplyScalar(W),H.groundColor.copy(C.groundColor).multiplyScalar(W),n.hemi[y]=H,y++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Wt.LTC_FLOAT_1,n.rectAreaLTC2=Wt.LTC_FLOAT_2):(n.rectAreaLTC1=Wt.LTC_HALF_1,n.rectAreaLTC2=Wt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let I=n.hash;(I.sunLength!==f||I.directionalLength!==m||I.pointLength!==g||I.spotLength!==_||I.rectAreaLength!==S||I.hemiLength!==y||I.numSunShadows!==p||I.numDirectionalShadows!==E||I.numPointShadows!==b||I.numSpotShadows!==x||I.numSpotMaps!==M||I.numLightProbes!==T)&&(n.sun.length=f,n.directional.length=m,n.spot.length=_,n.rectArea.length=S,n.point.length=g,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+M-R,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=T,I.sunLength=f,I.directionalLength=m,I.pointLength=g,I.spotLength=_,I.rectAreaLength=S,I.hemiLength=y,I.numSunShadows=p,I.numDirectionalShadows=E,I.numPointShadows=b,I.numSpotShadows=x,I.numSpotMaps=M,I.numLightProbes=T,n.version=mM++)}function c(l,h){let d=0,u=0,f=0,p=0,v=0,m=0,g=h.matrixWorldInverse;for(let _=0,S=l.length;_<S;_++){let y=l[_];if(y.isSunLight){let E=n.sun[d];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(g),d++}else if(y.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),u++}else if(y.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let E=n.rectArea[v];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),E.halfWidth.set(y.width*.5,0,0),E.halfHeight.set(0,y.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),v++}else if(y.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function hp(i){let t=new xM(i),e=[],n=[],s=[];function r(d){h.camera=d,e.length=0,n.length=0,s.length=0}function o(d){d.isLightProbeGrid?s.push(d):e.push(d)}function a(d){n.push(d)}function c(){t.setup(e),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function l(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function _M(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new hp(i),t.set(s,[a])):r>=o.length?(a=new hp(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var yM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vM=`uniform sampler2D shadow_pass;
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
}`,MM=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],SM=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],up=new Se,ca=new F,Au=new F;function bM(i,t,e){let n=new xs,s=new Et,r=new Et,o=new He,a=new Sl,c=new bl,l={},h=e.maxTextureSize,d={[Ri]:pn,[pn]:Ri,[Yn]:Yn},u=new Xn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Et},radius:{value:4}},vertexShader:yM,fragmentShader:vM}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new Ne;p.setAttribute("position",new Ye(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new qt(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xs;let g=this.type;this.render=function(b,x,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===Qd&&(ce("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Xs);let R=i.getRenderTarget(),T=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),D=i.state;D.setBlending(qs),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let z=g!==this.type;z&&x.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(G=>G.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,G=b.length;C<G;C++){let W=b[C],B=W.shadow;if(B===void 0){ce("WebGLShadowMap:",W,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let et=B.getFrameExtents();s.multiply(et),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/et.x),s.x=r.x*et.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/et.y),s.y=r.y*et.y,B.mapSize.y=r.y));let H=i.state.buffers.depth.getReversed();if(B.camera._reversedDepth=H,B.map===null||z===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Wr){if(W.isPointLight){ce("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Rn(s.x,s.y,{format:Ts,type:gi,minFilter:tn,magFilter:tn,generateMipmaps:!1}),B.map.texture.name=W.name+".shadowMap",B.map.depthTexture=new $i(s.x,s.y,oi),B.map.depthTexture.name=W.name+".shadowMapDepth",B.map.depthTexture.format=Xi,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ke,B.map.depthTexture.magFilter=Ke}else W.isPointLight?(B.map=new ua(s.x),B.map.depthTexture=new Bo(s.x,mi)):(B.map=new Rn(s.x,s.y),B.map.depthTexture=new $i(s.x,s.y,mi)),B.map.depthTexture.name=W.name+".shadowMap",B.map.depthTexture.format=Xi,this.type===Xs?(B.map.depthTexture.compareFunction=H?du:uu,B.map.depthTexture.minFilter=tn,B.map.depthTexture.magFilter=tn):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Ke,B.map.depthTexture.magFilter=Ke);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);let Q=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();W.isPointLight!==!0&&B.updateMatrices(W,M);let ot=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:M.layers;for(let $=0;$<Q;$++){let Ct=B.getCamera($);if(W.isPointLight){let j=B.camera,Mt=B.matrix,bt=W.distance||j.far;bt!==j.far&&(j.far=bt,j.updateProjectionMatrix()),ca.setFromMatrixPosition(W.matrixWorld),j.position.copy(ca),Au.copy(j.position),Au.add(MM[$]),j.up.copy(SM[$]),j.lookAt(Au),j.updateMatrixWorld(),Mt.makeTranslation(-ca.x,-ca.y,-ca.z),up.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),B._frustum.setFromProjectionMatrix(up,j.coordinateSystem,j.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)i.setRenderTarget(B.map,$),i.clear();else{$===0&&(i.setRenderTarget(B.map),i.clear());let j=B.getViewport($);o.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),D.viewport(o)}n=B.getFrustum($),y(x,M,Ct,W,ot,this.type)}B.isPointLightShadow!==!0&&this.type===Wr&&_(B,M),B.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(R,T,I)};function _(b,x){let M=t.update(v);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new Rn(s.x,s.y,{format:Ts,type:gi}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(x,null,M,u,v,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(x,null,M,f,v,null)}function S(b,x,M,R){let T=null,I=M.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(I!==void 0)T=I;else if(T=M.isPointLight===!0?c:a,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let D=T.uuid,z=x.uuid,C=l[D];C===void 0&&(C={},l[D]=C);let G=C[z];G===void 0&&(G=T.clone(),C[z]=G,x.addEventListener("dispose",E)),T=G}if(T.visible=x.visible,T.wireframe=x.wireframe,R===Wr?T.side=x.shadowSide!==null?x.shadowSide:x.side:T.side=x.shadowSide!==null?x.shadowSide:d[x.side],T.alphaMap=x.alphaMap,T.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,T.map=x.map,T.clipShadows=x.clipShadows,T.clippingPlanes=x.clippingPlanes,T.clipIntersection=x.clipIntersection,T.displacementMap=x.displacementMap,T.displacementScale=x.displacementScale,T.displacementBias=x.displacementBias,T.wireframeLinewidth=x.wireframeLinewidth,T.linewidth=x.linewidth,M.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let D=i.properties.get(T);D.light=M}return T}function y(b,x,M,R,T,I){if(b.visible===!1)return;if(b.layers.test(T)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&I===Wr)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,b.matrixWorld);let C=t.update(b),G=b.material;if(Array.isArray(G)){let W=C.groups;for(let B=0,et=W.length;B<et;B++){let H=W[B],Q=G[H.materialIndex];if(Q&&Q.visible){let ot=S(b,Q,R,I);b.onBeforeShadow(i,b,x,M,C,ot,H),i.renderBufferDirect(M,null,C,ot,b,H),b.onAfterShadow(i,b,x,M,C,ot,H)}}}else if(G.visible){let W=S(b,G,R,I);b.onBeforeShadow(i,b,x,M,C,W,null),i.renderBufferDirect(M,null,C,W,b,null),b.onAfterShadow(i,b,x,M,C,W,null)}}let z=b.children;for(let C=0,G=z.length;C<G;C++)y(z[C],x,M,R,T,I)}function E(b){b.target.removeEventListener("dispose",E);for(let M in l){let R=l[M],T=b.target.uuid;T in R&&(R[T].dispose(),delete R[T])}}}function wM(i,t){function e(){let k=!1,gt=new He,ht=null,wt=new He(0,0,0,0);return{setMask:function(Ut){ht!==Ut&&!k&&(i.colorMask(Ut,Ut,Ut,Ut),ht=Ut)},setLocked:function(Ut){k=Ut},setClear:function(Ut,kt,ie,pe,Tt){Tt===!0&&(Ut*=pe,kt*=pe,ie*=pe),gt.set(Ut,kt,ie,pe),wt.equals(gt)===!1&&(i.clearColor(Ut,kt,ie,pe),wt.copy(gt))},reset:function(){k=!1,ht=null,wt.set(-1,0,0,0)}}}function n(){let k=!1,gt=!1,ht=null,wt=null,Ut=null;return{setReversed:function(kt){if(gt!==kt){let ie=t.get("EXT_clip_control");kt?ie.clipControlEXT(ie.LOWER_LEFT_EXT,ie.ZERO_TO_ONE_EXT):ie.clipControlEXT(ie.LOWER_LEFT_EXT,ie.NEGATIVE_ONE_TO_ONE_EXT),gt=kt;let pe=Ut;Ut=null,this.setClear(pe)}},getReversed:function(){return gt},setTest:function(kt){kt?ut(i.DEPTH_TEST):At(i.DEPTH_TEST)},setMask:function(kt){ht!==kt&&!k&&(i.depthMask(kt),ht=kt)},setFunc:function(kt){if(gt&&(kt=Lf[kt]),wt!==kt){switch(kt){case tl:i.depthFunc(i.NEVER);break;case el:i.depthFunc(i.ALWAYS);break;case nl:i.depthFunc(i.LESS);break;case Rr:i.depthFunc(i.LEQUAL);break;case il:i.depthFunc(i.EQUAL);break;case sl:i.depthFunc(i.GEQUAL);break;case rl:i.depthFunc(i.GREATER);break;case ol:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}wt=kt}},setLocked:function(kt){k=kt},setClear:function(kt){Ut!==kt&&(Ut=kt,gt&&(kt=1-kt),i.clearDepth(kt))},reset:function(){k=!1,ht=null,wt=null,Ut=null,gt=!1}}}function s(){let k=!1,gt=null,ht=null,wt=null,Ut=null,kt=null,ie=null,pe=null,Tt=null;return{setTest:function(te){k||(te?ut(i.STENCIL_TEST):At(i.STENCIL_TEST))},setMask:function(te){gt!==te&&!k&&(i.stencilMask(te),gt=te)},setFunc:function(te,xe,Ht){(ht!==te||wt!==xe||Ut!==Ht)&&(i.stencilFunc(te,xe,Ht),ht=te,wt=xe,Ut=Ht)},setOp:function(te,xe,Ht){(kt!==te||ie!==xe||pe!==Ht)&&(i.stencilOp(te,xe,Ht),kt=te,ie=xe,pe=Ht)},setLocked:function(te){k=te},setClear:function(te){Tt!==te&&(i.clearStencil(te),Tt=te)},reset:function(){k=!1,gt=null,ht=null,wt=null,Ut=null,kt=null,ie=null,pe=null,Tt=null}}}let r=new e,o=new n,a=new s,c={},l=new WeakMap,h={},d={},u={},f=new WeakMap,p=[],v=null,m=!1,g=null,_=null,S=null,y=null,E=null,b=null,x=null,M=new Jt(0,0,0),R=0,T=!1,I=null,D=null,z=null,C=null,G=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,et=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(H)[1]),B=et>=1):H.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),B=et>=2);let Q=null,ot={},$=i.getParameter(i.SCISSOR_BOX),Ct=i.getParameter(i.VIEWPORT),j=new He().fromArray($),Mt=new He().fromArray(Ct);function bt(k,gt,ht,wt){let Ut=new Uint8Array(4),kt=i.createTexture();i.bindTexture(k,kt),i.texParameteri(k,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(k,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ie=0;ie<ht;ie++)k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?i.texImage3D(gt,0,i.RGBA,1,1,wt,0,i.RGBA,i.UNSIGNED_BYTE,Ut):i.texImage2D(gt+ie,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ut);return kt}let zt={};zt[i.TEXTURE_2D]=bt(i.TEXTURE_2D,i.TEXTURE_2D,1),zt[i.TEXTURE_CUBE_MAP]=bt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),zt[i.TEXTURE_2D_ARRAY]=bt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),zt[i.TEXTURE_3D]=bt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ut(i.DEPTH_TEST),o.setFunc(Rr),Y(!1),L(Xh),ut(i.CULL_FACE),vt(qs);function ut(k){h[k]!==!0&&(i.enable(k),h[k]=!0)}function At(k){h[k]!==!1&&(i.disable(k),h[k]=!1)}function ee(k,gt){return u[k]!==gt?(i.bindFramebuffer(k,gt),u[k]=gt,k===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=gt),k===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=gt),!0):!1}function Zt(k,gt){let ht=p,wt=!1;if(k){ht=f.get(gt),ht===void 0&&(ht=[],f.set(gt,ht));let Ut=k.textures;if(ht.length!==Ut.length||ht[0]!==i.COLOR_ATTACHMENT0){for(let kt=0,ie=Ut.length;kt<ie;kt++)ht[kt]=i.COLOR_ATTACHMENT0+kt;ht.length=Ut.length,wt=!0}}else ht[0]!==i.BACK&&(ht[0]=i.BACK,wt=!0);wt&&i.drawBuffers(ht)}function Lt(k){return v!==k?(i.useProgram(k),v=k,!0):!1}let Yt={[Ys]:i.FUNC_ADD,[tf]:i.FUNC_SUBTRACT,[ef]:i.FUNC_REVERSE_SUBTRACT};Yt[nf]=i.MIN,Yt[sf]=i.MAX;let it={[rf]:i.ZERO,[of]:i.ONE,[af]:i.SRC_COLOR,[$h]:i.SRC_ALPHA,[ff]:i.SRC_ALPHA_SATURATE,[uf]:i.DST_COLOR,[cf]:i.DST_ALPHA,[lf]:i.ONE_MINUS_SRC_COLOR,[Zh]:i.ONE_MINUS_SRC_ALPHA,[df]:i.ONE_MINUS_DST_COLOR,[hf]:i.ONE_MINUS_DST_ALPHA,[pf]:i.CONSTANT_COLOR,[mf]:i.ONE_MINUS_CONSTANT_COLOR,[gf]:i.CONSTANT_ALPHA,[xf]:i.ONE_MINUS_CONSTANT_ALPHA};function vt(k,gt,ht,wt,Ut,kt,ie,pe,Tt,te){if(k===qs){m===!0&&(At(i.BLEND),m=!1);return}if(m===!1&&(ut(i.BLEND),m=!0),k!==jd){if(k!==g||te!==T){if((_!==Ys||E!==Ys)&&(i.blendEquation(i.FUNC_ADD),_=Ys,E=Ys),te)switch(k){case ws:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Es:i.blendFunc(i.ONE,i.ONE);break;case qh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Yh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ue("WebGLState: Invalid blending: ",k);break}else switch(k){case ws:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Es:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case qh:ue("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Yh:ue("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ue("WebGLState: Invalid blending: ",k);break}S=null,y=null,b=null,x=null,M.set(0,0,0),R=0,g=k,T=te}return}Ut=Ut||gt,kt=kt||ht,ie=ie||wt,(gt!==_||Ut!==E)&&(i.blendEquationSeparate(Yt[gt],Yt[Ut]),_=gt,E=Ut),(ht!==S||wt!==y||kt!==b||ie!==x)&&(i.blendFuncSeparate(it[ht],it[wt],it[kt],it[ie]),S=ht,y=wt,b=kt,x=ie),(pe.equals(M)===!1||Tt!==R)&&(i.blendColor(pe.r,pe.g,pe.b,Tt),M.copy(pe),R=Tt),g=k,T=!1}function tt(k,gt){k.side===Yn?At(i.CULL_FACE):ut(i.CULL_FACE);let ht=k.side===pn;gt&&(ht=!ht),Y(ht),k.blending===ws&&k.transparent===!1?vt(qs):vt(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),o.setFunc(k.depthFunc),o.setTest(k.depthTest),o.setMask(k.depthWrite),r.setMask(k.colorWrite);let wt=k.stencilWrite;a.setTest(wt),wt&&(a.setMask(k.stencilWriteMask),a.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),a.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),J(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?ut(i.SAMPLE_ALPHA_TO_COVERAGE):At(i.SAMPLE_ALPHA_TO_COVERAGE)}function Y(k){I!==k&&(k?i.frontFace(i.CW):i.frontFace(i.CCW),I=k)}function L(k){k!==Jd?(ut(i.CULL_FACE),k!==D&&(k===Xh?i.cullFace(i.BACK):k===Kd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):At(i.CULL_FACE),D=k}function Z(k){k!==z&&(B&&i.lineWidth(k),z=k)}function J(k,gt,ht){k?(ut(i.POLYGON_OFFSET_FILL),(C!==gt||G!==ht)&&(C=gt,G=ht,o.getReversed()&&(gt=-gt,ht=-ht),i.polygonOffset(gt,ht))):At(i.POLYGON_OFFSET_FILL)}function nt(k){k?ut(i.SCISSOR_TEST):At(i.SCISSOR_TEST)}function st(k){k===void 0&&(k=i.TEXTURE0+W-1),Q!==k&&(i.activeTexture(k),Q=k)}function yt(k,gt,ht){ht===void 0&&(Q===null?ht=i.TEXTURE0+W-1:ht=Q);let wt=ot[ht];wt===void 0&&(wt={type:void 0,texture:void 0},ot[ht]=wt),(wt.type!==k||wt.texture!==gt)&&(Q!==ht&&(i.activeTexture(ht),Q=ht),i.bindTexture(k,gt||zt[k]),wt.type=k,wt.texture=gt)}function U(){let k=ot[Q];k!==void 0&&k.type!==void 0&&(i.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function ne(){try{i.compressedTexImage2D(...arguments)}catch(k){ue("WebGLState:",k)}}function Nt(){try{i.compressedTexImage3D(...arguments)}catch(k){ue("WebGLState:",k)}}function St(){try{i.texSubImage2D(...arguments)}catch(k){ue("WebGLState:",k)}}function ft(){try{i.texSubImage3D(...arguments)}catch(k){ue("WebGLState:",k)}}function jt(){try{i.compressedTexSubImage2D(...arguments)}catch(k){ue("WebGLState:",k)}}function Pt(){try{i.compressedTexSubImage3D(...arguments)}catch(k){ue("WebGLState:",k)}}function Qt(){try{i.texStorage2D(...arguments)}catch(k){ue("WebGLState:",k)}}function P(){try{i.texStorage3D(...arguments)}catch(k){ue("WebGLState:",k)}}function w(){try{i.texImage2D(...arguments)}catch(k){ue("WebGLState:",k)}}function q(){try{i.texImage3D(...arguments)}catch(k){ue("WebGLState:",k)}}function xt(k){return d[k]!==void 0?d[k]:i.getParameter(k)}function pt(k,gt){d[k]!==gt&&(i.pixelStorei(k,gt),d[k]=gt)}function It(k){j.equals(k)===!1&&(i.scissor(k.x,k.y,k.z,k.w),j.copy(k))}function Bt(k){Mt.equals(k)===!1&&(i.viewport(k.x,k.y,k.z,k.w),Mt.copy(k))}function rt(k,gt){let ht=l.get(gt);ht===void 0&&(ht=new WeakMap,l.set(gt,ht));let wt=ht.get(k);wt===void 0&&(wt=i.getUniformBlockIndex(gt,k.name),i.uniformBlockBinding(gt,wt,wt),ht.set(k,wt))}function dt(k,gt,ht){let Ut=l.get(gt).get(k);c[Ut]!==ht&&(i.bindBufferBase(i.UNIFORM_BUFFER,Ut,ht),c[Ut]=ht)}function Ft(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},Q=null,ot={},u={},c={},f=new WeakMap,p=[],v=null,m=!1,g=null,_=null,S=null,y=null,E=null,b=null,x=null,M=new Jt(0,0,0),R=0,T=!1,I=null,D=null,z=null,C=null,G=null,j.set(0,0,i.canvas.width,i.canvas.height),Mt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ut,disable:At,bindFramebuffer:ee,drawBuffers:Zt,useProgram:Lt,setBlending:vt,setMaterial:tt,setFlipSided:Y,setCullFace:L,setLineWidth:Z,setPolygonOffset:J,setScissorTest:nt,activeTexture:st,bindTexture:yt,unbindTexture:U,compressedTexImage2D:ne,compressedTexImage3D:Nt,texImage2D:w,texImage3D:q,pixelStorei:pt,getParameter:xt,updateUBOMapping:rt,uniformBlockBinding:dt,texStorage2D:Qt,texStorage3D:P,texSubImage2D:St,texSubImage3D:ft,compressedTexSubImage2D:jt,compressedTexSubImage3D:Pt,scissor:It,viewport:Bt,reset:Ft}}function EM(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Et,h=new WeakMap,d=new Set,u,f=new WeakMap,p=new Set,v=new FinalizationRegistry(P=>p.delete(P)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,w){return m?new OffscreenCanvas(P,w):Co("canvas")}function _(P,w,q){let xt=1,pt=Qt(P);if((pt.width>q||pt.height>q)&&(xt=q/Math.max(pt.width,pt.height)),xt<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let It=Math.floor(xt*pt.width),Bt=Math.floor(xt*pt.height);u===void 0&&(u=g(It,Bt));let rt=w?g(It,Bt):u;return rt.width=It,rt.height=Bt,rt.getContext("2d").drawImage(P,0,0,It,Bt),ce("WebGLRenderer: Texture has been resized from ("+pt.width+"x"+pt.height+") to ("+It+"x"+Bt+")."),rt}else return"data"in P&&ce("WebGLRenderer: Image in DataTexture is too big ("+pt.width+"x"+pt.height+")."),P;return P}function S(P){return P.generateMipmaps}function y(P){i.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(P,w,q,xt,pt,It=!1){if(P!==null){if(i[P]!==void 0)return i[P];ce("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Bt;xt&&(Bt=t.get("EXT_texture_norm16"),Bt||ce("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let rt=w;if(w===i.RED&&(q===i.FLOAT&&(rt=i.R32F),q===i.HALF_FLOAT&&(rt=i.R16F),q===i.UNSIGNED_BYTE&&(rt=i.R8),q===i.UNSIGNED_SHORT&&Bt&&(rt=Bt.R16_EXT),q===i.SHORT&&Bt&&(rt=Bt.R16_SNORM_EXT)),w===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(rt=i.R8UI),q===i.UNSIGNED_SHORT&&(rt=i.R16UI),q===i.UNSIGNED_INT&&(rt=i.R32UI),q===i.BYTE&&(rt=i.R8I),q===i.SHORT&&(rt=i.R16I),q===i.INT&&(rt=i.R32I)),w===i.RG&&(q===i.FLOAT&&(rt=i.RG32F),q===i.HALF_FLOAT&&(rt=i.RG16F),q===i.UNSIGNED_BYTE&&(rt=i.RG8),q===i.UNSIGNED_SHORT&&Bt&&(rt=Bt.RG16_EXT),q===i.SHORT&&Bt&&(rt=Bt.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(rt=i.RG8UI),q===i.UNSIGNED_SHORT&&(rt=i.RG16UI),q===i.UNSIGNED_INT&&(rt=i.RG32UI),q===i.BYTE&&(rt=i.RG8I),q===i.SHORT&&(rt=i.RG16I),q===i.INT&&(rt=i.RG32I)),w===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(rt=i.RGB8UI),q===i.UNSIGNED_SHORT&&(rt=i.RGB16UI),q===i.UNSIGNED_INT&&(rt=i.RGB32UI),q===i.BYTE&&(rt=i.RGB8I),q===i.SHORT&&(rt=i.RGB16I),q===i.INT&&(rt=i.RGB32I)),w===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(rt=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(rt=i.RGBA16UI),q===i.UNSIGNED_INT&&(rt=i.RGBA32UI),q===i.BYTE&&(rt=i.RGBA8I),q===i.SHORT&&(rt=i.RGBA16I),q===i.INT&&(rt=i.RGBA32I)),w===i.RGB&&(q===i.UNSIGNED_SHORT&&Bt&&(rt=Bt.RGB16_EXT),q===i.SHORT&&Bt&&(rt=Bt.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(rt=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(rt=i.R11F_G11F_B10F)),w===i.RGBA){let dt=It?Ro:we.getTransfer(pt);q===i.FLOAT&&(rt=i.RGBA32F),q===i.HALF_FLOAT&&(rt=i.RGBA16F),q===i.UNSIGNED_BYTE&&(rt=dt===De?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&Bt&&(rt=Bt.RGBA16_EXT),q===i.SHORT&&Bt&&(rt=Bt.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(rt=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(rt=i.RGB5_A1)}return(rt===i.R16F||rt===i.R32F||rt===i.RG16F||rt===i.RG32F||rt===i.RGBA16F||rt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),rt}function x(P,w){let q;return P?w===null||w===mi||w===Zs?q=i.DEPTH24_STENCIL8:w===oi?q=i.DEPTH32F_STENCIL8:w===qr&&(q=i.DEPTH24_STENCIL8,ce("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===mi||w===Zs?q=i.DEPTH_COMPONENT24:w===oi?q=i.DEPTH_COMPONENT32F:w===qr&&(q=i.DEPTH_COMPONENT16),q}function M(P,w){return S(P)===!0||P.isFramebufferTexture&&P.minFilter!==Ke&&P.minFilter!==tn?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function R(P){let w=new WeakRef(P);n.get(P).__ref=w,p.add(w),v.register(P,w,w)}function T(P){let w=n.get(P).__ref;w!==void 0&&(p.delete(w),v.unregister(w))}function I(P){z(P.target)}function D(P){C(P.target)}function z(P){P.removeEventListener("dispose",I),T(P),W(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&d.delete(P)}function C(P){P.removeEventListener("dispose",D),T(P),et(P)}function G(){for(let P of p){let w=P.deref();w!==void 0&&(w.isRenderTarget===!0?C(w):z(w))}p.clear(),d.clear()}function W(P){let w=n.get(P);if(w.__webglInit===void 0)return;let q=P.source,xt=f.get(q);if(xt){let pt=xt[w.__cacheKey];pt.usedTimes--,pt.usedTimes===0&&B(P),Object.keys(xt).length===0&&f.delete(q)}n.remove(P)}function B(P){let w=n.get(P);i.deleteTexture(w.__webglTexture);let q=P.source,xt=f.get(q);delete xt[w.__cacheKey],o.memory.textures--}function et(P){let w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();let q=P.depthTexture;if(q&&q.renderTarget===P&&z(q),P.isWebGLCubeRenderTarget)for(let pt=0;pt<6;pt++){if(Array.isArray(w.__webglFramebuffer[pt]))for(let It=0;It<w.__webglFramebuffer[pt].length;It++)i.deleteFramebuffer(w.__webglFramebuffer[pt][It]);else i.deleteFramebuffer(w.__webglFramebuffer[pt]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[pt])}else{if(Array.isArray(w.__webglFramebuffer))for(let pt=0;pt<w.__webglFramebuffer.length;pt++)i.deleteFramebuffer(w.__webglFramebuffer[pt]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let pt=0;pt<w.__webglColorRenderbuffer.length;pt++)w.__webglColorRenderbuffer[pt]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[pt]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let xt=P.textures;for(let pt=0,It=xt.length;pt<It;pt++){let Bt=n.get(xt[pt]);Bt.__webglTexture&&(i.deleteTexture(Bt.__webglTexture),o.memory.textures--),n.remove(xt[pt])}n.remove(P)}let H=0;function Q(){H=0}function ot(){return H}function $(P){H=P}function Ct(){let P=H;return P>=s.maxTextures&&ce("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),H+=1,P}function j(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function Mt(P,w){let q=n.get(P);if(P.isVideoTexture&&jt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&q.__version!==P.version){let xt=P.image;if(xt===null)ce("WebGLRenderer: Texture marked for update but no image data found.");else if(xt.complete===!1)ce("WebGLRenderer: Texture marked for update but image is incomplete");else{tt(q,P,w);return}}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+w)}function bt(P,w){let q=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){tt(q,P,w);return}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+w)}function zt(P,w){let q=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){tt(q,P,w);return}e.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+w)}function ut(P,w){let q=n.get(P);if(P.version>0&&q.__version!==P.version){Y(q,P,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+w)}let At={[al]:i.REPEAT,[wi]:i.CLAMP_TO_EDGE,[ll]:i.MIRRORED_REPEAT},ee={[Ke]:i.NEAREST,[vf]:i.NEAREST_MIPMAP_NEAREST,[na]:i.NEAREST_MIPMAP_LINEAR,[tn]:i.LINEAR,[Bl]:i.LINEAR_MIPMAP_NEAREST,[Ki]:i.LINEAR_MIPMAP_LINEAR},Zt={[wf]:i.NEVER,[fu]:i.ALWAYS,[Ef]:i.LESS,[uu]:i.LEQUAL,[Tf]:i.EQUAL,[du]:i.GEQUAL,[Af]:i.GREATER,[Rf]:i.NOTEQUAL};function Lt(P,w){if(w.type===oi&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===tn||w.magFilter===Bl||w.magFilter===na||w.magFilter===Ki||w.minFilter===tn||w.minFilter===Bl||w.minFilter===na||w.minFilter===Ki)&&ce("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,At[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,At[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,At[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,ee[w.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,ee[w.minFilter]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,Zt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Ke||w.minFilter!==na&&w.minFilter!==Ki||w.type===oi&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let q=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Yt(P,w){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",I),R(w));let xt=w.source,pt=f.get(xt);pt===void 0&&(pt={},f.set(xt,pt));let It=j(w);if(It!==P.__cacheKey){pt[It]===void 0&&(pt[It]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,q=!0),pt[It].usedTimes++;let Bt=pt[P.__cacheKey];Bt!==void 0&&(pt[P.__cacheKey].usedTimes--,Bt.usedTimes===0&&B(w)),P.__cacheKey=It,P.__webglTexture=pt[It].texture}return q}function it(P,w,q){return Math.floor(Math.floor(P/q)/w)}function vt(P,w,q,xt){let It=P.updateRanges;if(It.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,q,xt,w.data);else{It.sort((k,gt)=>k.start-gt.start);let Bt=0;for(let k=1;k<It.length;k++){let gt=It[Bt],ht=It[k],wt=gt.start+gt.count,Ut=it(ht.start,w.width,4),kt=it(gt.start,w.width,4);ht.start<=wt+1&&Ut===kt&&it(ht.start+ht.count-1,w.width,4)===Ut?gt.count=Math.max(gt.count,ht.start+ht.count-gt.start):(++Bt,It[Bt]=ht)}It.length=Bt+1;let rt=e.getParameter(i.UNPACK_ROW_LENGTH),dt=e.getParameter(i.UNPACK_SKIP_PIXELS),Ft=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let k=0,gt=It.length;k<gt;k++){let ht=It[k],wt=Math.floor(ht.start/4),Ut=Math.ceil(ht.count/4),kt=wt%w.width,ie=Math.floor(wt/w.width),pe=Ut,Tt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,kt),e.pixelStorei(i.UNPACK_SKIP_ROWS,ie),e.texSubImage2D(i.TEXTURE_2D,0,kt,ie,pe,Tt,q,xt,w.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,rt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,dt),e.pixelStorei(i.UNPACK_SKIP_ROWS,Ft)}}function tt(P,w,q){let xt=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(xt=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(xt=i.TEXTURE_3D);let pt=Yt(P,w),It=w.source;e.bindTexture(xt,P.__webglTexture,i.TEXTURE0+q);let Bt=n.get(It);if(It.version!==Bt.__version||pt===!0){if(e.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let Tt=we.getPrimaries(we.workingColorSpace),te=w.colorSpace===ji?null:we.getPrimaries(w.colorSpace),xe=w.colorSpace===ji||Tt===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let dt=_(w.image,!1,s.maxTextureSize);dt=Pt(w,dt);let Ft=r.convert(w.format,w.colorSpace),k=r.convert(w.type),gt=b(w.internalFormat,Ft,k,w.normalized,w.colorSpace,w.isVideoTexture);Lt(xt,w);let ht,wt=w.mipmaps,Ut=w.isVideoTexture!==!0,kt=Bt.__version===void 0||pt===!0,ie=It.dataReady,pe=M(w,dt);if(w.isDepthTexture)gt=x(w.format===Qi,w.type),kt&&(Ut?e.texStorage2D(i.TEXTURE_2D,1,gt,dt.width,dt.height):e.texImage2D(i.TEXTURE_2D,0,gt,dt.width,dt.height,0,Ft,k,null));else if(w.isDataTexture)if(wt.length>0){Ut&&kt&&e.texStorage2D(i.TEXTURE_2D,pe,gt,wt[0].width,wt[0].height);for(let Tt=0,te=wt.length;Tt<te;Tt++)ht=wt[Tt],Ut?ie&&e.texSubImage2D(i.TEXTURE_2D,Tt,0,0,ht.width,ht.height,Ft,k,ht.data):e.texImage2D(i.TEXTURE_2D,Tt,gt,ht.width,ht.height,0,Ft,k,ht.data);w.generateMipmaps=!1}else Ut?(kt&&e.texStorage2D(i.TEXTURE_2D,pe,gt,dt.width,dt.height),ie&&vt(w,dt,Ft,k)):e.texImage2D(i.TEXTURE_2D,0,gt,dt.width,dt.height,0,Ft,k,dt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){Ut&&kt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pe,gt,wt[0].width,wt[0].height,dt.depth);for(let Tt=0,te=wt.length;Tt<te;Tt++)if(ht=wt[Tt],w.format!==$n)if(Ft!==null)if(Ut){if(ie)if(w.layerUpdates.size>0){let xe=vu(ht.width,ht.height,w.format,w.type);for(let Ht of w.layerUpdates){let Ie=ht.data.subarray(Ht*xe/ht.data.BYTES_PER_ELEMENT,(Ht+1)*xe/ht.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Tt,0,0,Ht,ht.width,ht.height,1,Ft,Ie)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Tt,0,0,0,ht.width,ht.height,dt.depth,Ft,ht.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Tt,gt,ht.width,ht.height,dt.depth,0,ht.data,0,0);else ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ut?ie&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Tt,0,0,0,ht.width,ht.height,dt.depth,Ft,k,ht.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Tt,gt,ht.width,ht.height,dt.depth,0,Ft,k,ht.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{Ut&&kt&&e.texStorage2D(i.TEXTURE_2D,pe,gt,wt[0].width,wt[0].height);for(let Tt=0,te=wt.length;Tt<te;Tt++)ht=wt[Tt],w.format!==$n?Ft!==null?Ut?ie&&e.compressedTexSubImage2D(i.TEXTURE_2D,Tt,0,0,ht.width,ht.height,Ft,ht.data):e.compressedTexImage2D(i.TEXTURE_2D,Tt,gt,ht.width,ht.height,0,ht.data):ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ut?ie&&e.texSubImage2D(i.TEXTURE_2D,Tt,0,0,ht.width,ht.height,Ft,k,ht.data):e.texImage2D(i.TEXTURE_2D,Tt,gt,ht.width,ht.height,0,Ft,k,ht.data)}else if(w.isDataArrayTexture)if(Ut){if(kt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pe,gt,dt.width,dt.height,dt.depth),ie)if(w.layerUpdates.size>0){let Tt=vu(dt.width,dt.height,w.format,w.type);for(let te of w.layerUpdates){let xe=dt.data.subarray(te*Tt/dt.data.BYTES_PER_ELEMENT,(te+1)*Tt/dt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,te,dt.width,dt.height,1,Ft,k,xe)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,dt.width,dt.height,dt.depth,Ft,k,dt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,gt,dt.width,dt.height,dt.depth,0,Ft,k,dt.data);else if(w.isData3DTexture)Ut?(kt&&e.texStorage3D(i.TEXTURE_3D,pe,gt,dt.width,dt.height,dt.depth),ie&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,dt.width,dt.height,dt.depth,Ft,k,dt.data)):e.texImage3D(i.TEXTURE_3D,0,gt,dt.width,dt.height,dt.depth,0,Ft,k,dt.data);else if(w.isFramebufferTexture){if(kt)if(Ut)e.texStorage2D(i.TEXTURE_2D,pe,gt,dt.width,dt.height);else{let Tt=dt.width,te=dt.height;for(let xe=0;xe<pe;xe++)e.texImage2D(i.TEXTURE_2D,xe,gt,Tt,te,0,Ft,k,null),Tt>>=1,te>>=1}}else if(w.isHTMLTexture){if("texElementImage2D"in i){let Tt=i.canvas;if(Tt.hasAttribute("layoutsubtree")||Tt.setAttribute("layoutsubtree","true"),dt.parentNode!==Tt){Tt.appendChild(dt),d.add(w),Tt.onpaint=te=>{let xe=te.changedElements;for(let Ht of d)xe.includes(Ht.image)&&(Ht.needsUpdate=!0)},Tt.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,dt);else{let xe=i.RGBA,Ht=i.RGBA,Ie=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,xe,Ht,Ie,dt)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(wt.length>0){if(Ut&&kt){let Tt=Qt(wt[0]);e.texStorage2D(i.TEXTURE_2D,pe,gt,Tt.width,Tt.height)}for(let Tt=0,te=wt.length;Tt<te;Tt++)ht=wt[Tt],Ut?ie&&e.texSubImage2D(i.TEXTURE_2D,Tt,0,0,Ft,k,ht):e.texImage2D(i.TEXTURE_2D,Tt,gt,Ft,k,ht);w.generateMipmaps=!1}else if(Ut){if(kt){let Tt=Qt(dt);e.texStorage2D(i.TEXTURE_2D,pe,gt,Tt.width,Tt.height)}ie&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Ft,k,dt)}else e.texImage2D(i.TEXTURE_2D,0,gt,Ft,k,dt);S(w)&&w.mipmapsAutoUpdate===!0&&y(xt),Bt.__version=It.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Y(P,w,q){if(w.image.length!==6)return;let xt=Yt(P,w),pt=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+q);let It=n.get(pt);if(pt.version!==It.__version||xt===!0){e.activeTexture(i.TEXTURE0+q);let Bt=we.getPrimaries(we.workingColorSpace),rt=w.colorSpace===ji?null:we.getPrimaries(w.colorSpace),dt=w.colorSpace===ji||Bt===rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,dt);let Ft=w.isCompressedTexture||w.image[0].isCompressedTexture,k=w.image[0]&&w.image[0].isDataTexture,gt=[];for(let Ht=0;Ht<6;Ht++)!Ft&&!k?gt[Ht]=_(w.image[Ht],!0,s.maxCubemapSize):gt[Ht]=k?w.image[Ht].image:w.image[Ht],gt[Ht]=Pt(w,gt[Ht]);let ht=gt[0],wt=r.convert(w.format,w.colorSpace),Ut=r.convert(w.type),kt=b(w.internalFormat,wt,Ut,w.normalized,w.colorSpace),ie=w.isVideoTexture!==!0,pe=It.__version===void 0||xt===!0,Tt=pt.dataReady,te=M(w,ht);Lt(i.TEXTURE_CUBE_MAP,w);let xe;if(w.isDepthTexture){if(kt=x(w.format===Qi,w.type),pe)if(ie)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,kt,ht.width,ht.height);else for(let Ht=0;Ht<6;Ht++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,0,kt,ht.width,ht.height,0,wt,Ut,null)}else if(Ft){ie&&pe&&e.texStorage2D(i.TEXTURE_CUBE_MAP,te,kt,ht.width,ht.height);for(let Ht=0;Ht<6;Ht++){xe=gt[Ht].mipmaps;for(let Ie=0;Ie<xe.length;Ie++){let Be=xe[Ie];w.format!==$n?wt!==null?ie?Tt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie,0,0,Be.width,Be.height,wt,Be.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie,kt,Be.width,Be.height,0,Be.data):ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ie?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie,0,0,Be.width,Be.height,wt,Ut,Be.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie,kt,Be.width,Be.height,0,wt,Ut,Be.data)}}}else{if(xe=w.mipmaps,ie&&pe){xe.length>0&&te++;let Ht=Qt(gt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,te,kt,Ht.width,Ht.height)}for(let Ht=0;Ht<6;Ht++)if(k){ie?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,0,0,0,gt[Ht].width,gt[Ht].height,wt,Ut,gt[Ht].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,0,kt,gt[Ht].width,gt[Ht].height,0,wt,Ut,gt[Ht].data);for(let Ie=0;Ie<xe.length;Ie++){let En=xe[Ie].image[Ht].image;ie?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie+1,0,0,En.width,En.height,wt,Ut,En.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie+1,kt,En.width,En.height,0,wt,Ut,En.data)}}else{ie?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,0,0,0,wt,Ut,gt[Ht]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,0,kt,wt,Ut,gt[Ht]);for(let Ie=0;Ie<xe.length;Ie++){let Be=xe[Ie];ie?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie+1,0,0,wt,Ut,Be.image[Ht]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ht,Ie+1,kt,wt,Ut,Be.image[Ht])}}}S(w)&&w.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),It.__version=pt.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function L(P,w,q,xt,pt,It){let Bt=r.convert(q.format,q.colorSpace),rt=r.convert(q.type),dt=b(q.internalFormat,Bt,rt,q.normalized,q.colorSpace),Ft=n.get(w),k=n.get(q);if(k.__renderTarget=w,!Ft.__hasExternalTextures){let gt=Math.max(1,w.width>>It),ht=Math.max(1,w.height>>It);pt===i.TEXTURE_3D||pt===i.TEXTURE_2D_ARRAY?e.texImage3D(pt,It,dt,gt,ht,w.depth,0,Bt,rt,null):e.texImage2D(pt,It,dt,gt,ht,0,Bt,rt,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),ft(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,xt,pt,k.__webglTexture,0,St(w)):(pt===i.TEXTURE_2D||pt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&pt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,xt,pt,k.__webglTexture,It),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Z(P,w,q){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){let xt=w.depthTexture,pt=xt&&xt.isDepthTexture?xt.type:null,It=x(w.stencilBuffer,pt),Bt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ft(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,St(w),It,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,St(w),It,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,It,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Bt,i.RENDERBUFFER,P)}else{let xt=w.textures;for(let pt=0;pt<xt.length;pt++){let It=xt[pt],Bt=r.convert(It.format,It.colorSpace),rt=r.convert(It.type),dt=b(It.internalFormat,Bt,rt,It.normalized,It.colorSpace);ft(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,St(w),dt,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,St(w),dt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,dt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function J(P,w,q){let xt=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let pt=n.get(w.depthTexture);pt.__renderTarget=w;let It=xt?w.depthTexture.image[0]:w.depthTexture.image;(!pt.__webglTexture||It.width!==w.width||It.height!==w.height)&&(It.width=w.width,It.height=w.height,w.depthTexture.needsUpdate=!0),xt?ut(w.depthTexture,0):Mt(w.depthTexture,0);let Bt=pt.__webglTexture,rt=St(w),dt=xt?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,Ft=w.depthTexture.format===Qi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===Xi)ft(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ft,dt,Bt,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,Ft,dt,Bt,0);else if(w.depthTexture.format===Qi)ft(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ft,dt,Bt,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,Ft,dt,Bt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function nt(P){let w=n.get(P),q=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let xt=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),xt){let pt=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,xt.removeEventListener("dispose",pt)};xt.addEventListener("dispose",pt),w.__depthDisposeCallback=pt}w.__boundDepthTexture=xt}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(q)for(let xt=0;xt<6;xt++)J(w.__webglFramebuffer[xt],P,xt);else P.texture.mipmaps.length>0?J(w.__webglFramebuffer[0],P,0):J(w.__webglFramebuffer,P,0);else if(q){w.__webglDepthbuffer=[];for(let xt=0;xt<6;xt++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[xt]),w.__webglDepthbuffer[xt]===void 0)w.__webglDepthbuffer[xt]=i.createRenderbuffer(),Z(w.__webglDepthbuffer[xt],P,!1);else{let pt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,It=w.__webglDepthbuffer[xt];i.bindRenderbuffer(i.RENDERBUFFER,It),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,It)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Z(w.__webglDepthbuffer,P,!1);else{let pt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,It=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,It),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,It)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function st(P,w,q){let xt=n.get(P);w!==void 0&&L(xt.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&nt(P)}function yt(P){let w=P.texture,q=n.get(P),xt=n.get(w);P.addEventListener("dispose",D),R(P);let pt=P.textures,It=P.isWebGLCubeRenderTarget===!0,Bt=pt.length>1;if(Bt||(xt.__webglTexture===void 0&&(xt.__webglTexture=i.createTexture()),xt.__version=w.version,o.memory.textures++),It){q.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(w.mipmaps.length>0){q.__webglFramebuffer[rt]=[];for(let dt=0;dt<w.mipmaps.length;dt++)q.__webglFramebuffer[rt][dt]=i.createFramebuffer()}else q.__webglFramebuffer[rt]=i.createFramebuffer()}else{if(w.mipmaps.length>0){q.__webglFramebuffer=[];for(let rt=0;rt<w.mipmaps.length;rt++)q.__webglFramebuffer[rt]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(Bt)for(let rt=0,dt=pt.length;rt<dt;rt++){let Ft=n.get(pt[rt]);Ft.__webglTexture===void 0&&(Ft.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&ft(P)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let rt=0;rt<pt.length;rt++){let dt=pt[rt];q.__webglColorRenderbuffer[rt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[rt]);let Ft=r.convert(dt.format,dt.colorSpace),k=r.convert(dt.type),gt=b(dt.internalFormat,Ft,k,dt.normalized,dt.colorSpace,P.isXRRenderTarget===!0),ht=St(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,gt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+rt,i.RENDERBUFFER,q.__webglColorRenderbuffer[rt])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),Z(q.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(It){e.bindTexture(i.TEXTURE_CUBE_MAP,xt.__webglTexture),Lt(i.TEXTURE_CUBE_MAP,w);for(let rt=0;rt<6;rt++)if(w.mipmaps.length>0)for(let dt=0;dt<w.mipmaps.length;dt++)L(q.__webglFramebuffer[rt][dt],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,dt);else L(q.__webglFramebuffer[rt],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);S(w)?y(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(Bt){for(let rt=0,dt=pt.length;rt<dt;rt++){let Ft=pt[rt],k=n.get(Ft),gt=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(gt=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(gt,k.__webglTexture),Lt(gt,Ft),L(q.__webglFramebuffer,P,Ft,i.COLOR_ATTACHMENT0+rt,gt,0),S(Ft)&&y(gt)}e.unbindTexture()}else{let rt=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(rt=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,xt.__webglTexture),Lt(rt,w),w.mipmaps.length>0)for(let dt=0;dt<w.mipmaps.length;dt++)L(q.__webglFramebuffer[dt],P,w,i.COLOR_ATTACHMENT0,rt,dt);else L(q.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,rt,0);S(w)?y(rt):w.mipmaps.length>0&&i.texParameteri(rt,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&nt(P)}function U(P){let w=P.textures;for(let q=0,xt=w.length;q<xt;q++){let pt=w[q];if(S(pt)&&pt.mipmapsAutoUpdate===!0){let It=E(P),Bt=n.get(pt).__webglTexture;e.bindTexture(It,Bt),y(It),e.unbindTexture()}}}let ne=[];function Nt(P){if(P.samples>0){if(ft(P)===!1){let w=P.textures,q=P.width,xt=P.height,pt=i.COLOR_BUFFER_BIT,It=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Bt=n.get(P),rt=w.length>1;if(rt)for(let Ft=0;Ft<w.length;Ft++)e.bindFramebuffer(i.FRAMEBUFFER,Bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ft,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ft,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Bt.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Bt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Bt.__webglFramebuffer);for(let Ft=0;Ft<w.length;Ft++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(pt|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(pt|=i.STENCIL_BUFFER_BIT)),rt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Bt.__webglColorRenderbuffer[Ft]);let k=n.get(w[Ft]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,k,0)}i.blitFramebuffer(0,0,q,xt,0,0,q,xt,pt,i.NEAREST),c===!0&&(ne.length=0,ne.push(i.COLOR_ATTACHMENT0+Ft),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&ne.push(It),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ne))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),rt)for(let Ft=0;Ft<w.length;Ft++){e.bindFramebuffer(i.FRAMEBUFFER,Bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ft,i.RENDERBUFFER,Bt.__webglColorRenderbuffer[Ft]);let k=n.get(w[Ft]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ft,i.TEXTURE_2D,k,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Bt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&c){let w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function St(P){return Math.min(s.maxSamples,P.samples)}function ft(P){let w=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function jt(P){let w=o.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function Pt(P,w){let q=P.colorSpace,xt=P.format,pt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||q!==Ao&&q!==ji&&(we.getTransfer(q)===De?(xt!==$n||pt!==Fn)&&ce("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ue("WebGLTextures: Unsupported texture color space:",q)),w}function Qt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=Ct,this.resetTextureUnits=Q,this.getTextureUnits=ot,this.setTextureUnits=$,this.setTexture2D=Mt,this.setTexture2DArray=bt,this.setTexture3D=zt,this.setTextureCube=ut,this.rebindTextures=st,this.setupRenderTarget=yt,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=Nt,this.setupDepthRenderbuffer=nt,this.setupFrameBufferTexture=L,this.useMultisampledRTT=ft,this.dispose=G}function TM(i,t){function e(n,s=ji){let r,o=we.getTransfer(s);if(n===Fn)return i.UNSIGNED_BYTE;if(n===zl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Hl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===au)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===lu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===ru)return i.BYTE;if(n===ou)return i.SHORT;if(n===qr)return i.UNSIGNED_SHORT;if(n===kl)return i.INT;if(n===mi)return i.UNSIGNED_INT;if(n===oi)return i.FLOAT;if(n===gi)return i.HALF_FLOAT;if(n===cu)return i.ALPHA;if(n===hu)return i.RGB;if(n===$n)return i.RGBA;if(n===Xi)return i.DEPTH_COMPONENT;if(n===Qi)return i.DEPTH_STENCIL;if(n===Yr)return i.RED;if(n===Gl)return i.RED_INTEGER;if(n===Ts)return i.RG;if(n===Vl)return i.RG_INTEGER;if(n===Wl)return i.RGBA_INTEGER;if(n===ia||n===sa||n===ra||n===oa)if(o===De)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ra)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===oa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Xl||n===ql||n===Yl||n===$l)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Xl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ql)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Yl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===$l)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Zl||n===Jl||n===Kl||n===Ql||n===jl||n===aa||n===tc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Zl||n===Jl)return o===De?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Kl)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ql)return r.COMPRESSED_R11_EAC;if(n===jl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===aa)return r.COMPRESSED_RG11_EAC;if(n===tc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ec||n===nc||n===ic||n===sc||n===rc||n===oc||n===ac||n===lc||n===cc||n===hc||n===uc||n===dc||n===fc||n===pc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ec)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===nc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ic)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===sc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===rc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===oc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ac)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===lc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===cc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===hc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===uc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===dc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===fc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===pc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===mc||n===gc||n===xc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===mc)return o===De?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===gc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===xc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===_c||n===yc||n===la||n===vc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===_c)return r.COMPRESSED_RED_RGTC1_EXT;if(n===yc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===la)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===vc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Zs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var AM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,RM=`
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

}`,Nu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ko(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Xn({vertexShader:AM,fragmentShader:RM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new qt(new si(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Uu=class extends Ti{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,u=null,f=null,p=null,v=typeof XRWebGLBinding<"u",m=new Nu,g={},_=e.getContextAttributes(),S=null,y=null,E=[],b=[],x=new Et,M=null,R=null,T=new vn;T.viewport=new He;let I=new vn;I.viewport=new He;let D=[T,I],z=new Nl,C=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let Mt=E[j];return Mt===void 0&&(Mt=new Lr,E[j]=Mt),Mt.getTargetRaySpace()},this.getControllerGrip=function(j){let Mt=E[j];return Mt===void 0&&(Mt=new Lr,E[j]=Mt),Mt.getGripSpace()},this.getHand=function(j){let Mt=E[j];return Mt===void 0&&(Mt=new Lr,E[j]=Mt),Mt.getHandSpace()};function W(j){let Mt=b.indexOf(j.inputSource);if(Mt===-1)return;let bt=E[Mt];bt!==void 0&&(bt.update(j.inputSource,j.frame,l||o),bt.dispatchEvent({type:j.type,data:j.inputSource}))}function B(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",et);for(let j=0;j<E.length;j++){let Mt=b[j];Mt!==null&&(b[j]=null,E[j].disconnect(Mt))}C=null,G=null,m.reset();for(let j in g)delete g[j];if(t.setRenderTarget(S),f=null,u=null,d=null,s=null,y=null,Ct.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(x.width,x.height,!1),R!==null){let j=R.camera;j.fov=R.fov,j.zoom=R.zoom,j.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&ce("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,n.isPresenting===!0&&ce("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",B),s.addEventListener("inputsourceschange",et),_.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let bt=null,zt=null,ut=null;_.depth&&(ut=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,bt=_.stencil?Qi:Xi,zt=_.stencil?Zs:mi);let At={colorFormat:e.RGBA8,depthFormat:ut,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(At),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),y=new Rn(u.textureWidth,u.textureHeight,{format:$n,type:Fn,depthTexture:new $i(u.textureWidth,u.textureHeight,zt,void 0,void 0,void 0,void 0,void 0,void 0,bt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let bt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,bt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Rn(f.framebufferWidth,f.framebufferHeight,{format:$n,type:Fn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Ct.setContext(s),Ct.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function et(j){for(let Mt=0;Mt<j.removed.length;Mt++){let bt=j.removed[Mt],zt=b.indexOf(bt);zt>=0&&(b[zt]=null,E[zt].disconnect(bt))}for(let Mt=0;Mt<j.added.length;Mt++){let bt=j.added[Mt],zt=b.indexOf(bt);if(zt===-1){for(let At=0;At<E.length;At++)if(At>=b.length){b.push(bt),zt=At;break}else if(b[At]===null){b[At]=bt,zt=At;break}if(zt===-1)break}let ut=E[zt];ut&&ut.connect(bt)}}function H(j,Mt){Mt===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(Mt.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let Mt=j.near,bt=j.far;m.texture!==null&&(m.depthNear>0&&(Mt=m.depthNear),m.depthFar>0&&(bt=m.depthFar)),z.near=I.near=T.near=Mt,z.far=I.far=T.far=bt,(C!==z.near||G!==z.far)&&(s.updateRenderState({depthNear:z.near,depthFar:z.far}),C=z.near,G=z.far),z.layers.mask=j.layers.mask|6,T.layers.mask=z.layers.mask&-5,I.layers.mask=z.layers.mask&-3;let zt=j.parent,ut=z.cameras;H(z,zt);for(let At=0;At<ut.length;At++)H(ut[At],zt);z.projectionMatrix.copy(T.projectionMatrix),z.projectionMatrixInverse.copy(T.projectionMatrixInverse),R===null&&j.isPerspectiveCamera&&(R={camera:j,fov:j.fov,zoom:j.zoom}),Q(j,z,zt)};function Q(j,Mt,bt){bt===null?j.matrix.copy(Mt.matrixWorld):(j.matrix.copy(bt.matrixWorld),j.matrix.invert(),j.matrix.multiply(Mt.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(Mt.projectionMatrix),j.projectionMatrixInverse.copy(Mt.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=hl*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(j){c=j,u!==null&&(u.fixedFoveation=j),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=j)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(z)},this.getCameraTexture=function(j){return g[j]};let ot=null;function $(j,Mt){if(h=Mt.getViewerPose(l||o),p=Mt,h!==null){let bt=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let zt=!1;bt.length!==z.cameras.length&&(z.cameras.length=0,zt=!0);for(let Zt=0;Zt<bt.length;Zt++){let Lt=bt[Zt],Yt=null;if(f!==null)Yt=f.getViewport(Lt);else{let vt=d.getViewSubImage(u,Lt);Yt=vt.viewport,Zt===0&&(t.setRenderTargetTextures(y,vt.colorTexture,vt.depthStencilTexture),t.setRenderTarget(y))}let it=D[Zt];it===void 0&&(it=new vn,it.layers.enable(Zt),it.viewport=new He,D[Zt]=it),it.matrix.fromArray(Lt.transform.matrix),it.matrix.decompose(it.position,it.quaternion,it.scale),it.projectionMatrix.fromArray(Lt.projectionMatrix),it.projectionMatrixInverse.copy(it.projectionMatrix).invert(),it.viewport.set(Yt.x,Yt.y,Yt.width,Yt.height),Zt===0&&(z.matrix.copy(it.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),zt===!0&&z.cameras.push(it)}let ut=s.enabledFeatures;if(ut&&ut.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=n.getBinding();let Zt=d.getDepthInformation(bt[0]);Zt&&Zt.isValid&&Zt.texture&&m.init(Zt,s.renderState)}if(ut&&ut.includes("camera-access")&&v){t.state.unbindTexture(),d=n.getBinding();for(let Zt=0;Zt<bt.length;Zt++){let Lt=bt[Zt].camera;if(Lt){let Yt=g[Lt];Yt||(Yt=new ko,g[Lt]=Yt);let it=d.getCameraImage(Lt);Yt.sourceTexture=it}}}}for(let bt=0;bt<E.length;bt++){let zt=b[bt],ut=E[bt];zt!==null&&ut!==void 0&&ut.update(zt,Mt,l||o)}ot&&ot(j,Mt),Mt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Mt}),p=null}let Ct=new dp;Ct.setAnimationLoop($),this.setAnimationLoop=function(j){ot=j},this.dispose=function(){}}},CM=new Se,Sp=new me;Sp.set(-1,0,0,0,1,0,0,0,1);function IM(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,xu(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,_,S,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,_,S):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===pn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===pn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let _=t.get(g),S=_.envMap,y=_.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(CM.makeRotationFromEuler(y)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Sp),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,_,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*_,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,_){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===pn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let _=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function PM(i,t,e,n){let s={},r={};function o(_,S){let y=S.program;n.uniformBlockBinding(_,y,s[_.id])}function a(_,S){let y=s[_.id];y===void 0&&(p(_),y=c(_),s[_.id]=y,_.addEventListener("dispose",m));let E=S.program;n.updateUBOMapping(_,E);let b=t.render.frame;r[_.id]!==b&&(l(_),r[_.id]=b)}function c(_){let S=i.createBuffer(),y=_.__size,E=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,y,E),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function l(_){let S=s[_.id],y=_.uniforms,E=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let b=0,x=y.length;b<x;b++){let M=y[b];if(Array.isArray(M))for(let R=0,T=M.length;R<T;R++)h(M[R],b,R,E);else h(M,b,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(_,S,y,E){if(u(_,S,y,E)===!0){let b=_.__offset,x=_.value;if(Array.isArray(x)){let M=0;for(let R=0;R<x.length;R++){let T=x[R],I=v(T,!0);d(T,_.__data,M),M+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,_.__data)}}function d(_,S,y){typeof _=="number"||typeof _=="boolean"?S[y]=_:_.isMatrix3?(S[y]=_.elements[0],S[y+1]=_.elements[1],S[y+2]=_.elements[2],S[y+3]=0,S[y+4]=_.elements[3],S[y+5]=_.elements[4],S[y+6]=_.elements[5],S[y+7]=0,S[y+8]=_.elements[6],S[y+9]=_.elements[7],S[y+10]=_.elements[8],S[y+11]=0):ArrayBuffer.isView(_)?S.set(_.subarray(0,S.length-y),y):_.toArray(S,y)}function u(_,S,y,E){let b=_.value,x=S+"_"+y;if(Array.isArray(b)){E[x]===void 0&&(E[x]=[]);let M=E[x],R=!1;for(let T=0;T<b.length;T++)f(b[T],M,T)===!0&&(R=!0);return R}return f(b,E,x)}function f(_,S,y){if(S[y]===void 0)return typeof _=="number"||typeof _=="boolean"?S[y]=_:ArrayBuffer.isView(_)?S[y]=_.slice():S[y]=_.clone(),!0;{let E=S[y];if(typeof _=="number"||typeof _=="boolean"){if(E!==_)return S[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(E.equals(_)===!1)return E.copy(_),!0}}return!1}function p(_){let S=_.uniforms,y=0,E=16;for(let x=0,M=S.length;x<M;x++){let R=Array.isArray(S[x])?S[x]:[S[x]];for(let T=0,I=R.length;T<I;T++){let D=R[T],z=Array.isArray(D.value)?D.value:[D.value],C=Array.isArray(S[x])||Array.isArray(D.value),G=y;for(let B=0,et=z.length;B<et;B++){let H=z[B],Q=v(H,C),ot=y%E,$=ot%Q.boundary,Ct=ot+$;y+=$,Ct!==0&&E-Ct<Q.storage&&(y+=E-Ct),B===0&&(G=y),y+=Q.storage}let W=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new W((y-G)/Float32Array.BYTES_PER_ELEMENT),D.__offset=G}}let b=y%E;return b>0&&(y+=E-b),_.__size=y,_.__cache={},this}function v(_,S){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?ce("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):ce("WebGLRenderer: Unsupported uniform value type.",_),S===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(_){let S=_.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:o,update:a,dispose:g}}var LM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ci=null;function DM(){return Ci===null&&(Ci=new Yi(LM,16,16,Ts,gi),Ci.name="DFG_LUT",Ci.minFilter=tn,Ci.magFilter=tn,Ci.wrapS=wi,Ci.wrapT=wi,Ci.generateMipmaps=!1,Ci.needsUpdate=!0),Ci}var Tc=class{constructor(t={}){let{canvas:e=Cf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=Fn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let v=f,m=new Set([Wl,Vl,Gl]),g=new Set([Fn,mi,qr,Zs,zl,Hl]),_=new Uint32Array(4),S=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},E=null,b=null,x=[],M=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ri,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,I=!1,D=null,z=null,C=null,G=null;this._outputColorSpace=An;let W=0,B=0,et=null,H=-1,Q=null,ot=new He,$=new He,Ct=null,j=new Jt(0),Mt=0,bt=e.width,zt=e.height,ut=1,At=null,ee=null,Zt=new He(0,0,bt,zt),Lt=new He(0,0,bt,zt),Yt=!1,it=new xs,vt=new ml,tt=!1,Y=!1,L=new Se,Z=new F,J=new He,nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},st=!1;function yt(){return et===null?ut:1}let U=n;function ne(A,V){return e.getContext(A,V)}let Nt,St,ft,jt,Pt,Qt,P,w,q,xt,pt,It,Bt,rt,dt,Ft,k,gt,ht,wt,Ut,kt,ie;try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",te,!1),e.addEventListener("webglcontextrestored",xe,!1),e.addEventListener("webglcontextcreationerror",Ht,!1),U===null){let V="webgl2";if(U=ne(V,A),U===null)throw ne(V)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}pe()}catch(A){throw e.removeEventListener("webglcontextlost",te,!1),e.removeEventListener("webglcontextrestored",xe,!1),e.removeEventListener("webglcontextcreationerror",Ht,!1),ue("WebGLRenderer: "+A.message),A}function pe(){Nt=new Wy(U),Nt.init(),Ut=new TM(U,Nt),St=new Dy(U,Nt,t,Ut),ft=new wM(U,Nt),St.reversedDepthBuffer&&u&&ft.buffers.depth.setReversed(!0),z=U.createFramebuffer(),C=U.createFramebuffer(),G=U.createFramebuffer(),jt=new Yy(U),Pt=new hM,Qt=new EM(U,Nt,ft,Pt,St,Ut,jt),P=new Vy(T),w=new Zg(U),kt=new Py(U,w),q=new Xy(U,w,jt,kt),xt=new Zy(U,q,w,kt,jt),gt=new $y(U,St,Qt),dt=new Ny(Pt),pt=new cM(T,P,Nt,St,kt,dt),It=new IM(T,Pt),Bt=new dM,rt=new _M(Nt),k=new Iy(T,P,ft,xt,p,c),Ft=new bM(T,xt,St),ie=new PM(U,jt,St,ft),ht=new Ly(U,Nt,jt),wt=new qy(U,Nt,jt),jt.programs=pt.programs,T.capabilities=St,T.extensions=Nt,T.properties=Pt,T.renderLists=Bt,T.shadowMap=Ft,T.state=ft,T.info=jt}v!==Fn&&(R=new Ky(v,e.width,e.height,a,s,r));let Tt=new Uu(T,U);this.xr=Tt,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let A=Nt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Nt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ut},this.setPixelRatio=function(A){A!==void 0&&(ut=A,this.setSize(bt,zt,!1))},this.getSize=function(A){return A.set(bt,zt)},this.setSize=function(A,V,at=!0){if(Tt.isPresenting){ce("WebGLRenderer: Can't change size while VR device is presenting.");return}bt=A,zt=V,e.width=Math.floor(A*ut),e.height=Math.floor(V*ut),at===!0&&(e.style.width=A+"px",e.style.height=V+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,V)},this.getDrawingBufferSize=function(A){return A.set(bt*ut,zt*ut).floor()},this.setDrawingBufferSize=function(A,V,at){bt=A,zt=V,ut=at,e.width=Math.floor(A*at),e.height=Math.floor(V*at),this.setViewport(0,0,A,V)},this.setEffects=function(A){if(v===Fn){ue("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let V=0;V<A.length;V++)if(A[V].isOutputPass===!0){ce("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ot)},this.getViewport=function(A){return A.copy(Zt)},this.setViewport=function(A,V,at,N){A.isVector4?Zt.set(A.x,A.y,A.z,A.w):Zt.set(A,V,at,N),ft.viewport(ot.copy(Zt).multiplyScalar(yt()).round())},this.getScissor=function(A){return A.copy(Lt)},this.setScissor=function(A,V,at,N){A.isVector4?Lt.set(A.x,A.y,A.z,A.w):Lt.set(A,V,at,N),ft.scissor($.copy(Lt).multiplyScalar(yt()).round())},this.getScissorTest=function(){return Yt},this.setScissorTest=function(A){ft.setScissorTest(Yt=A)},this.setOpaqueSort=function(A){At=A},this.setTransparentSort=function(A){ee=A},this.getClearColor=function(A){return A.copy(k.getClearColor())},this.setClearColor=function(){k.setClearColor(...arguments)},this.getClearAlpha=function(){return k.getClearAlpha()},this.setClearAlpha=function(){k.setClearAlpha(...arguments)},this.clear=function(A=!0,V=!0,at=!0){let N=0;if(A){let O=!1;if(et!==null){let K=et.texture.format;O=m.has(K)}if(O){let K=et.texture.type,lt=g.has(K),ct=k.getClearColor(),_t=k.getClearAlpha(),Dt=ct.r,Xt=ct.g,se=ct.b;lt?(_[0]=Dt,_[1]=Xt,_[2]=se,_[3]=_t,U.clearBufferuiv(U.COLOR,0,_)):(S[0]=Dt,S[1]=Xt,S[2]=se,S[3]=_t,U.clearBufferiv(U.COLOR,0,S))}else N|=U.COLOR_BUFFER_BIT}V&&(N|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),at&&(N|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N!==0&&U.clear(N)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",te,!1),e.removeEventListener("webglcontextrestored",xe,!1),e.removeEventListener("webglcontextcreationerror",Ht,!1),k.dispose(),Bt.dispose(),rt.dispose(),Qt.dispose(),Pt.dispose(),P.dispose(),xt.dispose(),q.dispose(),kt.dispose(),ie.dispose(),pt.dispose(),Tt.dispose(),Tt.removeEventListener("sessionstart",Pn),Tt.removeEventListener("sessionend",or),nn.stop()};function te(A){A.preventDefault(),Io("WebGLRenderer: Context Lost."),I=!0}function xe(){Io("WebGLRenderer: Context Restored."),I=!1;let A=jt.autoReset,V=Ft.enabled,at=Ft.autoUpdate,N=Ft.needsUpdate,O=Ft.type;pe(),jt.autoReset=A,Ft.enabled=V,Ft.autoUpdate=at,Ft.needsUpdate=N,Ft.type=O}function Ht(A){ue("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Ie(A){let V=A.target;V.removeEventListener("dispose",Ie),Be(V)}function Be(A){En(A),Pt.remove(A)}function En(A){let V=Pt.get(A).programs;V!==void 0&&(V.forEach(function(at){pt.releaseProgram(at)}),A.isShaderMaterial&&pt.releaseShaderCache(A))}this.renderBufferDirect=function(A,V,at,N,O,K){V===null&&(V=nt);let lt=O.isMesh&&O.matrixWorld.determinantAffine()<0,ct=uo(A,V,at,N,O);ft.setMaterial(N,lt);let _t=at.index,Dt=1;if(N.wireframe===!0){if(_t=q.getWireframeAttribute(at),_t===void 0)return;Dt=2}let Xt=at.drawRange,se=at.attributes.position,Gt=Xt.start*Dt,re=(Xt.start+Xt.count)*Dt;K!==null&&(Gt=Math.max(Gt,K.start*Dt),re=Math.min(re,(K.start+K.count)*Dt)),_t!==null?(Gt=Math.max(Gt,0),re=Math.min(re,_t.count)):se!=null&&(Gt=Math.max(Gt,0),re=Math.min(re,se.count));let Ae=re-Gt;if(Ae<0||Ae===1/0)return;kt.setup(O,N,ct,at,_t);let Re,$t=ht;if(_t!==null&&(Re=w.get(_t),$t=wt,$t.setIndex(Re)),O.isMesh)N.wireframe===!0?(ft.setLineWidth(N.wireframeLinewidth*yt()),$t.setMode(U.LINES)):$t.setMode(U.TRIANGLES);else if(O.isLine){let _e=N.linewidth;_e===void 0&&(_e=1),ft.setLineWidth(_e*yt()),O.isLineSegments?$t.setMode(U.LINES):O.isLineLoop?$t.setMode(U.LINE_LOOP):$t.setMode(U.LINE_STRIP)}else O.isPoints?$t.setMode(U.POINTS):O.isSprite&&$t.setMode(U.TRIANGLES);if(O.isBatchedMesh)if(Nt.get("WEBGL_multi_draw"))$t.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let _e=O._multiDrawStarts,Vt=O._multiDrawCounts,We=O._multiDrawCount,Pe=_t?w.get(_t).bytesPerElement:1,Ui=Pt.get(N).currentProgram.getUniforms();for(let hn=0;hn<We;hn++)Ui.setValue(U,"_gl_DrawID",hn),$t.render(_e[hn]/Pe,Vt[hn])}else if(O.isInstancedMesh)$t.renderInstances(Gt,Ae,O.count);else if(at.isInstancedBufferGeometry){let _e=at._maxInstanceCount!==void 0?at._maxInstanceCount:1/0,Vt=Math.min(at.instanceCount,_e);$t.renderInstances(Gt,Ae,Vt)}else $t.render(Gt,Ae)};function rr(A,V,at,N){D!==null&&A.isNodeMaterial&&D.setObject(N,A),tt===!0&&dt.setState(A,at,!1),A.transparent===!0&&A.side===Yn&&A.forceSinglePass===!1?(A.side=pn,A.needsUpdate=!0,zn(A,V,N),A.side=Ri,A.needsUpdate=!0,zn(A,V,N),A.side=Yn):zn(A,V,N)}this.compile=function(A,V,at=null){at===null&&(at=A),D!==null&&D.renderStart(A,V,at),b=rt.get(at),b.init(V),M.push(b),at.traverseVisible(function(O){O.isLight&&O.layers.test(V.layers)&&(b.pushLight(O),O.castShadow&&b.pushShadow(O))}),A!==at&&A.traverseVisible(function(O){O.isLight&&O.layers.test(V.layers)&&(b.pushLight(O),O.castShadow&&b.pushShadow(O))}),b.setupLights(),D!==null&&D.updateLights(b.state.lightsArray),Y=this.localClippingEnabled,tt=dt.init(this.clippingPlanes,Y),tt===!0&&dt.setGlobalState(this.clippingPlanes,V),D!==null&&Ft.render(b.state.shadowsArray,at,V);let N=new Set;return A.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let K=O.material;if(K)if(Array.isArray(K))for(let lt=0;lt<K.length;lt++){let ct=K[lt];rr(ct,at,V,O),N.add(ct)}else rr(K,at,V,O),N.add(K)}),b=M.pop(),D!==null&&D.renderEnd(),N},this.compileAsync=function(A,V,at=null){let N=this.compile(A,V,at);return new Promise(O=>{function K(){if(N.forEach(function(lt){let _t=Pt.get(lt).currentProgram;(_t===void 0||_t.isReady())&&N.delete(lt)}),N.size===0){O(A);return}setTimeout(K,10)}Nt.get("KHR_parallel_shader_compile")!==null?K():setTimeout(K,10)})};let Ps=null;function Ls(A){Ps&&Ps(A)}function Pn(){nn.stop()}function or(){nn.start()}let nn=new dp;nn.setAnimationLoop(Ls),typeof self<"u"&&nn.setContext(self),this.setAnimationLoop=function(A){Ps=A,Tt.setAnimationLoop(A),A===null?nn.stop():nn.start()},Tt.addEventListener("sessionstart",Pn),Tt.addEventListener("sessionend",or),this.render=function(A,V){if(V!==void 0&&V.isCamera!==!0){ue("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;D!==null&&D.renderStart(A,V);let at=Tt.enabled===!0&&Tt.isPresenting===!0,N=R!==null&&(et===null||at)&&R.begin(T,et);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),Tt.enabled===!0&&Tt.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(Tt.cameraAutoUpdate===!0&&Tt.updateCamera(V),V=Tt.getCamera()),A.isScene===!0&&A.onBeforeRender(T,A,V,et),b=rt.get(A,M.length),b.init(V),b.state.textureUnits=Qt.getTextureUnits(),M.push(b),L.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),V.isArrayCamera?vt.setFromArrayCamera(V):it.setFromProjectionMatrix(L,jn,V.reversedDepth),Y=this.localClippingEnabled,tt=dt.init(this.clippingPlanes,Y),E=Bt.get(A,x.length),E.init(),x.push(E),this.info.render.frame++,Tt.enabled===!0&&Tt.isPresenting===!0){let lt=T.xr.getDepthSensingMesh();lt!==null&&ge(lt,V,-1/0,T.sortObjects)}ge(A,V,0,T.sortObjects),E.finish(),D!==null&&D.updateLights(b.state.lightsArray),T.sortObjects===!0&&E.sort(At,ee),st=Tt.enabled===!1||Tt.isPresenting===!1||Tt.hasDepthSensing()===!1,st&&k.addToRenderList(E,A),this.info.autoReset===!0&&this.info.reset(),tt===!0&&dt.beginShadows();let O=b.state.shadowsArray;if(Ft.render(O,A,V),tt===!0&&dt.endShadows(),(N&&R.hasRenderPass())===!1){let lt=E.opaque,ct=E.transmissive;if(b.setupLights(),V.isArrayCamera){let _t=V.cameras;if(ct.length>0)for(let Dt=0,Xt=_t.length;Dt<Xt;Dt++){let se=_t[Dt];Sa(lt,ct,A,se)}st&&k.render(A);for(let Dt=0,Xt=_t.length;Dt<Xt;Dt++){let se=_t[Dt];Ds(E,A,se,se.viewport)}}else ct.length>0&&Sa(lt,ct,A,V),st&&k.render(A),Ds(E,A,V)}et!==null&&B===0&&(Qt.updateMultisampleRenderTarget(et),Qt.updateRenderTargetMipmap(et)),N&&R.end(T),A.isScene===!0&&A.onAfterRender(T,A,V),kt.resetDefaultState(),H=-1,Q=null,M.pop(),M.length>0?(b=M[M.length-1],Qt.setTextureUnits(b.state.textureUnits),tt===!0&&dt.setGlobalState(T.clippingPlanes,b.state.camera)):b=null,x.pop(),x.length>0?E=x[x.length-1]:E=null,D!==null&&D.renderEnd()};function ge(A,V,at,N){if(A.visible===!1)return;if(A.layers.test(V.layers)){if(A.isGroup)at=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(V);else if(A.isLight)b.pushLight(A),A.castShadow&&b.pushShadow(A);else if(A.isSprite){let lt=V.isArrayCamera?vt:it;if(!A.frustumCulled||A.intersectsFrustum(lt)){N&&J.setFromMatrixPosition(A.matrixWorld).applyMatrix4(L);let ct=xt.update(A),_t=A.material;_t.visible&&E.push(A,ct,_t,at,J.z,null,V)}}else if(A.isMesh||A.isLine||A.isPoints){let lt=V.isArrayCamera?vt:it;if(!A.frustumCulled||A.intersectsFrustum(lt)){let ct=xt.update(A),_t=A.material;if(N&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),J.copy(A.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),J.copy(ct.boundingSphere.center)),J.applyMatrix4(A.matrixWorld).applyMatrix4(L)),Array.isArray(_t)){let Dt=ct.groups;for(let Xt=0,se=Dt.length;Xt<se;Xt++){let Gt=Dt[Xt],re=_t[Gt.materialIndex];re&&re.visible&&E.push(A,ct,re,at,J.z,Gt,V)}}else _t.visible&&E.push(A,ct,_t,at,J.z,null,V)}}}let K=A.children;for(let lt=0,ct=K.length;lt<ct;lt++)ge(K[lt],V,at,N)}function Ds(A,V,at,N){let{opaque:O,transmissive:K,transparent:lt}=A;b.setupLightsView(at),tt===!0&&dt.setGlobalState(T.clippingPlanes,at),N&&ft.viewport(ot.copy(N)),O.length>0&&cn(O,V,at),K.length>0&&cn(K,V,at),lt.length>0&&cn(lt,V,at),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function Sa(A,V,at,N){if((at.isScene===!0?at.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[N.id]===void 0){let Gt=Nt.has("EXT_color_buffer_half_float")||Nt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[N.id]=new Rn(1,1,{generateMipmaps:!0,type:Gt?gi:Fn,minFilter:Ki,samples:Math.max(4,St.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:we.workingColorSpace})}let K=b.state.transmissionRenderTarget[N.id],lt=N.viewport||ot;K.setSize(lt.z*T.transmissionResolutionScale,lt.w*T.transmissionResolutionScale);let ct=T.getRenderTarget(),_t=T.getActiveCubeFace(),Dt=T.getActiveMipmapLevel();T.setRenderTarget(K),T.getClearColor(j),Mt=T.getClearAlpha(),Mt<1&&T.setClearColor(16777215,.5),T.clear(),st&&k.render(at);let Xt=T.toneMapping;T.toneMapping=ri;let se=N.viewport;if(N.viewport!==void 0&&(N.viewport=void 0),b.setupLightsView(N),tt===!0&&dt.setGlobalState(T.clippingPlanes,N),cn(A,at,N),Qt.updateMultisampleRenderTarget(K),Qt.updateRenderTargetMipmap(K),Nt.has("WEBGL_multisampled_render_to_texture")===!1){let Gt=!1;for(let re=0,Ae=V.length;re<Ae;re++){let Re=V[re],{object:$t,geometry:_e,material:Vt,group:We}=Re;if(Vt.side===Yn&&$t.layers.test(N.layers)){let Pe=Vt.side;Vt.side=pn,Vt.needsUpdate=!0,ba($t,at,N,_e,Vt,We),Vt.side=Pe,Vt.needsUpdate=!0,Gt=!0}}Gt===!0&&(Qt.updateMultisampleRenderTarget(K),Qt.updateRenderTargetMipmap(K))}T.setRenderTarget(ct,_t,Dt),T.setClearColor(j,Mt),se!==void 0&&(N.viewport=se),T.toneMapping=Xt}function cn(A,V,at){let N=V.isScene===!0?V.overrideMaterial:null;for(let O=0,K=A.length;O<K;O++){let lt=A[O],{object:ct,geometry:_t,group:Dt}=lt,Xt=lt.material;Xt.allowOverride===!0&&N!==null&&(Xt=N),ct.layers.test(at.layers)&&ba(ct,V,at,_t,Xt,Dt)}}function ba(A,V,at,N,O,K){D!==null&&O.isNodeMaterial&&D.setObject(A,O),A.onBeforeRender(T,V,at,N,O,K),A.modelViewMatrix.multiplyMatrices(at.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),O.onBeforeRender(T,V,at,N,A,K),O.transparent===!0&&O.side===Yn&&O.forceSinglePass===!1?(O.side=pn,O.needsUpdate=!0,T.renderBufferDirect(at,V,N,O,A,K),O.side=Ri,O.needsUpdate=!0,T.renderBufferDirect(at,V,N,O,A,K),O.side=Yn):T.renderBufferDirect(at,V,N,O,A,K),A.onAfterRender(T,V,at,N,O,K)}function wa(A){let V=0;for(let at of A)at.texture!==null&&V++;return V}function zn(A,V,at){V.isScene!==!0&&(V=nt);let N=Pt.get(A),O=b.state.lights,K=b.state.shadowsArray,lt=O.state.version,ct=pt.getParameters(A,O.state,K,V,at,b.state.lightProbeGridArray),_t=pt.getProgramCacheKey(ct),Dt=N.programs;N.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?V.environment:null,N.fog=V.fog;let Xt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;N.envMap=P.get(A.envMap||N.environment,Xt),N.envMapRotation=N.environment!==null&&A.envMap===null?V.environmentRotation:A.envMapRotation,Dt===void 0&&(A.addEventListener("dispose",Ie),Dt=new Map,N.programs=Dt,N.programVariants=new Map);let se=Dt.get(_t);if(se!==void 0){if(N.currentProgram===se&&N.lightsStateVersion===lt)return vi(A,ct),se}else ct.uniforms=pt.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,at,ct),A.onBeforeCompile(ct,T),se=pt.acquireProgram(ct,_t),Dt.set(_t,se),N.uniforms=ct.uniforms;let Gt=N.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Gt.clippingPlanes=dt.uniform),vi(A,ct),N.needsLights=ah(A),N.lightsStateVersion=lt,N.needsLights&&(Gt.ambientLightColor.value=O.state.ambient,Gt.lightProbe.value=O.state.probe,Gt.sunLights.value=O.state.sun,Gt.sunLightShadows.value=O.state.sunShadow,Gt.directionalLights.value=O.state.directional,Gt.directionalLightShadows.value=O.state.directionalShadow,Gt.spotLights.value=O.state.spot,Gt.spotLightShadows.value=O.state.spotShadow,Gt.rectAreaLights.value=O.state.rectArea,Gt.ltc_1.value=O.state.rectAreaLTC1,Gt.ltc_2.value=O.state.rectAreaLTC2,Gt.pointLights.value=O.state.point,Gt.pointLightShadows.value=O.state.pointShadow,Gt.hemisphereLights.value=O.state.hemi,Gt.sunShadowMatrix.value=O.state.sunShadowMatrix,Gt.sunShadowCascade.value=O.state.sunShadowCascade,Gt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Gt.spotLightMatrix.value=O.state.spotLightMatrix,Gt.spotLightMap.value=O.state.spotLightMap,Gt.pointShadowMatrix.value=O.state.pointShadowMatrix),N.numLightProbeGrids=wa(b.state.lightProbeGridArray),N.currentProgram=se,N.uniformsList=null,se}function Ea(A,V,at,N,O){let K=Pt.get(A),lt=K.currentProgram.id+","+N+","+O,ct=K.programVariants.get(lt);return ct===void 0?(ct=zn(A,V,at),K.programVariants.set(lt,ct)):(K.currentProgram=ct,K.uniformsList=null,K.outputColorSpace=N,K.toneMapping=O),ct}function ar(A){if(A.uniformsList===null){let V=A.currentProgram.getUniforms();A.uniformsList=Zr.seqWithValue(V.seq,A.uniforms)}return A.uniformsList}function vi(A,V){let at=Pt.get(A);at.outputColorSpace=V.outputColorSpace,at.batching=V.batching,at.batchingColor=V.batchingColor,at.instancing=V.instancing,at.instancingColor=V.instancingColor,at.instancingMorph=V.instancingMorph,at.skinning=V.skinning,at.morphTargets=V.morphTargets,at.morphNormals=V.morphNormals,at.morphColors=V.morphColors,at.morphTargetsCount=V.morphTargetsCount,at.numClippingPlanes=V.numClippingPlanes,at.numIntersection=V.numClipIntersection,at.vertexAlphas=V.vertexAlphas,at.vertexTangents=V.vertexTangents,at.toneMapping=V.toneMapping}function uo(A,V,at,N,O){V.isScene!==!0&&(V=nt),Qt.resetTextureUnits();let K=V.fog,lt=N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial?V.environment:null,ct=et===null?T.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:we.workingColorSpace,_t=N.isMeshStandardMaterial||N.isMeshLambertMaterial&&!N.envMap||N.isMeshPhongMaterial&&!N.envMap,Dt=P.get(N.envMap||lt,_t),Xt=N.vertexColors===!0&&!!at.attributes.color&&at.attributes.color.itemSize===4,se=!!at.attributes.tangent&&(!!N.normalMap||N.anisotropy>0),Gt=!!at.morphAttributes.position,re=!!at.morphAttributes.normal,Ae=!!at.morphAttributes.color,Re=ri;N.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(Re=T.toneMapping);let $t=at.morphAttributes.position||at.morphAttributes.normal||at.morphAttributes.color,_e=$t!==void 0?$t.length:0,Vt=Pt.get(N),We=b.state.lights;if(tt===!0&&(Y===!0||A!==Q)){let Xe=A===Q&&N.id===H;dt.setState(N,A,Xe)}let Pe=!1,Ui=!1;N.version===Vt.__version?Vt.needsLights&&Vt.lightsStateVersion!==We.state.version||O.isBatchedMesh&&Vt.batching===!1||!O.isBatchedMesh&&Vt.batching===!0||O.isBatchedMesh&&Vt.batchingColor===!0&&O._colorsTexture===null||O.isBatchedMesh&&Vt.batchingColor===!1&&O._colorsTexture!==null||O.isInstancedMesh&&Vt.instancing===!1||!O.isInstancedMesh&&Vt.instancing===!0||O.isSkinnedMesh&&Vt.skinning===!1||!O.isSkinnedMesh&&Vt.skinning===!0||O.isInstancedMesh&&Vt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Vt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Vt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Vt.instancingMorph===!1&&O.morphTexture!==null||Vt.envMap!==Dt||N.fog===!0&&Vt.fog!==K||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==dt.numPlanes||Vt.numIntersection!==dt.numIntersection)||Vt.vertexAlphas!==Xt||Vt.vertexTangents!==se||Vt.morphTargets!==Gt||Vt.morphNormals!==re||Vt.morphColors!==Ae||Vt.morphTargetsCount!==_e||Vt.numLightProbeGrids!==wa(b.state.lightProbeGridArray)?Pe=!0:(Vt.outputColorSpace!==ct||Vt.toneMapping!==Re)&&(Ui=!0):(Pe=!0,Vt.__version=N.version);let hn=Vt.currentProgram;(Pe===!0||Ui===!0)&&(hn=Ui===!0?Ea(N,V,O,ct,Re):zn(N,V,O),D&&N.isNodeMaterial&&D.onUpdateProgram(N,hn,Vt));let Mi=!1,Si=!1,Fi=!1,Ce=hn.getUniforms(),Je=Vt.uniforms;if(ft.useProgram(hn.program)&&(Mi=!0,Si=!0,Fi=!0),N.id!==H&&(H=N.id,Si=!0),Mi||Q!==A){ft.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Ce.setValue(U,"projectionMatrix",A.projectionMatrix),Ce.setValue(U,"viewMatrix",A.matrixWorldInverse);let un=Ce.map.cameraPosition;un!==void 0&&un.setValue(U,Z.setFromMatrixPosition(A.matrixWorld)),St.logarithmicDepthBuffer&&Ce.setValue(U,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(N.isMeshPhongMaterial||N.isMeshToonMaterial||N.isMeshLambertMaterial||N.isMeshBasicMaterial||N.isMeshStandardMaterial||N.isShaderMaterial)&&Ce.setValue(U,"isOrthographic",A.isOrthographicCamera===!0),Q!==A&&(Q=A,Si=!0,Fi=!0)}if(Vt.needsLights&&(We.state.sunShadowMap.length>0&&Ce.setValue(U,"sunShadowMap",We.state.sunShadowMap,Qt),We.state.directionalShadowMap.length>0&&Ce.setValue(U,"directionalShadowMap",We.state.directionalShadowMap,Qt),We.state.spotShadowMap.length>0&&Ce.setValue(U,"spotShadowMap",We.state.spotShadowMap,Qt),We.state.pointShadowMap.length>0&&Ce.setValue(U,"pointShadowMap",We.state.pointShadowMap,Qt)),O.isSkinnedMesh){Ce.setOptional(U,O,"bindMatrix"),Ce.setOptional(U,O,"bindMatrixInverse");let Xe=O.skeleton;Xe&&(Xe.boneTexture===null&&Xe.computeBoneTexture(),Ce.setValue(U,"boneTexture",Xe.boneTexture,Qt))}O.isBatchedMesh&&(Ce.setOptional(U,O,"batchingTexture"),Ce.setValue(U,"batchingTexture",O._matricesTexture,Qt),Ce.setOptional(U,O,"batchingIdTexture"),Ce.setValue(U,"batchingIdTexture",O._indirectTexture,Qt),Ce.setOptional(U,O,"batchingColorTexture"),O._colorsTexture!==null&&Ce.setValue(U,"batchingColorTexture",O._colorsTexture,Qt));let ci=at.morphAttributes;if((ci.position!==void 0||ci.normal!==void 0||ci.color!==void 0)&&gt.update(O,at,hn),(Si||Vt.receiveShadow!==O.receiveShadow)&&(Vt.receiveShadow=O.receiveShadow,Ce.setValue(U,"receiveShadow",O.receiveShadow)),(N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial)&&N.envMap===null&&V.environment!==null&&(Je.envMapIntensity.value=V.environmentIntensity),Je.dfgLUT!==void 0&&(Je.dfgLUT.value=DM()),Si){if(Ce.setValue(U,"toneMappingExposure",T.toneMappingExposure),Vt.needsLights&&Ns(Je,Fi),K&&N.fog===!0&&It.refreshFogUniforms(Je,K),It.refreshMaterialUniforms(Je,N,ut,zt,b.state.transmissionRenderTarget[A.id]),Vt.needsLights&&Vt.numLightProbeGrids>0){let Xe=y,un=0;for(let Oi of b.state.lightProbeGridArray)Oi.texture!==null&&(Xe.textures[un]=Oi.texture,Xe.min[un]=Oi.boundingBox.min,Xe.max[un]=Oi.boundingBox.max,Xe.resolution[un]=Oi.resolution,un++);for(let Oi in Xe)Xe[Oi].length=un;Je.probesSH.value=Xe.textures,Je.probesMin.value=Xe.min,Je.probesMax.value=Xe.max,Je.probesResolution.value=Xe.resolution}Zr.upload(U,ar(Vt),Je,Qt)}if(N.isShaderMaterial&&N.uniformsNeedUpdate===!0&&(Zr.upload(U,ar(Vt),Je,Qt),N.uniformsNeedUpdate=!1),N.isSpriteMaterial&&Ce.setValue(U,"center",O.center),Ce.setValue(U,"modelViewMatrix",O.modelViewMatrix),Ce.setValue(U,"normalMatrix",O.normalMatrix),Ce.setValue(U,"modelMatrix",O.matrixWorld),N.uniformsGroups!==void 0){let Xe=N.uniformsGroups;for(let un=0,Oi=Xe.length;un<Oi;un++){let md=Xe[un];ie.update(md,hn),ie.bind(md,hn)}}return hn}function Ns(A,V){A.ambientLightColor.needsUpdate=V,A.lightProbe.needsUpdate=V,A.sunLights.needsUpdate=V,A.sunLightShadows.needsUpdate=V,A.directionalLights.needsUpdate=V,A.directionalLightShadows.needsUpdate=V,A.pointLights.needsUpdate=V,A.pointLightShadows.needsUpdate=V,A.spotLights.needsUpdate=V,A.spotLightShadows.needsUpdate=V,A.rectAreaLights.needsUpdate=V,A.hemisphereLights.needsUpdate=V}function ah(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return et},this.setRenderTargetTextures=function(A,V,at){let N=Pt.get(A);N.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,N.__autoAllocateDepthBuffer===!1&&(N.__useRenderToTexture=!1),Pt.get(A.texture).__webglTexture=V,Pt.get(A.depthTexture).__webglTexture=N.__autoAllocateDepthBuffer?void 0:at,N.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,V){let at=Pt.get(A);at.__webglFramebuffer=V,at.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(A,V=0,at=0){et=A,W=V,B=at;let N=null,O=!1,K=!1;if(A){let ct=Pt.get(A);if(ct.__useDefaultFramebuffer!==void 0){ft.bindFramebuffer(U.FRAMEBUFFER,ct.__webglFramebuffer),ot.copy(A.viewport),$.copy(A.scissor),Ct=A.scissorTest,ft.viewport(ot),ft.scissor($),ft.setScissorTest(Ct),H=-1;return}else if(ct.__webglFramebuffer===void 0)Qt.setupRenderTarget(A);else if(ct.__hasExternalTextures)Qt.rebindTextures(A,Pt.get(A.texture).__webglTexture,Pt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Xt=A.depthTexture;if(ct.__boundDepthTexture!==Xt){if(Xt!==null&&Pt.has(Xt)&&(A.width!==Xt.image.width||A.height!==Xt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(A)}}let _t=A.texture;(_t.isData3DTexture||_t.isDataArrayTexture||_t.isCompressedArrayTexture)&&(K=!0);let Dt=Pt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Dt[V])?N=Dt[V][at]:N=Dt[V],O=!0):A.samples>0&&Qt.useMultisampledRTT(A)===!1?N=Pt.get(A).__webglMultisampledFramebuffer:Array.isArray(Dt)?N=Dt[at]:N=Dt,ot.copy(A.viewport),$.copy(A.scissor),Ct=A.scissorTest}else ot.copy(Zt).multiplyScalar(ut).floor(),$.copy(Lt).multiplyScalar(ut).floor(),Ct=Yt;if(at!==0&&(N=z),ft.bindFramebuffer(U.FRAMEBUFFER,N)&&ft.drawBuffers(A,N),ft.viewport(ot),ft.scissor($),ft.setScissorTest(Ct),O){let ct=Pt.get(A.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+V,ct.__webglTexture,at)}else if(K){let ct=V;for(let _t=0;_t<A.textures.length;_t++){let Dt=Pt.get(A.textures[_t]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+_t,Dt.__webglTexture,at,ct)}}else if(A!==null&&at!==0){let ct=Pt.get(A.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ct.__webglTexture,at)}H=-1};function lr(A){let V=Pt.get(A);return(V.__readFormat!==A.format||V.__readType!==A.type)&&(V.__readFormat=A.format,V.__readType=A.type,V.__formatReadable=St.textureFormatReadable(A.format),V.__typeReadable=St.textureTypeReadable(A.type)),V}this.readRenderTargetPixels=function(A,V,at,N,O,K,lt,ct=0){if(!(A&&A.isWebGLRenderTarget)){ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _t=Pt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&lt!==void 0&&(_t=_t[lt],Array.isArray(_t)&&(_t=_t[0])),_t){ft.bindFramebuffer(U.FRAMEBUFFER,_t);try{let Dt=A.textures[ct],Xt=Dt.format,se=Dt.type;A.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+ct);let Gt=lr(Dt);if(Gt.__formatReadable===!1){ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Gt.__typeReadable===!1){ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=A.width-N&&at>=0&&at<=A.height-O&&U.readPixels(V,at,N,O,Ut.convert(Xt),Ut.convert(se),K)}finally{let Dt=et!==null?Pt.get(et).__webglFramebuffer:null;ft.bindFramebuffer(U.FRAMEBUFFER,Dt)}}},this.readRenderTargetPixelsAsync=async function(A,V,at,N,O,K,lt,ct=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _t=Pt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&lt!==void 0&&(_t=_t[lt],Array.isArray(_t)&&(_t=_t[0])),_t)if(V>=0&&V<=A.width-N&&at>=0&&at<=A.height-O){ft.bindFramebuffer(U.FRAMEBUFFER,_t);let Dt=A.textures[ct],Xt=Dt.format,se=Dt.type;A.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+ct);let Gt=lr(Dt);if(Gt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Gt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let re=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,re),U.bufferData(U.PIXEL_PACK_BUFFER,K.byteLength,U.STREAM_READ),U.readPixels(V,at,N,O,Ut.convert(Xt),Ut.convert(se),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let Ae=et!==null?Pt.get(et).__webglFramebuffer:null;ft.bindFramebuffer(U.FRAMEBUFFER,Ae);let Re=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Pf(U,Re,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,re),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,K),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(re),U.deleteSync(Re),K}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,V=null,at=0){let N=Math.pow(2,-at),O=Math.floor(A.image.width*N),K=Math.floor(A.image.height*N),lt=V!==null?V.x:0,ct=V!==null?V.y:0;Qt.setTexture2D(A,0),U.copyTexSubImage2D(U.TEXTURE_2D,at,0,0,lt,ct,O,K),ft.unbindTexture()},this.copyTextureToTexture=function(A,V,at=null,N=null,O=0,K=0){let lt,ct,_t,Dt,Xt,se,Gt,re,Ae,Re=A.isCompressedTexture?A.mipmaps[K]:A.image;if(at!==null)lt=at.max.x-at.min.x,ct=at.max.y-at.min.y,_t=at.isBox3?at.max.z-at.min.z:1,Dt=at.min.x,Xt=at.min.y,se=at.isBox3?at.min.z:0;else{let Ce=Math.pow(2,-O);lt=Math.floor(Re.width*Ce),ct=Math.floor(Re.height*Ce),A.isDataArrayTexture?_t=Re.depth:A.isData3DTexture?_t=Math.floor(Re.depth*Ce):_t=1,Dt=0,Xt=0,se=0}N!==null?(Gt=N.x,re=N.y,Ae=N.z):(Gt=0,re=0,Ae=0);let $t=Ut.convert(V.format),_e=Ut.convert(V.type),Vt;V.isData3DTexture?(Qt.setTexture3D(V,0),Vt=U.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(Qt.setTexture2DArray(V,0),Vt=U.TEXTURE_2D_ARRAY):(Qt.setTexture2D(V,0),Vt=U.TEXTURE_2D),ft.activeTexture(U.TEXTURE0),ft.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,V.flipY),ft.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),ft.pixelStorei(U.UNPACK_ALIGNMENT,V.unpackAlignment);let We=ft.getParameter(U.UNPACK_ROW_LENGTH),Pe=ft.getParameter(U.UNPACK_IMAGE_HEIGHT),Ui=ft.getParameter(U.UNPACK_SKIP_PIXELS),hn=ft.getParameter(U.UNPACK_SKIP_ROWS),Mi=ft.getParameter(U.UNPACK_SKIP_IMAGES);ft.pixelStorei(U.UNPACK_ROW_LENGTH,Re.width),ft.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Re.height),ft.pixelStorei(U.UNPACK_SKIP_PIXELS,Dt),ft.pixelStorei(U.UNPACK_SKIP_ROWS,Xt),ft.pixelStorei(U.UNPACK_SKIP_IMAGES,se);let Si=A.isDataArrayTexture||A.isData3DTexture,Fi=V.isDataArrayTexture||V.isData3DTexture;if(A.isDepthTexture){let Ce=Pt.get(A),Je=Pt.get(V),ci=Pt.get(Ce.__renderTarget),Xe=Pt.get(Je.__renderTarget);ft.bindFramebuffer(U.READ_FRAMEBUFFER,ci.__webglFramebuffer),ft.bindFramebuffer(U.DRAW_FRAMEBUFFER,Xe.__webglFramebuffer);for(let un=0;un<_t;un++)Si&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pt.get(A).__webglTexture,O,se+un),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pt.get(V).__webglTexture,K,Ae+un)),U.blitFramebuffer(Dt,Xt,Dt+lt,Xt+ct,Gt,re,Gt+lt,re+ct,U.DEPTH_BUFFER_BIT,U.NEAREST);ft.bindFramebuffer(U.READ_FRAMEBUFFER,null),ft.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(O!==0||A.isRenderTargetTexture||Pt.has(A)){let Ce=Pt.get(A),Je=Pt.get(V);ft.bindFramebuffer(U.READ_FRAMEBUFFER,C),ft.bindFramebuffer(U.DRAW_FRAMEBUFFER,G);for(let ci=0;ci<_t;ci++)Si?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ce.__webglTexture,O,se+ci):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ce.__webglTexture,O),Fi?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Je.__webglTexture,K,Ae+ci):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Je.__webglTexture,K),O!==0?U.blitFramebuffer(Dt,Xt,Dt+lt,Xt+ct,Gt,re,Gt+lt,re+ct,U.COLOR_BUFFER_BIT,U.NEAREST):Fi?U.copyTexSubImage3D(Vt,K,Gt,re,Ae+ci,Dt,Xt,lt,ct):U.copyTexSubImage2D(Vt,K,Gt,re,Dt,Xt,lt,ct);ft.bindFramebuffer(U.READ_FRAMEBUFFER,null),ft.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Fi?A.isDataTexture||A.isData3DTexture?U.texSubImage3D(Vt,K,Gt,re,Ae,lt,ct,_t,$t,_e,Re.data):V.isCompressedArrayTexture?U.compressedTexSubImage3D(Vt,K,Gt,re,Ae,lt,ct,_t,$t,Re.data):U.texSubImage3D(Vt,K,Gt,re,Ae,lt,ct,_t,$t,_e,Re):A.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,K,Gt,re,lt,ct,$t,_e,Re.data):A.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,K,Gt,re,Re.width,Re.height,$t,Re.data):U.texSubImage2D(U.TEXTURE_2D,K,Gt,re,lt,ct,$t,_e,Re);ft.pixelStorei(U.UNPACK_ROW_LENGTH,We),ft.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Pe),ft.pixelStorei(U.UNPACK_SKIP_PIXELS,Ui),ft.pixelStorei(U.UNPACK_SKIP_ROWS,hn),ft.pixelStorei(U.UNPACK_SKIP_IMAGES,Mi),K===0&&V.generateMipmaps===!0&&V.mipmapsAutoUpdate===!0&&U.generateMipmap(Vt),ft.unbindTexture()},this.initRenderTarget=function(A){Pt.get(A).__webglFramebuffer===void 0&&Qt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Qt.setTextureCube(A,0):A.isData3DTexture?Qt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Qt.setTexture2DArray(A,0):Qt.setTexture2D(A,0),ft.unbindTexture()},this.resetState=function(){W=0,B=0,et=null,ft.reset(),kt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=we._getDrawingBufferColorSpace(t),e.unpackColorSpace=we._getUnpackColorSpace()}};function Cc(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new Ne;c.morphTargetsRelative=a;let l=0;for(let h=0;h<i.length;++h){let d=i[h],u=0,f=0;if(e!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in d.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(d.attributes[p]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in d.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(d.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(d.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=d.index.count;else if(d.attributes.position!==void 0)p=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(e){let h=0,d=[];for(let u=0;u<i.length;++u){let f=i[u].index;for(let p=0;p<f.count;++p)d.push(f.getX(p)+h);h+=i[u].attributes.position.count}c.setIndex(d)}for(let h in r){let d=bp(r[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,d)}for(let h in o){let d=o[h][0].length;if(d!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let u=0;u<d;++u){let f=[];for(let v=0;v<o[h].length;++v)f.push(o[h][v][u]);let p=bp(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(p)}}}return c}function bp(i){let t,e,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let o=new t(r),a=new Ye(o,e,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let d=c/e;for(let u=0,f=h.count;u<f;u++)for(let p=0;p<e;p++){let v=h.getComponent(u,p);a.setComponent(u+d,p,v)}}else o.set(h.array,c);c+=h.count*e}return s!==void 0&&(a.gpuType=s),a}function Ep(i,t=1e-4){t=Math.max(t,Number.EPSILON);let e={},n=i.getIndex(),s=i.getAttribute("position"),r=n?n.count:s.count,o=0,a=Object.keys(i.attributes),c=[],l=new Map,h=[],d=["getX","getY","getZ","getW"],u=t*.5,f=Math.log10(1/t),p=Math.pow(10,f),v=u*p;for(let g=0;g<r;g++){let _=n?n.getX(g):g,S="";for(let y=0,E=a.length;y<E;y++){let b=a[y],x=i.getAttribute(b),M=x.itemSize;for(let R=0;R<M;R++)S+=`${Math.trunc(x[d[R]](_)*p+v)},`}S in e?h.push(e[S]):(c.push(_),e[S]=o,h.push(o),o++)}let m=i.clone();for(let g in i.attributes)m.setAttribute(g,wp(i.attributes[g],c,l));for(let g in i.morphAttributes)m.morphAttributes[g]=i.morphAttributes[g].map(_=>wp(_,c,l));return m.setIndex(h),m}function wp(i,t,e=new Map){let n=i.isInterleavedBufferAttribute,s=n?i.data:i,r=n?s.stride:i.itemSize,o=n?e.get(s):void 0;if(o===void 0){let c=new s.array.constructor(t.length*r);for(let l=0;l<t.length;l++)for(let h=0;h<r;h++)c[l*r+h]=s.array[t[l]*r+h];o=n?new s.constructor(c,r,s.meshPerAttribute):new i.constructor(c,i.itemSize,i.normalized,i.meshPerAttribute),o.setUsage(s.usage),n&&e.set(s,o)}let a=n?new i.constructor(o,i.itemSize,i.offset,i.normalized):o;return a.name=i.name,n||(a.gpuType=i.gpuType),a}var mt={navy:1188671,teal:2062988,seafoam:12575708,sand:16181192,coral:16739146,iron:4871528,steel:13227746},Sn={edge:16734751,mid:16758311,core:16774064},Ot={wood:15126431,woodLight:15851446,woodDark:11833951,rope:15391152,wallA:1851744,wallB:2182252,floorA:1783120,floorB:2112858,beam:1321543,sandMold:8161179,stone:6714762,stoneDark:5266802,soot:1778224,coal:2501948,clay:14467217,leatherDark:14242095},Iw={low:3900100,mid:mt.steel,high:Sn.mid},Fu={shadow:.1,mid:.58,lit:1};function NM(){let i=new Uint8Array(16);for(let e=0;e<16;e+=1){let n=e<8?Fu.shadow:e<12?Fu.mid:Fu.lit;i[e]=Math.round(n*255)}let t=new Yi(i,16,1,Yr);return t.minFilter=Ke,t.magFilter=Ke,t.generateMipmaps=!1,t.needsUpdate=!0,t}var Rp=NM(),Ou={color:mt.navy,thickness:.026},Cp={value:Ou.thickness};function UM(){let i=new Dn({color:Ou.color,side:pn});return i.onBeforeCompile=t=>{t.uniforms.uThickness=Cp,t.vertexShader=`uniform float uThickness;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  transformed += normalize(normal) * uThickness;`).replace("#include <project_vertex>",["vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);","mvPosition.xyz += normalize(mvPosition.xyz) * uThickness * 2.5;","gl_Position = projectionMatrix * mvPosition;"].join(`
  `))},i}var oe={paint:new Hr({vertexColors:!0,gradientMap:Rp}),flat:new Dn({vertexColors:!0}),ember:new Dn,mark:new Dn({vertexColors:!0,depthTest:!1,transparent:!0}),outline:UM()},FM=new Jt(2363659),Tp=new Jt(Sn.edge),Ap=new Jt(Sn.mid),OM=new Jt(Sn.core);function Qe(i,t){let e=Math.max(0,Math.min(1,i));return e<.3?t.copy(FM).lerp(Tp,e/.3):e<.65?t.copy(Tp).lerp(Ap,(e-.3)/.35):t.copy(Ap).lerp(OM,(e-.65)/.35)}function Kr(){return new Hr({vertexColors:!0,gradientMap:Rp,emissive:0})}function Ic(i,t,e=.55){let n=Math.max(0,Math.min(1,t));Qe(n,i.emissive).multiplyScalar(e*n*n)}function Pc(i,t,{additive:e=!1}={}){return new Dn({color:i,transparent:!0,opacity:t,depthWrite:!1,side:Yn,blending:e?Es:ws})}function fa({twoSided:i=!1}={}){return new Dn({color:Sn.edge,side:i?Yn:Ri})}var xi={layer:1,only:2,scale:.5,strength:.85,slowFrame:.024,billboardOpacity:.55},ai={max:96,reducedBurst:4,gravity:5.2,drag:1.6,size:.034,life:[.35,.95]},Lc={shake:.07,shakeDecay:3.2,hitstop:.09},Le={idle:.7,perHeat:3.2,kick:.3,decay:.5,reach:4.2,cool:.3,hot:.48,pour:{base:.5,warm:1.3,flow:1.6},anvil:{base:.15,warm:1.25},grind:{cut:1.1,heat:.42}},Zn={crucible:.4,iron:.85,ironFrom:.2,ironSpan:.36,halo:.4,dull:.22},BM=new Jt(1,1,1),kM=new Jt(.2,.15,.15);function Ip(i,t){let e=Math.max(0,Math.min(1,t/.06)),n=Math.max(0,Math.min(1,t*1.25));i.color.copy(BM).lerp(kM,e),Qe(Zn.ironFrom+t*Zn.ironSpan,i.emissive).multiplyScalar(e*(Zn.dull+(1-Zn.dull)*n)*Zn.iron)}function Pp(i){Cp.value=Ou.thickness*i}function mn(i){let t=i.geometry.clone();for(let s of Object.keys(t.attributes))s!=="position"&&t.deleteAttribute(s);let e=Ep(t,.001);e.computeVertexNormals();let n=new qt(e,oe.outline);return n.castShadow=!1,n.receiveShadow=!1,i.add(n),n}var Ee={sky:15004654,ground:2775155,skyIntensity:1.55,key:16774108,keyIntensity:2.1,keyPosition:[2.6,6.2,4.4],forge:Sn.edge,forgeIntensity:22,forgeReach:8,forgeDecay:2,forgePosition:[-4.6,1.3,1.2],shadowSize:1024};function Lp(i){let t=new Ko(Ee.sky,Ee.ground,Ee.skyIntensity),e=new ea(Ee.key,Ee.keyIntensity);e.position.set(...Ee.keyPosition),e.target.position.set(0,1.2,0),e.castShadow=!0,e.shadow.mapSize.set(Ee.shadowSize,Ee.shadowSize);let n=e.shadow.camera;n.left=-3.6,n.right=3.6,n.top=3.6,n.bottom=-3.6,n.near=1,n.far=16,e.shadow.bias=-6e-4,e.shadow.normalBias=.03;let s=new ta(Ee.forge,Ee.forgeIntensity,Ee.forgeReach,Ee.forgeDecay);return i.add(t,e,e.target,s),{sky:t,key:e,forge:s}}var Ks={background:mt.navy,phoneDpr:1.5,desktopDpr:2,floorDpr:1,stepDpr:.25};function Dp(i,{phone:t}){i.setPixelRatio(Math.min(window.devicePixelRatio||1,t?Ks.phoneDpr:Ks.desktopDpr)),i.outputColorSpace=An,i.toneMapping=ri,i.shadowMap.enabled=!0,i.shadowMap.type=Xs,i.setClearColor(Ks.background,1)}var Dc={raw:3357775,dull:8227488,keen:16777215},ts={turn:.95,rise:.1,rate:46,quietRate:9,doneRate:5,speed:3.6,spin:8.5},Oe={at:40,waterline:2.4,sky:[1188671,3429498],deep:[1860728,1190987],sea:[1331304,2062988,4432045],foam:12575708,glass:{color:2062988,opacity:.3},sand:13616541,sandCut:9408632,rock:4871528,weed:3116934,cloud:[1847117,2572383],far:1386303,window:Sn.mid,rain:10337245,flash:10337245,lights:{sky:1.25,key:1.7},lantern:{intensity:5.5,reach:3.4,decay:1.4,color:Sn.mid,flicker:.12},bubble:12575708,puff:14274470,spray:15004654,flake:2765120,shine:16777215},Qr={size:2.9,cautious:{coat:mt.steel,hat:mt.navy,trim:mt.teal,build:[1.14,.95]},racer:{coat:mt.coral,hat:mt.iron,trim:mt.seafoam,build:[.92,1.07]},showoff:{coat:mt.teal,hat:mt.navy,trim:Sn.mid,build:[1,1]}},Nc={swell:{heave:1.32,gust:1},squall:{heave:.92,gust:1.45},shifting:{heave:1,gust:1}};var zM=.9,Np={x:.16,y:.09},HM=6.2,GM=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2;function VM(i,t){let e=t<1&&i.tall?{...i,...i.tall}:i;return{target:new F(...e.target),fov:e.fov??32,frameW:e.frameW,frameH:e.frameH,elev:e.elev??.2,yaw:e.yaw??0}}function WM(i,t,e){let n=(s,r)=>s+(r-s)*e;return{target:i.target.clone().lerp(t.target,e),fov:n(i.fov,t.fov),frameW:n(i.frameW,t.frameW),frameH:n(i.frameH,t.frameH),elev:n(i.elev,t.elev),yaw:n(i.yaw,t.yaw)}}function Up(i){let t;try{t=new Tc({canvas:i,antialias:!0,powerPreference:"high-performance"})}catch{return null}let e=window.matchMedia("(pointer: coarse)").matches||Math.min(window.screen.width,window.screen.height)<700;Dp(t,{phone:e}),t.info.autoReset=!1;let n=window.matchMedia("(prefers-reduced-motion: reduce)"),s=new ks,r=new vn(32,1,.1,60),o=[],a={x:0,y:0,sx:0,sy:0},c=1,l=null,h=null,d=1,u=!0,f=!1,p=0,v=0,m=0,g=0,_=!0,S=()=>t.render(s,r),y={renderer:t,scene:s,camera:r,canvas:i,phone:e,viewTarget:new F,live:!1,get reduced(){return n.matches},onFrame(R){o.push(R)},invalidate(){u=!0},drawWith(R){S=R},setShot(R,{cut:T=!1}={}){l&&!T&&!n.matches&&(h=E(),d=0),l=R,u=!0},shake(R){n.matches||(m=Math.min(1,Math.max(m,R)))},hitstop(R=Lc.hitstop){g=Math.max(g,R)},coarsen(){let R=t.getPixelRatio();return R<=Ks.floorDpr?!1:(t.setPixelRatio(Math.max(Ks.floorDpr,R-Ks.stepDpr)),x(),!0)},stats(){let R=t.info.render;return{calls:R.calls,triangles:R.triangles,dpr:t.getPixelRatio()}},start(){f||(f=!0,p=performance.now(),requestAnimationFrame(M))}};function E(){let R=VM(l,c);return d<1&&h?WM(h,R,GM(d)):R}function b(){let R=E(),T=Math.tan(R.fov*Math.PI/360),I=Math.max(R.frameH/2/T,R.frameW/2/(T*c)),D=Math.cos(R.elev)*I,z=I/HM;if(r.fov=R.fov,r.position.set(R.target.x+Math.sin(R.yaw)*D,R.target.y+Math.sin(R.elev)*I,R.target.z+Math.cos(R.yaw)*D),n.matches||(r.position.x+=a.sx*Np.x*z,r.position.y-=a.sy*Np.y*z),r.lookAt(R.target),m>0&&!n.matches){let C=Lc.shake*m*m*z;r.position.x+=(Math.random()*2-1)*C,r.position.y+=(Math.random()*2-1)*C}r.updateProjectionMatrix(),y.viewTarget.copy(R.target),Pp(Math.max(1,z))}function x(){let R=i.clientWidth,T=i.clientHeight;!R||!T||(t.setSize(R,T,!1),c=R/T,r.aspect=c,u=!0,y.onResize&&y.onResize())}function M(R){requestAnimationFrame(M);let T=Math.min(.05,(R-p)/1e3);if(p=R,document.hidden||!l||!_)return;let I=n.matches,D=T;if(g>0&&(g-=T,D=0),I||(v+=D,d<1&&(d=Math.min(1,d+T/zM)),m=Math.max(0,m-T*Lc.shakeDecay),a.sx+=(a.x-a.sx)*Math.min(1,T*5),a.sy+=(a.y-a.sy)*Math.min(1,T*5)),!(I&&!u&&!y.live)){b();for(let z of o)z(D,v,I,T);t.info.reset(),S(),u=!1}}return window.addEventListener("pointermove",R=>{if(R.pointerType==="touch")return;let T=i.getBoundingClientRect();a.x=Math.max(-1,Math.min(1,(R.clientX-T.left)/T.width*2-1)),a.y=Math.max(-1,Math.min(1,(R.clientY-T.top)/T.height*2-1))},{passive:!0}),i.addEventListener("webglcontextlost",R=>R.preventDefault()),i.addEventListener("webglcontextrestored",()=>{u=!0}),n.addEventListener("change",()=>{u=!0}),new ResizeObserver(x).observe(i),window.IntersectionObserver&&new IntersectionObserver(R=>{_=R[R.length-1].isIntersecting,u=!0}).observe(i),x(),y}var Fp=`varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,XM=`
uniform sampler2D tMap;
uniform vec2 uStep;
varying vec2 vUv;
void main() {
  vec4 sum = texture2D(tMap, vUv) * 0.227027;
  sum += (texture2D(tMap, vUv + uStep * 1.384615) + texture2D(tMap, vUv - uStep * 1.384615)) * 0.316216;
  sum += (texture2D(tMap, vUv + uStep * 3.230769) + texture2D(tMap, vUv - uStep * 3.230769)) * 0.070270;
  gl_FragColor = sum;
}`,qM=`
uniform sampler2D tMap;
uniform float uStrength;
varying vec2 vUv;
void main() {
  gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uStrength, 1.0);
  #include <colorspace_fragment>
}`;function YM(){let t=new Uint8Array(16384);for(let n=0;n<64;n+=1)for(let s=0;s<64;s+=1){let r=Math.hypot(s-31.5,n-31.5)/31.5,o=Math.max(0,1-r),a=(n*64+s)*4;t[a]=255,t[a+1]=255,t[a+2]=255,t[a+3]=Math.round(o*o*255)}let e=new Yi(t,64,64,$n);return e.minFilter=tn,e.magFilter=tn,e.needsUpdate=!0,e}function $M(i){let t=new URLSearchParams(window.location.search).get("glow");if(t==="bloom")return!0;if(t==="sprites"||!i.renderer.capabilities.isWebGL2)return!1;let e=navigator.deviceMemory||8,n=navigator.hardwareConcurrency||8;return!(i.phone&&(e<=3||n<=4))}function Op(i){let{renderer:t,scene:e,camera:n}=i,s=[],r=YM(),o=new Dn({color:0}),a=new Jt,c=new Et,l=new URLSearchParams(window.location.search).has("glow"),h=$M(i)?"bloom":"sprites",d=null,u=null,f=null,p=0,v=0,m=new qt(new si(2,2));m.frustumCulled=!1;let g=new ks;g.add(m);let _=new Ws(-1,1,1,-1,0,1),S=new Xn({uniforms:{tMap:{value:null},uStep:{value:new Et}},vertexShader:Fp,fragmentShader:XM,depthTest:!1,depthWrite:!1}),y=new Xn({uniforms:{tMap:{value:null},uStrength:{value:xi.strength}},vertexShader:Fp,fragmentShader:qM,depthTest:!1,depthWrite:!1,blending:Es,transparent:!0});function E(D,z,C){return new Rn(D,z,{depthBuffer:C,minFilter:tn,magFilter:tn})}function b(){if(h!=="bloom")return;t.getDrawingBufferSize(c);let D=Math.max(2,Math.floor(c.x*xi.scale)),z=Math.max(2,Math.floor(c.y*xi.scale));if(!(d&&d.width===D&&d.height===z)){for(let C of[d,u,f])C&&C.dispose();d=E(D,z,!0),u=E(Math.max(2,D>>1),Math.max(2,z>>1),!1),f=E(Math.max(2,D>>1),Math.max(2,z>>1),!1)}}function x(D,z,C,G,W){m.material=D,D.uniforms.tMap.value=z.texture,D.uniforms.uStep&&D.uniforms.uStep.value.set(G,W),t.setRenderTarget(C),t.render(g,_)}function M(){h="sprites";for(let D of[d,u,f])D&&D.dispose();d=u=f=null;for(let D of s)D.sprite.visible=!0;i.invalidate()}function R(){if(t.shadowMap.needsUpdate=!0,t.setRenderTarget(null),T(),t.render(e,n),h!=="bloom")return;b(),t.getClearColor(a);let D=t.getClearAlpha();t.setClearColor(0,1),t.setRenderTarget(d),e.overrideMaterial=o,t.render(e,n),e.overrideMaterial=null,t.autoClear=!1,n.layers.set(xi.layer),n.layers.enable(xi.only),t.render(e,n),T();let z=1/u.width,C=1/u.height;t.autoClear=!0,x(S,d,u,z,0),x(S,u,f,0,C),x(S,f,u,z*2.2,0),x(S,u,f,0,C*2.2),t.autoClear=!1,x(y,f,null),t.autoClear=!0,t.setClearColor(a,D)}function T(){n.layers.set(0),n.layers.enable(xi.layer)}t.shadowMap.autoUpdate=!1,T(),i.drawWith(R);let I=l;return i.onFrame((D,z,C,G)=>{I||(v+=1,!(v<45)&&(p+=(G-p)*.03,!(v<=150||p<=xi.slowFrame)&&(h==="bloom"?M():i.coarsen()||(I=!0),v=0,p=0)))}),{get mode(){return h},mark(...D){for(let z of D)z.layers.enable(xi.layer)},halo(D){let z=new Dn({color:0}),C=new qt(D.geometry,z);return C.layers.set(xi.only),D.add(C),z.color},source({size:D=1}){let z=new Nr({map:r,blending:Es,depthWrite:!1,transparent:!0}),C=new Fo(z);C.visible=h==="sprites",C.renderOrder=5,e.add(C);let G={sprite:C,position:C.position,color:z.color,level:1,update(){z.opacity=xi.billboardOpacity*Math.min(1,G.level),C.scale.setScalar(D*(.55+.45*Math.min(1,G.level)))}};return s.push(G),G}}}function Bp(i,t){let e=ai.max,n=new Nn(new Gs(1,0),oe.ember,e);n.frustumCulled=!1;let s=new Float32Array(e*3),r=new Float32Array(e*3),o=new Float32Array(e),a=new Float32Array(e),c=new Float32Array(e),l=new Se,h=new Jt,d=0,u=0;l.makeScale(0,0,0);for(let f=0;f<e;f+=1)n.setMatrixAt(f,l),n.setColorAt(f,h.setHex(0));return i.scene.add(n),t.mark(n),i.onFrame(f=>{if(!(!u||!f)){u=0;for(let p=0;p<e;p+=1){if(o[p]<=0)continue;o[p]-=f;let v=p*3;if(o[p]<=0){l.makeScale(0,0,0),n.setMatrixAt(p,l);continue}u+=1;let m=Math.max(0,1-ai.drag*f);r[v]*=m,r[v+2]*=m,r[v+1]=r[v+1]*m-ai.gravity*f,s[v]+=r[v]*f,s[v+1]+=r[v+1]*f,s[v+2]+=r[v+2]*f;let g=o[p]/a[p],_=ai.size*(.4+.6*g);l.makeScale(_,_*1.6,_),l.setPosition(s[v],s[v+1],s[v+2]),n.setMatrixAt(p,l),n.setColorAt(p,Qe(c[p]*(.25+.75*g),h))}n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0}}),{emit(f,p,{heat:v=.8,speed:m=2.2,lift:g=1.6,spread:_=1}={}){let S=i.reduced?Math.min(p,ai.reducedBurst):p;for(let y=0;y<S;y+=1){let E=d;d=(d+1)%e;let b=E*3,x=Math.random()*Math.PI*2,M=Math.random()*m*_;s[b]=f.x+(Math.random()-.5)*.12,s[b+1]=f.y,s[b+2]=f.z+(Math.random()-.5)*.12,r[b]=Math.cos(x)*M,r[b+1]=g*(.5+Math.random())*m*.6,r[b+2]=Math.sin(x)*M*.6+M*.25,a[E]=ai.life[0]+Math.random()*(ai.life[1]-ai.life[0]),o[E]=a[E],c[E]=Math.min(1,v+Math.random()*.2)}u+=S,i.invalidate()},stream(f,p,{x:v=1,y:m=0,z:g=0,speed:_=3,spread:S=.14,heat:y=.8}={}){for(let E=0;E<p;E+=1){let b=d;d=(d+1)%e;let x=b*3,M=_*(.65+Math.random()*.6);s[x]=f.x,s[x+1]=f.y,s[x+2]=f.z+(Math.random()-.5)*.08,r[x]=(v+(Math.random()-.5)*S)*M,r[x+1]=(m+(Math.random()-.5)*S)*M,r[x+2]=(g+(Math.random()-.5)*S)*M,a[b]=ai.life[0]+Math.random()*(ai.life[1]-ai.life[0])*.7,o[b]=a[b],c[b]=Math.min(1,y+Math.random()*.2)}u+=p,i.invalidate()}}}var Uc=new Jt,pa=Math.PI/180;function fe(i,t){let e=i.index?i.toNonIndexed():i;e.deleteAttribute("uv"),e.clearGroups(),Uc.setHex(t);let n=e.attributes.position.count,s=new Float32Array(n*3);for(let r=0;r<n;r+=1)s[r*3]=Uc.r,s[r*3+1]=Uc.g,s[r*3+2]=Uc.b;return e.setAttribute("color",new Ye(s,3)),e}var Te=i=>Cc(i,!1),Rt=(i,t,e,n)=>fe(new ni(i,t,e),n),de=(i,t,e,n,s)=>fe(new Zi(i,t,e,n),s),ns=(i,t)=>fe(new ii(i,1),t),ss=(i,t,e,n=6,s=14)=>fe(new Vs(i,t,n,s),e),to=(i,t,e)=>fe(new Zo(i.map(([n,s])=>new Et(n,s)),t),e),X=(i,t,e,n)=>i.translate(t,e,n);function an(i,{x:t=0,y:e=0,z:n=0,ry:s=0,scale:r=1}={}){for(let o of i)r!==1&&o.scale(r,r,r),s&&o.rotateY(s),o.translate(t,e,n);return i}function zp(){let i={y:.15,r:.9},t={y:.3,r:.78},e={y:1.05,r:.17},n=y=>.1-.034*(y+.6)/1.58,s=y=>{let E=y.y-y.r;for(let b=0;b<6;b+=1)E=y.y-Math.sqrt(y.r*y.r-n(E)**2);return Math.atan2(E-y.y,n(E))},r=s(t),o=s(e),a=329*pa,c=(y,E)=>[Math.cos(E)*y.r,y.y+Math.sin(E)*y.r],l=.11,h=l/t.r,d=.05,u=d/e.r,f=.07/t.r,p=c(t,r),v=c(e,o),m=c(t,a),g=[["line",.96,-.225],["curve",1.035,-.25,1.04,-.15],["curve",1.065,.15,.985,.38],["curve",.975,.445,.93,.4],["curve",.68,.24,.52,-.01],["curve",.495,-.055,.56,-.07],["line",.602,-.082],["curve",m[0],m[1],...c(t,a-f)]],_=new Un;_.absarc(0,i.y,i.r,200*pa,340*pa,!1);for(let[y,...E]of g)y==="line"?_.lineTo(E[0],E[1]):_.quadraticCurveTo(E[0],E[1],E[2],E[3]);_.absarc(0,t.y,t.r,a-f,r+h+Math.PI*2,!0),_.quadraticCurveTo(p[0],p[1],n(p[1]+l),p[1]+l),_.lineTo(n(v[1]-d),v[1]-d),_.quadraticCurveTo(v[0],v[1],...c(e,o+u)),_.absarc(0,e.y,e.r,o+u,Math.PI-o-u,!1),_.quadraticCurveTo(-v[0],v[1],-n(v[1]-d),v[1]-d),_.lineTo(-n(p[1]+l),p[1]+l),_.quadraticCurveTo(-p[0],p[1],...c(t,Math.PI-r-h)),_.absarc(0,t.y,t.r,Math.PI-r-h,Math.PI*3-a+f,!0);for(let y=g.length-1;y>0;y-=1){let E=g[y],b=g[y-1],x=-b[b.length-2],M=b[b.length-1];E[0]==="line"?_.lineTo(x,M):_.quadraticCurveTo(-E[1],E[2],x,M)}_.closePath();let S=new Ji;return S.absarc(0,e.y,.055,0,Math.PI*2,!0),_.holes.push(S),_}function ku(){return new _s(zp(),{depth:.18,bevelEnabled:!0,bevelThickness:.045,bevelSize:.03,bevelSegments:2,curveSegments:10}).translate(0,0,-.09)}function tr({bands:i=!0}={}){let t=ku(),e=[fe(t,mt.steel)];e.push(X(de(.07,.07,1.5,6,Ot.wood).rotateX(Math.PI/2),0,.78,0)),i&&e.push(...Hp(.78));for(let s of[-.78,.78])e.push(X(ns(.11,mt.iron),0,.78,s));e.push(X(ss(.19,.04,mt.iron).rotateY(Math.PI/2),0,1.225,0));let n=Te(e);return n.translate(0,.75,0),n}function Hp(i){return[-.6,-.2,.2,.6].map(t=>X(de(.088,.088,.07,6,mt.iron).rotateX(Math.PI/2),0,i,t))}var _i=1.03;function Gp(){let i=[];[Ot.wood,Ot.woodLight,Ot.wood].forEach((e,n)=>i.push(X(Rt(3.4,.14,.42,e),0,.96,-.44+n*.44)));for(let e of[-.52,.52])i.push(X(Rt(3.1,.18,.06,Ot.woodDark),0,.8,e));for(let e of[-1.45,1.45]){for(let n of[-.5,.5])i.push(X(Rt(.16,.89,.16,Ot.woodDark),e,.445,n));i.push(X(Rt(.1,.08,.9,Ot.woodDark),e,.26,0))}i.push(X(Rt(2.9,.08,.1,Ot.woodDark),0,.26,0));for(let e of[-1.62,1.62])i.push(X(Rt(.18,.2,.05,mt.iron),e,.95,.66));return i}function Vp(i){let t=[de(.034,.042,.72,6,Ot.woodDark).rotateZ(Math.PI/2),X(Rt(.17,.17,.38,mt.iron),.3,0,0),X(Rt(.19,.19,.06,mt.steel),.3,0,.2)];for(let e of t)e.translate(0,.085,0);return an(t,i)}function zu(i){let t=[0,1,2].map(e=>X(ss(.21-e*.012,.045,Ot.rope,5,12).rotateX(Math.PI/2),0,.045+e*.078,0));return an(t,i)}function Hu(i,t=mt.coral){let e=[to([[0,0],[.09,.02],[.15,.11],[.15,.2],[.09,.3],[0,.32]],8,t),X(de(.156,.156,.06,8,mt.sand),0,.155,0)];return an(e,i)}function Wp(i){let t=()=>fe(new Zi(.075,.105,.09,4).rotateY(Math.PI/4).scale(1.9,1,.8),mt.steel),e=[X(t(),-.16,.045,0),X(t(),.16,.045,0),X(t(),0,.135,0)];return an(e,i)}function kp(i,t=mt.coral){let e=[to([[0,0],[.11,0],[.12,.18],[.1,.2]],8,mt.iron),X(de(.1,.1,.02,8,t),0,.2,0)];return an(e,i)}function Gu(i){let t=[to([[0,0],[.17,0],[.22,.36],[.2,.36],[.16,.03],[0,.03]],8,mt.iron),X(ss(.215,.018,mt.steel,4,8).rotateX(Math.PI/2),0,.33,0)];return an(t,i)}function Xp(i){let t=[to([[0,0],[.3,0],[.38,.3],[.38,.6],[.3,.9],[0,.9]],10,Ot.woodDark),X(de(.375,.345,.07,10,mt.iron),0,.2,0),X(de(.345,.375,.07,10,mt.iron),0,.7,0)];return an(t,i)}function qp(i){let t=[X(de(.012,.012,.5,4,mt.iron),0,.67,0),X(Rt(.05,.05,.34,mt.iron),0,.93,-.14),X(de(.03,.17,.12,6,mt.iron),0,.37,0),X(de(.16,.13,.05,6,mt.iron),0,.025,0)];for(let n=0;n<6;n+=1){let s=n/6*Math.PI*2;t.push(X(de(.012,.012,.28,4,mt.iron),Math.cos(s)*.14,.18,Math.sin(s)*.14))}let e=[X(de(.085,.085,.2,6,Sn.mid),0,.17,0),X(de(.045,.045,.21,6,Sn.core),0,.17,0)];return{lit:an(t,i),flat:an(e,i)}}function Yp(){let i=[],t=[];for(let d=0;d<11;d+=1)i.push(X(Rt(20,.1,.78,d%2?Ot.floorA:Ot.floorB),-.5,-.05,-1.3+d*.8));for(let d=0;d<32;d+=1)i.push(X(Rt(.6,8,.1,d%2?Ot.wallA:Ot.wallB),-9.92+d*.62,4,-1.7));i.push(X(Rt(20,.2,.2,Ot.beam),-.5,3.72,-1.55)),i.push(X(Rt(20,.16,.08,Ot.beam),-.5,.08,-1.62));let s=2.55,r=2.5;i.push(X(Rt(1.24,1.5,.08,Ot.woodDark),s,r,-1.63)),t.push(X(Rt(1,.76,.02,mt.seafoam),s,r+.25,-1.585)),t.push(X(Rt(1,.5,.02,mt.teal),s,r-.38,-1.585)),t.push(X(de(.13,.13,.02,12,mt.sand).rotateX(Math.PI/2),s+.25,r+.3,-1.578)),i.push(X(Rt(.07,1.26,.07,Ot.wood),s,r,-1.56)),i.push(X(Rt(1,.07,.07,Ot.wood),s,r+.02,-1.56)),i.push(X(Rt(1.3,.08,.22,Ot.wood),s,r-.7,-1.55));let o=4.62;i.push(X(ss(.36,.07,mt.iron,6,18),0,o,-1.62));let a=fe(new Vn(.36,18,0,Math.PI),mt.seafoam),c=fe(new Vn(.36,18,Math.PI,Math.PI),mt.teal);t.push(X(a,0,o-.05,-1.63),X(c,0,o-.05,-1.63));let l=-2.55,h=2.45;i.push(X(Rt(1.3,.07,.34,Ot.wood),l,h,-1.48));for(let d of[-.48,.48])i.push(X(Rt(.06,.24,.28,mt.iron),l+d,h-.15,-1.5));return i.push(...kp({x:l-.4,y:h+.035,z:-1.47})),i.push(...kp({x:l-.1,y:h+.035,z:-1.45,scale:.85},mt.teal)),i.push(...Hu({x:l+.36,y:h+.035,z:-1.47},mt.seafoam)),i.push(X(de(.03,.03,.2,6,Ot.woodDark).rotateX(Math.PI/2),-1,4.82,-1.56)),i.push(X(ss(.24,.05,Ot.rope,5,14),-1,4.6,-1.56)),i.push(X(ss(.21,.05,Ot.rope,5,14),-.98,4.57,-1.5)),{lit:i,flat:t}}var Pi={x:-7,z:-.7,top:.86,bellowsTurn:-1.18};function $p(){let i=[],t=Pi.top,e=(a,c,l)=>{let h=-.95;c.forEach((d,u)=>{i.push(X(Rt(d-.025,.35,1.3,(u+l)%2?Ot.stone:Ot.stoneDark),h+d/2,a+.185,0)),h+=d})};e(0,[.63,.64,.63],0),e(.37,[.33,.62,.62,.33],1),i.push(X(Rt(2.04,.12,1.4,Ot.stoneDark),0,t-.06,0)),i.push(X(Rt(1.9,1.2,.22,Ot.stoneDark),0,t+.6,-.54));for(let a of[-1,1])i.push(X(Rt(.28,.59,1.3,Ot.stone),a*.81,t+.3,0)),i.push(X(Rt(.28,.59,1.3,Ot.stoneDark),a*.81,t+.9,0)),i.push(X(Rt(.03,1.2,1,Ot.soot),a*.66,t+.6,-.12));i.push(X(Rt(1.34,1.2,.03,Ot.soot),0,t+.6,-.42)),i.push(X(Rt(2.04,.18,1.4,Ot.stoneDark),0,t+1.29,0));let n=new Zi(.36,1.4,.85,4).rotateY(Math.PI/4).scale(1,1,.68);i.push(X(fe(n,mt.iron),0,t+1.38+.425,0)),i.push(X(Rt(2,.07,1.36,mt.steel),0,t+1.41,0)),i.push(X(Rt(.5,6.4,.34,mt.iron),0,t+2.2+3.2,0)),i.push(X(Rt(1.32,.08,1,Ot.soot),0,t+.04,0)),[[-.5,.12],[-.36,-.26],[.46,.16],[.52,-.22],[-.16,.38],[.22,.4],[-.56,-.08],[.06,-.38],[.36,.42]].forEach(([a,c],l)=>i.push(X(fe(new ii(.09+l%3*.015,0),Ot.coal),a,t+.13,c))),i.push(X(de(.06,.06,.5,6,mt.iron).rotateZ(Math.PI/2),.9,t+.22,.2));let o=Cc([[-.42,.3],[.4,.3],[-.24,-.04],[.3,-.02],[-.02,.44],[-.48,-.3],[.5,-.36],[.14,-.3],[-.3,.44]].map(([a,c],l)=>new ii(.07+l%2*.02,0).translate(a,t+.14,c)),!1);return{lit:i,coals:o,crucibleAt:[0,t+.08,0],pipeEnd:[1.15,t+.22,.2]}}function Oc(){let i=to([[0,0],[.23,0],[.31,.1],[.35,.44],[.385,.48],[.34,.5],[.3,.44],[.26,.13],[0,.11]],12,Ot.clay);return i.computeVertexNormals(),i}var Li={metalRadius:.285,empty:.14,full:.39},os={length:1.15,open:.42,closed:.09,nozzle:.6};function Zp(i){let t=os.length,e=i-.06,n=[X(Rt(t,.06,.62,Ot.wood),t/2,-.03,0),X(Rt(.24,.16,.22,Ot.woodDark),-.1,.02,0),X(de(.05,.07,.4,6,mt.iron).rotateZ(Math.PI/2),-.4,.02,0),X(Rt(t-.4,.07,.07,Ot.woodDark),t/2+.02,-.06-e*.6,0)];for(let a of[.22,t-.18]){for(let c of[-.24,.24])n.push(X(Rt(.09,e,.09,Ot.woodDark),a,-.06-e/2,c));n.push(X(Rt(.07,.07,.48,Ot.woodDark),a,-.06-e*.6,0))}let s=Te([X(Rt(t,.06,.62,Ot.wood),t/2,.03,0),X(Rt(.07,.07,.84,Ot.woodDark),t-.1,.095,0),X(Rt(.12,.025,.64,mt.iron),.06,.07,0)]),r=(a,c,l)=>{let h=new Un;return h.moveTo(0,0),h.lineTo(t-.03,a),h.lineTo(t-.03,c),h.closePath(),fe(new _s(h,{depth:.54,bevelEnabled:!1}).translate(0,0,-.27),l)},o=Te([r(0,.34,mt.coral),r(.34,.67,Ot.leatherDark),r(.67,1,mt.coral)]);return{fixed:n,board:s,leather:o}}function Jp(){return new pi(.15,.5,5).translate(0,.25,0)}function Kp(){return fe(new ii(.1,0),16777215)}var jr={center:.235,halfLength:.985,halfWidth:1.04,half:.135},ZM=new Se().set(0,1,0,-jr.center,0,0,1,0,1,0,0,0,0,0,0,1),es=(i,t)=>[t-jr.center,i];function Qp(){return fe(ku(),mt.steel).applyMatrix4(ZM)}function JM(){let i=zp().getPoints(6);return i[i.length-1].distanceTo(i[0])<1e-6&&i.pop(),i.map(e=>es(e.x,e.y))}var Bc=[es(0,-.6),es(-.5,-.47),es(.5,-.47),es(-.86,.08),es(.86,.08),es(0,-.12),es(0,.4),es(0,.86)],Jn={scale:.4,anchorX:.13,cupX:-.54,cupR:.14,halfX:.74,halfZ:.56,thick:.16,deep:.145,floor:[.13,.03],top:.012,under:.44};function jp(){let{scale:i,anchorX:t,cupX:e,cupR:n,halfX:s,halfZ:r,thick:o,deep:a,floor:c,under:l}=Jn,h=JM().map(([b,x])=>new Et(b*i+t,x*i)),d=t-jr.halfLength*i,u=jr.halfLength*i*2,f=b=>b.rotateX(-Math.PI/2),p=new Un;p.moveTo(-s,-r),p.lineTo(s,-r),p.lineTo(s,r),p.lineTo(-s,r),p.closePath();let v=new Ji;v.absarc(e,0,n,0,Math.PI*2,!0),p.holes.push(new Ji(h),v);let m=f(new _s(p,{depth:o,bevelEnabled:!1,curveSegments:8})).translate(0,-o,0),g=f(new vs(new Un(h))),_=g.attributes.position;for(let b=0;b<_.count;b+=1){let x=(_.getX(b)-d)/u;_.setY(b,-(c[0]+(c[1]-c[0])*x))}let S=f(new Vn(n,14)).translate(e,-a,0),y=[fe(m,Ot.sandMold),fe(g,Ot.soot),fe(S,Ot.soot)];y[1].computeVertexNormals();for(let b of[-r-.025,r+.025])y.push(X(Rt(s*2+.1,o-.03,.05,Ot.wood),0,-o/2-.02,b));for(let b of[-s-.025,s+.025])y.push(X(Rt(.05,o-.03,r*2,Ot.wood),b,-o/2-.02,0));y.push(X(Rt(s*2+.14,.12,r*2+.14,Ot.woodDark),0,-o-.06,0));for(let b of[-s-.03,s+.03])for(let x of[-r-.03,r+.03])y.push(X(Rt(.1,o+.1,.1,mt.iron),b,-o/2-.05,x));for(let b of[-.48,.48]){y.push(X(de(.022,.022,1,6,mt.iron).rotateX(Math.PI/2),b,-l+.07,0));for(let x of[-.45,.45])y.push(X(de(.07,.07,.06,10,mt.iron).rotateX(Math.PI/2),b,-l+.07,x))}let E=Cc([f(new vs(new Un(h))),f(new Vn(n,14)).translate(e,0,0)],!1);return{body:Te(y),fill:E}}var ae={x:-4.4,z:.2,table:.48,rail:.03,lip:.38,cup:.55,drop:.8};ae.moldTop=ae.table+ae.rail+Jn.under;ae.pivotY=ae.moldTop+ae.drop;ae.moldX=ae.x+ae.lip+ae.cup-Jn.cupX;function tm(i){let t=ae.table,e=[];[Ot.wood,Ot.woodLight,Ot.wood].forEach((n,s)=>e.push(X(Rt(i,.1,.44,n),0,t-.05,-.44+s*.44)));for(let n of[-i/2+.14,i/2-.14]){for(let s of[-.52,.52])e.push(X(Rt(.14,t-.1,.14,Ot.woodDark),n,(t-.1)/2,s));e.push(X(Rt(.08,.08,1,Ot.woodDark),n,.16,0))}for(let n of[-.58,.58])e.push(X(Rt(i-.2,.12,.05,Ot.woodDark),0,t-.16,n));for(let n of[-.45,.45]){e.push(X(Rt(i-.06,ae.rail,.05,mt.iron),0,t+ae.rail/2,n));for(let s of[-i/2+.05,i/2-.05])e.push(X(Rt(.05,.13,.09,mt.iron),s,t+.065,n))}return e}var kc={post:-.8,grip:.27,lip:[.385,.21]};function em(){let i=ae.pivotY,t=kc.post;return[X(Rt(.1,i+.14,.1,mt.iron),0,(i+.14)/2,t),X(Rt(.56,.07,.3,mt.iron),0,.035,t),X(Rt(.07,.5,.07,mt.iron).rotateZ(.5),-.13,.26,t),X(Rt(.07,.5,.07,mt.iron).rotateZ(-.5),.13,.26,t),X(Rt(.2,.18,.16,mt.steel),0,i,t+.03)]}function nm(){return Te([fe(new Vs(.345,.032,6,16).rotateX(Math.PI/2),mt.iron),X(de(.036,.036,.42,6,mt.iron).rotateX(Math.PI/2),0,0,-.56),X(Rt(.055,.62,.055,mt.iron),0,.31,-.62),X(de(.05,.05,.22,6,Ot.wood),0,.68,-.62)])}var ke={x:3.9,z:.15,top:1.05,face:[1.3,.7]};function im(){let[i,t]=ke.face;return[X(de(.5,.54,.5,10,Ot.woodDark),0,.25,0),X(de(.515,.515,.07,10,mt.iron),0,.4,0),X(Rt(.95,.12,.62,mt.iron),0,.56,0),X(Rt(.56,.2,.42,mt.iron),0,.72,0),X(Rt(i,.2,t,mt.iron),0,.92,0),X(Rt(i,.03,t,Ot.stone),0,ke.top-.015,0),X(fe(new pi(.17,.52,8).rotateZ(Math.PI/2),mt.iron),-i/2-.25,.9,0)]}var is={reach:.84,drop:.2};function sm(){return Te([X(de(.032,.042,.84,6,Ot.woodDark).rotateZ(Math.PI/2),-.42,0,0),X(Rt(.22,.34,.22,mt.iron),-is.reach,-.03,0),X(Rt(.235,.05,.235,mt.steel),-is.reach,-is.drop+.025,0),X(Rt(.235,.05,.235,mt.steel),-is.reach,.12,0)])}var Bu={ring:[.094,.126],closing:[.1,.12]};function rm(){let i=new Un,t=10;for(let e=0;e<t;e+=1){let n=e/t*Math.PI*2+.3,s=e%2?.022:.058;e?i.lineTo(Math.cos(n)*s,Math.sin(n)*s):i.moveTo(Math.cos(n)*s,Math.sin(n)*s)}return i.closePath(),Te([fe(new vs(i),mt.navy),fe(new ys(Bu.ring[0],Bu.ring[1],22),mt.navy)]).rotateX(-Math.PI/2)}function Vu(){let[i,t]=Bu.closing;return Te([fe(new ys(i-.016,i,24),mt.navy),fe(new ys(i,t,24),16777215),fe(new ys(t,t+.016,24),mt.navy)]).rotateX(-Math.PI/2)}var Bn={center:.15,radius:.93,face:.9,from:200*pa,to:340*pa,front:.135};function om(){return fe(ku(),mt.steel).translate(0,-Bn.center,0)}function am(i){let t=Bn.face-.13,e=Bn.face+.012,n=[];for(let r=0;r<i;r+=1){let o=Bn.from+(Bn.to-Bn.from)*r/i,a=Bn.from+(Bn.to-Bn.from)*(r+1)/i,c=Bn.front+.004,l=(h,d)=>[Math.cos(h)*d,Math.sin(h)*d,c];n.push(...l(o,t),...l(o,e),...l(a,e),...l(o,t),...l(a,e),...l(a,t))}let s=new Ne;return s.setAttribute("position",new he(n,3)),s.setAttribute("color",new he(new Float32Array(n.length).fill(1),3)),s.computeVertexNormals(),s}var Ge={x:6.55,z:.15,axle:1.02,r:.5,thick:.18};function lm(){let{r:i,thick:t}=Ge,e=s=>s.rotateX(Math.PI/2),n=[e(de(i,i,t,22,Ot.stone)),X(e(de(i-.05,i-.05,.012,22,8753574)),0,0,t/2+.002),X(e(de(.11,.11,t+.08,8,mt.iron)),0,0,0),X(Rt(.07,.07,t+.34,Ot.soot),0,0,0)];for(let s=0;s<5;s+=1){let r=s/5*Math.PI*2+.4,o=Rt(.05+s%2*.03,.11,.012,Ot.stoneDark).rotateZ(r+.5);n.push(X(o,Math.cos(r)*(.24+s%3*.06),Math.sin(r)*(.24+s%3*.06),t/2+.012))}return Te(n)}function cm(){let{axle:i,r:t,thick:e}=Ge,n=[],s=Math.atan2(.5,i),r=Math.hypot(.5,i)+.06;for(let o of[-e/2-.13,e/2+.13]){for(let a of[-1,1])n.push(X(Rt(.085,r,.07,Ot.woodDark).rotateZ(a*s),a*-.25,i/2,o));n.push(X(Rt(.8,.07,.06,Ot.woodDark),0,.3,o)),n.push(X(Rt(.2,.13,.11,mt.iron),0,i,o))}n.push(X(Rt(1.16,.06,.46,Ot.wood),0,i-t-.1,0));for(let o of[-.23,.23])n.push(X(Rt(1.16,.2,.04,Ot.wood),0,i-t,o));for(let o of[-.58,.58])n.push(X(Rt(.04,.2,.5,Ot.wood),o,i-t,0));return n.push(X(Rt(1.1,.02,.42,mt.teal),0,i-t+.02,0)),n.push(X(Rt(.5,.04,.22,Ot.wood).rotateZ(-.16),-.2,.1,e/2+.42)),n.push(X(de(.018,.018,i-.12,5,mt.iron),-.4,i/2+.06,e/2+.3)),n}var Qs={stock:1.53,ring:[0,1.8,.06],eye:[1.08,.3,.34],bench:-.125,spots:{grip:[0,1.53,.5],rope:[0,1.98,0],float:[1.08,.1,.34],paint:[0,.95,.16]}},KM={one:{hex:mt.coral,bands:[[.9,.36]]},two:{hex:mt.teal,bands:[[.72,.17],[1.08,.17]]},three:{hex:mt.navy,bands:[[.62,.11],[.9,.11],[1.18,.11]]}};function QM(){let[i,t,e]=Qs.eye;return new Or([new F(...Qs.ring),new F(.2,1.42,.2),new F(.55,.78,.33),new F(.9,.42,.36),new F(i,t,e)])}function eo(i,t){let e=Qs.stock,n=d=>d.rotateX(Math.PI/2),[s,r,o]=Qs.eye,a=Qs.bench,c=()=>X(ss(.035,.012,mt.iron,4,8),s,r-.02,o);if(i==="grip"){if(t==="cord"){let d=[];for(let u of[-1,1])for(let f=0;f<6;f+=1)d.push(X(ss(.076,.026,Ot.rope,5,10),0,e,u*(.2+f*.05)));return Te(d)}if(t==="leather"){let d=[];for(let u of[-1,1]){d.push(X(n(de(.097,.097,.36,8,Ot.leatherDark)),0,e,u*.38));for(let f of[.19,.57])d.push(X(n(de(.107,.107,.035,8,Ot.soot)),0,e,u*f))}return Te(d)}return Te(Hp(e))}if(i==="paint"){let{hex:d,bands:u}=KM[t];return Te(u.map(([f,p])=>X(Rt(.235,p,.3,d),0,f,0)))}if(i==="rope"){let d=QM();if(t==="line")return fe(new zr(d,22,.02,5),Ot.rope);if(t==="hawser"){let m=[fe(new zr(d,22,.05,6),Ot.woodDark)];for(let g of[.04,.5,.96]){let _=d.getPointAt(g);m.push(X(ns(.068,Ot.soot),_.x,_.y,_.z))}return Te(m)}let u=[],f=17,p=new ti,v=new F(0,0,1);for(let m=0;m<f;m+=1){let g=(m+.5)/f,_=fe(new Vs(.05,.017,4,8).scale(1,.72,1),mt.iron);m%2&&_.rotateX(Math.PI/2),_.rotateY(Math.PI/2),p.setFromUnitVectors(v,d.getTangentAt(g)),_.applyQuaternion(p);let S=d.getPointAt(g);u.push(X(_,S.x,S.y,S.z))}return Te(u)}if(t==="ball"){let d=(r-.04-a)/2;return Te([X(ns(d,mt.coral),s,a+d,o),X(de(d*1.02,d*1.02,.07,10,mt.sand),s,a+d,o),c()])}if(t==="cone"){let d=r-.04-a;return Te([X(to([[0,0],[.2,0],[.2,d*.34],[.03,d],[0,d]],9,mt.coral),s,a,o),X(de(.204,.204,.06,9,mt.sand),s,a+d*.2,o),c()])}let l=(r-.03-a)/2-.06,h=[X(ss(l,.06,mt.coral,6,16),s,a+l+.06,o),c()];for(let d=0;d<4;d+=1){let u=d/4*Math.PI*2+Math.PI/4;h.push(X(Rt(.07,.15,.15,mt.sand).rotateZ(u+Math.PI/2),s+Math.cos(u)*l,a+l+.06+Math.sin(u)*l,o))}return Te(h)}function ma(){return Vu().rotateX(Math.PI/2)}var Cn={bow:[.52,.2,0],line:[.7,.17,0],lamp:[-.52,.66,0],helm:[-.34,.13,0],hand:[.22,.13,.02],saved:[-.06,.13,-.04]};function Fc(i){let t=i.attributes.position;for(let e=0;e<t.count;e+=1){let n=t.getX(e),s=t.getY(e),r=n>.05?1-.9*Math.pow((n-.05)/.73,1.7):1,o=.7+.3*Math.max(0,Math.min(1,(s+.16)/.3));t.setZ(e,t.getZ(e)*Math.max(.04,r)*o)}return i.computeVertexNormals(),i}function hm(){let i=new Un;i.moveTo(-.75,.14),i.lineTo(-.7,-.14);for(let[o,a]of[[-.2,-.17],[.15,-.16],[.35,-.12],[.52,-.05],[.66,.06],[.78,.21]])i.lineTo(o,a);for(let[o,a]of[[.6,.175],[.42,.155],[.22,.145],[.05,.14]])i.lineTo(o,a);i.closePath();let t=new _s(i,{depth:.52,bevelEnabled:!1,steps:1}).translate(0,0,-.26),e=o=>X(fe(new ni(1.46,.04,.045,10,1,1),mt.sand),-.02,.165,o),n=X(fe(new ni(1.36,.02,.44,10,1,1),Ot.wood),-.06,.143,0),s=[Fc(fe(t,mt.coral)),Fc(e(.245)),Fc(e(-.245)),Fc(n),X(Rt(.1,.05,.42,Ot.woodDark),-.12,.175,0),X(de(.028,.034,.09,6,mt.iron),.6,.2,0),X(Rt(.13,.2,.14,mt.iron),-.81,.15,0),X(de(.022,.022,.42,5,mt.iron),-.81,-.12,0),X(Rt(.03,.16,.05,mt.steel),-.84,-.33,0),X(Rt(.2,.025,.025,Ot.woodDark),-.66,.27,.03),X(de(.016,.02,.42,5,mt.iron),Cn.lamp[0],.37,0),X(Rt(.1,.018,.1,mt.iron),Cn.lamp[0],.59,0),X(fe(new pi(.075,.06,4).rotateY(Math.PI/4),mt.iron),Cn.lamp[0],.76,0)];for(let[o,a]of[[-.04,-.04],[.04,-.04],[-.04,.04],[.04,.04]])s.push(X(Rt(.012,.13,.012,mt.iron),Cn.lamp[0]+o,.665,a));let r=[X(Rt(.06,.1,.06,Sn.mid),...Cn.lamp)];return{lit:s,flat:r}}function zc({coat:i=mt.coral,hat:t=mt.sand,arms:e=!0}={}){let n=[X(fe(new zs(.1,.13,3,8),i),0,.165,0),X(Rt(.21,.035,.21,mt.navy),0,.15,0),X(ns(.082,mt.sand),0,.4,0),X(fe(new pi(.1,.075,8),t),0,.485,0),X(de(.125,.135,.018,8,t),0,.445,-.012)];return e&&n.push(js(i).rotateZ(.25).translate(.11,.3,0),js(i).rotateZ(-.25).translate(-.11,.3,0)),n}function js(i=mt.coral){return Te([X(fe(new zs(.03,.1,2,6),i),0,-.075,0),X(ns(.032,mt.sand),0,-.165,0)])}var rs=i=>.1*Math.sin(i*.9)+.05*Math.sin(i*2.3+1);function um(i,t,{front:e=.6,back:n=-3.1,floor:s=-1.6,colors:r}){let a=[],c=[],l=new Jt(r.sand),h=new Jt(r.sandCut),d=(p,v,m,g,_)=>{for(let S of[p,v,m,p,m,g])a.push(...S),c.push(_.r,_.g,_.b)};for(let p=i;p<t-1e-6;p+=.4){let v=rs(p),m=rs(p+.4);d([p,v,e],[p+.4,m,e],[p+.4,m-.12,n],[p,v-.12,n],l),d([p,s,e],[p+.4,s,e],[p+.4,m,e],[p,v,e],h)}let u=new Ne;u.setAttribute("position",new he(a,3)),u.setAttribute("color",new he(c,3)),u.computeVertexNormals();let f=[u];for(let p=0,v=i+.7;v<t-.5;p+=1,v+=1.1+p*7%5*.23){let m=-.4-p*5%7*.33,g=rs(v)-.12*((e-m)/(e-n));if(p%3===0){let _=.12+p*3%4*.035;f.push(X(fe(new ii(_,0).scale(1.3,.75,1),r.rock),v,g+_*.3,m))}else for(let _=0;_<3;_+=1){let S=.26+(p+_)%3*.09;f.push(X(fe(new pi(.035,S,4).rotateZ((_-1)*.22),r.weed),v+(_-1)*.07,g+S/2,m))}}return f}function dm(i){let t=i-.72;return{perch:t,parts:[X(de(.05,.065,i,6,Ot.woodDark),0,i/2,0),X(Rt(.34,.035,.3,Ot.wood),0,t,0),X(Rt(.035,.3,.035,Ot.woodDark).rotateZ(.7),.1,t-.13,0),X(Rt(.035,.3,.035,Ot.woodDark).rotateZ(-.7),-.1,t-.13,0),X(Rt(.34,.34,.03,mt.navy).rotateZ(Math.PI/4),0,i-.1,.02),X(Rt(.25,.25,.034,mt.seafoam).rotateZ(Math.PI/4),0,i-.1,.03)]}}function fm({width:i,waterline:t,top:e,floor:n,z:s,sky:r,deep:o}){let a=(c,l,h,d)=>{let u=new si(i,l-c).translate(0,(c+l)/2,s).toNonIndexed();u.deleteAttribute("uv");let f=new Jt(h),p=new Jt(d),v=u.attributes.position,m=new Float32Array(v.count*3);for(let g=0;g<v.count;g+=1){let _=v.getY(g)>(c+l)/2?p:f;m.set([_.r,_.g,_.b],g*3)}return u.setAttribute("color",new Ye(m,3)),u};return Te([a(t-.4,e,r[1],r[0]),a(n,t-.4,o[1],o[0])])}function pm(i,t,e,n){let s=[];for(let r=0,o=-i/2;o<i/2;r+=1,o+=1.5+r%3*.5){let a=.6+r*5%4*.16,c=fe(new ii(a,1).scale(1.9,.6,.5),n[r%2]);s.push(X(c,o,t+r*3%4*.17,e+r%2*.12))}return s}function mm(i){let t=new Un;t.moveTo(-.62,0),t.lineTo(.62,0),t.lineTo(.1,.42),t.lineTo(-.3,.42),t.closePath();let e=[X(Rt(1,.55,.06,i),0,.8,0),X(fe(new vs(t),i),0,1.07,.03),X(Rt(1.5,.05,.06,i),.15,.5,0),X(Rt(.07,.4,.06,i),.42,1.55,0)];for(let n of[-.45,-.1,.3,.8])e.push(X(Rt(.05,1.3,.06,i),n,-.15,0));return{dark:e,window:X(Rt(.22,.22,.02,Sn.mid),.16,.84,.05)}}function gm(i,t=1){let e=[X(fe(new Vn(.5,9,0,Math.PI).scale(1.5,1,1),i),0,.3,0)];for(let n of[-.5,-.2,.15,.45])e.push(X(Rt(.035,.5,.02,i).rotateZ(n*.5),n,.1,0));for(let n of e)n.scale(t,t,1);return e}function Wu(i){let t=i.attributes.position;for(let e=0;e<t.count;e+=1){let n=Math.max(0,t.getY(e)-.85);t.setX(e,t.getX(e)+.42*n*n),t.setY(e,t.getY(e)-.1*n*n)}return i.computeVertexNormals(),i}function Xu(i){let[t,e]={line:[.011,Ot.rope],hawser:[.021,Ot.rope],chain:[.017,mt.iron]}[i]||[.011,Ot.rope];return fe(new Zi(t,t,1,5).translate(0,.5,0),e)}var xm=()=>new Gs(1,0),_m=()=>new si(.014,.34);function ym(i,{coat:t,hat:e,trim:n}){let s=mt.sand,r=[X(fe(new zs(.1,.13,5,14),t),0,.165,0),X(de(.104,.104,.034,14,mt.navy),0,.15,0),X(fe(new kr(.082,14,10),s),0,.4,0),X(ns(.011,mt.navy),-.03,.412,.076),X(ns(.011,mt.navy),.03,.412,.076),js(t).rotateZ(.22).translate(.112,.3,0),js(t).rotateZ(-.22).translate(-.112,.3,0)];if(i==="cautious")r.push(X(fe(new pi(.1,.085,12),e),0,.495,0),X(de(.15,.168,.02,14,e),0,.452,-.022),X(de(.08,.094,.05,12,n),0,.322,0),X(Rt(.05,.12,.022,n).rotateZ(.14),.05,.255,.1));else if(i==="racer"){let o=a=>[X(de(.027,.027,.022,10,mt.navy).rotateX(Math.PI/2),a,.455,.078),X(de(.018,.018,.028,10,n).rotateX(Math.PI/2),a,.455,.08)];r.push(X(fe(new kr(.088,14,6,0,Math.PI*2,0,Math.PI/2),e),0,.408,0),X(Rt(.1,.012,.06,e),0,.43,.095),X(de(.089,.089,.02,14,mt.navy),0,.452,0),...o(-.033),...o(.033),X(de(.078,.088,.038,12,n),0,.325,0),X(de(.036,.036,.014,12,n).rotateX(Math.PI/2),0,.225,.096))}else r.push(X(de(.07,.063,.125,14,e),0,.54,0),X(de(.12,.12,.013,14,e),0,.476,0),X(de(.068,.068,.026,14,n),0,.497,0),X(fe(new pi(.026,.16,6),mt.coral).rotateZ(-.5),.09,.6,0),X(Rt(.08,.022,.08,n),.118,.312,0),X(Rt(.08,.022,.08,n),-.118,.312,0),X(ns(.013,n),0,.205,.1),X(ns(.013,n),0,.255,.097));return r}function vm(i,t,{bare:e=!1}={}){let{scene:n}=i,s=Lp(n),r=Yp(),o={x:1.15,y:2.8,z:-1.28},a=qp(o),c=$p(),l={x:Pi.x,z:Pi.z};an(c.lit,l),c.coals.translate(l.x,0,l.z);let h=([b,x,M])=>new F(b+l.x,x,M+l.z),d=h(c.pipeEnd),u=Pi.bellowsTurn,f=new F(d.x+os.nozzle*Math.cos(u),d.y,d.z-os.nozzle*Math.sin(u)),p=Zp(f.y);an(p.fixed,{x:f.x,y:f.y,z:f.z,ry:u});let v=[...r.lit,...Gp(),fe(new ni(1,.1,.4).translate(0,_i+.05,0),Ot.woodDark),...Vp({x:-1,y:_i,z:.3,ry:.5}),...Wp({x:-1.2,y:_i,z:-.3,ry:-.3}),...Gu({x:.55,y:0,z:.05}),...Xp({x:2.75,y:0,z:-.75}),...a.lit,...c.lit,...p.fixed];e?v.push(...zu({x:1.12,y:_i,z:.22}),...Hu({x:1.22,y:_i,z:-.32})):v.push(...zu({x:-.55,y:_i,z:-.42}),...an(cm(),{x:Ge.x,z:Ge.z}),...an(tm(2.3),{x:ae.moldX,z:ae.z}),...an(em(),{x:ae.x,z:ae.z}),...an(im(),{x:ke.x,z:ke.z}),...Gu({x:ke.x+1.15,z:ke.z-.55,scale:1.25}));let m=new qt(Te(v),oe.paint);m.castShadow=!0,m.receiveShadow=!0,n.add(m),n.add(new qt(Te(r.flat),oe.flat));let g=new qt(Te(a.flat),oe.flat);n.add(g),t.mark(g);let _=t.source({size:1.1});_.position.set(o.x,o.y+.17,o.z+.12),_.color.setHex(Sn.mid),_.level=.7,_.update();let[S,y,E]=Ee.keyPosition;return i.onFrame(()=>{let b=i.viewTarget.x;s.key.position.set(b+S,y,E),s.key.target.position.set(b,1.2,0)}),{lights:s,furnace:{crucibleAt:h(c.crucibleAt),coals:c.coals,bellows:{hinge:f,turn:u,board:p.board,leather:p.leather}}}}var qu=.45,Yu={target:[0,1.85,0],frameW:5.4,frameH:3.7,elev:.2,tall:{target:[0,2.3,0],frameW:3.1,frameH:3.7,elev:.16}};function Mm(i,t){let{scene:e,canvas:n}=i,s=t.lights.forge;s.position.set(...Ee.forgePosition);let r=new qt(tr(),oe.paint);r.castShadow=!0,r.receiveShadow=!0,r.scale.setScalar(.8),r.position.set(0,_i+.09,0),r.rotation.set(-.06,qu,0),mn(r),e.add(r);let o=qu,a=null;n.addEventListener("pointerdown",l=>{a={id:l.pointerId,x:l.clientX},n.setPointerCapture(l.pointerId)}),n.addEventListener("pointermove",l=>{!a||l.pointerId!==a.id||(o+=(l.clientX-a.x)*.012,a.x=l.clientX,i.invalidate())});let c=l=>{a&&l.pointerId===a.id&&(a=null)};n.addEventListener("pointerup",c),n.addEventListener("pointercancel",c),i.onFrame((l,h,d)=>{if(d)s.intensity=Ee.forgeIntensity;else{if(!a){let u=qu+Math.sin(h*.55)*.14;o-=Math.round((o-u)/(Math.PI*2))*Math.PI*2,o+=(u-o)*Math.min(1,l*2.2)}s.intensity=Ee.forgeIntensity*(1+Math.sin(h*9.1)*.07+Math.sin(h*23.7)*.04)}r.rotation.y=o}),i.setShot(Yu,{cut:!0})}var ga=[{id:"tough",name:"Bog iron",tough:3,light:1,note:"Tough. Melts hottest.",band:{center:.8,half:.07}},{id:"even",name:"Bay blend",tough:2,light:2,note:"Some of each.",band:{center:.68,half:.08}},{id:"light",name:"Reed tin",tough:1,light:3,note:"Light. Melts coolest.",band:{center:.56,half:.09}}],no=[{id:"purity",label:"Purity",station:"Smelt"},{id:"fill",label:"Fill",station:"Pour"},{id:"strength",label:"Strength",station:"Hammer"},{id:"edge",label:"Edge",station:"Grind"},{id:"fit",label:"Fit",station:"Rig"}],Hc=[{id:"rough",label:"Rough",min:0,icon:"wave"},{id:"fair",label:"Fair",min:.4,icon:"dash"},{id:"fine",label:"Fine",min:.65,icon:"check"},{id:"perfect",label:"Perfect",min:.9,icon:"star"}];function ln(i){let t=Hc[0];for(let e of Hc)i>=e.min&&(t=e);return t}function Gc(i){return{blend:i,temperature:0,seconds:0,passport:{purity:null,fill:null,strength:null,edge:null,fit:null}}}var gn={max:1.08,rise:.34,fall:.17,perfect:.025,slipCost:.15,scorchMargin:.06,scorchCost:.3,freeBelow:.15,fuzz:.03};function Sm(i,t,e){return t?Math.min(gn.max,i+gn.rise*e):Math.max(0,i-(gn.fall+i*.12)*e)}function $u(i,t){return i<t.center-t.half?"cool":i>t.center+t.half?"hot":"band"}function bm(i,t){return i>t.center+t.half+gn.scorchMargin}function wm({heat:i,band:t,slips:e=0,scorch:n=0}){let s=Math.abs(i-t.center),o=(s<=gn.perfect?1:.9-.45*Math.min(1,(s-gn.perfect)/(t.half-gn.perfect)))-e*gn.slipCost-n*gn.scorchCost;return Math.max(.05,Math.min(1,o))}var er=i=>Math.max(0,Math.min(1,i)),Vc={below:.16,span:.36};function Zu(i){return i.band.center-i.band.half-Vc.below}function Di(i){return er((i.temperature-Zu(i.blend))/Vc.span)}function io(i,t){i.temperature=Math.max(Zu(i.blend),i.temperature-t*Vc.span)}function Wc(i,t){i.temperature=Zu(i.blend)+t*Vc.span}function Em(i){let t=Di(i);return t>=.78?"running hot":t>=.6?"good and hot":t>=.3?"just melted":"going cold"}var ye={supply:1.3,carry:.05,cool:.03,freeze:.12,flowStart:.2,rate:[.3,.38],reach:[.27,.83],drift:.28,steadyDrift:.13,cupHalf:.15,cupEdge:.05,wobbleFrom:.55,wobble:.3},Tm=i=>er((i-ye.flowStart)/(1-ye.flowStart));function jM(i,t){return Tm(i)*(ye.rate[0]+ye.rate[1]*t)}function Am(i){return ye.reach[0]+(ye.reach[1]-ye.reach[0])*Tm(i)}function Rm(i,t=ye.drift){return t*(.72*Math.sin(i*.95)+.28*Math.sin(i*2.3+1.1))}function Cm(i,t){return Math.max(0,t-ye.wobbleFrom)/(1-ye.wobbleFrom)*ye.wobble*.45*(.6*Math.sin(i*11.3)+.4*Math.sin(i*17.9+2))}function tS(i){let t=Math.abs(i);return t<=ye.cupHalf?1:t>=ye.cupHalf+ye.cupEdge?0:1-(t-ye.cupHalf)/ye.cupEdge}function Ju(){return{supply:ye.supply,fill:0,spill:0}}function Im(i,{tilt:t,warmth:e,offset:n,dt:s}){if(e<=ye.freeze||i.fill>=1)return{out:0,into:0};let r=Math.min(i.supply,jM(t,e)*s),o=r*tS(n);if(o>1-i.fill){let a=(1-i.fill)/o;r*=a,o=1-i.fill}return i.supply-=r,i.fill=Math.min(1,i.fill+o),i.spill+=r-o,{out:r,into:o}}function Pm(i,t){return i.fill>=.999?"full":i.supply<=.001?"empty":t<=ye.freeze?"frozen":null}function Lm({fill:i,spill:t}){return Math.max(.05,Math.min(1,1-(1-i)*2-t*.5))}var Ve={carry:.08,cool:.035,cold:.15,reheatTo:.85,reheatSeconds:2.6,approach:1.15,gap:.85,window:[.1,.13],heavy:1.35,perfect:.4,weak:1.9,hitRadius:.2,flaws:5,perImpurity:4,perVoid:3},so={perfect:{score:1,tier:"perfect",label:"Perfect"},good:{score:.75,tier:"fine",label:"Good"},weak:{score:.4,tier:"fair",label:"Weak"},miss:{score:0,tier:"rough",label:"Missed"}};function Dm(i){let t=i.purity??1,e=i.fill??1;return Ve.flaws+Math.round((1-t)*Ve.perImpurity)+Math.round((1-e)*Ve.perVoid)}function Ku(i,t=1){return(Ve.window[0]+Ve.window[1]*er(i))*t}function Nm(i,t,e=1){let n=Math.abs(i),s=Ku(t,e);return n>s*Ve.weak?"miss":t<Ve.cold?"weak":n<=s*Ve.perfect?"perfect":n<=s?"good":"weak"}function Um(i){if(!i.length)return .05;let t=i.reduce((e,n)=>e+so[n].score,0);return Math.max(.05,t/i.length)}function Rs(i){let t=Math.max(0,Math.round(i));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}var $e={cells:24,cellSeconds:.3,sliver:.04,sweet:.045,tolerance:.2,wander:[.1,.25],sparkTurn:.28,level:.06},eS=i=>$e.cellSeconds*(.7+.15*i.tough);function Fm(i,t=Math.random){let e=i.passport.strength??.7;return{good:new Array($e.cells).fill(0),bad:new Array($e.cells).fill(0),wander:$e.wander[0]+($e.wander[1]-$e.wander[0])*(1-er(e)),phase:[t(),t()],seconds:eS(i.blend)}}function xa(i,t){let e=Math.PI*2;return .5+i.wander*(.62*Math.sin(e*(.85*t+i.phase[0]))+.38*Math.sin(e*(2.1*t+i.phase[1])))}var Qu=(i,t,e)=>e-xa(i,t);function nS(i){let t=Math.abs(i);return er(1-(t-$e.sweet)/($e.tolerance-$e.sweet))}var Om=i=>Math.max(-1,Math.min(1,i/$e.sparkTurn)),Bm=i=>Math.abs(i)<=$e.level?"level":i>0?"high":"low",_a=i=>Math.min($e.cells-1,Math.floor(er(i)*$e.cells)),ju=(i,t)=>i.good[t]+i.bad[t]>=1-1e-9;function km(i,{along:t,lean:e,dt:n}){let s=_a(t),r=1-i.good[s]-i.bad[s],o=Math.max(0,Math.min(r,n/i.seconds));o>0&&r-o<$e.sliver&&(o=r);let a=nS(Qu(i,t,e));return i.good[s]+=o*a,i.bad[s]+=o*(1-a),{cell:s,off:o,quality:a}}var zm=i=>i.good.every((t,e)=>ju(i,e));function Xc(i,t){let e=i.good[t]+i.bad[t];return e>1e-6?i.good[t]/e:null}var td=i=>Math.max(.05,Math.min(1,i.good.reduce((t,e)=>t+e,0)/$e.cells)),bn=[{id:"grip",label:"Grip",options:[{id:"cord",label:"Cord wrap"},{id:"leather",label:"Leather"},{id:"bands",label:"Iron bands"}]},{id:"rope",label:"Rope",options:[{id:"line",label:"Thin line"},{id:"hawser",label:"Hawser"},{id:"chain",label:"Chain"}]},{id:"float",label:"Float",options:[{id:"ball",label:"Ball"},{id:"cone",label:"Cone"},{id:"ring",label:"Ring"}]},{id:"paint",label:"Paint",options:[{id:"one",label:"One band"},{id:"two",label:"Two bands"},{id:"three",label:"Three bands"}]}],ro={clueSeconds:5,peekSeconds:2.5,peekCost:3};function Hm(i=Math.random){let t={};for(let e of bn)t[e.id]=e.options[Math.min(e.options.length-1,Math.floor(i()*e.options.length))].id;return t}var ed=i=>bn.every(t=>i[t.id]);function Gm(i,t){let e=bn.filter(n=>t[n.id]&&t[n.id]===i[n.id]).length;return{matches:e,quality:Math.max(.05,e/bn.length)}}function Vm(i){return bn.map(t=>`${t.label}: ${t.options.find(e=>e.id===i[t.id]).label}`).join(". ")+"."}var Ue={intro:2,beat:5.2,outro:3,ringAt:.9,approach:1.5,window:.2,drilled:1.6,perfect:.075,boost:{perfect:.2,good:.1,miss:0},delay:{clean:0,shaky:1.5,bad:3.5},clean:.65,shaky:.4},kn=[{stat:"fit",name:"The ride out",ask:"Tap as the ring closes to lash the rigging down.",clean:"Every fitting rides tight.",shaky:"The rigging rattles.",bad:"Fittings shake loose."},{stat:"fill",name:"The drop",ask:"Tap as the ring closes to let the anchor go clean.",clean:"A sound casting. It sinks true.",shaky:"A seam weeps air on the way down.",bad:"A leaking seam. It sinks slow."},{stat:"edge",name:"The bite",ask:"Tap as the ring closes to set the flukes.",clean:"The flukes bite at once.",shaky:"The flukes skip, then bite.",bad:"Dull flukes drag the bottom."},{stat:"strength",name:"The surge",ask:"Tap as the ring closes to ease the line.",clean:"It holds against the surge.",shaky:"The shank creaks.",bad:"The shank bends."},{stat:"purity",name:"The haul",ask:"Tap as the ring closes to haul on the roll.",clean:"The ring hauls up clean.",shaky:"Slag shows in the ring.",bad:"The ring cracks under the haul."}],nd=()=>Ue.intro+kn.length*Ue.beat+Ue.outro;function Wm(i,t=1){let e=Math.abs(i);return e<=Ue.perfect*t?"perfect":e<=Ue.window*t?"good":"miss"}function Xm(i,t="miss"){let e=er((i??0)+Ue.boost[t]),n=e>=Ue.clean?"clean":e>=Ue.shaky?"shaky":"bad";return{quality:e,level:n,grade:t}}function qm(i){let t=i.reduce((n,s)=>n+s.quality,0)/Math.max(1,i.length),e=nd()+i.reduce((n,s)=>n+Ue.delay[s.level],0);return{quality:Math.max(.05,t),seconds:e,troubles:i.filter(n=>n.level!=="clean").length}}var qc=[{id:"swell",name:"Heavy swell",icon:"swell",wants:"tough",hint:"Long, hard seas that pull at a hook all night."},{id:"squall",name:"Quick squalls",icon:"gust",wants:"light",hint:"Short, sudden blows. No time to haul a heavy hook."},{id:"shifting",name:"Shifting wind",icon:"vane",wants:"even",hint:"It could turn either way. Best be ready for both."}],$c=[{id:"cautious",name:"Hesper Quill",short:"Quill",wants:"tough",quote:"I do not gamble with my crew. Make me one that will not let go."},{id:"racer",name:"Dax Loring",short:"Loring",wants:"light",quote:"First boat out makes the rescue. Do not weigh me down."},{id:"showoff",name:"Bellamy Roe",short:"Roe",wants:"paint",quote:"The whole bay watches my boat come in. Mind the paint."}],oo=[{id:"thermometer",option:"thermometer",name:"Thermometer",icon:"flame",price:80,effect:"Shows the true heat of the metal."},{id:"clip",option:"pinned",name:"Order clip",icon:"anchor",price:100,effect:"The order stays in view at the bench."},{id:"chocks",option:"steady",name:"Mold chocks",icon:"drop",price:120,effect:"The mold rolls less at the pour."},{id:"gauge",option:"guide",name:"Lean gauge",icon:"wheel",price:140,effect:"Shows the true lean at the wheel."},{id:"hammer",option:"heavy",name:"Heavy hammer",icon:"hammer",price:160,effect:"A wider moment to strike at the anvil."},{id:"drill",option:"calm",name:"Crew drill",icon:"storm",price:200,effect:"A wider moment to boost in the storm."}],Yc={base:30,quality:70,forecast:[0,0,12,28],tip:[0,0,12,30]};function $m(i){let t=Math.imul(i^2654435769,2246822507)>>>0;return t^=t>>>13,t=Math.imul(t,3266489909)>>>0,t^=t>>>16,(t>>>0)/4294967296}var id=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];function iS(i){let t=(i-1)%3,e=Math.floor((i-1)/3),n=e===0?id[0]:id[Math.floor($m(e*31+7)*id.length)];return $c[n[t]]}function sS(i){return i<=qc.length?qc[i-1]:qc[Math.floor($m(i*17+3)*qc.length)]}var Zc=i=>({day:i,forecast:sS(i),captain:iS(i)});function Zm(i,t){return t==="tough"?i.tough:t==="light"?i.light:Math.min(i.tough,i.light)+1}function rS(i,t){if(i.wants!=="paint")return Zm(t.blend,i.wants);let e=t.rig;return e&&e.clue&&e.fitted&&e.fitted.paint===e.clue.paint?3:1}function Jm(i,t,e){let n=Yc.base+Math.round(Yc.quality*Math.max(0,Math.min(1,e))),s=Zm(t.blend,i.forecast.wants),r=rS(i.captain,t),o={level:s,gold:Yc.forecast[s]},a={level:r,gold:Yc.tip[r]};return{rescue:n,forecast:o,tip:a,total:n+o.gold+a.gold}}function Km(i,t,e){let n=t.blend.name;return e>=3?`${i.forecast.name}: ${n} was the right metal.`:e===2?`${i.forecast.name}: ${n} did well enough.`:`${i.forecast.name}: ${n} was the wrong metal for it.`}function Qm(i,t){let{short:e,wants:n}=i.captain;if(n==="paint")return t>=3?`${e}'s paint matches. A proud captain tips well.`:`${e} wanted the paint to match. No tip.`;let s=n==="tough"?"tough":"light";return t>=3?`${e} wanted it ${s}, and got it.`:t===2?`${e} wanted it ${s}er than that.`:`${e} wanted it ${s}. No tip.`}var sd="tidewright.save.v1",Ym=999999,ya=()=>({v:1,gold:0,day:1,owned:[]});function Jc(i){let t=ya();return!i||typeof i!="object"||(Number.isFinite(i.gold)&&(t.gold=Math.max(0,Math.min(Ym,Math.floor(i.gold)))),Number.isFinite(i.day)&&(t.day=Math.max(1,Math.min(Ym,Math.floor(i.day)))),Array.isArray(i.owned)&&(t.owned=oo.map(e=>e.id).filter(e=>i.owned.includes(e)))),t}function jm(i){try{let t=i&&i.getItem(sd);return t?Jc(JSON.parse(t)):ya()}catch{return ya()}}function t0(i,t){try{return i.setItem(sd,JSON.stringify(Jc(t))),!0}catch{return!1}}function e0(i){try{return i.removeItem(sd),!0}catch{return!1}}var Kc=(i,t)=>i.owned.includes(t);function rd(i,t){let e=oo.find(n=>n.id===t);return!!e&&!Kc(i,t)&&i.gold>=e.price}function n0(i,t){if(!rd(i,t))return i;let e=oo.find(n=>n.id===t);return Jc({...i,gold:i.gold-e.price,owned:[...i.owned,t]})}var i0=(i,t)=>Jc({...i,gold:i.gold+t,day:i.day+1});function od(i,t={}){let e={};for(let n of oo)e[n.option]=!!t[n.option]||Kc(i,n.id);return e}var va={x:2.35,z:.35,turn:-.32},oS={target:[1.46,.95,0],frameW:4,frameH:3.4,elev:.14,tall:{target:[2.35,.1,0],frameW:1.7,frameH:3.7,elev:.1}};function s0(i){let{stage:t,room:e,hud:n}=i,s=e.lights.forge,r=new Fe;r.position.set(va.x,0,va.z),r.rotation.y=va.turn,r.visible=!1,t.scene.add(r);let o={};for(let u of $c){let f=Qr[u.id],p=f.build[0]*Qr.size,v=new qt(Te(ym(u.id,f)).scale(p,f.build[1]*Qr.size,p),oe.paint);v.castShadow=!0,v.visible=!1,mn(v),r.add(v),o[u.id]=v}let a=!1,c="order",l=0;function h(){let{job:u,save:f}=i;n.showDesk({job:u,gold:f.gold,view:c,saved:i.saved,upgrades:oo.map(p=>({...p,owned:Kc(f,p.id),reach:f.gold>=p.price})),on:{take:()=>i.take(),view:p=>{c=p,i.sound.play("click"),h()},buy:p=>{i.buy(p)&&h()},reset:()=>{i.reset(),i.sound.play("click"),c="order",d()}}})}function d(){a=!0,l=0;for(let u of $c)o[u.id].visible=u.id===i.job.captain.id;r.visible=!0,s.position.set(...Ee.forgePosition),s.decay=Ee.forgeDecay,s.distance=Ee.forgeReach,s.color.setHex(Ee.forge),s.intensity=Ee.forgeIntensity,n.say(""),h()}return t.debug&&(t.debug.desk={state:()=>({on:a,view:c,day:i.job.day,captain:i.job.captain.id,forecast:i.job.forecast.id,gold:i.save.gold,owned:[...i.save.owned]})}),{shot:oS,enter(){c="order",d()},leave(){a=!1,r.visible=!1,n.hideDesk()},update(u,f,p,v){if(!v)return;l=Math.min(1,l+u/.5);let m=p?1:1-(1-l)*(1-l);r.position.x=va.x+(1-m)*.5,r.position.y=p?0:Math.abs(Math.sin(f*1.6))*.018,r.rotation.y=va.turn+(p?0:Math.sin(f*.8)*.06)}}}var o0={target:[Pi.x+.62,1.58,-.35],frameW:4.5,frameH:3.5,elev:.2,yaw:.12,tall:{target:[Pi.x+.5,1.5,-.35],frameW:3.45,frameH:3.5,elev:.17,yaw:.1}},aS={...o0,target:[Pi.x+.45,1.5,-.35],frameW:3.9,frameH:3.1,tall:{target:[Pi.x+.25,.62,-.35],frameW:3,frameH:3.5,elev:.2,yaw:.08}},lS=2.3,Qc=6,jc=5,r0=i=>{let t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)};function a0(i){let{stage:t,room:e,glow:n,sparks:s,hud:r,options:o}=i,{scene:a,canvas:c}=t,{crucibleAt:l,coals:h,bellows:d}=e.furnace,u=e.lights.forge,f=new Jt,p=new Se,v=Kr(),m=new qt(Oc(),v);m.position.copy(l),m.castShadow=!0,mn(m),a.add(m);let g=fa(),_=new qt(new Vn(Li.metalRadius,14).rotateX(-Math.PI/2),g);_.visible=!1,m.add(_);let S=new Nn(Kp(),oe.paint,Qc),y=[[-.11,.36,.07],[.12,.37,-.04],[0,.36,-.14],[-.03,.5,0],[.11,.49,.09],[-.13,.5,-.08]];S.visible=!1,m.add(S);let E=fa(),b=new qt(h,E);a.add(b);let x=new Nn(Jp(),oe.ember,jc*2),M=[[-.36,-.28,1],[.02,-.36,1.2],[.37,-.27,.92],[-.5,.08,.62],[.5,.12,.66]];x.position.set(l.x,l.y-.02,l.z),x.boundingSphere=new ei(new F(0,.5,0),1.4),a.add(x),n.mark(_,b,x);let R=new F(l.x,l.y+.45,l.z+.1),T=new F(l.x,l.y+.5,l.z),I=n.source({size:2.6});I.position.set(R.x,R.y,R.z+.45);let D=new Fe;D.position.copy(d.hinge),D.rotation.y=d.turn;let z=new qt(d.board,oe.paint),C=new qt(d.leather,oe.paint);z.castShadow=!0,C.castShadow=!0,D.add(z,C),a.add(D);let G=!1,W="pick",B=null,et=null,H=.1,Q=!1,ot=0,$=0,Ct=0,j=1,Mt=0,bt=0,zt=0,ut=0,At=0;function ee(tt){let Y=os.open+(os.closed-os.open)*tt;z.rotation.z=Y,C.scale.set(Math.cos(Y),Math.sin(Y)*os.length,1)}function Zt(){let tt=Math.round(B.blend.tough/(B.blend.tough+B.blend.light)*Qc);for(let Y=0;Y<Qc;Y+=1)S.setColorAt(Y,f.setHex(Y<tt?mt.iron:mt.steel));S.instanceColor.needsUpdate=!0}function Lt(tt){!G||W!=="pick"||(i.sound.play("pick"),B=Gc(tt),i.order=B,et=tt.band,ot=0,$=0,Ct=0,H=Math.max(H,.1),j=t.reduced?1:0,Zt(),S.visible=!0,W="pump",r.showPump(et,o.thermometer),r.say("Hold to pump the bellows. Let go when the heat is in the band."))}function Yt(){!G||W!=="pump"||Q||(Q=!0,r.pressed(!0))}function it(){if(!Q||(Q=!1,r.pressed(!1),!G||W!=="pump"))return;let tt=$u(H,et);if(tt==="band"){vt();return}H<gn.freeBelow||(ot+=1,r.slip(tt),i.sound.play("slip"),r.say(tt==="cool"?"Too cool. That let some slag in. Pump again.":"Too hot. Let it settle into the band, then pump and let go."),s.emit(T,4,{heat:.25,speed:1.2}))}function vt(){let tt=wm({heat:H,band:et,slips:ot,scorch:$}),Y=ln(tt);B.passport.purity=tt,B.temperature=H,W="done",ut=1,t.setShot(aS),i.sound.play("verdict",{tier:Y.id}),s.emit(T,Y.id==="perfect"?46:22,{heat:1,speed:3,lift:1.8}),t.shake(Y.id==="perfect"?.7:.4),Y.id==="perfect"&&t.hitstop(),r.hidePump(),r.say(`${Y.label} melt.`);let L=[`${B.blend.name}, tapped ${Em(B)}.`];ot&&L.push(ot===1?"One slip let slag in.":`${ot} slips let slag in.`),$>.05&&L.push("It scorched a little."),i.finish({title:`${Y.label} melt`,line:L.join(" ")})}r.onPick(Lt),r.onHold(Yt,it),c.addEventListener("pointerdown",tt=>{!G||tt.button!==0||W!=="pump"||(c.setPointerCapture(tt.pointerId),Yt())});for(let tt of["pointerup","pointercancel","lostpointercapture"])c.addEventListener(tt,it);return c.addEventListener("contextmenu",tt=>tt.preventDefault()),window.addEventListener("blur",it),ee(0),{shot:o0,enter(){G=!0,W="pick",B=null,et=null,Ct=0,m.visible=!0,m.scale.setScalar(1),S.visible=!1,_.visible=!1,u.position.set(l.x,l.y+.42,l.z+.92),u.decay=Le.decay,u.distance=Le.reach,r.showPick(),r.say("Choose your ore.")},leave(){G=!1,Q=!1,i.sound.fire(0),m.visible=!1},update(tt,Y,L,Z){if(Z&&W==="pump"?(H=Sm(H,Q,tt),B.seconds+=tt,Q&&bm(H,et)&&($+=tt),Ct=Math.max(Ct,r0((H-.22)/.3))):Z&&W==="done"?H=Math.max(.3,H-tt*.025):H+=(.1-H)*Math.min(1,tt*1.5),j=Math.min(1,j+tt*2.4),Z&&i.sound.fire(H),Z&&Q&&W==="pump"){let yt=Mt;Mt+=tt*lS,Math.floor(Mt+.5)>Math.floor(yt+.5)&&(zt=1,i.sound.play("puff",{level:H}),s.emit(R,3+Math.round(H*7),{heat:.45+H*.5,speed:1.6+H}));let U=L?1:.5-.5*Math.cos(Mt*Math.PI*2);bt+=(U-bt)*Math.min(1,tt*22)}else Mt=0,bt+=(0-bt)*Math.min(1,tt*7);ee(bt),zt=Math.max(0,zt-tt*5),At+=tt*(.5+H*3),At>1&&!L&&(At=0,Z&&H>.18&&s.emit(R,1,{heat:.4+H*.4,speed:.9,lift:2.4,spread:.5}));let J=L?0:Math.sin(Y*9.1)*.05+Math.sin(Y*23.7)*.03,nt=H+zt*.06;Ic(v,H,Zn.crucible),Qe(H*.95+.05,g.color),Qe(.2+nt*.4,E.color),Z&&(u.intensity=(Le.idle+H*Le.perHeat)*(1+zt*Le.kick+J),Qe(Le.cool+H*(Le.hot-Le.cool),u.color));for(let yt=0;yt<jc;yt+=1){let[U,ne,Nt]=M[yt],St=L?0:Math.sin(Y*(7+yt*1.7)+yt*2.1)*.16+Math.sin(Y*(15+yt)+yt)*.08,ft=Math.max(.02,(.3+nt*.95)*Nt*(1+St)),jt=.8+nt*.5;p.makeScale(jt,ft,jt),p.setPosition(U,.04,ne),x.setMatrixAt(yt,p),x.setColorAt(yt,Qe(.26+nt*.12,f)),p.makeScale(jt*.52,ft*.6,jt*.52),p.setPosition(U,.04,ne+.05),x.setMatrixAt(yt+jc,p),x.setColorAt(yt+jc,Qe(.5+nt*.3,f))}if(x.instanceMatrix.needsUpdate=!0,x.instanceColor.needsUpdate=!0,S.visible){for(let yt=0;yt<Qc;yt+=1){let[U,ne,Nt]=y[yt],St=1-r0(j*1.6-yt*.1),ft=1-Ct*.96;p.makeScale(ft,ft*(1-Ct*.4),ft),p.setPosition(U,ne-Ct*.22+St*St*1.5,Nt),S.setMatrixAt(yt,p)}S.instanceMatrix.needsUpdate=!0}_.visible=Ct>.03,_.position.y=Li.empty+(Li.full-Li.empty)*Ct;let st=.86+.14*Ct;if(_.scale.set(st,1,st),ut>0){ut=Math.max(0,ut-tt*3.2);let yt=L?0:Math.sin((1-ut)*Math.PI*3)*ut*.16;m.scale.set(1-yt*.6,1+yt,1-yt*.6)}if(I.level=.25+nt*.75,Qe(.3+H*.5,I.color),I.update(),Z&&W==="pump"){let yt=o.thermometer||L?0:(Math.sin(Y*6.1)+Math.sin(Y*9.7+1.3))*.5*gn.fuzz;r.heat((H+yt)/gn.max,$u(H,et))}}}}var l0=ae.x+1.07,cS={target:[l0,1.22,ae.z],frameW:3.35,frameH:2.7,elev:.46,tall:{target:[l0-.08,1.2,ae.z],frameW:3.3,frameH:2.7,elev:.5}},hS={target:[ae.moldX,ae.moldTop-.4,ae.z+.3],frameW:2.6,frameH:2.5,elev:.7,tall:{target:[ae.moldX,ae.moldTop-.7,ae.z+.55],frameW:2.3,frameH:2.1,elev:.7}},th=12,yi=6,eh=.12,ad=.8,uS=1.5;function dS(i){return i<ye.flowStart?eh+i/ye.flowStart*(ad-eh):ad+(i-ye.flowStart)/(1-ye.flowStart)*(uS-ad)}function fS(){let i=new Ne,t=new Ye(new Float32Array((th+1)*yi*3),3);t.setUsage($r),i.setAttribute("position",t);let e=[];for(let n=0;n<th;n+=1)for(let s=0;s<yi;s+=1){let r=n*yi+s,o=n*yi+(s+1)%yi;e.push(r,r+yi,o,o,r+yi,o+yi)}return i.setIndex(e),i}function c0(i){let{stage:t,room:e,glow:n,sparks:s,hud:r,options:o}=i,{scene:a,canvas:c}=t,l=e.lights.forge,h=new Jt,d=new F,u=new F,f=ye.drift,p=ae.x+ae.lip,v=ae.table+ae.rail,m=new Fe;m.position.set(ae.x,ae.pivotY,ae.z);let g=new qt(nm(),oe.paint);g.castShadow=!0;let _=Kr(),S=new qt(Oc(),_);S.position.y=-kc.grip,S.castShadow=!0,S.visible=!1,mn(S);let y=fa({twoSided:!0}),E=new qt(new Vn(Li.metalRadius,14).rotateX(-Math.PI/2),y);S.add(E),m.add(g,S),m.rotation.z=-eh,a.add(m);let b=jp(),x=new Fe;x.position.set(ae.moldX,ae.moldTop,ae.z);let M=new qt(b.body,oe.paint);M.castShadow=!0,M.receiveShadow=!0;let R=new qt(b.fill,y);R.visible=!1,x.add(M,R),a.add(x);let T=new qt(fS(),y);T.frustumCulled=!1,T.visible=!1;let I=new qt(new ii(.075,0),y);I.visible=!1,a.add(T,I),n.mark(E,R,T,I);let D=n.source({size:1.5}),z=!1,C="idle",G=null,W=Ju(),B=0,et=0,H=0,Q=!1,ot=!1,$=0,Ct=0,j=0,Mt=0,bt=null,zt=()=>Math.min(c.clientWidth*.45,300);function ut(Lt,Yt,it,vt){let tt=T.geometry.attributes.position,Y=Lt-u.x,L=Yt-u.y;for(let Z=0;Z<=th;Z+=1){let J=Ct+($-Ct)*(Z/th),nt=u.x+Y*J,st=u.y+L*J*J,yt=Y,U=2*J*L,ne=Math.hypot(yt,U)||1,Nt=1+.2*Math.sin(J*11-vt*16),St=it*(1-.3*J)*Nt*(Z===0?.6:1);for(let ft=0;ft<yi;ft+=1){let jt=ft/yi*Math.PI*2,Pt=Math.cos(jt)*St;tt.setXYZ(Z*yi+ft,nt+-U/ne*Pt,st+yt/ne*Pt,u.z+Math.sin(jt)*St)}}tt.needsUpdate=!0}function At(Lt){C="done",H=0,bt=null;let Yt=Lm(W),it=ln(Yt);G.passport.fill=Yt;let vt=Math.round(W.fill*100),tt=Math.round(W.spill/ye.supply*100),Y=tt>=3?`The mold is full. ${tt}% of the metal was spilled.`:"The mold is full, with hardly a drop spilled.";Lt==="empty"&&(Y=`The crucible ran dry with the mold ${vt}% full.`),Lt==="frozen"&&(Y=`The metal set in the crucible with the mold ${vt}% full.`),r.hidePour(),i.sound.hold("pour",0),i.sound.hold("sizzle",0),i.sound.play(Lt==="frozen"?"set":"verdict",{tier:it.id}),r.say(`${it.label} pour.`),t.setShot(hS),Lt==="full"&&(d.set(x.position.x+Jn.anchorX,ae.moldTop+.05,ae.z),s.emit(d,it.id==="perfect"?36:16,{heat:.9,speed:2.4,lift:1.6}),t.shake(it.id==="perfect"?.55:.3),it.id==="perfect"&&t.hitstop()),i.finish({title:`${it.label} pour`,line:Y})}function ee(Lt){!z||C!=="pour"||(H=Math.max(0,Math.min(1,Lt)),H>.02&&(Q=!0))}c.addEventListener("pointerdown",Lt=>{!z||C!=="pour"||Lt.button!==0||(c.setPointerCapture(Lt.pointerId),bt={id:Lt.pointerId,x:Lt.clientX,y:Lt.clientY})}),c.addEventListener("pointermove",Lt=>{if(!bt||Lt.pointerId!==bt.id)return;let Yt=zt(),it=(Lt.clientX-bt.x+(Lt.clientY-bt.y)*.6)/Yt;it<0&&(bt.x+=it*Yt,it=0),it>1&&(bt.x+=(it-1)*Yt,it=1),ee(it),r.tilt(H)});let Zt=Lt=>{!bt||Lt.pointerId!==void 0&&Lt.pointerId!==bt.id||(bt=null,ee(0),r.tilt(0))};for(let Lt of["pointerup","pointercancel","lostpointercapture"])c.addEventListener(Lt,Zt);return window.addEventListener("blur",Zt),t.debug&&(t.debug.pour={aim(){let Yt=(x.position.x+Jn.cupX-p-ye.reach[0])/(ye.reach[1]-ye.reach[0]);return ye.flowStart+Math.max(0,Math.min(1,Yt))*(1-ye.flowStart)},reachPx:zt,state:()=>({phase:C,...W,warmth:G?Di(G):0})}),{shot:cS,enter(Lt){z=!0,G=Lt,C="pour",f=o.steady?ye.steadyDrift:ye.drift,W=Ju(),io(G,ye.carry),B=0,et=0,H=0,$=0,Ct=0,Q=!1,ot=!1,bt=null,S.visible=!0,R.visible=!1,l.decay=Le.decay,l.distance=Le.reach,r.showPour(ee),o.thermometer&&r.showThermometer(ye.freeze),r.say("Drag to tip the crucible. Keep the stream in the cup as the mold rolls with the tide.")},leave(){z=!1,C="idle",i.sound.hold("pour",0),i.sound.hold("sizzle",0),S.visible=!1,R.visible=!1,T.visible=!1,I.visible=!1,D.level=0,D.update(),m.rotation.z=-eh,x.position.x=ae.moldX},update(Lt,Yt,it,vt){if(!vt)return;let tt=Di(G),Y=0,L=0,Z=0,J=0;B+=Lt,C==="pour"&&(x.position.x=ae.moldX+Rm(B,f));let nt=x.position.x+Jn.cupX;et+=(H-et)*Math.min(1,Lt*(6+10*tt));let st=dS(et);m.rotation.z=-st;let[yt,U]=kc.lip;if(u.set(ae.x+yt*Math.cos(st)+U*Math.sin(st),ae.pivotY-yt*Math.sin(st)+U*Math.cos(st),ae.z),C==="pour"){Q&&(io(G,ye.cool*Lt),G.seconds+=Lt),L=p+Am(et)+(it?0:Cm(B,tt));let jt=L-nt,Pt=Im(W,{tilt:et,warmth:tt,offset:jt,dt:Lt});Y=Lt>0?Pt.out/Lt:0,J=Pt.out>0?Pt.into/Pt.out:0;let Qt=Math.abs(L-x.position.x)<Jn.halfX+.07;Z=Math.abs(jt)<Jn.cupR?ae.moldTop-Jn.deep*.6:Qt?ae.moldTop:v,Pt.out>0&&$>=1&&(j+=(Pt.out-Pt.into)*110,Mt+=Pt.into*9,d.set(L,Z+.03,ae.z),j>=1&&(s.emit(d,Math.floor(j),{heat:.5+tt*.4,speed:1.7,lift:1.2}),j%=1,t.shake(.12)),Mt>=1&&(s.emit(d,1,{heat:.6+tt*.4,speed:1,lift:1.6,spread:.5}),Mt%=1));let P=$>=1?Math.min(1,Y/(ye.rate[0]+ye.rate[1])):0;i.sound.hold("pour",P>0?.3+.7*P:0,.8+.5*J),i.sound.hold("sizzle",P>0?(1-J)*(.4+.6*P):0),r.levels(W.supply/ye.supply,W.fill),r.chip("wave",W.spill>.04?`Spilled ${Math.round(W.spill/ye.supply*100)}%`:""),!ot&&Q&&tt<ye.freeze+.09&&(ot=!0,r.say("The metal is setting. Pour now, before it goes solid."));let w=Pm(W,tt);w&&At(w)}if(Y>0?($=Math.min(1,$+Lt*5),Ct=0):$>0&&(Ct=Math.min($,Ct+Lt*6),Ct>=$&&($=0,Ct=0)),T.visible=$>Ct,T.visible&&(Y>0&&(T.userData.x=L,T.userData.y=Z,T.userData.r=.026+.05*Math.sqrt(Y)),ut(T.userData.x,T.userData.y,T.userData.r,B)),I.visible=Y>0&&$>=1,I.visible){let jt=.7+Math.sqrt(Y)*1.3+(it?0:Math.sin(B*21)*.12);I.position.set(L,Z+.01,ae.z),I.scale.set(jt*(1.4-J*.4),jt*.45,jt*(1.4-J*.4))}let ne=W.supply/ye.supply;E.visible=ne>.01,E.position.y=Li.empty+(Li.full-Li.empty)*ne;let Nt=.84+.16*ne;E.scale.set(Nt,1,Nt),R.visible=W.fill>.004,R.position.y=-Jn.deep+.004+(Jn.deep-.004-Jn.top)*W.fill;let St=.3+tt*.38;Ic(_,ne>.01?St:St*.5,Zn.crucible),Qe(St+.08,y.color);let ft=Math.min(1,Y/.5);l.position.set(nt-.2,ae.moldTop+.6,ae.z+.7),l.intensity=Le.pour.base+tt*Le.pour.warm+ft*Le.pour.flow,Qe(Le.cool+tt*(Le.hot-Le.cool),l.color),D.position.set(Y>0?L:u.x-.2,Y>0?Z+.1:u.y,ae.z+.3),D.level=.3+tt*.4+ft*.3,Qe(St,h),D.color.copy(h),D.update(),o.thermometer&&C==="pour"&&r.warmth(tt)}}}var u0={target:[ke.x+.05,ke.top+.08,ke.z],frameW:2.7,frameH:2.05,elev:.62,tall:{target:[ke.x,ke.top-.12,ke.z+.08],frameW:2.15,frameH:2.05,elev:.66}},pS={...u0,target:[ke.x,ke.top-.42,ke.z+.25],frameW:2.7,frameH:2.2,tall:{target:[ke.x,ke.top-.72,ke.z+.4],frameW:2.1,frameH:2.05,elev:.66}},nr=.5,ld=12,cd=4,mS=1.7,nh=.075,hd=-.8,h0=i=>{let t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)};function d0(i){let{stage:t,room:e,glow:n,sparks:s,hud:r,options:o}=i,{scene:a,canvas:c,camera:l}=t,h=e.lights.forge,d=new Se,u=new F,f=new F,p=jr.half*nr,v=new F(ke.x,ke.top+p,ke.z),m=new Fe;m.position.copy(v),m.visible=!1;let g=Kr(),_=new qt(Qp(),g);_.scale.setScalar(nr),_.castShadow=!0,mn(_);let S=n.halo(_),y=new Nn(rm(),oe.flat,ld),E=new Nn(Vu(),oe.flat,cd);for(let Y of[y,E])Y.boundingSphere=new ei(new F,1.2),Y.renderOrder=2;m.add(_,y,E),a.add(m);let b=n.source({size:1.9}),x=new Fe,M=new qt(sm(),oe.paint);M.castShadow=!0,x.add(M),x.visible=!1,a.add(x);let R=new F(ke.x+.62+is.reach,ke.top+.42+is.drop,ke.z+.12),T=new F,I=new F,D=!1,z="idle",C=null,G=[],W=[],B=0,et=0,H=0,Q=!1,ot=!1,$=-1,Ct=null,j=0,Mt=-1,bt="",zt=(Y,L)=>L.set(Bc[Y.spot][0]*nr,p+.006,Bc[Y.spot][1]*nr),ut=Y=>!Y.kind&&B>=Y.at-Ve.approach;function At(Y){G=[];let L=mS;for(let Z=0;Z<Y;Z+=1){let J=0;do J=Math.floor(Math.random()*Bc.length);while(G.slice(-3).some(nt=>nt.spot===J));G.push({spot:J,at:L,kind:null,shown:1}),L+=Ve.gap+(Math.random()-.5)*.24}}function ee(Y,L){Y.kind=L,Y.shown=L==="miss"?.8:L==="weak"?.5:0,W.push(L),r.pip(G.indexOf(Y),L)}function Zt(Y,L,Z){if(!D||z!=="work"||$>=0)return;let J=Di(C),nt=null;Z&&(nt=Nm(B-Z.at,J,o.heavy?Ve.heavy:1),ee(Z,nt)),T.copy(x.position),I.set(v.x+Y+is.reach,v.y+p+is.drop,v.z+L),$=0,Ct={kind:nt,x:Y,z:L,warmth:J}}function Lt(){let{kind:Y,x:L,z:Z,warmth:J}=Ct;if(Ct=null,u.set(v.x+L,v.y+p+.03,v.z+Z),!Y){i.sound.play("clang",{kind:"miss"}),s.emit(u,2,{heat:.2+J*.3,speed:1.2}),j=Math.max(j,.25);return}let nt=J<Ve.cold;i.sound.play("clang",{kind:Y,level:J});let st={perfect:26,good:14,weak:6,miss:2}[Y];s.emit(u,Math.round(st*(.4+J*.6)),{heat:.3+J*.6,speed:Y==="perfect"?3:2.2,lift:1.5}),j={perfect:1,good:.75,weak:.4,miss:.25}[Y],t.shake({perfect:.6,good:.38,weak:.2,miss:.1}[Y]),Y==="perfect"&&t.hitstop(),r.say(nt?`${so[Y].label}. Too cold to shape: reheat it.`:`${so[Y].label}.`)}function Yt(Y,L){let Z=null,J=Ve.hitRadius;for(let nt of G){if(!ut(nt))continue;zt(nt,u);let st=Math.hypot(u.x-Y,u.z-L);st<J&&(Z=nt,J=st)}return Z}function it(){let Y=null;for(let L of G)ut(L)&&(!Y||Math.abs(B-L.at)<Math.abs(B-Y.at))&&(Y=L);return Y}function vt(){!D||z!=="work"||(z="reheat",H=0,Q=!1,et+=1,r.reheat({busy:!0}),i.sound.play("whoosh"),r.say("Back in the fire. A reheat costs time."))}function tt(){z="done";let Y=Um(W),L=ln(Y);C.passport.strength=Y;let J=[`${W.filter(nt=>nt==="perfect"||nt==="good").length} of ${G.length} flaws closed clean.`];et&&J.push(et===1?"One reheat.":`${et} reheats.`),J.push(`${Rs(C.seconds)} on the clock.`),r.hideHammer(),i.sound.play("verdict",{tier:L.id}),r.say(`${L.label} forging.`),t.setShot(pS),i.finish({title:`${L.label} forging`,line:J.join(" ")})}return c.addEventListener("pointerdown",Y=>{if(!D||z!=="work"||Y.button!==0)return;let L=c.getBoundingClientRect();if(f.set((Y.clientX-L.left)/L.width*2-1,1-(Y.clientY-L.top)/L.height*2,.5).unproject(l).sub(l.position),f.y>=-1e-4)return;let Z=(v.y+p-l.position.y)/f.y,J=l.position.x+f.x*Z-v.x,nt=l.position.z+f.z*Z-v.z;Zt(J,nt,Yt(J,nt))}),t.debug&&(t.debug.hammer={live(){let Y=c.getBoundingClientRect();return G.filter(ut).map(L=>(zt(L,u).add(v).project(l),{x:Y.left+(u.x+1)/2*Y.width,y:Y.top+(1-u.y)/2*Y.height,due:L.at-B}))},state:()=>({phase:z,clock:B,results:[...W],warmth:C?Di(C):0,flaws:G.length})}),{shot:u0,enter(Y){D=!0,C=Y,z="work",io(C,Ve.carry),W=[],B=0,et=0,$=-1,Ct=null,j=0,Mt=-1,bt="",ot=!1,At(Math.min(ld,Dm(C.passport))),m.visible=!0,m.position.copy(v),x.visible=!0,x.position.copy(R),x.rotation.z=hd*.6,h.decay=Le.decay,h.distance=Le.reach,r.showHammer(G.length,{onReheat:vt,onStrike(){let L=it();L&&(zt(L,u),Zt(u.x,u.z,L))}}),o.thermometer&&r.showThermometer(Ve.cold),r.say("Tap each flaw as its ring closes on it.")},leave(){D=!1,z="idle",m.visible=!1,x.visible=!1,b.level=0,b.update()},update(Y,L,Z,J){if(!J)return;let nt=Di(C);if(z==="work"){B+=Y,C.seconds+=Y,io(C,Ve.cool*Y),nt=Di(C);let Nt=nt<Ve.cold;Nt!==ot&&(ot=Nt,r.reheat({urgent:Nt}),Nt&&r.say("Too cold to shape. Reheat it."));let St=Ku(nt,o.heavy?Ve.heavy:1)*Ve.weak;for(let ft of G)!ft.kind&&B>ft.at+St&&ee(ft,"miss");Mt<0&&$<0&&G.every(ft=>ft.kind)&&(Mt=.55)}else if(z==="reheat"){H+=Y,C.seconds+=Y;let Nt=Ve.reheatSeconds;!Q&&H>=Nt/2&&(Q=!0,Wc(C,Ve.reheatTo));let St=Math.min(h0(H/.55),h0((Nt-H)/.55));if(Z?(m.visible=H<.1||H>Nt-.1,m.position.copy(v)):m.position.set(v.x-St*3.6,v.y+St*.35,v.z),H>=Nt){z="work",m.visible=!0,m.position.copy(v),ot=!1;let ft=G.filter(jt=>!jt.kind);if(ft.length){let jt=Math.max(0,B+.9-ft[0].at);for(let Pt of ft)Pt.at+=jt}r.reheat({}),i.sound.play("puff",{level:.9}),r.say("Hot again. Tap each flaw as its ring closes on it."),u.copy(v).y+=p,s.emit(u,10,{heat:.8,speed:1.6})}nt=Di(C)}if(Mt>=0&&(Mt-=Y,Mt<0&&z==="work"&&tt()),$>=0){let Nt=$;if($+=Y,$<nh){let St=$/nh;x.position.lerpVectors(T,I,St),x.rotation.z=hd*(1-St*St)}else x.position.copy(I),x.rotation.z=0,Nt<nh&&Ct&&Lt(),$>nh+.09&&($=-1)}else x.position.lerp(R,Math.min(1,Y*9)),x.rotation.z+=(hd*.6-x.rotation.z)*Math.min(1,Y*9);j=Math.max(0,j-Y*6);let st=Z?0:j*j;_.scale.set(nr*(1+st*.07),nr*(1-st*.3),nr*(1+st*.07)),_.position.y=-p*st*.3;let yt=0,U=z==="work";for(let Nt=0;Nt<ld;Nt+=1){let St=G[Nt],ft=St&&B>=St.at-Ve.approach?St.shown:0;if(ft>0&&zt(St,u),d.makeScale(ft,ft,ft),d.setPosition(u.x,u.y,u.z),y.setMatrixAt(Nt,d),St&&U&&ut(St)&&yt<cd){let jt=(St.at-B)/Ve.approach,Pt=jt>0?1+jt*1.7:Math.max(.6,1+jt*1.2);d.makeScale(Pt,1,Pt),d.setPosition(u.x,u.y+.004,u.z),E.setMatrixAt(yt,d),yt+=1}}for(d.makeScale(0,0,0);yt<cd;yt+=1)E.setMatrixAt(yt,d);y.instanceMatrix.needsUpdate=!0,E.instanceMatrix.needsUpdate=!0,Ip(g,nt),S.copy(g.emissive).multiplyScalar(Zn.halo),h.position.set(m.position.x-.1,m.position.y+.5,m.position.z+.55),h.intensity=Le.anvil.base+nt*Le.anvil.warm,Qe(Le.cool+nt*(Le.hot-Le.cool),h.color),b.position.set(m.position.x,m.position.y+.1,m.position.z+.3),b.level=nt*.8,Qe(Zn.ironFrom+nt*Zn.ironSpan,b.color),b.update();let ne=Rs(C.seconds);ne!==bt&&(bt=ne,r.clock(ne)),o.thermometer&&z!=="done"&&r.warmth(nt)}}}var p0=.58,f0=Bn.radius*p0,ud=Ge.axle+Ge.r,gS=(Bn.to-Bn.from)/2,m0={target:[Ge.x+.22,1.5,Ge.z],frameW:2.6,frameH:3,elev:.14,yaw:.1,tall:{target:[Ge.x+.14,1.5,Ge.z],frameW:2.15,frameH:3,elev:.14,yaw:.08}},xS={...m0,target:[Ge.x+.1,1.5,Ge.z],frameW:2.2,frameH:3.2,tall:{target:[Ge.x+.05,1.5,Ge.z],frameW:2.3,frameH:3,elev:.14,yaw:.08}};function g0(i){let{stage:t,room:e,glow:n,sparks:s,hud:r,options:o}=i,{scene:a,canvas:c}=t,l=e.lights.forge,h=new Jt(Dc.raw),d=new Jt(Dc.dull),u=new Jt(Dc.keen),f=new Jt,p=new F,v=new qt(lm(),oe.paint);v.position.set(Ge.x,Ge.axle,Ge.z),v.castShadow=!0,v.receiveShadow=!0,a.add(v);let m=new Fe;m.position.set(Ge.x,ud,Ge.z),m.visible=!1;let g=new qt(om(),oe.paint);g.scale.setScalar(p0),g.position.y=f0,g.castShadow=!0,mn(g);let _=new qt(am($e.cells),oe.flat);g.add(_),m.add(g),a.add(m);let S=_.geometry.attributes.color,y=n.source({size:.9}),E=new F(Ge.x+.03,ud+.015,Ge.z+Ge.thick/2),b=!1,x="idle",M=null,R=null,T=.5,I=.5,D=!1,z=!1,C=null,G=0,W=0,B="",et=0,H=!1,Q=-1,ot=-1,$=()=>Math.min(c.clientWidth*.7,440),Ct=()=>Math.min(c.clientHeight*.45,300),j=ut=>Math.max(0,Math.min(1,ut));function Mt(ut){let At=R?R.good[ut]+R.bad[ut]:0;f.copy(h),At>0&&f.lerp(d.clone().lerp(u,Xc(R,ut)),Math.min(1,At));for(let ee=ut*6;ee<ut*6+6;ee+=1)S.setXYZ(ee,f.r,f.g,f.b);S.needsUpdate=!0}function bt(){x="done",D=!1,C=null;let ut=td(R),At=ln(ut);M.passport.edge=ut;let ee=R.good.filter((Zt,Lt)=>Xc(R,Lt)>=.65).length;r.hideGrind(),i.sound.hold("grind",0),i.sound.play("verdict",{tier:At.id}),r.chip("",""),r.say(`${At.label} edge.`),t.setShot(xS),s.emit(E,At.id==="perfect"?30:12,{heat:.8,speed:2.2,lift:1.4}),At.id==="perfect"&&t.hitstop(),i.finish({title:`${At.label} edge`,line:`${ee} of ${$e.cells} lengths of the edge cut true. ${Rs(M.seconds)} on the clock.`})}c.addEventListener("pointerdown",ut=>{!b||x!=="grind"||ut.button!==0||(c.setPointerCapture(ut.pointerId),C={id:ut.pointerId,x:ut.clientX,y:ut.clientY,along:T,lean:I},D=!0,H=!0)}),c.addEventListener("pointermove",ut=>{if(!C||ut.pointerId!==C.id)return;let At=C.along+(ut.clientX-C.x)/$(),ee=C.lean-(ut.clientY-C.y)/Ct();T=j(At),I=j(ee),C.x+=(At-T)*$(),C.y-=(ee-I)*Ct()});let zt=ut=>{!C||ut.pointerId!==void 0&&ut.pointerId!==C.id||(C=null,D=!1)};for(let ut of["pointerup","pointercancel","lostpointercapture"])c.addEventListener(ut,zt);return window.addEventListener("blur",zt),t.debug&&(t.debug.grind={reachPx:$,leanPx:Ct,state:()=>({phase:x,along:T,lean:I,want:R?xa(R,T):.5,cells:R?R.good.map((ut,At)=>ut+R.bad[At]):[],score:R?td(R):0}),trueAt:ut=>R?xa(R,ut):.5}),{shot:m0,enter(ut){b=!0,M=ut,x="grind",R=Fm(M),T=.5,I=.5,D=!1,z=!1,C=null,G=0,W=0,B="",et=0,H=!1,Q=-1,ot=-1;for(let At=0;At<$e.cells;At+=1)Mt(At);m.visible=!0,l.decay=Le.decay,l.distance=Le.reach,l.position.set(E.x+.35,E.y+.25,E.z+.6),r.showGrind($e.cells,{onNudge(At,ee){T=j(T+At*.012),I=j(I+ee*.012),H=!0},onHold(At){z=At,At&&(H=!0)}}),o.guide&&r.showLean(),r.say("Drag along the crown to grind its edge. Drag up or down until the sparks fly level.")},leave(){b=!1,x="idle",i.sound.hold("grind",0),m.visible=!1,y.level=0,y.update()},update(ut,At,ee,Zt){if(!Zt)return;let Lt=x==="grind"&&(D||z),Yt=0,it=0,vt=0;if(G+=((Lt?1:0)-G)*Math.min(1,ut*16),x==="grind"){if(H&&(M.seconds+=ut),it=Qu(R,T,I),Lt&&G>.7){let st=km(R,{along:T,lean:I,dt:ut});Yt=st.off,vt=st.quality,Yt>0&&(Mt(st.cell),r.cell(st.cell,R.good[st.cell]+R.bad[st.cell],Xc(R,st.cell)));let yt=ju(R,st.cell)&&Yt===0?"done":Bm(it);yt!==B&&(B=yt,yt==="done"?r.chip("check","This length is done"):r.chip(yt==="level"?"level":yt==="high"?"up":"down",`Sparks ${yt}`))}else B&&(B="",r.chip("",""));let nt=_a(T);nt!==ot&&(ot=nt,r.cellOn(nt)),o.guide&&r.lean(xa(R,T),I),zm(R)&&bt()}et+=((Yt>0?1:0)-et)*Math.min(1,ut*10);let tt=Math.min(1,Math.abs(it)/($e.level*4));if(i.sound.hold("grind",Lt&&G>.7?Yt>0?1:.3:0,1.3-.6*tt),Lt&&G>.7){let nt=Yt>0?ee?ts.quietRate:ts.rate:ts.doneRate;if(W+=nt*ut,W>=1){let st=Om(it)*ts.turn+ts.rise;s.stream(E,Math.floor(W),{x:Math.cos(st),y:Math.sin(st),z:.12,speed:Yt>0?ts.speed:ts.speed*.45,heat:Yt>0?.5+vt*.45:.28}),W%=1}Yt>0&&_a(T)!==Q&&(Q=_a(T))}let Y=(.5-T)*2*gS,L=Math.min(1,ut*(x==="done"?4:20));g.rotation.z+=((x==="done"?0:Y)-g.rotation.z)*L,m.rotation.x+=((x==="done"?0:(I-.5)*.7)-m.rotation.x)*L;let Z=x==="done"?.34:(1-G)*.07,J=Yt>0&&!ee?Math.sin(At*71)*.0035:0;m.position.y+=(ud+Z-m.position.y)*Math.min(1,ut*(x==="done"?3:30)),g.position.y=f0+J,ee||(v.rotation.z-=ut*ts.spin),l.intensity=et*Le.grind.cut*(ee?1:.85+Math.sin(At*37)*.15),Qe(Le.grind.heat,l.color),p.copy(E),y.position.set(p.x+.1,p.y+.03,p.z+.1),y.level=et*.55,Qe(.55,y.color),y.update()}}}var _S=.8,x0=.5,_0={target:[.2,1.58,0],frameW:3.1,frameH:3.25,elev:.2,tall:{target:[.14,1.6,0],frameW:2.3,frameH:3.9,elev:.18}},yS={..._0,target:[.2,1.12,0],frameH:4,tall:{target:[.14,1,0],frameW:2.3,frameH:3.9,elev:.18}};function y0(i){let{stage:t,room:e,hud:n,options:s}=i,{scene:r,canvas:o,camera:a}=t,c=e.lights.forge,l=new F,h=new Fe;h.position.set(0,_i+.1,0),h.scale.setScalar(_S),h.visible=!1;let d=new qt(tr({bands:!1}),oe.paint);d.castShadow=!0,d.receiveShadow=!0,d.rotation.set(-.06,x0,0),mn(d),h.add(d);let u={};for(let B of bn){u[B.id]={};for(let et of B.options){let H=eo(B.id,et.id);H.computeBoundingBox();let Q=new qt(H,oe.paint);Q.castShadow=!0,Q.visible=!1,Q.userData.middle=H.boundingBox.getCenter(new F),(B.id==="grip"||B.id==="paint"?d:h).add(Q),u[B.id][et.id]=Q}}let f=new qt(ma(),oe.mark);f.renderOrder=5,f.visible=!1,h.add(f),r.add(h);let p=!1,v="idle",m=null,g=null,_={},S="grip",y=0,E=1,b=0,x=0,M=null,R="";function T(B,et){return et.set(...Qs.spots[B]),(B==="grip"||B==="paint")&&et.applyEuler(d.rotation),et}function I(B){S=B,n.slot(B,_[B])}function D(B,et){if(!p||v!=="rig")return!1;for(let ot of Object.values(u[B]))ot.visible=!1;let H=u[B][et];H.visible=!0,_[B]=et,M={mesh:H,t:0},t.shake(.14),i.sound.play("fit"),n.fitted(B,et),n.say("Fitted. Drag another on to change it.");let Q=bn.find(ot=>!_[ot.id]);return Q?I(Q.id):(n.slot(S,_[S]),n.say("All four are on. Hand it over when it matches the order.")),n.ready(ed(_)),!0}function z(B,et,H,Q){if(!p||v!=="rig")return!1;let ot=o.getBoundingClientRect();h.localToWorld(T(B,l)).project(a);let $=ot.left+(l.x+1)/2*ot.width,Ct=ot.top+(1-l.y)/2*ot.height,j=Math.max(70,ot.width*.2);return Math.hypot(H-$,Q-Ct)>j?(n.say("Drop it on the ring to fit it."),i.sound.play("nope"),!1):D(B,et)}function C(B){y=B,E=B,n.clue(!0)}function G(){!p||v!=="rig"||y>0||s.pinned||(x+=1,m.seconds+=ro.peekCost,C(ro.peekSeconds),i.sound.play("peek"),n.say(`Another look. That is ${ro.peekCost} seconds on the clock.`))}function W(){if(!p||v!=="rig"||!ed(_))return;v="done";let{matches:B,quality:et}=Gm(g,_),H=ln(et);m.passport.fit=et,m.rig={fitted:{..._},clue:{...g},matches:B},f.visible=!1;let Q=[`${B} of ${bn.length} fittings match the order.`];x&&Q.push(x===1?"One more look at it.":`${x} more looks at it.`),Q.push(`${Rs(m.seconds)} on the clock.`),n.hideRig(),i.sound.play("verdict",{tier:H.id}),n.chip("",""),n.say(`${H.label} fit.`),t.setShot(yS),H.id==="perfect"&&t.hitstop(),i.finish({title:`${H.label} fit`,line:Q.join(" "),detail:n.rigResult(g,_)})}return t.debug&&(t.debug.rig={state:()=>({phase:v,slot:S,clue:{...g},fitted:{..._},showing:y}),spot(B){let et=o.getBoundingClientRect();return h.localToWorld(T(B,l)).project(a),{x:et.left+(l.x+1)/2*et.width,y:et.top+(1-l.y)/2*et.height}}}),{shot:_0,enter(B){p=!0,m=B,v="rig",g=Hm(),_={},x=0,M=null,R="";for(let et of Object.values(u))for(let H of Object.values(et))H.visible=!1;h.visible=!0,c.position.set(...Ee.forgePosition),c.decay=2,c.distance=Ee.forgeReach,c.color.setHex(Ee.forge),c.intensity=Ee.forgeIntensity,n.showRig({clue:g,pinned:s.pinned,peekCost:ro.peekCost,on:{drop:z,fit:D,slot:I,peek:G,done:W}}),I("grip"),n.ready(!1),b=t.reduced?.1:.9,y=0,n.clue(s.pinned),n.say("Look at the order. Then drag each fitting onto the anchor to match it.")},leave(){p=!1,v="idle",h.visible=!1},update(B,et,H,Q){if(!Q)return;if(v==="rig"){m.seconds+=B,b>0?(b-=B,b<=0&&!s.pinned&&C(ro.clueSeconds)):y>0&&(y-=B,n.clueLeft(Math.max(0,y/E)),y<=0&&(n.clue(!1),n.say("Drag each fitting onto the anchor to match the order.")));let $=Rs(m.seconds);$!==R&&(R=$,n.chip("clock",$))}let ot=H?0:Math.sin(et*.6)*(v==="done"?.3:.07);if(d.rotation.y=x0+ot,c.intensity=Ee.forgeIntensity*(H?1:1+Math.sin(et*9.1)*.06),M){M.t+=B*4.5;let $=Math.min(1,M.t),Ct=H?1:$<.6?.55+$/.6*.6:1.15-($-.6)/.4*.15,{mesh:j}=M;j.scale.setScalar(Ct),j.position.copy(j.userData.middle).multiplyScalar(1-Ct),$>=1&&(M=null)}f.visible=v==="rig",f.visible&&(T(S,f.position),f.quaternion.copy(a.quaternion),f.scale.setScalar(1.7*(H?1:1+Math.sin(et*5)*.1)))}}}var sr=Oe.at,fn=Oe.waterline,cs=-.35,hs=6,v0=6.5,dd=hs+.88,M0=-.2,ao=cs+.82,S0=.3,as=.8*S0,lo=.6,ir=-3.1,Kn=36,Ma=5,Cs=5.4,ls=56,ih=64,Is=Ue.ringAt+Ue.approach,vS=Object.fromEntries(no.map(i=>[i.id,i.label])),b0={target:[sr,1.8,0],frameW:6.2,frameH:4.7,elev:.1,tall:{target:[sr-.02,1.7,0],frameW:2.6,frameH:5,elev:.08}},MS={...b0,target:[sr,1.3,0],tall:{target:[sr-.02,1.2,0],frameW:2.6,frameH:5,elev:.08}},wn=i=>{let t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)},SS=i=>{let t=Math.max(0,Math.min(1,i));return t*t},Ni=(i,t,e)=>i+(t-i)*e,bS=new F(0,1,0);function w0(i){let{stage:t,room:e,glow:n,hud:s,options:r}=i,{scene:o,canvas:a,camera:c}=t,{lights:l}=e,h=1,d=Nc.shifting,u=new Fe;u.position.x=sr,u.visible=!1,o.add(u);let f=new Fe,p=new Fe;u.add(f,p),u.add(new qt(fm({width:26,waterline:fn,top:9,floor:-2.6,z:ir-.15,sky:Oe.sky,deep:Oe.deep}),oe.flat));let v=new qt(Te(pm(30,5,ir-.05,Oe.cloud)),oe.flat);v.position.x=3,f.add(v);let m=new qt(new si(26,7).translate(0,fn+3.3,ir-.1),Pc(Oe.flash,0,{additive:!0}));m.visible=!1,u.add(m);let g=dm(fn+1.08),_=rs(dd)-.08,S=new qt(Te([...um(-7.2,22,{front:lo,back:ir,colors:Oe}),...an(g.parts,{x:dd,y:_,z:M0})]),oe.paint);p.add(S);let y=[];for(let[N,O]of[[2.4,1],[4.3,.7],[8.9,1.1],[10.4,.8],[15.5,.9]])y.push(...an(gm(Oe.far,O),{x:N,y:fn-.08,z:ir+.12}));p.add(new qt(Te(y),oe.flat));let E=mm(Oe.far),b=new Fe,x=new qt(E.window,oe.flat);n.mark(x),b.add(new qt(Te(E.dark),oe.flat),x),b.scale.setScalar(.85),b.position.set(0,fn-.1,ir+.2),p.add(b);let M=Kn*Ma*6+Kn*6,R=new Float32Array(M*3),T=new Float32Array(M*3),I=new Ne;I.setAttribute("position",new Ye(R,3)),I.setAttribute("color",new Ye(T,3));let D=new qt(I,oe.flat);D.frustumCulled=!1;let z=new Float32Array(Kn*6*3),C=new Ne;C.setAttribute("position",new Ye(z,3));let G=new qt(C,Pc(Oe.glass.color,Oe.glass.opacity));G.frustumCulled=!1,G.renderOrder=2,u.add(D,G);let W=Oe.sea.map(N=>new Jt(N)),B=new Jt(Oe.foam),et=new Float32Array((Kn+1)*(Ma+1)),H=new Jt,Q=new Fe,ot=hm(),$=new qt(Te(ot.lit),oe.paint),Ct=new qt(void 0,oe.paint);Ct.position.set(...Cn.helm),$.castShadow=!0,$.receiveShadow=!0,mn($);let j=new qt(Te(ot.flat),oe.flat);n.mark(j);let Mt=new qt(Te(zc({coat:mt.seafoam,hat:mt.coral})),oe.paint);Mt.position.set(...Cn.hand),Mt.castShadow=!0,Q.add($,j,Mt,Ct),u.add(Q);let bt=n.source({size:.9});bt.color.setHex(Oe.lantern.color),bt.level=0,bt.update();let zt=new Fe,ut=new qt(Te([...zc({coat:mt.steel,hat:mt.coral,arms:!1}),js(mt.steel).rotateZ(-.25).translate(-.11,.3,0)]),oe.paint),At=new qt(js(mt.steel),oe.paint);At.position.set(.11,.3,0),zt.add(ut,At),u.add(zt);let ee=new F(0,_+g.perch+.02,M0+.03),Zt=new Fe;Zt.scale.setScalar(S0),u.add(Zt);let Lt=new Map,Yt=(N,O)=>(Lt.has(N)||Lt.set(N,O()),Lt.get(N)),it=N=>{let O=new qt(Yt(`anchor${N}`,()=>N?Wu(tr({bands:!1})):tr({bands:!1})),oe.paint);O.position.y=-1,O.rotation.y=.35,O.castShadow=!0,mn(O);let K={grip:new qt(void 0,oe.paint),paint:new qt(void 0,oe.paint)};return O.add(K.grip,K.paint),Zt.add(O),{mesh:O,fittings:K,bent:N}},vt=[it(!1),it(!0)],tt=new qt(void 0,oe.paint);tt.scale.setScalar(.42),u.add(tt);let Y=new qt(void 0,oe.paint),L=new qt(Xu("line"),oe.paint);u.add(Y,L);let Z=new qt(ma(),oe.mark),J=new qt(ma(),oe.mark);Z.renderOrder=5,J.renderOrder=5,u.add(Z,J);let nt=new Nn(xm(),oe.ember,ls);nt.instanceMatrix.setUsage($r),nt.frustumCulled=!1,u.add(nt);let st={spot:new Float32Array(ls*3),speed:new Float32Array(ls*3),life:new Float32Array(ls),span:new Float32Array(ls),size:new Float32Array(ls),pull:new Float32Array(ls),next:0},yt={bubble:{hex:Oe.bubble,pull:1.5,size:.028,life:1.5,push:.25},puff:{hex:Oe.puff,pull:-.9,size:.04,life:.9,push:.75},spray:{hex:Oe.spray,pull:-6,size:.03,life:.7,push:1.7},flake:{hex:Oe.flake,pull:-1.1,size:.03,life:1.3,push:.5},shine:{hex:Oe.shine,pull:.4,size:.026,life:.7,push:.8}};for(let N of Object.values(yt))N.color=new Jt(N.hex);let U=new Nn(_m(),Pc(Oe.rain,.42),ih);U.instanceMatrix.setUsage($r),U.frustumCulled=!1,u.add(U);let ne=Array.from({length:ih},(N,O)=>({x:-Cs+O*.618%1*Cs*2,y:fn+O*.377%1*4.4,z:-2.4+O*.271%1*3.2})),Nt=new sn,St=new F,ft=new F,jt=new F,Pt=!1,Qt="idle",P=null,w=0,q=-2,xt=0,pt=null,It=null,Bt=[],rt=0,dt=0,Ft=1,k=0,gt=0,ht=0,wt=0,Ut=0,kt=!1,ie=!1,pe=!1,Tt=0,te=!1,xe=!1,Ht=null,Ie=0,Be=0,En=0,rr=-1,Ps=-1,Ls=0,Pn=!1,or=new Set,nn=N=>or.has(N)?!1:(or.add(N),!0),ge={x:0,y:0,turn:0};function Ds(N,O){let K=N+rt,lt=Ft*(.085*Math.sin(1.7*K-1.9*ht+.55*O)+.045*Math.sin(3.3*K+1.4*ht-.8*O+1.3));if(k>0){let ct=(N-gt)/.95;lt+=k*Math.exp(-ct*ct)}return lt}function Sa(){let N=Cs*2/Kn,O=(lo-ir)/Ma;for(let _t=0;_t<=Ma;_t+=1)for(let Dt=0;Dt<=Kn;Dt+=1)et[_t*(Kn+1)+Dt]=fn+Ds(-Cs+Dt*N,lo-_t*O);let K=0,lt=(_t,Dt,Xt)=>{R[K*3]=_t,R[K*3+1]=Dt,R[K*3+2]=Xt,T[K*3]=H.r,T[K*3+1]=H.g,T[K*3+2]=H.b,K+=1},ct=(_t,Dt,Xt)=>{Dt>fn+.1*Ft+k*.72?H.copy(B).lerp(W[2],.25):H.copy(W[_t>.05?2:_t<-.06?0:1]),H.lerp(W[0],Xt*.11)};for(let _t=0;_t<Ma;_t+=1){let Dt=lo-_t*O,Xt=Dt-O;for(let se=0;se<Kn;se+=1){let Gt=-Cs+se*N,re=Gt+N,Ae=et[_t*(Kn+1)+se],Re=et[_t*(Kn+1)+se+1],$t=et[(_t+1)*(Kn+1)+se+1],_e=et[(_t+1)*(Kn+1)+se];ct((Re-Ae)/N,Math.max(Ae,Re,$t),_t),lt(Gt,Ae,Dt),lt(re,Re,Dt),lt(re,$t,Xt),ct(($t-_e)/N,Math.max(Ae,$t,_e),_t),lt(Gt,Ae,Dt),lt(re,$t,Xt),lt(Gt,_e,Xt)}}H.copy(B);for(let _t=0;_t<Kn;_t+=1){let Dt=-Cs+_t*N,Xt=Dt+N,se=et[_t],Gt=et[_t+1],re=lo+.03;lt(Dt,se-.045,re),lt(Xt,Gt-.045,re),lt(Xt,Gt,re),lt(Dt,se-.045,re),lt(Xt,Gt,re),lt(Dt,se,re);let Ae=_t*18,Re=-1.6,$t=[Dt,Re,Xt,Re,Xt,Gt,Dt,Re,Xt,Gt,Dt,se];for(let _e=0;_e<6;_e+=1)z[Ae+_e*3]=$t[_e*2],z[Ae+_e*3+1]=$t[_e*2+1],z[Ae+_e*3+2]=lo+.02}I.attributes.position.needsUpdate=!0,I.attributes.color.needsUpdate=!0,C.attributes.position.needsUpdate=!0}function cn(N,O,K,lt,ct,{vx:_t=0,vy:Dt=0}={}){let Xt=yt[N],se=Pn?Math.ceil(ct/3):ct;for(let Gt=0;Gt<se;Gt+=1){let re=st.next;st.next=(st.next+1)%ls,st.spot.set([O+(Math.random()-.5)*.1,K+(Math.random()-.5)*.06,lt+(Math.random()-.5)*.12],re*3),st.speed.set([_t+(Math.random()-.5)*Xt.push,Dt+(Math.random()-.2)*Xt.push,(Math.random()-.5)*Xt.push*.4],re*3),st.span[re]=Xt.life*(.6+Math.random()*.6),st.life[re]=st.span[re],st.size[re]=Xt.size*(.7+Math.random()*.6),st.pull[re]=Xt.pull,nt.setColorAt(re,Xt.color)}nt.instanceColor&&(nt.instanceColor.needsUpdate=!0)}function ba(N){for(let O=0;O<ls;O+=1){if(st.life[O]>0){st.life[O]-=N;let ct=O*3;st.speed[ct+1]+=st.pull[O]*N;let _t=Math.max(0,1-1.4*N);st.speed[ct]*=_t,st.speed[ct+1]*=st.pull[O]>0||st.pull[O]<-3?1:_t,st.spot[ct]+=st.speed[ct]*N,st.spot[ct+1]+=st.speed[ct+1]*N,st.spot[ct+2]+=st.speed[ct+2]*N,st.pull[O]>1&&st.spot[ct+1]>fn-.03&&(st.life[O]=0)}let lt=st.life[O]>0?st.size[O]*Math.min(1,st.life[O]/st.span[O]*3):0;Nt.position.set(st.spot[O*3],st.spot[O*3+1],st.spot[O*3+2]),Nt.rotation.set(0,0,0),Nt.scale.setScalar(lt),Nt.updateMatrix(),nt.setMatrixAt(O,Nt.matrix)}nt.instanceMatrix.needsUpdate=!0}function wa(N){let O=Pn?22:ih;for(let K=0;K<ih;K+=1){let lt=ne[K];Pn||(lt.y-=8.5*d.gust*N,lt.x-=2.6*d.gust*d.gust*N,lt.y<fn-.1&&(lt.y+=4.5,lt.x+=1.4),lt.x<-Cs&&(lt.x+=Cs*2)),Nt.position.set(lt.x,lt.y,lt.z),Nt.rotation.set(0,0,-.3*d.gust),Nt.scale.setScalar(K<O?1:0),Nt.updateMatrix(),U.setMatrixAt(K,Nt.matrix)}U.instanceMatrix.needsUpdate=!0}let zn=(N,O)=>O.set(...N).applyMatrix4(Q.matrix);function Ea(N,O,K){jt.subVectors(K,O);let lt=jt.length();N.position.copy(O),N.scale.set(1,Math.max(.001,lt),1),N.quaternion.setFromUnitVectors(bS,jt.divideScalar(lt||1))}function ar(N,O,K){ge.x=N+Math.sin(K)*as,ge.y=O-Math.cos(K)*as,ge.turn=K}function vi(N,O,K){ge.x=N,ge.y=O,ge.turn=K}let uo=()=>{zn(Cn.bow,St),vi(St.x,St.y+.02,1.3+Q.rotation.z)},Ns=N=>rs(N)+.2;function ah(N){let O=N.rig&&N.rig.fitted||{};for(let K of vt)for(let lt of["grip","paint"]){let ct=O[lt];K.fittings[lt].visible=!!ct,ct&&(K.fittings[lt].geometry=Yt(`${lt}:${ct}:${K.bent}`,()=>K.bent?Wu(eo(lt,ct)):eo(lt,ct)))}tt.visible=!!O.float,O.float&&(tt.geometry=Yt(`float:${O.float}`,()=>eo("float",O.float).center())),Y.geometry=Yt(`rope:${O.rope}`,()=>Xu(O.rope))}function lr(){if(!Pt||Qt!=="run"||q<0||q>=kn.length||pt||It||xt<Ue.ringAt)return;let N=Wm(xt-Is,h);pt={at:xt,grade:N},Ls=1,i.sound.play("boost",{grade:N}),N==="perfect"?s.chip("star","Perfect tap"):N==="good"?s.chip("check","Good tap"):s.chip("dash",xt<Is?"Too early":"Too late")}function A(N){let O=kn[q],K=Xm(P.passport[O.stat],N);Bt[q]={...K,stat:O.stat},It={at:xt,...K},s.say(O[K.level]),s.stormPip(q,K,O[K.level]),pt||s.chip("dash","No tap"),N==="perfect"&&t.hitstop()}function V(){Qt="done";let N=qm(Bt),O=ln(N.quality);P.storm={...N,outcomes:Bt};let K=Math.round(N.seconds-nd()),lt=K>0?` and cost the crew ${K} seconds`:"",ct=N.troubles===0?"The gear never faltered.":`${N.troubles===1?"One thing":`${N.troubles} things`} gave trouble${lt}.`;s.hideStorm(),i.sound.play("verdict",{tier:O.id}),s.chip("",""),s.say(`${O.label} rescue.`),t.setShot(MS);let _t=i.settle(P,N.quality);i.finish({title:`${O.label} rescue`,line:`The sailor is safe aboard. ${ct}`,detail:s.payResult(Bt,_t),stamps:!1,note:`${_t.gold} gold in the purse.`,paid:!0})}a.parentElement.addEventListener("pointerdown",N=>{Pt&&N.button===0&&!N.target.closest("button, a")&&lr()}),t.debug&&(t.debug.storm={boost:lr,state:()=>({phase:Qt,beat:q,time:xt,closesIn:Is-xt,ring:Z.visible,tapped:pt?pt.grade:null,outcomes:Bt.map(N=>N&&`${N.stat}:${N.level}:${N.grade}`),scroll:rt,aboard:te,bent:pe})});function at(N,O){let K=It?It.level:"",lt=It?xt-It.at:-1,ct=q>=0&&q<kn.length?kn[q].stat:q<0?"out":"home",_t=1,Dt=0,Xt=0;if(k=0,Y.visible=!1,L.visible=!1,ct==="out")rt=-1.2+1.2*wn(xt/Ue.intro);else if(ct==="fit")rt=hs*wn(xt/Ue.beat),_t=1.45,lt>=0&&K==="bad"&&nn("float")&&tt.visible&&(Ht={vx:1.5,vy:2.5},i.sound.play("snap")),lt>=0&&K==="bad"&&nn("grip")&&(vt[0].fittings.grip.visible=!1,vt[1].fittings.grip.visible=!1,cn("spray",ge.x,ge.y+.1,.1,6,{vy:1.5}),i.sound.play("rattle"),t.shake(.4)),lt>=0&&K==="clean"&&nn("tight")&&cn("shine",ge.x,ge.y+.08,.15,5,{vy:.4});else if(ct==="fill")if(rt=hs,lt<0)Dt=-.5;else{nn("drop")&&(wt=rt+ao,Ut=fn+.1,cn("spray",ao,fn,.12,8,{vy:1.6}),i.sound.play("splash"));let $t={clean:1.15,shaky:1.8,bad:2.6}[K];if(lt<$t)for(Be+={clean:0,shaky:7,bad:22}[K]*N;Be>=1;)Be-=1,cn("bubble",ge.x,ge.y+.05,.12,1);else nn("land")&&(kt=!0,i.sound.play("thud"),cn("puff",wt-rt,rs(wt)+.05,.12,8,{vy:.5}),t.shake(.15))}else if(ct==="edge"){let $t={clean:0,shaky:.15,bad:.32}[K]||0,_e={clean:.01,shaky:1.2,bad:2.2}[K]||1,Vt=lt<0?0:$t*wn(lt/_e);if(dt=Vt,rt=hs-dt,lt>=0)if(wt=hs+ao-Vt,lt<_e&&K!=="clean")for(Be+=(K==="bad"?15:8)*N;Be>=1;)Be-=1,cn("puff",wt-rt,rs(wt)+.04,.12,1,{vx:.4,vy:.3});else nn("dig")&&(ie=!0,i.sound.play("bite",{level:K==="clean"?1:.3}),cn("puff",wt-rt,rs(wt)+.05,.12,K==="clean"?12:6,{vy:.6}),t.shake(K==="clean"?.3:.15))}else if(ct==="strength"){rt=hs-dt,_t=1.3,Dt=-.3,lt<0?(k=.42*wn(xt/1.2),gt=cs+3.4*(1-xt/Is)):(k=.42*(1-wn(lt/1.6)),gt=cs-lt*2.1,nn("surge")&&(i.sound.play(K==="clean"?"splash":"strain"),t.shake({clean:.2,shaky:.4,bad:.65}[K]),cn("spray",cs+.6,fn+.3,.2,9,{vx:-.8,vy:1.6})),K==="bad"&&lt>.18&&nn("bend")&&(pe=!0,i.sound.play("snap"),cn("flake",ge.x,ge.y,.12,9,{vy:.5})),K==="bad"&&(Xt=-.14*Math.sin(Math.min(1,lt/.9)*Math.PI)));let $t=lt<0?0:wn((lt-.3)/{clean:1.4,shaky:1.8,bad:2.2}[K]);$t>=1&&(te=!0),zt.userData.cross=$t,L.visible=xt>.5&&!te}else ct==="purity"?(rt=hs-dt,te=!0,Dt=-.3+(Tt<1?.12*Math.sin(O*9):.3),lt>=0&&(K==="clean"&&nn("ring")&&cn("shine",ge.x,ge.y+as,.14,7,{vy:.3}),K==="shaky"&&nn("ring")&&cn("flake",ge.x,ge.y+as,.14,5),K==="bad"&&nn("ring")&&(cn("flake",ge.x,ge.y+as,.14,14,{vy:.4}),t.shake(.5),i.sound.play("snap")))):(rt=hs-dt+v0*wn(xt/Ue.outro),_t=1.2,te=!0,Tt=1,xt>=Ue.outro&&Qt==="run"&&V());Ft+=(_t*d.heave-Ft)*Math.min(1,N*2.2),Ie+=(Dt-Ie)*Math.min(1,N*7);let se=Ds(cs,0),Gt=(Ds(cs+.5,0)-Ds(cs-.5,0))*.8,re=ct==="fit"||ct==="home"?.07:0;Q.position.set(cs+Xt,fn+se-.03,0),Q.rotation.z=Math.atan(Gt)+re,Q.rotation.x=Pn?0:Math.sin(O*1.3)*.03*Ft,Q.updateMatrix(),Mt.rotation.z=Ie;let Ae=$t=>Pn?0:Math.sin(O*31)*$t;if(ct==="out"||ct==="home"||ct==="fit")uo(),ct==="fit"&&(ge.turn+=lt<0?Ae(.03):Ae({clean:.01,shaky:.09,bad:.2}[K]*Math.max(0,1-lt/2.4)));else if(ct==="fill")if(lt<0){let $t=wn(xt/1.1);uo();let _e=ge.x,Vt=ge.y,We=ge.turn;ar(ao,fn+.1+se*.6,Pn?0:Math.sin(O*3.1)*.1),vi(Ni(_e,ge.x,$t),Ni(Vt,ge.y,$t)+Math.sin($t*Math.PI)*.18,Ni(We,ge.turn,$t))}else if(kt){let $t=wn((lt-{clean:1.15,shaky:1.8,bad:2.6}[K])/.45);vi(wt-rt,Ns(wt)+(1-$t)*.04,1.3*$t)}else{let $t={clean:1.15,shaky:1.8,bad:2.6}[K],_e=K==="clean"?SS(lt/$t):wn(lt/$t),Vt={clean:.04,shaky:.2,bad:.5}[K]*Math.sin(lt*8)*(1-_e);ar(wt-rt+Vt*.2,Ni(Ut,Ns(wt)+as,_e),Vt)}else if(ct==="edge"){let $t={clean:.01,shaky:1.2,bad:2.2}[K]||1,_e=0,Vt=1.3;lt>=0&&lt<$t&&(K==="shaky"&&(_e=Math.abs(Math.sin(lt/$t*Math.PI*2))*.1),K==="bad"&&(_e=Math.abs(Math.sin(lt*13))*.035,Vt+=Math.sin(lt*17)*.08));let We=ie?wn((lt-$t)/.25):0;vi(wt-rt,Ns(wt)+_e-We*(K==="bad"?.03:.07),Vt+We*.12)}else if(ct==="strength"){let $t=lt<0?0:{clean:.015,shaky:.1,bad:.05}[K]*Math.max(0,1-lt/1.3);vi(wt-rt,Ns(wt)-.06,1.42+Ae($t))}else if(ct==="purity"){let $t=Ns(wt)-.06,_e=wn((xt-.3)/(Is-.3)),Vt=Ni(wt-rt,ao,_e),We=Ni($t,$t+.75,_e);if(lt<0)vi(Vt,We,Ni(1.42,0,_e));else{let Pe={clean:1.2,shaky:1.9,bad:2.2}[K],Ui=K==="bad"?.35:0,hn=K==="bad"?.4*wn(lt/.3):0,Mi=wn((lt-Ui)/Pe);K==="bad"&&(Mi=Math.floor(Mi*5)/5+wn(Mi*5%1)/5);let Si=Ni(We+as-hn,fn+.1,Mi);if(ar(ao,Si,0),Mi>=1&&(Tt=Math.min(1,Tt+N/.45)),Tt>0){let Fi=ge.x,Ce=ge.y;uo();let Je=wn(Tt);vi(Ni(Fi,ge.x,Je),Ni(Ce,ge.y,Je)+Math.sin(Je*Math.PI)*.16,ge.turn*Je)}}}if(Zt.position.set(ge.x,ge.y,.1),Zt.rotation.z=ge.turn,vt[0].mesh.visible=!pe,vt[1].mesh.visible=pe,(ct==="fill"&&xt>.6||ct==="edge"||ct==="strength"||ct==="purity"&&Tt<1)&&(zn(Cn.line,St),ft.set(ge.x-Math.sin(ge.turn)*as,ge.y+Math.cos(ge.turn)*as,.1),Ea(Y,St,ft),Y.visible=!0),tt.visible)if(Ht)Ht.vy-=7*N,tt.position.x+=Ht.vx*N,tt.position.y+=Ht.vy*N,tt.rotation.z-=9*N,tt.position.y<fn&&(cn("spray",tt.position.x,fn,.15,8,{vy:1.5}),tt.visible=!1,xe=!0,Ht=null);else{zn([.34,.215,.12],tt.position);let $t=ct==="fit"&&lt>=0&&K==="shaky"?Math.abs(Ae(.035))*Math.max(0,1-lt/2):0;tt.position.y+=$t,tt.rotation.z=Q.rotation.z}if(ee.x=dd-rt,zn(Cn.saved,ft),te)zt.position.copy(ft),zt.rotation.z=Q.rotation.z,At.rotation.z=.25;else{let $t=ct==="strength"&&zt.userData.cross||0;zt.position.lerpVectors(ee,ft,$t),zt.position.y-=Math.sin($t*Math.PI)*.12,zt.rotation.z=0,At.rotation.z=$t>0?2.6:2.55+(Pn?0:Math.sin(O*7)*.45)}L.visible&&(zn([Cn.hand[0]+.12,Cn.hand[1]+.34,0],St),jt.set(ee.x,ee.y+.34,ee.z),Ea(L,St,jt.clone())),p.position.x=-rt,f.position.x=-rt*.3,b.position.x=ct==="home"?hs-dt+v0+cs+1:-1.75}return{shot:b0,apart:!0,enter(N){Pt=!0,P=N,Qt="run",w=0,q=-2,xt=0,pt=null,It=null,Bt=[],rt=-1.2,dt=0,Ft=1,k=0,ht=0,wt=0,kt=!1,ie=!1,pe=!1,Tt=0,te=!1,xe=!1,Ht=null,Ie=0,Be=0,En=0,rr=-1,Ps=-1,Ls=0,or.clear(),st.life.fill(0),zt.userData.cross=0,ah(P),h=r.calm?Ue.drilled:1,d=Nc[i.job.forecast.id]||Nc.shifting;let O=Qr[i.job.captain.id];Ct.geometry=Yt(`helm:${i.job.captain.id}`,()=>Te(zc({coat:O.coat,hat:O.hat}))),u.visible=!0,l.sky.intensity=Oe.lights.sky,l.key.intensity=Oe.lights.key,l.forge.color.setHex(Oe.lantern.color),l.forge.decay=Oe.lantern.decay,l.forge.distance=Oe.lantern.reach,s.showStorm(kn.map(K=>({id:K.stat,label:vS[K.stat]})),{onBoost:lr}),s.say("The crew cast off with your anchor at the bow."),i.sound.hold("rain",Math.min(1,.4*d.gust)),i.sound.hold("sea",Math.min(1,.45*d.heave))},leave(){Pt=!1,Qt="idle",u.visible=!1,bt.level=0,bt.update(),l.sky.intensity=Ee.skyIntensity,l.key.intensity=Ee.keyIntensity,l.forge.color.setHex(Ee.forge),l.forge.decay=Ee.forgeDecay,l.forge.distance=Ee.forgeReach},update(N,O,K,lt){if(!lt)return;Pn=K,Qt==="run"&&(w+=N),Pn||(ht+=N);let ct=kn.length,_t;w<Ue.intro?(_t=-1,xt=w):w<Ue.intro+ct*Ue.beat?(_t=Math.floor((w-Ue.intro)/Ue.beat),xt=w-Ue.intro-_t*Ue.beat):(_t=ct,xt=w-Ue.intro-ct*Ue.beat),_t!==q&&Qt==="run"&&(q=_t,pt=null,It=null,Be=0,q>=0&&q<ct?(s.say(`${kn[q].name}. ${kn[q].ask}`),s.stormBeat(q),s.chip("","")):q===ct&&(s.say("Home, with the sailor aboard."),i.sound.play("bell"),s.stormBeat(-1),s.chip("","")));let Dt=Qt==="run"&&q>=0&&q<ct;Dt&&!It&&xt>=(pt?Math.max(Is,pt.at):Is+Ue.window*h)&&A(pt?pt.grade:"miss"),at(N,O),Sa(),ba(N),wa(N);let Xt=Dt&&!It&&xt>=Ue.ringAt;Z.visible=Xt,J.visible=Xt&&!pt,Xt&&(kn[q].stat==="strength"?zn(Cn.line,Z.position):Z.position.set(ge.x,ge.y,.3),Z.position.z=.35,J.position.copy(Z.position),Z.quaternion.copy(c.quaternion),J.quaternion.copy(c.quaternion),Ls=Math.max(0,Ls-N*5),Z.scale.setScalar(1.7*(1+Ls*.35)),J.scale.setScalar(1.7*(1+2.3*Math.max(0,(Is-xt)/Ue.approach))));let se=q===0&&xt>3.7?0:q===1&&xt>4.2&&d.gust>1?1:q===3&&It?2:-1;i.sound.hold("wind",Math.min(1,(.32+.2*Math.sin(O*.7))*d.gust),1+.3*Math.sin(O*.43)),se>Ps&&(Ps=se,i.sound.play("thunder",{level:se===1?.7:1})),se>rr&&!Pn&&(rr=se,En=.3),En=Math.max(0,En-N),m.visible=En>0,m.material.opacity=.3*Math.sin(En/.3*Math.PI),zn(Cn.lamp,St);let Gt=Pn?1:1+Math.sin(O*11.3)*Oe.lantern.flicker*.5+Math.sin(O*23.1)*Oe.lantern.flicker*.5;l.forge.position.set(sr+St.x+.15,St.y+.1,St.z+.5),l.forge.intensity=Oe.lantern.intensity*Gt,bt.position.set(sr+St.x,St.y,St.z+.1),bt.level=.75,bt.update()}}}var wS={smelt:{to:"pour",button:"To the pour"},pour:{to:"hammer",button:"To the anvil"},hammer:{to:"grind",button:"To the wheel"},grind:{to:"rig",button:"To the bench"},rig:{to:"storm",button:"Cast off"},storm:{to:"desk",button:"Next day"}};function E0(i,t,{glow:e,sparks:n,hud:s,sound:r,storage:o=null,forced:a={}}){let c=jm(o),l={stage:i,room:t,glow:e,sparks:n,hud:s,sound:r,options:od(c,a),order:null,finish:null,save:c,saved:!!o,job:Zc(c.day)};function h(y){l.save=y,l.saved=t0(o,y),Object.assign(l.options,od(y,a))}l.buy=y=>rd(l.save,y)?(h(n0(l.save,y)),r.play("buy"),!0):(r.play("nope"),!1),l.reset=()=>{e0(o),h(ya()),l.job=Zc(l.save.day)},l.settle=(y,E)=>{let b=l.job,x=Jm(b,y,E);return h(i0(l.save,x.total)),l.job=Zc(l.save.day),{...x,gold:l.save.gold,forecastIcon:b.forecast.icon,forecastLine:Km(b,y,x.forecast.level),tipLine:Qm(b,x.tip.level)}};let d={desk:s0,smelt:a0,pour:c0,hammer:d0,grind:g0,rig:y0,storm:w0},u={},f={smelt:["pour"]};function p(y){if(!u[y]){let E=performance.now();u[y]=d[y](l),i.debug&&((i.debug.built=i.debug.built||{})[y]=Math.round(performance.now()-E))}return u[y]}let v=window.requestIdleCallback?y=>window.requestIdleCallback(y,{timeout:600}):y=>window.setTimeout(y,120);function m(){let y=Object.keys(d).find(E=>!u[E]);!y||i.debug&&i.debug.holdBuild||(p(y),i.invalidate(),v(m))}let g=null,_="";function S(y,{cut:E=!1}={}){for(let x of f[y]||[])p(x);let b=!!(p(y).apart||g&&g.apart);g&&g.leave(),_=y,g=p(y),(y==="smelt"||y==="desk")&&(l.order=null),s.station(y),b&&s.curtain(),r.scene(y==="storm"?"storm":"forge"),i.setShot(g.shot,{cut:E||b}),g.enter(l.order),y==="smelt"&&s.chip(l.job.forecast.icon,`Forecast: ${l.job.forecast.name}`)}return l.take=()=>{r.play("pick"),S("smelt")},l.finish=({title:y,line:E,detail:b,stamps:x,note:M,paid:R=!1})=>{let T=_,I=wS[T];window.setTimeout(()=>{_===T&&(r.play("card"),R&&window.setTimeout(()=>{_===T&&r.play("pay")},320),s.showCard({order:l.order,title:y,line:E,detail:b,stamps:x,button:I.button,note:M||I.note,onNext:()=>{r.play("click"),S(I.to)}}))},i.reduced?150:700)},i.live=!0,i.onFrame((y,E,b)=>{for(let x of Object.values(u))x.update(y,E,b,x===g)}),{start({at:y="desk",warm:E=.75,strength:b=.7,pass:x=null,blend:M="even",cut:R=!1}={}){let T=["smelt","pour","hammer","grind","rig","storm"];if(T.indexOf(y)>0){l.order=Gc(ga.find(z=>z.id===M)||ga[1]);let I=T.indexOf(y),D={purity:.8,fill:.85,strength:b,edge:.75,fit:.75};if(Object.keys(D).forEach((z,C)=>{x&&Number.isFinite(x[C])&&(D[z]=x[C])}),Object.keys(D).slice(0,I).forEach(z=>{l.order.passport[z]=D[z]}),I>4){let z={grip:"cord",rope:"hawser",float:"ball",paint:"one"};l.order.rig={fitted:z,clue:{...z}}}I>2&&(l.order.seconds=40),Wc(l.order,E),S(y,{cut:R}),v(m);return}S(d[y]?y:"desk",{cut:R}),v(m)}}}var T0="http://www.w3.org/2000/svg",Kt=i=>document.getElementById(i),A0={desk:{name:"Orders",icon:"coin"},smelt:{name:"Smelt",icon:"flame"},pour:{name:"Pour",icon:"drop"},hammer:{name:"Hammer",icon:"hammer"},grind:{name:"Grind",icon:"wheel"},rig:{name:"Rig",icon:"anchor"},storm:{name:"Storm Run",icon:"storm"}};function li(i,t=""){let e=document.createElementNS(T0,"svg");e.setAttribute("class",`tw-ico ${t}`.trim()),e.setAttribute("viewBox","0 0 24 24"),e.setAttribute("aria-hidden","true"),e.setAttribute("focusable","false");let n=document.createElementNS(T0,"use");return n.setAttribute("href",`#tw-i-${i}`),e.append(n),e}function le(i,t,e){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}function R0(i,t,e){let n=le("span","tw-trait");n.append(li(i));for(let s=1;s<=3;s+=1)n.append(le("span",s<=e?"tw-pip tw-pip-on":"tw-pip"));return n.append(le("span","visually-hidden",`${t} ${e} of 3.`)),n}function ES(i,t,e){let n=!1;i.addEventListener("pointerdown",s=>{s.button===0&&(i.setPointerCapture(s.pointerId),t())});for(let s of["pointerup","pointercancel","lostpointercapture"])i.addEventListener(s,()=>e());i.addEventListener("keydown",s=>{s.key!==" "&&s.key!=="Enter"||(s.preventDefault(),!n&&(n=!0,t()))}),i.addEventListener("keyup",s=>{s.key!==" "&&s.key!=="Enter"||(n=!1,e())}),i.addEventListener("blur",()=>{n&&(n=!1,e())}),i.addEventListener("contextmenu",s=>s.preventDefault())}function co(i,t,e=""){let n=le("span",`tw-pic ${e}`.trim());return t&&n.append(li(`${i}-${t}`)),n}var C0=(i,t)=>bn.find(e=>e.id===i).options.find(e=>e.id===t);function I0(){let i=Kt("tw-hud"),t=Kt("tw-prompt"),e=Kt("tw-chip"),n=Kt("tw-pips"),s=Kt("tw-gauge"),r=Kt("tw-track"),o=Kt("tw-band"),a=Kt("tw-sweet"),c=Kt("tw-coldzone"),l=Kt("tw-heat"),h=Kt("tw-blends"),d=Kt("tw-pump"),u=Kt("tw-levels"),f=Kt("tw-tilt-wrap"),p=Kt("tw-tilt"),v=Kt("tw-anvil"),m=Kt("tw-reheat"),g=Kt("tw-strike"),_=Kt("tw-card"),S=Kt("tw-next"),y=Kt("tw-grind"),E=Kt("tw-cells"),b=Kt("tw-grind-key"),x=Kt("tw-rig"),M=Kt("tw-order-pics"),R=Kt("tw-yours"),T=Kt("tw-tiles"),I=Kt("tw-peek"),D=Kt("tw-hand-over"),z=Kt("tw-card-extra"),C=Kt("tw-storm"),G=Kt("tw-storm-beats"),W=Kt("tw-curtain"),B=Kt("tw-desk"),et=Kt("tw-desk-order"),H=Kt("tw-desk-shop"),Q=Kt("tw-shop"),ot=Kt("tw-reset"),$={pick:null,press:null,release:null,tilt:null,reheat:null,strike:null,next:null,nudge:null,hold:null,rig:null,boost:null,desk:null},Ct=!1,j=[],Mt=-1,bt=null,zt="",ut=0,At="",ee=0;for(let L of ga){let Z=le("button","tw-blend");Z.type="button",Z.append(le("span","tw-blend-name",L.name));let J=le("span","tw-blend-traits");J.append(R0("shield","Tough",L.tough),R0("feather","Light",L.light)),Z.append(J,le("span","tw-blend-note",L.note)),Z.addEventListener("click",()=>$.pick&&$.pick(L)),h.append(Z)}ES(d,()=>$.press&&$.press(),()=>$.release&&$.release()),S.addEventListener("click",()=>$.next&&$.next()),m.addEventListener("click",()=>$.reheat&&$.reheat()),g.addEventListener("click",()=>$.strike&&$.strike()),p.addEventListener("input",()=>$.tilt&&$.tilt(Number(p.value)/100));for(let L of["pointerup","pointercancel"])p.addEventListener(L,()=>{p.value="0",$.tilt&&$.tilt(0)});let Zt={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};b.addEventListener("keydown",L=>{let Z=Zt[L.key];Z&&(L.preventDefault(),$.hold&&$.hold(!0),$.nudge&&$.nudge(Z[0],Z[1]))}),b.addEventListener("blur",()=>$.hold&&$.hold(!1)),b.addEventListener("click",()=>$.hold&&$.hold(!0)),Kt("tw-boost").addEventListener("click",()=>$.boost&&$.boost()),Kt("tw-take").addEventListener("click",()=>$.desk&&$.desk.take()),Kt("tw-shop-open").addEventListener("click",()=>$.desk&&$.desk.view("shop")),Kt("tw-shop-close").addEventListener("click",()=>$.desk&&$.desk.view("order")),ot.addEventListener("click",()=>{if($.desk){if(!Ct){Ct=!0,ot.textContent="Press again to erase all progress";return}Ct=!1,$.desk.reset()}}),I.addEventListener("click",()=>$.rig&&$.rig.peek()),D.addEventListener("click",()=>$.rig&&$.rig.done());let Lt=38;function Yt(L,Z,J){let nt=null,st=U=>{let ne=i.getBoundingClientRect();nt.ghost.style.transform=`translate(${U.clientX-ne.left}px, ${U.clientY-ne.top-Lt}px)`};L.addEventListener("pointerdown",U=>{if(U.button!==0||nt)return;L.setPointerCapture(U.pointerId);let ne=co(Z,J,"tw-ghost");i.append(ne),nt={id:U.pointerId,ghost:ne,x:U.clientX,y:U.clientY,moved:!1},st(U)}),L.addEventListener("pointermove",U=>{!nt||U.pointerId!==nt.id||(Math.hypot(U.clientX-nt.x,U.clientY-nt.y)>8&&(nt.moved=!0),st(U))});let yt=U=>{if(!nt||U.pointerId!==nt.id)return;let{ghost:ne,moved:Nt}=nt;nt=null,ne.remove(),!(U.type!=="pointerup"||!$.rig)&&(Nt?$.rig.drop(Z,J,U.clientX,U.clientY-Lt):t.textContent="Drag it up onto the anchor.")};for(let U of["pointerup","pointercancel"])L.addEventListener(U,yt);L.addEventListener("click",U=>{U.detail===0&&$.rig&&$.rig.fit(Z,J)}),L.addEventListener("contextmenu",U=>U.preventDefault())}function it(L,Z){let J=bn.find(nt=>nt.id===L);T.replaceChildren(),T.setAttribute("aria-label",`${J.label} fittings`);for(let nt of J.options){let st=le("button",nt.id===Z?"tw-tile tw-tile-on":"tw-tile");st.type="button",st.append(co(J.id,nt.id),le("span","tw-tile-name",nt.label)),Yt(st,J.id,nt.id),T.append(st)}}let vt=()=>{ut=r.clientHeight};window.addEventListener("resize",vt);let tt=L=>{l.style.transform=`translateY(${-Math.max(0,Math.min(1,L))*ut}px)`},Y=[e,n,s,h,d,u,f,v,y,x,C,B,_];return i.hidden=!1,{station(L){Kt("tw-station-name").textContent=A0[L].name,Kt("tw-station-icon").setAttribute("href",`#tw-i-${A0[L].icon}`);for(let Z of Y)Z.hidden=!0;s.classList.remove("tw-in-band","tw-gauge-exact","tw-gauge-lean"),b.hidden=!1,At=""},say(L){t.textContent=L},chip(L,Z){e.hidden=!Z,Z&&(Kt("tw-chip-icon").setAttribute("href",`#tw-i-${L}`),Kt("tw-chip-text").textContent=Z)},onPick(L){$.pick=L},onHold(L,Z){$.press=L,$.release=Z},showPick(){for(let L of Y)L.hidden=!0;h.hidden=!1,ee=0},showPump(L,Z){h.hidden=!0,s.hidden=!1,d.hidden=!1,o.hidden=!1,c.hidden=!0,o.style.bottom=`${(L.center-L.half)/gn.max*100}%`,o.style.height=`${L.half*2/gn.max*100}%`,a.hidden=!Z,a.style.bottom=`${L.center/gn.max*100}%`,s.classList.toggle("tw-gauge-exact",Z),vt(),d.focus({preventScroll:!0})},hidePump(){d.hidden=!0,s.classList.remove("tw-in-band"),At=""},pressed(L){d.classList.toggle("tw-pump-down",L)},heat(L,Z){tt(L),Z!==At&&(At=Z,s.classList.toggle("tw-in-band",At==="band"))},slip(){ee+=1,this.chip("wave",`Slag ${ee}`),s.classList.remove("tw-slip"),s.offsetWidth,s.classList.add("tw-slip")},showThermometer(L){s.hidden=!1,o.hidden=!0,a.hidden=!0,c.hidden=!1,c.style.height=`${L*100}%`,s.classList.add("tw-gauge-exact"),vt()},warmth(L){tt(L)},showPour(L){$.tilt=L,u.hidden=!1,f.hidden=!1,p.value="0"},tilt(L){p.value=String(Math.round(L*100))},levels(L,Z){Kt("tw-level-pot").style.transform=`scaleY(${Math.max(0,Math.min(1,L))})`,Kt("tw-level-mold").style.transform=`scaleY(${Math.max(0,Math.min(1,Z))})`},hidePour(){f.hidden=!0},showHammer(L,{onReheat:Z,onStrike:J}){$.reheat=Z,$.strike=J,v.hidden=!1,n.hidden=!1,n.replaceChildren();for(let nt=0;nt<L;nt+=1){let st=le("li","tw-strike-pip tw-q-none");st.append(le("span","visually-hidden","Flaw not yet struck.")),n.append(st)}this.reheat({})},pip(L,Z){let J=n.children[L];if(!J)return;let nt=so[Z];J.className=`tw-strike-pip tw-q-${nt.tier}`;let st=Hc.find(yt=>yt.id===nt.tier);J.replaceChildren(li(st.icon),le("span","visually-hidden",`${nt.label}.`))},reheat({urgent:L=!1,busy:Z=!1}){m.classList.toggle("tw-urgent",L),m.disabled=Z},clock(L){Kt("tw-clock-text").textContent=L},hideHammer(){v.hidden=!0},showGrind(L,{onNudge:Z,onHold:J}){$.nudge=Z,$.hold=J,y.hidden=!1,E.replaceChildren(),j=[],Mt=-1;for(let nt=0;nt<L;nt+=1){let st=le("li","tw-cell");st.append(le("span","tw-cell-bar")),E.append(st),j.push("")}},cell(L,Z,J){let nt=E.children[L];if(!nt)return;let st=Math.round(Math.min(1,Z)*20)/20,yt=`${st}:${ln(J??0).id}`;yt!==j[L]&&(j[L]=yt,nt.firstChild.className=`tw-cell-bar tw-q-${ln(J??0).id}`,nt.firstChild.style.transform=`scaleY(${st})`)},cellOn(L){E.children[Mt]&&E.children[Mt].classList.remove("tw-cell-on"),Mt=L,E.children[L]&&E.children[L].classList.add("tw-cell-on")},hideGrind(){b.hidden=!0},showLean(){s.hidden=!1,o.hidden=!1,a.hidden=!0,c.hidden=!0,s.classList.add("tw-gauge-exact","tw-gauge-lean"),vt()},lean(L,Z){let J=$e.sweet+.015;o.style.bottom=`${(L-J)*100}%`,o.style.height=`${J*200}%`,tt(Z),s.classList.toggle("tw-in-band",Math.abs(L-Z)<=J)},showRig({clue:L,pinned:Z,peekCost:J,on:nt}){$.rig=nt,bt=L,x.hidden=!1,I.hidden=Z,Kt("tw-peek-cost").textContent=`+${J} s`,I.setAttribute("aria-label",`Look at the order again. Adds ${J} seconds to the clock.`),R.replaceChildren();for(let st of bn){let yt=le("button","tw-slot");yt.type="button",yt.dataset.slot=st.id,yt.append(co(st.id,""),le("span","tw-slot-name",st.label)),yt.addEventListener("click",()=>$.rig&&$.rig.slot(st.id)),R.append(yt)}},clue(L){M.replaceChildren();for(let Z of bn)M.append(co(Z.id,L?bt[Z.id]:"",L?"":"tw-pic-down"));Kt("tw-order-text").textContent=L?Vm(bt):"The order is put away.",Kt("tw-clue-bar").style.transform=`scaleX(${L?1:0})`,I.disabled=L},clueLeft(L){Kt("tw-clue-bar").style.transform=`scaleX(${L})`},slot(L,Z){zt=L;for(let J of R.children)J.setAttribute("aria-pressed",String(J.dataset.slot===L));it(L,Z)},fitted(L,Z){for(let J of R.children)J.dataset.slot===L&&(J.firstChild.replaceWith(co(L,Z)),J.setAttribute("aria-label",`${bn.find(nt=>nt.id===L).label}: ${C0(L,Z).label}`));L===zt&&it(L,Z)},ready(L){D.hidden=!L},hideRig(){x.hidden=!0},rigResult(L,Z){let J=le("ul","tw-result");for(let nt of bn){let st=Z[nt.id]===L[nt.id],yt=le("li","tw-result-item"),U=le("span",`tw-result-badge ${st?"tw-q-perfect":"tw-q-rough"}`);U.append(li(st?"check":"wave")),yt.append(co(nt.id,L[nt.id]),U,le("span","visually-hidden",`${C0(nt.id,L[nt.id]).label}: ${st?"matched":"not matched"}.`)),J.append(yt)}return J},showDesk({job:L,gold:Z,view:J,saved:nt,upgrades:st,on:yt}){let U=$.desk&&B.dataset.view!==J,ne=B.hidden;$.desk=yt,B.hidden=!1,B.dataset.view=J,et.hidden=J!=="order",H.hidden=J!=="shop";for(let St of B.querySelectorAll(".tw-gold"))St.textContent=String(Z);Kt("tw-desk-day").textContent=`Day ${L.day}`,Kt("tw-desk-name").textContent=`Captain ${L.captain.name}`,Kt("tw-desk-quote").textContent=`"${L.captain.quote}"`,Kt("tw-forecast-icon").setAttribute("href",`#tw-i-${L.forecast.icon}`),Kt("tw-forecast-name").textContent=L.forecast.name,Kt("tw-forecast-hint").textContent=L.forecast.hint,Kt("tw-desk-note").hidden=nt;let Nt=st.filter(St=>!St.owned&&St.reach).length;Kt("tw-shop-open").textContent=Nt?`Upgrades: ${Nt} in reach`:"Upgrades",Ct=!1,ot.textContent="Start over",Q.replaceChildren();for(let St of st){let ft=le("li","tw-up"),jt=le("p","tw-up-words");if(jt.append(le("strong","tw-up-name",St.name),le("span","tw-up-effect",St.effect)),ft.append(li(St.icon,"tw-up-icon"),jt),St.owned){let Pt=le("span","tw-owned");Pt.append(li("check"),"Owned"),ft.append(Pt)}else{let Pt=le("button","tw-buy");Pt.type="button",Pt.dataset.upgrade=St.id,Pt.disabled=!St.reach,Pt.append(li("coin"),String(St.price)),Pt.setAttribute("aria-label",St.reach?`Buy ${St.name} for ${St.price} gold`:`${St.name} costs ${St.price} gold. You have ${Z}.`),Pt.addEventListener("click",()=>$.desk&&$.desk.buy(St.id)),ft.append(Pt)}Q.append(ft)}ne||U?Kt(J==="shop"?"tw-shop-close":"tw-take").focus({preventScroll:!0}):J==="shop"&&!B.contains(document.activeElement)&&Kt("tw-shop-close").focus({preventScroll:!0})},hideDesk(){B.hidden=!0,$.desk=null},showStorm(L,{onBoost:Z}){$.boost=Z,C.hidden=!1,G.replaceChildren();for(let J of L){let nt=le("li","tw-beat");nt.append(le("span","tw-beat-disc tw-q-none"),le("span","tw-beat-name",J.label),le("span","visually-hidden","Not yet tested.")),G.append(nt)}},stormBeat(L){[...G.children].forEach((Z,J)=>Z.classList.toggle("tw-beat-on",J===L))},stormPip(L,Z,J){let nt=G.children[L];if(!nt)return;let st=ln(Z.quality);nt.firstChild.className=`tw-beat-disc tw-q-${st.id}`,nt.firstChild.replaceChildren(li(st.icon)),nt.lastChild.textContent=J},hideStorm(){C.hidden=!0},stormResult(L){let Z=le("ul","tw-outcomes");return kn.forEach((J,nt)=>{let st=L[nt];if(!st)return;let yt=ln(st.quality),U=le("li","tw-outcome"),ne=le("span",`tw-outcome-disc tw-q-${yt.id}`);ne.append(li(yt.icon));let Nt=le("span","tw-outcome-text",J[st.level]);st.grade!=="miss"&&Nt.append(" ",le("span","tw-outcome-boost",st.grade==="perfect"?"Perfect tap.":"Good tap.")),U.append(ne,le("span","tw-outcome-name",no.find(St=>St.id===J.stat).label),Nt),Z.append(U)}),Z},payResult(L,Z){let J=le("div","tw-payout"),nt=le("ol","tw-stamps tw-stamps-small");nt.setAttribute("aria-label","How each part held up"),kn.forEach((ne,Nt)=>{let St=L[Nt];if(!St)return;let ft=ln(St.quality),jt=le("li","tw-stamp"),Pt=le("span",`tw-stamp-disc tw-q-${ft.id}`);Pt.append(li(ft.icon)),jt.append(Pt,le("span","tw-stamp-name",no.find(Qt=>Qt.id===ne.stat).label),le("span","visually-hidden",ne[St.level])),nt.append(jt)});let st=le("ul","tw-pay"),yt=(ne,Nt,St,ft="")=>{let jt=le("li",`tw-pay-line ${ft}`.trim());jt.append(li(ne),le("span","tw-pay-words",Nt),le("span","tw-pay-gold",`+${St}`)),st.append(jt)},U=ne=>["dash","dash","check","star"][ne];return yt("anchor","Rescue pay",Z.rescue),yt(U(Z.forecast.level),Z.forecastLine,Z.forecast.gold),yt(U(Z.tip.level),Z.tipLine,Z.tip.gold),yt("coin","Paid in gold",Z.total,"tw-pay-total"),J.append(nt,st),J},curtain(){W.classList.remove("tw-curtain-on"),W.offsetWidth,W.classList.add("tw-curtain-on")},showCard({order:L,title:Z,line:J,detail:nt=null,stamps:st=!0,button:yt,note:U="",onNext:ne}){for(let St of Y)St!==n&&(St.hidden=!0);z.replaceChildren(),z.hidden=!nt,nt&&z.append(nt),$.next=ne,Kt("tw-card-title").textContent=Z,Kt("tw-card-line").textContent=J,S.textContent=yt,Kt("tw-note").textContent=U;let Nt=Kt("tw-stamps");Nt.hidden=!st,Nt.replaceChildren();for(let St of no){let ft=L.passport[St.id],jt=le("li","tw-stamp"),Pt=le("span","tw-stamp-disc");if(ft==null)Pt.classList.add("tw-q-none"),jt.append(Pt,le("span","tw-stamp-name",St.label),le("span","tw-stamp-tier",`at ${St.station}`));else{let Qt=ln(ft);Pt.classList.add(`tw-q-${Qt.id}`),Pt.append(li(Qt.icon)),jt.append(Pt,le("span","tw-stamp-name",St.label),le("span","tw-stamp-tier",Qt.label))}Nt.append(jt)}_.hidden=!1,S.focus({preventScroll:!0})}}}var P0="tidewright.sound.v1",Ze={c4:261.6,d4:293.7,e4:329.6,g4:392,a4:440,c5:523.3,e5:659.3,g5:784,c6:1046.5,e6:1318.5,g6:1568},fd={master:.8,ambience:1,ceiling:.95},TS={tide:{filter:"lowpass",freq:320,q:.6,level:.09},fire:{filter:"bandpass",freq:240,q:.7,level:.14},pour:{filter:"bandpass",freq:950,q:.9,level:.18},sizzle:{filter:"highpass",freq:4200,q:.5,level:.12},grind:{filter:"bandpass",freq:2600,q:2.4,level:.2},rain:{filter:"highpass",freq:5200,q:.4,level:.12},wind:{filter:"bandpass",freq:460,q:1.6,level:.13},sea:{filter:"lowpass",freq:210,q:.8,level:.15}},sh={quiet:{},forge:{tide:.55,fire:.3},storm:{rain:.4,wind:.35,sea:.45}},be=(i,t,e,n,s={})=>({kind:"tone",freq:i,at:t,decay:e,gain:n,...s}),en=(i,t,e,n,s,r={})=>({kind:"noise",filter:i,freq:t,at:e,decay:n,gain:s,...r});function rh(i,t,e,n){return[1,2.76,5.4,8.93].map((s,r)=>be(i*s,t,e/(1+r*.9),n/(1+r*1.3)))}function AS(i){return i==="perfect"?[be(Ze.c5,0,.5,.16),be(Ze.e5,.09,.5,.16),be(Ze.g5,.18,.6,.16),be(Ze.c6,.27,.9,.14)]:i==="fine"?[be(Ze.c5,0,.45,.16),be(Ze.e5,.1,.6,.16)]:i==="fair"?[be(Ze.a4,0,.4,.15,{type:"triangle"})]:[be(Ze.d4,0,.3,.15,{type:"triangle"}),be(Ze.c4,.12,.4,.15,{type:"triangle"})]}var L0={click:()=>[be(520,0,.05,.07,{type:"triangle"})],pick:()=>[be(Ze.g4,0,.09,.1,{type:"triangle"}),be(Ze.c5,.05,.12,.09,{type:"triangle"})],puff:({level:i=.5}={})=>[en("lowpass",420+i*500,0,.24,.13+i*.06,{to:180,attack:.05})],slip:()=>[en("bandpass",1700,0,.26,.1),be(150,0,.22,.08,{type:"sawtooth",to:95})],verdict:({tier:i="fair"}={})=>AS(i),clang:({kind:i="good",level:t=1}={})=>{if(i==="miss")return[be(120,0,.14,.3,{to:70}),en("lowpass",700,0,.06,.2)];let e={perfect:640,good:540,weak:430}[i]||540,n=({perfect:.75,good:.5,weak:.28}[i]||.5)*(.55+.45*t);return[en("highpass",2800,0,.035,.22),be(95,0,.1,.22,{to:60}),...rh(e,0,n,.2)]},whoosh:()=>[en("bandpass",320,0,.7,.2,{to:1300,attack:.2,q:1.2})],spill:()=>[en("highpass",3600,0,.3,.12)],set:()=>[en("highpass",3e3,0,.9,.1,{attack:.03}),be(210,0,.3,.1,{to:150})],fit:()=>[en("bandpass",1300,0,.045,.2),be(Ze.e4,.01,.1,.13,{type:"triangle"})],nope:()=>[be(196,0,.16,.12,{type:"triangle",to:165})],peek:()=>[en("highpass",2400,0,.12,.08,{attack:.03})],card:()=>[be(96,0,.16,.26,{to:62}),en("lowpass",900,0,.05,.16)],coin:()=>[be(Ze.g6,0,.12,.08),be(2093,.07,.22,.08)],pay:()=>[0,.13,.26].flatMap(i=>[be(Ze.g6,i,.12,.07),be(2093,i+.06,.2,.07)]),buy:()=>[be(Ze.g6,0,.12,.07),be(Ze.g5,.08,.2,.12),be(Ze.c6,.17,.2,.12),be(Ze.e6,.26,.5,.12)],thunder:({level:i=1}={})=>[en("lowpass",190,0,1.7,.4*i,{attack:.02}),en("lowpass",95,.14,2.6,.34*i,{attack:.1}),en("bandpass",900,0,.12,.1*i)],splash:()=>[en("lowpass",2600,0,.5,.26,{to:380,attack:.01})],thud:()=>[be(82,0,.3,.3,{to:48}),en("lowpass",420,0,.12,.16)],bite:({level:i=1}={})=>[...rh(310,0,.3+.3*i,.16),en("lowpass",600,0,.18,.2)],strain:()=>[be(118,0,.5,.14,{type:"sawtooth",to:172,attack:.08}),en("bandpass",700,0,.4,.07,{attack:.1})],snap:()=>[en("highpass",1800,0,.07,.26),be(260,0,.2,.16,{type:"sawtooth",to:110})],rattle:()=>[0,.07,.15,.24].map(i=>en("bandpass",2100,i,.035,.14)),boost:({grade:i="good"}={})=>i==="perfect"?[be(Ze.e5,0,.25,.14),be(Ze.c6,.06,.4,.14),be(Ze.e6,.06,.4,.07)]:i==="good"?[be(Ze.e5,0,.25,.14),be(Ze.g5,.07,.3,.12)]:[be(208,0,.16,.13,{type:"triangle",to:180})],bell:()=>[...rh(520,0,1.6,.16),...rh(520,.55,1.8,.13)],crackle:({level:i=.5}={})=>[en("highpass",2200+Math.random()*1800,0,.012+Math.random()*.02,.03+.06*i*Math.random())]};function D0(i,t,e=.8,n=24e3){let s=i==="lowpass"?t/n:i==="highpass"?1-t/n:t/Math.max(.3,e)/n;return Math.min(8,.57/Math.sqrt(Math.max(.004,Math.min(1,s))))}function N0({storage:i=null,make:t=null}={}){let e=t||typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)||null,n={},s={},r={},o=null,a=null,c=null,l=null,h="quiet",d=!1,u=0,f=0,p=!1;try{p=!!i&&i.getItem(P0)==="off"}catch{p=!1}let v=[];function m(){o=new e,a=o.createGain(),a.gain.value=p?0:fd.master;let M=o.createDynamicsCompressor();M.threshold.value=-14,M.ratio.value=6,l=o.createAnalyser(),l.fftSize=2048,a.connect(M),M.connect(l),l.connect(o.destination),c=o.createBuffer(1,o.sampleRate*2,o.sampleRate);let R=c.getChannelData(0);for(let T=0;T<R.length;T+=1)R[T]=Math.random()*2-1;for(let[T,I]of Object.entries(TS)){let D=o.createBufferSource();D.buffer=c,D.loop=!0,D.loopStart=0;let z=o.createBiquadFilter();z.type=I.filter,z.frequency.value=I.freq,z.Q.value=I.q;let C=o.createGain();C.gain.value=0,D.connect(z),z.connect(C),C.connect(a),D.start(0,Math.random()*1.5),s[T]={filter:z,gain:C,spec:I,lift:D0(I.filter,I.freq,I.q,o.sampleRate/2)}}for(let[T,I]of Object.entries(r))y(T,I.amount,I.pitch)}function g(){if(e)try{o||m(),o.state==="suspended"&&!p&&!d&&o.resume()}catch{o=null}}function _(){if(o)try{p||d?o.suspend():o.resume()}catch{}}function S(){for(let M of["tide","fire","rain","wind","sea"])E(M,(sh[h][M]||0)*fd.ambience)}function y(M,R,T){let I=s[M];if(!I||!o)return;let D=o.currentTime;I.gain.gain.setTargetAtTime(R*I.spec.level*I.lift,D,.06),I.filter.frequency.setTargetAtTime(I.spec.freq*T,D,.06)}function E(M,R,T=1){let I=Math.max(0,Math.min(1,R)),D=r[M];D&&Math.abs(D.amount-I)<.01&&Math.abs(D.pitch-T)<.01||(r[M]={amount:I,pitch:T},y(M,I,T))}function b(M,R){let T=R+M.at,I=o.createGain(),D=M.attack||.004,z=M.kind==="noise"?M.gain*D0(M.filter,M.to?Math.sqrt(M.freq*M.to):M.freq,M.q||.8,o.sampleRate/2):M.gain;I.gain.setValueAtTime(1e-4,T),I.gain.exponentialRampToValueAtTime(z,T+D),I.gain.exponentialRampToValueAtTime(1e-4,T+D+M.decay),I.connect(a);let C;if(M.kind==="tone")C=o.createOscillator(),C.type=M.type||"sine",C.frequency.setValueAtTime(M.freq,T),M.to&&C.frequency.exponentialRampToValueAtTime(M.to,T+D+M.decay),C.connect(I);else{C=o.createBufferSource(),C.buffer=c,C.loop=!0;let W=o.createBiquadFilter();W.type=M.filter,W.Q.value=M.q||.8,W.frequency.setValueAtTime(M.freq,T),M.to&&W.frequency.exponentialRampToValueAtTime(M.to,T+D+M.decay),C.connect(W),W.connect(I)}let G=T+D+M.decay+.03;M.kind==="tone"?C.start(T):C.start(T,Math.random()*1.5),C.stop(G),C.onended=()=>I.disconnect()}let x={get muted(){return p},get ready(){return!!o},able:!!e,wake:g,play(M,R){if(n[M]=(n[M]||0)+1,!(!o||p||d||o.state!=="running"||!L0[M]))try{let T=o.currentTime+.005;for(let I of L0[M](R))b(I,T)}catch{}},hold:E,scene(M){h=sh[M]?M:"quiet",f=0,S()},setMuted(M){p=!!M;try{i&&i.setItem(P0,p?"off":"on")}catch{}o&&a.gain.setTargetAtTime(p?0:fd.master,o.currentTime,.02),p||g(),typeof window<"u"&&window.setTimeout(_,p?120:0);for(let R of v)R(p)},toggle(){x.setMuted(!p)},onChange(M){v.push(M)},setHidden(M){d=!!M,_()},fire(M){f=Math.max(0,Math.min(1,M)),h==="forge"&&E("fire",sh.forge.fire+(1-sh.forge.fire)*f)},frame(M){!o||p||d||h!=="forge"||(u-=M*(.6+f*3),!(u>0)&&(u=.25+Math.random()*.9,x.play("crackle",{level:.3+f*.7}),n.crackle-=1))},state(){let M=0,R=0;if(l){let T=new Float32Array(l.fftSize);l.getFloatTimeDomainData(T);for(let I of T)M=Math.max(M,Math.abs(I)),R+=I*I;R=Math.sqrt(R/T.length)}return{able:x.able,ready:!!o,running:o?o.state:"none",muted:p,scene:h,counts:{...n},levels:Object.fromEntries(Object.entries(r).map(([T,I])=>[T,I.amount])),peak:M,rms:R}}};return x}var In=new URLSearchParams(window.location.search),pd={begin:performance.now()},oh=i=>{pd[i]=Math.round(performance.now()-pd.begin)},ho=document.getElementById("tw-canvas"),xn=ho&&Up(ho);if(xn){let i=In.has("look");oh("stage");let t=Op(xn),e=Bp(xn,t),n=vm(xn,t,{bare:i});if(oh("room"),In.has("debug")&&(window.tidewright=xn,xn.debug={boot:pd,holdBuild:In.has("hold")}),i)Mm(xn,n),document.getElementById("tw-step").textContent="Look test \xB7 step 1 of 7",document.getElementById("tw-look").hidden=!1,document.getElementById("tw-how").hidden=!0,ho.setAttribute("aria-label","A steel anchor standing on a wooden workbench in a forge, drawn in flat cartoon shading with dark outlines. A lantern hangs to the right.");else{ho.parentElement.classList.add("tw-playing");let a={thermometer:In.has("thermo"),steady:In.has("steady"),guide:In.has("guide"),pinned:In.has("pin"),heavy:In.has("heavy"),calm:In.has("calm")},c=null;try{c=window.localStorage}catch{c=null}let l=N0({storage:c});RS(l),xn.debug&&(xn.debug.sound=l),xn.onFrame(u=>l.frame(u));let h=E0(xn,n,{glow:t,sparks:e,hud:I0(),sound:l,storage:c,forced:a});oh("stations"),xn.debug&&(xn.debug.go=u=>h.start({at:u}));let d=In.get("at");d?h.start({at:d,warm:Number(In.get("warm")||.75),strength:Number(In.get("strength")||.7),pass:In.has("pass")?In.get("pass").split(",").map(Number):null,blend:In.get("blend")||"even",cut:!0}):(xn.setShot(Yu,{cut:!0}),window.setTimeout(()=>h.start(),350))}xn.start();let s=0;xn.onFrame(()=>{s+=1,s===2&&oh("firstFrame")});let r=document.getElementById("tw-stats"),o=()=>{let{calls:a,triangles:c,dpr:l}=xn.stats();r&&a&&(r.textContent=`${a} draw calls \xB7 ${(c/1e3).toFixed(1)}k triangles \xB7 pixel ratio ${l} \xB7 ${t.mode==="bloom"?"bloom":"glow billboards"}`)};setTimeout(o,600),setInterval(o,2e3)}else{let i=document.getElementById("tw-fallback");i&&(i.hidden=!1),ho&&(ho.hidden=!0)}function RS(i){let t=document.getElementById("tw-sound"),e=document.getElementById("tw-sound-icon");if(!t||!i.able)return;let n=s=>{t.setAttribute("aria-pressed",String(!s)),t.title=s?"Sound is off (M)":"Sound is on (M)",e.setAttribute("href",s?"#tw-i-mute":"#tw-i-sound")};t.hidden=!1,n(i.muted),i.onChange(n),t.addEventListener("click",()=>i.toggle());for(let s of["pointerdown","pointerup","touchend","click","keydown"])window.addEventListener(s,()=>i.wake(),{capture:!0,passive:!0});window.addEventListener("keydown",s=>{s.key!=="m"&&s.key!=="M"||s.metaKey||s.ctrlKey||s.altKey||s.repeat||/^(input|textarea|select)$/i.test(s.target.tagName)||s.target.isContentEditable||i.toggle()}),document.addEventListener("visibilitychange",()=>i.setHidden(document.hidden))}})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
