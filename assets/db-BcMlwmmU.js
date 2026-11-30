const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/nodefs-DWnPy3bJ.js","assets/index-C3GNnwrj.js","assets/pg-BXvUN6c2.js","assets/opfs-ahp-BOpXUuVc.js","assets/memfs2opfs-sXqSH1S7.js"])))=>i.map(i=>d[i]);
import{_ as __vitePreload}from"./index-C3GNnwrj.js";import{s as setDemoDatabase}from"./pg-BXvUN6c2.js";var p$2=Object.create,i$1=Object.defineProperty,c$1=Object.getOwnPropertyDescriptor,f$1=Object.getOwnPropertyNames,l$1=Object.getPrototypeOf,s$1=Object.prototype.hasOwnProperty,a=e=>{throw TypeError(e)},_$1=(e,r,E)=>r in e?i$1(e,r,{enumerable:!0,configurable:!0,writable:!0,value:E}):e[r]=E,d$1=(e,r)=>()=>(e&&(r=e(e=0)),r),D$4=(e,r)=>()=>(r||e((r={exports:{}}).exports,r),r.exports),F$2=(e,r)=>{for(var E in r)i$1(e,E,{get:r[E],enumerable:!0})},g$3=(e,r,E,M)=>{if(r&&typeof r=="object"||typeof r=="function")for(let C of f$1(r))!s$1.call(e,C)&&C!==E&&i$1(e,C,{get:()=>r[C],enumerable:!(M=c$1(r,C))||M.enumerable});return e},L$3=(e,r,E)=>(E=e!=null?p$2(l$1(e)):{},g$3(i$1(E,"default",{value:e,enumerable:!0}),e)),P$2=(e,r,E)=>_$1(e,typeof r!="symbol"?r+"":r,E),n=(e,r,E)=>r.has(e)||a("Cannot "+E),h$1=(e,r,E)=>(n(e,r,"read from private field"),E?E.call(e):r.get(e)),R$2=(e,r,E)=>r.has(e)?a("Cannot add the same private member more than once"):r instanceof WeakSet?r.add(e):r.set(e,E),x$3=(e,r,E,M)=>(n(e,r,"write to private field"),r.set(e,E),E),T$3=(e,r,E)=>(n(e,r,"access private method"),E),U$2=(e,r,E,M)=>({set _(C){x$3(e,r,C)},get _(){return h$1(e,r,M)}}),u$2=d$1(()=>{}),yn={};F$2(yn,{ABSTIME:()=>Et,ACLITEM:()=>Ot,BIT:()=>Qt,BOOL:()=>ye,BPCHAR:()=>ve$1,BYTEA:()=>he$1,CHAR:()=>bt,CID:()=>St,CIDR:()=>Rt,CIRCLE:()=>Nt,DATE:()=>ze,FLOAT4:()=>Qe$1,FLOAT8:()=>_e$1,GTSVECTOR:()=>nn,INET:()=>kt,INT2:()=>Ve$1,INT4:()=>Fe$2,INT8:()=>be$2,INTERVAL:()=>Ft,JSON:()=>we$1,JSONB:()=>Ye$1,MACADDR:()=>Lt,MACADDR8:()=>Pt,MONEY:()=>Ut,NUMERIC:()=>vt,OID:()=>Ge$1,PATH:()=>xt,PG_DEPENDENCIES:()=>Zt,PG_LSN:()=>$t,PG_NDISTINCT:()=>Xt,PG_NODE_TREE:()=>Dt,POLYGON:()=>Mt,REFCURSOR:()=>Ht,REGCLASS:()=>jt,REGCONFIG:()=>rn,REGDICTIONARY:()=>sn,REGNAMESPACE:()=>an,REGOPER:()=>qt,REGOPERATOR:()=>Yt,REGPROC:()=>gt,REGPROCEDURE:()=>zt,REGROLE:()=>on,REGTYPE:()=>Wt,RELTIME:()=>Ct,SMGR:()=>It,TEXT:()=>ge$1,TID:()=>wt,TIME:()=>Vt,TIMESTAMP:()=>qe,TIMESTAMPTZ:()=>Ae$2,TIMETZ:()=>Gt,TINTERVAL:()=>Tt,TSQUERY:()=>tn,TSVECTOR:()=>en,TXID_SNAPSHOT:()=>Jt,UUID:()=>Kt,VARBIT:()=>_t$1,VARCHAR:()=>He$2,XID:()=>At,XML:()=>Bt,arrayParser:()=>mn,arraySerializer:()=>We$1,parseType:()=>se$1,parsers:()=>un,serializers:()=>cn,types:()=>je$1});u$2();var yt=globalThis.JSON.parse,ht=globalThis.JSON.stringify,ye=16,he$1=17,bt=18,be$2=20,Ve$1=21,Fe$2=23,gt=24,ge$1=25,Ge$1=26,wt=27,At=28,St=29,we$1=114,Bt=142,Dt=194,It=210,xt=602,Mt=604,Rt=650,Qe$1=700,_e$1=701,Et=702,Ct=703,Tt=704,Nt=718,Pt=774,Ut=790,Lt=829,kt=869,Ot=1033,ve$1=1042,He$2=1043,ze=1082,Vt=1083,qe=1114,Ae$2=1184,Ft=1186,Gt=1266,Qt=1560,_t$1=1562,vt=1700,Ht=1790,zt=2202,qt=2203,Yt=2204,jt=2205,Wt=2206,Kt=2950,Jt=2970,$t=3220,Xt=3361,Zt=3402,en=3614,tn=3615,nn=3642,rn=3734,sn=3769,Ye$1=3802,an=4089,on=4096,je$1={string:{to:ge$1,from:[ge$1,He$2,ve$1],serialize:e=>e instanceof Date?e.toISOString():e.toString(),parse:e=>e},number:{to:0,from:[Ve$1,Fe$2,Ge$1,Qe$1,_e$1],serialize:e=>e.toString(),parse:e=>+e},bigint:{to:be$2,from:[be$2],serialize:e=>e.toString(),parse:e=>{let r=BigInt(e);return r<Number.MIN_SAFE_INTEGER||r>Number.MAX_SAFE_INTEGER?r:Number(r)}},json:{to:we$1,from:[we$1,Ye$1],serialize:e=>typeof e=="string"?e:ht(e,(r,E)=>typeof E=="bigint"?E.toString():E),parse:e=>yt(e)},boolean:{to:ye,from:[ye],serialize:e=>{if(typeof e=="boolean")return e?"t":"f";if(typeof e=="number"){if(e===1)return"t";if(e===0)return"f"}else if(typeof e=="string"){let r=e.trim().toLowerCase();if(["true","t","yes","y","on","1"].includes(r))return"t";if(["false","f","no","n","off","0"].includes(r))return"f"}throw new Error("Invalid input for boolean type")},parse:e=>e==="t"},date:{to:Ae$2,from:[ze,qe,Ae$2],serialize:e=>{if(typeof e=="string")return e;if(e===1/0)return"infinity";if(e===-1/0)return"-infinity";if(typeof e=="number")return new Date(e).toISOString();if(e instanceof Date)return e.toISOString();throw new Error("Invalid input for date type")},parse:e=>e==="infinity"?1/0:e==="-infinity"?-1/0:new Date(e)},bytea:{to:he$1,from:[he$1],serialize:e=>{if(!(e instanceof Uint8Array))throw new Error("Invalid input for bytea type");return"\\x"+Array.from(e).map(r=>r.toString(16).padStart(2,"0")).join("")},parse:e=>{let r=e.slice(2);return Uint8Array.from({length:r.length/2},(E,M)=>parseInt(r.substring(M*2,(M+1)*2),16))}}},Se=ln(je$1),un=Se.parsers,cn=Se.serializers;function se$1(e,r,E){if(e===null)return null;let M=E?.[r]??Se.parsers[r];return M?M(e,r):e}function ln(e){return Object.keys(e).reduce(({parsers:r,serializers:E},M)=>{let{to:C,from:$n,serialize:qn,parse:jn}=e[M];return E[C]=qn,E[M]=qn,r[M]=jn,Array.isArray($n)?$n.forEach(Wn=>{r[Wn]=jn,E[Wn]=qn}):(r[$n]=jn,E[$n]=qn),{parsers:r,serializers:E}},{parsers:{},serializers:{}})}var pn=/\\/g,dn=/"/g;function fn(e){return e.replace(pn,"\\\\").replace(dn,'\\"')}function We$1(e,r,E){if(Array.isArray(e)===!1)return e;if(!e.length)return"{}";let M=e[0],C=E===1020?";":",";return Array.isArray(M)?`{${e.map($n=>We$1($n,r,E)).join(C)}}`:`{${e.map($n=>($n===void 0&&($n=null),$n===null?"null":'"'+fn(r?r($n):$n.toString())+'"')).join(C)}}`}var me={i:0,char:null,str:"",quoted:!1,last:0,p:null};function mn(e,r,E){return me.i=me.last=0,Ke$1(me,e,r,E)[0]}function Ke$1(e,r,E,M){let C=[],$n=M===1020?";":",";for(;e.i<r.length;e.i++){if(e.char=r[e.i],e.quoted)e.char==="\\"?e.str+=r[++e.i]:e.char==='"'?(C.push(E?E(e.str):e.str),e.str="",e.quoted=r[e.i+1]==='"',e.last=e.i+2):e.str+=e.char;else if(e.char==='"')e.quoted=!0;else if(e.char==="{")e.last=++e.i,C.push(Ke$1(e,r,E,M));else if(e.char==="}"){if(e.last<e.i){let qn=r.slice(e.last,e.i);qn==="NULL"&&!e.quoted?C.push(null):C.push(E?E(qn):qn)}e.quoted=!1,e.last=e.i+1;break}else if(e.char===$n&&e.p!=="}"&&e.p!=='"'){let qn=r.slice(e.last,e.i);qn==="NULL"&&!e.quoted?C.push(null):C.push(E?E(qn):qn),e.last=e.i+1}e.p=e.char}return e.last<e.i&&C.push(E?E(r.slice(e.last,e.i+1)):r.slice(e.last,e.i+1)),C}var gn={};F$2(gn,{parseDescribeStatementResults:()=>bn,parseResults:()=>hn});u$2();function hn(e,r,E,M){let C=[],$n={rows:[],fields:[]},qn=0,jn=E?.parsers?{...r,...E.parsers}:r;return e.forEach(Wn=>{switch(Wn.name){case"rowDescription":{let Yn=Wn;$n.fields=Yn.fields.map(Xn=>({name:Xn.name,dataTypeID:Xn.dataTypeID}));break}case"dataRow":{if(!$n)break;let Yn=Wn;E?.rowMode==="array"?$n.rows.push(Yn.fields.map((Xn,Kn)=>se$1(Xn,$n.fields[Kn].dataTypeID,jn))):$n.rows.push(Object.fromEntries(Yn.fields.map((Xn,Kn)=>[$n.fields[Kn].name,se$1(Xn,$n.fields[Kn].dataTypeID,jn)])));break}case"commandComplete":{let Yn=Wn.text.split(" "),Xn=Yn[0],Kn=parseInt(Yn[Yn.length-1],10);switch(Xn){case"INSERT":case"UPDATE":case"DELETE":case"COPY":case"MERGE":qn+=Kn;break}let ei={...$n,command:Xn,affectedRows:qn};Number.isNaN(Kn)||(ei.rowCount=Kn),M&&(ei.blob=M),C.push(ei),$n={rows:[],fields:[]};break}}}),C.length===0&&C.push({affectedRows:0,rows:[],fields:[]}),C}function bn(e){let r=e.find(E=>E.name==="parameterDescription");return r?r.dataTypeIDs:[]}u$2();u$2();u$2();function U$1(e){let r=e.length;for(let E=e.length-1;E>=0;E--){let M=e.charCodeAt(E);M>127&&M<=2047?r++:M>2047&&M<=65535&&(r+=2),M>=56320&&M<=57343&&E--}return r}var g$2,b$1,N$1,ae$1,L$2,A,ie$2,T$2,Je$1,P$1=class{constructor(r=256){this.size=r,R$2(this,A),R$2(this,g$2),R$2(this,b$1,5),R$2(this,N$1,!1),R$2(this,ae$1,new TextEncoder),R$2(this,L$2,0),x$3(this,g$2,T$3(this,A,ie$2).call(this,r))}addInt32(r){return T$3(this,A,T$2).call(this,4),h$1(this,g$2).setInt32(h$1(this,b$1),r,h$1(this,N$1)),x$3(this,b$1,h$1(this,b$1)+4),this}addInt16(r){return T$3(this,A,T$2).call(this,2),h$1(this,g$2).setInt16(h$1(this,b$1),r,h$1(this,N$1)),x$3(this,b$1,h$1(this,b$1)+2),this}addUint16(r){return T$3(this,A,T$2).call(this,2),h$1(this,g$2).setUint16(h$1(this,b$1),r,h$1(this,N$1)),x$3(this,b$1,h$1(this,b$1)+2),this}addCString(r){return r&&this.addString(r),T$3(this,A,T$2).call(this,1),h$1(this,g$2).setUint8(h$1(this,b$1),0),U$2(this,b$1)._++,this}addString(r=""){let E=U$1(r);return T$3(this,A,T$2).call(this,E),h$1(this,ae$1).encodeInto(r,new Uint8Array(h$1(this,g$2).buffer,h$1(this,b$1))),x$3(this,b$1,h$1(this,b$1)+E),this}add(r){return T$3(this,A,T$2).call(this,r.byteLength),new Uint8Array(h$1(this,g$2).buffer).set(new Uint8Array(r),h$1(this,b$1)),x$3(this,b$1,h$1(this,b$1)+r.byteLength),this}flush(r){let E=T$3(this,A,Je$1).call(this,r);return x$3(this,b$1,5),x$3(this,g$2,T$3(this,A,ie$2).call(this,this.size)),new Uint8Array(E)}};g$2=new WeakMap,b$1=new WeakMap,N$1=new WeakMap,ae$1=new WeakMap,L$2=new WeakMap,A=new WeakSet,ie$2=function(e){return new DataView(new ArrayBuffer(e))},T$2=function(e){if(h$1(this,g$2).byteLength-h$1(this,b$1)<e){let r=h$1(this,g$2).buffer,E=r.byteLength+(r.byteLength>>1)+e;x$3(this,g$2,T$3(this,A,ie$2).call(this,E)),new Uint8Array(h$1(this,g$2).buffer).set(new Uint8Array(r))}},Je$1=function(e){if(e){h$1(this,g$2).setUint8(h$1(this,L$2),e);let r=h$1(this,b$1)-(h$1(this,L$2)+1);h$1(this,g$2).setInt32(h$1(this,L$2)+1,r,h$1(this,N$1))}return h$1(this,g$2).buffer.slice(e?0:5,h$1(this,b$1))};var f=new P$1,wn=e=>{f.addInt16(3).addInt16(0);for(let M of Object.keys(e))f.addCString(M).addCString(e[M]);f.addCString("client_encoding").addCString("UTF8");let r=f.addCString("").flush(),E=r.byteLength+4;return new P$1().addInt32(E).add(r).flush()},An=()=>{let e=new DataView(new ArrayBuffer(8));return e.setInt32(0,8,!1),e.setInt32(4,80877103,!1),new Uint8Array(e.buffer)},Sn=e=>f.addCString(e).flush(112),Bn=(e,r)=>(f.addCString(e).addInt32(U$1(r)).addString(r),f.flush(112)),Dn=e=>f.addString(e).flush(112),In=e=>f.addCString(e).flush(81),xn=[],Mn=e=>{let r=e.name??"";r.length>63&&(console.error("Warning! Postgres only supports 63 characters for query names."),console.error("You supplied %s (%s)",r,r.length),console.error("This can cause conflicts and silent errors executing queries"));let E=f.addCString(r).addCString(e.text).addInt16(e.types?.length??0);return e.types?.forEach(M=>E.addInt32(M)),f.flush(80)},k$1=new P$1,Rn=(e,r)=>{for(let E=0;E<e.length;E++){let M=r?r(e[E],E):e[E];if(M===null)f.addInt16(0),k$1.addInt32(-1);else if(M instanceof ArrayBuffer||ArrayBuffer.isView(M)){let C=ArrayBuffer.isView(M)?M.buffer.slice(M.byteOffset,M.byteOffset+M.byteLength):M;f.addInt16(1),k$1.addInt32(C.byteLength),k$1.add(C)}else f.addInt16(0),k$1.addInt32(U$1(M)),k$1.addString(M)}},En=(e={})=>{let r=e.portal??"",E=e.statement??"",M=e.binary??!1,C=e.values??xn,$n=C.length;return f.addCString(r).addCString(E),f.addUint16($n),Rn(C,e.valueMapper),f.addUint16($n),f.add(k$1.flush()),f.addInt16(M?1:0),f.flush(66)},Cn=new Uint8Array([69,0,0,0,9,0,0,0,0,0]),Tn=e=>{if(!e||!e.portal&&!e.rows)return Cn;let r=e.portal??"",E=e.rows??0,M=U$1(r),C=4+M+1+4,$n=new DataView(new ArrayBuffer(1+C));return $n.setUint8(0,69),$n.setInt32(1,C,!1),new TextEncoder().encodeInto(r,new Uint8Array($n.buffer,5)),$n.setUint8(M+5,0),$n.setUint32($n.byteLength-4,E,!1),new Uint8Array($n.buffer)},Nn=(e,r)=>{let E=new DataView(new ArrayBuffer(16));return E.setInt32(0,16,!1),E.setInt16(4,1234,!1),E.setInt16(6,5678,!1),E.setInt32(8,e,!1),E.setInt32(12,r,!1),new Uint8Array(E.buffer)},Be$1=(e,r)=>{let E=new P$1;return E.addCString(r),E.flush(e)},Pn=f.addCString("P").flush(68),Un=f.addCString("S").flush(68),Ln=e=>e.name?Be$1(68,`${e.type}${e.name??""}`):e.type==="P"?Pn:Un,kn=e=>{let r=`${e.type}${e.name??""}`;return Be$1(67,r)},On=e=>f.add(e).flush(100),Vn=e=>Be$1(102,e),oe$2=e=>new Uint8Array([e,0,0,0,4]),Fn=oe$2(72),Gn=oe$2(83),Qn=oe$2(88),_n=oe$2(99),$e$1={startup:wn,password:Sn,requestSsl:An,sendSASLInitialResponseMessage:Bn,sendSCRAMClientFinalMessage:Dn,query:In,parse:Mn,bind:En,execute:Tn,describe:Ln,close:kn,flush:()=>Fn,sync:()=>Gn,end:()=>Qn,copyData:On,copyDone:()=>_n,copyFail:Vn,cancel:Nn},Ne$1={};F$2(Ne$1,{AuthenticationCleartextPassword:()=>G$1,AuthenticationMD5Password:()=>Q$1,AuthenticationOk:()=>F$1,AuthenticationSASL:()=>_,AuthenticationSASLContinue:()=>v$1,AuthenticationSASLFinal:()=>H,BackendKeyDataMessage:()=>J$1,CommandCompleteMessage:()=>Z$1,CopyDataMessage:()=>z$3,CopyResponse:()=>q,DataRowMessage:()=>ee$1,DatabaseError:()=>O$2,Field:()=>Y,NoticeMessage:()=>te$1,NotificationResponseMessage:()=>$$1,ParameterDescriptionMessage:()=>W$2,ParameterStatusMessage:()=>K$1,ReadyForQueryMessage:()=>X,RowDescriptionMessage:()=>j$3,bindComplete:()=>Ie$1,closeComplete:()=>xe$1,copyDone:()=>Te$2,emptyQuery:()=>Ce$2,noData:()=>Me$2,parseComplete:()=>De$1,portalSuspended:()=>Re$1,replicationStart:()=>Ee$1});u$2();var De$1={name:"parseComplete",length:5},Ie$1={name:"bindComplete",length:5},xe$1={name:"closeComplete",length:5},Me$2={name:"noData",length:5},Re$1={name:"portalSuspended",length:5},Ee$1={name:"replicationStart",length:4},Ce$2={name:"emptyQuery",length:4},Te$2={name:"copyDone",length:4},F$1=class{constructor(r){this.length=r,this.name="authenticationOk"}},G$1=class{constructor(r){this.length=r,this.name="authenticationCleartextPassword"}},Q$1=class{constructor(r,E){this.length=r,this.salt=E,this.name="authenticationMD5Password"}},_=class{constructor(e,r){this.length=e,this.mechanisms=r,this.name="authenticationSASL"}},v$1=class{constructor(r,E){this.length=r,this.data=E,this.name="authenticationSASLContinue"}},H=class{constructor(e,r){this.length=e,this.data=r,this.name="authenticationSASLFinal"}},O$2=class extends Error{constructor(r,E,M){super(r),this.length=E,this.name=M}},z$3=class{constructor(r,E){this.length=r,this.chunk=E,this.name="copyData"}},q=class{constructor(e,r,E,M){this.length=e,this.name=r,this.binary=E,this.columnTypes=new Array(M)}},Y=class{constructor(e,r,E,M,C,$n,qn){this.name=e,this.tableID=r,this.columnID=E,this.dataTypeID=M,this.dataTypeSize=C,this.dataTypeModifier=$n,this.format=qn}},j$3=class{constructor(r,E){this.length=r,this.fieldCount=E,this.name="rowDescription",this.fields=new Array(this.fieldCount)}},W$2=class{constructor(r,E){this.length=r,this.parameterCount=E,this.name="parameterDescription",this.dataTypeIDs=new Array(this.parameterCount)}},K$1=class{constructor(r,E,M){this.length=r,this.parameterName=E,this.parameterValue=M,this.name="parameterStatus"}},J$1=class{constructor(r,E,M){this.length=r,this.processID=E,this.secretKey=M,this.name="backendKeyData"}},$$1=class{constructor(r,E,M,C){this.length=r,this.processId=E,this.channel=M,this.payload=C,this.name="notification"}},X=class{constructor(e,r){this.length=e,this.status=r,this.name="readyForQuery"}},Z$1=class{constructor(r,E){this.length=r,this.text=E,this.name="commandComplete"}},ee$1=class{constructor(r,E){this.length=r,this.fields=E,this.name="dataRow",this.fieldCount=E.length}},te$1=class{constructor(r,E){this.length=r,this.message=E,this.name="notice"}},zn={};F$2(zn,{Parser:()=>pe$1,messages:()=>Ne$1,serialize:()=>$e$1});u$2();u$2();u$2();var Pe$2={text:0,binary:1};u$2();var vn=new ArrayBuffer(0),x$2,w$2,ce$1,le$1,V$1,ue$1=class{constructor(r=0){R$2(this,x$2,new DataView(vn)),R$2(this,w$2),R$2(this,ce$1,"utf-8"),R$2(this,le$1,new TextDecoder(h$1(this,ce$1))),R$2(this,V$1,!1),x$3(this,w$2,r)}setBuffer(r,E){x$3(this,w$2,r),x$3(this,x$2,new DataView(E))}int16(){let r=h$1(this,x$2).getInt16(h$1(this,w$2),h$1(this,V$1));return x$3(this,w$2,h$1(this,w$2)+2),r}uint16(){let r=h$1(this,x$2).getUint16(h$1(this,w$2),h$1(this,V$1));return x$3(this,w$2,h$1(this,w$2)+2),r}byte(){let r=h$1(this,x$2).getUint8(h$1(this,w$2));return U$2(this,w$2)._++,r}int32(){let r=h$1(this,x$2).getInt32(h$1(this,w$2),h$1(this,V$1));return x$3(this,w$2,h$1(this,w$2)+4),r}string(r){return h$1(this,le$1).decode(this.bytes(r))}cstring(){let r=h$1(this,w$2),E=r;for(;h$1(this,x$2).getUint8(E++)!==0;);let M=this.string(E-r-1);return x$3(this,w$2,E),M}bytes(r){let E=h$1(this,x$2).buffer.slice(h$1(this,w$2),h$1(this,w$2)+r);return x$3(this,w$2,h$1(this,w$2)+r),new Uint8Array(E)}};x$2=new WeakMap,w$2=new WeakMap,ce$1=new WeakMap,le$1=new WeakMap,V$1=new WeakMap;var Ue$2=1,Hn=4,Xe$1=Ue$2+Hn,Ze$1=new ArrayBuffer(0),S$1,B$1,D$3,o$1,c,Le$2,et,tt,nt$1,rt$1,st,it$1,at$1,ke$1,ot,ut,ct,lt$1,pt$1,dt,ft,mt$1,Oe$1,pe$1=class{constructor(){R$2(this,c),R$2(this,S$1,new DataView(Ze$1)),R$2(this,B$1,0),R$2(this,D$3,0),R$2(this,o$1,new ue$1)}parse(r,E){T$3(this,c,et).call(this,ArrayBuffer.isView(r)?r.buffer.slice(r.byteOffset,r.byteOffset+r.byteLength):r);let M=h$1(this,D$3)+h$1(this,B$1),C=h$1(this,D$3);for(;C+Xe$1<=M;){let $n=h$1(this,S$1).getUint8(C),qn=h$1(this,S$1).getUint32(C+Ue$2,!1),jn=Ue$2+qn;if(jn+C<=M&&qn>0){let Wn;try{Wn=T$3(this,c,tt).call(this,C+Xe$1,$n,qn,h$1(this,S$1).buffer)}catch(Yn){throw T$3(this,c,Le$2).call(this),Yn}E(Wn),C+=jn}else break}C===M?T$3(this,c,Le$2).call(this):(x$3(this,B$1,M-C),x$3(this,D$3,C))}};S$1=new WeakMap,B$1=new WeakMap,D$3=new WeakMap,o$1=new WeakMap,c=new WeakSet,Le$2=function(){x$3(this,S$1,new DataView(Ze$1)),x$3(this,B$1,0),x$3(this,D$3,0)},et=function(e){if(h$1(this,B$1)>0){let r=h$1(this,B$1)+e.byteLength;if(r+h$1(this,D$3)>h$1(this,S$1).byteLength){let E;if(r<=h$1(this,S$1).byteLength&&h$1(this,D$3)>=h$1(this,B$1))E=h$1(this,S$1).buffer;else{let M=h$1(this,S$1).byteLength*2;for(;r>=M;)M*=2;E=new ArrayBuffer(M)}new Uint8Array(E).set(new Uint8Array(h$1(this,S$1).buffer,h$1(this,D$3),h$1(this,B$1))),x$3(this,S$1,new DataView(E)),x$3(this,D$3,0)}new Uint8Array(h$1(this,S$1).buffer).set(new Uint8Array(e),h$1(this,D$3)+h$1(this,B$1)),x$3(this,B$1,r)}else x$3(this,S$1,new DataView(e)),x$3(this,D$3,0),x$3(this,B$1,e.byteLength)},tt=function(e,r,E,M){switch(r){case 50:return Ie$1;case 49:return De$1;case 51:return xe$1;case 110:return Me$2;case 115:return Re$1;case 99:return Te$2;case 87:return Ee$1;case 73:return Ce$2;case 68:return T$3(this,c,pt$1).call(this,e,E,M);case 67:return T$3(this,c,rt$1).call(this,e,E,M);case 90:return T$3(this,c,nt$1).call(this,e,E,M);case 65:return T$3(this,c,ot).call(this,e,E,M);case 82:return T$3(this,c,mt$1).call(this,e,E,M);case 83:return T$3(this,c,dt).call(this,e,E,M);case 75:return T$3(this,c,ft).call(this,e,E,M);case 69:return T$3(this,c,Oe$1).call(this,e,E,M,"error");case 78:return T$3(this,c,Oe$1).call(this,e,E,M,"notice");case 84:return T$3(this,c,ut).call(this,e,E,M);case 116:return T$3(this,c,lt$1).call(this,e,E,M);case 71:return T$3(this,c,it$1).call(this,e,E,M);case 72:return T$3(this,c,at$1).call(this,e,E,M);case 100:return T$3(this,c,st).call(this,e,E,M);default:return new O$2("received invalid response: "+r.toString(16),E,"error")}},nt$1=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).string(1);return new X(r,M)},rt$1=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).cstring();return new Z$1(r,M)},st=function(e,r,E){let M=E.slice(e,e+(r-4));return new z$3(r,new Uint8Array(M))},it$1=function(e,r,E){return T$3(this,c,ke$1).call(this,e,r,E,"copyInResponse")},at$1=function(e,r,E){return T$3(this,c,ke$1).call(this,e,r,E,"copyOutResponse")},ke$1=function(e,r,E,M){h$1(this,o$1).setBuffer(e,E);let C=h$1(this,o$1).byte()!==0,$n=h$1(this,o$1).int16(),qn=new q(r,M,C,$n);for(let jn=0;jn<$n;jn++)qn.columnTypes[jn]=h$1(this,o$1).int16();return qn},ot=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).int32(),C=h$1(this,o$1).cstring(),$n=h$1(this,o$1).cstring();return new $$1(r,M,C,$n)},ut=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).int16(),C=new j$3(r,M);for(let $n=0;$n<M;$n++)C.fields[$n]=T$3(this,c,ct).call(this);return C},ct=function(){let e=h$1(this,o$1).cstring(),r=h$1(this,o$1).int32(),E=h$1(this,o$1).int16(),M=h$1(this,o$1).int32(),C=h$1(this,o$1).int16(),$n=h$1(this,o$1).int32(),qn=h$1(this,o$1).int16()===0?Pe$2.text:Pe$2.binary;return new Y(e,r,E,M,C,$n,qn)},lt$1=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).uint16(),C=new W$2(r,M);for(let $n=0;$n<M;$n++)C.dataTypeIDs[$n]=h$1(this,o$1).int32();return C},pt$1=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).int16(),C=new Array(M);for(let $n=0;$n<M;$n++){let qn=h$1(this,o$1).int32();C[$n]=qn===-1?null:h$1(this,o$1).string(qn)}return new ee$1(r,C)},dt=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).cstring(),C=h$1(this,o$1).cstring();return new K$1(r,M,C)},ft=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).int32(),C=h$1(this,o$1).int32();return new J$1(r,M,C)},mt$1=function(e,r,E){h$1(this,o$1).setBuffer(e,E);let M=h$1(this,o$1).int32();switch(M){case 0:return new F$1(r);case 3:return new G$1(r);case 5:return new Q$1(r,h$1(this,o$1).bytes(4));case 10:{let C=[];for(;;){let $n=h$1(this,o$1).cstring();if($n.length===0)return new _(r,C);C.push($n)}}case 11:return new v$1(r,h$1(this,o$1).string(r-8));case 12:return new H(r,h$1(this,o$1).string(r-8));default:throw new Error("Unknown authenticationOk message type "+M)}},Oe$1=function(e,r,E,M){h$1(this,o$1).setBuffer(e,E);let C={},$n=h$1(this,o$1).string(1);for(;$n!=="\0";)C[$n]=h$1(this,o$1).cstring(),$n=h$1(this,o$1).string(1);let qn=C.M,jn=M==="notice"?new te$1(r,qn):new O$2(qn,r,M);return jn.severity=C.S,jn.code=C.C,jn.detail=C.D,jn.hint=C.H,jn.position=C.P,jn.internalPosition=C.p,jn.internalQuery=C.q,jn.where=C.W,jn.schema=C.s,jn.table=C.t,jn.column=C.c,jn.dataType=C.d,jn.constraint=C.n,jn.file=C.F,jn.line=C.L,jn.routine=C.R,jn};u$2();u$2();var o={part:"part",container:"container"};function s(e,r,...E){let M=e.length-1,C=E.length-1;if(C!==-1){if(C===0){e[M]=e[M]+E[0]+r;return}e[M]=e[M]+E[0],e.push(...E.slice(1,C)),e.push(E[C]+r)}}function y$2(e,...r){let E=[e[0]];E.raw=[e.raw[0]];let M=[];for(let C=0;C<r.length;C++){let $n=r[C],qn=C+1;if($n?._templateType===o.part){s(E,e[qn],$n.str),s(E.raw,e.raw[qn],$n.str);continue}if($n?._templateType===o.container){s(E,e[qn],...$n.strings),s(E.raw,e.raw[qn],...$n.strings.raw),M.push(...$n.values);continue}E.push(e[qn]),E.raw.push(e.raw[qn]),M.push($n)}return{_templateType:"container",strings:E,values:M}}function g$1(e,...r){let{strings:E,values:M}=y$2(e,...r);return{query:[E[0],...M.flatMap((C,$n)=>[`$${$n+1}`,E[$n+1]])].join(""),params:M}}u$2();var x$1=class extends O$2{constructor(){super("Transaction was rolled back instead of committed",0,"error"),this.severity="ERROR",this.code="25P02"}};function P(e){let r=e.e;return r.query=e.query,r.params=e.params,r.queryOptions=e.options,r}u$2();var T$1,p$1,t$1,u$1,R$1,m$1,F,D$2,z$2=class{constructor(){R$2(this,t$1),this.serializers={...cn},this.parsers={...un},R$2(this,T$1,!1),R$2(this,p$1,!1)}async _initArrayTypes({force:r=!1}={}){if(h$1(this,T$1)&&!r)return;x$3(this,T$1,!0);let E=await this.query(`
      SELECT b.oid, b.typarray
      FROM pg_catalog.pg_type a
      LEFT JOIN pg_catalog.pg_type b ON b.oid = a.typelem
      WHERE a.typcategory = 'A'
      GROUP BY b.oid, b.typarray
      ORDER BY b.oid
    `);for(let M of E.rows)this.serializers[M.typarray]=C=>We$1(C,this.serializers[M.oid],M.typarray),this.parsers[M.typarray]=C=>mn(C,this.parsers[M.oid],M.typarray)}async refreshArrayTypes(){await this._initArrayTypes({force:!0})}async query(r,E,M){return await this._checkReady(),await this._runExclusiveTransaction(async()=>await T$3(this,t$1,R$1).call(this,r,E,M))}async sql(r,...E){let{query:M,params:C}=g$1(r,...E);return await this.query(M,C)}async exec(r,E){return await this._checkReady(),await this._runExclusiveTransaction(async()=>await T$3(this,t$1,m$1).call(this,r,E))}async describeQuery(r,E){return await this._checkReady(),await this._runExclusiveTransaction(()=>this._runExclusiveQuery(()=>T$3(this,t$1,F).call(this,r,E)))}async transaction(r){return await this._checkReady(),await this._runExclusiveTransaction(async()=>{await T$3(this,t$1,m$1).call(this,"BEGIN"),x$3(this,p$1,!0);let E=!1,M=()=>{if(E)throw new Error("Transaction is closed")},C={query:async($n,qn,jn)=>(M(),await T$3(this,t$1,R$1).call(this,$n,qn,jn)),sql:async($n,...qn)=>{M();let{query:jn,params:Wn}=g$1($n,...qn);return await T$3(this,t$1,R$1).call(this,jn,Wn)},exec:async($n,qn)=>(M(),await T$3(this,t$1,m$1).call(this,$n,qn)),rollback:async()=>{M(),await T$3(this,t$1,m$1).call(this,"ROLLBACK"),E=!0},listen:async($n,qn)=>(M(),await this.listen($n,qn,C)),get closed(){return E}};try{let $n=await r(C);if(!E){E=!0;let[qn]=await T$3(this,t$1,m$1).call(this,"COMMIT");if(qn.command==="ROLLBACK")throw P({e:new x$1,query:"COMMIT",params:void 0,options:void 0})}return x$3(this,p$1,!1),$n}catch($n){throw E||(E=!0,await T$3(this,t$1,m$1).call(this,"ROLLBACK")),x$3(this,p$1,!1),$n}})}async runExclusive(r){return await this._runExclusiveQuery(r)}};T$1=new WeakMap,p$1=new WeakMap,t$1=new WeakSet,u$1=async function(e,r={}){return await this.execProtocolStream(e,{...r,syncToFs:!1})},R$1=async function(e,r=[],E){return await this._runExclusiveQuery(async()=>{T$3(this,t$1,D$2).call(this,"runQuery",e,r,E),await this._handleBlob(E?.blob);let M=[];try{let $n=await T$3(this,t$1,u$1).call(this,$e$1.parse({text:e,types:E?.paramTypes}),E),qn=bn(await T$3(this,t$1,u$1).call(this,$e$1.describe({type:"S"}),E)),jn=r.map((Wn,Yn)=>{let Xn=qn[Yn];if(Wn==null)return null;let Kn=E?.serializers?.[Xn]??this.serializers[Xn];return Kn?Kn(Wn):Wn.toString()});M=[...$n,...await T$3(this,t$1,u$1).call(this,$e$1.bind({values:jn}),E),...await T$3(this,t$1,u$1).call(this,$e$1.describe({type:"P"}),E),...await T$3(this,t$1,u$1).call(this,$e$1.execute({}),E)]}catch($n){throw $n instanceof O$2?P({e:$n,options:E,params:r,query:e}):$n}finally{M.push(...await T$3(this,t$1,u$1).call(this,$e$1.sync(),E))}await this._cleanupBlob(),h$1(this,p$1)||await this.syncToFs();let C=await this._getWrittenBlob();return hn(M,this.parsers,E,C)[0]})},m$1=async function(e,r){return await this._runExclusiveQuery(async()=>{T$3(this,t$1,D$2).call(this,"runExec",e,r),await this._handleBlob(r?.blob);let E=[];try{E=await T$3(this,t$1,u$1).call(this,$e$1.query(e),r)}catch(C){throw C instanceof O$2?P({e:C,options:r,params:void 0,query:e}):C}finally{E.push(...await T$3(this,t$1,u$1).call(this,$e$1.sync(),r))}this._cleanupBlob(),h$1(this,p$1)||await this.syncToFs();let M=await this._getWrittenBlob();return hn(E,this.parsers,r,M)})},F=async function(e,r){let E=[];try{await T$3(this,t$1,u$1).call(this,$e$1.parse({text:e,types:r?.paramTypes}),r),E=await T$3(this,t$1,u$1).call(this,$e$1.describe({type:"S"}),r)}catch(jn){throw jn instanceof O$2?P({e:jn,options:r,params:void 0,query:e}):jn}finally{E.push(...await T$3(this,t$1,u$1).call(this,$e$1.sync(),r))}let M=E.find(jn=>jn.name==="parameterDescription"),C=E.find(jn=>jn.name==="rowDescription"),$n=M?.dataTypeIDs.map(jn=>({dataTypeID:jn,serializer:this.serializers[jn]}))??[],qn=C?.fields.map(jn=>({name:jn.name,dataTypeID:jn.dataTypeID,parser:this.parsers[jn.dataTypeID]}))??[];return{queryParams:$n,resultFields:qn}},D$2=function(...e){this.debug>0&&console.log(...e)};u$2();var y$1=Object.defineProperty,h=(e,r)=>{for(var E in r)y$1(e,E,{get:r[E],enumerable:!0})},w$1={};h(w$1,{IN_NODE:()=>u,WASM_PREFIX:()=>S,copyDir:()=>p,getFsBundle:()=>k,instantiateWasm:()=>v,pathExists:()=>j$2,pgliteProc:()=>T,rmdirRecursive:()=>g,startArtifactDownload:()=>d,toPostgresName:()=>W$1,uuid:()=>D$1});function b(){let e=process.type;return e==="renderer"||e==="worker"||e==="service-worker"}var u=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string"&&!b(),S="/pglite",T=globalThis&&typeof globalThis.process<"u"?globalThis.process:{exitCode:void 0},l=new Map;async function d(e){u||l.has(e.toString())||l.set(e.toString(),fetch(e))}var m=new Map;async function v(e,r){if(typeof r!="function")return{instance:await WebAssembly.instantiate(r,e),module:r};let E=r();if(m.has(E.toString())){let M=m.get(E.toString());return{instance:await WebAssembly.instantiate(M,e),module:M}}if(u){let M=await(await __vitePreload(async()=>{const{readFile:qn}=await import("./__vite-browser-external-BkiAkXrA.js");return{readFile:qn}},[])).readFile(E),{module:C,instance:$n}=await WebAssembly.instantiate(M,e);return m.set(E.toString(),C),{instance:$n,module:C}}else{l.has(E.toString())||d(E);let M=await l.get(E.toString()),{module:C,instance:$n}=await WebAssembly.instantiateStreaming(M.clone(),e);return m.set(E.toString(),C),{instance:$n,module:C}}}async function k(e){return u?(await(await __vitePreload(async()=>{const{readFile:r}=await import("./__vite-browser-external-BkiAkXrA.js");return{readFile:r}},[])).readFile(e)).buffer:(d(e),(await l.get(e.toString())).clone().arrayBuffer())}var D$1=()=>{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let e=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(e);else for(let E=0;E<e.length;E++)e[E]=Math.floor(Math.random()*256);e[6]=e[6]&15|64,e[8]=e[8]&63|128;let r=[];return e.forEach(E=>{r.push(E.toString(16).padStart(2,"0"))}),r.slice(0,4).join("")+"-"+r.slice(4,6).join("")+"-"+r.slice(6,8).join("")+"-"+r.slice(8,10).join("")+"-"+r.slice(10).join("")};function W$1(e){let r;return e.startsWith('"')&&e.endsWith('"')?r=e.substring(1,e.length-1):r=e.toLowerCase(),r}function g(e,r){try{let E=e.readdir(r).filter(M=>M!=="."&&M!=="..");for(let M of E){let C=r+"/"+M;try{e.readdir(C),g(e,C)}catch{e.unlink(C)}}e.rmdir(r)}catch{try{e.unlink(r)}catch{}}}function j$2(e,r){try{return e.stat(r),!0}catch(E){if(E.name==="ErrnoError"&&E.errno===44)return!1;throw E}}function p(e,r,E,M=!0){let C=e.stat(r);if(!e.isDir(C.mode))throw new Error(`copyDir: '${r}' is not a directory`);e.mkdirTree(E,C.mode);for(let $n of e.readdir(r)){if($n==="."||$n==="..")continue;let qn=`${r}/${$n}`,jn=`${E}/${$n}`,Wn=e.lstat(qn);if(e.isDir(Wn.mode))M&&p(e,qn,jn,!0);else if(e.isLink(Wn.mode)){try{e.unlink(jn)}catch{}e.symlink(e.readlink(qn),jn)}else e.isFile(Wn.mode)&&(e.writeFile(jn,e.readFile(qn),{mode:Wn.mode,canOwn:!0}),e.utime(jn,Wn.atime.getTime(),Wn.mtime.getTime()))}e.utime(E,C.atime.getTime(),C.mtime.getTime())}var B=D$4((e,r)=>{u$2();var E=9007199254740991,M=(function(ni){return ni})();function C(ni){return ni===M}function $n(ni){return typeof ni=="string"||Object.prototype.toString.call(ni)=="[object String]"}function qn(ni){return Object.prototype.toString.call(ni)=="[object Date]"}function jn(ni){return ni!==null&&typeof ni=="object"}function Wn(ni){return typeof ni=="function"}function Yn(ni){return typeof ni=="number"&&ni>-1&&ni%1==0&&ni<=E}function Xn(ni){return Object.prototype.toString.call(ni)=="[object Array]"}function Kn(ni){return jn(ni)&&!Wn(ni)&&Yn(ni.length)}function ei(ni){return Object.prototype.toString.call(ni)=="[object ArrayBuffer]"}function Jn(ni,Zn){return Array.prototype.map.call(ni,Zn)}function ii(ni,Zn){var ti=M;return Wn(Zn)&&Array.prototype.every.call(ni,function(ai,ci,si){var li=Zn(ai,ci,si);return li&&(ti=ai),!li}),ti}function oi(ni){return Object.assign.apply(null,arguments)}function ri(ni){var Zn,ti,ai;if($n(ni)){for(ti=ni.length,ai=new Uint8Array(ti),Zn=0;Zn<ti;Zn++)ai[Zn]=ni.charCodeAt(Zn)&255;return ai}return ei(ni)?new Uint8Array(ni):jn(ni)&&ei(ni.buffer)?new Uint8Array(ni.buffer):Kn(ni)?new Uint8Array(ni):jn(ni)&&Wn(ni.toString)?ri(ni.toString()):new Uint8Array}r.exports.MAX_SAFE_INTEGER=E,r.exports.isUndefined=C,r.exports.isString=$n,r.exports.isObject=jn,r.exports.isDateTime=qn,r.exports.isFunction=Wn,r.exports.isArray=Xn,r.exports.isArrayLike=Kn,r.exports.isArrayBuffer=ei,r.exports.map=Jn,r.exports.find=ii,r.exports.extend=oi,r.exports.toUint8Array=ri}),j$1=D$4((e,r)=>{u$2();var E="\0";r.exports={NULL_CHAR:E,TMAGIC:"ustar"+E+"00",OLDGNU_MAGIC:"ustar  "+E,REGTYPE:0,LNKTYPE:1,SYMTYPE:2,CHRTYPE:3,BLKTYPE:4,DIRTYPE:5,FIFOTYPE:6,CONTTYPE:7,TSUID:parseInt("4000",8),TSGID:parseInt("2000",8),TSVTX:parseInt("1000",8),TUREAD:parseInt("0400",8),TUWRITE:parseInt("0200",8),TUEXEC:parseInt("0100",8),TGREAD:parseInt("0040",8),TGWRITE:parseInt("0020",8),TGEXEC:parseInt("0010",8),TOREAD:parseInt("0004",8),TOWRITE:parseInt("0002",8),TOEXEC:parseInt("0001",8),TPERMALL:parseInt("0777",8),TPERMMASK:parseInt("0777",8)}}),ee=D$4((e,r)=>{u$2();var E=B(),M=j$1(),C=512,$n=M.TPERMALL,qn=0,jn=0,Wn=[["name",100,0,function(Zn,ti){return Kn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ii(Zn.slice(ti,ti+ai[1]))}],["mode",8,100,function(Zn,ti){var ai=Zn[ti[0]]||$n;return ai=ai&M.TPERMMASK,ei(ai,ti[1],$n)},function(Zn,ti,ai){var ci=oi(Zn.slice(ti,ti+ai[1]));return ci&=M.TPERMMASK,ci}],["uid",8,108,function(Zn,ti){return ei(Zn[ti[0]],ti[1],qn)},function(Zn,ti,ai){return oi(Zn.slice(ti,ti+ai[1]))}],["gid",8,116,function(Zn,ti){return ei(Zn[ti[0]],ti[1],jn)},function(Zn,ti,ai){return oi(Zn.slice(ti,ti+ai[1]))}],["size",12,124,function(Zn,ti){return ei(Zn.data.length,ti[1])},function(Zn,ti,ai){return oi(Zn.slice(ti,ti+ai[1]))}],["modifyTime",12,136,function(Zn,ti){return Jn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ri(Zn.slice(ti,ti+ai[1]))}],["checksum",8,148,function(Zn,ti){return"        "},function(Zn,ti,ai){return oi(Zn.slice(ti,ti+ai[1]))}],["type",1,156,function(Zn,ti){return""+(parseInt(Zn[ti[0]],10)||0)%8},function(Zn,ti,ai){return(parseInt(String.fromCharCode(Zn[ti]),10)||0)%8}],["linkName",100,157,function(Zn,ti){return""},function(Zn,ti,ai){return ii(Zn.slice(ti,ti+ai[1]))}],["ustar",8,257,function(Zn,ti){return M.TMAGIC},function(Zn,ti,ai){return Xn(ii(Zn.slice(ti,ti+ai[1]),!0))},function(Zn,ti){return Zn[ti[0]]==M.TMAGIC||Zn[ti[0]]==M.OLDGNU_MAGIC}],["owner",32,265,function(Zn,ti){return Kn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ii(Zn.slice(ti,ti+ai[1]))}],["group",32,297,function(Zn,ti){return Kn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ii(Zn.slice(ti,ti+ai[1]))}],["majorNumber",8,329,function(Zn,ti){return""},function(Zn,ti,ai){return oi(Zn.slice(ti,ti+ai[1]))}],["minorNumber",8,337,function(Zn,ti){return""},function(Zn,ti,ai){return oi(Zn.slice(ti,ti+ai[1]))}],["prefix",131,345,function(Zn,ti){return Kn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ii(Zn.slice(ti,ti+ai[1]))}],["accessTime",12,476,function(Zn,ti){return Jn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ri(Zn.slice(ti,ti+ai[1]))}],["createTime",12,488,function(Zn,ti){return Jn(Zn[ti[0]],ti[1])},function(Zn,ti,ai){return ri(Zn.slice(ti,ti+ai[1]))}]],Yn=(function(Zn){var ti=Zn[Zn.length-1];return ti[2]+ti[1]})(Wn);function Xn(Zn){if(Zn.length==8){var ti=Zn.split("");if(ti[5]==M.NULL_CHAR)return(ti[6]==" "||ti[6]==M.NULL_CHAR)&&(ti[6]="0"),(ti[7]==" "||ti[7]==M.NULL_CHAR)&&(ti[7]="0"),ti=ti.join(""),ti==M.TMAGIC?ti:Zn;if(ti[7]==M.NULL_CHAR)return ti[5]==M.NULL_CHAR&&(ti[5]=" "),ti[6]==M.NULL_CHAR&&(ti[6]=" "),ti==M.OLDGNU_MAGIC?ti:Zn}return Zn}function Kn(Zn,ti){return ti-=1,E.isUndefined(Zn)&&(Zn=""),Zn=(""+Zn).substr(0,ti),Zn+M.NULL_CHAR}function ei(Zn,ti,ai){for(ai=parseInt(ai)||0,ti-=1,Zn=(parseInt(Zn)||ai).toString(8).substr(-ti,ti);Zn.length<ti;)Zn="0"+Zn;return Zn+M.NULL_CHAR}function Jn(Zn,ti){if(E.isDateTime(Zn))Zn=Math.floor(1*Zn/1e3);else if(Zn=parseInt(Zn,10),isFinite(Zn)){if(Zn<=0)return""}else Zn=Math.floor(1*new Date/1e3);return ei(Zn,ti,0)}function ii(Zn,ti){var ai=String.fromCharCode.apply(null,Zn);if(ti)return ai;var ci=ai.indexOf(M.NULL_CHAR);return ci>=0?ai.substr(0,ci):ai}function oi(Zn){var ti=String.fromCharCode.apply(null,Zn);return parseInt(ti.replace(/^0+$/g,""),8)||0}function ri(Zn){return Zn.length==0||Zn[0]==0?null:new Date(1e3*oi(Zn))}function ni(Zn,ti,ai){var ci=parseInt(ti,10)||0,si=Math.min(ci+Yn,Zn.length),li=0,di=0,mi=0;ai&&Wn.every(function(pi){return pi[0]=="checksum"?(di=ci+pi[2],mi=di+pi[1],!1):!0});for(var fi=32,_i=ci;_i<si;_i++){var gi=_i>=di&&_i<mi?fi:Zn[_i];li=(li+gi)%262144}return li}r.exports.recordSize=C,r.exports.defaultFileMode=$n,r.exports.defaultUid=qn,r.exports.defaultGid=jn,r.exports.posixHeader=Wn,r.exports.effectiveHeaderSize=Yn,r.exports.calculateChecksum=ni,r.exports.formatTarString=Kn,r.exports.formatTarNumber=ei,r.exports.formatTarDateTime=Jn,r.exports.parseTarString=ii,r.exports.parseTarNumber=oi,r.exports.parseTarDateTime=ri}),Fe$1=D$4((e,r)=>{u$2();var E=j$1(),M=B(),C=ee();function $n(Kn){return C.recordSize}function qn(Kn){return Math.ceil(Kn.data.length/C.recordSize)*C.recordSize}function jn(Kn){var ei=0;return Kn.forEach(function(Jn){ei+=$n()+qn(Jn)}),ei+=C.recordSize*2,new Uint8Array(ei)}function Wn(Kn,ei,Jn){Jn=parseInt(Jn)||0;var ii=Jn;C.posixHeader.forEach(function(ti){for(var ai=ti[3](ei,ti),ci=ai.length,si=0;si<ci;si+=1)Kn[ii+si]=ai.charCodeAt(si)&255;ii+=ti[1]});var oi=M.find(C.posixHeader,function(ti){return ti[0]=="checksum"});if(oi){var ri=C.calculateChecksum(Kn,Jn,!0),ni=C.formatTarNumber(ri,oi[1]-2)+E.NULL_CHAR+" ";ii=Jn+oi[2];for(var Zn=0;Zn<ni.length;Zn+=1)Kn[ii]=ni.charCodeAt(Zn)&255,ii++}return Jn+$n()}function Yn(Kn,ei,Jn){return Jn=parseInt(Jn,10)||0,Kn.set(ei.data,Jn),Jn+qn(ei)}function Xn(Kn){Kn=M.map(Kn,function(ii){return M.extend({},ii,{data:M.toUint8Array(ii.data)})});var ei=jn(Kn),Jn=0;return Kn.forEach(function(ii){Jn=Wn(ei,ii,Jn),Jn=Yn(ei,ii,Jn)}),ei}r.exports.tar=Xn}),he=D$4((e,r)=>{u$2();var E=j$1(),M=B(),C=ee(),$n={extractData:!0,checkHeader:!0,checkChecksum:!0,checkFileSize:!0},qn={size:!0,checksum:!0,ustar:!0},jn={unexpectedEndOfFile:"Unexpected end of file.",fileCorrupted:"File is corrupted.",checksumCheckFailed:"Checksum check failed."};function Wn(oi){return C.recordSize}function Yn(oi){return Math.ceil(oi/C.recordSize)*C.recordSize}function Xn(oi,ri){for(var ni=ri,Zn=Math.min(oi.length,ri+C.recordSize*2),ti=ni;ti<Zn;ti++)if(oi[ti]!=0)return!1;return!0}function Kn(oi,ri,ni){if(oi.length-ri<C.recordSize){if(ni.checkFileSize)throw new Error(jn.unexpectedEndOfFile);return null}ri=parseInt(ri)||0;var Zn={},ti=ri;if(C.posixHeader.forEach(function(si){Zn[si[0]]=si[4](oi,ti,si),ti+=si[1]}),Zn.type!=0&&(Zn.size=0),ni.checkHeader&&C.posixHeader.forEach(function(si){if(M.isFunction(si[5])&&!si[5](Zn,si)){var li=new Error(jn.fileCorrupted);throw li.data={offset:ri+si[2],field:si[0]},li}}),ni.checkChecksum){var ai=C.calculateChecksum(oi,ri,!0);if(ai!=Zn.checksum){var ci=new Error(jn.checksumCheckFailed);throw ci.data={offset:ri,header:Zn,checksum:ai},ci}}return Zn}function ei(oi,ri,ni,Zn){return Zn.extractData?ni.size<=0?new Uint8Array:oi.slice(ri,ri+ni.size):null}function Jn(oi,ri){var ni={};return C.posixHeader.forEach(function(Zn){var ti=Zn[0];qn[ti]||(ni[ti]=oi[ti])}),ni.isOldGNUFormat=oi.ustar==E.OLDGNU_MAGIC,ri&&(ni.data=ri),ni}function ii(oi,ri){ri=M.extend({},$n,ri);for(var ni=[],Zn=0,ti=oi.length;ti-Zn>=C.recordSize;){oi=M.toUint8Array(oi);var ai=Kn(oi,Zn,ri);if(!ai)break;Zn+=Wn();var ci=ei(oi,Zn,ai,ri);if(ni.push(Jn(ai,ci)),Zn+=Yn(ai.size),Xn(oi,Zn))break}return ni}r.exports.untar=ii}),Ae$1=D$4((e,r)=>{u$2();var E=B(),M=j$1(),C=Fe$1(),$n=he();E.extend(r.exports,C,$n,M)});u$2();u$2();var O$1=L$3(Ae$1());async function ne$1(e,r,E="pgdata",M="auto"){let C=gr(e,r),[$n,qn]=await vr(C,M),jn=E+(qn?".tar.gz":".tar"),Wn=qn?"application/x-gzip":"application/x-tar";return typeof File<"u"?new File([$n],jn,{type:Wn}):new Blob([$n],{type:Wn})}var pr=["application/x-gtar","application/x-tar+gzip","application/x-gzip","application/gzip"];async function Kr(e,r,E){let M=new Uint8Array(await r.arrayBuffer()),C=typeof File<"u"&&r instanceof File?r.name:void 0;(pr.includes(r.type)||C?.endsWith(".tgz")||C?.endsWith(".tar.gz"))&&(M=await be$1(M));let $n;try{$n=(0,O$1.untar)(M)}catch(Wn){if(Wn instanceof Error&&Wn.message.includes("File is corrupted"))M=await be$1(M),$n=(0,O$1.untar)(M);else throw Wn}let qn=new Set,jn=Wn=>{let Yn=Wn.replace(/\/+$/,"");Yn.length&&!qn.has(Yn)&&(e.mkdirTree(Yn),qn.add(Yn))};for(let Wn of $n){let Yn=`${E}/${Wn.name}`;if(jn(Yn.split("/").slice(0,-1).join("/")),Wn.type===O$1.REGTYPE){e.writeFile(Yn,Wn.data);let Xn=wr(Wn.modifyTime);e.utime(Yn,Xn,Xn)}else Wn.type===O$1.DIRTYPE&&jn(Yn)}}function Sr(e,r){let E=[],M=C=>{e.readdir(C).forEach($n=>{if($n==="."||$n==="..")return;let qn=C+"/"+$n,jn=e.stat(qn),Wn=e.isFile(jn.mode)?e.readFile(qn,{encoding:"binary"}):new Uint8Array(0);E.push({name:qn.substring(r.length),mode:jn.mode,size:jn.size,type:e.isFile(jn.mode)?O$1.REGTYPE:O$1.DIRTYPE,modifyTime:jn.mtime,data:Wn}),e.isDir(jn.mode)&&M(qn)})};return M(r),E}function gr(e,r){let E=Sr(e,r);return(0,O$1.tar)(E)}async function vr(e,r="auto"){if(r==="none")return[e,!1];if(typeof CompressionStream<"u")return[await Er(e),!0];if(typeof process<"u"&&process.versions&&process.versions.node)return[await Fr(e),!0];if(r==="auto")return[e,!1];throw new Error("Compression not supported in this environment")}async function Er(e){let r=new CompressionStream("gzip"),E=r.writable.getWriter(),M=r.readable.getReader();E.write(e),E.close();let C=[];for(;;){let{value:jn,done:Wn}=await M.read();if(Wn)break;jn&&C.push(jn)}let $n=new Uint8Array(C.reduce((jn,Wn)=>jn+Wn.length,0)),qn=0;return C.forEach(jn=>{$n.set(jn,qn),qn+=jn.length}),$n}async function Fr(e){let{promisify:r}=await __vitePreload(()=>import("./__vite-browser-external-BkiAkXrA.js"),[]),{gzip:E}=await __vitePreload(async()=>{const{gzip:M}=await import("./__vite-browser-external-BkiAkXrA.js");return{gzip:M}},[]);return await r(E)(e)}async function be$1(e){if(typeof CompressionStream<"u")return await yr(e);if(typeof process<"u"&&process.versions&&process.versions.node)return await hr(e);throw new Error("Unsupported environment for decompression")}async function yr(e){let r=new DecompressionStream("gzip"),E=r.writable.getWriter(),M=r.readable.getReader();E.write(e),E.close();let C=[];for(;;){let{value:jn,done:Wn}=await M.read();if(Wn)break;jn&&C.push(jn)}let $n=new Uint8Array(C.reduce((jn,Wn)=>jn+Wn.length,0)),qn=0;return C.forEach(jn=>{$n.set(jn,qn),qn+=jn.length}),$n}async function hr(e){let{promisify:r}=await __vitePreload(()=>import("./__vite-browser-external-BkiAkXrA.js"),[]),{gunzip:E}=await __vitePreload(async()=>{const{gunzip:M}=await import("./__vite-browser-external-BkiAkXrA.js");return{gunzip:M}},[]);return await r(E)(e)}function wr(e){return e?typeof e=="number"?e*1e3:e.getTime():Date.now()}u$2();u$2();u$2();async function Ar(moduleArg={}){var Module=moduleArg,ENVIRONMENT_IS_WEB=!!globalThis.window,ENVIRONMENT_IS_WORKER=!!globalThis.WorkerGlobalScope,ENVIRONMENT_IS_NODE=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(ENVIRONMENT_IS_NODE){let{createRequire:e}=await __vitePreload(()=>import("./__vite-browser-external-BkiAkXrA.js"),[]);var require=e(import.meta.url)}var programArgs=[],thisProgram="./this.program",quit_=(e,r)=>{throw r},_scriptName=import.meta.url,scriptDirectory="";function locateFile(e){return Module.locateFile?Module.locateFile(e,scriptDirectory):scriptDirectory+e}var readAsync,readBinary;if(ENVIRONMENT_IS_NODE){var fs=require("node:fs");_scriptName.startsWith("file:")&&(scriptDirectory=require("node:path").dirname(require("node:url").fileURLToPath(_scriptName))+"/"),readBinary=e=>{e=isFileURI(e)?new URL(e):e;var r=fs.readFileSync(e);return r},readAsync=async(e,r=!0)=>{e=isFileURI(e)?new URL(e):e;var E=fs.readFileSync(e,r?void 0:"utf8");return E},process.argv.length>1&&(thisProgram=process.argv[1].replace(/\\/g,"/")),programArgs=process.argv.slice(2),quit_=(e,r)=>{throw process.exitCode=e,r}}else if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){try{scriptDirectory=new URL(".",_scriptName).href}catch{}ENVIRONMENT_IS_WORKER&&(readBinary=e=>{var r=new XMLHttpRequest;return r.open("GET",e,!1),r.responseType="arraybuffer",r.send(null),new Uint8Array(r.response)}),readAsync=async e=>{var r=await fetch(e,{credentials:"same-origin"});if(r.ok)return r.arrayBuffer();throw new Error(r.status+" : "+r.url)}}var out=console.log.bind(console),err=console.error.bind(console),dynamicLibraries=[],wasmBinary,ABORT=!1,EXITSTATUS,isFileURI=e=>e.startsWith("file://");class EmscriptenEH{}class EmscriptenSjLj extends EmscriptenEH{}var runtimeInitialized=!1,runtimeExited=!1;function getMemoryBuffer(){return wasmMemory.buffer}function updateMemoryViews(){if(!HEAP8?.buffer?.resizable){var e=getMemoryBuffer();HEAP8=new Int8Array(e),HEAP16=new Int16Array(e),Module.HEAPU8=HEAPU8=new Uint8Array(e),HEAP32=new Int32Array(e),HEAPU32=new Uint32Array(e),HEAP64=new BigInt64Array(e),new BigUint64Array(e)}}function initMemory(){if(Module.wasmMemory)wasmMemory=Module.wasmMemory;else{var e=Module.INITIAL_MEMORY||18874368;wasmMemory=new WebAssembly.Memory({initial:e/65536,maximum:32768})}updateMemoryViews()}var __RELOC_FUNCS__=[];function preRun(){var e=Module.preRun;e&&(typeof e=="function"&&(e=[e]),onPreRuns.push(...e)),callRuntimeCallbacks(onPreRuns)}function initRuntime(){runtimeInitialized=!0,callRuntimeCallbacks(__RELOC_FUNCS__),!Module.noFSInit&&!FS.initialized&&FS.init(),wasmExports.__wasm_call_ctors(),callRuntimeCallbacks(onPostCtors),FS.ignorePermissions=!1}function exitRuntime(){___funcs_on_exit(),FS.quit(),clearTimers(),runtimeExited=!0}function postRun(){var e=Module.postRun;e&&(typeof e=="function"&&(e=[e]),onPostRuns.push(...e)),callRuntimeCallbacks(onPostRuns)}function abort(e){throw Module.onAbort?.(e),e=`Aborted(${e})`,err(e),ABORT=!0,e+=". Build with -sASSERTIONS for more info.",new WebAssembly.RuntimeError(e)}var wasmBinaryFile;function findWasmBinary(){return Module.locateFile?locateFile("initdb.wasm"):new URL("/pymex-demo/assets/initdb-D0Jz49v4.wasm",import.meta.url).href}function getBinarySync(e){if(readBinary)return readBinary(e);throw"both async and sync fetching of the wasm failed"}async function getWasmBinary(e){try{var r=await readAsync(e);return new Uint8Array(r)}catch{}return getBinarySync(e)}async function instantiateArrayBuffer(e,r){try{var E=await getWasmBinary(e),M=await WebAssembly.instantiate(E,r);return M}catch(C){err(`failed to asynchronously prepare wasm: ${C}`),abort(C)}}async function instantiateAsync(e,r,E){if(!ENVIRONMENT_IS_NODE)try{var M=fetch(r,{credentials:"same-origin"}),C=await WebAssembly.instantiateStreaming(M,E);return C}catch($n){err(`wasm streaming compile failed: ${$n}`),err("falling back to ArrayBuffer instantiation")}return instantiateArrayBuffer(r,E)}function getWasmImports(){var e=new Proxy(new Set([]),GOTHandler),r={env:wasmImports,wasi_snapshot_preview1:wasmImports,"GOT.mem":e,"GOT.func":e};return r}async function createWasm(){async function e($n,qn){wasmExports=$n.exports;var jn=wasmExports;mergeLibSymbols(wasmExports);var Wn=getDylinkMetadata(qn);return Wn.neededDynlibs&&(dynamicLibraries=Wn.neededDynlibs.concat(dynamicLibraries)),assignWasmExports(wasmExports),updateGOT(jn),LDSO.init(),await loadDylibs(),wasmExports}var r=getWasmImports(),E=Module.instantiateWasm;if(E)return new Promise($n=>{E(r,(qn,jn)=>$n(e(qn,jn)))});wasmBinaryFile??(wasmBinaryFile=findWasmBinary());var M=await instantiateAsync(wasmBinary,wasmBinaryFile,r),C=await(function($n){return e($n.instance,$n.module)})(M);return C}class ExitStatus{constructor(r){P$2(this,"name","ExitStatus"),this.message=`Program terminated with exit(${r})`,this.status=r}}var GOT={},GOTHandler={get(e,r){var E=GOT[r];return E||(E=GOT[r]=new WebAssembly.Global({value:"i32",mutable:!0},-1)),e.has(r)||(E.required=!0),E}},HEAP16,HEAP32,HEAP64,HEAP8,HEAPU32,HEAPU8,callRuntimeCallbacks=e=>{for(;e.length>0;)e.shift()(Module)},onPostRuns=[],onPreRuns=[],UTF8Decoder=globalThis.TextDecoder&&new TextDecoder,findStringEnd=(e,r,E,M)=>{var C=r+E;if(M)return C;for(;e[r]&&!(r>=C);)++r;return r},UTF8ArrayToString=(e,r=0,E,M)=>{var C=findStringEnd(e,r,E,M);if(C-r>16&&e.buffer&&UTF8Decoder)return UTF8Decoder.decode(e.subarray(r,C));for(var $n="";r<C;){var qn=e[r++];if(!(qn&128)){$n+=String.fromCharCode(qn);continue}var jn=e[r++]&63;if((qn&224)==192){$n+=String.fromCharCode((qn&31)<<6|jn);continue}var Wn=e[r++]&63;if((qn&240)==224?qn=(qn&15)<<12|jn<<6|Wn:qn=(qn&7)<<18|jn<<12|Wn<<6|e[r++]&63,qn<65536)$n+=String.fromCharCode(qn);else{var Yn=qn-65536;$n+=String.fromCharCode(55296|Yn>>10,56320|Yn&1023)}}return $n},getDylinkMetadata=e=>{var r=0,E=0;function M(){return e[r++]}function C(){for(var ai=0,ci=1;;){var si=e[r++];if(ai+=(si&127)*ci,ci*=128,!(si&128))break}return ai}function $n(){var ai=C();return r+=ai,UTF8ArrayToString(e,r-ai,ai)}function qn(){for(var ai=C(),ci=[];ai--;)ci.push($n());return ci}function jn(ai,ci){if(ai)throw new Error(ci)}if(e instanceof WebAssembly.Module){var Wn=WebAssembly.Module.customSections(e,"dylink.0");jn(!Wn.length,"need dylink section"),e=new Uint8Array(Wn[0]),E=e.length}else{var Yn=new Uint32Array(new Uint8Array(e.subarray(0,24)).buffer),Xn=Yn[0]==1836278016;jn(!Xn,"need to see wasm magic number"),jn(e[8],"need the dylink section to be first"),r=9;var Kn=C();E=r+Kn;var ei=$n();jn(ei!=="dylink.0")}for(var Jn={neededDynlibs:[],tlsExports:new Set,weakImports:new Set,runtimePaths:[]};r<E;){var ii=M(),oi=C();if(ii===1)Jn.memorySize=C(),Jn.memoryAlign=C(),Jn.tableSize=C(),Jn.tableAlign=C();else if(ii===2)Jn.neededDynlibs=qn();else if(ii===3)for(var ri=C();ri--;){var ni=$n(),Zn=C();Zn&256&&Jn.tlsExports.add(ni)}else if(ii===4)for(ri=C();ri--;)$n(),ni=$n(),Zn=C(),(Zn&3)==1&&Jn.weakImports.add(ni);else if(ii===5)Jn.runtimePaths=qn();else if(ii===6){var ti=$n();jn(ti!=="wasm32",`incorrect architecture (${ti} vs wasm32)`)}else r+=oi}return Jn},newDSO=(e,r,E)=>{var M={refcount:1/0,name:e,exports:E,global:!0};return LDSO.loadedLibsByName[e]=M,r!=null&&(LDSO.loadedLibsByHandle[r]=M),M},LDSO={loadedLibsByName:{},loadedLibsByHandle:{},init(){newDSO("__main__",0,wasmImports)}},alignMemory=(e,r)=>Math.ceil(e/r)*r,getMemory=e=>{if(runtimeInitialized)return _calloc(e,1);var r=___heap_base,E=r+alignMemory(e,16);___heap_base=E;var M=_emscripten_get_sbrk_ptr();return HEAPU32[M>>2]=E,r},isInternalSym=e=>["memory","__memory_base","__table_base","__stack_pointer","__indirect_function_table","__cpp_exception","__c_longjmp","__wasm_apply_data_relocs","__dso_handle","__tls_size","__tls_align","__set_stack_limits","_emscripten_tls_init","__wasm_init_tls","__wasm_call_ctors","__start_em_asm","__stop_em_asm","__start_em_js","__stop_em_js"].includes(e)||e.startsWith("__em_js__"),wasmTableMirror=[],getWasmTableEntry=e=>{var r=wasmTableMirror[e];return r||(wasmTableMirror[e]=r=wasmTable.get(e)),r},updateTableMap=(e,r)=>{if(functionsInTableMap)for(var E=e;E<e+r;E++){var M=getWasmTableEntry(E);M&&functionsInTableMap.set(M,E)}},functionsInTableMap,getFunctionAddress=e=>(functionsInTableMap||(functionsInTableMap=new WeakMap,updateTableMap(0,wasmTable.length)),functionsInTableMap.get(e)||0),freeTableIndexes=[],getEmptyTableSlot=()=>freeTableIndexes.length?freeTableIndexes.pop():wasmTable.grow(1),setWasmTableEntry=(e,r)=>{wasmTable.set(e,r),wasmTableMirror[e]=wasmTable.get(e)},uleb128EncodeWithLen=e=>{let r=e.length;return[r%128|128,r>>7,...e]},wasmTypeCodes={i:127,p:127,j:126,f:125,d:124,e:111},generateTypePack=e=>uleb128EncodeWithLen(Array.from(e,r=>{var E=wasmTypeCodes[r];return E})),convertJsFunctionToWasm=(e,r)=>{var E=Uint8Array.of(0,97,115,109,1,0,0,0,1,...uleb128EncodeWithLen([1,96,...generateTypePack(r.slice(1)),...generateTypePack(r[0]==="v"?"":r[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),M=new WebAssembly.Module(E),C=new WebAssembly.Instance(M,{e:{f:e}}),$n=C.exports.f;return $n},addFunction=(e,r)=>{var E=getFunctionAddress(e);if(E)return E;var M=getEmptyTableSlot();try{setWasmTableEntry(M,e)}catch($n){if(!($n instanceof TypeError))throw $n;var C=convertJsFunctionToWasm(e,r);setWasmTableEntry(M,C)}return functionsInTableMap.set(e,M),M},updateGOT=(e,r)=>{for(var E in e)if(!isInternalSym(E)){var M=e[E],C=GOT[E]&&GOT[E].value!=-1;if(!C){var $n;if(typeof M=="function")$n=addFunction(M);else if(typeof M.value=="number")$n=M;else continue;GOT[E]??(GOT[E]=new WebAssembly.Global({value:"i32",mutable:!0})),GOT[E].value=$n}}},isImmutableGlobal=e=>{if(e instanceof WebAssembly.Global)try{e.value=e.value}catch{return!0}return!1},relocateExports=(e,r=0)=>{function E($n,qn){return isImmutableGlobal(qn)?new WebAssembly.Global({value:"i32"},qn.value+r):qn}var M={};for(var C in e)M[C]=E(0,e[C]);return M},isSymbolDefined=e=>{var r=wasmImports[e];return!(!r||r.stub)},createNamedFunction=(e,r)=>Object.defineProperty(r,"name",{value:e}),dynCall=(e,r,E=[])=>{var M=getWasmTableEntry(r),C=M(...E);return(function($n){return $n})(C)},stackSave=()=>_emscripten_stack_get_current(),stackRestore=e=>__emscripten_stack_restore(e),createInvokeFunction=e=>(r,...E)=>{var M=stackSave();try{return dynCall(e,r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;if(_setThrew(1,0),e[0]=="j")return 0n}},resolveGlobalSymbol=e=>{var r;return isSymbolDefined(e)?r=wasmImports[e]:e.startsWith("invoke_")&&(r=wasmImports[e]=createNamedFunction(e,createInvokeFunction(e.split("_")[1]))),{sym:r,name:e}},onPostCtors=[],addOnPostCtor=e=>{onPostCtors.push(e)},UTF8ToString=(e,r,E)=>e?UTF8ArrayToString(HEAPU8,e,r,E):"",loadWebAssemblyModule=(binary,flags,libName,localScope,handle)=>{var metadata=getDylinkMetadata(binary);function loadModule(){var memAlign=Math.pow(2,metadata.memoryAlign),memoryBase=metadata.memorySize?alignMemory(getMemory(metadata.memorySize+memAlign),memAlign):0,tableBase=metadata.tableSize?wasmTable.length:0;metadata.tableSize&&wasmTable.grow(metadata.tableSize);var moduleExports;function resolveSymbol(e){var r=resolveGlobalSymbol(e).sym;return!r&&localScope&&(r=localScope[e]),r||(r=moduleExports[e]),r}var proxyHandler={get(e,r){switch(r){case"__memory_base":return memoryBase;case"__table_base":return tableBase}if(r in wasmImports&&!wasmImports[r].stub){var E=wasmImports[r];return E}if(!(r in e)){var M;e[r]=(...C)=>(M||(M=resolveSymbol(r)),M(...C))}return e[r]}},proxy=new Proxy({},proxyHandler),GOTProxy=new Proxy(metadata.weakImports,GOTHandler),info={"GOT.mem":GOTProxy,"GOT.func":GOTProxy,env:proxy,wasi_snapshot_preview1:proxy};function postInstantiation(module,instance){updateTableMap(tableBase,metadata.tableSize),moduleExports=relocateExports(instance.exports,memoryBase),updateGOT(moduleExports),flags.allowUndefined||reportUndefinedSymbols();function addEmAsm(addr,body){for(var args=[],arity=0;;arity++){var argName="$"+arity;if(!body.includes(argName))break;args.push(argName)}args=args.join();var func=`(${args}) => { ${body} };`;eval(func)}if("__start_em_asm"in moduleExports)for(var start=moduleExports.__start_em_asm.value,stop=moduleExports.__stop_em_asm.value;start<stop;){var jsString=UTF8ToString(start);addEmAsm(start,jsString),start=HEAPU8.indexOf(0,start)+1}function addEmJs(name,cSig,body){var jsArgs=[];if(cSig=cSig.slice(1,-1),cSig!="void"){cSig=cSig.split(",");for(var arg of cSig){var jsArg=arg.split(" ").pop();jsArgs.push(jsArg.replaceAll("*",""))}}var func=`(${jsArgs}) => ${body};`;moduleExports[name]=eval(func)}for(var name in moduleExports)if(name.startsWith("__em_js__")){var start=moduleExports[name].value,jsString=UTF8ToString(start),[sig,body]=jsString.split("<::>");addEmJs(name.replace("__em_js__",""),sig,body),delete moduleExports[name]}var applyRelocs=moduleExports.__wasm_apply_data_relocs;applyRelocs&&(runtimeInitialized?applyRelocs():__RELOC_FUNCS__.push(applyRelocs));var init=moduleExports.__wasm_call_ctors;return init&&(runtimeInitialized?init():addOnPostCtor(init)),moduleExports}if(flags.loadAsync)return(async()=>{var e;return binary instanceof WebAssembly.Module?e=new WebAssembly.Instance(binary,info):{module:binary,instance:e}=await WebAssembly.instantiate(binary,info),postInstantiation(binary,e)})();var module=binary instanceof WebAssembly.Module?binary:new WebAssembly.Module(binary),instance=new WebAssembly.Instance(module,info);return postInstantiation(module,instance)}if(flags={...flags,rpath:{parentLibPath:libName,paths:metadata.runtimePaths}},flags.loadAsync)return metadata.neededDynlibs.reduce((e,r)=>e.then(()=>(r=findLibraryFS(r,flags.rpath)??r,loadDynamicLibrary(r,flags,localScope))),Promise.resolve()).then(loadModule);for(var needed of metadata.neededDynlibs)needed=findLibraryFS(needed,flags.rpath)??needed,loadDynamicLibrary(needed,flags,localScope);return loadModule()},mergeLibSymbols=e=>{for(var[r,E]of Object.entries(e)){let M=$n=>{isSymbolDefined($n)||(wasmImports[$n]=E)};M(r);let C="__main_argc_argv";r=="main"&&M(C),r==C&&M("main")}},asyncLoad=async e=>{var r=await readAsync(e);return new Uint8Array(r)},preloadPlugins=[],registerWasmPlugin=()=>{var e={canHandle:r=>!Module.noWasmDecoding&&r.endsWith(".so"),handle:async(r,E)=>{try{var M=await loadWebAssemblyModule(r,{loadAsync:!0,nodelete:!0},E,{})}catch(C){throw new Error(`failed to instantiate wasm: ${E}: ${C}`)}return preloadedWasm[E]=M,r}};preloadPlugins.push(e)},preloadedWasm={},PATH={isAbs:e=>e.charAt(0)==="/",splitPath:e=>/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(e).slice(1),normalizeArray:(e,r)=>{for(var E=0,M=e.length-1;M>=0;M--){var C=e[M];C==="."?e.splice(M,1):C===".."?(e.splice(M,1),E++):E&&(e.splice(M,1),E--)}if(r)for(;E;E--)e.unshift("..");return e},normalize:e=>{var r=PATH.isAbs(e),E=e.slice(-1)==="/";return e=PATH.normalizeArray(e.split("/").filter(M=>!!M),!r).join("/"),!e&&!r&&(e="."),e&&E&&(e+="/"),(r?"/":"")+e},dirname:e=>{var r=PATH.splitPath(e),E=r[0],M=r[1];return!E&&!M?".":(M&&(M=M.slice(0,-1)),E+M)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>PATH.normalize(e.join("/")),join2:(e,r)=>PATH.normalize(e+"/"+r)},replaceORIGIN=(e,r)=>{if(r.startsWith("$ORIGIN")){var E=PATH.dirname(e);return r.replace("$ORIGIN",E)}return r},withStackSave=e=>{var r=stackSave(),E=e();return stackRestore(r),E},stackAlloc=e=>__emscripten_stack_alloc(e),lengthBytesUTF8=e=>{for(var r=0,E=0;E<e.length;++E){var M=e.charCodeAt(E);M<=127?r++:M<=2047?r+=2:M>=55296&&M<=57343?(r+=4,++E):r+=3}return r},stringToUTF8Array=(e,r,E,M)=>{if(!(M>0))return 0;for(var C=E,$n=E+M-1,qn=0;qn<e.length;++qn){var jn=e.codePointAt(qn);if(jn<=127){if(E>=$n)break;r[E++]=jn}else if(jn<=2047){if(E+1>=$n)break;r[E++]=192|jn>>6,r[E++]=128|jn&63}else if(jn<=65535){if(E+2>=$n)break;r[E++]=224|jn>>12,r[E++]=128|jn>>6&63,r[E++]=128|jn&63}else{if(E+3>=$n)break;r[E++]=240|jn>>18,r[E++]=128|jn>>12&63,r[E++]=128|jn>>6&63,r[E++]=128|jn&63,qn++}}return r[E]=0,E-C},stringToUTF8=(e,r,E)=>stringToUTF8Array(e,HEAPU8,r,E),stringToUTF8OnStack=e=>{var r=lengthBytesUTF8(e)+1,E=stackAlloc(r);return stringToUTF8(e,E,r),E},initRandomFill=()=>{if(ENVIRONMENT_IS_NODE){var e=require("node:crypto");return r=>(e.randomFillSync(r),0)}return r=>(crypto.getRandomValues(r),0)},randomFill=e=>(randomFill=initRandomFill())(e),PATH_FS={resolve:(...e)=>{for(var r="",E=!1,M=e.length-1;M>=-1&&!E;M--){var C=M>=0?e[M]:FS.cwd();if(typeof C!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!C)return"";r=C+"/"+r,E=PATH.isAbs(C)}return r=PATH.normalizeArray(r.split("/").filter($n=>!!$n),!E).join("/"),(E?"/":"")+r||"."},relative:(e,r)=>{e=PATH_FS.resolve(e).slice(1),r=PATH_FS.resolve(r).slice(1);function E(Yn){for(var Xn=0;Xn<Yn.length&&Yn[Xn]==="";Xn++);for(var Kn=Yn.length-1;Kn>=0&&Yn[Kn]==="";Kn--);return Xn>Kn?[]:Yn.slice(Xn,Kn-Xn+1)}for(var M=E(e.split("/")),C=E(r.split("/")),$n=Math.min(M.length,C.length),qn=$n,jn=0;jn<$n;jn++)if(M[jn]!==C[jn]){qn=jn;break}var Wn=[];for(jn=qn;jn<M.length;jn++)Wn.push("..");return Wn=Wn.concat(C.slice(qn)),Wn.join("/")}},FS_stdin_getChar_buffer=[],intArrayFromString=(e,r,E)=>{var M=lengthBytesUTF8(e)+1,C=new Array(M),$n=stringToUTF8Array(e,C,0,C.length);return C.length=$n,C},FS_stdin_getChar=()=>{if(!FS_stdin_getChar_buffer.length){var e=null;if(ENVIRONMENT_IS_NODE){var r=Buffer.alloc(256),E=0;try{E=fs.readSync(process.stdin.fd,r,0,256)}catch(M){if(M.toString().includes("EOF"))E=0;else throw M}E>0&&(e=r.toString("utf-8",0,E))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;FS_stdin_getChar_buffer=intArrayFromString(e)}return FS_stdin_getChar_buffer.shift()},TTY={ttys:[],init(){},shutdown(){},register(e,r){TTY.ttys[e]={input:[],output:[],ops:r},FS.registerDevice(e,TTY.stream_ops)},stream_ops:{open(e){var r=TTY.ttys[e.node.rdev];if(!r)throw new FS.ErrnoError(43);e.tty=r,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,r,E,M,C){if(!e.tty||!e.tty.ops.get_char)throw new FS.ErrnoError(60);for(var $n=0,qn=0;qn<M;qn++){var jn;try{jn=e.tty.ops.get_char(e.tty)}catch{throw new FS.ErrnoError(29)}if(jn===void 0&&!$n)throw new FS.ErrnoError(6);if(jn==null||($n++,r[E+qn]=jn,jn===10))break}return $n&&(e.node.atime=Date.now()),$n},write(e,r,E,M,C){if(!e.tty||!e.tty.ops.put_char)throw new FS.ErrnoError(60);try{for(var $n=0;$n<M;$n++)e.tty.ops.put_char(e.tty,r[E+$n])}catch{throw new FS.ErrnoError(29)}return M&&(e.node.mtime=e.node.ctime=Date.now()),$n}},default_tty_ops:{get_char(e){return FS_stdin_getChar()},put_char(e,r){r===null||r===10?(out(UTF8ArrayToString(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(out(UTF8ArrayToString(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,r,E){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,r){r===null||r===10?(err(UTF8ArrayToString(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(err(UTF8ArrayToString(e.output)),e.output=[])}}},zeroMemory=(e,r)=>HEAPU8.fill(0,e,e+r),mmapAlloc=e=>{e=alignMemory(e,65536);var r=_emscripten_builtin_memalign(65536,e);return r&&zeroMemory(r,e),r},MEMFS={ops_table:null,mount(e){return MEMFS.createNode(null,"/",16895,0)},createNode(e,r,E,M){if(FS.isBlkdev(E)||FS.isFIFO(E))throw new FS.ErrnoError(63);MEMFS.ops_table||(MEMFS.ops_table={dir:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr,lookup:MEMFS.node_ops.lookup,mknod:MEMFS.node_ops.mknod,rename:MEMFS.node_ops.rename,unlink:MEMFS.node_ops.unlink,rmdir:MEMFS.node_ops.rmdir,readdir:MEMFS.node_ops.readdir,symlink:MEMFS.node_ops.symlink},stream:{llseek:MEMFS.stream_ops.llseek}},file:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr},stream:{llseek:MEMFS.stream_ops.llseek,read:MEMFS.stream_ops.read,write:MEMFS.stream_ops.write,mmap:MEMFS.stream_ops.mmap,msync:MEMFS.stream_ops.msync}},link:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr,readlink:MEMFS.node_ops.readlink},stream:{}},chrdev:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr},stream:FS.chrdev_stream_ops}});var C=FS.createNode(e,r,E,M);return FS.isDir(C.mode)?(C.node_ops=MEMFS.ops_table.dir.node,C.stream_ops=MEMFS.ops_table.dir.stream,C.contents={}):FS.isFile(C.mode)?(C.node_ops=MEMFS.ops_table.file.node,C.stream_ops=MEMFS.ops_table.file.stream,C.usedBytes=0,C.contents=MEMFS.emptyFileContents??(MEMFS.emptyFileContents=new Uint8Array(0))):FS.isLink(C.mode)?(C.node_ops=MEMFS.ops_table.link.node,C.stream_ops=MEMFS.ops_table.link.stream):FS.isChrdev(C.mode)&&(C.node_ops=MEMFS.ops_table.chrdev.node,C.stream_ops=MEMFS.ops_table.chrdev.stream),C.atime=C.mtime=C.ctime=Date.now(),e&&(e.contents[r]=C,e.atime=e.mtime=e.ctime=C.atime),C},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,r){var E=e.contents.length;if(!(E>=r)){r=Math.max(r,E*(E<1048576?2:1.125)>>>0),E&&(r=Math.max(r,256));var M=MEMFS.getFileDataAsTypedArray(e);e.contents=new Uint8Array(r),e.contents.set(M)}},resizeFileStorage(e,r){if(e.usedBytes!=r){var E=e.contents;e.contents=new Uint8Array(r),e.contents.set(E.subarray(0,Math.min(r,e.usedBytes))),e.usedBytes=r}},node_ops:{getattr(e){var r={};return r.dev=FS.isChrdev(e.mode)?e.id:1,r.ino=e.id,r.mode=e.mode,r.nlink=1,r.uid=0,r.gid=0,r.rdev=e.rdev,FS.isDir(e.mode)?r.size=4096:FS.isFile(e.mode)?r.size=e.usedBytes:FS.isLink(e.mode)?r.size=e.link.length:r.size=0,r.atime=new Date(e.atime),r.mtime=new Date(e.mtime),r.ctime=new Date(e.ctime),r.blksize=4096,r.blocks=Math.ceil(r.size/r.blksize),r},setattr(e,r){for(let E of["mode","atime","mtime","ctime"])r[E]!=null&&(e[E]=r[E]);r.size!==void 0&&MEMFS.resizeFileStorage(e,r.size)},lookup(e,r){throw MEMFS.doesNotExistError||(MEMFS.doesNotExistError=new FS.ErrnoError(44),MEMFS.doesNotExistError.stack="<generic error, no stack>"),MEMFS.doesNotExistError},mknod(e,r,E,M){return MEMFS.createNode(e,r,E,M)},rename(e,r,E){var M;try{M=FS.lookupNode(r,E)}catch{}if(M&&FS.isDir(e.mode))for(var C in M.contents)throw new FS.ErrnoError(55);delete e.parent.contents[e.name],r.contents[E]=e,e.name=E,r.ctime=r.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,r){delete e.contents[r],e.ctime=e.mtime=Date.now()},rmdir(e,r){var E=FS.lookupNode(e,r);for(var M in E.contents)throw new FS.ErrnoError(55);delete e.contents[r],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,r,E){var M=MEMFS.createNode(e,r,41471,0);return M.link=E,M},readlink(e){if(!FS.isLink(e.mode))throw new FS.ErrnoError(28);return e.link}},stream_ops:{read(e,r,E,M,C){var $n=e.node.contents;if(C>=e.node.usedBytes)return 0;var qn=Math.min(e.node.usedBytes-C,M);return r.set($n.subarray(C,C+qn),E),qn},write(e,r,E,M,C,$n){if(r.buffer===HEAP8.buffer&&($n=!1),!M)return 0;var qn=e.node;return qn.mtime=qn.ctime=Date.now(),$n?(qn.contents=r.subarray(E,E+M),qn.usedBytes=M):!qn.usedBytes&&!C?(qn.contents=r.slice(E,E+M),qn.usedBytes=M):(MEMFS.expandFileStorage(qn,C+M),qn.contents.set(r.subarray(E,E+M),C),qn.usedBytes=Math.max(qn.usedBytes,C+M)),M},llseek(e,r,E){var M=r;if(E===1?M+=e.position:E===2&&FS.isFile(e.node.mode)&&(M+=e.node.usedBytes),M<0)throw new FS.ErrnoError(28);return M},mmap(e,r,E,M,C){if(!FS.isFile(e.node.mode))throw new FS.ErrnoError(43);var $n,qn,jn=e.node.contents;if(!(C&2)&&jn.buffer===HEAP8.buffer)qn=!1,$n=jn.byteOffset;else{if(qn=!0,$n=mmapAlloc(r),!$n)throw new FS.ErrnoError(48);jn&&((E>0||E+r<jn.length)&&(jn.subarray?jn=jn.subarray(E,E+r):jn=Array.prototype.slice.call(jn,E,E+r)),HEAP8.set(jn,$n))}return{ptr:$n,allocated:qn}},msync(e,r,E,M,C){return MEMFS.stream_ops.write(e,r,0,M,E,!1),0}}},FS_modeStringToFlags=e=>{if(typeof e!="string")return e;var r={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[e];if(typeof r>"u")throw new Error(`Unknown file open mode: ${e}`);return r},FS_fileDataToTypedArray=e=>(typeof e=="string"&&(e=intArrayFromString(e)),e.subarray||(e=new Uint8Array(e)),e),FS_getMode=(e,r)=>{var E=0;return e&&(E|=365),r&&(E|=146),E},ERRNO_CODES={EPERM:63,ENOENT:44,ESRCH:71,EINTR:27,EIO:29,ENXIO:60,E2BIG:1,ENOEXEC:45,EBADF:8,ECHILD:12,EAGAIN:6,EWOULDBLOCK:6,ENOMEM:48,EACCES:2,EFAULT:21,ENOTBLK:105,EBUSY:10,EEXIST:20,EXDEV:75,ENODEV:43,ENOTDIR:54,EISDIR:31,EINVAL:28,ENFILE:41,EMFILE:33,ENOTTY:59,ETXTBSY:74,EFBIG:22,ENOSPC:51,ESPIPE:70,EROFS:69,EMLINK:34,EPIPE:64,EDOM:18,ERANGE:68,ENOMSG:49,EIDRM:24,ECHRNG:106,EL2NSYNC:156,EL3HLT:107,EL3RST:108,ELNRNG:109,EUNATCH:110,ENOCSI:111,EL2HLT:112,EDEADLK:16,ENOLCK:46,EBADE:113,EBADR:114,EXFULL:115,ENOANO:104,EBADRQC:103,EBADSLT:102,EDEADLOCK:16,EBFONT:101,ENOSTR:100,ENODATA:116,ETIME:117,ENOSR:118,ENONET:119,ENOPKG:120,EREMOTE:121,ENOLINK:47,EADV:122,ESRMNT:123,ECOMM:124,EPROTO:65,EMULTIHOP:36,EDOTDOT:125,EBADMSG:9,ENOTUNIQ:126,EBADFD:127,EREMCHG:128,ELIBACC:129,ELIBBAD:130,ELIBSCN:131,ELIBMAX:132,ELIBEXEC:133,ENOSYS:52,ENOTEMPTY:55,ENAMETOOLONG:37,ELOOP:32,EOPNOTSUPP:138,EPFNOSUPPORT:139,ECONNRESET:15,ENOBUFS:42,EAFNOSUPPORT:5,EPROTOTYPE:67,ENOTSOCK:57,ENOPROTOOPT:50,ESHUTDOWN:140,ECONNREFUSED:14,EADDRINUSE:3,ECONNABORTED:13,ENETUNREACH:40,ENETDOWN:38,ETIMEDOUT:73,EHOSTDOWN:142,EHOSTUNREACH:23,EINPROGRESS:26,EALREADY:7,EDESTADDRREQ:17,EMSGSIZE:35,EPROTONOSUPPORT:66,ESOCKTNOSUPPORT:137,EADDRNOTAVAIL:4,ENETRESET:39,EISCONN:30,ENOTCONN:53,ETOOMANYREFS:141,EUSERS:136,EDQUOT:19,ESTALE:72,ENOTSUP:138,ENOMEDIUM:148,EILSEQ:25,EOVERFLOW:61,ECANCELED:11,ENOTRECOVERABLE:56,EOWNERDEAD:62,ESTRPIPE:135},PROXYFS={mount(e){return PROXYFS.createNode(null,"/",e.opts.fs.lstat(e.opts.root).mode,0)},createNode(e,r,E,M){if(!FS.isDir(E)&&!FS.isFile(E)&&!FS.isLink(E))throw new FS.ErrnoError(ERRNO_CODES.EINVAL);var C=FS.createNode(e,r,E);return C.node_ops=PROXYFS.node_ops,C.stream_ops=PROXYFS.stream_ops,C},realPath(e){for(var r=[];e.parent!==e;)r.push(e.name),e=e.parent;return r.push(e.mount.opts.root),r.reverse(),PATH.join(...r)},node_ops:{getattr(e){var r=PROXYFS.realPath(e),E;try{E=e.mount.opts.fs.lstat(r)}catch(M){throw M.code?new FS.ErrnoError(ERRNO_CODES[M.code]):M}return{dev:E.dev,ino:E.ino,mode:E.mode,nlink:E.nlink,uid:E.uid,gid:E.gid,rdev:E.rdev,size:E.size,atime:E.atime,mtime:E.mtime,ctime:E.ctime,blksize:E.blksize,blocks:E.blocks}},setattr(e,r){var E=PROXYFS.realPath(e);try{if(r.mode!==void 0&&(e.mount.opts.fs.chmod(E,r.mode),e.mode=r.mode),r.atime||r.mtime){var M=new Date(r.atime||r.mtime),C=new Date(r.mtime||r.atime);e.mount.opts.fs.utime(E,M,C)}r.size!==void 0&&e.mount.opts.fs.truncate(E,r.size)}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},lookup(e,r){try{var E=PATH.join2(PROXYFS.realPath(e),r),M=e.mount.opts.fs.lstat(E).mode,C=PROXYFS.createNode(e,r,M);return C}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},mknod(e,r,E,M){var C=PROXYFS.createNode(e,r,E,M),$n=PROXYFS.realPath(C);try{FS.isDir(C.mode)?C.mount.opts.fs.mkdir($n,C.mode):C.mount.opts.fs.writeFile($n,"",{mode:C.mode})}catch(qn){throw qn.code?new FS.ErrnoError(ERRNO_CODES[qn.code]):qn}return C},rename(e,r,E){var M=PROXYFS.realPath(e),C=PATH.join2(PROXYFS.realPath(r),E);try{e.mount.opts.fs.rename(M,C),e.name=E}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},unlink(e,r){var E=PATH.join2(PROXYFS.realPath(e),r);try{e.mount.opts.fs.unlink(E)}catch(M){throw M.code?new FS.ErrnoError(ERRNO_CODES[M.code]):M}},rmdir(e,r){var E=PATH.join2(PROXYFS.realPath(e),r);try{e.mount.opts.fs.rmdir(E)}catch(M){throw M.code?new FS.ErrnoError(ERRNO_CODES[M.code]):M}},readdir(e){var r=PROXYFS.realPath(e);try{return e.mount.opts.fs.readdir(r)}catch(E){throw E.code?new FS.ErrnoError(ERRNO_CODES[E.code]):E}},symlink(e,r,E){var M=PATH.join2(PROXYFS.realPath(e),r);try{e.mount.opts.fs.symlink(E,M)}catch(C){throw C.code?new FS.ErrnoError(ERRNO_CODES[C.code]):C}},readlink(e){var r=PROXYFS.realPath(e);try{return e.mount.opts.fs.readlink(r)}catch(E){throw E.code?new FS.ErrnoError(ERRNO_CODES[E.code]):E}}},stream_ops:{open(e){var r=PROXYFS.realPath(e.node);try{e.nfd=e.node.mount.opts.fs.open(r,e.flags)}catch(E){throw E.code?new FS.ErrnoError(ERRNO_CODES[E.code]):E}},close(e){try{e.node.mount.opts.fs.close(e.nfd)}catch(r){throw r.code?new FS.ErrnoError(ERRNO_CODES[r.code]):r}},read(e,r,E,M,C){try{return e.node.mount.opts.fs.read(e.nfd,r,E,M,C)}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},write(e,r,E,M,C){try{return e.node.mount.opts.fs.write(e.nfd,r,E,M,C)}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},llseek(e,r,E){var M=r;if(E===1)M+=e.position;else if(E===2&&FS.isFile(e.node.mode))try{var C=e.node.node_ops.getattr(e.node);M+=C.size}catch($n){throw new FS.ErrnoError(ERRNO_CODES[$n.code])}if(M<0)throw new FS.ErrnoError(ERRNO_CODES.EINVAL);return M}}},FS_createDataFile=(...e)=>FS.createDataFile(...e),dependenciesPromise=null,resolveRunDependencies=async()=>dependenciesPromise,runDependencies=0,dependenciesPromiseResolve=null,removeRunDependency=()=>{runDependencies--,runDependencies||dependenciesPromiseResolve()},addRunDependency=()=>{runDependencies||(dependenciesPromise=new Promise(e=>dependenciesPromiseResolve=e)),runDependencies++},FS_handledByPreloadPlugin=async(e,r)=>{typeof Browser<"u"&&Browser.init();for(var E of preloadPlugins)if(E.canHandle(r))return E.handle(e,r);return e},FS_preloadFile=async(e,r,E,M,C,$n,qn,jn)=>{var Wn=r?PATH_FS.resolve(PATH.join2(e,r)):e;addRunDependency();try{var Yn=E;typeof E=="string"&&(Yn=await asyncLoad(E)),Yn=await FS_handledByPreloadPlugin(Yn,Wn),jn?.(),$n||FS_createDataFile(e,r,Yn,M,C,qn)}finally{removeRunDependency()}},FS_createPreloadedFile=(e,r,E,M,C,$n,qn,jn,Wn,Yn)=>{FS_preloadFile(e,r,E,M,C,jn,Wn,Yn).then($n).catch(qn)},FS={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:[],currentPath:"/",initialized:!1,ignorePermissions:!0,syncFSRequests:0,ErrnoError:class{constructor(e){P$2(this,"name","ErrnoError"),this.errno=e}},FSStream:class{constructor(){P$2(this,"shared",{})}get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{constructor(e,r,E,M){P$2(this,"node_ops",{}),P$2(this,"stream_ops",{}),P$2(this,"readMode",365),P$2(this,"writeMode",146),P$2(this,"mounted",null),e||(e=this),this.parent=e,this.mount=e.mount,this.id=FS.nextInode++,this.name=r,this.mode=E,this.rdev=M,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return FS.isDir(this.mode)}get isDevice(){return FS.isChrdev(this.mode)}addListener(e,r=!1){var E={cb:e,exclusive:r},M=this.listeners??(this.listeners=new Set);return M.add(E),{listeners:M,entry:E}}notifyListeners(e){if(this.listeners){var r;for(var E of this.listeners)E.exclusive?(r||(r=[])).push(E):E.cb(e);if(r){var M=(this.exclTurn||0)%r.length;this.exclTurn=M+1,r[M].cb(e)}}}},lookupPath(e,r={}){if(!e)throw new FS.ErrnoError(44);r.follow_mount??(r.follow_mount=!0),PATH.isAbs(e)||(e=FS.cwd()+"/"+e);e:for(var E=0;E<40;E++){for(var M=e.split("/").filter(Yn=>!!Yn),C=FS.root,$n="/",qn=0;qn<M.length;qn++){var jn=qn===M.length-1;if(jn&&r.parent)break;if(M[qn]!=="."){if(M[qn]===".."){if($n=PATH.dirname($n),FS.isRoot(C)){e=$n+"/"+M.slice(qn+1).join("/"),E--;continue e}else C=C.parent;continue}$n=PATH.join2($n,M[qn]);try{C=FS.lookupNode(C,M[qn])}catch(Yn){if(Yn?.errno===44&&jn&&r.noent_okay)return{path:$n};throw Yn}if(FS.isMountpoint(C)&&(!jn||r.follow_mount)&&(C=C.mounted.root),FS.isLink(C.mode)&&(!jn||r.follow)){if(!C.node_ops.readlink)throw new FS.ErrnoError(52);var Wn=C.node_ops.readlink(C);PATH.isAbs(Wn)||(Wn=PATH.dirname($n)+"/"+Wn),e=Wn+"/"+M.slice(qn+1).join("/");continue e}}}return{path:$n,node:C}}throw new FS.ErrnoError(32)},getPath(e){for(var r;;){if(FS.isRoot(e)){var E=e.mount.mountpoint;return r?E[E.length-1]!=="/"?`${E}/${r}`:E+r:E}r=r?`${e.name}/${r}`:e.name,e=e.parent}},hashName(e,r){for(var E=0,M=0;M<r.length;M++)E=(E<<5)-E+r.charCodeAt(M)|0;return(e+E>>>0)%FS.nameTable.length},hashAddNode(e){var r=FS.hashName(e.parent.id,e.name);e.name_next=FS.nameTable[r],FS.nameTable[r]=e},hashRemoveNode(e){var r=FS.hashName(e.parent.id,e.name);if(FS.nameTable[r]===e)FS.nameTable[r]=e.name_next;else for(var E=FS.nameTable[r];E;){if(E.name_next===e){E.name_next=e.name_next;break}E=E.name_next}},lookupNode(e,r){var E=FS.mayLookup(e);if(E)throw new FS.ErrnoError(E);for(var M=FS.hashName(e.id,r),C=FS.nameTable[M];C;C=C.name_next){var $n=C.name;if(C.parent.id===e.id&&$n===r)return C}return FS.lookup(e,r)},createNode(e,r,E,M){var C=new FS.FSNode(e,r,E,M);return FS.hashAddNode(C),C},destroyNode(e){FS.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var r=["r","w","rw"][e&3];return e&512&&(r+="w"),r},nodePermissions(e,r){return FS.ignorePermissions?0:r.includes("r")&&!(e.mode&292)||r.includes("w")&&!(e.mode&146)||r.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!FS.isDir(e.mode))return 54;var r=FS.nodePermissions(e,"x");return r||(e.node_ops.lookup?0:2)},mayCreate(e,r){if(!FS.isDir(e.mode))return 54;try{return FS.lookupNode(e,r),20}catch{}return FS.nodePermissions(e,"wx")},mayDelete(e,r,E){var M;try{M=FS.lookupNode(e,r)}catch($n){return $n.errno}var C=FS.nodePermissions(e,"wx");if(C)return C;if(E){if(!FS.isDir(M.mode))return 54;if(FS.isRoot(M)||FS.getPath(M)===FS.cwd())return 10}else if(FS.isDir(M.mode))return 31;return 0},mayOpen(e,r){if(!e)return 44;if(FS.isLink(e.mode))return 32;var E=FS.flagsToPermissionString(r);return FS.isDir(e.mode)&&(E!=="r"||r&576)?31:FS.nodePermissions(e,E)},checkOpExists(e,r){if(!e)throw new FS.ErrnoError(r);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=FS.MAX_OPEN_FDS;e++)if(!FS.streams[e])return e;throw new FS.ErrnoError(33)},getStreamChecked(e){var r=FS.getStream(e);if(!r)throw new FS.ErrnoError(8);return r},getStream:e=>FS.streams[e],createStream(e,r=-1){return e=Object.assign(new FS.FSStream,e),r==-1&&(r=FS.nextfd()),e.fd=r,FS.streams[r]=e,e},closeStream(e){FS.streams[e]=null},dupStream(e,r=-1){var E=FS.createStream(e,r);return E.stream_ops?.dup?.(E),E},doSetAttr(e,r,E){var M=e?.stream_ops.setattr,C=M?e:r;M??(M=r.node_ops.setattr),FS.checkOpExists(M,63);try{M(C,E)}catch($n){throw $n instanceof RangeError?new FS.ErrnoError(22):$n}},chrdev_stream_ops:{open(e){var r=FS.getDevice(e.node.rdev);e.stream_ops=r.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new FS.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,r)=>e<<8|r,registerDevice(e,r){FS.devices[e]={stream_ops:r}},getDevice:e=>FS.devices[e],getMounts(e){for(var r=[],E=[e];E.length;){var M=E.pop();r.push(M),E.push(...M.mounts)}return r},syncfs(e,r){typeof e=="function"&&(r=e,e=!1),FS.syncFSRequests++,FS.syncFSRequests>1&&err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var E=FS.getMounts(FS.root.mount),M=0;function C(jn){return FS.syncFSRequests--,r(jn)}function $n(jn){if(jn)return $n.errored?void 0:($n.errored=!0,C(jn));++M>=E.length&&C(null)}for(var qn of E)qn.type.syncfs?qn.type.syncfs(qn,e,$n):$n(null)},mount(e,r,E){var M=E==="/",C=!E,$n;if(M&&FS.root)throw new FS.ErrnoError(10);if(!M&&!C){var qn=FS.lookupPath(E,{follow_mount:!1});if(E=qn.path,$n=qn.node,FS.isMountpoint($n))throw new FS.ErrnoError(10);if(!FS.isDir($n.mode))throw new FS.ErrnoError(54)}var jn={type:e,opts:r,mountpoint:E,mounts:[]},Wn=e.mount(jn);return Wn.mount=jn,jn.root=Wn,M?FS.root=Wn:$n&&($n.mounted=jn,$n.mount&&$n.mount.mounts.push(jn)),Wn},unmount(e){var r=FS.lookupPath(e,{follow_mount:!1});if(!FS.isMountpoint(r.node))throw new FS.ErrnoError(28);var E=r.node,M=E.mounted,C=FS.getMounts(M);for(var[$n,qn]of Object.entries(FS.nameTable))for(;qn;){var jn=qn.name_next;C.includes(qn.mount)&&FS.destroyNode(qn),qn=jn}E.mounted=null;var Wn=E.mount.mounts.indexOf(M);E.mount.mounts.splice(Wn,1)},lookup(e,r){return e.node_ops.lookup(e,r)},mknod(e,r,E){var M=FS.lookupPath(e,{parent:!0}),C=M.node,$n=PATH.basename(e);if(!$n)throw new FS.ErrnoError(28);if($n==="."||$n==="..")throw new FS.ErrnoError(20);var qn=FS.mayCreate(C,$n);if(qn)throw new FS.ErrnoError(qn);if(!C.node_ops.mknod)throw new FS.ErrnoError(63);return C.node_ops.mknod(C,$n,r,E)},statfs(e){return FS.statfsNode(FS.lookupPath(e,{follow:!0}).node)},statfsStream(e){return FS.statfsNode(e.node)},statfsNode(e){var r={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:FS.nextInode,ffree:FS.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(r,e.node_ops.statfs(e.mount.opts.root)),r},create(e,r=438){return r&=4095,r|=32768,FS.mknod(e,r,0)},mkdir(e,r=511){return r&=1023,r|=16384,FS.mknod(e,r,0)},mkdirTree(e,r=511){var E=e.split("/"),M="";for(var C of E)if(C){(M||PATH.isAbs(e))&&(M+="/"),M+=C;try{FS.mkdir(M,r)}catch($n){if($n.errno!=20)throw $n}}},mkdev(e,r,E){return typeof E>"u"&&(E=r,r=438),r|=8192,FS.mknod(e,r,E)},symlink(e,r){if(!PATH_FS.resolve(e))throw new FS.ErrnoError(44);var E=FS.lookupPath(r,{parent:!0}),M=E.node;if(!M)throw new FS.ErrnoError(44);var C=PATH.basename(r),$n=FS.mayCreate(M,C);if($n)throw new FS.ErrnoError($n);if(!M.node_ops.symlink)throw new FS.ErrnoError(63);return M.node_ops.symlink(M,C,e)},link(e,r,E){var M=FS.lookupPath(r,{parent:!0}),C=M.node;if(!C)throw new FS.ErrnoError(44);var $n=PATH.basename(r),qn=FS.mayCreate(C,$n);if(qn)throw new FS.ErrnoError(qn);if(!C.node_ops.link)throw new FS.ErrnoError(34);return C.node_ops.link(C,$n,e,E)},rename(e,r){var E=PATH.dirname(e),M=PATH.dirname(r),C=PATH.basename(e),$n=PATH.basename(r),qn,jn,Wn;if(qn=FS.lookupPath(e,{parent:!0}),jn=qn.node,qn=FS.lookupPath(r,{parent:!0}),Wn=qn.node,!jn||!Wn)throw new FS.ErrnoError(44);if(jn.mount!==Wn.mount)throw new FS.ErrnoError(75);var Yn=FS.lookupNode(jn,C),Xn=PATH_FS.relative(e,M);if(Xn.charAt(0)!==".")throw new FS.ErrnoError(28);if(Xn=PATH_FS.relative(r,E),Xn.charAt(0)!==".")throw new FS.ErrnoError(55);var Kn;try{Kn=FS.lookupNode(Wn,$n)}catch{}if(Yn!==Kn){var ei=FS.isDir(Yn.mode),Jn=FS.mayDelete(jn,C,ei);if(Jn)throw new FS.ErrnoError(Jn);if(Jn=Kn?FS.mayDelete(Wn,$n,ei):FS.mayCreate(Wn,$n),Jn)throw new FS.ErrnoError(Jn);if(!jn.node_ops.rename)throw new FS.ErrnoError(63);if(FS.isMountpoint(Yn)||Kn&&FS.isMountpoint(Kn))throw new FS.ErrnoError(10);if(Wn!==jn&&(Jn=FS.nodePermissions(jn,"w"),Jn))throw new FS.ErrnoError(Jn);FS.hashRemoveNode(Yn);try{jn.node_ops.rename(Yn,Wn,$n),Kn&&FS.hashRemoveNode(Kn),Yn.parent=Wn}catch(ii){throw ii}finally{FS.hashAddNode(Yn)}}},rmdir(e){var r=FS.lookupPath(e,{parent:!0}),E=r.node,M=PATH.basename(e),C=FS.lookupNode(E,M),$n=FS.mayDelete(E,M,!0);if($n)throw new FS.ErrnoError($n);if(!E.node_ops.rmdir)throw new FS.ErrnoError(63);if(FS.isMountpoint(C))throw new FS.ErrnoError(10);E.node_ops.rmdir(E,M),FS.destroyNode(C)},readdir(e){var r=FS.lookupPath(e,{follow:!0}),E=r.node,M=FS.checkOpExists(E.node_ops.readdir,54);return M(E)},unlink(e){var r=FS.lookupPath(e,{parent:!0}),E=r.node;if(!E)throw new FS.ErrnoError(44);var M=PATH.basename(e),C=FS.lookupNode(E,M),$n=FS.mayDelete(E,M,!1);if($n)throw new FS.ErrnoError($n);if(!E.node_ops.unlink)throw new FS.ErrnoError(63);if(FS.isMountpoint(C))throw new FS.ErrnoError(10);E.node_ops.unlink(E,M),FS.destroyNode(C)},readlink(e){var r=FS.lookupPath(e),E=r.node;if(!E)throw new FS.ErrnoError(44);if(!E.node_ops.readlink)throw new FS.ErrnoError(28);return E.node_ops.readlink(E)},stat(e,r=!1){var E=FS.lookupPath(e,{follow:!r}),M=E.node,C=FS.checkOpExists(M.node_ops.getattr,63);return C(M)},fstat(e){var r=FS.getStreamChecked(e),E=r.node,M=r.stream_ops.getattr,C=M?r:E;return M??(M=E.node_ops.getattr),FS.checkOpExists(M,63),M(C)},lstat(e){return FS.stat(e,!0)},doChmod(e,r,E,M=!1){FS.doSetAttr(e,r,{mode:E&4095|r.mode&-4096,ctime:Date.now(),dontFollow:M})},chmod(e,r,E=!1){var M;if(typeof e=="string"){var C=FS.lookupPath(e,{follow:!E});M=C.node}else M=e;FS.doChmod(null,M,r,E)},lchmod(e,r){FS.chmod(e,r,!0)},fchmod(e,r){var E=FS.getStreamChecked(e);FS.doChmod(E,E.node,r,!1)},doChown(e,r,E=!1){FS.doSetAttr(e,r,{timestamp:Date.now(),dontFollow:E})},chown(e,r,E,M=!1){var C;if(typeof e=="string"){var $n=FS.lookupPath(e,{follow:!M});C=$n.node}else C=e;FS.doChown(null,C,M)},lchown(e,r,E){FS.chown(e,r,E,!0)},fchown(e,r,E){var M=FS.getStreamChecked(e);FS.doChown(M,M.node,!1)},doTruncate(e,r,E){if(FS.isDir(r.mode))throw new FS.ErrnoError(31);if(!FS.isFile(r.mode))throw new FS.ErrnoError(28);var M=FS.nodePermissions(r,"w");if(M)throw new FS.ErrnoError(M);FS.doSetAttr(e,r,{size:E,timestamp:Date.now()})},truncate(e,r){if(r<0)throw new FS.ErrnoError(28);var E;if(typeof e=="string"){var M=FS.lookupPath(e,{follow:!0});E=M.node}else E=e;FS.doTruncate(null,E,r)},ftruncate(e,r){var E=FS.getStreamChecked(e);if(r<0||(E.flags&2097155)===0)throw new FS.ErrnoError(28);FS.doTruncate(E,E.node,r)},utime(e,r,E,M=!1){var C=FS.lookupPath(e,{follow:!M});FS.doSetAttr(null,C.node,{atime:r,mtime:E,dontFollow:M})},open(e,r,E=438){if(e==="")throw new FS.ErrnoError(44);r=FS_modeStringToFlags(r),r&64?E=E&4095|32768:E=0;var M,C;if(typeof e=="object")M=e;else{C=e.endsWith("/");var $n=FS.lookupPath(e,{follow:!(r&131072),noent_okay:!0});M=$n.node,e=$n.path}var qn=!1;if(r&64)if(M){if(r&128)throw new FS.ErrnoError(20)}else{if(C)throw new FS.ErrnoError(31);M=FS.mknod(e,E|511,0),qn=!0}if(!M)throw new FS.ErrnoError(44);if(FS.isChrdev(M.mode)&&(r&=-513),r&65536&&!FS.isDir(M.mode))throw new FS.ErrnoError(54);if(!qn){var jn=FS.mayOpen(M,r);if(jn)throw new FS.ErrnoError(jn)}r&512&&!qn&&FS.truncate(M,0),r&=-131713;var Wn=FS.createStream({node:M,path:FS.getPath(M),flags:r,seekable:!0,position:0,stream_ops:M.stream_ops,ungotten:[],error:!1});return Wn.stream_ops.open&&Wn.stream_ops.open(Wn),qn&&FS.chmod(M,E&511),Wn},close(e){if(FS.isClosed(e))throw new FS.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(r){throw r}finally{FS.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,r,E){if(FS.isClosed(e))throw new FS.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new FS.ErrnoError(70);if(E!=0&&E!=1&&E!=2)throw new FS.ErrnoError(28);return e.position=e.stream_ops.llseek(e,r,E),e.ungotten=[],e.position},read(e,r,E,M,C){if(M<0||C<0)throw new FS.ErrnoError(28);if(FS.isClosed(e))throw new FS.ErrnoError(8);if((e.flags&2097155)===1)throw new FS.ErrnoError(8);if(FS.isDir(e.node.mode))throw new FS.ErrnoError(31);if(!e.stream_ops.read)throw new FS.ErrnoError(28);var $n=typeof C<"u";if(!$n)C=e.position;else if(!e.seekable)throw new FS.ErrnoError(70);var qn=e.stream_ops.read(e,r,E,M,C);return $n||(e.position+=qn),qn},write(e,r,E,M,C,$n){if(M<0||C<0)throw new FS.ErrnoError(28);if(FS.isClosed(e))throw new FS.ErrnoError(8);if((e.flags&2097155)===0)throw new FS.ErrnoError(8);if(FS.isDir(e.node.mode))throw new FS.ErrnoError(31);if(!e.stream_ops.write)throw new FS.ErrnoError(28);e.seekable&&e.flags&1024&&FS.llseek(e,0,2);var qn=typeof C<"u";if(!qn)C=e.position;else if(!e.seekable)throw new FS.ErrnoError(70);var jn=e.stream_ops.write(e,r,E,M,C,$n);return qn||(e.position+=jn),jn},mmap(e,r,E,M,C){if(M&2&&!(C&2)&&(e.flags&2097155)!==2)throw new FS.ErrnoError(2);if((e.flags&2097155)===1)throw new FS.ErrnoError(2);if(!e.stream_ops.mmap)throw new FS.ErrnoError(43);if(!r)throw new FS.ErrnoError(28);return e.stream_ops.mmap(e,r,E,M,C)},msync(e,r,E,M,C){return e.stream_ops.msync?e.stream_ops.msync(e,r,E,M,C):0},ioctl(e,r,E){if(!e.stream_ops.ioctl)throw new FS.ErrnoError(59);return e.stream_ops.ioctl(e,r,E)},readFile(e,r={}){r.flags??(r.flags=0),r.encoding??(r.encoding="binary"),r.encoding!=="utf8"&&r.encoding!=="binary"&&abort(`Invalid encoding type "${r.encoding}"`);var E=FS.open(e,r.flags),M=FS.stat(e),C=M.size,$n=new Uint8Array(C);return FS.read(E,$n,0,C,0),r.encoding==="utf8"&&($n=UTF8ArrayToString($n)),FS.close(E),$n},writeFile(e,r,E={}){E.flags??(E.flags=577);var M=FS.open(e,E.flags,E.mode);r=FS_fileDataToTypedArray(r),FS.write(M,r,0,r.byteLength,void 0,E.canOwn),FS.close(M)},cwd:()=>FS.currentPath,chdir(e){var r=FS.lookupPath(e,{follow:!0});if(r.node===null)throw new FS.ErrnoError(44);if(!FS.isDir(r.node.mode))throw new FS.ErrnoError(54);var E=FS.nodePermissions(r.node,"x");if(E)throw new FS.ErrnoError(E);FS.currentPath=r.path},createDefaultDirectories(){FS.mkdir("/tmp"),FS.mkdir("/home"),FS.mkdir("/home/web_user")},createDefaultDevices(){FS.mkdir("/dev"),FS.registerDevice(FS.makedev(1,3),{read:()=>0,write:(M,C,$n,qn)=>qn,llseek:()=>0}),FS.mkdev("/dev/null",FS.makedev(1,3)),TTY.register(FS.makedev(5,0),TTY.default_tty_ops),TTY.register(FS.makedev(6,0),TTY.default_tty1_ops),FS.mkdev("/dev/tty",FS.makedev(5,0)),FS.mkdev("/dev/tty1",FS.makedev(6,0));var e=new Uint8Array(1024),r=0,E=()=>(r||(randomFill(e),r=e.byteLength),e[--r]);FS.createDevice("/dev","random",E),FS.createDevice("/dev","urandom",E),FS.mkdir("/dev/shm"),FS.mkdir("/dev/shm/tmp")},createSpecialDirectories(){FS.mkdir("/proc");var e=FS.mkdir("/proc/self");FS.mkdir("/proc/self/fd"),FS.mount({mount(){var r=FS.createNode(e,"fd",16895,73);return r.stream_ops={llseek:MEMFS.stream_ops.llseek},r.node_ops={lookup(E,M){var C=+M,$n=FS.getStreamChecked(C),qn={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>$n.path},id:C+1};return qn.parent=qn,qn},readdir(){return Array.from(FS.streams.entries()).filter(([E,M])=>M).map(([E,M])=>E.toString())}},r}},{},"/proc/self/fd")},createStandardStreams(e,r,E){e?FS.createDevice("/dev","stdin",e):FS.symlink("/dev/tty","/dev/stdin"),r?FS.createDevice("/dev","stdout",null,r):FS.symlink("/dev/tty","/dev/stdout"),E?FS.createDevice("/dev","stderr",null,E):FS.symlink("/dev/tty1","/dev/stderr"),FS.open("/dev/stdin",0),FS.open("/dev/stdout",1),FS.open("/dev/stderr",1)},staticInit(){FS.nameTable.length=4096,FS.mount(MEMFS,{},"/"),FS.createDefaultDirectories(),FS.createDefaultDevices(),FS.createSpecialDirectories()},init(e,r,E){FS.initialized=!0,e??(e=Module.stdin),r??(r=Module.stdout),FS.createStandardStreams(e,r,E)},quit(){FS.initialized=!1,_fflush(0);for(var e of FS.streams)e&&FS.close(e)},analyzePath(e,r=!1){try{var E=FS.lookupPath(e,{follow:!r});e=E.path}catch{}var M={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{E=FS.lookupPath(e,{parent:!0}),M.parentExists=!0,M.parentPath=E.path,M.parentObject=E.node,M.name=PATH.basename(e),E=FS.lookupPath(e,{follow:!r}),M.exists=!0,M.path=E.path,M.object=E.node,M.name=E.node.name,M.isRoot=E.path==="/"}catch(C){M.error=C.errno}return M},createPath(e,r,E,M){e=typeof e=="string"?e:FS.getPath(e);for(var C=r.split("/").reverse();C.length;){var $n=C.pop();if($n){var qn=PATH.join2(e,$n);try{FS.mkdir(qn)}catch(jn){if(jn.errno!=20)throw jn}e=qn}}return qn},createFile(e,r,E,M,C){var $n=PATH.join2(typeof e=="string"?e:FS.getPath(e),r),qn=FS_getMode(M,C);return FS.create($n,qn)},createDataFile(e,r,E,M,C,$n){var qn=r;e&&(e=typeof e=="string"?e:FS.getPath(e),qn=r?PATH.join2(e,r):e);var jn=FS_getMode(M,C),Wn=FS.create(qn,jn);if(E){E=FS_fileDataToTypedArray(E),FS.chmod(Wn,jn|146);var Yn=FS.open(Wn,577);FS.write(Yn,E,0,E.length,0,$n),FS.close(Yn),FS.chmod(Wn,jn)}},createDevice(e,r,E,M){var C,$n=PATH.join2(typeof e=="string"?e:FS.getPath(e),r),qn=FS_getMode(!!E,!!M);(C=FS.createDevice).major??(C.major=64);var jn=FS.makedev(FS.createDevice.major++,0);return FS.registerDevice(jn,{open(Wn){Wn.seekable=!1},close(Wn){M?.buffer?.length&&M(10)},read(Wn,Yn,Xn,Kn,ei){for(var Jn=0,ii=0;ii<Kn;ii++){var oi;try{oi=E()}catch{throw new FS.ErrnoError(29)}if(oi===void 0&&!Jn)throw new FS.ErrnoError(6);if(oi==null)break;Jn++,Yn[Xn+ii]=oi}return Jn&&(Wn.node.atime=Date.now()),Jn},write(Wn,Yn,Xn,Kn,ei){for(var Jn=0;Jn<Kn;Jn++)try{M(Yn[Xn+Jn])}catch{throw new FS.ErrnoError(29)}return Kn&&(Wn.node.mtime=Wn.node.ctime=Date.now()),Jn}}),FS.mkdev($n,qn,jn)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)abort("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=readBinary(e.url)}catch{throw new FS.ErrnoError(29)}},createLazyFile(e,r,E,M,C){class $n{constructor(){P$2(this,"lengthKnown",!1),P$2(this,"chunks",[])}get(ei){if(!(ei>this.length-1||ei<0)){var Jn=ei%this.chunkSize,ii=ei/this.chunkSize|0;return this.getter(ii)[Jn]}}setDataGetter(ei){this.getter=ei}cacheLength(){var ei=new XMLHttpRequest;ei.open("HEAD",E,!1),ei.send(null),ei.status>=200&&ei.status<300||ei.status===304||abort(`Couldn't load ${E}. Status: ${ei.status}`);var Jn=Number(ei.getResponseHeader("Content-length")),ii,oi=(ii=ei.getResponseHeader("Accept-Ranges"))&&ii==="bytes",ri=(ii=ei.getResponseHeader("Content-Encoding"))&&ii==="gzip",ni=1048576;oi||(ni=Jn);var Zn=(ai,ci)=>{ai>ci&&abort(`invalid range (${ai}, ${ci}) or no bytes requested!`),ci>Jn-1&&abort(`only ${Jn} bytes available! programmer error!`);var si=new XMLHttpRequest;return si.open("GET",E,!1),Jn!==ni&&si.setRequestHeader("Range",`bytes=${ai}-${ci}`),si.responseType="arraybuffer",si.overrideMimeType&&si.overrideMimeType("text/plain; charset=x-user-defined"),si.send(null),si.status>=200&&si.status<300||si.status===304||abort(`Couldn't load ${E}. Status: ${si.status}`),si.response!==void 0?new Uint8Array(si.response||[]):intArrayFromString(si.responseText??"")},ti=this;ti.setDataGetter(ai=>{var ci=ai*ni,si=(ai+1)*ni-1;return si=Math.min(si,Jn-1),typeof ti.chunks[ai]>"u"&&(ti.chunks[ai]=Zn(ci,si)),typeof ti.chunks[ai]>"u"&&abort("doXHR failed!"),ti.chunks[ai]}),(ri||!Jn)&&(ni=Jn=1,Jn=this.getter(0).length,ni=Jn,out("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=Jn,this._chunkSize=ni,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){ENVIRONMENT_IS_WORKER||abort("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var qn=new $n,jn={isDevice:!1,contents:qn}}else jn={isDevice:!1,url:E};var Wn=FS.createFile(e,r,jn,M,C);jn.contents?Wn.contents=jn.contents:jn.url&&(Wn.contents=null,Wn.url=jn.url),Object.defineProperties(Wn,{usedBytes:{get:function(){return this.contents.length}}});var Yn={};for(let[Kn,ei]of Object.entries(Wn.stream_ops))Yn[Kn]=(...Jn)=>(FS.forceLoadFile(Wn),ei(...Jn));function Xn(Kn,ei,Jn,ii,oi){var ri=Kn.node.contents;if(oi>=ri.length)return 0;var ni=Math.min(ri.length-oi,ii);if(ri.slice)for(var Zn=0;Zn<ni;Zn++)ei[Jn+Zn]=ri[oi+Zn];else for(Zn=0;Zn<ni;Zn++)ei[Jn+Zn]=ri.get(oi+Zn);return ni}return Yn.read=(Kn,ei,Jn,ii,oi)=>(FS.forceLoadFile(Wn),Xn(Kn,ei,Jn,ii,oi)),Yn.mmap=(Kn,ei,Jn)=>{FS.forceLoadFile(Wn);var ii=mmapAlloc(ei);if(!ii)throw new FS.ErrnoError(48);return Xn(Kn,HEAP8,ii,ei,Jn),{ptr:ii,allocated:!0}},Wn.stream_ops=Yn,Wn}},findLibraryFS=(e,r)=>{if(runtimeInitialized){if(PATH.isAbs(e))try{return FS.lookupPath(e),e}catch{return}var E=(r?.paths||[]).map(M=>replaceORIGIN(r?.parentLibPath,M));return withStackSave(()=>{var M=stackAlloc(512),C=stringToUTF8OnStack(E.join(":")),$n=stringToUTF8OnStack(e),qn=__emscripten_find_dylib(M,C,$n,512);return qn?UTF8ToString(qn):void 0})}};function loadDynamicLibrary(e,r={global:!0,nodelete:!0},E,M){var C=LDSO.loadedLibsByName[e];if(C)return r.global?C.global||(C.global=!0,mergeLibSymbols(C.exports)):E&&Object.assign(E,C.exports),r.nodelete&&C.refcount!==1/0&&(C.refcount=1/0),C.refcount++,r.loadAsync?Promise.resolve(!0):!0;C=newDSO(e,M,"loading"),C.refcount=r.nodelete?1/0:1,C.global=r.global;function $n(){var Wn,Yn=findLibraryFS(e,r.rpath);if(Yn)return Wn=FS.readFile(Yn,{encoding:"binary"}),r.loadAsync?Promise.resolve(Wn):Wn;var Xn=locateFile(e);if(r.loadAsync)return asyncLoad(Xn);if(!readBinary)throw new Error(`${Xn}: file not found, and synchronous loading of external files is not available`);return readBinary(Xn)}function qn(){var Wn=preloadedWasm[e];return Wn?r.loadAsync?Promise.resolve(Wn):Wn:r.loadAsync?$n().then(Yn=>loadWebAssemblyModule(Yn,r,e,E)):loadWebAssemblyModule($n(),r,e,E)}function jn(Wn){C.global?mergeLibSymbols(Wn):E&&Object.assign(E,Wn),C.exports=Wn}return r.loadAsync?qn().then(Wn=>(jn(Wn),!0)):(jn(qn()),!0)}var reportUndefinedSymbols=()=>{for(var[e,r]of Object.entries(GOT))if(r.value==-1){var E=resolveGlobalSymbol(e).sym;if(!E&&!r.required){r.value=0;continue}if(typeof E=="function")r.value=addFunction(E,E.sig);else if(typeof E=="number")r.value=E;else if(typeof E.value=="number")r.value=E;else throw new Error(`bad export type for '${e}': ${typeof E} (${E})`)}},loadDylibs=async()=>{if(!dynamicLibraries.length){reportUndefinedSymbols();return}for(var e of dynamicLibraries)await loadDynamicLibrary(e,{loadAsync:!0,global:!0,nodelete:!0,allowUndefined:!0});reportUndefinedSymbols()},noExitRuntime=!1,wasmMemory,___call_sighandler=(e,r)=>getWasmTableEntry(e)(r);___call_sighandler.sig="vpi";var SYSCALLS={currentUmask:18,calculateAt(e,r,E=!1){if(PATH.isAbs(r))return r;var M;if(e===-100)M=FS.cwd();else{var C=SYSCALLS.getStreamFromFD(e);M=C.path}if(r.length==0){if(!E)throw new FS.ErrnoError(44);return M}return M+"/"+r},writeStat(e,r){HEAPU32[e>>2]=r.dev,HEAPU32[e+4>>2]=r.mode,HEAPU32[e+8>>2]=r.nlink,HEAPU32[e+12>>2]=r.uid,HEAPU32[e+16>>2]=r.gid,HEAPU32[e+20>>2]=r.rdev,HEAP64[e+24>>3]=BigInt(r.size),HEAP32[e+32>>2]=4096,HEAP32[e+36>>2]=r.blocks;var E=r.atime.getTime(),M=r.mtime.getTime(),C=r.ctime.getTime();return HEAP64[e+40>>3]=BigInt(Math.floor(E/1e3)),HEAPU32[e+48>>2]=E%1e3*1e3*1e3,HEAP64[e+56>>3]=BigInt(Math.floor(M/1e3)),HEAPU32[e+64>>2]=M%1e3*1e3*1e3,HEAP64[e+72>>3]=BigInt(Math.floor(C/1e3)),HEAPU32[e+80>>2]=C%1e3*1e3*1e3,HEAP64[e+88>>3]=BigInt(r.ino),0},writeStatFs(e,r){HEAPU32[e+4>>2]=r.bsize,HEAPU32[e+60>>2]=r.bsize,HEAP64[e+8>>3]=BigInt(r.blocks),HEAP64[e+16>>3]=BigInt(r.bfree),HEAP64[e+24>>3]=BigInt(r.bavail),HEAP64[e+32>>3]=BigInt(r.files),HEAP64[e+40>>3]=BigInt(r.ffree),HEAPU32[e+48>>2]=r.fsid,HEAPU32[e+64>>2]=r.flags,HEAPU32[e+56>>2]=r.namelen},doMsync(e,r,E,M,C){if(!FS.isFile(r.node.mode))throw new FS.ErrnoError(43);if(M&2)return 0;var $n=HEAPU8.subarray(e,e+E);FS.msync(r,$n,C,E,M)},getStreamFromFD(e){var r=FS.getStreamChecked(e);return r},varargs:void 0,getStr(e){var r=UTF8ToString(e);return r}};function ___syscall_chmod(e,r){try{return e=SYSCALLS.getStr(e),FS.chmod(e,r),0}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_chmod.sig="ipi";function ___syscall_dup3(e,r,E){try{if(e===r||E&-524289)return-28;var M=SYSCALLS.getStreamFromFD(e);if(r<0||r>=FS.MAX_OPEN_FDS)return-8;var C=FS.getStream(r);C&&FS.close(C);var $n=FS.dupStream(M,r);return E&524288&&($n.flags|=524288),$n.fd}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_dup3.sig="iiii";function ___syscall_faccessat(e,r,E){try{if(r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),E&-8)return-28;var M=FS.lookupPath(r,{follow:!0}),C=M.node;if(!C)return-44;var $n="";return E&4&&($n+="r"),E&2&&($n+="w"),E&1&&($n+="x"),$n&&FS.nodePermissions(C,$n)?-2:0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_faccessat.sig="iipii";var INT53_MAX=9007199254740992,INT53_MIN=-9007199254740992,bigintToI53Checked=e=>e<INT53_MIN||e>INT53_MAX?NaN:Number(e);function ___syscall_fadvise64(e,r,E){try{return SYSCALLS.getStreamFromFD(e).seekable?0:-70}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_fadvise64.sig="iijji";var syscallGetVarargI=()=>{var e=HEAP32[+SYSCALLS.varargs>>2];return SYSCALLS.varargs+=4,e},syscallGetVarargP=syscallGetVarargI;function ___syscall_fcntl64(e,r,E){SYSCALLS.varargs=E;try{var M=SYSCALLS.getStreamFromFD(e);switch(r){case 0:var C=syscallGetVarargI();if(C<0)return-28;for(;FS.streams[C];)C++;var $n;return $n=FS.dupStream(M,C),$n.fd;case 1:case 2:return 0;case 3:return M.flags;case 4:return C=syscallGetVarargI(),M.flags=M.flags&-289793|C&289792,0;case 12:return C=syscallGetVarargP(),HEAP16[C+0>>1]=2,0;case 13:case 14:return 0}return-28}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_fcntl64.sig="iiip";function ___syscall_fstat64(e,r){try{return SYSCALLS.writeStat(r,FS.fstat(e))}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_fstat64.sig="iip";function ___syscall_getcwd(e,r){try{if(!r)return-28;var E=FS.cwd(),M=lengthBytesUTF8(E)+1;return r<M?-68:(stringToUTF8(E,e,r),M)}catch(C){if(typeof FS>"u"||C.name!=="ErrnoError")throw C;return-C.errno}}___syscall_getcwd.sig="ipp";function ___syscall_getdents64(e,r,E){try{var M=SYSCALLS.getStreamFromFD(e);M.getdents||(M.getdents=FS.readdir(M.path));for(var C=0,$n=FS.llseek(M,0,1),qn=Math.floor($n/280),jn=Math.min(M.getdents.length,qn+Math.floor(E/280)),Wn=qn;Wn<jn;Wn++){var Yn,Xn,Kn=M.getdents[Wn];if(Kn===".")Yn=M.node.id,Xn=4;else if(Kn===".."){var ei=FS.lookupPath(M.path,{parent:!0});Yn=ei.node.id,Xn=4}else{var Jn;try{Jn=FS.lookupNode(M.node,Kn)}catch(ii){if(ii?.errno===28)continue;throw ii}Yn=Jn.id,Xn=FS.isChrdev(Jn.mode)?2:FS.isDir(Jn.mode)?4:FS.isLink(Jn.mode)?10:8}HEAP64[r+C>>3]=BigInt(Yn),HEAP64[r+C+8>>3]=BigInt((Wn+1)*280),HEAP16[r+C+16>>1]=280,HEAP8[r+C+18]=Xn,stringToUTF8(Kn,r+C+19,256),C+=280}return FS.llseek(M,Wn*280,0),C}catch(ii){if(typeof FS>"u"||ii.name!=="ErrnoError")throw ii;return-ii.errno}}___syscall_getdents64.sig="iipp";function ___syscall_ioctl(e,r,E){SYSCALLS.varargs=E;try{var M=SYSCALLS.getStreamFromFD(e);switch(r){case 21509:return M.tty?0:-59;case 21505:if(!M.tty)return-59;if(M.tty.ops.ioctl_tcgets){var C=M.tty.ops.ioctl_tcgets(M),$n=syscallGetVarargP();HEAP32[$n>>2]=C.c_iflag||0,HEAP32[$n+4>>2]=C.c_oflag||0,HEAP32[$n+8>>2]=C.c_cflag||0,HEAP32[$n+12>>2]=C.c_lflag||0;for(var qn=0;qn<32;qn++)HEAP8[$n+qn+17]=C.c_cc[qn]||0;return 0}return 0;case 21510:case 21511:case 21512:return M.tty?0:-59;case 21506:case 21507:case 21508:if(!M.tty)return-59;if(M.tty.ops.ioctl_tcsets){$n=syscallGetVarargP();var jn=HEAP32[$n>>2],Wn=HEAP32[$n+4>>2],Yn=HEAP32[$n+8>>2],Xn=HEAP32[$n+12>>2],Kn=[];for(qn=0;qn<32;qn++)Kn.push(HEAP8[$n+qn+17]);return M.tty.ops.ioctl_tcsets(M.tty,r,{c_iflag:jn,c_oflag:Wn,c_cflag:Yn,c_lflag:Xn,c_cc:Kn})}return 0;case 21519:return M.tty?($n=syscallGetVarargP(),HEAP32[$n>>2]=0,0):-59;case 21520:return M.tty?-28:-59;case 21537:case 21531:return $n=syscallGetVarargP(),FS.ioctl(M,r,$n);case 21523:if(!M.tty)return-59;if(M.tty.ops.ioctl_tiocgwinsz){var ei=M.tty.ops.ioctl_tiocgwinsz(M.tty);$n=syscallGetVarargP(),HEAP16[$n>>1]=ei[0],HEAP16[$n+2>>1]=ei[1]}return 0;case 21524:return M.tty?0:-59;case 21515:return M.tty?0:-59;default:return-28}}catch(Jn){if(typeof FS>"u"||Jn.name!=="ErrnoError")throw Jn;return-Jn.errno}}___syscall_ioctl.sig="iiip";function ___syscall_lstat64(e,r){try{return e=SYSCALLS.getStr(e),SYSCALLS.writeStat(r,FS.lstat(e))}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_lstat64.sig="ipp";function ___syscall_mkdirat(e,r,E){try{return r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),E&=~SYSCALLS.currentUmask,FS.mkdir(r,E),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_mkdirat.sig="iipi";function ___syscall_newfstatat(e,r,E,M){try{r=SYSCALLS.getStr(r);var C=M&256,$n=M&4096;return M&=-6401,r=SYSCALLS.calculateAt(e,r,$n),SYSCALLS.writeStat(E,C?FS.lstat(r):FS.stat(r))}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_newfstatat.sig="iippi";function ___syscall_openat(e,r,E,M){SYSCALLS.varargs=M;try{r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r);var C=M?syscallGetVarargI():0;return E&64&&(C&=~SYSCALLS.currentUmask),FS.open(r,E,C).fd}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_openat.sig="iipip";function ___syscall_readlinkat(e,r,E,M){try{if(r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),M<=0)return-28;var C=FS.readlink(r),$n=Math.min(M,lengthBytesUTF8(C)),qn=HEAP8[E+$n];return stringToUTF8(C,E,M+1),HEAP8[E+$n]=qn,$n}catch(jn){if(typeof FS>"u"||jn.name!=="ErrnoError")throw jn;return-jn.errno}}___syscall_readlinkat.sig="iippp";function ___syscall_rmdir(e){try{return e=SYSCALLS.getStr(e),FS.rmdir(e),0}catch(r){if(typeof FS>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}___syscall_rmdir.sig="ip";function ___syscall_stat64(e,r){try{return e=SYSCALLS.getStr(e),SYSCALLS.writeStat(r,FS.stat(e))}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_stat64.sig="ipp";function ___syscall_symlinkat(e,r,E){try{return e=SYSCALLS.getStr(e),E=SYSCALLS.getStr(E),E=SYSCALLS.calculateAt(r,E),FS.symlink(e,E),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_symlinkat.sig="ipip";function ___syscall_umask(e){try{var r=SYSCALLS.currentUmask;return SYSCALLS.currentUmask=e,r}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_umask.sig="ii";function ___syscall_unlinkat(e,r,E){try{if(r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),!E)FS.unlink(r);else if(E===512)FS.rmdir(r);else return-28;return 0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_unlinkat.sig="iipi";var __abort_js=()=>abort("");__abort_js.sig="v";var runtimeKeepaliveCounter=0,__emscripten_runtime_keepalive_clear=()=>{noExitRuntime=!1,runtimeKeepaliveCounter=0};__emscripten_runtime_keepalive_clear.sig="v";var __emscripten_throw_longjmp=()=>{throw new EmscriptenSjLj};__emscripten_throw_longjmp.sig="v";var isLeapYear=e=>e%4===0&&(e%100!==0||e%400===0),MONTH_DAYS_LEAP_CUMULATIVE=[0,31,60,91,121,152,182,213,244,274,305,335],MONTH_DAYS_REGULAR_CUMULATIVE=[0,31,59,90,120,151,181,212,243,273,304,334],ydayFromDate=e=>{var r=isLeapYear(e.getFullYear()),E=r?MONTH_DAYS_LEAP_CUMULATIVE:MONTH_DAYS_REGULAR_CUMULATIVE,M=E[e.getMonth()]+e.getDate()-1;return M};function __localtime_js(e,r){e=bigintToI53Checked(e);var E=new Date(e*1e3);if(isNaN(E.getTime()))return 1;HEAP32[r>>2]=E.getSeconds(),HEAP32[r+4>>2]=E.getMinutes(),HEAP32[r+8>>2]=E.getHours(),HEAP32[r+12>>2]=E.getDate(),HEAP32[r+16>>2]=E.getMonth(),HEAP32[r+20>>2]=E.getFullYear()-1900,HEAP32[r+24>>2]=E.getDay();var M=ydayFromDate(E)|0;HEAP32[r+28>>2]=M,HEAP32[r+36>>2]=-E.getTimezoneOffset()*60;var C=new Date(E.getFullYear(),0,1),$n=new Date(E.getFullYear(),6,1).getTimezoneOffset(),qn=C.getTimezoneOffset(),jn=($n!=qn&&E.getTimezoneOffset()==Math.min(qn,$n))|0;return HEAP32[r+32>>2]=jn,0}__localtime_js.sig="ijp";var __mktime_js=function(e){var r=(()=>{var E=new Date(HEAP32[e+20>>2]+1900,HEAP32[e+16>>2],HEAP32[e+12>>2],HEAP32[e+8>>2],HEAP32[e+4>>2],HEAP32[e>>2],0);if(isNaN(E.getTime()))return-1;var M=HEAP32[e+32>>2],C=E.getTimezoneOffset(),$n=new Date(E.getFullYear(),0,1),qn=new Date(E.getFullYear(),6,1).getTimezoneOffset(),jn=$n.getTimezoneOffset(),Wn=Math.min(jn,qn);if(M<0)M=+(qn!=jn&&Wn==C);else if(M>0!=(Wn==C)){var Yn=Math.max(jn,qn),Xn=M>0?Wn:Yn;if(E.setTime(E.getTime()+6e4*(Xn-C)),isNaN(E.getTime()))return-1}HEAP32[e+32>>2]=M,HEAP32[e+24>>2]=E.getDay();var Kn=ydayFromDate(E)|0;return HEAP32[e+28>>2]=Kn,HEAP32[e>>2]=E.getSeconds(),HEAP32[e+4>>2]=E.getMinutes(),HEAP32[e+8>>2]=E.getHours(),HEAP32[e+12>>2]=E.getDate(),HEAP32[e+16>>2]=E.getMonth(),HEAP32[e+20>>2]=E.getYear(),E.getTime()/1e3})();return BigInt(r)};__mktime_js.sig="jp";function __mmap_js(e,r,E,M,C,$n,qn){C=bigintToI53Checked(C);try{var jn=SYSCALLS.getStreamFromFD(M),Wn=FS.mmap(jn,e,C,r,E),Yn=Wn.ptr;return HEAP32[$n>>2]=Wn.allocated,HEAPU32[qn>>2]=Yn,0}catch(Xn){if(typeof FS>"u"||Xn.name!=="ErrnoError")throw Xn;return-Xn.errno}}__mmap_js.sig="ipiiijpp";function __munmap_js(e,r,E,M,C,$n){$n=bigintToI53Checked($n);try{var qn=SYSCALLS.getStreamFromFD(C);E&2&&SYSCALLS.doMsync(e,qn,r,M,$n)}catch(jn){if(typeof FS>"u"||jn.name!=="ErrnoError")throw jn;return-jn.errno}}__munmap_js.sig="ippiiij";var timers={},clearTimers=()=>{for(var e of Object.values(timers))clearTimeout(e.id)},handleException=e=>{if(e instanceof ExitStatus||e=="unwind")return EXITSTATUS;quit_(1,e)},keepRuntimeAlive=()=>noExitRuntime||runtimeKeepaliveCounter>0,_proc_exit=e=>{EXITSTATUS=e,keepRuntimeAlive()||(ABORT=!0),quit_(e,new ExitStatus(e))};_proc_exit.sig="vi";var exitJS=e=>{EXITSTATUS=e,keepRuntimeAlive()||exitRuntime(),_proc_exit(e)},_exit=exitJS;_exit.sig="vi";var maybeExit=()=>{if(!runtimeExited&&!keepRuntimeAlive())try{_exit(EXITSTATUS)}catch(e){handleException(e)}},callUserCallback=(e,...r)=>{if(!(runtimeExited||ABORT))try{return e(...r)}catch(E){handleException(E)}finally{maybeExit()}},_emscripten_get_now=()=>performance.now();_emscripten_get_now.sig="d";var __setitimer_js=(e,r)=>{if(timers[e]&&(clearTimeout(timers[e].id),delete timers[e]),!r)return 0;var E=setTimeout(()=>{delete timers[e],callUserCallback(__emscripten_timeout,e,_emscripten_get_now())},r);return timers[e]={id:E,timeout_ms:r},0};__setitimer_js.sig="iid";var __tzset_js=(e,r,E,M)=>{var C=new Date().getFullYear(),$n=new Date(C,0,1),qn=new Date(C,6,1),jn=$n.getTimezoneOffset(),Wn=qn.getTimezoneOffset(),Yn=Math.max(jn,Wn);HEAPU32[e>>2]=Yn*60,HEAP32[r>>2]=+(jn!=Wn);var Xn=Jn=>{var ii=Jn>=0?"-":"+",oi=Math.abs(Jn),ri=String(Math.floor(oi/60)).padStart(2,"0"),ni=String(oi%60).padStart(2,"0");return`UTC${ii}${ri}${ni}`},Kn=Xn(jn),ei=Xn(Wn);Wn<jn?(stringToUTF8(Kn,E,17),stringToUTF8(ei,M,17)):(stringToUTF8(Kn,M,17),stringToUTF8(ei,E,17))};__tzset_js.sig="vpppp";var _emscripten_date_now=()=>Date.now();_emscripten_date_now.sig="d";var getHeapMax=()=>2147483648,growMemory=e=>{var r=wasmMemory.buffer.byteLength,E=(e-r+65535)/65536|0;try{return wasmMemory.grow(E),updateMemoryViews(),1}catch{}},_emscripten_resize_heap=e=>{var r=HEAPU8.length;e>>>=0;var E=getHeapMax();if(e>E)return!1;for(var M=1;M<=4;M*=2){var C=r*(1+.2/M);C=Math.min(C,e+100663296);var $n=Math.min(E,alignMemory(Math.max(e,C),65536)),qn=growMemory($n);if(qn)return!0}return!1};_emscripten_resize_heap.sig="ip";var ENV={},getExecutableName=()=>thisProgram,getEnvStrings=()=>{if(!getEnvStrings.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:getExecutableName()};for(var E in ENV)ENV[E]===void 0?delete r[E]:r[E]=ENV[E];var M=[];for(var E in r)M.push(`${E}=${r[E]}`);getEnvStrings.strings=M}return getEnvStrings.strings},_environ_get=(e,r)=>{var E=0,M=0;for(var C of getEnvStrings()){var $n=r+E;HEAPU32[e+M>>2]=$n,E+=stringToUTF8(C,$n,1/0)+1,M+=4}return 0};_environ_get.sig="ipp";var _environ_sizes_get=(e,r)=>{var E=getEnvStrings();HEAPU32[e>>2]=E.length;var M=0;for(var C of E)M+=lengthBytesUTF8(C)+1;return HEAPU32[r>>2]=M,0};_environ_sizes_get.sig="ipp";function _fd_close(e){try{var r=SYSCALLS.getStreamFromFD(e);return FS.close(r),0}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return E.errno}}_fd_close.sig="ii";function _fd_fdstat_get(e,r){try{var E=SYSCALLS.getStreamFromFD(e),M=E.tty?2:FS.isDir(E.mode)?3:FS.isLink(E.mode)?7:4;return HEAP8[r]=M,HEAP16[r+2>>1]=0,HEAP64[r+8>>3]=BigInt(0),HEAP64[r+16>>3]=BigInt(0),0}catch(C){if(typeof FS>"u"||C.name!=="ErrnoError")throw C;return C.errno}}_fd_fdstat_get.sig="iip";var doReadv=(e,r,E,M)=>{for(var C=0,$n=0;$n<E;$n++){var qn=HEAPU32[r>>2],jn=HEAPU32[r+4>>2];r+=8;try{var Wn=FS.read(e,HEAP8,qn,jn,M)}catch(Yn){if(C>0&&Yn instanceof FS.ErrnoError&&(Yn.errno==6||Yn.errno==6))break;throw Yn}if(Wn<0)return-1;if(C+=Wn,Wn<jn)break}return C};function _fd_read(e,r,E,M){try{var C=SYSCALLS.getStreamFromFD(e),$n=doReadv(C,r,E);return HEAPU32[M>>2]=$n,0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return qn.errno}}_fd_read.sig="iippp";function _fd_seek(e,r,E,M){r=bigintToI53Checked(r);try{if(isNaN(r))return 22;var C=SYSCALLS.getStreamFromFD(e);return FS.llseek(C,r,E),HEAP64[M>>3]=BigInt(C.position),C.getdents&&!r&&E===0&&(C.getdents=null),0}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return $n.errno}}_fd_seek.sig="iijip";function _fd_sync(e){try{var r=SYSCALLS.getStreamFromFD(e),E=r.stream_ops?.fsync?.(r);return E}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return M.errno}}_fd_sync.sig="ii";var doWritev=(e,r,E,M)=>{if(E==1)return FS.write(e,HEAP8,HEAPU32[r>>2],HEAPU32[r+4>>2],M);for(var C=0,$n=0,qn=r;$n<E;$n++,qn+=8)C+=HEAPU32[qn+4>>2];var jn=new Uint8Array(C),Wn=0;for($n=0;$n<E;$n++,r+=8){var Yn=HEAPU32[r>>2],Xn=HEAPU32[r+4>>2];jn.set(HEAPU8.subarray(Yn,Yn+Xn),Wn),Wn+=Xn}return FS.write(e,jn,0,C,M)};function _fd_write(e,r,E,M){try{var C=SYSCALLS.getStreamFromFD(e),$n=doWritev(C,r,E);return HEAPU32[M>>2]=$n,0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return qn.errno}}_fd_write.sig="iippp";var inetPton4=e=>{for(var r=e.split("."),E=0;E<4;E++){var M=Number(r[E]);if(isNaN(M))return null;r[E]=M}return(r[0]|r[1]<<8|r[2]<<16|r[3]<<24)>>>0},inetNtop4=e=>(e&255)+"."+(e>>8&255)+"."+(e>>16&255)+"."+(e>>24&255),inetPton6=e=>{var r,E,M,C,$n=[];if(!/^((?=.*::)(?!.*::.+::)(::)?([\dA-F]{1,4}:(:|\b)|){5}|([\dA-F]{1,4}:){6})((([\dA-F]{1,4}((?!\3)::|:\b|$))|(?!\2\3)){2}|(((2[0-4]|1\d|[1-9])?\d|25[0-5])\.?\b){4})$/i.test(e))return null;if(e==="::")return[0,0,0,0,0,0,0,0];for(e.startsWith("::")?e=e.replace("::","Z:"):e=e.replace("::",":Z:"),e.indexOf(".")>0?(e=e.replace(new RegExp("[.]","g"),":"),r=e.split(":"),r[r.length-4]=Number(r[r.length-4])+Number(r[r.length-3])*256,r[r.length-3]=Number(r[r.length-2])+Number(r[r.length-1])*256,r=r.slice(0,r.length-2)):r=e.split(":"),M=0,C=0,E=0;E<r.length;E++)if(typeof r[E]=="string")if(r[E]==="Z"){for(C=0;C<8-r.length+1;C++)$n[E+C]=0;M=C-1}else $n[E+M]=_htons(parseInt(r[E],16));else $n[E+M]=r[E];return[$n[1]<<16|$n[0],$n[3]<<16|$n[2],$n[5]<<16|$n[4],$n[7]<<16|$n[6]]},inetNtop6=e=>{var r="",E=0,M=0,C=0,$n=0,qn=0,jn=0,Wn=[e[0]&65535,e[0]>>16,e[1]&65535,e[1]>>16,e[2]&65535,e[2]>>16,e[3]&65535,e[3]>>16],Yn=!0,Xn="";for(jn=0;jn<5;jn++)if(Wn[jn]){Yn=!1;break}if(Yn){if(Xn=inetNtop4(Wn[6]|Wn[7]<<16),Wn[5]===-1)return r="::ffff:",r+=Xn,r;if(!Wn[5])return r="::",Xn==="0.0.0.0"&&(Xn=""),Xn==="0.0.0.1"&&(Xn="1"),r+=Xn,r}for(E=0;E<8;E++)Wn[E]||(E-C>1&&(qn=0),C=E,qn++),qn>M&&(M=qn,$n=E-M+1);for(E=0;E<8;E++){if(M>1&&!Wn[E]&&E>=$n&&E<$n+M){E===$n&&(r+=":",$n||(r+=":"));continue}r+=Number(_ntohs(Wn[E]&65535)).toString(16),r+=E<7?":":""}return r},DNS={address_map:{id:1,addrs:{},names:{}},lookup_name(e){var r=inetPton4(e);if(r!==null||(r=inetPton6(e),r!==null))return e;var E;if(DNS.address_map.addrs[e])E=DNS.address_map.addrs[e];else{var M=DNS.address_map.id++;E="172.29."+(M&255)+"."+(M&65280),DNS.address_map.names[E]=e,DNS.address_map.addrs[e]=E}return E},lookup_addr(e){return DNS.address_map.names[e]?DNS.address_map.names[e]:null}},writeSockaddr=(e,r,E,M,C)=>{switch(r){case 2:E=inetPton4(DNS.lookup_name(E)),zeroMemory(e,16),HEAP16[e>>1]=r,HEAP32[e+4>>2]=E,HEAP16[e+2>>1]=_htons(M);break;case 10:E=inetPton6(DNS.lookup_name(E)),zeroMemory(e,28),HEAP32[e>>2]=r,HEAP32[e+8>>2]=E[0],HEAP32[e+12>>2]=E[1],HEAP32[e+16>>2]=E[2],HEAP32[e+20>>2]=E[3],HEAP16[e+2>>1]=_htons(M);break;default:return 5}return 0},_getaddrinfo=(e,r,E,M)=>{var C=0,$n=0,qn=0,jn=0,Wn=0,Yn=0,Xn;function Kn(ei,Jn,ii,oi,ri,ni){var Zn,ti,ai;return ti=ei===10?28:16,ri=ei===10?inetNtop6(ri):inetNtop4(ri),Zn=_malloc(ti),writeSockaddr(Zn,ei,ri,ni),ai=_malloc(32),HEAP32[ai+4>>2]=ei,HEAP32[ai+8>>2]=Jn,HEAP32[ai+12>>2]=ii,HEAPU32[ai+24>>2]=oi,HEAPU32[ai+20>>2]=Zn,ei===10?HEAP32[ai+16>>2]=28:HEAP32[ai+16>>2]=16,HEAP32[ai+28>>2]=0,ai}if(E&&(qn=HEAP32[E>>2],jn=HEAP32[E+4>>2],Wn=HEAP32[E+8>>2],Yn=HEAP32[E+12>>2]),Wn&&!Yn&&(Yn=Wn===2?17:6),!Wn&&Yn&&(Wn=Yn===17?2:1),Yn||(Yn=6),Wn||(Wn=1),!e&&!r)return-2;if(qn&-1088||E&&HEAP32[E>>2]&2&&!e)return-1;if(qn&32)return-2;if(Wn&&Wn!==1&&Wn!==2)return-7;if(jn!==0&&jn!==2&&jn!==10)return-6;if(r&&(r=UTF8ToString(r),$n=parseInt(r,10),isNaN($n)))return qn&1024?-2:-8;if(!e)return jn===0&&(jn=2),qn&1||(jn===2?C=_htonl(2130706433):C=[0,0,0,_htonl(1)]),Xn=Kn(jn,Wn,Yn,null,C,$n),HEAPU32[M>>2]=Xn,0;if(e=UTF8ToString(e),C=inetPton4(e),C!==null)if(jn===0||jn===2)jn=2;else if(jn===10&&qn&8)C=[0,0,_htonl(65535),C],jn=10;else return-2;else if(C=inetPton6(e),C!==null)if(jn===0||jn===10)jn=10;else return-2;return C!=null?(Xn=Kn(jn,Wn,Yn,e,C,$n),HEAPU32[M>>2]=Xn,0):qn&4?-2:(e=DNS.lookup_name(e),C=inetPton4(e),jn===0?jn=2:jn===10&&(C=[0,0,_htonl(65535),C]),Xn=Kn(jn,Wn,Yn,null,C,$n),HEAPU32[M>>2]=Xn,0)};_getaddrinfo.sig="ipppp";var removeFunction=e=>{functionsInTableMap.delete(getWasmTableEntry(e)),setWasmTableEntry(e,null),freeTableIndexes.push(e)},stringToNewUTF8=e=>{var r=lengthBytesUTF8(e)+1,E=_malloc(r);return E&&stringToUTF8(e,E,r),E},FS_createPath=(...e)=>FS.createPath(...e),FS_unlink=(...e)=>FS.unlink(...e),FS_createLazyFile=(...e)=>FS.createLazyFile(...e),FS_createDevice=(...e)=>FS.createDevice(...e);registerWasmPlugin(),FS.createPreloadedFile=FS_createPreloadedFile,FS.preloadFile=FS_preloadFile,FS.staticInit(),initMemory(),Module.noExitRuntime&&(noExitRuntime=Module.noExitRuntime),Module.print&&(out=Module.print),Module.printErr&&(err=Module.printErr),Module.arguments&&(programArgs=Module.arguments),Module.thisProgram&&(thisProgram=Module.thisProgram);var preInit=Module.preInit;if(preInit)for(typeof preInit=="function"&&(Module.preInit=preInit=[preInit]);preInit.length>0;)preInit.shift()();Module.callMain=callMain,Module.stackSave=stackSave,Module.stackRestore=stackRestore,Module.ENV=ENV,Module.addRunDependency=addRunDependency,Module.removeRunDependency=removeRunDependency,Module.addFunction=addFunction,Module.removeFunction=removeFunction,Module.UTF8ToString=UTF8ToString,Module.stringToNewUTF8=stringToNewUTF8,Module.stringToUTF8OnStack=stringToUTF8OnStack,Module.FS_preloadFile=FS_preloadFile,Module.FS_unlink=FS_unlink,Module.FS_createPath=FS_createPath,Module.FS_createDevice=FS_createDevice,Module.FS=FS,Module.FS_createDataFile=FS_createDataFile,Module.FS_createLazyFile=FS_createLazyFile,Module.MEMFS=MEMFS,Module.PROXYFS=PROXYFS;var _fflush,_malloc,_calloc,___funcs_on_exit,__emscripten_find_dylib,_htonl,_htons,_emscripten_builtin_memalign,_ntohs,__emscripten_timeout,_emscripten_get_sbrk_ptr,_setThrew,__emscripten_stack_restore,__emscripten_stack_alloc,_emscripten_stack_get_current,___heap_base,wasmTable;function assignWasmExports(e){Module._pgl_exit=e.pgl_exit,Module.___errno_location=e.__errno_location,_fflush=Module._fflush=e.fflush,Module._fopen=e.fopen,Module._fclose=e.fclose,Module._pgl_popen=e.pgl_popen,Module._fputs=e.fputs,Module._main=e.__main_argc_argv,Module._pgl_atexit=e.pgl_atexit,Module._pgl_geteuid=e.pgl_geteuid,Module._pgl_system=e.pgl_system,_malloc=e.malloc,_calloc=e.calloc,Module._pgl_setsockopt=e.pgl_setsockopt,Module._pgl_connect=e.pgl_connect,Module._pgl_send=e.pgl_send,Module._pgl_recv=e.pgl_recv,Module._fgets=e.fgets,Module._pgl_getsockopt=e.pgl_getsockopt,Module._pgl_getsockname=e.pgl_getsockname,Module._pgl_poll=e.pgl_poll,Module._clear_setitimer=e.clear_setitimer,Module._pgl_longjmp=e.pgl_longjmp,Module._pgl_siglongjmp=e.pgl_siglongjmp,Module._pgl_set_system_fn=e.pgl_set_system_fn,Module._pgl_set_popen_fn=e.pgl_set_popen_fn,Module._pgl_set_pclose_fn=e.pgl_set_pclose_fn,Module._pgl_pclose=e.pgl_pclose,Module._pclose=e.pclose,Module._pgl_getuid=e.pgl_getuid,Module._pgl_getpwuid=e.pgl_getpwuid,Module._pgl_run_atexit_funcs=e.pgl_run_atexit_funcs,Module._pgl_freopen=e.pgl_freopen,Module._pgl_shmget=e.pgl_shmget,Module._pgl_shmat=e.pgl_shmat,Module._pgl_shmdt=e.pgl_shmdt,Module._pgl_shmctl=e.pgl_shmctl,Module._pgl_munmap=e.pgl_munmap,Module._pgl_set_rw_cbs=e.pgl_set_rw_cbs,Module._pgl_fcntl=e.pgl_fcntl,___funcs_on_exit=e.__funcs_on_exit,e.__dl_seterr,__emscripten_find_dylib=e._emscripten_find_dylib,_htonl=e.htonl,_htons=e.htons,_emscripten_builtin_memalign=e.emscripten_builtin_memalign,_ntohs=e.ntohs,__emscripten_timeout=e._emscripten_timeout,Module._strerror=e.strerror,_emscripten_get_sbrk_ptr=e.emscripten_get_sbrk_ptr,_setThrew=e.setThrew,__emscripten_stack_restore=e._emscripten_stack_restore,__emscripten_stack_alloc=e._emscripten_stack_alloc,_emscripten_stack_get_current=e.emscripten_stack_get_current,e.__stack_pointer,wasmTable=e.__indirect_function_table,___heap_base=e.__heap_base.value}var wasmImports={__call_sighandler:___call_sighandler,__syscall_chmod:___syscall_chmod,__syscall_dup3:___syscall_dup3,__syscall_faccessat:___syscall_faccessat,__syscall_fadvise64:___syscall_fadvise64,__syscall_fcntl64:___syscall_fcntl64,__syscall_fstat64:___syscall_fstat64,__syscall_getcwd:___syscall_getcwd,__syscall_getdents64:___syscall_getdents64,__syscall_ioctl:___syscall_ioctl,__syscall_lstat64:___syscall_lstat64,__syscall_mkdirat:___syscall_mkdirat,__syscall_newfstatat:___syscall_newfstatat,__syscall_openat:___syscall_openat,__syscall_readlinkat:___syscall_readlinkat,__syscall_rmdir:___syscall_rmdir,__syscall_stat64:___syscall_stat64,__syscall_symlinkat:___syscall_symlinkat,__syscall_umask:___syscall_umask,__syscall_unlinkat:___syscall_unlinkat,_abort_js:__abort_js,_emscripten_runtime_keepalive_clear:__emscripten_runtime_keepalive_clear,_emscripten_throw_longjmp:__emscripten_throw_longjmp,_localtime_js:__localtime_js,_mktime_js:__mktime_js,_mmap_js:__mmap_js,_munmap_js:__munmap_js,_setitimer_js:__setitimer_js,_tzset_js:__tzset_js,emscripten_date_now:_emscripten_date_now,emscripten_get_now:_emscripten_get_now,emscripten_resize_heap:_emscripten_resize_heap,environ_get:_environ_get,environ_sizes_get:_environ_sizes_get,exit:_exit,fd_close:_fd_close,fd_fdstat_get:_fd_fdstat_get,fd_read:_fd_read,fd_seek:_fd_seek,fd_sync:_fd_sync,fd_write:_fd_write,getaddrinfo:_getaddrinfo,invoke_ii,invoke_iiii,invoke_vii,memory:wasmMemory,proc_exit:_proc_exit};function invoke_iiii(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_ii(e,r){var E=stackSave();try{return getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_vii(e,r,E){var M=stackSave();try{getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function callMain(e=[]){var r=resolveGlobalSymbol("main").sym;if(r){e.unshift(thisProgram);var E=e.length,M=stackAlloc((E+1)*4),C=M;for(var $n of e)HEAPU32[C>>2]=stringToUTF8OnStack($n),C+=4;HEAPU32[C>>2]=0;try{var qn=r(E,M);return exitJS(qn,!0),qn}catch(jn){return handleException(jn)}}}async function run(e=programArgs){if(preRun(),runDependencies&&await resolveRunDependencies(),!ABORT){initRuntime(),Module.onRuntimeInitialized?.();var r=Module.noInitialRun||!0;r||callMain(e),postRun()}}var wasmExports;return wasmExports=await createWasm(),await run(),quit_=(e,r)=>{throw r},Module}var Te$1=Ar,Pe$1=Te$1;u$2();var Ne="(?:"+["\\|\\|","\\&\\&",";;","\\|\\&","\\<\\(","\\<\\<\\<",">>",">\\&","<\\&","[&;()|<>]"].join("|")+")",Me$1=new RegExp("^"+Ne+"$"),ke="|&;()<> \\t",br='"((\\\\"|[^"])*?)"',Tr="'((\\\\'|[^'])*?)'",Pr=/^#$/,Oe="'",De='"',ie$1="$",L$1="",Mr=4294967296;for(let e=0;e<4;e++)L$1+=(Mr*Math.random()).toString(16);function Or(e,r){let E=r.lastIndex,M=[],C;for(;C=r.exec(e);)M.push(C),r.lastIndex===C.index&&(r.lastIndex+=1);return r.lastIndex=E,M}function Dr(e,r,E){let M=typeof e=="function"?e(E):e[E];return typeof M>"u"&&E!==""?M="":typeof M>"u"&&(M="$"),typeof M=="object"?r+L$1+JSON.stringify(M)+L$1:r+M}function Nr(e,r,E){E||(E={});let M=E.escape||"\\",C="(\\"+M+`['"`+ke+`]|[^\\s'"`+ke+"])+",$n=new RegExp(["("+Ne+")","("+C+"|"+br+"|"+Tr+")+"].join("|"),"g"),qn=Or(e,$n);if(qn.length===0)return[];r||(r={});let jn=!1;return qn.map(function(Wn){let Yn=Wn[0];if(!Yn||jn)return;if(Me$1.test(Yn))return{op:Yn};let Xn=!1,Kn=!1,ei="",Jn=!1,ii;function oi(){ii+=1;let ri,ni,Zn=Yn.charAt(ii);if(Zn==="{"){if(ii+=1,Yn.charAt(ii)==="}")throw new Error("Bad substitution: "+Yn.slice(ii-2,ii+1));if(ri=Yn.indexOf("}",ii),ri<0)throw new Error("Bad substitution: "+Yn.slice(ii));ni=Yn.slice(ii,ri),ii=ri}else if(/[*@#?$!_-]/.test(Zn))ni=Zn,ii+=1;else{let ti=Yn.slice(ii),ai=ti.match(/[^\w\d_]/);ai?(ni=ti.slice(0,ai.index),ii+=ai.index-1):(ni=ti,ii=Yn.length)}return Dr(r,"",ni)}for(ii=0;ii<Yn.length;ii++){let ri=Yn.charAt(ii);if(Jn=Jn||!Xn&&(ri==="*"||ri==="?"),Kn)ei+=ri,Kn=!1;else if(Xn)ri===Xn?Xn=!1:Xn===Oe?ei+=ri:ri===M?(ii+=1,ri=Yn.charAt(ii),ri===De||ri===M||ri===ie$1?ei+=ri:ei+=M+ri):ri===ie$1?ei+=oi():ei+=ri;else if(ri===De||ri===Oe)Xn=ri;else{if(Me$1.test(ri))return{op:Yn};if(Pr.test(ri)){jn=!0;let ni={comment:e.slice(Wn.index+ii+1)};return ei.length?[ei,ni]:[ni]}else ri===M?Kn=!0:ri===ie$1?ei+=oi():ei+=ri}}return Jn?{op:"glob",pattern:ei}:ei}).reduce(function(Wn,Yn){return typeof Yn>"u"?Wn:Wn.concat(Yn)},[])}function oe$1(e,r,E){return Nr(e,r,E)}function Rr(e,r){if(!e)throw new Error(r??"Assertion failed")}var R="/pglite",I$1=R+"/data",Ur=R+"/icu",Hr=R+"/bin/initdb",mt=R+"/bin/postgres",Re=R+"/pgstdout",Ue$1=R+"/pgstdin";function z$1(e,...r){e&&e>0&&console.log("initdb: ",...r)}async function Lr({pg:e,debug:r,args:E,wasmModule:M}){let C,$n,qn,jn=!1,Wn=[],Yn=0,Xn=-1,Kn=-1,ei="",Jn="",ii=ni=>{let Zn=ni.shift();z$1(r,"initdb: firstArg",Zn),Rr(Zn==="/pglite/bin/postgres",`trying to execute ${Zn}`),e.Module.HEAPU8.set(oi),z$1(r,"executing pg main with",ni);let ti=e.callMain(ni);return z$1(r,ti),Wn=[],ti},oi=e.Module.HEAPU8.slice(),ri=await Pe$1({arguments:E,noExitRuntime:!1,thisProgram:Hr,stdin:()=>null,print:ni=>{Jn+=ni,z$1(r,"initdbout",ni)},printErr:ni=>{ei+=ni,z$1(r,"initdberr",ni)},instantiateWasm:(ni,Zn)=>(w$1.instantiateWasm(ni,M??(()=>new URL("/pymex-demo/assets/initdb-D0Jz49v4.wasm",import.meta.url))).then(({instance:ti,module:ai})=>{Zn(ti,ai)}),{}),locateFile:(ni,Zn)=>ni.endsWith(".so")?"/pglite/lib/"+ni:Zn+ni,preRun:[ni=>{ni.ENV.PGDATA=I$1,ni.ENV.HOME="/home/postgres",ni.ENV.USER="postgres",ni.ENV.LOGNAME="postgres",ni.ENV.ICU_DATA=Ur,ni.ENV.TZ="UTC"},ni=>{ni.FS.mkdirTree(R),ni.FS.mount(ni.PROXYFS,{root:R,fs:e.Module.FS},R)},ni=>{ni.onRuntimeInitialized=()=>{C=ni.addFunction(Zn=>(Wn=He$1(ni.UTF8ToString(Zn)),ii(Wn)),"pi"),ni._pgl_set_system_fn(C),$n=ni.addFunction((Zn,ti)=>{let ai=ni.UTF8ToString(ti);if(Wn=He$1(ni.UTF8ToString(Zn)),ai==="r")return Yn=ii(Wn),Xn;if(ai==="w")return jn=!0,Kn;throw`Unexpected popen mode value ${ai}`},"ppi"),ni._pgl_set_popen_fn($n),qn=ni.addFunction(Zn=>Zn===Xn||Zn===Kn?(jn&&(jn=!1,Yn=ii(Wn)),Yn):ni._pclose(Zn),"pi"),ni._pgl_set_pclose_fn(qn);{let Zn=e.Module.stringToUTF8OnStack(Ue$1),ti=e.Module.stringToUTF8OnStack("r");e.Module._pgl_freopen(Zn,ti,0);let ai=e.Module.stringToUTF8OnStack(Re),ci=e.Module.stringToUTF8OnStack("w");e.Module._pgl_freopen(ai,ci,1)}{let Zn=ni.stringToUTF8OnStack(Re),ti=ni.stringToUTF8OnStack("r");Xn=ni._fopen(Zn,ti);let ai=ni.stringToUTF8OnStack(Ue$1),ci=ni.stringToUTF8OnStack("w");Kn=ni._fopen(ai,ci)}}}]});return z$1(r,"calling initdb.main with",E),{exitCode:ri.callMain(E),stderr:ei,stdout:Jn,dataFolder:I$1}}function He$1(e){let r=[],E=oe$1(e);for(let M=0;M<E.length;M++){let C=E[M];if(typeof C=="object"&&"op"in C)break;typeof C=="string"&&r.push(C)}return r}async function pt({pg:e,debug:r,args:E,wasmModule:M}){return await Lr({pg:e,debug:r,args:["--allow-group-access","--encoding","UTF8","--locale=C.UTF-8","--locale-provider=libc","--auth=trust",...E??[]],wasmModule:M})}var Le$1=class{constructor(r){this.dataDir=r}async init(r,E){return this.pg=r,{emscriptenOpts:E}}async syncToFs(r){}async initialSyncFs(){}async closeFs(){}async dumpTar(r,E){return ne$1(this.pg.Module.FS,I$1,r,E)}},Ie=class{constructor(e,{debug:r=!1}={}){this.dataDir=e,this.debug=r}async syncToFs(e){}async initialSyncFs(){}async closeFs(){}async dumpTar(e,r){return ne$1(this.pg.Module.FS,I$1,e,r)}async init(e,r){return this.pg=e,{emscriptenOpts:{...r,preRun:[...r.preRun||[],E=>{let M=Ir(E,this);E.FS.mkdirTree(I$1),E.FS.mount(M,{},I$1)}]}}}},Ce$1={EBADF:8,EBADFD:127,EEXIST:20,EINVAL:28,EISDIR:31,ENODEV:43,ENOENT:44,ENOTDIR:54,ENOTEMPTY:55},Ir=(e,r)=>{let E=e.FS,M=r.debug?console.log:null,C={tryFSOperation($n){try{return $n()}catch(qn){throw qn.code?qn.code==="UNKNOWN"?new E.ErrnoError(Ce$1.EINVAL):new E.ErrnoError(qn.code):qn}},mount($n){return C.createNode(null,"/",16895,0)},syncfs($n,qn,jn){},createNode($n,qn,jn,Wn){if(!E.isDir(jn)&&!E.isFile(jn))throw new E.ErrnoError(28);let Yn=E.createNode($n,qn,jn);return Yn.node_ops=C.node_ops,Yn.stream_ops=C.stream_ops,Yn},getMode:function($n){return M?.("getMode",$n),C.tryFSOperation(()=>r.lstat($n).mode)},realPath:function($n){let qn=[];for(;$n.parent!==$n;)qn.push($n.name),$n=$n.parent;return qn.push($n.mount.opts.root),qn.reverse(),qn.join("/")},node_ops:{getattr($n){M?.("getattr",C.realPath($n));let qn=C.realPath($n);return C.tryFSOperation(()=>{let jn=r.lstat(qn);return{...jn,dev:0,ino:$n.id,nlink:1,rdev:$n.rdev,atime:new Date(jn.atime),mtime:new Date(jn.mtime),ctime:new Date(jn.ctime)}})},setattr($n,qn){M?.("setattr",C.realPath($n),qn);let jn=C.realPath($n);C.tryFSOperation(()=>{if(qn.mode!==void 0&&r.chmod(jn,qn.mode),qn.size!==void 0&&r.truncate(jn,qn.size),qn.timestamp!==void 0&&r.utimes(jn,qn.timestamp,qn.timestamp),qn.atime||qn.mtime){let Wn=new Date(qn.atime||qn.mtime).getTime(),Yn=new Date(qn.mtime||qn.atime).getTime();r.utimes(jn,Wn,Yn)}qn.size!==void 0&&r.truncate(jn,qn.size)})},lookup($n,qn){M?.("lookup",C.realPath($n),qn);let jn=[C.realPath($n),qn].join("/"),Wn=C.getMode(jn);return C.createNode($n,qn,Wn)},mknod($n,qn,jn,Wn){M?.("mknod",C.realPath($n),qn,jn,Wn);let Yn=C.createNode($n,qn,jn,Wn),Xn=C.realPath(Yn);return C.tryFSOperation(()=>(E.isDir(Yn.mode)?r.mkdir(Xn,{mode:jn}):r.writeFile(Xn,"",{mode:jn}),Yn))},rename($n,qn,jn){M?.("rename",C.realPath($n),C.realPath(qn),jn);let Wn=C.realPath($n),Yn=[C.realPath(qn),jn].join("/");C.tryFSOperation(()=>{r.rename(Wn,Yn)}),$n.name=jn},unlink($n,qn){M?.("unlink",C.realPath($n),qn);let jn=[C.realPath($n),qn].join("/");try{r.unlink(jn)}catch{}},rmdir($n,qn){M?.("rmdir",C.realPath($n),qn);let jn=[C.realPath($n),qn].join("/");return C.tryFSOperation(()=>{r.rmdir(jn)})},readdir($n){M?.("readdir",C.realPath($n));let qn=C.realPath($n);return C.tryFSOperation(()=>r.readdir(qn))},symlink($n,qn,jn){throw M?.("symlink",C.realPath($n),qn,jn),new E.ErrnoError(63)},readlink($n){throw M?.("readlink",C.realPath($n)),new E.ErrnoError(63)}},stream_ops:{open($n){M?.("open stream",C.realPath($n.node));let qn=C.realPath($n.node);return C.tryFSOperation(()=>{E.isFile($n.node.mode)&&($n.shared.refcount=1,$n.nfd=r.open(qn))})},close($n){return M?.("close stream",C.realPath($n.node)),C.tryFSOperation(()=>{E.isFile($n.node.mode)&&$n.nfd&&--$n.shared.refcount===0&&r.close($n.nfd)})},dup($n){M?.("dup stream",C.realPath($n.node)),$n.shared.refcount++},read($n,qn,jn,Wn,Yn){return M?.("read stream",C.realPath($n.node),jn,Wn,Yn),Wn===0?0:C.tryFSOperation(()=>r.read($n.nfd,qn,jn,Wn,Yn))},write($n,qn,jn,Wn,Yn){return M?.("write stream",C.realPath($n.node),jn,Wn,Yn),C.tryFSOperation(()=>r.write($n.nfd,qn.buffer,jn,Wn,Yn))},llseek($n,qn,jn){M?.("llseek stream",C.realPath($n.node),qn,jn);let Wn=qn;if(jn===1?Wn+=$n.position:jn===2&&E.isFile($n.node.mode)&&C.tryFSOperation(()=>{let Yn=r.fstat($n.nfd);Wn+=Yn.size}),Wn<0)throw new E.ErrnoError(28);return Wn},mmap($n,qn,jn,Wn,Yn){if(M?.("mmap stream",C.realPath($n.node),qn,jn,Wn,Yn),!E.isFile($n.node.mode))throw new E.ErrnoError(Ce$1.ENODEV);let Xn=e.mmapAlloc(qn);return C.stream_ops.read($n,e.HEAPU8,Xn,qn,jn),{ptr:Xn,allocated:!0}},msync($n,qn,jn,Wn,Yn){return M?.("msync stream",C.realPath($n.node),jn,Wn,Yn),C.stream_ops.write($n,qn,0,Wn,jn),0}}};return C};u$2();var _t=new Error("request for lock canceled"),rt=function(e,r,E,M){function C($n){return $n instanceof E?$n:new E(function(qn){qn($n)})}return new(E||(E=Promise))(function($n,qn){function jn(Xn){try{Yn(M.next(Xn))}catch(Kn){qn(Kn)}}function Wn(Xn){try{Yn(M.throw(Xn))}catch(Kn){qn(Kn)}}function Yn(Xn){Xn.done?$n(Xn.value):C(Xn.value).then(jn,Wn)}Yn((M=M.apply(e,[])).next())})},Fe=class{constructor(e,r=_t){this._value=e,this._cancelError=r,this._weightedQueues=[],this._weightedWaiters=[]}acquire(e=1){if(e<=0)throw new Error(`invalid weight ${e}: must be positive`);return new Promise((r,E)=>{this._weightedQueues[e-1]||(this._weightedQueues[e-1]=[]),this._weightedQueues[e-1].push({resolve:r,reject:E}),this._dispatch()})}runExclusive(e,r=1){return rt(this,void 0,void 0,function*(){let[E,M]=yield this.acquire(r);try{return yield e(E)}finally{M()}})}waitForUnlock(e=1){if(e<=0)throw new Error(`invalid weight ${e}: must be positive`);return new Promise(r=>{this._weightedWaiters[e-1]||(this._weightedWaiters[e-1]=[]),this._weightedWaiters[e-1].push(r),this._dispatch()})}isLocked(){return this._value<=0}getValue(){return this._value}setValue(e){this._value=e,this._dispatch()}release(e=1){if(e<=0)throw new Error(`invalid weight ${e}: must be positive`);this._value+=e,this._dispatch()}cancel(){this._weightedQueues.forEach(e=>e.forEach(r=>r.reject(this._cancelError))),this._weightedQueues=[]}_dispatch(){var e;for(let r=this._value;r>0;r--){let E=(e=this._weightedQueues[r-1])===null||e===void 0?void 0:e.shift();if(!E)continue;let M=this._value,C=r;this._value-=r,r=this._value+1,E.resolve([M,this._newReleaser(C)])}this._drainUnlockWaiters()}_newReleaser(e){let r=!1;return()=>{r||(r=!0,this.release(e))}}_drainUnlockWaiters(){for(let e=this._value;e>0;e--)this._weightedWaiters[e-1]&&(this._weightedWaiters[e-1].forEach(r=>r()),this._weightedWaiters[e-1]=[])}},nt=function(e,r,E,M){function C($n){return $n instanceof E?$n:new E(function(qn){qn($n)})}return new(E||(E=Promise))(function($n,qn){function jn(Xn){try{Yn(M.next(Xn))}catch(Kn){qn(Kn)}}function Wn(Xn){try{Yn(M.throw(Xn))}catch(Kn){qn(Kn)}}function Yn(Xn){Xn.done?$n(Xn.value):C(Xn.value).then(jn,Wn)}Yn((M=M.apply(e,[])).next())})},V=class{constructor(e){this._semaphore=new Fe(1,e)}acquire(){return nt(this,void 0,void 0,function*(){let[,e]=yield this._semaphore.acquire();return e})}runExclusive(e){return this._semaphore.runExclusive(()=>e())}isLocked(){return this._semaphore.isLocked()}waitForUnlock(){return this._semaphore.waitForUnlock()}release(){this._semaphore.isLocked()&&this._semaphore.release()}cancel(){return this._semaphore.cancel()}};u$2();var Me=class extends Le$1{async init(e,r){return this.pg=e,{emscriptenOpts:{...r,preRun:[...r.preRun||[],E=>{let M=E.IDBFS;E.FS.mkdirTree(`${R}/${this.dataDir}`);let C=E.FS.doTruncate;typeof C=="function"&&(E.FS.doTruncate=($n,qn,jn)=>{C.call(E.FS,$n,qn,jn),qn.mtime=qn.ctime=Date.now()}),E.FS.mount(M,{},`${R}/${this.dataDir}`),E.FS.symlink(`${R}/${this.dataDir}`,I$1)}]}}}initialSyncFs(){return new Promise((e,r)=>{this.pg.Module.FS.syncfs(!0,E=>{E?r(E):e()})})}syncToFs(e){return new Promise((r,E)=>{this.pg.Module.FS.syncfs(!1,M=>{M?E(M):r()})})}async closeFs(){let e=this.pg.Module.IDBFS.dbs[this.dataDir];e&&e.close(),this.pg.Module.FS.quit()}};u$2();var te=class extends Le$1{async closeFs(){this.pg.Module.FS.quit()}};u$2();u$2();var Le=L$3(Ae$1());async function Te(e){if(w$1.IN_NODE){let r=await __vitePreload(()=>import("./__vite-browser-external-BkiAkXrA.js"),[]),E=await __vitePreload(()=>import("./__vite-browser-external-BkiAkXrA.js"),[]),{Writable:M}=await __vitePreload(async()=>{const{Writable:jn}=await import("./__vite-browser-external-BkiAkXrA.js");return{Writable:jn}},[]),{pipeline:C}=await __vitePreload(async()=>{const{pipeline:jn}=await import("./__vite-browser-external-BkiAkXrA.js");return{pipeline:jn}},[]);if(!r.existsSync(e))throw new Error(`Extension bundle not found: ${e}`);let $n=E.createGunzip(),qn=[];return await C(r.createReadStream(e),$n,new M({write(jn,Wn,Yn){qn.push(jn),Yn()}})),new Blob(qn)}else{let r=await fetch(e.toString());if(!r.ok||!r.body)return null;if(r.headers.get("Content-Encoding")==="gzip")return r.blob();{let E=new DecompressionStream("gzip");return new Response(r.body.pipeThrough(E)).blob()}}}async function Be(e,r){let E=new Array;for(let M in e.pg_extensions){let C;try{C=await e.pg_extensions[M]}catch($n){console.error("Failed to fetch extension:",M,$n);continue}if(C){let $n=new Uint8Array(await C.arrayBuffer());E.push(...it(e,M,$n,r))}else console.error("Could not get binary data for extension:",M)}return Promise.all(E)}function it(e,r,E,M){let C=[];return Le.default.untar(E).sort(($n,qn)=>$n.name>qn.name?1:$n.name<qn.name?-1:0).forEach($n=>{if($n.name.endsWith("/")){let qn=`${e.WASM_PREFIX}/${$n.name}`;e.FS.mkdirTree(qn)}else if(!$n.name.startsWith(".")){let qn=e.WASM_PREFIX+"/"+$n.name;if($n.name.endsWith(".so")){M(`pgfs:ext preloading ${qn}`);let jn=$n.name.split("/").pop(),Wn=at(qn),Yn=new Promise((Xn,Kn)=>{let ei=(...ii)=>{M("pgfs:ext OK",qn,ii),Xn()},Jn=(...ii)=>{M("pgfs:ext FAIL",qn,ii),de(e.FS,qn,$n.data),Xn()};e.FS.createPreloadedFile(Wn,jn,$n.data,!0,!0,ei,Jn,!1)});C.push(Yn)}else de(e.FS,qn,$n.data)}}),C}function de(e,r,E,M){try{let C=r.substring(0,r.lastIndexOf("/"));e.mkdirTree(C),e.writeFile(r,E),M&&e.chmod(r,M)}catch(C){throw console.error(`Error writing file ${r}`,C),C}}function at(e){let r=e.lastIndexOf("/");return r>0?e.slice(0,r):e}u$2();function Ge(e){let r;if(e?.startsWith("file://")){if(e=e.slice(7),!e)throw new Error("Invalid dataDir, must be a valid path");r="nodefs"}else e?.startsWith("idb://")?(e=e.slice(6),r="idbfs"):e?.startsWith("opfs-ahp://")?(e=e.slice(11),r="opfs-ahp"):e?.startsWith("memfs2opfs://")?(e=e.slice(13),r="memfs2opfs"):!e||e?.startsWith("memory://")?r="memoryfs":r="nodefs";return{dataDir:e,fsType:r}}async function Ue(e,r){let E;if(e&&r==="nodefs"){let{NodeFS:M}=await __vitePreload(()=>import("./nodefs-DWnPy3bJ.js"),__vite__mapDeps([0,1,2]));E=new M(e)}else if(e&&r==="idbfs")E=new Me(e);else if(e&&r==="opfs-ahp"){let{OpfsAhpFS:M}=await __vitePreload(()=>import("./opfs-ahp-BOpXUuVc.js"),__vite__mapDeps([3,1,2]));E=new M(e)}else if(e&&r==="memfs2opfs"){let{Memfs2OpfsFS:M}=await __vitePreload(()=>import("./memfs2opfs-sXqSH1S7.js"),__vite__mapDeps([4,1,2]));E=new M(e)}else E=new te;return E}u$2();u$2();async function lt(moduleArg={}){var Module=moduleArg,ENVIRONMENT_IS_WEB=!!globalThis.window,ENVIRONMENT_IS_WORKER=!!globalThis.WorkerGlobalScope,ENVIRONMENT_IS_NODE=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(ENVIRONMENT_IS_NODE){let{createRequire:e}=await __vitePreload(()=>import("./__vite-browser-external-BkiAkXrA.js"),[]);var require=e(import.meta.url)}Module.expectedDataFileDownloads||(Module.expectedDataFileDownloads=0),Module.expectedDataFileDownloads++,(()=>{var e=typeof ENVIRONMENT_IS_PTHREAD<"u"&&ENVIRONMENT_IS_PTHREAD,r=typeof ENVIRONMENT_IS_WASM_WORKER<"u"&&ENVIRONMENT_IS_WASM_WORKER;if(!(e||r)){var E=globalThis.process&&globalThis.process.versions&&globalThis.process.versions.node&&globalThis.process.type!="renderer";(async function(M){typeof window=="object"?window.encodeURIComponent(window.location.pathname.substring(0,window.location.pathname.lastIndexOf("/"))+"/"):typeof process>"u"&&typeof location<"u"&&encodeURIComponent(location.pathname.substring(0,location.pathname.lastIndexOf("/"))+"/");var C=Module.locateFile?Module.locateFile("pglite.data",""):"pglite.data",$n=M.remote_package_size,qn,jn=Module.getPreloadedPackage&&Module.getPreloadedPackage(C,$n);jn||(qn=(async function(Yn,Xn){if(E){var Kn=require("fs").readFileSync(Yn);return new Uint8Array(Kn).buffer}Module.dataFileDownloads||(Module.dataFileDownloads={});try{var ei=await fetch(Yn)}catch(si){throw new Error(`Network Error: ${Yn}`,{e:si})}if(!ei.ok)throw new Error(`${ei.status}: ${ei.url}`);let Jn=[],ii=ei.headers,oi=Number(ii.get("Content-Length")||Xn),ri=0;Module.setStatus&&Module.setStatus("Downloading data...");let ni=ei.body.getReader();for(;;){var{done:Zn,value:ti}=await ni.read();if(Zn)break;Jn.push(ti),ri+=ti.length,Module.dataFileDownloads[Yn]={loaded:ri,total:oi};let si=0,li=0;for(let di of Object.values(Module.dataFileDownloads))si+=di.loaded,li+=di.total;Module.setStatus&&Module.setStatus(`Downloading data... (${si}/${li})`)}let ai=new Uint8Array(Jn.map(si=>si.length).reduce((si,li)=>si+li,0)),ci=0;for(let si of Jn)ai.set(si,ci),ci+=si.length;return ai.buffer})(C,$n));async function Wn(Yn){function Xn(Kn,ei){if(!Kn)throw new Error(ei)}Yn.FS_createPath("/","home",!0,!0),Yn.FS_createPath("/home","postgres",!0,!0),Yn.FS_createPath("/","pglite",!0,!0),Yn.FS_createPath("/pglite","bin",!0,!0),Yn.FS_createPath("/pglite","icu",!0,!0),Yn.FS_createPath("/pglite/icu","icudt76l",!0,!0),Yn.FS_createPath("/pglite/icu/icudt76l","coll",!0,!0),Yn.FS_createPath("/pglite","lib",!0,!0),Yn.FS_createPath("/pglite/lib","postgresql",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql","pgxs",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql/pgxs","config",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql/pgxs","src",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql/pgxs/src","makefiles",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql/pgxs/src","test",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql/pgxs/src/test","isolation",!0,!0),Yn.FS_createPath("/pglite/lib/postgresql/pgxs/src/test","regress",!0,!0),Yn.FS_createPath("/pglite","share",!0,!0),Yn.FS_createPath("/pglite/share","postgresql",!0,!0),Yn.FS_createPath("/pglite/share/postgresql","extension",!0,!0),Yn.FS_createPath("/pglite/share/postgresql","timezone",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Africa",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","America",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone/America","Argentina",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone/America","Indiana",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone/America","Kentucky",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone/America","North_Dakota",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Antarctica",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Arctic",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Asia",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Atlantic",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Australia",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Brazil",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Canada",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Chile",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Etc",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Europe",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Indian",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Mexico",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","Pacific",!0,!0),Yn.FS_createPath("/pglite/share/postgresql/timezone","US",!0,!0),Yn.FS_createPath("/pglite/share/postgresql","timezonesets",!0,!0),Yn.FS_createPath("/pglite/share/postgresql","tsearch_data",!0,!0),Yn.addRunDependency("datafile_pglite.data"),Yn.preloadResults||(Yn.preloadResults={}),Yn.preloadResults["pglite.data"]={fromCache:!1},jn||(jn=await qn),await(async function(Kn){Xn(Kn,"Loading data file failed."),Xn(Kn.constructor.name===ArrayBuffer.name,"bad input to processPackageData "+Kn.constructor.name);var ei=new Uint8Array(Kn);for(var Jn of M.files){var ii=Jn.filename,oi=ei.subarray(Jn.start,Jn.end);Yn.FS_createDataFile(ii,null,oi,!0,!0,!0)}Yn.removeRunDependency("datafile_pglite.data")})(jn)}Module.FS_createPath?Wn(Module):(Module.preRun||(Module.preRun=[]),Module.preRun.push(Wn))})({files:[{filename:"/home/postgres/.pgpass",start:0,end:204},{filename:"/pglite/bin/initdb",start:204,end:223},{filename:"/pglite/bin/pg_dump",start:223,end:242},{filename:"/pglite/bin/postgres",start:242,end:261},{filename:"/pglite/icu/LICENSE",start:261,end:26748},{filename:"/pglite/icu/icudt76l/coll/root.res",start:26748,end:365756},{filename:"/pglite/icu/icudt76l/coll/ucadata.icu",start:365756,end:943260},{filename:"/pglite/lib/postgresql/cyrillic.so",start:943260,end:946763},{filename:"/pglite/lib/postgresql/dict_snowball.so",start:946763,end:1577201},{filename:"/pglite/lib/postgresql/euc2004_sjis2004.so",start:1577201,end:1579374},{filename:"/pglite/lib/postgresql/euc_jp_and_sjis.so",start:1579374,end:1584445},{filename:"/pglite/lib/postgresql/euc_tw_and_big5.so",start:1584445,end:1587472},{filename:"/pglite/lib/postgresql/latin2_and_win1250.so",start:1587472,end:1588377},{filename:"/pglite/lib/postgresql/libpqwalreceiver.so",start:1588377,end:1729963},{filename:"/pglite/lib/postgresql/pgoutput.so",start:1729963,end:1744356},{filename:"/pglite/lib/postgresql/pgrepack.so",start:1744356,end:1746491},{filename:"/pglite/lib/postgresql/pgxs/config/install-sh",start:1746491,end:1760488},{filename:"/pglite/lib/postgresql/pgxs/config/missing",start:1760488,end:1761836},{filename:"/pglite/lib/postgresql/pgxs/src/Makefile.global",start:1761836,end:1800373},{filename:"/pglite/lib/postgresql/pgxs/src/Makefile.port",start:1800373,end:1801567},{filename:"/pglite/lib/postgresql/pgxs/src/Makefile.shlib",start:1801567,end:1817321},{filename:"/pglite/lib/postgresql/pgxs/src/makefiles/pgxs.mk",start:1817321,end:1833533},{filename:"/pglite/lib/postgresql/pgxs/src/nls-global.mk",start:1833533,end:1840597},{filename:"/pglite/lib/postgresql/pgxs/src/test/isolation/isolationtester.js",start:1840597,end:1938968},{filename:"/pglite/lib/postgresql/pgxs/src/test/isolation/pg_isolation_regress.js",start:1938968,end:2041124},{filename:"/pglite/lib/postgresql/pgxs/src/test/regress/pg_regress.js",start:2041124,end:2142703},{filename:"/pglite/lib/postgresql/plpgsql.so",start:2142703,end:2300783},{filename:"/pglite/lib/postgresql/utf8_and_big5.so",start:2300783,end:2415613},{filename:"/pglite/lib/postgresql/utf8_and_cyrillic.so",start:2415613,end:2421670},{filename:"/pglite/lib/postgresql/utf8_and_euc2004.so",start:2421670,end:2626684},{filename:"/pglite/lib/postgresql/utf8_and_euc_cn.so",start:2626684,end:2701946},{filename:"/pglite/lib/postgresql/utf8_and_euc_jp.so",start:2701946,end:2853256},{filename:"/pglite/lib/postgresql/utf8_and_euc_kr.so",start:2853256,end:2956194},{filename:"/pglite/lib/postgresql/utf8_and_euc_tw.so",start:2956194,end:3155832},{filename:"/pglite/lib/postgresql/utf8_and_gb18030.so",start:3155832,end:3419236},{filename:"/pglite/lib/postgresql/utf8_and_gbk.so",start:3419236,end:3565850},{filename:"/pglite/lib/postgresql/utf8_and_iso8859.so",start:3565850,end:3589341},{filename:"/pglite/lib/postgresql/utf8_and_iso8859_1.so",start:3589341,end:3590434},{filename:"/pglite/lib/postgresql/utf8_and_johab.so",start:3590434,end:3752220},{filename:"/pglite/lib/postgresql/utf8_and_sjis.so",start:3752220,end:3833962},{filename:"/pglite/lib/postgresql/utf8_and_sjis2004.so",start:3833962,end:3960676},{filename:"/pglite/lib/postgresql/utf8_and_uhc.so",start:3960676,end:4128030},{filename:"/pglite/lib/postgresql/utf8_and_win.so",start:4128030,end:4154482},{filename:"/pglite/locale-a",start:4154482,end:4154507},{filename:"/pglite/password",start:4154507,end:4154515},{filename:"/pglite/pgstdin",start:4154515,end:4154534},{filename:"/pglite/pgstdout",start:4154534,end:4154553},{filename:"/pglite/share/postgresql/errcodes.txt",start:4154553,end:4188392},{filename:"/pglite/share/postgresql/extension/plpgsql--1.0.sql",start:4188392,end:4189050},{filename:"/pglite/share/postgresql/extension/plpgsql.control",start:4189050,end:4189243},{filename:"/pglite/share/postgresql/information_schema.sql",start:4189243,end:4303240},{filename:"/pglite/share/postgresql/pg_hba.conf.sample",start:4303240,end:4308789},{filename:"/pglite/share/postgresql/pg_hosts.conf.sample",start:4308789,end:4308983},{filename:"/pglite/share/postgresql/pg_ident.conf.sample",start:4308983,end:4311664},{filename:"/pglite/share/postgresql/pg_service.conf.sample",start:4311664,end:4312268},{filename:"/pglite/share/postgresql/postgres.bki",start:4312268,end:5289670},{filename:"/pglite/share/postgresql/postgresql.conf.sample",start:5289670,end:5335862},{filename:"/pglite/share/postgresql/psqlrc.sample",start:5335862,end:5336140},{filename:"/pglite/share/postgresql/snowball_create.sql",start:5336140,end:5384904},{filename:"/pglite/share/postgresql/sql_features.txt",start:5384904,end:5420666},{filename:"/pglite/share/postgresql/system_constraints.sql",start:5420666,end:5429561},{filename:"/pglite/share/postgresql/system_functions.sql",start:5429561,end:5440004},{filename:"/pglite/share/postgresql/system_views.sql",start:5440004,end:5498296},{filename:"/pglite/share/postgresql/timezone/Africa/Abidjan",start:5498296,end:5498444},{filename:"/pglite/share/postgresql/timezone/Africa/Accra",start:5498444,end:5498592},{filename:"/pglite/share/postgresql/timezone/Africa/Addis_Ababa",start:5498592,end:5498857},{filename:"/pglite/share/postgresql/timezone/Africa/Algiers",start:5498857,end:5499592},{filename:"/pglite/share/postgresql/timezone/Africa/Asmara",start:5499592,end:5499857},{filename:"/pglite/share/postgresql/timezone/Africa/Asmera",start:5499857,end:5500122},{filename:"/pglite/share/postgresql/timezone/Africa/Bamako",start:5500122,end:5500270},{filename:"/pglite/share/postgresql/timezone/Africa/Bangui",start:5500270,end:5500505},{filename:"/pglite/share/postgresql/timezone/Africa/Banjul",start:5500505,end:5500653},{filename:"/pglite/share/postgresql/timezone/Africa/Bissau",start:5500653,end:5500847},{filename:"/pglite/share/postgresql/timezone/Africa/Blantyre",start:5500847,end:5500996},{filename:"/pglite/share/postgresql/timezone/Africa/Brazzaville",start:5500996,end:5501231},{filename:"/pglite/share/postgresql/timezone/Africa/Bujumbura",start:5501231,end:5501380},{filename:"/pglite/share/postgresql/timezone/Africa/Cairo",start:5501380,end:5503779},{filename:"/pglite/share/postgresql/timezone/Africa/Casablanca",start:5503779,end:5504993},{filename:"/pglite/share/postgresql/timezone/Africa/Ceuta",start:5504993,end:5507045},{filename:"/pglite/share/postgresql/timezone/Africa/Conakry",start:5507045,end:5507193},{filename:"/pglite/share/postgresql/timezone/Africa/Dakar",start:5507193,end:5507341},{filename:"/pglite/share/postgresql/timezone/Africa/Dar_es_Salaam",start:5507341,end:5507606},{filename:"/pglite/share/postgresql/timezone/Africa/Djibouti",start:5507606,end:5507871},{filename:"/pglite/share/postgresql/timezone/Africa/Douala",start:5507871,end:5508106},{filename:"/pglite/share/postgresql/timezone/Africa/El_Aaiun",start:5508106,end:5509186},{filename:"/pglite/share/postgresql/timezone/Africa/Freetown",start:5509186,end:5509334},{filename:"/pglite/share/postgresql/timezone/Africa/Gaborone",start:5509334,end:5509483},{filename:"/pglite/share/postgresql/timezone/Africa/Harare",start:5509483,end:5509632},{filename:"/pglite/share/postgresql/timezone/Africa/Johannesburg",start:5509632,end:5509878},{filename:"/pglite/share/postgresql/timezone/Africa/Juba",start:5509878,end:5510557},{filename:"/pglite/share/postgresql/timezone/Africa/Kampala",start:5510557,end:5510822},{filename:"/pglite/share/postgresql/timezone/Africa/Khartoum",start:5510822,end:5511501},{filename:"/pglite/share/postgresql/timezone/Africa/Kigali",start:5511501,end:5511650},{filename:"/pglite/share/postgresql/timezone/Africa/Kinshasa",start:5511650,end:5511885},{filename:"/pglite/share/postgresql/timezone/Africa/Lagos",start:5511885,end:5512120},{filename:"/pglite/share/postgresql/timezone/Africa/Libreville",start:5512120,end:5512355},{filename:"/pglite/share/postgresql/timezone/Africa/Lome",start:5512355,end:5512503},{filename:"/pglite/share/postgresql/timezone/Africa/Luanda",start:5512503,end:5512738},{filename:"/pglite/share/postgresql/timezone/Africa/Lubumbashi",start:5512738,end:5512887},{filename:"/pglite/share/postgresql/timezone/Africa/Lusaka",start:5512887,end:5513036},{filename:"/pglite/share/postgresql/timezone/Africa/Malabo",start:5513036,end:5513271},{filename:"/pglite/share/postgresql/timezone/Africa/Maputo",start:5513271,end:5513420},{filename:"/pglite/share/postgresql/timezone/Africa/Maseru",start:5513420,end:5513666},{filename:"/pglite/share/postgresql/timezone/Africa/Mbabane",start:5513666,end:5513912},{filename:"/pglite/share/postgresql/timezone/Africa/Mogadishu",start:5513912,end:5514177},{filename:"/pglite/share/postgresql/timezone/Africa/Monrovia",start:5514177,end:5514385},{filename:"/pglite/share/postgresql/timezone/Africa/Nairobi",start:5514385,end:5514650},{filename:"/pglite/share/postgresql/timezone/Africa/Ndjamena",start:5514650,end:5514849},{filename:"/pglite/share/postgresql/timezone/Africa/Niamey",start:5514849,end:5515084},{filename:"/pglite/share/postgresql/timezone/Africa/Nouakchott",start:5515084,end:5515232},{filename:"/pglite/share/postgresql/timezone/Africa/Ouagadougou",start:5515232,end:5515380},{filename:"/pglite/share/postgresql/timezone/Africa/Porto-Novo",start:5515380,end:5515615},{filename:"/pglite/share/postgresql/timezone/Africa/Sao_Tome",start:5515615,end:5515869},{filename:"/pglite/share/postgresql/timezone/Africa/Timbuktu",start:5515869,end:5516017},{filename:"/pglite/share/postgresql/timezone/Africa/Tripoli",start:5516017,end:5516642},{filename:"/pglite/share/postgresql/timezone/Africa/Tunis",start:5516642,end:5517331},{filename:"/pglite/share/postgresql/timezone/Africa/Windhoek",start:5517331,end:5518286},{filename:"/pglite/share/postgresql/timezone/America/Adak",start:5518286,end:5520642},{filename:"/pglite/share/postgresql/timezone/America/Anchorage",start:5520642,end:5523013},{filename:"/pglite/share/postgresql/timezone/America/Anguilla",start:5523013,end:5523259},{filename:"/pglite/share/postgresql/timezone/America/Antigua",start:5523259,end:5523505},{filename:"/pglite/share/postgresql/timezone/America/Araguaina",start:5523505,end:5524389},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Buenos_Aires",start:5524389,end:5525465},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Catamarca",start:5525465,end:5526541},{filename:"/pglite/share/postgresql/timezone/America/Argentina/ComodRivadavia",start:5526541,end:5527617},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Cordoba",start:5527617,end:5528693},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Jujuy",start:5528693,end:5529741},{filename:"/pglite/share/postgresql/timezone/America/Argentina/La_Rioja",start:5529741,end:5530831},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Mendoza",start:5530831,end:5531907},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Rio_Gallegos",start:5531907,end:5532983},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Salta",start:5532983,end:5534031},{filename:"/pglite/share/postgresql/timezone/America/Argentina/San_Juan",start:5534031,end:5535121},{filename:"/pglite/share/postgresql/timezone/America/Argentina/San_Luis",start:5535121,end:5536223},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Tucuman",start:5536223,end:5537327},{filename:"/pglite/share/postgresql/timezone/America/Argentina/Ushuaia",start:5537327,end:5538403},{filename:"/pglite/share/postgresql/timezone/America/Aruba",start:5538403,end:5538649},{filename:"/pglite/share/postgresql/timezone/America/Asuncion",start:5538649,end:5540307},{filename:"/pglite/share/postgresql/timezone/America/Atikokan",start:5540307,end:5540489},{filename:"/pglite/share/postgresql/timezone/America/Atka",start:5540489,end:5542845},{filename:"/pglite/share/postgresql/timezone/America/Bahia",start:5542845,end:5543869},{filename:"/pglite/share/postgresql/timezone/America/Bahia_Banderas",start:5543869,end:5544969},{filename:"/pglite/share/postgresql/timezone/America/Barbados",start:5544969,end:5545405},{filename:"/pglite/share/postgresql/timezone/America/Belem",start:5545405,end:5545981},{filename:"/pglite/share/postgresql/timezone/America/Belize",start:5545981,end:5547595},{filename:"/pglite/share/postgresql/timezone/America/Blanc-Sablon",start:5547595,end:5547841},{filename:"/pglite/share/postgresql/timezone/America/Boa_Vista",start:5547841,end:5548473},{filename:"/pglite/share/postgresql/timezone/America/Bogota",start:5548473,end:5548719},{filename:"/pglite/share/postgresql/timezone/America/Boise",start:5548719,end:5551129},{filename:"/pglite/share/postgresql/timezone/America/Buenos_Aires",start:5551129,end:5552205},{filename:"/pglite/share/postgresql/timezone/America/Cambridge_Bay",start:5552205,end:5554459},{filename:"/pglite/share/postgresql/timezone/America/Campo_Grande",start:5554459,end:5555903},{filename:"/pglite/share/postgresql/timezone/America/Cancun",start:5555903,end:5556767},{filename:"/pglite/share/postgresql/timezone/America/Caracas",start:5556767,end:5557031},{filename:"/pglite/share/postgresql/timezone/America/Catamarca",start:5557031,end:5558107},{filename:"/pglite/share/postgresql/timezone/America/Cayenne",start:5558107,end:5558305},{filename:"/pglite/share/postgresql/timezone/America/Cayman",start:5558305,end:5558487},{filename:"/pglite/share/postgresql/timezone/America/Chicago",start:5558487,end:5562079},{filename:"/pglite/share/postgresql/timezone/America/Chihuahua",start:5562079,end:5563181},{filename:"/pglite/share/postgresql/timezone/America/Ciudad_Juarez",start:5563181,end:5564719},{filename:"/pglite/share/postgresql/timezone/America/Coral_Harbour",start:5564719,end:5564901},{filename:"/pglite/share/postgresql/timezone/America/Cordoba",start:5564901,end:5565977},{filename:"/pglite/share/postgresql/timezone/America/Costa_Rica",start:5565977,end:5566293},{filename:"/pglite/share/postgresql/timezone/America/Coyhaique",start:5566293,end:5568433},{filename:"/pglite/share/postgresql/timezone/America/Creston",start:5568433,end:5568793},{filename:"/pglite/share/postgresql/timezone/America/Cuiaba",start:5568793,end:5570209},{filename:"/pglite/share/postgresql/timezone/America/Curacao",start:5570209,end:5570455},{filename:"/pglite/share/postgresql/timezone/America/Danmarkshavn",start:5570455,end:5571153},{filename:"/pglite/share/postgresql/timezone/America/Dawson",start:5571153,end:5572767},{filename:"/pglite/share/postgresql/timezone/America/Dawson_Creek",start:5572767,end:5573817},{filename:"/pglite/share/postgresql/timezone/America/Denver",start:5573817,end:5576277},{filename:"/pglite/share/postgresql/timezone/America/Detroit",start:5576277,end:5578507},{filename:"/pglite/share/postgresql/timezone/America/Dominica",start:5578507,end:5578753},{filename:"/pglite/share/postgresql/timezone/America/Edmonton",start:5578753,end:5580783},{filename:"/pglite/share/postgresql/timezone/America/Eirunepe",start:5580783,end:5581439},{filename:"/pglite/share/postgresql/timezone/America/El_Salvador",start:5581439,end:5581663},{filename:"/pglite/share/postgresql/timezone/America/Ensenada",start:5581663,end:5584569},{filename:"/pglite/share/postgresql/timezone/America/Fort_Nelson",start:5584569,end:5586809},{filename:"/pglite/share/postgresql/timezone/America/Fort_Wayne",start:5586809,end:5588491},{filename:"/pglite/share/postgresql/timezone/America/Fortaleza",start:5588491,end:5589207},{filename:"/pglite/share/postgresql/timezone/America/Glace_Bay",start:5589207,end:5591399},{filename:"/pglite/share/postgresql/timezone/America/Godthab",start:5591399,end:5593302},{filename:"/pglite/share/postgresql/timezone/America/Goose_Bay",start:5593302,end:5596512},{filename:"/pglite/share/postgresql/timezone/America/Grand_Turk",start:5596512,end:5598346},{filename:"/pglite/share/postgresql/timezone/America/Grenada",start:5598346,end:5598592},{filename:"/pglite/share/postgresql/timezone/America/Guadeloupe",start:5598592,end:5598838},{filename:"/pglite/share/postgresql/timezone/America/Guatemala",start:5598838,end:5599118},{filename:"/pglite/share/postgresql/timezone/America/Guayaquil",start:5599118,end:5599364},{filename:"/pglite/share/postgresql/timezone/America/Guyana",start:5599364,end:5599626},{filename:"/pglite/share/postgresql/timezone/America/Halifax",start:5599626,end:5603050},{filename:"/pglite/share/postgresql/timezone/America/Havana",start:5603050,end:5605438},{filename:"/pglite/share/postgresql/timezone/America/Hermosillo",start:5605438,end:5605826},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Indianapolis",start:5605826,end:5607508},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Knox",start:5607508,end:5609952},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Marengo",start:5609952,end:5611690},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Petersburg",start:5611690,end:5613610},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Tell_City",start:5613610,end:5615310},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Vevay",start:5615310,end:5616740},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Vincennes",start:5616740,end:5618450},{filename:"/pglite/share/postgresql/timezone/America/Indiana/Winamac",start:5618450,end:5620244},{filename:"/pglite/share/postgresql/timezone/America/Indianapolis",start:5620244,end:5621926},{filename:"/pglite/share/postgresql/timezone/America/Inuvik",start:5621926,end:5623694},{filename:"/pglite/share/postgresql/timezone/America/Iqaluit",start:5623694,end:5625896},{filename:"/pglite/share/postgresql/timezone/America/Jamaica",start:5625896,end:5626378},{filename:"/pglite/share/postgresql/timezone/America/Jujuy",start:5626378,end:5627426},{filename:"/pglite/share/postgresql/timezone/America/Juneau",start:5627426,end:5629779},{filename:"/pglite/share/postgresql/timezone/America/Kentucky/Louisville",start:5629779,end:5632567},{filename:"/pglite/share/postgresql/timezone/America/Kentucky/Monticello",start:5632567,end:5634935},{filename:"/pglite/share/postgresql/timezone/America/Knox_IN",start:5634935,end:5637379},{filename:"/pglite/share/postgresql/timezone/America/Kralendijk",start:5637379,end:5637625},{filename:"/pglite/share/postgresql/timezone/America/La_Paz",start:5637625,end:5637857},{filename:"/pglite/share/postgresql/timezone/America/Lima",start:5637857,end:5638263},{filename:"/pglite/share/postgresql/timezone/America/Los_Angeles",start:5638263,end:5641115},{filename:"/pglite/share/postgresql/timezone/America/Louisville",start:5641115,end:5643903},{filename:"/pglite/share/postgresql/timezone/America/Lower_Princes",start:5643903,end:5644149},{filename:"/pglite/share/postgresql/timezone/America/Maceio",start:5644149,end:5644893},{filename:"/pglite/share/postgresql/timezone/America/Managua",start:5644893,end:5645323},{filename:"/pglite/share/postgresql/timezone/America/Manaus",start:5645323,end:5645927},{filename:"/pglite/share/postgresql/timezone/America/Marigot",start:5645927,end:5646173},{filename:"/pglite/share/postgresql/timezone/America/Martinique",start:5646173,end:5646405},{filename:"/pglite/share/postgresql/timezone/America/Matamoros",start:5646405,end:5647823},{filename:"/pglite/share/postgresql/timezone/America/Mazatlan",start:5647823,end:5648883},{filename:"/pglite/share/postgresql/timezone/America/Mendoza",start:5648883,end:5649959},{filename:"/pglite/share/postgresql/timezone/America/Menominee",start:5649959,end:5652233},{filename:"/pglite/share/postgresql/timezone/America/Merida",start:5652233,end:5653237},{filename:"/pglite/share/postgresql/timezone/America/Metlakatla",start:5653237,end:5654660},{filename:"/pglite/share/postgresql/timezone/America/Mexico_City",start:5654660,end:5655882},{filename:"/pglite/share/postgresql/timezone/America/Miquelon",start:5655882,end:5657548},{filename:"/pglite/share/postgresql/timezone/America/Moncton",start:5657548,end:5660702},{filename:"/pglite/share/postgresql/timezone/America/Monterrey",start:5660702,end:5661816},{filename:"/pglite/share/postgresql/timezone/America/Montevideo",start:5661816,end:5663326},{filename:"/pglite/share/postgresql/timezone/America/Montreal",start:5663326,end:5666820},{filename:"/pglite/share/postgresql/timezone/America/Montserrat",start:5666820,end:5667066},{filename:"/pglite/share/postgresql/timezone/America/Nassau",start:5667066,end:5670560},{filename:"/pglite/share/postgresql/timezone/America/New_York",start:5670560,end:5674112},{filename:"/pglite/share/postgresql/timezone/America/Nipigon",start:5674112,end:5677606},{filename:"/pglite/share/postgresql/timezone/America/Nome",start:5677606,end:5679973},{filename:"/pglite/share/postgresql/timezone/America/Noronha",start:5679973,end:5680689},{filename:"/pglite/share/postgresql/timezone/America/North_Dakota/Beulah",start:5680689,end:5683085},{filename:"/pglite/share/postgresql/timezone/America/North_Dakota/Center",start:5683085,end:5685481},{filename:"/pglite/share/postgresql/timezone/America/North_Dakota/New_Salem",start:5685481,end:5687877},{filename:"/pglite/share/postgresql/timezone/America/Nuuk",start:5687877,end:5689780},{filename:"/pglite/share/postgresql/timezone/America/Ojinaga",start:5689780,end:5691304},{filename:"/pglite/share/postgresql/timezone/America/Panama",start:5691304,end:5691486},{filename:"/pglite/share/postgresql/timezone/America/Pangnirtung",start:5691486,end:5693688},{filename:"/pglite/share/postgresql/timezone/America/Paramaribo",start:5693688,end:5693950},{filename:"/pglite/share/postgresql/timezone/America/Phoenix",start:5693950,end:5694310},{filename:"/pglite/share/postgresql/timezone/America/Port-au-Prince",start:5694310,end:5695744},{filename:"/pglite/share/postgresql/timezone/America/Port_of_Spain",start:5695744,end:5695990},{filename:"/pglite/share/postgresql/timezone/America/Porto_Acre",start:5695990,end:5696618},{filename:"/pglite/share/postgresql/timezone/America/Porto_Velho",start:5696618,end:5697194},{filename:"/pglite/share/postgresql/timezone/America/Puerto_Rico",start:5697194,end:5697440},{filename:"/pglite/share/postgresql/timezone/America/Punta_Arenas",start:5697440,end:5699356},{filename:"/pglite/share/postgresql/timezone/America/Rainy_River",start:5699356,end:5701922},{filename:"/pglite/share/postgresql/timezone/America/Rankin_Inlet",start:5701922,end:5703988},{filename:"/pglite/share/postgresql/timezone/America/Recife",start:5703988,end:5704704},{filename:"/pglite/share/postgresql/timezone/America/Regina",start:5704704,end:5705684},{filename:"/pglite/share/postgresql/timezone/America/Resolute",start:5705684,end:5707750},{filename:"/pglite/share/postgresql/timezone/America/Rio_Branco",start:5707750,end:5708378},{filename:"/pglite/share/postgresql/timezone/America/Rosario",start:5708378,end:5709454},{filename:"/pglite/share/postgresql/timezone/America/Santa_Isabel",start:5709454,end:5712360},{filename:"/pglite/share/postgresql/timezone/America/Santarem",start:5712360,end:5712962},{filename:"/pglite/share/postgresql/timezone/America/Santiago",start:5712962,end:5715491},{filename:"/pglite/share/postgresql/timezone/America/Santo_Domingo",start:5715491,end:5715949},{filename:"/pglite/share/postgresql/timezone/America/Sao_Paulo",start:5715949,end:5717393},{filename:"/pglite/share/postgresql/timezone/America/Scoresbysund",start:5717393,end:5719342},{filename:"/pglite/share/postgresql/timezone/America/Shiprock",start:5719342,end:5721802},{filename:"/pglite/share/postgresql/timezone/America/Sitka",start:5721802,end:5724131},{filename:"/pglite/share/postgresql/timezone/America/St_Barthelemy",start:5724131,end:5724377},{filename:"/pglite/share/postgresql/timezone/America/St_Johns",start:5724377,end:5728032},{filename:"/pglite/share/postgresql/timezone/America/St_Kitts",start:5728032,end:5728278},{filename:"/pglite/share/postgresql/timezone/America/St_Lucia",start:5728278,end:5728524},{filename:"/pglite/share/postgresql/timezone/America/St_Thomas",start:5728524,end:5728770},{filename:"/pglite/share/postgresql/timezone/America/St_Vincent",start:5728770,end:5729016},{filename:"/pglite/share/postgresql/timezone/America/Swift_Current",start:5729016,end:5729576},{filename:"/pglite/share/postgresql/timezone/America/Tegucigalpa",start:5729576,end:5729828},{filename:"/pglite/share/postgresql/timezone/America/Thule",start:5729828,end:5731330},{filename:"/pglite/share/postgresql/timezone/America/Thunder_Bay",start:5731330,end:5734824},{filename:"/pglite/share/postgresql/timezone/America/Tijuana",start:5734824,end:5737730},{filename:"/pglite/share/postgresql/timezone/America/Toronto",start:5737730,end:5741224},{filename:"/pglite/share/postgresql/timezone/America/Tortola",start:5741224,end:5741470},{filename:"/pglite/share/postgresql/timezone/America/Vancouver",start:5741470,end:5744060},{filename:"/pglite/share/postgresql/timezone/America/Virgin",start:5744060,end:5744306},{filename:"/pglite/share/postgresql/timezone/America/Whitehorse",start:5744306,end:5745920},{filename:"/pglite/share/postgresql/timezone/America/Winnipeg",start:5745920,end:5748486},{filename:"/pglite/share/postgresql/timezone/America/Yakutat",start:5748486,end:5750791},{filename:"/pglite/share/postgresql/timezone/America/Yellowknife",start:5750791,end:5752821},{filename:"/pglite/share/postgresql/timezone/Antarctica/Casey",start:5752821,end:5753258},{filename:"/pglite/share/postgresql/timezone/Antarctica/Davis",start:5753258,end:5753555},{filename:"/pglite/share/postgresql/timezone/Antarctica/DumontDUrville",start:5753555,end:5753741},{filename:"/pglite/share/postgresql/timezone/Antarctica/Macquarie",start:5753741,end:5756001},{filename:"/pglite/share/postgresql/timezone/Antarctica/Mawson",start:5756001,end:5756200},{filename:"/pglite/share/postgresql/timezone/Antarctica/McMurdo",start:5756200,end:5758637},{filename:"/pglite/share/postgresql/timezone/Antarctica/Palmer",start:5758637,end:5760055},{filename:"/pglite/share/postgresql/timezone/Antarctica/Rothera",start:5760055,end:5760219},{filename:"/pglite/share/postgresql/timezone/Antarctica/South_Pole",start:5760219,end:5762656},{filename:"/pglite/share/postgresql/timezone/Antarctica/Syowa",start:5762656,end:5762821},{filename:"/pglite/share/postgresql/timezone/Antarctica/Troll",start:5762821,end:5763983},{filename:"/pglite/share/postgresql/timezone/Antarctica/Vostok",start:5763983,end:5764210},{filename:"/pglite/share/postgresql/timezone/Arctic/Longyearbyen",start:5764210,end:5766508},{filename:"/pglite/share/postgresql/timezone/Asia/Aden",start:5766508,end:5766673},{filename:"/pglite/share/postgresql/timezone/Asia/Almaty",start:5766673,end:5767670},{filename:"/pglite/share/postgresql/timezone/Asia/Amman",start:5767670,end:5769117},{filename:"/pglite/share/postgresql/timezone/Asia/Anadyr",start:5769117,end:5770305},{filename:"/pglite/share/postgresql/timezone/Asia/Aqtau",start:5770305,end:5771288},{filename:"/pglite/share/postgresql/timezone/Asia/Aqtobe",start:5771288,end:5772299},{filename:"/pglite/share/postgresql/timezone/Asia/Ashgabat",start:5772299,end:5772918},{filename:"/pglite/share/postgresql/timezone/Asia/Ashkhabad",start:5772918,end:5773537},{filename:"/pglite/share/postgresql/timezone/Asia/Atyrau",start:5773537,end:5774528},{filename:"/pglite/share/postgresql/timezone/Asia/Baghdad",start:5774528,end:5775511},{filename:"/pglite/share/postgresql/timezone/Asia/Bahrain",start:5775511,end:5775710},{filename:"/pglite/share/postgresql/timezone/Asia/Baku",start:5775710,end:5776937},{filename:"/pglite/share/postgresql/timezone/Asia/Bangkok",start:5776937,end:5777136},{filename:"/pglite/share/postgresql/timezone/Asia/Barnaul",start:5777136,end:5778357},{filename:"/pglite/share/postgresql/timezone/Asia/Beirut",start:5778357,end:5780511},{filename:"/pglite/share/postgresql/timezone/Asia/Bishkek",start:5780511,end:5781494},{filename:"/pglite/share/postgresql/timezone/Asia/Brunei",start:5781494,end:5781977},{filename:"/pglite/share/postgresql/timezone/Asia/Calcutta",start:5781977,end:5782262},{filename:"/pglite/share/postgresql/timezone/Asia/Chita",start:5782262,end:5783483},{filename:"/pglite/share/postgresql/timezone/Asia/Choibalsan",start:5783483,end:5784374},{filename:"/pglite/share/postgresql/timezone/Asia/Chongqing",start:5784374,end:5784935},{filename:"/pglite/share/postgresql/timezone/Asia/Chungking",start:5784935,end:5785496},{filename:"/pglite/share/postgresql/timezone/Asia/Colombo",start:5785496,end:5785868},{filename:"/pglite/share/postgresql/timezone/Asia/Dacca",start:5785868,end:5786205},{filename:"/pglite/share/postgresql/timezone/Asia/Damascus",start:5786205,end:5788092},{filename:"/pglite/share/postgresql/timezone/Asia/Dhaka",start:5788092,end:5788429},{filename:"/pglite/share/postgresql/timezone/Asia/Dili",start:5788429,end:5788700},{filename:"/pglite/share/postgresql/timezone/Asia/Dubai",start:5788700,end:5788865},{filename:"/pglite/share/postgresql/timezone/Asia/Dushanbe",start:5788865,end:5789456},{filename:"/pglite/share/postgresql/timezone/Asia/Famagusta",start:5789456,end:5791484},{filename:"/pglite/share/postgresql/timezone/Asia/Gaza",start:5791484,end:5795328},{filename:"/pglite/share/postgresql/timezone/Asia/Harbin",start:5795328,end:5795889},{filename:"/pglite/share/postgresql/timezone/Asia/Hebron",start:5795889,end:5799761},{filename:"/pglite/share/postgresql/timezone/Asia/Ho_Chi_Minh",start:5799761,end:5800112},{filename:"/pglite/share/postgresql/timezone/Asia/Hong_Kong",start:5800112,end:5801345},{filename:"/pglite/share/postgresql/timezone/Asia/Hovd",start:5801345,end:5802236},{filename:"/pglite/share/postgresql/timezone/Asia/Irkutsk",start:5802236,end:5803479},{filename:"/pglite/share/postgresql/timezone/Asia/Istanbul",start:5803479,end:5805426},{filename:"/pglite/share/postgresql/timezone/Asia/Jakarta",start:5805426,end:5805809},{filename:"/pglite/share/postgresql/timezone/Asia/Jayapura",start:5805809,end:5806030},{filename:"/pglite/share/postgresql/timezone/Asia/Jerusalem",start:5806030,end:5808418},{filename:"/pglite/share/postgresql/timezone/Asia/Kabul",start:5808418,end:5808626},{filename:"/pglite/share/postgresql/timezone/Asia/Kamchatka",start:5808626,end:5809792},{filename:"/pglite/share/postgresql/timezone/Asia/Karachi",start:5809792,end:5810171},{filename:"/pglite/share/postgresql/timezone/Asia/Kashgar",start:5810171,end:5810336},{filename:"/pglite/share/postgresql/timezone/Asia/Kathmandu",start:5810336,end:5810548},{filename:"/pglite/share/postgresql/timezone/Asia/Katmandu",start:5810548,end:5810760},{filename:"/pglite/share/postgresql/timezone/Asia/Khandyga",start:5810760,end:5812031},{filename:"/pglite/share/postgresql/timezone/Asia/Kolkata",start:5812031,end:5812316},{filename:"/pglite/share/postgresql/timezone/Asia/Krasnoyarsk",start:5812316,end:5813523},{filename:"/pglite/share/postgresql/timezone/Asia/Kuala_Lumpur",start:5813523,end:5813938},{filename:"/pglite/share/postgresql/timezone/Asia/Kuching",start:5813938,end:5814421},{filename:"/pglite/share/postgresql/timezone/Asia/Kuwait",start:5814421,end:5814586},{filename:"/pglite/share/postgresql/timezone/Asia/Macao",start:5814586,end:5815813},{filename:"/pglite/share/postgresql/timezone/Asia/Macau",start:5815813,end:5817040},{filename:"/pglite/share/postgresql/timezone/Asia/Magadan",start:5817040,end:5818262},{filename:"/pglite/share/postgresql/timezone/Asia/Makassar",start:5818262,end:5818516},{filename:"/pglite/share/postgresql/timezone/Asia/Manila",start:5818516,end:5818938},{filename:"/pglite/share/postgresql/timezone/Asia/Muscat",start:5818938,end:5819103},{filename:"/pglite/share/postgresql/timezone/Asia/Nicosia",start:5819103,end:5821105},{filename:"/pglite/share/postgresql/timezone/Asia/Novokuznetsk",start:5821105,end:5822270},{filename:"/pglite/share/postgresql/timezone/Asia/Novosibirsk",start:5822270,end:5823491},{filename:"/pglite/share/postgresql/timezone/Asia/Omsk",start:5823491,end:5824698},{filename:"/pglite/share/postgresql/timezone/Asia/Oral",start:5824698,end:5825703},{filename:"/pglite/share/postgresql/timezone/Asia/Phnom_Penh",start:5825703,end:5825902},{filename:"/pglite/share/postgresql/timezone/Asia/Pontianak",start:5825902,end:5826255},{filename:"/pglite/share/postgresql/timezone/Asia/Pyongyang",start:5826255,end:5826492},{filename:"/pglite/share/postgresql/timezone/Asia/Qatar",start:5826492,end:5826691},{filename:"/pglite/share/postgresql/timezone/Asia/Qostanay",start:5826691,end:5827730},{filename:"/pglite/share/postgresql/timezone/Asia/Qyzylorda",start:5827730,end:5828755},{filename:"/pglite/share/postgresql/timezone/Asia/Rangoon",start:5828755,end:5829023},{filename:"/pglite/share/postgresql/timezone/Asia/Riyadh",start:5829023,end:5829188},{filename:"/pglite/share/postgresql/timezone/Asia/Saigon",start:5829188,end:5829539},{filename:"/pglite/share/postgresql/timezone/Asia/Sakhalin",start:5829539,end:5830741},{filename:"/pglite/share/postgresql/timezone/Asia/Samarkand",start:5830741,end:5831318},{filename:"/pglite/share/postgresql/timezone/Asia/Seoul",start:5831318,end:5831935},{filename:"/pglite/share/postgresql/timezone/Asia/Shanghai",start:5831935,end:5832496},{filename:"/pglite/share/postgresql/timezone/Asia/Singapore",start:5832496,end:5832911},{filename:"/pglite/share/postgresql/timezone/Asia/Srednekolymsk",start:5832911,end:5834119},{filename:"/pglite/share/postgresql/timezone/Asia/Taipei",start:5834119,end:5834880},{filename:"/pglite/share/postgresql/timezone/Asia/Tashkent",start:5834880,end:5835471},{filename:"/pglite/share/postgresql/timezone/Asia/Tbilisi",start:5835471,end:5836506},{filename:"/pglite/share/postgresql/timezone/Asia/Tehran",start:5836506,end:5837768},{filename:"/pglite/share/postgresql/timezone/Asia/Tel_Aviv",start:5837768,end:5840156},{filename:"/pglite/share/postgresql/timezone/Asia/Thimbu",start:5840156,end:5840359},{filename:"/pglite/share/postgresql/timezone/Asia/Thimphu",start:5840359,end:5840562},{filename:"/pglite/share/postgresql/timezone/Asia/Tokyo",start:5840562,end:5840871},{filename:"/pglite/share/postgresql/timezone/Asia/Tomsk",start:5840871,end:5842092},{filename:"/pglite/share/postgresql/timezone/Asia/Ujung_Pandang",start:5842092,end:5842346},{filename:"/pglite/share/postgresql/timezone/Asia/Ulaanbaatar",start:5842346,end:5843237},{filename:"/pglite/share/postgresql/timezone/Asia/Ulan_Bator",start:5843237,end:5844128},{filename:"/pglite/share/postgresql/timezone/Asia/Urumqi",start:5844128,end:5844293},{filename:"/pglite/share/postgresql/timezone/Asia/Ust-Nera",start:5844293,end:5845545},{filename:"/pglite/share/postgresql/timezone/Asia/Vientiane",start:5845545,end:5845744},{filename:"/pglite/share/postgresql/timezone/Asia/Vladivostok",start:5845744,end:5846952},{filename:"/pglite/share/postgresql/timezone/Asia/Yakutsk",start:5846952,end:5848159},{filename:"/pglite/share/postgresql/timezone/Asia/Yangon",start:5848159,end:5848427},{filename:"/pglite/share/postgresql/timezone/Asia/Yekaterinburg",start:5848427,end:5849670},{filename:"/pglite/share/postgresql/timezone/Asia/Yerevan",start:5849670,end:5850821},{filename:"/pglite/share/postgresql/timezone/Atlantic/Azores",start:5850821,end:5854277},{filename:"/pglite/share/postgresql/timezone/Atlantic/Bermuda",start:5854277,end:5856673},{filename:"/pglite/share/postgresql/timezone/Atlantic/Canary",start:5856673,end:5858570},{filename:"/pglite/share/postgresql/timezone/Atlantic/Cape_Verde",start:5858570,end:5858840},{filename:"/pglite/share/postgresql/timezone/Atlantic/Faeroe",start:5858840,end:5860655},{filename:"/pglite/share/postgresql/timezone/Atlantic/Faroe",start:5860655,end:5862470},{filename:"/pglite/share/postgresql/timezone/Atlantic/Jan_Mayen",start:5862470,end:5864768},{filename:"/pglite/share/postgresql/timezone/Atlantic/Madeira",start:5864768,end:5868145},{filename:"/pglite/share/postgresql/timezone/Atlantic/Reykjavik",start:5868145,end:5868293},{filename:"/pglite/share/postgresql/timezone/Atlantic/South_Georgia",start:5868293,end:5868457},{filename:"/pglite/share/postgresql/timezone/Atlantic/St_Helena",start:5868457,end:5868605},{filename:"/pglite/share/postgresql/timezone/Atlantic/Stanley",start:5868605,end:5869819},{filename:"/pglite/share/postgresql/timezone/Australia/ACT",start:5869819,end:5872009},{filename:"/pglite/share/postgresql/timezone/Australia/Adelaide",start:5872009,end:5874217},{filename:"/pglite/share/postgresql/timezone/Australia/Brisbane",start:5874217,end:5874636},{filename:"/pglite/share/postgresql/timezone/Australia/Broken_Hill",start:5874636,end:5876865},{filename:"/pglite/share/postgresql/timezone/Australia/Canberra",start:5876865,end:5879055},{filename:"/pglite/share/postgresql/timezone/Australia/Currie",start:5879055,end:5881413},{filename:"/pglite/share/postgresql/timezone/Australia/Darwin",start:5881413,end:5881738},{filename:"/pglite/share/postgresql/timezone/Australia/Eucla",start:5881738,end:5882208},{filename:"/pglite/share/postgresql/timezone/Australia/Hobart",start:5882208,end:5884566},{filename:"/pglite/share/postgresql/timezone/Australia/LHI",start:5884566,end:5886426},{filename:"/pglite/share/postgresql/timezone/Australia/Lindeman",start:5886426,end:5886901},{filename:"/pglite/share/postgresql/timezone/Australia/Lord_Howe",start:5886901,end:5888761},{filename:"/pglite/share/postgresql/timezone/Australia/Melbourne",start:5888761,end:5890951},{filename:"/pglite/share/postgresql/timezone/Australia/NSW",start:5890951,end:5893141},{filename:"/pglite/share/postgresql/timezone/Australia/North",start:5893141,end:5893466},{filename:"/pglite/share/postgresql/timezone/Australia/Perth",start:5893466,end:5893912},{filename:"/pglite/share/postgresql/timezone/Australia/Queensland",start:5893912,end:5894331},{filename:"/pglite/share/postgresql/timezone/Australia/South",start:5894331,end:5896539},{filename:"/pglite/share/postgresql/timezone/Australia/Sydney",start:5896539,end:5898729},{filename:"/pglite/share/postgresql/timezone/Australia/Tasmania",start:5898729,end:5901087},{filename:"/pglite/share/postgresql/timezone/Australia/Victoria",start:5901087,end:5903277},{filename:"/pglite/share/postgresql/timezone/Australia/West",start:5903277,end:5903723},{filename:"/pglite/share/postgresql/timezone/Australia/Yancowinna",start:5903723,end:5905952},{filename:"/pglite/share/postgresql/timezone/Brazil/Acre",start:5905952,end:5906580},{filename:"/pglite/share/postgresql/timezone/Brazil/DeNoronha",start:5906580,end:5907296},{filename:"/pglite/share/postgresql/timezone/Brazil/East",start:5907296,end:5908740},{filename:"/pglite/share/postgresql/timezone/Brazil/West",start:5908740,end:5909344},{filename:"/pglite/share/postgresql/timezone/CET",start:5909344,end:5912277},{filename:"/pglite/share/postgresql/timezone/CST6CDT",start:5912277,end:5914525},{filename:"/pglite/share/postgresql/timezone/Canada/Atlantic",start:5914525,end:5917949},{filename:"/pglite/share/postgresql/timezone/Canada/Central",start:5917949,end:5920515},{filename:"/pglite/share/postgresql/timezone/Canada/Eastern",start:5920515,end:5924009},{filename:"/pglite/share/postgresql/timezone/Canada/Mountain",start:5924009,end:5926039},{filename:"/pglite/share/postgresql/timezone/Canada/Newfoundland",start:5926039,end:5929694},{filename:"/pglite/share/postgresql/timezone/Canada/Pacific",start:5929694,end:5932284},{filename:"/pglite/share/postgresql/timezone/Canada/Saskatchewan",start:5932284,end:5933264},{filename:"/pglite/share/postgresql/timezone/Canada/Yukon",start:5933264,end:5934878},{filename:"/pglite/share/postgresql/timezone/Chile/Continental",start:5934878,end:5937407},{filename:"/pglite/share/postgresql/timezone/Chile/EasterIsland",start:5937407,end:5939640},{filename:"/pglite/share/postgresql/timezone/Cuba",start:5939640,end:5942028},{filename:"/pglite/share/postgresql/timezone/EET",start:5942028,end:5944290},{filename:"/pglite/share/postgresql/timezone/EST",start:5944290,end:5944472},{filename:"/pglite/share/postgresql/timezone/EST5EDT",start:5944472,end:5946720},{filename:"/pglite/share/postgresql/timezone/Egypt",start:5946720,end:5949119},{filename:"/pglite/share/postgresql/timezone/Eire",start:5949119,end:5952611},{filename:"/pglite/share/postgresql/timezone/Etc/GMT",start:5952611,end:5952725},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+0",start:5952725,end:5952839},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+1",start:5952839,end:5952955},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+10",start:5952955,end:5953072},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+11",start:5953072,end:5953189},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+12",start:5953189,end:5953306},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+2",start:5953306,end:5953422},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+3",start:5953422,end:5953538},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+4",start:5953538,end:5953654},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+5",start:5953654,end:5953770},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+6",start:5953770,end:5953886},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+7",start:5953886,end:5954002},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+8",start:5954002,end:5954118},{filename:"/pglite/share/postgresql/timezone/Etc/GMT+9",start:5954118,end:5954234},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-0",start:5954234,end:5954348},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-1",start:5954348,end:5954465},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-10",start:5954465,end:5954583},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-11",start:5954583,end:5954701},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-12",start:5954701,end:5954819},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-13",start:5954819,end:5954937},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-14",start:5954937,end:5955055},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-2",start:5955055,end:5955172},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-3",start:5955172,end:5955289},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-4",start:5955289,end:5955406},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-5",start:5955406,end:5955523},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-6",start:5955523,end:5955640},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-7",start:5955640,end:5955757},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-8",start:5955757,end:5955874},{filename:"/pglite/share/postgresql/timezone/Etc/GMT-9",start:5955874,end:5955991},{filename:"/pglite/share/postgresql/timezone/Etc/GMT0",start:5955991,end:5956105},{filename:"/pglite/share/postgresql/timezone/Etc/Greenwich",start:5956105,end:5956219},{filename:"/pglite/share/postgresql/timezone/Etc/UCT",start:5956219,end:5956333},{filename:"/pglite/share/postgresql/timezone/Etc/UTC",start:5956333,end:5956447},{filename:"/pglite/share/postgresql/timezone/Etc/Universal",start:5956447,end:5956561},{filename:"/pglite/share/postgresql/timezone/Etc/Zulu",start:5956561,end:5956675},{filename:"/pglite/share/postgresql/timezone/Europe/Amsterdam",start:5956675,end:5959608},{filename:"/pglite/share/postgresql/timezone/Europe/Andorra",start:5959608,end:5961350},{filename:"/pglite/share/postgresql/timezone/Europe/Astrakhan",start:5961350,end:5962515},{filename:"/pglite/share/postgresql/timezone/Europe/Athens",start:5962515,end:5964777},{filename:"/pglite/share/postgresql/timezone/Europe/Belfast",start:5964777,end:5968441},{filename:"/pglite/share/postgresql/timezone/Europe/Belgrade",start:5968441,end:5970361},{filename:"/pglite/share/postgresql/timezone/Europe/Berlin",start:5970361,end:5972659},{filename:"/pglite/share/postgresql/timezone/Europe/Bratislava",start:5972659,end:5974960},{filename:"/pglite/share/postgresql/timezone/Europe/Brussels",start:5974960,end:5977893},{filename:"/pglite/share/postgresql/timezone/Europe/Bucharest",start:5977893,end:5980077},{filename:"/pglite/share/postgresql/timezone/Europe/Budapest",start:5980077,end:5982445},{filename:"/pglite/share/postgresql/timezone/Europe/Busingen",start:5982445,end:5984354},{filename:"/pglite/share/postgresql/timezone/Europe/Chisinau",start:5984354,end:5986778},{filename:"/pglite/share/postgresql/timezone/Europe/Copenhagen",start:5986778,end:5989076},{filename:"/pglite/share/postgresql/timezone/Europe/Dublin",start:5989076,end:5992568},{filename:"/pglite/share/postgresql/timezone/Europe/Gibraltar",start:5992568,end:5995636},{filename:"/pglite/share/postgresql/timezone/Europe/Guernsey",start:5995636,end:5999300},{filename:"/pglite/share/postgresql/timezone/Europe/Helsinki",start:5999300,end:6001200},{filename:"/pglite/share/postgresql/timezone/Europe/Isle_of_Man",start:6001200,end:6004864},{filename:"/pglite/share/postgresql/timezone/Europe/Istanbul",start:6004864,end:6006811},{filename:"/pglite/share/postgresql/timezone/Europe/Jersey",start:6006811,end:6010475},{filename:"/pglite/share/postgresql/timezone/Europe/Kaliningrad",start:6010475,end:6011968},{filename:"/pglite/share/postgresql/timezone/Europe/Kiev",start:6011968,end:6014088},{filename:"/pglite/share/postgresql/timezone/Europe/Kirov",start:6014088,end:6015273},{filename:"/pglite/share/postgresql/timezone/Europe/Kyiv",start:6015273,end:6017393},{filename:"/pglite/share/postgresql/timezone/Europe/Lisbon",start:6017393,end:6020920},{filename:"/pglite/share/postgresql/timezone/Europe/Ljubljana",start:6020920,end:6022840},{filename:"/pglite/share/postgresql/timezone/Europe/London",start:6022840,end:6026504},{filename:"/pglite/share/postgresql/timezone/Europe/Luxembourg",start:6026504,end:6029437},{filename:"/pglite/share/postgresql/timezone/Europe/Madrid",start:6029437,end:6032051},{filename:"/pglite/share/postgresql/timezone/Europe/Malta",start:6032051,end:6034671},{filename:"/pglite/share/postgresql/timezone/Europe/Mariehamn",start:6034671,end:6036571},{filename:"/pglite/share/postgresql/timezone/Europe/Minsk",start:6036571,end:6037892},{filename:"/pglite/share/postgresql/timezone/Europe/Monaco",start:6037892,end:6040854},{filename:"/pglite/share/postgresql/timezone/Europe/Moscow",start:6040854,end:6042389},{filename:"/pglite/share/postgresql/timezone/Europe/Nicosia",start:6042389,end:6044391},{filename:"/pglite/share/postgresql/timezone/Europe/Oslo",start:6044391,end:6046689},{filename:"/pglite/share/postgresql/timezone/Europe/Paris",start:6046689,end:6049651},{filename:"/pglite/share/postgresql/timezone/Europe/Podgorica",start:6049651,end:6051571},{filename:"/pglite/share/postgresql/timezone/Europe/Prague",start:6051571,end:6053872},{filename:"/pglite/share/postgresql/timezone/Europe/Riga",start:6053872,end:6056070},{filename:"/pglite/share/postgresql/timezone/Europe/Rome",start:6056070,end:6058711},{filename:"/pglite/share/postgresql/timezone/Europe/Samara",start:6058711,end:6059926},{filename:"/pglite/share/postgresql/timezone/Europe/San_Marino",start:6059926,end:6062567},{filename:"/pglite/share/postgresql/timezone/Europe/Sarajevo",start:6062567,end:6064487},{filename:"/pglite/share/postgresql/timezone/Europe/Saratov",start:6064487,end:6065670},{filename:"/pglite/share/postgresql/timezone/Europe/Simferopol",start:6065670,end:6067139},{filename:"/pglite/share/postgresql/timezone/Europe/Skopje",start:6067139,end:6069059},{filename:"/pglite/share/postgresql/timezone/Europe/Sofia",start:6069059,end:6071136},{filename:"/pglite/share/postgresql/timezone/Europe/Stockholm",start:6071136,end:6073434},{filename:"/pglite/share/postgresql/timezone/Europe/Tallinn",start:6073434,end:6075582},{filename:"/pglite/share/postgresql/timezone/Europe/Tirane",start:6075582,end:6077666},{filename:"/pglite/share/postgresql/timezone/Europe/Tiraspol",start:6077666,end:6080090},{filename:"/pglite/share/postgresql/timezone/Europe/Ulyanovsk",start:6080090,end:6081357},{filename:"/pglite/share/postgresql/timezone/Europe/Uzhgorod",start:6081357,end:6083477},{filename:"/pglite/share/postgresql/timezone/Europe/Vaduz",start:6083477,end:6085386},{filename:"/pglite/share/postgresql/timezone/Europe/Vatican",start:6085386,end:6088027},{filename:"/pglite/share/postgresql/timezone/Europe/Vienna",start:6088027,end:6090227},{filename:"/pglite/share/postgresql/timezone/Europe/Vilnius",start:6090227,end:6092389},{filename:"/pglite/share/postgresql/timezone/Europe/Volgograd",start:6092389,end:6093582},{filename:"/pglite/share/postgresql/timezone/Europe/Warsaw",start:6093582,end:6096236},{filename:"/pglite/share/postgresql/timezone/Europe/Zagreb",start:6096236,end:6098156},{filename:"/pglite/share/postgresql/timezone/Europe/Zaporozhye",start:6098156,end:6100276},{filename:"/pglite/share/postgresql/timezone/Europe/Zurich",start:6100276,end:6102185},{filename:"/pglite/share/postgresql/timezone/Factory",start:6102185,end:6102301},{filename:"/pglite/share/postgresql/timezone/GB",start:6102301,end:6105965},{filename:"/pglite/share/postgresql/timezone/GB-Eire",start:6105965,end:6109629},{filename:"/pglite/share/postgresql/timezone/GMT",start:6109629,end:6109743},{filename:"/pglite/share/postgresql/timezone/GMT+0",start:6109743,end:6109857},{filename:"/pglite/share/postgresql/timezone/GMT-0",start:6109857,end:6109971},{filename:"/pglite/share/postgresql/timezone/GMT0",start:6109971,end:6110085},{filename:"/pglite/share/postgresql/timezone/Greenwich",start:6110085,end:6110199},{filename:"/pglite/share/postgresql/timezone/HST",start:6110199,end:6110528},{filename:"/pglite/share/postgresql/timezone/Hongkong",start:6110528,end:6111761},{filename:"/pglite/share/postgresql/timezone/Iceland",start:6111761,end:6111909},{filename:"/pglite/share/postgresql/timezone/Indian/Antananarivo",start:6111909,end:6112174},{filename:"/pglite/share/postgresql/timezone/Indian/Chagos",start:6112174,end:6112373},{filename:"/pglite/share/postgresql/timezone/Indian/Christmas",start:6112373,end:6112572},{filename:"/pglite/share/postgresql/timezone/Indian/Cocos",start:6112572,end:6112840},{filename:"/pglite/share/postgresql/timezone/Indian/Comoro",start:6112840,end:6113105},{filename:"/pglite/share/postgresql/timezone/Indian/Kerguelen",start:6113105,end:6113304},{filename:"/pglite/share/postgresql/timezone/Indian/Mahe",start:6113304,end:6113469},{filename:"/pglite/share/postgresql/timezone/Indian/Maldives",start:6113469,end:6113668},{filename:"/pglite/share/postgresql/timezone/Indian/Mauritius",start:6113668,end:6113909},{filename:"/pglite/share/postgresql/timezone/Indian/Mayotte",start:6113909,end:6114174},{filename:"/pglite/share/postgresql/timezone/Indian/Reunion",start:6114174,end:6114339},{filename:"/pglite/share/postgresql/timezone/Iran",start:6114339,end:6115601},{filename:"/pglite/share/postgresql/timezone/Israel",start:6115601,end:6117989},{filename:"/pglite/share/postgresql/timezone/Jamaica",start:6117989,end:6118471},{filename:"/pglite/share/postgresql/timezone/Japan",start:6118471,end:6118780},{filename:"/pglite/share/postgresql/timezone/Kwajalein",start:6118780,end:6119096},{filename:"/pglite/share/postgresql/timezone/Libya",start:6119096,end:6119721},{filename:"/pglite/share/postgresql/timezone/MET",start:6119721,end:6122654},{filename:"/pglite/share/postgresql/timezone/MST",start:6122654,end:6123014},{filename:"/pglite/share/postgresql/timezone/MST7MDT",start:6123014,end:6125262},{filename:"/pglite/share/postgresql/timezone/Mexico/BajaNorte",start:6125262,end:6128168},{filename:"/pglite/share/postgresql/timezone/Mexico/BajaSur",start:6128168,end:6129228},{filename:"/pglite/share/postgresql/timezone/Mexico/General",start:6129228,end:6130450},{filename:"/pglite/share/postgresql/timezone/NZ",start:6130450,end:6132887},{filename:"/pglite/share/postgresql/timezone/NZ-CHAT",start:6132887,end:6134955},{filename:"/pglite/share/postgresql/timezone/Navajo",start:6134955,end:6137415},{filename:"/pglite/share/postgresql/timezone/PRC",start:6137415,end:6137976},{filename:"/pglite/share/postgresql/timezone/PST8PDT",start:6137976,end:6140224},{filename:"/pglite/share/postgresql/timezone/Pacific/Apia",start:6140224,end:6140836},{filename:"/pglite/share/postgresql/timezone/Pacific/Auckland",start:6140836,end:6143273},{filename:"/pglite/share/postgresql/timezone/Pacific/Bougainville",start:6143273,end:6143541},{filename:"/pglite/share/postgresql/timezone/Pacific/Chatham",start:6143541,end:6145609},{filename:"/pglite/share/postgresql/timezone/Pacific/Chuuk",start:6145609,end:6145795},{filename:"/pglite/share/postgresql/timezone/Pacific/Easter",start:6145795,end:6148028},{filename:"/pglite/share/postgresql/timezone/Pacific/Efate",start:6148028,end:6148566},{filename:"/pglite/share/postgresql/timezone/Pacific/Enderbury",start:6148566,end:6148800},{filename:"/pglite/share/postgresql/timezone/Pacific/Fakaofo",start:6148800,end:6149e3},{filename:"/pglite/share/postgresql/timezone/Pacific/Fiji",start:6149e3,end:6149578},{filename:"/pglite/share/postgresql/timezone/Pacific/Funafuti",start:6149578,end:6149744},{filename:"/pglite/share/postgresql/timezone/Pacific/Galapagos",start:6149744,end:6149982},{filename:"/pglite/share/postgresql/timezone/Pacific/Gambier",start:6149982,end:6150146},{filename:"/pglite/share/postgresql/timezone/Pacific/Guadalcanal",start:6150146,end:6150312},{filename:"/pglite/share/postgresql/timezone/Pacific/Guam",start:6150312,end:6150806},{filename:"/pglite/share/postgresql/timezone/Pacific/Honolulu",start:6150806,end:6151135},{filename:"/pglite/share/postgresql/timezone/Pacific/Johnston",start:6151135,end:6151464},{filename:"/pglite/share/postgresql/timezone/Pacific/Kanton",start:6151464,end:6151698},{filename:"/pglite/share/postgresql/timezone/Pacific/Kiritimati",start:6151698,end:6151936},{filename:"/pglite/share/postgresql/timezone/Pacific/Kosrae",start:6151936,end:6152287},{filename:"/pglite/share/postgresql/timezone/Pacific/Kwajalein",start:6152287,end:6152603},{filename:"/pglite/share/postgresql/timezone/Pacific/Majuro",start:6152603,end:6152769},{filename:"/pglite/share/postgresql/timezone/Pacific/Marquesas",start:6152769,end:6152942},{filename:"/pglite/share/postgresql/timezone/Pacific/Midway",start:6152942,end:6153117},{filename:"/pglite/share/postgresql/timezone/Pacific/Nauru",start:6153117,end:6153369},{filename:"/pglite/share/postgresql/timezone/Pacific/Niue",start:6153369,end:6153572},{filename:"/pglite/share/postgresql/timezone/Pacific/Norfolk",start:6153572,end:6154452},{filename:"/pglite/share/postgresql/timezone/Pacific/Noumea",start:6154452,end:6154756},{filename:"/pglite/share/postgresql/timezone/Pacific/Pago_Pago",start:6154756,end:6154931},{filename:"/pglite/share/postgresql/timezone/Pacific/Palau",start:6154931,end:6155111},{filename:"/pglite/share/postgresql/timezone/Pacific/Pitcairn",start:6155111,end:6155313},{filename:"/pglite/share/postgresql/timezone/Pacific/Pohnpei",start:6155313,end:6155479},{filename:"/pglite/share/postgresql/timezone/Pacific/Ponape",start:6155479,end:6155645},{filename:"/pglite/share/postgresql/timezone/Pacific/Port_Moresby",start:6155645,end:6155831},{filename:"/pglite/share/postgresql/timezone/Pacific/Rarotonga",start:6155831,end:6156434},{filename:"/pglite/share/postgresql/timezone/Pacific/Saipan",start:6156434,end:6156928},{filename:"/pglite/share/postgresql/timezone/Pacific/Samoa",start:6156928,end:6157103},{filename:"/pglite/share/postgresql/timezone/Pacific/Tahiti",start:6157103,end:6157268},{filename:"/pglite/share/postgresql/timezone/Pacific/Tarawa",start:6157268,end:6157434},{filename:"/pglite/share/postgresql/timezone/Pacific/Tongatapu",start:6157434,end:6157806},{filename:"/pglite/share/postgresql/timezone/Pacific/Truk",start:6157806,end:6157992},{filename:"/pglite/share/postgresql/timezone/Pacific/Wake",start:6157992,end:6158158},{filename:"/pglite/share/postgresql/timezone/Pacific/Wallis",start:6158158,end:6158324},{filename:"/pglite/share/postgresql/timezone/Pacific/Yap",start:6158324,end:6158510},{filename:"/pglite/share/postgresql/timezone/Poland",start:6158510,end:6161164},{filename:"/pglite/share/postgresql/timezone/Portugal",start:6161164,end:6164691},{filename:"/pglite/share/postgresql/timezone/ROC",start:6164691,end:6165452},{filename:"/pglite/share/postgresql/timezone/ROK",start:6165452,end:6166069},{filename:"/pglite/share/postgresql/timezone/Singapore",start:6166069,end:6166484},{filename:"/pglite/share/postgresql/timezone/Turkey",start:6166484,end:6168431},{filename:"/pglite/share/postgresql/timezone/UCT",start:6168431,end:6168545},{filename:"/pglite/share/postgresql/timezone/US/Alaska",start:6168545,end:6170916},{filename:"/pglite/share/postgresql/timezone/US/Aleutian",start:6170916,end:6173272},{filename:"/pglite/share/postgresql/timezone/US/Arizona",start:6173272,end:6173632},{filename:"/pglite/share/postgresql/timezone/US/Central",start:6173632,end:6177224},{filename:"/pglite/share/postgresql/timezone/US/East-Indiana",start:6177224,end:6178906},{filename:"/pglite/share/postgresql/timezone/US/Eastern",start:6178906,end:6182458},{filename:"/pglite/share/postgresql/timezone/US/Hawaii",start:6182458,end:6182787},{filename:"/pglite/share/postgresql/timezone/US/Indiana-Starke",start:6182787,end:6185231},{filename:"/pglite/share/postgresql/timezone/US/Michigan",start:6185231,end:6187461},{filename:"/pglite/share/postgresql/timezone/US/Mountain",start:6187461,end:6189921},{filename:"/pglite/share/postgresql/timezone/US/Pacific",start:6189921,end:6192773},{filename:"/pglite/share/postgresql/timezone/US/Samoa",start:6192773,end:6192948},{filename:"/pglite/share/postgresql/timezone/UTC",start:6192948,end:6193062},{filename:"/pglite/share/postgresql/timezone/Universal",start:6193062,end:6193176},{filename:"/pglite/share/postgresql/timezone/W-SU",start:6193176,end:6194711},{filename:"/pglite/share/postgresql/timezone/WET",start:6194711,end:6198238},{filename:"/pglite/share/postgresql/timezone/Zulu",start:6198238,end:6198352},{filename:"/pglite/share/postgresql/timezonesets/Africa.txt",start:6198352,end:6205325},{filename:"/pglite/share/postgresql/timezonesets/America.txt",start:6205325,end:6216332},{filename:"/pglite/share/postgresql/timezonesets/Antarctica.txt",start:6216332,end:6217466},{filename:"/pglite/share/postgresql/timezonesets/Asia.txt",start:6217466,end:6225777},{filename:"/pglite/share/postgresql/timezonesets/Atlantic.txt",start:6225777,end:6229310},{filename:"/pglite/share/postgresql/timezonesets/Australia",start:6229310,end:6230445},{filename:"/pglite/share/postgresql/timezonesets/Australia.txt",start:6230445,end:6233829},{filename:"/pglite/share/postgresql/timezonesets/Default",start:6233829,end:6261043},{filename:"/pglite/share/postgresql/timezonesets/Etc.txt",start:6261043,end:6262293},{filename:"/pglite/share/postgresql/timezonesets/Europe.txt",start:6262293,end:6271039},{filename:"/pglite/share/postgresql/timezonesets/India",start:6271039,end:6271632},{filename:"/pglite/share/postgresql/timezonesets/Indian.txt",start:6271632,end:6272893},{filename:"/pglite/share/postgresql/timezonesets/Pacific.txt",start:6272893,end:6276661},{filename:"/pglite/share/postgresql/tsearch_data/danish.stop",start:6276661,end:6277085},{filename:"/pglite/share/postgresql/tsearch_data/dutch.stop",start:6277085,end:6277538},{filename:"/pglite/share/postgresql/tsearch_data/english.stop",start:6277538,end:6278160},{filename:"/pglite/share/postgresql/tsearch_data/finnish.stop",start:6278160,end:6279739},{filename:"/pglite/share/postgresql/tsearch_data/french.stop",start:6279739,end:6280544},{filename:"/pglite/share/postgresql/tsearch_data/german.stop",start:6280544,end:6281893},{filename:"/pglite/share/postgresql/tsearch_data/hungarian.stop",start:6281893,end:6283120},{filename:"/pglite/share/postgresql/tsearch_data/hunspell_sample.affix",start:6283120,end:6283363},{filename:"/pglite/share/postgresql/tsearch_data/hunspell_sample_long.affix",start:6283363,end:6283996},{filename:"/pglite/share/postgresql/tsearch_data/hunspell_sample_long.dict",start:6283996,end:6284094},{filename:"/pglite/share/postgresql/tsearch_data/hunspell_sample_num.affix",start:6284094,end:6284556},{filename:"/pglite/share/postgresql/tsearch_data/hunspell_sample_num.dict",start:6284556,end:6284685},{filename:"/pglite/share/postgresql/tsearch_data/ispell_sample.affix",start:6284685,end:6285150},{filename:"/pglite/share/postgresql/tsearch_data/ispell_sample.dict",start:6285150,end:6285231},{filename:"/pglite/share/postgresql/tsearch_data/italian.stop",start:6285231,end:6286885},{filename:"/pglite/share/postgresql/tsearch_data/nepali.stop",start:6286885,end:6291146},{filename:"/pglite/share/postgresql/tsearch_data/norwegian.stop",start:6291146,end:6291997},{filename:"/pglite/share/postgresql/tsearch_data/portuguese.stop",start:6291997,end:6293264},{filename:"/pglite/share/postgresql/tsearch_data/russian.stop",start:6293264,end:6294499},{filename:"/pglite/share/postgresql/tsearch_data/spanish.stop",start:6294499,end:6296677},{filename:"/pglite/share/postgresql/tsearch_data/swedish.stop",start:6296677,end:6297236},{filename:"/pglite/share/postgresql/tsearch_data/synonym_sample.syn",start:6297236,end:6297309},{filename:"/pglite/share/postgresql/tsearch_data/thesaurus_sample.ths",start:6297309,end:6297782},{filename:"/pglite/share/postgresql/tsearch_data/turkish.stop",start:6297782,end:6298042}],remote_package_size:6298042})}})();var programArgs=[],thisProgram="./this.program",quit_=(e,r)=>{throw r},_scriptName=import.meta.url,scriptDirectory="";function locateFile(e){return Module.locateFile?Module.locateFile(e,scriptDirectory):scriptDirectory+e}var readAsync,readBinary;if(ENVIRONMENT_IS_NODE){var fs=require("node:fs");_scriptName.startsWith("file:")&&(scriptDirectory=require("node:path").dirname(require("node:url").fileURLToPath(_scriptName))+"/"),readBinary=e=>{e=isFileURI(e)?new URL(e):e;var r=fs.readFileSync(e);return r},readAsync=async(e,r=!0)=>{e=isFileURI(e)?new URL(e):e;var E=fs.readFileSync(e,r?void 0:"utf8");return E},process.argv.length>1&&(thisProgram=process.argv[1].replace(/\\/g,"/")),programArgs=process.argv.slice(2),quit_=(e,r)=>{throw process.exitCode=e,r}}else if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){try{scriptDirectory=new URL(".",_scriptName).href}catch{}ENVIRONMENT_IS_WORKER&&(readBinary=e=>{var r=new XMLHttpRequest;return r.open("GET",e,!1),r.responseType="arraybuffer",r.send(null),new Uint8Array(r.response)}),readAsync=async e=>{var r=await fetch(e,{credentials:"same-origin"});if(r.ok)return r.arrayBuffer();throw new Error(r.status+" : "+r.url)}}var out=console.log.bind(console),err=console.error.bind(console),dynamicLibraries=[],wasmBinary,ABORT=!1,EXITSTATUS,isFileURI=e=>e.startsWith("file://");class EmscriptenEH{}class EmscriptenSjLj extends EmscriptenEH{}var runtimeInitialized=!1,runtimeExited=!1;function getMemoryBuffer(){return wasmMemory.buffer}function updateMemoryViews(){if(!HEAP8?.buffer?.resizable){var e=getMemoryBuffer();HEAP8=new Int8Array(e),HEAP16=new Int16Array(e),Module.HEAPU8=HEAPU8=new Uint8Array(e),HEAPU16=new Uint16Array(e),HEAP32=new Int32Array(e),HEAPU32=new Uint32Array(e),HEAPF32=new Float32Array(e),HEAPF64=new Float64Array(e),HEAP64=new BigInt64Array(e),new BigUint64Array(e)}}function initMemory(){if(Module.wasmMemory)wasmMemory=Module.wasmMemory;else{var e=Module.INITIAL_MEMORY||134217728;wasmMemory=new WebAssembly.Memory({initial:e/65536,maximum:32768})}updateMemoryViews()}var __RELOC_FUNCS__=[];function preRun(){var e=Module.preRun;e&&(typeof e=="function"&&(e=[e]),onPreRuns.push(...e)),callRuntimeCallbacks(onPreRuns)}function initRuntime(){runtimeInitialized=!0,callRuntimeCallbacks(__RELOC_FUNCS__),!Module.noFSInit&&!FS.initialized&&FS.init(),SOCKFS.root=FS.mount(SOCKFS,{},null),PIPEFS.root=FS.mount(PIPEFS,{},null),wasmExports.__wasm_call_ctors(),callRuntimeCallbacks(onPostCtors),FS.ignorePermissions=!1}function exitRuntime(){___funcs_on_exit(),FS.quit(),IDBFS.quit(),clearTimers(),runtimeExited=!0}function postRun(){var e=Module.postRun;e&&(typeof e=="function"&&(e=[e]),onPostRuns.push(...e)),callRuntimeCallbacks(onPostRuns)}function abort(e){throw Module.onAbort?.(e),e=`Aborted(${e})`,err(e),ABORT=!0,e+=". Build with -sASSERTIONS for more info.",new WebAssembly.RuntimeError(e)}var wasmBinaryFile;function findWasmBinary(){return Module.locateFile?locateFile("pglite.wasm"):new URL("/pymex-demo/assets/pglite-CWWuW5br.wasm",import.meta.url).href}function getBinarySync(e){if(readBinary)return readBinary(e);throw"both async and sync fetching of the wasm failed"}async function getWasmBinary(e){try{var r=await readAsync(e);return new Uint8Array(r)}catch{}return getBinarySync(e)}async function instantiateArrayBuffer(e,r){try{var E=await getWasmBinary(e),M=await WebAssembly.instantiate(E,r);return M}catch(C){err(`failed to asynchronously prepare wasm: ${C}`),abort(C)}}async function instantiateAsync(e,r,E){if(!ENVIRONMENT_IS_NODE)try{var M=fetch(r,{credentials:"same-origin"}),C=await WebAssembly.instantiateStreaming(M,E);return C}catch($n){err(`wasm streaming compile failed: ${$n}`),err("falling back to ArrayBuffer instantiation")}return instantiateArrayBuffer(r,E)}function getWasmImports(){var e=new Proxy(new Set([]),GOTHandler),r={env:wasmImports,wasi_snapshot_preview1:wasmImports,"GOT.mem":e,"GOT.func":e};return r}async function createWasm(){async function e($n,qn){wasmExports=$n.exports;var jn=wasmExports;mergeLibSymbols(wasmExports);var Wn=getDylinkMetadata(qn);return Wn.neededDynlibs&&(dynamicLibraries=Wn.neededDynlibs.concat(dynamicLibraries)),assignWasmExports(wasmExports),updateGOT(jn),LDSO.init(),await loadDylibs(),wasmExports}var r=getWasmImports(),E=Module.instantiateWasm;if(E)return new Promise($n=>{E(r,(qn,jn)=>$n(e(qn,jn)))});wasmBinaryFile??(wasmBinaryFile=findWasmBinary());var M=await instantiateAsync(wasmBinary,wasmBinaryFile,r),C=await(function($n){return e($n.instance,$n.module)})(M);return C}class ExitStatus{constructor(r){P$2(this,"name","ExitStatus"),this.message=`Program terminated with exit(${r})`,this.status=r}}var GOT={},GOTHandler={get(e,r){var E=GOT[r];return E||(E=GOT[r]=new WebAssembly.Global({value:"i32",mutable:!0},-1)),e.has(r)||(E.required=!0),E}},HEAP16,HEAP32,HEAP64,HEAP8,HEAPF32,HEAPF64,HEAPU16,HEAPU32,HEAPU8,callRuntimeCallbacks=e=>{for(;e.length>0;)e.shift()(Module)},onPostRuns=[],onPreRuns=[],UTF8Decoder=globalThis.TextDecoder&&new TextDecoder,findStringEnd=(e,r,E,M)=>{var C=r+E;if(M)return C;for(;e[r]&&!(r>=C);)++r;return r},UTF8ArrayToString=(e,r=0,E,M)=>{var C=findStringEnd(e,r,E,M);if(C-r>16&&e.buffer&&UTF8Decoder)return UTF8Decoder.decode(e.subarray(r,C));for(var $n="";r<C;){var qn=e[r++];if(!(qn&128)){$n+=String.fromCharCode(qn);continue}var jn=e[r++]&63;if((qn&224)==192){$n+=String.fromCharCode((qn&31)<<6|jn);continue}var Wn=e[r++]&63;if((qn&240)==224?qn=(qn&15)<<12|jn<<6|Wn:qn=(qn&7)<<18|jn<<12|Wn<<6|e[r++]&63,qn<65536)$n+=String.fromCharCode(qn);else{var Yn=qn-65536;$n+=String.fromCharCode(55296|Yn>>10,56320|Yn&1023)}}return $n},getDylinkMetadata=e=>{var r=0,E=0;function M(){return e[r++]}function C(){for(var ai=0,ci=1;;){var si=e[r++];if(ai+=(si&127)*ci,ci*=128,!(si&128))break}return ai}function $n(){var ai=C();return r+=ai,UTF8ArrayToString(e,r-ai,ai)}function qn(){for(var ai=C(),ci=[];ai--;)ci.push($n());return ci}function jn(ai,ci){if(ai)throw new Error(ci)}if(e instanceof WebAssembly.Module){var Wn=WebAssembly.Module.customSections(e,"dylink.0");jn(!Wn.length,"need dylink section"),e=new Uint8Array(Wn[0]),E=e.length}else{var Yn=new Uint32Array(new Uint8Array(e.subarray(0,24)).buffer),Xn=Yn[0]==1836278016;jn(!Xn,"need to see wasm magic number"),jn(e[8],"need the dylink section to be first"),r=9;var Kn=C();E=r+Kn;var ei=$n();jn(ei!=="dylink.0")}for(var Jn={neededDynlibs:[],tlsExports:new Set,weakImports:new Set,runtimePaths:[]};r<E;){var ii=M(),oi=C();if(ii===1)Jn.memorySize=C(),Jn.memoryAlign=C(),Jn.tableSize=C(),Jn.tableAlign=C();else if(ii===2)Jn.neededDynlibs=qn();else if(ii===3)for(var ri=C();ri--;){var ni=$n(),Zn=C();Zn&256&&Jn.tlsExports.add(ni)}else if(ii===4)for(ri=C();ri--;)$n(),ni=$n(),Zn=C(),(Zn&3)==1&&Jn.weakImports.add(ni);else if(ii===5)Jn.runtimePaths=qn();else if(ii===6){var ti=$n();jn(ti!=="wasm32",`incorrect architecture (${ti} vs wasm32)`)}else r+=oi}return Jn};function getValue(e,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":return HEAP8[e];case"i8":return HEAP8[e];case"i16":return HEAP16[e>>1];case"i32":return HEAP32[e>>2];case"i64":return HEAP64[e>>3];case"float":return HEAPF32[e>>2];case"double":return HEAPF64[e>>3];case"*":return HEAPU32[e>>2];default:abort(`invalid type for getValue: ${r}`)}}var newDSO=(e,r,E)=>{var M={refcount:1/0,name:e,exports:E,global:!0};return LDSO.loadedLibsByName[e]=M,r!=null&&(LDSO.loadedLibsByHandle[r]=M),M},LDSO={loadedLibsByName:{},loadedLibsByHandle:{},init(){newDSO("__main__",0,wasmImports)}},alignMemory=(e,r)=>Math.ceil(e/r)*r,getMemory=e=>{if(runtimeInitialized)return _calloc(e,1);var r=___heap_base,E=r+alignMemory(e,16);___heap_base=E;var M=_emscripten_get_sbrk_ptr();return HEAPU32[M>>2]=E,r},isInternalSym=e=>["memory","__memory_base","__table_base","__stack_pointer","__indirect_function_table","__cpp_exception","__c_longjmp","__wasm_apply_data_relocs","__dso_handle","__tls_size","__tls_align","__set_stack_limits","_emscripten_tls_init","__wasm_init_tls","__wasm_call_ctors","__start_em_asm","__stop_em_asm","__start_em_js","__stop_em_js"].includes(e)||e.startsWith("__em_js__"),wasmTableMirror=[],getWasmTableEntry=e=>{var r=wasmTableMirror[e];return r||(wasmTableMirror[e]=r=wasmTable.get(e)),r},updateTableMap=(e,r)=>{if(functionsInTableMap)for(var E=e;E<e+r;E++){var M=getWasmTableEntry(E);M&&functionsInTableMap.set(M,E)}},functionsInTableMap,getFunctionAddress=e=>(functionsInTableMap||(functionsInTableMap=new WeakMap,updateTableMap(0,wasmTable.length)),functionsInTableMap.get(e)||0),freeTableIndexes=[],getEmptyTableSlot=()=>freeTableIndexes.length?freeTableIndexes.pop():wasmTable.grow(1),setWasmTableEntry=(e,r)=>{wasmTable.set(e,r),wasmTableMirror[e]=wasmTable.get(e)},uleb128EncodeWithLen=e=>{let r=e.length;return[r%128|128,r>>7,...e]},wasmTypeCodes={i:127,p:127,j:126,f:125,d:124,e:111},generateTypePack=e=>uleb128EncodeWithLen(Array.from(e,r=>{var E=wasmTypeCodes[r];return E})),convertJsFunctionToWasm=(e,r)=>{var E=Uint8Array.of(0,97,115,109,1,0,0,0,1,...uleb128EncodeWithLen([1,96,...generateTypePack(r.slice(1)),...generateTypePack(r[0]==="v"?"":r[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),M=new WebAssembly.Module(E),C=new WebAssembly.Instance(M,{e:{f:e}}),$n=C.exports.f;return $n},addFunction=(e,r)=>{var E=getFunctionAddress(e);if(E)return E;var M=getEmptyTableSlot();try{setWasmTableEntry(M,e)}catch($n){if(!($n instanceof TypeError))throw $n;var C=convertJsFunctionToWasm(e,r);setWasmTableEntry(M,C)}return functionsInTableMap.set(e,M),M},updateGOT=(e,r)=>{for(var E in e)if(!isInternalSym(E)){var M=e[E],C=GOT[E]&&GOT[E].value!=-1;if(!C){var $n;if(typeof M=="function")$n=addFunction(M);else if(typeof M.value=="number")$n=M;else continue;GOT[E]??(GOT[E]=new WebAssembly.Global({value:"i32",mutable:!0})),GOT[E].value=$n}}},isImmutableGlobal=e=>{if(e instanceof WebAssembly.Global)try{e.value=e.value}catch{return!0}return!1},relocateExports=(e,r=0)=>{function E($n,qn){return isImmutableGlobal(qn)?new WebAssembly.Global({value:"i32"},qn.value+r):qn}var M={};for(var C in e)M[C]=E(0,e[C]);return M},isSymbolDefined=e=>{var r=wasmImports[e];return!(!r||r.stub)},createNamedFunction=(e,r)=>Object.defineProperty(r,"name",{value:e}),dynCall=(e,r,E=[])=>{var M=getWasmTableEntry(r),C=M(...E);return(function($n){return $n})(C)},stackSave=()=>_emscripten_stack_get_current(),stackRestore=e=>__emscripten_stack_restore(e),createInvokeFunction=e=>(r,...E)=>{var M=stackSave();try{return dynCall(e,r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;if(_setThrew(1,0),e[0]=="j")return 0n}},resolveGlobalSymbol=e=>{var r;return isSymbolDefined(e)?r=wasmImports[e]:e.startsWith("invoke_")&&(r=wasmImports[e]=createNamedFunction(e,createInvokeFunction(e.split("_")[1]))),{sym:r,name:e}},onPostCtors=[],addOnPostCtor=e=>{onPostCtors.push(e)},UTF8ToString=(e,r,E)=>e?UTF8ArrayToString(HEAPU8,e,r,E):"",loadWebAssemblyModule=(binary,flags,libName,localScope,handle)=>{var metadata=getDylinkMetadata(binary);function loadModule(){var memAlign=Math.pow(2,metadata.memoryAlign),memoryBase=metadata.memorySize?alignMemory(getMemory(metadata.memorySize+memAlign),memAlign):0,tableBase=metadata.tableSize?wasmTable.length:0;handle&&(HEAP8[handle+8]=1,HEAPU32[handle+12>>2]=memoryBase,HEAP32[handle+16>>2]=metadata.memorySize,HEAPU32[handle+20>>2]=tableBase,HEAP32[handle+24>>2]=metadata.tableSize),metadata.tableSize&&wasmTable.grow(metadata.tableSize);var moduleExports;function resolveSymbol(e){var r=resolveGlobalSymbol(e).sym;return!r&&localScope&&(r=localScope[e]),r||(r=moduleExports[e]),r}var proxyHandler={get(e,r){switch(r){case"__memory_base":return memoryBase;case"__table_base":return tableBase}if(r in wasmImports&&!wasmImports[r].stub){var E=wasmImports[r];return E}if(!(r in e)){var M;e[r]=(...C)=>(M||(M=resolveSymbol(r)),M(...C))}return e[r]}},proxy=new Proxy({},proxyHandler),GOTProxy=new Proxy(metadata.weakImports,GOTHandler),info={"GOT.mem":GOTProxy,"GOT.func":GOTProxy,env:proxy,wasi_snapshot_preview1:proxy};function postInstantiation(module,instance){updateTableMap(tableBase,metadata.tableSize),moduleExports=relocateExports(instance.exports,memoryBase),updateGOT(moduleExports),flags.allowUndefined||reportUndefinedSymbols();function addEmAsm(addr,body){for(var args=[],arity=0;;arity++){var argName="$"+arity;if(!body.includes(argName))break;args.push(argName)}args=args.join();var func=`(${args}) => { ${body} };`;eval(func)}if("__start_em_asm"in moduleExports)for(var start=moduleExports.__start_em_asm.value,stop=moduleExports.__stop_em_asm.value;start<stop;){var jsString=UTF8ToString(start);addEmAsm(start,jsString),start=HEAPU8.indexOf(0,start)+1}function addEmJs(name,cSig,body){var jsArgs=[];if(cSig=cSig.slice(1,-1),cSig!="void"){cSig=cSig.split(",");for(var arg of cSig){var jsArg=arg.split(" ").pop();jsArgs.push(jsArg.replaceAll("*",""))}}var func=`(${jsArgs}) => ${body};`;moduleExports[name]=eval(func)}for(var name in moduleExports)if(name.startsWith("__em_js__")){var start=moduleExports[name].value,jsString=UTF8ToString(start),[sig,body]=jsString.split("<::>");addEmJs(name.replace("__em_js__",""),sig,body),delete moduleExports[name]}var applyRelocs=moduleExports.__wasm_apply_data_relocs;applyRelocs&&(runtimeInitialized?applyRelocs():__RELOC_FUNCS__.push(applyRelocs));var init=moduleExports.__wasm_call_ctors;return init&&(runtimeInitialized?init():addOnPostCtor(init)),moduleExports}if(flags.loadAsync)return(async()=>{var e;return binary instanceof WebAssembly.Module?e=new WebAssembly.Instance(binary,info):{module:binary,instance:e}=await WebAssembly.instantiate(binary,info),postInstantiation(binary,e)})();var module=binary instanceof WebAssembly.Module?binary:new WebAssembly.Module(binary),instance=new WebAssembly.Instance(module,info);return postInstantiation(module,instance)}if(flags={...flags,rpath:{parentLibPath:libName,paths:metadata.runtimePaths}},flags.loadAsync)return metadata.neededDynlibs.reduce((e,r)=>e.then(()=>(r=findLibraryFS(r,flags.rpath)??r,loadDynamicLibrary(r,flags,localScope))),Promise.resolve()).then(loadModule);for(var needed of metadata.neededDynlibs)needed=findLibraryFS(needed,flags.rpath)??needed,loadDynamicLibrary(needed,flags,localScope);return loadModule()},mergeLibSymbols=e=>{for(var[r,E]of Object.entries(e)){let M=$n=>{isSymbolDefined($n)||(wasmImports[$n]=E)};M(r);let C="__main_argc_argv";r=="main"&&M(C),r==C&&M("main")}},asyncLoad=async e=>{var r=await readAsync(e);return new Uint8Array(r)},preloadPlugins=[],registerWasmPlugin=()=>{var e={canHandle:r=>!Module.noWasmDecoding&&r.endsWith(".so"),handle:async(r,E)=>{try{var M=await loadWebAssemblyModule(r,{loadAsync:!0,nodelete:!0},E,{})}catch(C){throw new Error(`failed to instantiate wasm: ${E}: ${C}`)}return preloadedWasm[E]=M,r}};preloadPlugins.push(e)},preloadedWasm={},PATH={isAbs:e=>e.charAt(0)==="/",splitPath:e=>/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(e).slice(1),normalizeArray:(e,r)=>{for(var E=0,M=e.length-1;M>=0;M--){var C=e[M];C==="."?e.splice(M,1):C===".."?(e.splice(M,1),E++):E&&(e.splice(M,1),E--)}if(r)for(;E;E--)e.unshift("..");return e},normalize:e=>{var r=PATH.isAbs(e),E=e.slice(-1)==="/";return e=PATH.normalizeArray(e.split("/").filter(M=>!!M),!r).join("/"),!e&&!r&&(e="."),e&&E&&(e+="/"),(r?"/":"")+e},dirname:e=>{var r=PATH.splitPath(e),E=r[0],M=r[1];return!E&&!M?".":(M&&(M=M.slice(0,-1)),E+M)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>PATH.normalize(e.join("/")),join2:(e,r)=>PATH.normalize(e+"/"+r)},replaceORIGIN=(e,r)=>{if(r.startsWith("$ORIGIN")){var E=PATH.dirname(e);return r.replace("$ORIGIN",E)}return r},withStackSave=e=>{var r=stackSave(),E=e();return stackRestore(r),E},stackAlloc=e=>__emscripten_stack_alloc(e),lengthBytesUTF8=e=>{for(var r=0,E=0;E<e.length;++E){var M=e.charCodeAt(E);M<=127?r++:M<=2047?r+=2:M>=55296&&M<=57343?(r+=4,++E):r+=3}return r},stringToUTF8Array=(e,r,E,M)=>{if(!(M>0))return 0;for(var C=E,$n=E+M-1,qn=0;qn<e.length;++qn){var jn=e.codePointAt(qn);if(jn<=127){if(E>=$n)break;r[E++]=jn}else if(jn<=2047){if(E+1>=$n)break;r[E++]=192|jn>>6,r[E++]=128|jn&63}else if(jn<=65535){if(E+2>=$n)break;r[E++]=224|jn>>12,r[E++]=128|jn>>6&63,r[E++]=128|jn&63}else{if(E+3>=$n)break;r[E++]=240|jn>>18,r[E++]=128|jn>>12&63,r[E++]=128|jn>>6&63,r[E++]=128|jn&63,qn++}}return r[E]=0,E-C},stringToUTF8=(e,r,E)=>stringToUTF8Array(e,HEAPU8,r,E),stringToUTF8OnStack=e=>{var r=lengthBytesUTF8(e)+1,E=stackAlloc(r);return stringToUTF8(e,E,r),E},initRandomFill=()=>{if(ENVIRONMENT_IS_NODE){var e=require("node:crypto");return r=>(e.randomFillSync(r),0)}return r=>(crypto.getRandomValues(r),0)},randomFill=e=>(randomFill=initRandomFill())(e),PATH_FS={resolve:(...e)=>{for(var r="",E=!1,M=e.length-1;M>=-1&&!E;M--){var C=M>=0?e[M]:FS.cwd();if(typeof C!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!C)return"";r=C+"/"+r,E=PATH.isAbs(C)}return r=PATH.normalizeArray(r.split("/").filter($n=>!!$n),!E).join("/"),(E?"/":"")+r||"."},relative:(e,r)=>{e=PATH_FS.resolve(e).slice(1),r=PATH_FS.resolve(r).slice(1);function E(Yn){for(var Xn=0;Xn<Yn.length&&Yn[Xn]==="";Xn++);for(var Kn=Yn.length-1;Kn>=0&&Yn[Kn]==="";Kn--);return Xn>Kn?[]:Yn.slice(Xn,Kn-Xn+1)}for(var M=E(e.split("/")),C=E(r.split("/")),$n=Math.min(M.length,C.length),qn=$n,jn=0;jn<$n;jn++)if(M[jn]!==C[jn]){qn=jn;break}var Wn=[];for(jn=qn;jn<M.length;jn++)Wn.push("..");return Wn=Wn.concat(C.slice(qn)),Wn.join("/")}},FS_stdin_getChar_buffer=[],intArrayFromString=(e,r,E)=>{var M=lengthBytesUTF8(e)+1,C=new Array(M),$n=stringToUTF8Array(e,C,0,C.length);return C.length=$n,C},FS_stdin_getChar=()=>{if(!FS_stdin_getChar_buffer.length){var e=null;if(ENVIRONMENT_IS_NODE){var r=Buffer.alloc(256),E=0;try{E=fs.readSync(process.stdin.fd,r,0,256)}catch(M){if(M.toString().includes("EOF"))E=0;else throw M}E>0&&(e=r.toString("utf-8",0,E))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;FS_stdin_getChar_buffer=intArrayFromString(e)}return FS_stdin_getChar_buffer.shift()},TTY={ttys:[],init(){},shutdown(){},register(e,r){TTY.ttys[e]={input:[],output:[],ops:r},FS.registerDevice(e,TTY.stream_ops)},stream_ops:{open(e){var r=TTY.ttys[e.node.rdev];if(!r)throw new FS.ErrnoError(43);e.tty=r,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,r,E,M,C){if(!e.tty||!e.tty.ops.get_char)throw new FS.ErrnoError(60);for(var $n=0,qn=0;qn<M;qn++){var jn;try{jn=e.tty.ops.get_char(e.tty)}catch{throw new FS.ErrnoError(29)}if(jn===void 0&&!$n)throw new FS.ErrnoError(6);if(jn==null||($n++,r[E+qn]=jn,jn===10))break}return $n&&(e.node.atime=Date.now()),$n},write(e,r,E,M,C){if(!e.tty||!e.tty.ops.put_char)throw new FS.ErrnoError(60);try{for(var $n=0;$n<M;$n++)e.tty.ops.put_char(e.tty,r[E+$n])}catch{throw new FS.ErrnoError(29)}return M&&(e.node.mtime=e.node.ctime=Date.now()),$n}},default_tty_ops:{get_char(e){return FS_stdin_getChar()},put_char(e,r){r===null||r===10?(out(UTF8ArrayToString(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(out(UTF8ArrayToString(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,r,E){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,r){r===null||r===10?(err(UTF8ArrayToString(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(err(UTF8ArrayToString(e.output)),e.output=[])}}},zeroMemory=(e,r)=>HEAPU8.fill(0,e,e+r),mmapAlloc=e=>{e=alignMemory(e,65536);var r=_emscripten_builtin_memalign(65536,e);return r&&zeroMemory(r,e),r},MEMFS={ops_table:null,mount(e){return MEMFS.createNode(null,"/",16895,0)},createNode(e,r,E,M){if(FS.isBlkdev(E)||FS.isFIFO(E))throw new FS.ErrnoError(63);MEMFS.ops_table||(MEMFS.ops_table={dir:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr,lookup:MEMFS.node_ops.lookup,mknod:MEMFS.node_ops.mknod,rename:MEMFS.node_ops.rename,unlink:MEMFS.node_ops.unlink,rmdir:MEMFS.node_ops.rmdir,readdir:MEMFS.node_ops.readdir,symlink:MEMFS.node_ops.symlink},stream:{llseek:MEMFS.stream_ops.llseek}},file:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr},stream:{llseek:MEMFS.stream_ops.llseek,read:MEMFS.stream_ops.read,write:MEMFS.stream_ops.write,mmap:MEMFS.stream_ops.mmap,msync:MEMFS.stream_ops.msync}},link:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr,readlink:MEMFS.node_ops.readlink},stream:{}},chrdev:{node:{getattr:MEMFS.node_ops.getattr,setattr:MEMFS.node_ops.setattr},stream:FS.chrdev_stream_ops}});var C=FS.createNode(e,r,E,M);return FS.isDir(C.mode)?(C.node_ops=MEMFS.ops_table.dir.node,C.stream_ops=MEMFS.ops_table.dir.stream,C.contents={}):FS.isFile(C.mode)?(C.node_ops=MEMFS.ops_table.file.node,C.stream_ops=MEMFS.ops_table.file.stream,C.usedBytes=0,C.contents=MEMFS.emptyFileContents??(MEMFS.emptyFileContents=new Uint8Array(0))):FS.isLink(C.mode)?(C.node_ops=MEMFS.ops_table.link.node,C.stream_ops=MEMFS.ops_table.link.stream):FS.isChrdev(C.mode)&&(C.node_ops=MEMFS.ops_table.chrdev.node,C.stream_ops=MEMFS.ops_table.chrdev.stream),C.atime=C.mtime=C.ctime=Date.now(),e&&(e.contents[r]=C,e.atime=e.mtime=e.ctime=C.atime),C},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,r){var E=e.contents.length;if(!(E>=r)){r=Math.max(r,E*(E<1048576?2:1.125)>>>0),E&&(r=Math.max(r,256));var M=MEMFS.getFileDataAsTypedArray(e);e.contents=new Uint8Array(r),e.contents.set(M)}},resizeFileStorage(e,r){if(e.usedBytes!=r){var E=e.contents;e.contents=new Uint8Array(r),e.contents.set(E.subarray(0,Math.min(r,e.usedBytes))),e.usedBytes=r}},node_ops:{getattr(e){var r={};return r.dev=FS.isChrdev(e.mode)?e.id:1,r.ino=e.id,r.mode=e.mode,r.nlink=1,r.uid=0,r.gid=0,r.rdev=e.rdev,FS.isDir(e.mode)?r.size=4096:FS.isFile(e.mode)?r.size=e.usedBytes:FS.isLink(e.mode)?r.size=e.link.length:r.size=0,r.atime=new Date(e.atime),r.mtime=new Date(e.mtime),r.ctime=new Date(e.ctime),r.blksize=4096,r.blocks=Math.ceil(r.size/r.blksize),r},setattr(e,r){for(let E of["mode","atime","mtime","ctime"])r[E]!=null&&(e[E]=r[E]);r.size!==void 0&&MEMFS.resizeFileStorage(e,r.size)},lookup(e,r){throw MEMFS.doesNotExistError||(MEMFS.doesNotExistError=new FS.ErrnoError(44),MEMFS.doesNotExistError.stack="<generic error, no stack>"),MEMFS.doesNotExistError},mknod(e,r,E,M){return MEMFS.createNode(e,r,E,M)},rename(e,r,E){var M;try{M=FS.lookupNode(r,E)}catch{}if(M&&FS.isDir(e.mode))for(var C in M.contents)throw new FS.ErrnoError(55);delete e.parent.contents[e.name],r.contents[E]=e,e.name=E,r.ctime=r.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,r){delete e.contents[r],e.ctime=e.mtime=Date.now()},rmdir(e,r){var E=FS.lookupNode(e,r);for(var M in E.contents)throw new FS.ErrnoError(55);delete e.contents[r],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,r,E){var M=MEMFS.createNode(e,r,41471,0);return M.link=E,M},readlink(e){if(!FS.isLink(e.mode))throw new FS.ErrnoError(28);return e.link}},stream_ops:{read(e,r,E,M,C){var $n=e.node.contents;if(C>=e.node.usedBytes)return 0;var qn=Math.min(e.node.usedBytes-C,M);return r.set($n.subarray(C,C+qn),E),qn},write(e,r,E,M,C,$n){if(r.buffer===HEAP8.buffer&&($n=!1),!M)return 0;var qn=e.node;return qn.mtime=qn.ctime=Date.now(),$n?(qn.contents=r.subarray(E,E+M),qn.usedBytes=M):!qn.usedBytes&&!C?(qn.contents=r.slice(E,E+M),qn.usedBytes=M):(MEMFS.expandFileStorage(qn,C+M),qn.contents.set(r.subarray(E,E+M),C),qn.usedBytes=Math.max(qn.usedBytes,C+M)),M},llseek(e,r,E){var M=r;if(E===1?M+=e.position:E===2&&FS.isFile(e.node.mode)&&(M+=e.node.usedBytes),M<0)throw new FS.ErrnoError(28);return M},mmap(e,r,E,M,C){if(!FS.isFile(e.node.mode))throw new FS.ErrnoError(43);var $n,qn,jn=e.node.contents;if(!(C&2)&&jn.buffer===HEAP8.buffer)qn=!1,$n=jn.byteOffset;else{if(qn=!0,$n=mmapAlloc(r),!$n)throw new FS.ErrnoError(48);jn&&((E>0||E+r<jn.length)&&(jn.subarray?jn=jn.subarray(E,E+r):jn=Array.prototype.slice.call(jn,E,E+r)),HEAP8.set(jn,$n))}return{ptr:$n,allocated:qn}},msync(e,r,E,M,C){return MEMFS.stream_ops.write(e,r,0,M,E,!1),0}}},FS_modeStringToFlags=e=>{if(typeof e!="string")return e;var r={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[e];if(typeof r>"u")throw new Error(`Unknown file open mode: ${e}`);return r},FS_fileDataToTypedArray=e=>(typeof e=="string"&&(e=intArrayFromString(e)),e.subarray||(e=new Uint8Array(e)),e),FS_getMode=(e,r)=>{var E=0;return e&&(E|=365),r&&(E|=146),E},IDBFS={dbs:{},indexedDB:()=>indexedDB,DB_VERSION:21,DB_STORE_NAME:"FILE_DATA",queuePersist:e=>{function r(){e.idbPersistState==="again"?E():(e.idbPersistState=0,IDBFS.onAutoPersistStateChanged?.(!1))}function E(){e.idbPersistState="idb",IDBFS.onAutoPersistStateChanged?.(!0),IDBFS.syncfs(e,!1,r)}e.idbPersistState?e.idbPersistState==="idb"&&(e.idbPersistState="again"):e.idbPersistState=setTimeout(E,0)},mount:e=>{var r=MEMFS.mount(e);if(e?.opts?.autoPersist){e.idbPersistState=0;var E=r.node_ops;r.node_ops={...r.node_ops},r.node_ops.mknod=(M,C,$n,qn)=>{var jn=E.mknod(M,C,$n,qn);return jn.node_ops=r.node_ops,jn.idbfs_mount=r.mount,jn.memfs_stream_ops=jn.stream_ops,jn.stream_ops={...jn.stream_ops},jn.stream_ops.write=(Wn,Yn,Xn,Kn,ei,Jn)=>(Wn.node.isModified=!0,jn.memfs_stream_ops.write(Wn,Yn,Xn,Kn,ei,Jn)),jn.stream_ops.close=Wn=>{var Yn=Wn.node;if(Yn.isModified&&(IDBFS.queuePersist(Yn.idbfs_mount),Yn.isModified=!1),Yn.memfs_stream_ops.close)return Yn.memfs_stream_ops.close(Wn)},IDBFS.queuePersist(r.mount),jn},r.node_ops.rmdir=(...M)=>(IDBFS.queuePersist(r.mount),E.rmdir(...M)),r.node_ops.symlink=(...M)=>(IDBFS.queuePersist(r.mount),E.symlink(...M)),r.node_ops.unlink=(...M)=>(IDBFS.queuePersist(r.mount),E.unlink(...M)),r.node_ops.rename=(...M)=>(IDBFS.queuePersist(r.mount),E.rename(...M))}return r},syncfs:(e,r,E)=>{IDBFS.getLocalSet(e,(M,C)=>{if(M)return E(M);IDBFS.getRemoteSet(e,($n,qn)=>{if($n)return E($n);var jn=r?qn:C,Wn=r?C:qn;IDBFS.reconcile(jn,Wn,E)})})},quit:()=>{for(var e of Object.values(IDBFS.dbs))e.close();IDBFS.dbs={}},getDB:(e,r)=>{var E=IDBFS.dbs[e];if(E)return r(null,E);var M;try{M=IDBFS.indexedDB().open(e,IDBFS.DB_VERSION)}catch(C){return r(C)}if(!M)return r("Unable to connect to IndexedDB");M.onupgradeneeded=C=>{var $n=C.target.result,qn=C.target.transaction,jn;$n.objectStoreNames.contains(IDBFS.DB_STORE_NAME)?jn=qn.objectStore(IDBFS.DB_STORE_NAME):jn=$n.createObjectStore(IDBFS.DB_STORE_NAME),jn.indexNames.contains("timestamp")||jn.createIndex("timestamp","timestamp",{unique:!1})},M.onsuccess=()=>{E=M.result,IDBFS.dbs[e]=E,r(null,E)},M.onerror=C=>{r(C.target.error),C.preventDefault()}},getLocalSet:(e,r)=>{var E={};function M(Wn){return Wn!=="."&&Wn!==".."}function C(Wn){return Yn=>PATH.join2(Wn,Yn)}for(var $n=FS.readdir(e.mountpoint).filter(M).map(C(e.mountpoint));$n.length;){var qn=$n.pop(),jn;try{jn=FS.lstat(qn)}catch(Wn){return r(Wn)}FS.isDir(jn.mode)&&$n.push(...FS.readdir(qn).filter(M).map(C(qn))),E[qn]={timestamp:jn.mtime}}return r(null,{type:"local",entries:E})},getRemoteSet:(e,r)=>{var E={};IDBFS.getDB(e.mountpoint,(M,C)=>{if(M)return r(M);try{var $n=C.transaction([IDBFS.DB_STORE_NAME],"readonly");$n.onerror=Wn=>{r(Wn.target.error),Wn.preventDefault()};var qn=$n.objectStore(IDBFS.DB_STORE_NAME),jn=qn.index("timestamp");jn.openKeyCursor().onsuccess=Wn=>{var Yn=Wn.target.result;if(!Yn)return r(null,{type:"remote",db:C,entries:E});E[Yn.primaryKey]={timestamp:Yn.key},Yn.continue()}}catch(Wn){return r(Wn)}})},loadLocalEntry:(e,r)=>{var E,M;try{var C=FS.lookupPath(e);M=C.node,E=FS.lstat(e)}catch($n){return r($n)}return FS.isDir(E.mode)?r(null,{timestamp:E.mtime,mode:E.mode}):FS.isLink(E.mode)?r(null,{timestamp:E.mtime,mode:E.mode,link:M.link}):FS.isFile(E.mode)?(M.contents=MEMFS.getFileDataAsTypedArray(M),r(null,{timestamp:E.mtime,mode:E.mode,contents:M.contents})):r(new Error("node type not supported"))},storeLocalEntry:(e,r,E)=>{try{if(FS.isDir(r.mode))FS.mkdirTree(e,r.mode);else if(FS.isLink(r.mode))FS.symlink(r.link,e);else if(FS.isFile(r.mode))FS.writeFile(e,r.contents,{canOwn:!0});else return E(new Error("node type not supported"));FS.chmod(e,r.mode),FS.utime(e,r.timestamp,r.timestamp)}catch(M){return E(M)}E(null)},removeLocalEntry:(e,r)=>{try{var E=FS.lstat(e);FS.isDir(E.mode)?FS.rmdir(e):FS.unlink(e)}catch(M){return r(M)}r(null)},loadRemoteEntry:(e,r,E)=>{var M=e.get(r);M.onsuccess=C=>E(null,C.target.result),M.onerror=C=>{E(C.target.error),C.preventDefault()}},storeRemoteEntry:(e,r,E,M)=>{try{var C=e.put(E,r)}catch($n){M($n);return}C.onsuccess=()=>M(),C.onerror=$n=>{M($n.target.error),$n.preventDefault()}},removeRemoteEntry:(e,r,E)=>{var M=e.delete(r);M.onsuccess=()=>E(),M.onerror=C=>{E(C.target.error),C.preventDefault()}},reconcile:(e,r,E)=>{var M=0,C=[];for(var[$n,qn]of Object.entries(e.entries)){var jn=r.entries[$n];(!jn||qn.timestamp.getTime()!=jn.timestamp.getTime())&&(C.push($n),M++)}var Wn=[];for(var $n of Object.keys(r.entries))e.entries[$n]||(Wn.push($n),M++);if(!M)return E(null);var Yn=!1,Xn=e.type==="remote"?e.db:r.db,Kn=Xn.transaction([IDBFS.DB_STORE_NAME],"readwrite"),ei=Kn.objectStore(IDBFS.DB_STORE_NAME);function Jn(oi){if(oi&&!Yn)return Yn=!0,E(oi)}Kn.onerror=Kn.onabort=oi=>{Jn(oi.target.error),oi.preventDefault()},Kn.oncomplete=()=>{Yn||E(null)};for(let oi of C.sort())r.type==="local"?IDBFS.loadRemoteEntry(ei,oi,(ri,ni)=>{if(ri)return Jn(ri);IDBFS.storeLocalEntry(oi,ni,Jn)}):IDBFS.loadLocalEntry(oi,(ri,ni)=>{if(ri)return Jn(ri);IDBFS.storeRemoteEntry(ei,oi,ni,Jn)});for(var ii of Wn.sort().reverse())r.type==="local"?IDBFS.removeLocalEntry(ii,Jn):IDBFS.removeRemoteEntry(ei,ii,Jn)}},ERRNO_CODES={EPERM:63,ENOENT:44,ESRCH:71,EINTR:27,EIO:29,ENXIO:60,E2BIG:1,ENOEXEC:45,EBADF:8,ECHILD:12,EAGAIN:6,EWOULDBLOCK:6,ENOMEM:48,EACCES:2,EFAULT:21,ENOTBLK:105,EBUSY:10,EEXIST:20,EXDEV:75,ENODEV:43,ENOTDIR:54,EISDIR:31,EINVAL:28,ENFILE:41,EMFILE:33,ENOTTY:59,ETXTBSY:74,EFBIG:22,ENOSPC:51,ESPIPE:70,EROFS:69,EMLINK:34,EPIPE:64,EDOM:18,ERANGE:68,ENOMSG:49,EIDRM:24,ECHRNG:106,EL2NSYNC:156,EL3HLT:107,EL3RST:108,ELNRNG:109,EUNATCH:110,ENOCSI:111,EL2HLT:112,EDEADLK:16,ENOLCK:46,EBADE:113,EBADR:114,EXFULL:115,ENOANO:104,EBADRQC:103,EBADSLT:102,EDEADLOCK:16,EBFONT:101,ENOSTR:100,ENODATA:116,ETIME:117,ENOSR:118,ENONET:119,ENOPKG:120,EREMOTE:121,ENOLINK:47,EADV:122,ESRMNT:123,ECOMM:124,EPROTO:65,EMULTIHOP:36,EDOTDOT:125,EBADMSG:9,ENOTUNIQ:126,EBADFD:127,EREMCHG:128,ELIBACC:129,ELIBBAD:130,ELIBSCN:131,ELIBMAX:132,ELIBEXEC:133,ENOSYS:52,ENOTEMPTY:55,ENAMETOOLONG:37,ELOOP:32,EOPNOTSUPP:138,EPFNOSUPPORT:139,ECONNRESET:15,ENOBUFS:42,EAFNOSUPPORT:5,EPROTOTYPE:67,ENOTSOCK:57,ENOPROTOOPT:50,ESHUTDOWN:140,ECONNREFUSED:14,EADDRINUSE:3,ECONNABORTED:13,ENETUNREACH:40,ENETDOWN:38,ETIMEDOUT:73,EHOSTDOWN:142,EHOSTUNREACH:23,EINPROGRESS:26,EALREADY:7,EDESTADDRREQ:17,EMSGSIZE:35,EPROTONOSUPPORT:66,ESOCKTNOSUPPORT:137,EADDRNOTAVAIL:4,ENETRESET:39,EISCONN:30,ENOTCONN:53,ETOOMANYREFS:141,EUSERS:136,EDQUOT:19,ESTALE:72,ENOTSUP:138,ENOMEDIUM:148,EILSEQ:25,EOVERFLOW:61,ECANCELED:11,ENOTRECOVERABLE:56,EOWNERDEAD:62,ESTRPIPE:135},NODEFS={isWindows:!1,staticInit(){NODEFS.isWindows=!!process.platform.match(/^win/);var e={fs:require("fs").constants}.fs;NODEFS.flagsForNodeMap={1024:e.O_APPEND,64:e.O_CREAT,128:e.O_EXCL,256:e.O_NOCTTY,0:e.O_RDONLY,2:e.O_RDWR,4096:e.O_SYNC,512:e.O_TRUNC,1:e.O_WRONLY,131072:e.O_NOFOLLOW}},convertNodeCode(e){var r=e.code;return ERRNO_CODES[r]},tryFSOperation(e){try{return e()}catch(r){throw r.code?r.code==="UNKNOWN"?new FS.ErrnoError(28):new FS.ErrnoError(NODEFS.convertNodeCode(r)):r}},mount(e){return NODEFS.createNode(null,"/",NODEFS.getMode(e.opts.root),0)},createNode(e,r,E,M){if(!FS.isDir(E)&&!FS.isFile(E)&&!FS.isLink(E))throw new FS.ErrnoError(28);var C=FS.createNode(e,r,E);return C.node_ops=NODEFS.node_ops,C.stream_ops=NODEFS.stream_ops,C},getMode(e){return NODEFS.tryFSOperation(()=>{var r=fs.lstatSync(e).mode;return NODEFS.isWindows&&(r|=(r&292)>>2),r})},realPath(e){for(var r=[];e.parent!==e;)r.push(e.name),e=e.parent;return r.push(e.mount.opts.root),r.reverse(),PATH.join(...r)},flagsForNode(e){e&=-2097153,e&=-2049,e&=-32769,e&=-524289,e&=-65537;var r=0;for(var E in NODEFS.flagsForNodeMap)e&E&&(r|=NODEFS.flagsForNodeMap[E],e^=E);if(e)throw new FS.ErrnoError(28);return r},doGetAttr(e,r){var E=NODEFS.tryFSOperation(e);return NODEFS.isWindows&&(E.blksize||(E.blksize=4096),E.blocks||(E.blocks=(E.size+E.blksize-1)/E.blksize|0),E.mode|=(E.mode&292)>>2),{dev:E.dev,ino:r.id,mode:E.mode,nlink:E.nlink,uid:E.uid,gid:E.gid,rdev:E.rdev,size:E.size,atime:E.atime,mtime:E.mtime,ctime:E.ctime,blksize:E.blksize,blocks:E.blocks}},doSetAttr(e,r,E,M,C,$n,qn){NODEFS.tryFSOperation(()=>{if(E.mode!==void 0){var jn=E.mode;NODEFS.isWindows&&(jn&=384),M(e,jn),r.mode=E.mode}if(typeof(E.atime??E.mtime)=="number"){var Wn=E.atime,Yn=E.mtime;if(Wn==null||Yn==null){var Xn=qn(e);Wn??(Wn=Xn.atimeMs),Yn??(Yn=Xn.mtimeMs)}C(e,Wn/1e3,Yn/1e3)}E.size!==void 0&&$n(e,E.size)})},node_ops:{getattr(e){var r=NODEFS.realPath(e);return NODEFS.doGetAttr(()=>fs.lstatSync(r),e)},setattr(e,r){var E=NODEFS.realPath(e);if(r.mode!=null&&r.dontFollow)throw new FS.ErrnoError(52);var M=r.dontFollow?fs.lutimesSync:fs.utimesSync;NODEFS.doSetAttr(E,e,r,fs.chmodSync,M,fs.truncateSync,fs.lstatSync)},lookup(e,r){var E=PATH.join2(NODEFS.realPath(e),r),M=NODEFS.getMode(E);return NODEFS.createNode(e,r,M)},mknod(e,r,E,M){var C=NODEFS.createNode(e,r,E,M),$n=NODEFS.realPath(C);return NODEFS.tryFSOperation(()=>{FS.isDir(C.mode)?fs.mkdirSync($n,C.mode):fs.writeFileSync($n,"",{mode:C.mode})}),C},rename(e,r,E){var M=NODEFS.realPath(e),C=PATH.join2(NODEFS.realPath(r),E);NODEFS.tryFSOperation(()=>fs.renameSync(M,C)),e.name=E},unlink(e,r){var E=PATH.join2(NODEFS.realPath(e),r);NODEFS.tryFSOperation(()=>fs.unlinkSync(E))},rmdir(e,r){var E=PATH.join2(NODEFS.realPath(e),r);NODEFS.tryFSOperation(()=>fs.rmdirSync(E))},readdir(e){var r=NODEFS.realPath(e);return NODEFS.tryFSOperation(()=>fs.readdirSync(r))},symlink(e,r,E){var M=PATH.join2(NODEFS.realPath(e),r);NODEFS.tryFSOperation(()=>fs.symlinkSync(E,M))},readlink(e){var r=NODEFS.realPath(e);return NODEFS.tryFSOperation(()=>fs.readlinkSync(r))},statfs(e){var r=NODEFS.tryFSOperation(()=>fs.statfsSync(e));return r.frsize=r.bsize,r}},stream_ops:{getattr(e){return NODEFS.doGetAttr(()=>fs.fstatSync(e.nfd),e.node)},setattr(e,r){NODEFS.doSetAttr(e.nfd,e.node,r,fs.fchmodSync,fs.futimesSync,fs.ftruncateSync,fs.fstatSync)},open(e){var r=NODEFS.realPath(e.node);NODEFS.tryFSOperation(()=>{e.shared.refcount=1,e.nfd=fs.openSync(r,NODEFS.flagsForNode(e.flags))})},close(e){NODEFS.tryFSOperation(()=>{e.nfd&&!--e.shared.refcount&&fs.closeSync(e.nfd)})},dup(e){e.shared.refcount++},read(e,r,E,M,C){return NODEFS.tryFSOperation(()=>fs.readSync(e.nfd,r,E,M,C))},write(e,r,E,M,C){return NODEFS.tryFSOperation(()=>fs.writeSync(e.nfd,r,E,M,C))},llseek(e,r,E){var M=r;if(E===1?M+=e.position:E===2&&FS.isFile(e.node.mode)&&NODEFS.tryFSOperation(()=>{var C=fs.fstatSync(e.nfd);M+=C.size}),M<0)throw new FS.ErrnoError(28);return M},mmap(e,r,E,M,C){if(!FS.isFile(e.node.mode))throw new FS.ErrnoError(43);var $n=mmapAlloc(r);return NODEFS.stream_ops.read(e,HEAP8,$n,r,E),{ptr:$n,allocated:!0}},msync(e,r,E,M,C){return NODEFS.stream_ops.write(e,r,0,M,E),0}}},PROXYFS={mount(e){return PROXYFS.createNode(null,"/",e.opts.fs.lstat(e.opts.root).mode,0)},createNode(e,r,E,M){if(!FS.isDir(E)&&!FS.isFile(E)&&!FS.isLink(E))throw new FS.ErrnoError(ERRNO_CODES.EINVAL);var C=FS.createNode(e,r,E);return C.node_ops=PROXYFS.node_ops,C.stream_ops=PROXYFS.stream_ops,C},realPath(e){for(var r=[];e.parent!==e;)r.push(e.name),e=e.parent;return r.push(e.mount.opts.root),r.reverse(),PATH.join(...r)},node_ops:{getattr(e){var r=PROXYFS.realPath(e),E;try{E=e.mount.opts.fs.lstat(r)}catch(M){throw M.code?new FS.ErrnoError(ERRNO_CODES[M.code]):M}return{dev:E.dev,ino:E.ino,mode:E.mode,nlink:E.nlink,uid:E.uid,gid:E.gid,rdev:E.rdev,size:E.size,atime:E.atime,mtime:E.mtime,ctime:E.ctime,blksize:E.blksize,blocks:E.blocks}},setattr(e,r){var E=PROXYFS.realPath(e);try{if(r.mode!==void 0&&(e.mount.opts.fs.chmod(E,r.mode),e.mode=r.mode),r.atime||r.mtime){var M=new Date(r.atime||r.mtime),C=new Date(r.mtime||r.atime);e.mount.opts.fs.utime(E,M,C)}r.size!==void 0&&e.mount.opts.fs.truncate(E,r.size)}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},lookup(e,r){try{var E=PATH.join2(PROXYFS.realPath(e),r),M=e.mount.opts.fs.lstat(E).mode,C=PROXYFS.createNode(e,r,M);return C}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},mknod(e,r,E,M){var C=PROXYFS.createNode(e,r,E,M),$n=PROXYFS.realPath(C);try{FS.isDir(C.mode)?C.mount.opts.fs.mkdir($n,C.mode):C.mount.opts.fs.writeFile($n,"",{mode:C.mode})}catch(qn){throw qn.code?new FS.ErrnoError(ERRNO_CODES[qn.code]):qn}return C},rename(e,r,E){var M=PROXYFS.realPath(e),C=PATH.join2(PROXYFS.realPath(r),E);try{e.mount.opts.fs.rename(M,C),e.name=E}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},unlink(e,r){var E=PATH.join2(PROXYFS.realPath(e),r);try{e.mount.opts.fs.unlink(E)}catch(M){throw M.code?new FS.ErrnoError(ERRNO_CODES[M.code]):M}},rmdir(e,r){var E=PATH.join2(PROXYFS.realPath(e),r);try{e.mount.opts.fs.rmdir(E)}catch(M){throw M.code?new FS.ErrnoError(ERRNO_CODES[M.code]):M}},readdir(e){var r=PROXYFS.realPath(e);try{return e.mount.opts.fs.readdir(r)}catch(E){throw E.code?new FS.ErrnoError(ERRNO_CODES[E.code]):E}},symlink(e,r,E){var M=PATH.join2(PROXYFS.realPath(e),r);try{e.mount.opts.fs.symlink(E,M)}catch(C){throw C.code?new FS.ErrnoError(ERRNO_CODES[C.code]):C}},readlink(e){var r=PROXYFS.realPath(e);try{return e.mount.opts.fs.readlink(r)}catch(E){throw E.code?new FS.ErrnoError(ERRNO_CODES[E.code]):E}}},stream_ops:{open(e){var r=PROXYFS.realPath(e.node);try{e.nfd=e.node.mount.opts.fs.open(r,e.flags)}catch(E){throw E.code?new FS.ErrnoError(ERRNO_CODES[E.code]):E}},close(e){try{e.node.mount.opts.fs.close(e.nfd)}catch(r){throw r.code?new FS.ErrnoError(ERRNO_CODES[r.code]):r}},read(e,r,E,M,C){try{return e.node.mount.opts.fs.read(e.nfd,r,E,M,C)}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},write(e,r,E,M,C){try{return e.node.mount.opts.fs.write(e.nfd,r,E,M,C)}catch($n){throw $n.code?new FS.ErrnoError(ERRNO_CODES[$n.code]):$n}},llseek(e,r,E){var M=r;if(E===1)M+=e.position;else if(E===2&&FS.isFile(e.node.mode))try{var C=e.node.node_ops.getattr(e.node);M+=C.size}catch($n){throw new FS.ErrnoError(ERRNO_CODES[$n.code])}if(M<0)throw new FS.ErrnoError(ERRNO_CODES.EINVAL);return M}}},FS_createDataFile=(...e)=>FS.createDataFile(...e),dependenciesPromise=null,resolveRunDependencies=async()=>dependenciesPromise,runDependencies=0,dependenciesPromiseResolve=null,removeRunDependency=()=>{runDependencies--,runDependencies||dependenciesPromiseResolve()},addRunDependency=()=>{runDependencies||(dependenciesPromise=new Promise(e=>dependenciesPromiseResolve=e)),runDependencies++},FS_handledByPreloadPlugin=async(e,r)=>{typeof Browser<"u"&&Browser.init();for(var E of preloadPlugins)if(E.canHandle(r))return E.handle(e,r);return e},FS_preloadFile=async(e,r,E,M,C,$n,qn,jn)=>{var Wn=r?PATH_FS.resolve(PATH.join2(e,r)):e;addRunDependency();try{var Yn=E;typeof E=="string"&&(Yn=await asyncLoad(E)),Yn=await FS_handledByPreloadPlugin(Yn,Wn),jn?.(),$n||FS_createDataFile(e,r,Yn,M,C,qn)}finally{removeRunDependency()}},FS_createPreloadedFile=(e,r,E,M,C,$n,qn,jn,Wn,Yn)=>{FS_preloadFile(e,r,E,M,C,jn,Wn,Yn).then($n).catch(qn)},FS={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:[],currentPath:"/",initialized:!1,ignorePermissions:!0,syncFSRequests:0,ErrnoError:class{constructor(e){P$2(this,"name","ErrnoError"),this.errno=e}},FSStream:class{constructor(){P$2(this,"shared",{})}get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{constructor(e,r,E,M){P$2(this,"node_ops",{}),P$2(this,"stream_ops",{}),P$2(this,"readMode",365),P$2(this,"writeMode",146),P$2(this,"mounted",null),e||(e=this),this.parent=e,this.mount=e.mount,this.id=FS.nextInode++,this.name=r,this.mode=E,this.rdev=M,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return FS.isDir(this.mode)}get isDevice(){return FS.isChrdev(this.mode)}addListener(e,r=!1){var E={cb:e,exclusive:r},M=this.listeners??(this.listeners=new Set);return M.add(E),{listeners:M,entry:E}}notifyListeners(e){if(this.listeners){var r;for(var E of this.listeners)E.exclusive?(r||(r=[])).push(E):E.cb(e);if(r){var M=(this.exclTurn||0)%r.length;this.exclTurn=M+1,r[M].cb(e)}}}},lookupPath(e,r={}){if(!e)throw new FS.ErrnoError(44);r.follow_mount??(r.follow_mount=!0),PATH.isAbs(e)||(e=FS.cwd()+"/"+e);e:for(var E=0;E<40;E++){for(var M=e.split("/").filter(Yn=>!!Yn),C=FS.root,$n="/",qn=0;qn<M.length;qn++){var jn=qn===M.length-1;if(jn&&r.parent)break;if(M[qn]!=="."){if(M[qn]===".."){if($n=PATH.dirname($n),FS.isRoot(C)){e=$n+"/"+M.slice(qn+1).join("/"),E--;continue e}else C=C.parent;continue}$n=PATH.join2($n,M[qn]);try{C=FS.lookupNode(C,M[qn])}catch(Yn){if(Yn?.errno===44&&jn&&r.noent_okay)return{path:$n};throw Yn}if(FS.isMountpoint(C)&&(!jn||r.follow_mount)&&(C=C.mounted.root),FS.isLink(C.mode)&&(!jn||r.follow)){if(!C.node_ops.readlink)throw new FS.ErrnoError(52);var Wn=C.node_ops.readlink(C);PATH.isAbs(Wn)||(Wn=PATH.dirname($n)+"/"+Wn),e=Wn+"/"+M.slice(qn+1).join("/");continue e}}}return{path:$n,node:C}}throw new FS.ErrnoError(32)},getPath(e){for(var r;;){if(FS.isRoot(e)){var E=e.mount.mountpoint;return r?E[E.length-1]!=="/"?`${E}/${r}`:E+r:E}r=r?`${e.name}/${r}`:e.name,e=e.parent}},hashName(e,r){for(var E=0,M=0;M<r.length;M++)E=(E<<5)-E+r.charCodeAt(M)|0;return(e+E>>>0)%FS.nameTable.length},hashAddNode(e){var r=FS.hashName(e.parent.id,e.name);e.name_next=FS.nameTable[r],FS.nameTable[r]=e},hashRemoveNode(e){var r=FS.hashName(e.parent.id,e.name);if(FS.nameTable[r]===e)FS.nameTable[r]=e.name_next;else for(var E=FS.nameTable[r];E;){if(E.name_next===e){E.name_next=e.name_next;break}E=E.name_next}},lookupNode(e,r){var E=FS.mayLookup(e);if(E)throw new FS.ErrnoError(E);for(var M=FS.hashName(e.id,r),C=FS.nameTable[M];C;C=C.name_next){var $n=C.name;if(C.parent.id===e.id&&$n===r)return C}return FS.lookup(e,r)},createNode(e,r,E,M){var C=new FS.FSNode(e,r,E,M);return FS.hashAddNode(C),C},destroyNode(e){FS.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var r=["r","w","rw"][e&3];return e&512&&(r+="w"),r},nodePermissions(e,r){return FS.ignorePermissions?0:r.includes("r")&&!(e.mode&292)||r.includes("w")&&!(e.mode&146)||r.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!FS.isDir(e.mode))return 54;var r=FS.nodePermissions(e,"x");return r||(e.node_ops.lookup?0:2)},mayCreate(e,r){if(!FS.isDir(e.mode))return 54;try{return FS.lookupNode(e,r),20}catch{}return FS.nodePermissions(e,"wx")},mayDelete(e,r,E){var M;try{M=FS.lookupNode(e,r)}catch($n){return $n.errno}var C=FS.nodePermissions(e,"wx");if(C)return C;if(E){if(!FS.isDir(M.mode))return 54;if(FS.isRoot(M)||FS.getPath(M)===FS.cwd())return 10}else if(FS.isDir(M.mode))return 31;return 0},mayOpen(e,r){if(!e)return 44;if(FS.isLink(e.mode))return 32;var E=FS.flagsToPermissionString(r);return FS.isDir(e.mode)&&(E!=="r"||r&576)?31:FS.nodePermissions(e,E)},checkOpExists(e,r){if(!e)throw new FS.ErrnoError(r);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=FS.MAX_OPEN_FDS;e++)if(!FS.streams[e])return e;throw new FS.ErrnoError(33)},getStreamChecked(e){var r=FS.getStream(e);if(!r)throw new FS.ErrnoError(8);return r},getStream:e=>FS.streams[e],createStream(e,r=-1){return e=Object.assign(new FS.FSStream,e),r==-1&&(r=FS.nextfd()),e.fd=r,FS.streams[r]=e,e},closeStream(e){FS.streams[e]=null},dupStream(e,r=-1){var E=FS.createStream(e,r);return E.stream_ops?.dup?.(E),E},doSetAttr(e,r,E){var M=e?.stream_ops.setattr,C=M?e:r;M??(M=r.node_ops.setattr),FS.checkOpExists(M,63);try{M(C,E)}catch($n){throw $n instanceof RangeError?new FS.ErrnoError(22):$n}},chrdev_stream_ops:{open(e){var r=FS.getDevice(e.node.rdev);e.stream_ops=r.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new FS.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,r)=>e<<8|r,registerDevice(e,r){FS.devices[e]={stream_ops:r}},getDevice:e=>FS.devices[e],getMounts(e){for(var r=[],E=[e];E.length;){var M=E.pop();r.push(M),E.push(...M.mounts)}return r},syncfs(e,r){typeof e=="function"&&(r=e,e=!1),FS.syncFSRequests++,FS.syncFSRequests>1&&err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var E=FS.getMounts(FS.root.mount),M=0;function C(jn){return FS.syncFSRequests--,r(jn)}function $n(jn){if(jn)return $n.errored?void 0:($n.errored=!0,C(jn));++M>=E.length&&C(null)}for(var qn of E)qn.type.syncfs?qn.type.syncfs(qn,e,$n):$n(null)},mount(e,r,E){var M=E==="/",C=!E,$n;if(M&&FS.root)throw new FS.ErrnoError(10);if(!M&&!C){var qn=FS.lookupPath(E,{follow_mount:!1});if(E=qn.path,$n=qn.node,FS.isMountpoint($n))throw new FS.ErrnoError(10);if(!FS.isDir($n.mode))throw new FS.ErrnoError(54)}var jn={type:e,opts:r,mountpoint:E,mounts:[]},Wn=e.mount(jn);return Wn.mount=jn,jn.root=Wn,M?FS.root=Wn:$n&&($n.mounted=jn,$n.mount&&$n.mount.mounts.push(jn)),Wn},unmount(e){var r=FS.lookupPath(e,{follow_mount:!1});if(!FS.isMountpoint(r.node))throw new FS.ErrnoError(28);var E=r.node,M=E.mounted,C=FS.getMounts(M);for(var[$n,qn]of Object.entries(FS.nameTable))for(;qn;){var jn=qn.name_next;C.includes(qn.mount)&&FS.destroyNode(qn),qn=jn}E.mounted=null;var Wn=E.mount.mounts.indexOf(M);E.mount.mounts.splice(Wn,1)},lookup(e,r){return e.node_ops.lookup(e,r)},mknod(e,r,E){var M=FS.lookupPath(e,{parent:!0}),C=M.node,$n=PATH.basename(e);if(!$n)throw new FS.ErrnoError(28);if($n==="."||$n==="..")throw new FS.ErrnoError(20);var qn=FS.mayCreate(C,$n);if(qn)throw new FS.ErrnoError(qn);if(!C.node_ops.mknod)throw new FS.ErrnoError(63);return C.node_ops.mknod(C,$n,r,E)},statfs(e){return FS.statfsNode(FS.lookupPath(e,{follow:!0}).node)},statfsStream(e){return FS.statfsNode(e.node)},statfsNode(e){var r={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:FS.nextInode,ffree:FS.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(r,e.node_ops.statfs(e.mount.opts.root)),r},create(e,r=438){return r&=4095,r|=32768,FS.mknod(e,r,0)},mkdir(e,r=511){return r&=1023,r|=16384,FS.mknod(e,r,0)},mkdirTree(e,r=511){var E=e.split("/"),M="";for(var C of E)if(C){(M||PATH.isAbs(e))&&(M+="/"),M+=C;try{FS.mkdir(M,r)}catch($n){if($n.errno!=20)throw $n}}},mkdev(e,r,E){return typeof E>"u"&&(E=r,r=438),r|=8192,FS.mknod(e,r,E)},symlink(e,r){if(!PATH_FS.resolve(e))throw new FS.ErrnoError(44);var E=FS.lookupPath(r,{parent:!0}),M=E.node;if(!M)throw new FS.ErrnoError(44);var C=PATH.basename(r),$n=FS.mayCreate(M,C);if($n)throw new FS.ErrnoError($n);if(!M.node_ops.symlink)throw new FS.ErrnoError(63);return M.node_ops.symlink(M,C,e)},link(e,r,E){var M=FS.lookupPath(r,{parent:!0}),C=M.node;if(!C)throw new FS.ErrnoError(44);var $n=PATH.basename(r),qn=FS.mayCreate(C,$n);if(qn)throw new FS.ErrnoError(qn);if(!C.node_ops.link)throw new FS.ErrnoError(34);return C.node_ops.link(C,$n,e,E)},rename(e,r){var E=PATH.dirname(e),M=PATH.dirname(r),C=PATH.basename(e),$n=PATH.basename(r),qn,jn,Wn;if(qn=FS.lookupPath(e,{parent:!0}),jn=qn.node,qn=FS.lookupPath(r,{parent:!0}),Wn=qn.node,!jn||!Wn)throw new FS.ErrnoError(44);if(jn.mount!==Wn.mount)throw new FS.ErrnoError(75);var Yn=FS.lookupNode(jn,C),Xn=PATH_FS.relative(e,M);if(Xn.charAt(0)!==".")throw new FS.ErrnoError(28);if(Xn=PATH_FS.relative(r,E),Xn.charAt(0)!==".")throw new FS.ErrnoError(55);var Kn;try{Kn=FS.lookupNode(Wn,$n)}catch{}if(Yn!==Kn){var ei=FS.isDir(Yn.mode),Jn=FS.mayDelete(jn,C,ei);if(Jn)throw new FS.ErrnoError(Jn);if(Jn=Kn?FS.mayDelete(Wn,$n,ei):FS.mayCreate(Wn,$n),Jn)throw new FS.ErrnoError(Jn);if(!jn.node_ops.rename)throw new FS.ErrnoError(63);if(FS.isMountpoint(Yn)||Kn&&FS.isMountpoint(Kn))throw new FS.ErrnoError(10);if(Wn!==jn&&(Jn=FS.nodePermissions(jn,"w"),Jn))throw new FS.ErrnoError(Jn);FS.hashRemoveNode(Yn);try{jn.node_ops.rename(Yn,Wn,$n),Kn&&FS.hashRemoveNode(Kn),Yn.parent=Wn}catch(ii){throw ii}finally{FS.hashAddNode(Yn)}}},rmdir(e){var r=FS.lookupPath(e,{parent:!0}),E=r.node,M=PATH.basename(e),C=FS.lookupNode(E,M),$n=FS.mayDelete(E,M,!0);if($n)throw new FS.ErrnoError($n);if(!E.node_ops.rmdir)throw new FS.ErrnoError(63);if(FS.isMountpoint(C))throw new FS.ErrnoError(10);E.node_ops.rmdir(E,M),FS.destroyNode(C)},readdir(e){var r=FS.lookupPath(e,{follow:!0}),E=r.node,M=FS.checkOpExists(E.node_ops.readdir,54);return M(E)},unlink(e){var r=FS.lookupPath(e,{parent:!0}),E=r.node;if(!E)throw new FS.ErrnoError(44);var M=PATH.basename(e),C=FS.lookupNode(E,M),$n=FS.mayDelete(E,M,!1);if($n)throw new FS.ErrnoError($n);if(!E.node_ops.unlink)throw new FS.ErrnoError(63);if(FS.isMountpoint(C))throw new FS.ErrnoError(10);E.node_ops.unlink(E,M),FS.destroyNode(C)},readlink(e){var r=FS.lookupPath(e),E=r.node;if(!E)throw new FS.ErrnoError(44);if(!E.node_ops.readlink)throw new FS.ErrnoError(28);return E.node_ops.readlink(E)},stat(e,r=!1){var E=FS.lookupPath(e,{follow:!r}),M=E.node,C=FS.checkOpExists(M.node_ops.getattr,63);return C(M)},fstat(e){var r=FS.getStreamChecked(e),E=r.node,M=r.stream_ops.getattr,C=M?r:E;return M??(M=E.node_ops.getattr),FS.checkOpExists(M,63),M(C)},lstat(e){return FS.stat(e,!0)},doChmod(e,r,E,M=!1){FS.doSetAttr(e,r,{mode:E&4095|r.mode&-4096,ctime:Date.now(),dontFollow:M})},chmod(e,r,E=!1){var M;if(typeof e=="string"){var C=FS.lookupPath(e,{follow:!E});M=C.node}else M=e;FS.doChmod(null,M,r,E)},lchmod(e,r){FS.chmod(e,r,!0)},fchmod(e,r){var E=FS.getStreamChecked(e);FS.doChmod(E,E.node,r,!1)},doChown(e,r,E=!1){FS.doSetAttr(e,r,{timestamp:Date.now(),dontFollow:E})},chown(e,r,E,M=!1){var C;if(typeof e=="string"){var $n=FS.lookupPath(e,{follow:!M});C=$n.node}else C=e;FS.doChown(null,C,M)},lchown(e,r,E){FS.chown(e,r,E,!0)},fchown(e,r,E){var M=FS.getStreamChecked(e);FS.doChown(M,M.node,!1)},doTruncate(e,r,E){if(FS.isDir(r.mode))throw new FS.ErrnoError(31);if(!FS.isFile(r.mode))throw new FS.ErrnoError(28);var M=FS.nodePermissions(r,"w");if(M)throw new FS.ErrnoError(M);FS.doSetAttr(e,r,{size:E,timestamp:Date.now()})},truncate(e,r){if(r<0)throw new FS.ErrnoError(28);var E;if(typeof e=="string"){var M=FS.lookupPath(e,{follow:!0});E=M.node}else E=e;FS.doTruncate(null,E,r)},ftruncate(e,r){var E=FS.getStreamChecked(e);if(r<0||(E.flags&2097155)===0)throw new FS.ErrnoError(28);FS.doTruncate(E,E.node,r)},utime(e,r,E,M=!1){var C=FS.lookupPath(e,{follow:!M});FS.doSetAttr(null,C.node,{atime:r,mtime:E,dontFollow:M})},open(e,r,E=438){if(e==="")throw new FS.ErrnoError(44);r=FS_modeStringToFlags(r),r&64?E=E&4095|32768:E=0;var M,C;if(typeof e=="object")M=e;else{C=e.endsWith("/");var $n=FS.lookupPath(e,{follow:!(r&131072),noent_okay:!0});M=$n.node,e=$n.path}var qn=!1;if(r&64)if(M){if(r&128)throw new FS.ErrnoError(20)}else{if(C)throw new FS.ErrnoError(31);M=FS.mknod(e,E|511,0),qn=!0}if(!M)throw new FS.ErrnoError(44);if(FS.isChrdev(M.mode)&&(r&=-513),r&65536&&!FS.isDir(M.mode))throw new FS.ErrnoError(54);if(!qn){var jn=FS.mayOpen(M,r);if(jn)throw new FS.ErrnoError(jn)}r&512&&!qn&&FS.truncate(M,0),r&=-131713;var Wn=FS.createStream({node:M,path:FS.getPath(M),flags:r,seekable:!0,position:0,stream_ops:M.stream_ops,ungotten:[],error:!1});return Wn.stream_ops.open&&Wn.stream_ops.open(Wn),qn&&FS.chmod(M,E&511),Wn},close(e){if(FS.isClosed(e))throw new FS.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(r){throw r}finally{FS.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,r,E){if(FS.isClosed(e))throw new FS.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new FS.ErrnoError(70);if(E!=0&&E!=1&&E!=2)throw new FS.ErrnoError(28);return e.position=e.stream_ops.llseek(e,r,E),e.ungotten=[],e.position},read(e,r,E,M,C){if(M<0||C<0)throw new FS.ErrnoError(28);if(FS.isClosed(e))throw new FS.ErrnoError(8);if((e.flags&2097155)===1)throw new FS.ErrnoError(8);if(FS.isDir(e.node.mode))throw new FS.ErrnoError(31);if(!e.stream_ops.read)throw new FS.ErrnoError(28);var $n=typeof C<"u";if(!$n)C=e.position;else if(!e.seekable)throw new FS.ErrnoError(70);var qn=e.stream_ops.read(e,r,E,M,C);return $n||(e.position+=qn),qn},write(e,r,E,M,C,$n){if(M<0||C<0)throw new FS.ErrnoError(28);if(FS.isClosed(e))throw new FS.ErrnoError(8);if((e.flags&2097155)===0)throw new FS.ErrnoError(8);if(FS.isDir(e.node.mode))throw new FS.ErrnoError(31);if(!e.stream_ops.write)throw new FS.ErrnoError(28);e.seekable&&e.flags&1024&&FS.llseek(e,0,2);var qn=typeof C<"u";if(!qn)C=e.position;else if(!e.seekable)throw new FS.ErrnoError(70);var jn=e.stream_ops.write(e,r,E,M,C,$n);return qn||(e.position+=jn),jn},mmap(e,r,E,M,C){if(M&2&&!(C&2)&&(e.flags&2097155)!==2)throw new FS.ErrnoError(2);if((e.flags&2097155)===1)throw new FS.ErrnoError(2);if(!e.stream_ops.mmap)throw new FS.ErrnoError(43);if(!r)throw new FS.ErrnoError(28);return e.stream_ops.mmap(e,r,E,M,C)},msync(e,r,E,M,C){return e.stream_ops.msync?e.stream_ops.msync(e,r,E,M,C):0},ioctl(e,r,E){if(!e.stream_ops.ioctl)throw new FS.ErrnoError(59);return e.stream_ops.ioctl(e,r,E)},readFile(e,r={}){r.flags??(r.flags=0),r.encoding??(r.encoding="binary"),r.encoding!=="utf8"&&r.encoding!=="binary"&&abort(`Invalid encoding type "${r.encoding}"`);var E=FS.open(e,r.flags),M=FS.stat(e),C=M.size,$n=new Uint8Array(C);return FS.read(E,$n,0,C,0),r.encoding==="utf8"&&($n=UTF8ArrayToString($n)),FS.close(E),$n},writeFile(e,r,E={}){E.flags??(E.flags=577);var M=FS.open(e,E.flags,E.mode);r=FS_fileDataToTypedArray(r),FS.write(M,r,0,r.byteLength,void 0,E.canOwn),FS.close(M)},cwd:()=>FS.currentPath,chdir(e){var r=FS.lookupPath(e,{follow:!0});if(r.node===null)throw new FS.ErrnoError(44);if(!FS.isDir(r.node.mode))throw new FS.ErrnoError(54);var E=FS.nodePermissions(r.node,"x");if(E)throw new FS.ErrnoError(E);FS.currentPath=r.path},createDefaultDirectories(){FS.mkdir("/tmp"),FS.mkdir("/home"),FS.mkdir("/home/web_user")},createDefaultDevices(){FS.mkdir("/dev"),FS.registerDevice(FS.makedev(1,3),{read:()=>0,write:(M,C,$n,qn)=>qn,llseek:()=>0}),FS.mkdev("/dev/null",FS.makedev(1,3)),TTY.register(FS.makedev(5,0),TTY.default_tty_ops),TTY.register(FS.makedev(6,0),TTY.default_tty1_ops),FS.mkdev("/dev/tty",FS.makedev(5,0)),FS.mkdev("/dev/tty1",FS.makedev(6,0));var e=new Uint8Array(1024),r=0,E=()=>(r||(randomFill(e),r=e.byteLength),e[--r]);FS.createDevice("/dev","random",E),FS.createDevice("/dev","urandom",E),FS.mkdir("/dev/shm"),FS.mkdir("/dev/shm/tmp")},createSpecialDirectories(){FS.mkdir("/proc");var e=FS.mkdir("/proc/self");FS.mkdir("/proc/self/fd"),FS.mount({mount(){var r=FS.createNode(e,"fd",16895,73);return r.stream_ops={llseek:MEMFS.stream_ops.llseek},r.node_ops={lookup(E,M){var C=+M,$n=FS.getStreamChecked(C),qn={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>$n.path},id:C+1};return qn.parent=qn,qn},readdir(){return Array.from(FS.streams.entries()).filter(([E,M])=>M).map(([E,M])=>E.toString())}},r}},{},"/proc/self/fd")},createStandardStreams(e,r,E){e?FS.createDevice("/dev","stdin",e):FS.symlink("/dev/tty","/dev/stdin"),r?FS.createDevice("/dev","stdout",null,r):FS.symlink("/dev/tty","/dev/stdout"),E?FS.createDevice("/dev","stderr",null,E):FS.symlink("/dev/tty1","/dev/stderr"),FS.open("/dev/stdin",0),FS.open("/dev/stdout",1),FS.open("/dev/stderr",1)},staticInit(){FS.nameTable.length=4096,FS.mount(MEMFS,{},"/"),FS.createDefaultDirectories(),FS.createDefaultDevices(),FS.createSpecialDirectories()},init(e,r,E){FS.initialized=!0,e??(e=Module.stdin),r??(r=Module.stdout),FS.createStandardStreams(e,r,E)},quit(){FS.initialized=!1,_fflush(0);for(var e of FS.streams)e&&FS.close(e)},analyzePath(e,r=!1){try{var E=FS.lookupPath(e,{follow:!r});e=E.path}catch{}var M={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{E=FS.lookupPath(e,{parent:!0}),M.parentExists=!0,M.parentPath=E.path,M.parentObject=E.node,M.name=PATH.basename(e),E=FS.lookupPath(e,{follow:!r}),M.exists=!0,M.path=E.path,M.object=E.node,M.name=E.node.name,M.isRoot=E.path==="/"}catch(C){M.error=C.errno}return M},createPath(e,r,E,M){e=typeof e=="string"?e:FS.getPath(e);for(var C=r.split("/").reverse();C.length;){var $n=C.pop();if($n){var qn=PATH.join2(e,$n);try{FS.mkdir(qn)}catch(jn){if(jn.errno!=20)throw jn}e=qn}}return qn},createFile(e,r,E,M,C){var $n=PATH.join2(typeof e=="string"?e:FS.getPath(e),r),qn=FS_getMode(M,C);return FS.create($n,qn)},createDataFile(e,r,E,M,C,$n){var qn=r;e&&(e=typeof e=="string"?e:FS.getPath(e),qn=r?PATH.join2(e,r):e);var jn=FS_getMode(M,C),Wn=FS.create(qn,jn);if(E){E=FS_fileDataToTypedArray(E),FS.chmod(Wn,jn|146);var Yn=FS.open(Wn,577);FS.write(Yn,E,0,E.length,0,$n),FS.close(Yn),FS.chmod(Wn,jn)}},createDevice(e,r,E,M){var C,$n=PATH.join2(typeof e=="string"?e:FS.getPath(e),r),qn=FS_getMode(!!E,!!M);(C=FS.createDevice).major??(C.major=64);var jn=FS.makedev(FS.createDevice.major++,0);return FS.registerDevice(jn,{open(Wn){Wn.seekable=!1},close(Wn){M?.buffer?.length&&M(10)},read(Wn,Yn,Xn,Kn,ei){for(var Jn=0,ii=0;ii<Kn;ii++){var oi;try{oi=E()}catch{throw new FS.ErrnoError(29)}if(oi===void 0&&!Jn)throw new FS.ErrnoError(6);if(oi==null)break;Jn++,Yn[Xn+ii]=oi}return Jn&&(Wn.node.atime=Date.now()),Jn},write(Wn,Yn,Xn,Kn,ei){for(var Jn=0;Jn<Kn;Jn++)try{M(Yn[Xn+Jn])}catch{throw new FS.ErrnoError(29)}return Kn&&(Wn.node.mtime=Wn.node.ctime=Date.now()),Jn}}),FS.mkdev($n,qn,jn)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)abort("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=readBinary(e.url)}catch{throw new FS.ErrnoError(29)}},createLazyFile(e,r,E,M,C){class $n{constructor(){P$2(this,"lengthKnown",!1),P$2(this,"chunks",[])}get(ei){if(!(ei>this.length-1||ei<0)){var Jn=ei%this.chunkSize,ii=ei/this.chunkSize|0;return this.getter(ii)[Jn]}}setDataGetter(ei){this.getter=ei}cacheLength(){var ei=new XMLHttpRequest;ei.open("HEAD",E,!1),ei.send(null),ei.status>=200&&ei.status<300||ei.status===304||abort(`Couldn't load ${E}. Status: ${ei.status}`);var Jn=Number(ei.getResponseHeader("Content-length")),ii,oi=(ii=ei.getResponseHeader("Accept-Ranges"))&&ii==="bytes",ri=(ii=ei.getResponseHeader("Content-Encoding"))&&ii==="gzip",ni=1048576;oi||(ni=Jn);var Zn=(ai,ci)=>{ai>ci&&abort(`invalid range (${ai}, ${ci}) or no bytes requested!`),ci>Jn-1&&abort(`only ${Jn} bytes available! programmer error!`);var si=new XMLHttpRequest;return si.open("GET",E,!1),Jn!==ni&&si.setRequestHeader("Range",`bytes=${ai}-${ci}`),si.responseType="arraybuffer",si.overrideMimeType&&si.overrideMimeType("text/plain; charset=x-user-defined"),si.send(null),si.status>=200&&si.status<300||si.status===304||abort(`Couldn't load ${E}. Status: ${si.status}`),si.response!==void 0?new Uint8Array(si.response||[]):intArrayFromString(si.responseText??"")},ti=this;ti.setDataGetter(ai=>{var ci=ai*ni,si=(ai+1)*ni-1;return si=Math.min(si,Jn-1),typeof ti.chunks[ai]>"u"&&(ti.chunks[ai]=Zn(ci,si)),typeof ti.chunks[ai]>"u"&&abort("doXHR failed!"),ti.chunks[ai]}),(ri||!Jn)&&(ni=Jn=1,Jn=this.getter(0).length,ni=Jn,out("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=Jn,this._chunkSize=ni,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){ENVIRONMENT_IS_WORKER||abort("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var qn=new $n,jn={isDevice:!1,contents:qn}}else jn={isDevice:!1,url:E};var Wn=FS.createFile(e,r,jn,M,C);jn.contents?Wn.contents=jn.contents:jn.url&&(Wn.contents=null,Wn.url=jn.url),Object.defineProperties(Wn,{usedBytes:{get:function(){return this.contents.length}}});var Yn={};for(let[Kn,ei]of Object.entries(Wn.stream_ops))Yn[Kn]=(...Jn)=>(FS.forceLoadFile(Wn),ei(...Jn));function Xn(Kn,ei,Jn,ii,oi){var ri=Kn.node.contents;if(oi>=ri.length)return 0;var ni=Math.min(ri.length-oi,ii);if(ri.slice)for(var Zn=0;Zn<ni;Zn++)ei[Jn+Zn]=ri[oi+Zn];else for(Zn=0;Zn<ni;Zn++)ei[Jn+Zn]=ri.get(oi+Zn);return ni}return Yn.read=(Kn,ei,Jn,ii,oi)=>(FS.forceLoadFile(Wn),Xn(Kn,ei,Jn,ii,oi)),Yn.mmap=(Kn,ei,Jn)=>{FS.forceLoadFile(Wn);var ii=mmapAlloc(ei);if(!ii)throw new FS.ErrnoError(48);return Xn(Kn,HEAP8,ii,ei,Jn),{ptr:ii,allocated:!0}},Wn.stream_ops=Yn,Wn}},findLibraryFS=(e,r)=>{if(runtimeInitialized){if(PATH.isAbs(e))try{return FS.lookupPath(e),e}catch{return}var E=(r?.paths||[]).map(M=>replaceORIGIN(r?.parentLibPath,M));return withStackSave(()=>{var M=stackAlloc(512),C=stringToUTF8OnStack(E.join(":")),$n=stringToUTF8OnStack(e),qn=__emscripten_find_dylib(M,C,$n,512);return qn?UTF8ToString(qn):void 0})}};function loadDynamicLibrary(e,r={global:!0,nodelete:!0},E,M){var C=LDSO.loadedLibsByName[e];if(C)return r.global?C.global||(C.global=!0,mergeLibSymbols(C.exports)):E&&Object.assign(E,C.exports),r.nodelete&&C.refcount!==1/0&&(C.refcount=1/0),C.refcount++,M&&(LDSO.loadedLibsByHandle[M]=C),r.loadAsync?Promise.resolve(!0):!0;C=newDSO(e,M,"loading"),C.refcount=r.nodelete?1/0:1,C.global=r.global;function $n(){if(M){var Wn=HEAPU32[M+28>>2],Yn=HEAPU32[M+32>>2];if(Wn&&Yn){var Xn=HEAP8.slice(Wn,Wn+Yn);return r.loadAsync?Promise.resolve(Xn):Xn}}var Kn=findLibraryFS(e,r.rpath);if(Kn)return Xn=FS.readFile(Kn,{encoding:"binary"}),r.loadAsync?Promise.resolve(Xn):Xn;var ei=locateFile(e);if(r.loadAsync)return asyncLoad(ei);if(!readBinary)throw new Error(`${ei}: file not found, and synchronous loading of external files is not available`);return readBinary(ei)}function qn(){var Wn=preloadedWasm[e];return Wn?r.loadAsync?Promise.resolve(Wn):Wn:r.loadAsync?$n().then(Yn=>loadWebAssemblyModule(Yn,r,e,E,M)):loadWebAssemblyModule($n(),r,e,E,M)}function jn(Wn){C.global?mergeLibSymbols(Wn):E&&Object.assign(E,Wn),C.exports=Wn}return r.loadAsync?qn().then(Wn=>(jn(Wn),!0)):(jn(qn()),!0)}var reportUndefinedSymbols=()=>{for(var[e,r]of Object.entries(GOT))if(r.value==-1){var E=resolveGlobalSymbol(e).sym;if(!E&&!r.required){r.value=0;continue}if(typeof E=="function")r.value=addFunction(E,E.sig);else if(typeof E=="number")r.value=E;else if(typeof E.value=="number")r.value=E;else throw new Error(`bad export type for '${e}': ${typeof E} (${E})`)}},loadDylibs=async()=>{if(!dynamicLibraries.length){reportUndefinedSymbols();return}for(var e of dynamicLibraries)await loadDynamicLibrary(e,{loadAsync:!0,global:!0,nodelete:!0,allowUndefined:!0});reportUndefinedSymbols()},noExitRuntime=!1;function setValue(e,r,E="i8"){switch(E.endsWith("*")&&(E="*"),E){case"i1":HEAP8[e]=r;break;case"i8":HEAP8[e]=r;break;case"i16":HEAP16[e>>1]=r;break;case"i32":HEAP32[e>>2]=r;break;case"i64":HEAP64[e>>3]=BigInt(r);break;case"float":HEAPF32[e>>2]=r;break;case"double":HEAPF64[e>>3]=r;break;case"*":HEAPU32[e>>2]=r;break;default:abort(`invalid type for setValue: ${E}`)}}var wasmMemory,___assert_fail=(e,r,E,M)=>abort(`Assertion failed: ${UTF8ToString(e)}, at: `+[r?UTF8ToString(r):"unknown filename",E,M?UTF8ToString(M):"unknown function"]);___assert_fail.sig="vppip";var ___call_sighandler=(e,r)=>getWasmTableEntry(e)(r);___call_sighandler.sig="vpi";var SOCKFS={callbacks:{},on(e,r){SOCKFS.callbacks[e]=r},emit(e,r){SOCKFS.callbacks[e]?.(r);var E=e==="error"?r[0]:r,M={message:65,open:4,connection:65,close:17,error:8}[e];M&&FS.getStream(E)?.node.notifyListeners(M)},mount(e){return FS.createNode(null,"/",16895,0)},createSocket(e,r,E){if(e!=2)throw new FS.ErrnoError(5);if(r&=-526337,r!=1&&r!=2)throw new FS.ErrnoError(28);var M=r==1;if(M&&E&&E!=6)throw new FS.ErrnoError(66);var C={family:e,type:r,protocol:E,server:null,error:null,peers:{},pending:[],recv_queue:[],sock_ops:SOCKFS.websocket_sock_ops},$n=SOCKFS.nextname(),qn=FS.createNode(SOCKFS.root,$n,49152,0);qn.sock=C;var jn=FS.createStream({path:$n,node:qn,flags:2,seekable:!1,stream_ops:SOCKFS.stream_ops});return C.stream=jn,C},getSocket(e){var r=FS.getStream(e);return!r||!FS.isSocket(r.node.mode)?null:r.node.sock},stream_ops:{getattr(e){var r=e.node;return{dev:1,ino:r.id,mode:49663,nlink:1,uid:0,gid:0,rdev:0,size:0,atime:new Date(0),mtime:new Date(0),ctime:new Date(0),blksize:4096,blocks:0}},poll(e){var r=e.node.sock;return r.sock_ops.poll(r)},ioctl(e,r,E){var M=e.node.sock;return M.sock_ops.ioctl(M,r,E)},read(e,r,E,M,C){var $n=e.node.sock,qn=$n.sock_ops.recvmsg($n,M);return qn?(r.set(qn.buffer,E),qn.buffer.length):0},write(e,r,E,M,C){var $n=e.node.sock;return $n.sock_ops.sendmsg($n,r,E,M)},close(e){var r=e.node.sock;r.sock_ops.close(r)}},nextname(){return SOCKFS.nextname.current||(SOCKFS.nextname.current=0),`socket[${SOCKFS.nextname.current++}]`},websocket_sock_ops:{createPeer(e,r,E){var M;if(typeof r=="object"&&(M=r,r=null,E=null),M)if(M._socket)r=M._socket.remoteAddress,E=M._socket.remotePort;else{var C=/ws[s]?:\/\/([^:]+):(\d+)/.exec(M.url);if(!C)throw new Error("WebSocket URL must be in the format ws(s)://address:port");r=C[1],E=parseInt(C[2],10)}else try{var $n="ws://".replace("#","//"),qn="binary",jn=void 0;if($n==="ws://"||$n==="wss://"){var Wn=r.split("/");$n=$n+Wn[0]+":"+E+"/"+Wn.slice(1).join("/")}qn!=="null"&&(qn=qn.replace(/^ +| +$/g,"").split(/ *, */),jn=qn);var Yn;ENVIRONMENT_IS_NODE?Yn=require("ws"):Yn=WebSocket,M=new Yn($n,jn),M.binaryType="arraybuffer"}catch{throw new FS.ErrnoError(23)}var Xn={addr:r,port:E,socket:M,msg_send_queue:[]};return SOCKFS.websocket_sock_ops.addPeer(e,Xn),SOCKFS.websocket_sock_ops.handlePeerEvents(e,Xn),e.type===2&&typeof e.sport<"u"&&Xn.msg_send_queue.push(new Uint8Array([255,255,255,255,112,111,114,116,(e.sport&65280)>>8,e.sport&255])),Xn},getPeer(e,r,E){return e.peers[r+":"+E]},addPeer(e,r){e.peers[r.addr+":"+r.port]=r},removePeer(e,r){delete e.peers[r.addr+":"+r.port]},handlePeerEvents(e,r){var E=!0;function M(){e.connecting=!1,SOCKFS.emit("open",e.stream.fd);try{for(var $n=r.msg_send_queue.shift();$n;)r.socket.send($n),$n=r.msg_send_queue.shift()}catch{r.socket.close()}}function C($n){if(typeof $n=="string"){var qn=new TextEncoder;$n=qn.encode($n)}else{if($n.byteLength==0)return;$n=new Uint8Array($n)}var jn=E;if(E=!1,jn&&$n.length===10&&$n[0]===255&&$n[1]===255&&$n[2]===255&&$n[3]===255&&$n[4]===112&&$n[5]===111&&$n[6]===114&&$n[7]===116){var Wn=$n[8]<<8|$n[9];SOCKFS.websocket_sock_ops.removePeer(e,r),r.port=Wn,SOCKFS.websocket_sock_ops.addPeer(e,r);return}e.recv_queue.push({addr:r.addr,port:r.port,data:$n}),SOCKFS.emit("message",e.stream.fd)}if(ENVIRONMENT_IS_NODE){r.socket.on("open",M),r.socket.on("message",($n,qn)=>{qn&&C(new Uint8Array($n).buffer)}),r.socket.on("close",()=>SOCKFS.emit("close",e.stream.fd)),r.socket.on("error",()=>{e.error=14,SOCKFS.emit("error",[e.stream.fd,e.error,"ECONNREFUSED: Connection refused"])});return}r.socket.onopen=M,r.socket.onclose=()=>SOCKFS.emit("close",e.stream.fd),r.socket.onmessage=$n=>C($n.data),r.socket.onerror=()=>{e.error=14,SOCKFS.emit("error",[e.stream.fd,e.error,"ECONNREFUSED: Connection refused"])}},poll(e){if(e.type===1&&(e.server||e.listening))return e.error?8:e.server?e.pending.length?65:0:16;var r=0;e.error&&(r|=8);var E=e.type===1?SOCKFS.websocket_sock_ops.getPeer(e,e.daddr,e.dport):null;return(e.recv_queue.length||!E||E&&E.socket.readyState===E.socket.CLOSING||E&&E.socket.readyState===E.socket.CLOSED)&&(r|=65),(!E||E&&E.socket.readyState===E.socket.OPEN)&&(r|=4),(E&&E.socket.readyState===E.socket.CLOSING||E&&E.socket.readyState===E.socket.CLOSED)&&(e.connecting?r|=4:r|=8208),r},ioctl(e,r,E){switch(r){case 21531:var M=0;return e.recv_queue.length&&(M=e.recv_queue[0].data.length),HEAP32[E>>2]=M,0;case 21537:var C=HEAP32[E>>2];return C?e.stream.flags|=2048:e.stream.flags&=-2049,0;default:return 28}},close(e){if(e.listening=!1,e.server){try{e.server.close()}catch{}e.server=null}for(var r of Object.values(e.peers)){try{r.socket.close()}catch{}SOCKFS.websocket_sock_ops.removePeer(e,r)}return 0},bind(e,r,E){if(typeof e.saddr<"u"||typeof e.sport<"u")throw new FS.ErrnoError(28);if(e.saddr=r,e.sport=E,e.type===2){e.server&&(e.server.close(),e.server=null);try{e.sock_ops.listen(e,0)}catch(M){if(M.name!=="ErrnoError"||M.errno!==138)throw M}}},connect(e,r,E){if(e.server)throw new FS.ErrnoError(138);if(typeof e.daddr<"u"&&typeof e.dport<"u"){var M=SOCKFS.websocket_sock_ops.getPeer(e,e.daddr,e.dport);if(M)throw M.socket.readyState===M.socket.CONNECTING?new FS.ErrnoError(7):new FS.ErrnoError(30)}var C=SOCKFS.websocket_sock_ops.createPeer(e,r,E);e.daddr=C.addr,e.dport=C.port,e.connecting=!0},listen(e,r){if(!ENVIRONMENT_IS_NODE)throw new FS.ErrnoError(138);if(e.server||e.listening)throw new FS.ErrnoError(28);var E=require("ws").Server,M=e.saddr;e.server=new E({host:M,port:e.sport}),e.listening=!0,SOCKFS.emit("listen",e.stream.fd),e.server.on("connection",C=>{if(e.type===1){var $n=SOCKFS.createSocket(e.family,e.type,e.protocol),qn=SOCKFS.websocket_sock_ops.createPeer($n,C);$n.daddr=qn.addr,$n.dport=qn.port,e.pending.push($n),SOCKFS.emit("connection",$n.stream.fd),e.stream.node.notifyListeners(65)}else SOCKFS.websocket_sock_ops.createPeer(e,C),SOCKFS.emit("connection",e.stream.fd)}),e.server.on("close",()=>{SOCKFS.emit("close",e.stream.fd),e.server=null}),e.server.on("error",C=>{if(e.error=C.code&&ERRNO_CODES[C.code]||29,SOCKFS.emit("error",[e.stream.fd,e.error,C.message||C.code||"Server error"]),e.server){try{e.server.close()}catch{}e.server=null}})},accept(e){if(e.error){var r=e.error;throw e.error=null,new FS.ErrnoError(r)}if(!e.server||!e.pending.length)throw new FS.ErrnoError(28);var E=e.pending.shift();return E.stream.flags=e.stream.flags,E},getname(e,r){var E,M;if(r){if(e.daddr===void 0||e.dport===void 0)throw new FS.ErrnoError(53);E=e.daddr,M=e.dport}else E=e.saddr||0,M=e.sport||0;return{addr:E,port:M}},sendmsg(e,r,E,M,C,$n){if(e.type===2){if((C===void 0||$n===void 0)&&(C=e.daddr,$n=e.dport),C===void 0||$n===void 0)throw new FS.ErrnoError(17)}else C=e.daddr,$n=e.dport;var qn=SOCKFS.websocket_sock_ops.getPeer(e,C,$n);if(e.type===1&&(!qn||qn.socket.readyState===qn.socket.CLOSING||qn.socket.readyState===qn.socket.CLOSED))throw new FS.ErrnoError(53);ArrayBuffer.isView(r)&&(E+=r.byteOffset,r=r.buffer);var jn=r.slice(E,E+M);if(!qn||qn.socket.readyState!==qn.socket.OPEN)return e.type===2&&(!qn||qn.socket.readyState===qn.socket.CLOSING||qn.socket.readyState===qn.socket.CLOSED)&&(qn=SOCKFS.websocket_sock_ops.createPeer(e,C,$n)),qn.msg_send_queue.push(jn),M;try{return qn.socket.send(jn),M}catch{throw new FS.ErrnoError(28)}},recvmsg(e,r,E){if(e.type===1&&e.server)throw new FS.ErrnoError(53);var M=E&2,C=e.recv_queue[0];if(!C){if(e.type===1){var $n=SOCKFS.websocket_sock_ops.getPeer(e,e.daddr,e.dport);if(!$n)throw new FS.ErrnoError(53);if($n.socket.readyState===$n.socket.CLOSING||$n.socket.readyState===$n.socket.CLOSED)return null;throw new FS.ErrnoError(6)}throw new FS.ErrnoError(6)}var qn=C.data.byteLength||C.data.length,jn=C.data.byteOffset||0,Wn=C.data.buffer||C.data,Yn=Math.min(r,qn),Xn={buffer:new Uint8Array(Wn,jn,Yn),addr:C.addr,port:C.port};if(M)return Xn;if(e.recv_queue.shift(),e.type===1&&Yn<qn){var Kn=qn-Yn;C.data=new Uint8Array(Wn,jn+Yn,Kn),e.recv_queue.unshift(C)}return Xn}}},getSocketFromFD=e=>{var r=SOCKFS.getSocket(e);if(!r)throw new FS.ErrnoError(8);return r},inetPton4=e=>{for(var r=e.split("."),E=0;E<4;E++){var M=Number(r[E]);if(isNaN(M))return null;r[E]=M}return(r[0]|r[1]<<8|r[2]<<16|r[3]<<24)>>>0},inetPton6=e=>{var r,E,M,C,$n=[];if(!/^((?=.*::)(?!.*::.+::)(::)?([\dA-F]{1,4}:(:|\b)|){5}|([\dA-F]{1,4}:){6})((([\dA-F]{1,4}((?!\3)::|:\b|$))|(?!\2\3)){2}|(((2[0-4]|1\d|[1-9])?\d|25[0-5])\.?\b){4})$/i.test(e))return null;if(e==="::")return[0,0,0,0,0,0,0,0];for(e.startsWith("::")?e=e.replace("::","Z:"):e=e.replace("::",":Z:"),e.indexOf(".")>0?(e=e.replace(new RegExp("[.]","g"),":"),r=e.split(":"),r[r.length-4]=Number(r[r.length-4])+Number(r[r.length-3])*256,r[r.length-3]=Number(r[r.length-2])+Number(r[r.length-1])*256,r=r.slice(0,r.length-2)):r=e.split(":"),M=0,C=0,E=0;E<r.length;E++)if(typeof r[E]=="string")if(r[E]==="Z"){for(C=0;C<8-r.length+1;C++)$n[E+C]=0;M=C-1}else $n[E+M]=_htons(parseInt(r[E],16));else $n[E+M]=r[E];return[$n[1]<<16|$n[0],$n[3]<<16|$n[2],$n[5]<<16|$n[4],$n[7]<<16|$n[6]]},DNS={address_map:{id:1,addrs:{},names:{}},lookup_name(e){var r=inetPton4(e);if(r!==null||(r=inetPton6(e),r!==null))return e;var E;if(DNS.address_map.addrs[e])E=DNS.address_map.addrs[e];else{var M=DNS.address_map.id++;E="172.29."+(M&255)+"."+(M&65280),DNS.address_map.names[E]=e,DNS.address_map.addrs[e]=E}return E},lookup_addr(e){return DNS.address_map.names[e]?DNS.address_map.names[e]:null}},writeSockaddr=(e,r,E,M,C)=>{switch(r){case 2:E=inetPton4(DNS.lookup_name(E)),zeroMemory(e,16),C&&(HEAP32[C>>2]=16),HEAP16[e>>1]=r,HEAP32[e+4>>2]=E,HEAP16[e+2>>1]=_htons(M);break;case 10:E=inetPton6(DNS.lookup_name(E)),zeroMemory(e,28),C&&(HEAP32[C>>2]=28),HEAP32[e>>2]=r,HEAP32[e+8>>2]=E[0],HEAP32[e+12>>2]=E[1],HEAP32[e+16>>2]=E[2],HEAP32[e+20>>2]=E[3],HEAP16[e+2>>1]=_htons(M);break;default:return 5}return 0};function ___syscall_accept4(e,r,E){try{var M=getSocketFromFD(e),C=M.sock_ops.accept(M);return r&&writeSockaddr(r,C.family,C.daddr,C.dport,E),C.stream.fd}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_accept4.sig="iippiii";var inetNtop4=e=>(e&255)+"."+(e>>8&255)+"."+(e>>16&255)+"."+(e>>24&255),inetNtop6=e=>{var r="",E=0,M=0,C=0,$n=0,qn=0,jn=0,Wn=[e[0]&65535,e[0]>>16,e[1]&65535,e[1]>>16,e[2]&65535,e[2]>>16,e[3]&65535,e[3]>>16],Yn=!0,Xn="";for(jn=0;jn<5;jn++)if(Wn[jn]){Yn=!1;break}if(Yn){if(Xn=inetNtop4(Wn[6]|Wn[7]<<16),Wn[5]===-1)return r="::ffff:",r+=Xn,r;if(!Wn[5])return r="::",Xn==="0.0.0.0"&&(Xn=""),Xn==="0.0.0.1"&&(Xn="1"),r+=Xn,r}for(E=0;E<8;E++)Wn[E]||(E-C>1&&(qn=0),C=E,qn++),qn>M&&(M=qn,$n=E-M+1);for(E=0;E<8;E++){if(M>1&&!Wn[E]&&E>=$n&&E<$n+M){E===$n&&(r+=":",$n||(r+=":"));continue}r+=Number(_ntohs(Wn[E]&65535)).toString(16),r+=E<7?":":""}return r},readSockaddr=(e,r)=>{var E=HEAP16[e>>1],M=_ntohs(HEAPU16[e+2>>1]),C;switch(E){case 2:if(r!==16)return{errno:28};C=HEAP32[e+4>>2],C=inetNtop4(C);break;case 10:if(r!==28)return{errno:28};C=[HEAP32[e+8>>2],HEAP32[e+12>>2],HEAP32[e+16>>2],HEAP32[e+20>>2]],C=inetNtop6(C);break;default:return{errno:5}}return{family:E,addr:C,port:M}},getSocketAddress=(e,r)=>{var E=readSockaddr(e,r);if(E.errno)throw new FS.ErrnoError(E.errno);return E.addr=DNS.lookup_addr(E.addr)||E.addr,E};function ___syscall_bind(e,r,E){try{var M=getSocketFromFD(e),C=getSocketAddress(r,E);return M.sock_ops.bind(M,C.addr,C.port),0}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_bind.sig="iipiiii";var SYSCALLS={currentUmask:18,calculateAt(e,r,E=!1){if(PATH.isAbs(r))return r;var M;if(e===-100)M=FS.cwd();else{var C=SYSCALLS.getStreamFromFD(e);M=C.path}if(r.length==0){if(!E)throw new FS.ErrnoError(44);return M}return M+"/"+r},writeStat(e,r){HEAPU32[e>>2]=r.dev,HEAPU32[e+4>>2]=r.mode,HEAPU32[e+8>>2]=r.nlink,HEAPU32[e+12>>2]=r.uid,HEAPU32[e+16>>2]=r.gid,HEAPU32[e+20>>2]=r.rdev,HEAP64[e+24>>3]=BigInt(r.size),HEAP32[e+32>>2]=4096,HEAP32[e+36>>2]=r.blocks;var E=r.atime.getTime(),M=r.mtime.getTime(),C=r.ctime.getTime();return HEAP64[e+40>>3]=BigInt(Math.floor(E/1e3)),HEAPU32[e+48>>2]=E%1e3*1e3*1e3,HEAP64[e+56>>3]=BigInt(Math.floor(M/1e3)),HEAPU32[e+64>>2]=M%1e3*1e3*1e3,HEAP64[e+72>>3]=BigInt(Math.floor(C/1e3)),HEAPU32[e+80>>2]=C%1e3*1e3*1e3,HEAP64[e+88>>3]=BigInt(r.ino),0},writeStatFs(e,r){HEAPU32[e+4>>2]=r.bsize,HEAPU32[e+60>>2]=r.bsize,HEAP64[e+8>>3]=BigInt(r.blocks),HEAP64[e+16>>3]=BigInt(r.bfree),HEAP64[e+24>>3]=BigInt(r.bavail),HEAP64[e+32>>3]=BigInt(r.files),HEAP64[e+40>>3]=BigInt(r.ffree),HEAPU32[e+48>>2]=r.fsid,HEAPU32[e+64>>2]=r.flags,HEAPU32[e+56>>2]=r.namelen},doMsync(e,r,E,M,C){if(!FS.isFile(r.node.mode))throw new FS.ErrnoError(43);if(M&2)return 0;var $n=HEAPU8.subarray(e,e+E);FS.msync(r,$n,C,E,M)},getStreamFromFD(e){var r=FS.getStreamChecked(e);return r},varargs:void 0,getStr(e){var r=UTF8ToString(e);return r}};function ___syscall_chdir(e){try{return e=SYSCALLS.getStr(e),FS.chdir(e),0}catch(r){if(typeof FS>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}___syscall_chdir.sig="ip";function ___syscall_chmod(e,r){try{return e=SYSCALLS.getStr(e),FS.chmod(e,r),0}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_chmod.sig="ipi";function ___syscall_connect(e,r,E){try{var M=getSocketFromFD(e),C=getSocketAddress(r,E);return M.sock_ops.connect(M,C.addr,C.port),0}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_connect.sig="iipiiii";function ___syscall_dup(e){try{var r=SYSCALLS.getStreamFromFD(e);return FS.dupStream(r).fd}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_dup.sig="ii";function ___syscall_dup3(e,r,E){try{if(e===r||E&-524289)return-28;var M=SYSCALLS.getStreamFromFD(e);if(r<0||r>=FS.MAX_OPEN_FDS)return-8;var C=FS.getStream(r);C&&FS.close(C);var $n=FS.dupStream(M,r);return E&524288&&($n.flags|=524288),$n.fd}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_dup3.sig="iiii";function ___syscall_faccessat(e,r,E){try{if(r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),E&-8)return-28;var M=FS.lookupPath(r,{follow:!0}),C=M.node;if(!C)return-44;var $n="";return E&4&&($n+="r"),E&2&&($n+="w"),E&1&&($n+="x"),$n&&FS.nodePermissions(C,$n)?-2:0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_faccessat.sig="iipii";var INT53_MAX=9007199254740992,INT53_MIN=-9007199254740992,bigintToI53Checked=e=>e<INT53_MIN||e>INT53_MAX?NaN:Number(e);function ___syscall_fadvise64(e,r,E){try{return SYSCALLS.getStreamFromFD(e).seekable?0:-70}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_fadvise64.sig="iijji";function ___syscall_fallocate(e,r,E,M){E=bigintToI53Checked(E),M=bigintToI53Checked(M);try{if(isNaN(E)||isNaN(M))return-22;if(r!=0)return-138;if(E<0||M<0)return-28;if(!SYSCALLS.getStreamFromFD(e).seekable)return-70;var C=FS.fstat(e).size,$n=E+M;return $n>C&&FS.ftruncate(e,$n),0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_fallocate.sig="iiijj";function ___syscall_fchmod(e,r){try{return FS.fchmod(e,r),0}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_fchmod.sig="iii";function ___syscall_fchmodat2(e,r,E,M){try{var C=M&256;return r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),FS.chmod(r,E,C),0}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_fchmodat2.sig="iipii";function ___syscall_fchown32(e,r,E){try{return FS.fchown(e,r,E),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_fchown32.sig="iiii";function ___syscall_fchownat(e,r,E,M,C){try{r=SYSCALLS.getStr(r);var $n=C&256;return C&=-257,r=SYSCALLS.calculateAt(e,r),($n?FS.lchown:FS.chown)(r,E,M),0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_fchownat.sig="iipiii";var syscallGetVarargI=()=>{var e=HEAP32[+SYSCALLS.varargs>>2];return SYSCALLS.varargs+=4,e},syscallGetVarargP=syscallGetVarargI;function ___syscall_fcntl64(e,r,E){SYSCALLS.varargs=E;try{var M=SYSCALLS.getStreamFromFD(e);switch(r){case 0:var C=syscallGetVarargI();if(C<0)return-28;for(;FS.streams[C];)C++;var $n;return $n=FS.dupStream(M,C),$n.fd;case 1:case 2:return 0;case 3:return M.flags;case 4:return C=syscallGetVarargI(),M.flags=M.flags&-289793|C&289792,0;case 12:return C=syscallGetVarargP(),HEAP16[C+0>>1]=2,0;case 13:case 14:return 0}return-28}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_fcntl64.sig="iiip";function ___syscall_fdatasync(e){try{return SYSCALLS.getStreamFromFD(e),0}catch(r){if(typeof FS>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}___syscall_fdatasync.sig="ii";function ___syscall_fstat64(e,r){try{return SYSCALLS.writeStat(r,FS.fstat(e))}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_fstat64.sig="iip";function ___syscall_ftruncate64(e,r){r=bigintToI53Checked(r);try{return isNaN(r)?-22:(FS.ftruncate(e,r),0)}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_ftruncate64.sig="iij";function ___syscall_getcwd(e,r){try{if(!r)return-28;var E=FS.cwd(),M=lengthBytesUTF8(E)+1;return r<M?-68:(stringToUTF8(E,e,r),M)}catch(C){if(typeof FS>"u"||C.name!=="ErrnoError")throw C;return-C.errno}}___syscall_getcwd.sig="ipp";function ___syscall_getdents64(e,r,E){try{var M=SYSCALLS.getStreamFromFD(e);M.getdents||(M.getdents=FS.readdir(M.path));for(var C=0,$n=FS.llseek(M,0,1),qn=Math.floor($n/280),jn=Math.min(M.getdents.length,qn+Math.floor(E/280)),Wn=qn;Wn<jn;Wn++){var Yn,Xn,Kn=M.getdents[Wn];if(Kn===".")Yn=M.node.id,Xn=4;else if(Kn===".."){var ei=FS.lookupPath(M.path,{parent:!0});Yn=ei.node.id,Xn=4}else{var Jn;try{Jn=FS.lookupNode(M.node,Kn)}catch(ii){if(ii?.errno===28)continue;throw ii}Yn=Jn.id,Xn=FS.isChrdev(Jn.mode)?2:FS.isDir(Jn.mode)?4:FS.isLink(Jn.mode)?10:8}HEAP64[r+C>>3]=BigInt(Yn),HEAP64[r+C+8>>3]=BigInt((Wn+1)*280),HEAP16[r+C+16>>1]=280,HEAP8[r+C+18]=Xn,stringToUTF8(Kn,r+C+19,256),C+=280}return FS.llseek(M,Wn*280,0),C}catch(ii){if(typeof FS>"u"||ii.name!=="ErrnoError")throw ii;return-ii.errno}}___syscall_getdents64.sig="iipp";var ___syscall_getegid32=()=>0;___syscall_getegid32.sig="i";var ___syscall_geteuid32=()=>0;___syscall_geteuid32.sig="i";var ___syscall_getgid32=()=>0;___syscall_getgid32.sig="i";var ___syscall_getuid32=()=>0;___syscall_getuid32.sig="i";function ___syscall_ioctl(e,r,E){SYSCALLS.varargs=E;try{var M=SYSCALLS.getStreamFromFD(e);switch(r){case 21509:return M.tty?0:-59;case 21505:if(!M.tty)return-59;if(M.tty.ops.ioctl_tcgets){var C=M.tty.ops.ioctl_tcgets(M),$n=syscallGetVarargP();HEAP32[$n>>2]=C.c_iflag||0,HEAP32[$n+4>>2]=C.c_oflag||0,HEAP32[$n+8>>2]=C.c_cflag||0,HEAP32[$n+12>>2]=C.c_lflag||0;for(var qn=0;qn<32;qn++)HEAP8[$n+qn+17]=C.c_cc[qn]||0;return 0}return 0;case 21510:case 21511:case 21512:return M.tty?0:-59;case 21506:case 21507:case 21508:if(!M.tty)return-59;if(M.tty.ops.ioctl_tcsets){$n=syscallGetVarargP();var jn=HEAP32[$n>>2],Wn=HEAP32[$n+4>>2],Yn=HEAP32[$n+8>>2],Xn=HEAP32[$n+12>>2],Kn=[];for(qn=0;qn<32;qn++)Kn.push(HEAP8[$n+qn+17]);return M.tty.ops.ioctl_tcsets(M.tty,r,{c_iflag:jn,c_oflag:Wn,c_cflag:Yn,c_lflag:Xn,c_cc:Kn})}return 0;case 21519:return M.tty?($n=syscallGetVarargP(),HEAP32[$n>>2]=0,0):-59;case 21520:return M.tty?-28:-59;case 21537:case 21531:return $n=syscallGetVarargP(),FS.ioctl(M,r,$n);case 21523:if(!M.tty)return-59;if(M.tty.ops.ioctl_tiocgwinsz){var ei=M.tty.ops.ioctl_tiocgwinsz(M.tty);$n=syscallGetVarargP(),HEAP16[$n>>1]=ei[0],HEAP16[$n+2>>1]=ei[1]}return 0;case 21524:return M.tty?0:-59;case 21515:return M.tty?0:-59;default:return-28}}catch(Jn){if(typeof FS>"u"||Jn.name!=="ErrnoError")throw Jn;return-Jn.errno}}___syscall_ioctl.sig="iiip";function ___syscall_linkat(e,r,E,M,C){try{return r=SYSCALLS.getStr(r),M=SYSCALLS.getStr(M),r=SYSCALLS.calculateAt(e,r),M=SYSCALLS.calculateAt(E,M),FS.link(r,M,C),0}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_linkat.sig="iipipi";function ___syscall_listen(e,r){try{var E=getSocketFromFD(e);return E.sock_ops.listen(E,r),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_listen.sig="iiiiiii";function ___syscall_lstat64(e,r){try{return e=SYSCALLS.getStr(e),SYSCALLS.writeStat(r,FS.lstat(e))}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_lstat64.sig="ipp";function ___syscall_mkdirat(e,r,E){try{return r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),E&=~SYSCALLS.currentUmask,FS.mkdir(r,E),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_mkdirat.sig="iipi";function ___syscall_newfstatat(e,r,E,M){try{r=SYSCALLS.getStr(r);var C=M&256,$n=M&4096;return M&=-6401,r=SYSCALLS.calculateAt(e,r,$n),SYSCALLS.writeStat(E,C?FS.lstat(r):FS.stat(r))}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return-qn.errno}}___syscall_newfstatat.sig="iippi";function ___syscall_openat(e,r,E,M){SYSCALLS.varargs=M;try{r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r);var C=M?syscallGetVarargI():0;return E&64&&(C&=~SYSCALLS.currentUmask),FS.open(r,E,C).fd}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return-$n.errno}}___syscall_openat.sig="iipip";var PIPEFS={BUCKET_BUFFER_SIZE:8192,mount(e){return FS.createNode(null,"/",16895,0)},createPipe(){var e={buckets:[],writerCount:1,writeClosed:!1,readerCount:1,readClosed:!1,timestamp:new Date};e.buckets.push({buffer:new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),offset:0,roffset:0});var r=PIPEFS.nextname(),E=PIPEFS.nextname(),M=FS.createNode(PIPEFS.root,r,4096,0),C=FS.createNode(PIPEFS.root,E,4096,0);M.pipe=e,C.pipe=e,e.readNode=M,e.writeNode=C;var $n=FS.createStream({path:r,node:M,flags:0,seekable:!1,stream_ops:PIPEFS.stream_ops});M.stream=$n;var qn=FS.createStream({path:E,node:C,flags:1,seekable:!1,stream_ops:PIPEFS.stream_ops});return C.stream=qn,{readable_fd:$n.fd,writable_fd:qn.fd}},stream_ops:{getattr(e){var r=e.node,E=r.pipe.timestamp;return{dev:14,ino:r.id,mode:4480,nlink:1,uid:0,gid:0,rdev:0,size:0,atime:E,mtime:E,ctime:E,blksize:4096,blocks:0}},poll(e){var r=e.node.pipe;if((e.flags&2097155)===1){var E=260;return r.readClosed&&(E|=8),E}E=0;for(var M of r.buckets)if(M.offset-M.roffset>0){E=65;break}return r.writeClosed&&(E|=17),E},dup(e){var r=e.node.pipe;(e.flags&2097155)===1?r.writerCount++:r.readerCount++},ioctl(e,r,E){if(r==21531){var M=e.node.pipe,C=0;for(var $n of M.buckets)C+=$n.offset-$n.roffset;return HEAP32[E>>2]=C,0}return 28},fsync(e){return 28},read(e,r,E,M,C){var $n=e.node.pipe,qn=0;for(var jn of $n.buckets)qn+=jn.offset-jn.roffset;var Wn=r.subarray(E,E+M);if(M<=0)return 0;if(qn==0)throw new FS.ErrnoError(6);var Yn=Math.min(qn,M),Xn=Yn,Kn=0;for(var jn of $n.buckets){var ei=jn.offset-jn.roffset;if(Yn<=ei){var Jn=jn.buffer.subarray(jn.roffset,jn.offset);Yn<ei?(Jn=Jn.subarray(0,Yn),jn.roffset+=Yn):Kn++,Wn.set(Jn);break}else Jn=jn.buffer.subarray(jn.roffset,jn.offset),Wn.set(Jn),Wn=Wn.subarray(Jn.byteLength),Yn-=Jn.byteLength,Kn++}return Kn&&Kn==$n.buckets.length&&(Kn--,$n.buckets[Kn].offset=0,$n.buckets[Kn].roffset=0),$n.buckets.splice(0,Kn),Xn},write(e,r,E,M,C){var $n=e.node.pipe,qn=r.subarray(E,E+M),jn=qn.byteLength;if(jn<=0)return 0;var Wn=null;$n.buckets.length==0?(Wn={buffer:new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),offset:0,roffset:0},$n.buckets.push(Wn)):Wn=$n.buckets[$n.buckets.length-1];var Yn=PIPEFS.BUCKET_BUFFER_SIZE-Wn.offset;if(Yn>=jn)return Wn.buffer.set(qn,Wn.offset),Wn.offset+=jn,$n.readNode.notifyListeners(65),jn;Yn>0&&(Wn.buffer.set(qn.subarray(0,Yn),Wn.offset),Wn.offset+=Yn,qn=qn.subarray(Yn,qn.byteLength));for(var Xn=qn.byteLength/PIPEFS.BUCKET_BUFFER_SIZE|0,Kn=qn.byteLength%PIPEFS.BUCKET_BUFFER_SIZE,ei=0;ei<Xn;ei++){var Jn={buffer:new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),offset:PIPEFS.BUCKET_BUFFER_SIZE,roffset:0};$n.buckets.push(Jn),Jn.buffer.set(qn.subarray(0,PIPEFS.BUCKET_BUFFER_SIZE)),qn=qn.subarray(PIPEFS.BUCKET_BUFFER_SIZE,qn.byteLength)}return Kn>0&&(Jn={buffer:new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),offset:qn.byteLength,roffset:0},$n.buckets.push(Jn),Jn.buffer.set(qn)),$n.readNode.notifyListeners(65),jn},close(e){var r=e.node.pipe;(e.flags&2097155)===1?--r.writerCount||(r.writeClosed=!0,r.readNode.notifyListeners(81)):--r.readerCount||(r.readClosed=!0,r.writeNode.notifyListeners(268)),!r.readerCount&&!r.writerCount&&(r.buckets=null)}},nextname(){return PIPEFS.nextname.current||(PIPEFS.nextname.current=0),"pipe["+PIPEFS.nextname.current+++"]"}};function ___syscall_pipe2(e,r){try{if(e==0)throw new FS.ErrnoError(21);if(r&-526337)throw new FS.ErrnoError(138);var E=PIPEFS.createPipe();return r&2048&&(FS.getStream(E.readable_fd).flags|=2048,FS.getStream(E.writable_fd).flags|=2048),HEAP32[e>>2]=E.readable_fd,HEAP32[e+4>>2]=E.writable_fd,0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_pipe2.sig="ipi";var pollOne=(e,r)=>{var E=FS.getStream(e);if(!E)return 32;var M=E.stream_ops?.poll?.(E)??5;return M&(56|r)},doPollSync=(e,r)=>{for(var E=0,M=0,C=e;M<r;M++,C+=8){var $n=pollOne(HEAP32[C>>2],HEAP16[C+4>>1]);$n&&E++,HEAP16[C+6>>1]=$n}return E};function ___syscall_poll(e,r){try{var E=doPollSync(e,r);return E}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_poll.sig="ipii";function ___syscall_readlinkat(e,r,E,M){try{if(r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),M<=0)return-28;var C=FS.readlink(r),$n=Math.min(M,lengthBytesUTF8(C)),qn=HEAP8[E+$n];return stringToUTF8(C,E,M+1),HEAP8[E+$n]=qn,$n}catch(jn){if(typeof FS>"u"||jn.name!=="ErrnoError")throw jn;return-jn.errno}}___syscall_readlinkat.sig="iippp";function ___syscall_recvfrom(e,r,E,M,C,$n){try{var qn=getSocketFromFD(e),jn=qn.sock_ops.recvmsg(qn,E,M);return jn?(C&&writeSockaddr(C,qn.family,jn.addr,jn.port,$n),HEAPU8.set(jn.buffer,r),jn.buffer.byteLength):0}catch(Wn){if(typeof FS>"u"||Wn.name!=="ErrnoError")throw Wn;return-Wn.errno}}___syscall_recvfrom.sig="iippipp";function ___syscall_renameat(e,r,E,M){try{return r=SYSCALLS.getStr(r),M=SYSCALLS.getStr(M),r=SYSCALLS.calculateAt(e,r),M=SYSCALLS.calculateAt(E,M),FS.rename(r,M),0}catch(C){if(typeof FS>"u"||C.name!=="ErrnoError")throw C;return-C.errno}}___syscall_renameat.sig="iipip";function ___syscall_rmdir(e){try{return e=SYSCALLS.getStr(e),FS.rmdir(e),0}catch(r){if(typeof FS>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}___syscall_rmdir.sig="ip";function ___syscall_sendto(e,r,E,M,C,$n){try{var qn=getSocketFromFD(e);if(!C)return FS.write(qn.stream,HEAP8,r,E);var jn=getSocketAddress(C,$n);return qn.sock_ops.sendmsg(qn,HEAP8,r,E,jn.addr,jn.port)}catch(Wn){if(typeof FS>"u"||Wn.name!=="ErrnoError")throw Wn;return-Wn.errno}}___syscall_sendto.sig="iippipi";function ___syscall_socket(e,r,E){try{var M=SOCKFS.createSocket(e,r,E);return M.stream.fd}catch(C){if(typeof FS>"u"||C.name!=="ErrnoError")throw C;return-C.errno}}___syscall_socket.sig="iiiiiii";function ___syscall_stat64(e,r){try{return e=SYSCALLS.getStr(e),SYSCALLS.writeStat(r,FS.stat(e))}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_stat64.sig="ipp";function ___syscall_statfs64(e,r,E){try{return SYSCALLS.writeStatFs(E,FS.statfs(SYSCALLS.getStr(e))),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_statfs64.sig="ippp";function ___syscall_symlinkat(e,r,E){try{return e=SYSCALLS.getStr(e),E=SYSCALLS.getStr(E),E=SYSCALLS.calculateAt(r,E),FS.symlink(e,E),0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_symlinkat.sig="ipip";function ___syscall_truncate64(e,r){r=bigintToI53Checked(r);try{return isNaN(r)?-22:(e=SYSCALLS.getStr(e),FS.truncate(e,r),0)}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_truncate64.sig="ipj";function ___syscall_umask(e){try{var r=SYSCALLS.currentUmask;return SYSCALLS.currentUmask=e,r}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return-E.errno}}___syscall_umask.sig="ii";function ___syscall_unlinkat(e,r,E){try{if(r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r),!E)FS.unlink(r);else if(E===512)FS.rmdir(r);else return-28;return 0}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}___syscall_unlinkat.sig="iipi";var readI53FromI64=e=>HEAPU32[e>>2]+HEAP32[e+4>>2]*4294967296;function ___syscall_utimensat(e,r,E,M){try{var C=M&256;r=SYSCALLS.getStr(r),r=SYSCALLS.calculateAt(e,r,!0);var $n,qn,jn=Date.now();if(!E)$n=jn,qn=jn;else{let Yn=function(Xn){var Kn=HEAP32[Xn+8>>2];if(Kn==1073741823)return jn;if(Kn==1073741822)return null;var ei=readI53FromI64(Xn);return ei*1e3+Math.floor(Kn/1e6)};var Wn=Yn;$n=Yn(E),qn=Yn(E+16)}return(qn??$n)!==null&&FS.utime(r,$n,qn,C),0}catch(Yn){if(typeof FS>"u"||Yn.name!=="ErrnoError")throw Yn;return-Yn.errno}}___syscall_utimensat.sig="iippi";var __abort_js=()=>abort("");__abort_js.sig="v";var dlSetError=e=>{var r=stackSave(),E=stringToUTF8OnStack(e);___dl_seterr(E,0),stackRestore(r)},dlopenInternal=(e,r)=>{var E=UTF8ToString(e+36),M=HEAP32[e+4>>2];E=PATH.normalize(E);var C=!!(M&256),$n=C?null:{},qn={global:C,nodelete:!!(M&4096),loadAsync:r.loadAsync};if(r.loadAsync)return loadDynamicLibrary(E,qn,$n,e);try{return loadDynamicLibrary(E,qn,$n,e)}catch(jn){return dlSetError(`could not load dynamic lib: ${E}
${jn}`),0}},__dlopen_js=e=>dlopenInternal(e,{loadAsync:!1});__dlopen_js.sig="pp";var __dlsym_js=(e,r,E)=>{r=UTF8ToString(r);var M,C,$n=LDSO.loadedLibsByHandle[e];if(C=Object.keys($n.exports).indexOf(r),C==-1||$n.exports[r].stub)return dlSetError(`Tried to lookup unknown symbol "${r}" in dynamic lib: ${$n.name}`),0;if(M=$n.exports[r],typeof M=="function"){var qn=getFunctionAddress(M);qn?M=qn:(M=addFunction(M,M.sig),HEAPU32[E>>2]=C)}return M};__dlsym_js.sig="pppp";var runtimeKeepaliveCounter=0,__emscripten_runtime_keepalive_clear=()=>{noExitRuntime=!1,runtimeKeepaliveCounter=0};__emscripten_runtime_keepalive_clear.sig="v";var __emscripten_throw_longjmp=()=>{throw new EmscriptenSjLj};__emscripten_throw_longjmp.sig="v";function __gmtime_js(e,r){e=bigintToI53Checked(e);var E=new Date(e*1e3);if(isNaN(E.getTime()))return 1;HEAP32[r>>2]=E.getUTCSeconds(),HEAP32[r+4>>2]=E.getUTCMinutes(),HEAP32[r+8>>2]=E.getUTCHours(),HEAP32[r+12>>2]=E.getUTCDate(),HEAP32[r+16>>2]=E.getUTCMonth(),HEAP32[r+20>>2]=E.getUTCFullYear()-1900,HEAP32[r+24>>2]=E.getUTCDay();var M=Date.UTC(E.getUTCFullYear(),0,1,0,0,0,0),C=(E.getTime()-M)/864e5|0;return HEAP32[r+28>>2]=C,0}__gmtime_js.sig="ijp";var isLeapYear=e=>e%4===0&&(e%100!==0||e%400===0),MONTH_DAYS_LEAP_CUMULATIVE=[0,31,60,91,121,152,182,213,244,274,305,335],MONTH_DAYS_REGULAR_CUMULATIVE=[0,31,59,90,120,151,181,212,243,273,304,334],ydayFromDate=e=>{var r=isLeapYear(e.getFullYear()),E=r?MONTH_DAYS_LEAP_CUMULATIVE:MONTH_DAYS_REGULAR_CUMULATIVE,M=E[e.getMonth()]+e.getDate()-1;return M};function __localtime_js(e,r){e=bigintToI53Checked(e);var E=new Date(e*1e3);if(isNaN(E.getTime()))return 1;HEAP32[r>>2]=E.getSeconds(),HEAP32[r+4>>2]=E.getMinutes(),HEAP32[r+8>>2]=E.getHours(),HEAP32[r+12>>2]=E.getDate(),HEAP32[r+16>>2]=E.getMonth(),HEAP32[r+20>>2]=E.getFullYear()-1900,HEAP32[r+24>>2]=E.getDay();var M=ydayFromDate(E)|0;HEAP32[r+28>>2]=M,HEAP32[r+36>>2]=-E.getTimezoneOffset()*60;var C=new Date(E.getFullYear(),0,1),$n=new Date(E.getFullYear(),6,1).getTimezoneOffset(),qn=C.getTimezoneOffset(),jn=($n!=qn&&E.getTimezoneOffset()==Math.min(qn,$n))|0;return HEAP32[r+32>>2]=jn,0}__localtime_js.sig="ijp";function __mmap_js(e,r,E,M,C,$n,qn){C=bigintToI53Checked(C);try{var jn=SYSCALLS.getStreamFromFD(M),Wn=FS.mmap(jn,e,C,r,E),Yn=Wn.ptr;return HEAP32[$n>>2]=Wn.allocated,HEAPU32[qn>>2]=Yn,0}catch(Xn){if(typeof FS>"u"||Xn.name!=="ErrnoError")throw Xn;return-Xn.errno}}__mmap_js.sig="ipiiijpp";function __munmap_js(e,r,E,M,C,$n){$n=bigintToI53Checked($n);try{var qn=SYSCALLS.getStreamFromFD(C);E&2&&SYSCALLS.doMsync(e,qn,r,M,$n)}catch(jn){if(typeof FS>"u"||jn.name!=="ErrnoError")throw jn;return-jn.errno}}__munmap_js.sig="ippiiij";var timers={},clearTimers=()=>{for(var e of Object.values(timers))clearTimeout(e.id)},handleException=e=>{if(e instanceof ExitStatus||e=="unwind")return EXITSTATUS;quit_(1,e)},keepRuntimeAlive=()=>noExitRuntime||runtimeKeepaliveCounter>0,_proc_exit=e=>{EXITSTATUS=e,keepRuntimeAlive()||(ABORT=!0),quit_(e,new ExitStatus(e))};_proc_exit.sig="vi";var exitJS=e=>{EXITSTATUS=e,keepRuntimeAlive()||exitRuntime(),_proc_exit(e)},_exit=exitJS;_exit.sig="vi";var maybeExit=()=>{if(!runtimeExited&&!keepRuntimeAlive())try{_exit(EXITSTATUS)}catch(e){handleException(e)}},callUserCallback=(e,...r)=>{if(!(runtimeExited||ABORT))try{return e(...r)}catch(E){handleException(E)}finally{maybeExit()}},_emscripten_get_now=()=>performance.now();_emscripten_get_now.sig="d";var __setitimer_js=(e,r)=>{if(timers[e]&&(clearTimeout(timers[e].id),delete timers[e]),!r)return 0;var E=setTimeout(()=>{delete timers[e],callUserCallback(__emscripten_timeout,e,_emscripten_get_now())},r);return timers[e]={id:E,timeout_ms:r},0};__setitimer_js.sig="iid";var __tzset_js=(e,r,E,M)=>{var C=new Date().getFullYear(),$n=new Date(C,0,1),qn=new Date(C,6,1),jn=$n.getTimezoneOffset(),Wn=qn.getTimezoneOffset(),Yn=Math.max(jn,Wn);HEAPU32[e>>2]=Yn*60,HEAP32[r>>2]=+(jn!=Wn);var Xn=Jn=>{var ii=Jn>=0?"-":"+",oi=Math.abs(Jn),ri=String(Math.floor(oi/60)).padStart(2,"0"),ni=String(oi%60).padStart(2,"0");return`UTC${ii}${ri}${ni}`},Kn=Xn(jn),ei=Xn(Wn);Wn<jn?(stringToUTF8(Kn,E,17),stringToUTF8(ei,M,17)):(stringToUTF8(Kn,M,17),stringToUTF8(ei,E,17))};__tzset_js.sig="vpppp";var _emscripten_date_now=()=>Date.now();_emscripten_date_now.sig="d";var checkWasiClock=e=>e>=0&&e<=3;function _clock_time_get(e,r,E){if(!checkWasiClock(e))return 28;var M;e===0?M=_emscripten_date_now():M=_emscripten_get_now();var C=Math.round(M*1e6);return HEAP64[E>>3]=BigInt(C),0}_clock_time_get.sig="iijp";var getHeapMax=()=>2147483648,_emscripten_get_heap_max=()=>getHeapMax();_emscripten_get_heap_max.sig="p";var growMemory=e=>{var r=wasmMemory.buffer.byteLength,E=(e-r+65535)/65536|0;try{return wasmMemory.grow(E),updateMemoryViews(),1}catch{}},_emscripten_resize_heap=e=>{var r=HEAPU8.length;e>>>=0;var E=getHeapMax();if(e>E)return!1;for(var M=1;M<=4;M*=2){var C=r*(1+.2/M);C=Math.min(C,e+100663296);var $n=Math.min(E,alignMemory(Math.max(e,C),65536)),qn=growMemory($n);if(qn)return!0}return!1};_emscripten_resize_heap.sig="ip";var ENV={},getExecutableName=()=>thisProgram,getEnvStrings=()=>{if(!getEnvStrings.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:getExecutableName()};for(var E in ENV)ENV[E]===void 0?delete r[E]:r[E]=ENV[E];var M=[];for(var E in r)M.push(`${E}=${r[E]}`);getEnvStrings.strings=M}return getEnvStrings.strings},_environ_get=(e,r)=>{var E=0,M=0;for(var C of getEnvStrings()){var $n=r+E;HEAPU32[e+M>>2]=$n,E+=stringToUTF8(C,$n,1/0)+1,M+=4}return 0};_environ_get.sig="ipp";var _environ_sizes_get=(e,r)=>{var E=getEnvStrings();HEAPU32[e>>2]=E.length;var M=0;for(var C of E)M+=lengthBytesUTF8(C)+1;return HEAPU32[r>>2]=M,0};_environ_sizes_get.sig="ipp";function _fd_close(e){try{var r=SYSCALLS.getStreamFromFD(e);return FS.close(r),0}catch(E){if(typeof FS>"u"||E.name!=="ErrnoError")throw E;return E.errno}}_fd_close.sig="ii";function _fd_fdstat_get(e,r){try{var E=SYSCALLS.getStreamFromFD(e),M=E.tty?2:FS.isDir(E.mode)?3:FS.isLink(E.mode)?7:4;return HEAP8[r]=M,HEAP16[r+2>>1]=0,HEAP64[r+8>>3]=BigInt(0),HEAP64[r+16>>3]=BigInt(0),0}catch(C){if(typeof FS>"u"||C.name!=="ErrnoError")throw C;return C.errno}}_fd_fdstat_get.sig="iip";var doReadv=(e,r,E,M)=>{for(var C=0,$n=0;$n<E;$n++){var qn=HEAPU32[r>>2],jn=HEAPU32[r+4>>2];r+=8;try{var Wn=FS.read(e,HEAP8,qn,jn,M)}catch(Yn){if(C>0&&Yn instanceof FS.ErrnoError&&(Yn.errno==6||Yn.errno==6))break;throw Yn}if(Wn<0)return-1;if(C+=Wn,Wn<jn)break;typeof M<"u"&&(M+=Wn)}return C};function _fd_pread(e,r,E,M,C){M=bigintToI53Checked(M);try{if(isNaN(M))return 22;var $n=SYSCALLS.getStreamFromFD(e),qn=doReadv($n,r,E,M);return HEAPU32[C>>2]=qn,0}catch(jn){if(typeof FS>"u"||jn.name!=="ErrnoError")throw jn;return jn.errno}}_fd_pread.sig="iippjp";var doWritev=(e,r,E,M)=>{if(E==1)return FS.write(e,HEAP8,HEAPU32[r>>2],HEAPU32[r+4>>2],M);for(var C=0,$n=0,qn=r;$n<E;$n++,qn+=8)C+=HEAPU32[qn+4>>2];var jn=new Uint8Array(C),Wn=0;for($n=0;$n<E;$n++,r+=8){var Yn=HEAPU32[r>>2],Xn=HEAPU32[r+4>>2];jn.set(HEAPU8.subarray(Yn,Yn+Xn),Wn),Wn+=Xn}return FS.write(e,jn,0,C,M)};function _fd_pwrite(e,r,E,M,C){M=bigintToI53Checked(M);try{if(isNaN(M))return 22;var $n=SYSCALLS.getStreamFromFD(e),qn=doWritev($n,r,E,M);return HEAPU32[C>>2]=qn,0}catch(jn){if(typeof FS>"u"||jn.name!=="ErrnoError")throw jn;return jn.errno}}_fd_pwrite.sig="iippjp";function _fd_read(e,r,E,M){try{var C=SYSCALLS.getStreamFromFD(e),$n=doReadv(C,r,E);return HEAPU32[M>>2]=$n,0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return qn.errno}}_fd_read.sig="iippp";function _fd_seek(e,r,E,M){r=bigintToI53Checked(r);try{if(isNaN(r))return 22;var C=SYSCALLS.getStreamFromFD(e);return FS.llseek(C,r,E),HEAP64[M>>3]=BigInt(C.position),C.getdents&&!r&&E===0&&(C.getdents=null),0}catch($n){if(typeof FS>"u"||$n.name!=="ErrnoError")throw $n;return $n.errno}}_fd_seek.sig="iijip";function _fd_sync(e){try{var r=SYSCALLS.getStreamFromFD(e),E=r.stream_ops?.fsync?.(r);return E}catch(M){if(typeof FS>"u"||M.name!=="ErrnoError")throw M;return M.errno}}_fd_sync.sig="ii";function _fd_write(e,r,E,M){try{var C=SYSCALLS.getStreamFromFD(e),$n=doWritev(C,r,E);return HEAPU32[M>>2]=$n,0}catch(qn){if(typeof FS>"u"||qn.name!=="ErrnoError")throw qn;return qn.errno}}_fd_write.sig="iippp";var _getaddrinfo=(e,r,E,M)=>{var C=0,$n=0,qn=0,jn=0,Wn=0,Yn=0,Xn;function Kn(ei,Jn,ii,oi,ri,ni){var Zn,ti,ai;return ti=ei===10?28:16,ri=ei===10?inetNtop6(ri):inetNtop4(ri),Zn=_malloc(ti),writeSockaddr(Zn,ei,ri,ni),ai=_malloc(32),HEAP32[ai+4>>2]=ei,HEAP32[ai+8>>2]=Jn,HEAP32[ai+12>>2]=ii,HEAPU32[ai+24>>2]=oi,HEAPU32[ai+20>>2]=Zn,ei===10?HEAP32[ai+16>>2]=28:HEAP32[ai+16>>2]=16,HEAP32[ai+28>>2]=0,ai}if(E&&(qn=HEAP32[E>>2],jn=HEAP32[E+4>>2],Wn=HEAP32[E+8>>2],Yn=HEAP32[E+12>>2]),Wn&&!Yn&&(Yn=Wn===2?17:6),!Wn&&Yn&&(Wn=Yn===17?2:1),Yn||(Yn=6),Wn||(Wn=1),!e&&!r)return-2;if(qn&-1088||E&&HEAP32[E>>2]&2&&!e)return-1;if(qn&32)return-2;if(Wn&&Wn!==1&&Wn!==2)return-7;if(jn!==0&&jn!==2&&jn!==10)return-6;if(r&&(r=UTF8ToString(r),$n=parseInt(r,10),isNaN($n)))return qn&1024?-2:-8;if(!e)return jn===0&&(jn=2),qn&1||(jn===2?C=_htonl(2130706433):C=[0,0,0,_htonl(1)]),Xn=Kn(jn,Wn,Yn,null,C,$n),HEAPU32[M>>2]=Xn,0;if(e=UTF8ToString(e),C=inetPton4(e),C!==null)if(jn===0||jn===2)jn=2;else if(jn===10&&qn&8)C=[0,0,_htonl(65535),C],jn=10;else return-2;else if(C=inetPton6(e),C!==null)if(jn===0||jn===10)jn=10;else return-2;return C!=null?(Xn=Kn(jn,Wn,Yn,e,C,$n),HEAPU32[M>>2]=Xn,0):qn&4?-2:(e=DNS.lookup_name(e),C=inetPton4(e),jn===0?jn=2:jn===10&&(C=[0,0,_htonl(65535),C]),Xn=Kn(jn,Wn,Yn,null,C,$n),HEAPU32[M>>2]=Xn,0)};_getaddrinfo.sig="ipppp";var _getnameinfo=(e,r,E,M,C,$n,qn)=>{var jn=readSockaddr(e,r);if(jn.errno)return-6;var Wn=jn.port,Yn=jn.addr;function Xn(Kn){var ei=!1;if(E&&M){if(Kn)Yn=Kn;else if(qn&8)return-2;var Jn=stringToUTF8(Yn,E,M);Jn+1>=M&&(ei=!0)}return C&&$n&&(Wn=""+Wn,Jn=stringToUTF8(Wn,C,$n),Jn+1>=$n&&(ei=!0)),ei?-12:0}return E&&M&&!(qn&1)?Xn(DNS.lookup_addr(Yn)):Xn(null)};_getnameinfo.sig="ipipipii";var _random_get=(e,r)=>randomFill(HEAPU8.subarray(e,e+r));_random_get.sig="ipp";var stringToNewUTF8=e=>{var r=lengthBytesUTF8(e)+1,E=_malloc(r);return E&&stringToUTF8(e,E,r),E},removeFunction=e=>{functionsInTableMap.delete(getWasmTableEntry(e)),setWasmTableEntry(e,null),freeTableIndexes.push(e)},FS_createPath=(...e)=>FS.createPath(...e),FS_unlink=(...e)=>FS.unlink(...e),FS_createLazyFile=(...e)=>FS.createLazyFile(...e),FS_createDevice=(...e)=>FS.createDevice(...e),setTempRet0=e=>__emscripten_tempret_set(e),_setTempRet0=setTempRet0,getTempRet0=()=>__emscripten_tempret_get(),_getTempRet0=getTempRet0,_emscripten_force_exit=e=>{__emscripten_runtime_keepalive_clear(),_exit(e)};_emscripten_force_exit.sig="vi";var _sched_yield=()=>0;_sched_yield.sig="i";var findMatchingCatch=()=>(setTempRet0(0),0),___cxa_find_matching_catch_2=()=>findMatchingCatch();___cxa_find_matching_catch_2.sig="p";var ___cxa_find_matching_catch_3=e=>findMatchingCatch();___cxa_find_matching_catch_3.sig="pp";class ExceptionInfo{constructor(r){this.excPtr=r,this.ptr=r-24}set_type(r){HEAPU32[this.ptr+4>>2]=r}get_type(){return HEAPU32[this.ptr+4>>2]}set_destructor(r){HEAPU32[this.ptr+8>>2]=r}get_destructor(){return HEAPU32[this.ptr+8>>2]}set_caught(r){r=r?1:0,HEAP8[this.ptr+12]=r}get_caught(){return HEAP8[this.ptr+12]!=0}set_rethrown(r){r=r?1:0,HEAP8[this.ptr+13]=r}get_rethrown(){return HEAP8[this.ptr+13]!=0}init(r,E){this.set_adjusted_ptr(0),this.set_type(r),this.set_destructor(E)}set_adjusted_ptr(r){HEAPU32[this.ptr+16>>2]=r}get_adjusted_ptr(){return HEAPU32[this.ptr+16>>2]}}var uncaughtExceptionCount=0,__Unwind_RaiseException=()=>{abort()},___cxa_throw=(e,r,E)=>{var M=new ExceptionInfo(e);M.init(r,E),uncaughtExceptionCount++,__Unwind_RaiseException()};___cxa_throw.sig="vppp";var exceptionCaught=[],___cxa_rethrow=()=>{exceptionCaught.length||abort("no exception to throw");var e=exceptionCaught.at(-1);e.excPtr,e.set_rethrown(!0),e.set_caught(!1),uncaughtExceptionCount++,__Unwind_RaiseException()};___cxa_rethrow.sig="v";var ___cxa_begin_catch=e=>{var r=new ExceptionInfo(e);return r.get_caught()||(r.set_caught(!0),uncaughtExceptionCount--),r.set_rethrown(!1),exceptionCaught.push(r),___cxa_get_exception_ptr(e)};___cxa_begin_catch.sig="pp";var ___cxa_end_catch=()=>{_setThrew(0,0);var e=exceptionCaught.pop();___cxa_decrement_exception_refcount(e.excPtr)};___cxa_end_catch.sig="v";var ___cxa_uncaught_exceptions=()=>uncaughtExceptionCount;___cxa_uncaught_exceptions.sig="i";var ___cxa_current_primary_exception=()=>{if(!exceptionCaught.length)return 0;var e=exceptionCaught[exceptionCaught.length-1];return ___cxa_increment_exception_refcount(e.excPtr),e.excPtr};___cxa_current_primary_exception.sig="p";var ___cxa_rethrow_primary_exception=e=>{if(e){var r=new ExceptionInfo(e);r.set_rethrown(!0),r.set_caught(!1),uncaughtExceptionCount++,__Unwind_RaiseException()}};___cxa_rethrow_primary_exception.sig="vp";var __Unwind_Resume=()=>{abort()},___resumeException=e=>{__Unwind_Resume()};___resumeException.sig="vp",registerWasmPlugin(),FS.createPreloadedFile=FS_createPreloadedFile,FS.preloadFile=FS_preloadFile,FS.staticInit(),ENVIRONMENT_IS_NODE&&NODEFS.staticInit(),initMemory(),Module.noExitRuntime&&(noExitRuntime=Module.noExitRuntime),Module.print&&(out=Module.print),Module.printErr&&(err=Module.printErr),Module.arguments&&(programArgs=Module.arguments),Module.thisProgram&&(thisProgram=Module.thisProgram);var preInit=Module.preInit;if(preInit)for(typeof preInit=="function"&&(Module.preInit=preInit=[preInit]);preInit.length>0;)preInit.shift()();Module.callMain=callMain,Module.stackSave=stackSave,Module.stackRestore=stackRestore,Module.ENV=ENV,Module.addRunDependency=addRunDependency,Module.removeRunDependency=removeRunDependency,Module.addFunction=addFunction,Module.removeFunction=removeFunction,Module.setValue=setValue,Module.getValue=getValue,Module.UTF8ToString=UTF8ToString,Module.stringToNewUTF8=stringToNewUTF8,Module.stringToUTF8OnStack=stringToUTF8OnStack,Module.FS_preloadFile=FS_preloadFile,Module.FS_unlink=FS_unlink,Module.FS_createPath=FS_createPath,Module.FS_createDevice=FS_createDevice,Module.FS=FS,Module.FS_createDataFile=FS_createDataFile,Module.FS_createLazyFile=FS_createLazyFile,Module.MEMFS=MEMFS,Module.PROXYFS=PROXYFS,Module.NODEFS=NODEFS,Module.IDBFS=IDBFS,Module._exit=_exit,Module._setTempRet0=_setTempRet0,Module._getTempRet0=_getTempRet0,Module._emscripten_force_exit=_emscripten_force_exit,Module._sched_yield=_sched_yield,Module.___cxa_find_matching_catch_2=___cxa_find_matching_catch_2,Module.___cxa_find_matching_catch_3=___cxa_find_matching_catch_3,Module.___cxa_throw=___cxa_throw,Module.___cxa_rethrow=___cxa_rethrow,Module.___cxa_begin_catch=___cxa_begin_catch,Module.___cxa_end_catch=___cxa_end_catch,Module.___cxa_uncaught_exceptions=___cxa_uncaught_exceptions,Module.___cxa_current_primary_exception=___cxa_current_primary_exception,Module.___cxa_rethrow_primary_exception=___cxa_rethrow_primary_exception,Module.___resumeException=___resumeException;var _fflush,_malloc,_calloc,_htons,_htonl,___funcs_on_exit,___dl_seterr,__emscripten_find_dylib,_emscripten_builtin_memalign,_ntohs,__emscripten_timeout,_emscripten_get_sbrk_ptr,_setThrew,__emscripten_tempret_set,__emscripten_tempret_get,__emscripten_stack_restore,__emscripten_stack_alloc,_emscripten_stack_get_current,___cxa_decrement_exception_refcount,___cxa_increment_exception_refcount,___cxa_get_exception_ptr,___heap_base,wasmTable;function assignWasmExports(e){Module._RelationGetNumberOfBlocksInFork=e.RelationGetNumberOfBlocksInFork,Module._ExtendBufferedRel=e.ExtendBufferedRel,Module._MarkBufferDirty=e.MarkBufferDirty,Module._XLogBeginInsert=e.XLogBeginInsert,Module._XLogRegisterData=e.XLogRegisterData,Module._XLogRegisterBuffer=e.XLogRegisterBuffer,Module._XLogInsert=e.XLogInsert,Module._UnlockReleaseBuffer=e.UnlockReleaseBuffer,Module._palloc=e.palloc,Module._brin_build_desc=e.brin_build_desc,Module._palloc0=e.palloc0,Module._EnterParallelMode=e.EnterParallelMode,Module._CreateParallelContext=e.CreateParallelContext,Module._GetTransactionSnapshot=e.GetTransactionSnapshot,Module._RegisterSnapshot=e.RegisterSnapshot,Module._table_parallelscan_estimate=e.table_parallelscan_estimate,Module._add_size=e.add_size,Module._tuplesort_estimate_shared=e.tuplesort_estimate_shared,Module._mul_size=e.mul_size,Module._strlen=e.strlen,Module._InitializeParallelDSM=e.InitializeParallelDSM,Module._UnregisterSnapshot=e.UnregisterSnapshot,Module._DestroyParallelContext=e.DestroyParallelContext,Module._ExitParallelMode=e.ExitParallelMode,Module._shm_toc_allocate=e.shm_toc_allocate,Module._ConditionVariableInit=e.ConditionVariableInit,Module._table_parallelscan_initialize=e.table_parallelscan_initialize,Module._tuplesort_initialize_shared=e.tuplesort_initialize_shared,Module._shm_toc_insert=e.shm_toc_insert,Module._LaunchParallelWorkers=e.LaunchParallelWorkers,Module._WaitForParallelWorkersToAttach=e.WaitForParallelWorkersToAttach,Module._s_lock=e.s_lock,Module._ConditionVariableSleep=e.ConditionVariableSleep,Module._ConditionVariableCancelSleep=e.ConditionVariableCancelSleep,Module._tuplesort_performsort=e.tuplesort_performsort,Module._AllocSetContextCreateInternal=e.AllocSetContextCreateInternal,Module._tuplesort_end=e.tuplesort_end,Module._MemoryContextReset=e.MemoryContextReset,Module._brin_deform_tuple=e.brin_deform_tuple,Module._pfree=e.pfree,Module._MemoryContextDelete=e.MemoryContextDelete,Module._errstart_cold=e.errstart_cold,Module._errmsg_internal=e.errmsg_internal,Module._errfinish=e.errfinish,Module._log_newpage_buffer=e.log_newpage_buffer,Module._ProcessInterrupts=e.ProcessInterrupts,Module._errstart=e.errstart,Module._errcode=e.errcode,Module._errmsg=e.errmsg,Module._UnlockBuffer=e.UnlockBuffer,Module._ReleaseBuffer=e.ReleaseBuffer,Module._IndexGetRelation=e.IndexGetRelation,Module._table_open=e.table_open,Module._block_range_read_stream_cb=e.block_range_read_stream_cb,Module._read_stream_begin_relation=e.read_stream_begin_relation,Module._read_stream_next_buffer=e.read_stream_next_buffer,Module._read_stream_end=e.read_stream_end,Module._table_close=e.table_close,Module._build_reloptions=e.build_reloptions,Module._RelationGetIndexScan=e.RelationGetIndexScan,Module._pgstat_assoc_relation=e.pgstat_assoc_relation,Module._palloc0_mul=e.palloc0_mul,Module._index_getprocinfo=e.index_getprocinfo,Module._fmgr_info_copy=e.fmgr_info_copy,Module._FunctionCall4Coll=e.FunctionCall4Coll,Module._palloc_mul=e.palloc_mul,Module._FunctionCall1Coll=e.FunctionCall1Coll,Module._brin_free_desc=e.brin_free_desc,Module._WaitForParallelWorkersToFinish=e.WaitForParallelWorkersToFinish,Module._PageGetFreeSpace=e.PageGetFreeSpace,Module._BufferGetBlockNumber=e.BufferGetBlockNumber,Module._BuildIndexInfo=e.BuildIndexInfo,Module._DirectFunctionCall2Coll=e.DirectFunctionCall2Coll,Module._RecoveryInProgress=e.RecoveryInProgress,Module._GetUserIdAndSecContext=e.GetUserIdAndSecContext,Module._SetUserIdAndSecContext=e.SetUserIdAndSecContext,Module._NewGUCNestLevel=e.NewGUCNestLevel,Module._RestrictSearchPath=e.RestrictSearchPath,Module._index_open=e.index_open,Module._object_ownercheck=e.object_ownercheck,Module._aclcheck_error=e.aclcheck_error,Module._AtEOXact_GUC=e.AtEOXact_GUC,Module._index_close=e.index_close,Module._errhint=e.errhint,Module._GetUserId=e.GetUserId,Module._ReadBuffer=e.ReadBuffer,Module._LockBufferInternal=e.LockBufferInternal,Module._shm_toc_lookup=e.shm_toc_lookup,Module._pgstat_report_activity=e.pgstat_report_activity,Module._tuplesort_attach_shared=e.tuplesort_attach_shared,Module._table_beginscan_parallel=e.table_beginscan_parallel,Module._ConditionVariableSignal=e.ConditionVariableSignal,Module._datumCopy=e.datumCopy,Module._lookup_type_cache=e.lookup_type_cache,Module._get_fn_opclass_options=e.get_fn_opclass_options,Module._log=e.log,Module._pg_detoast_datum=e.pg_detoast_datum,Module._index_getprocid=e.index_getprocid,Module._errdetail_internal=e.errdetail_internal,Module._pg_popcount_optimized=e.pg_popcount_optimized,Module._init_local_reloptions=e.init_local_reloptions,Module._initStringInfo=e.initStringInfo,Module._appendStringInfoChar=e.appendStringInfoChar,Module._appendStringInfo=e.appendStringInfo,Module._FunctionCall2Coll=e.FunctionCall2Coll,Module._SearchSysCache4=e.SearchSysCache4,Module._SysCacheGetAttrNotNull=e.SysCacheGetAttrNotNull,Module._ReleaseSysCache=e.ReleaseSysCache,Module._get_opcode=e.get_opcode,Module._fmgr_info_cxt=e.fmgr_info_cxt,Module._numeric_is_nan=e.numeric_is_nan,Module._numeric_float8_no_overflow=e.numeric_float8_no_overflow,Module._DirectFunctionCall1Coll=e.DirectFunctionCall1Coll,Module._pg_detoast_datum_packed=e.pg_detoast_datum_packed,Module._pg_qsort=e.pg_qsort,Module._get_typbyval=e.get_typbyval,Module._get_typlen=e.get_typlen,Module._qsort_arg=e.qsort_arg,Module._add_local_int_reloption=e.add_local_int_reloption,Module._getTypeOutputInfo=e.getTypeOutputInfo,Module._fmgr_info=e.fmgr_info,Module._OutputFunctionCall=e.OutputFunctionCall,Module._cstring_to_text_with_len=e.cstring_to_text_with_len,Module._accumArrayResult=e.accumArrayResult,Module._makeArrayResult=e.makeArrayResult,Module._OidOutputFunctionCall=e.OidOutputFunctionCall,Module._cstring_to_text=e.cstring_to_text,Module._PageGetExactFreeSpace=e.PageGetExactFreeSpace,Module._PageIndexTupleOverwrite=e.PageIndexTupleOverwrite,Module._PageInit=e.PageInit,Module._PageAddItemExtended=e.PageAddItemExtended,Module._LockRelationForExtension=e.LockRelationForExtension,Module._UnlockRelationForExtension=e.UnlockRelationForExtension,Module._smgropen=e.smgropen,Module._smgrpin=e.smgrpin,Module._ItemPointerEquals=e.ItemPointerEquals,Module._detoast_external_attr=e.detoast_external_attr,Module._CreateTemplateTupleDesc=e.CreateTemplateTupleDesc,Module._TupleDescInitEntry=e.TupleDescInitEntry,Module._TupleDescFinalize=e.TupleDescFinalize,Module._repalloc=e.repalloc,Module._memcmp=e.memcmp,Module._SearchSysCache1=e.SearchSysCache1,Module._get_opfamily_name=e.get_opfamily_name,Module._SearchSysCacheList=e.SearchSysCacheList,Module._check_amproc_signature=e.check_amproc_signature,Module._check_amoptsproc_signature=e.check_amoptsproc_signature,Module._format_procedure=e.format_procedure,Module._format_operator=e.format_operator,Module._check_amop_signature=e.check_amop_signature,Module._identify_opfamily_groups=e.identify_opfamily_groups,Module._format_type_be=e.format_type_be,Module._ReleaseCatCacheList=e.ReleaseCatCacheList,Module._format_type_with_typemod=e.format_type_with_typemod,Module._errdetail=e.errdetail,Module._strcmp=e.strcmp,Module._DatumGetEOHP=e.DatumGetEOHP,Module._EOH_get_flat_size=e.EOH_get_flat_size,Module._EOH_flatten_into=e.EOH_flatten_into,Module._toast_raw_datum_size=e.toast_raw_datum_size,Module._getmissingattr=e.getmissingattr,Module._hash_create=e.hash_create,Module._hash_search=e.hash_search,Module._nocachegetattr=e.nocachegetattr,Module._heap_getsysattr=e.heap_getsysattr,Module._heap_datum_check=e.heap_datum_check,Module._heap_datum_update_type=e.heap_datum_update_type,Module._heap_form_tuple=e.heap_form_tuple,Module._heap_modify_tuple=e.heap_modify_tuple,Module._heap_deform_tuple=e.heap_deform_tuple,Module._heap_modify_tuple_by_cols=e.heap_modify_tuple_by_cols,Module._lookup_rowtype_tupdesc=e.lookup_rowtype_tupdesc,Module._DecrTupleDescRefCount=e.DecrTupleDescRefCount,Module._DatumGetHeapTupleHeader=e.DatumGetHeapTupleHeader,Module._pg_detoast_datum_copy=e.pg_detoast_datum_copy,Module._heap_freetuple=e.heap_freetuple,Module._hash_bytes=e.hash_bytes,Module._index_form_tuple=e.index_form_tuple,Module._MemoryContextAllocZero=e.MemoryContextAllocZero,Module._nocache_index_getattr=e.nocache_index_getattr,Module._index_deform_tuple=e.index_deform_tuple,Module._CopyIndexTuple=e.CopyIndexTuple,Module._CreateTupleDescTruncatedCopy=e.CreateTupleDescTruncatedCopy,Module._enlargeStringInfo=e.enlargeStringInfo,Module._pg_lltoa=e.pg_lltoa,Module._pg_ltoa=e.pg_ltoa,Module._pq_sendbytes=e.pq_sendbytes,Module._pg_printf=e.pg_printf,Module._relation_open=e.relation_open,Module._LockRelationOid=e.LockRelationOid,Module._RelationIdGetRelation=e.RelationIdGetRelation,Module._try_relation_open=e.try_relation_open,Module._SearchSysCacheExists=e.SearchSysCacheExists,Module._UnlockRelationOid=e.UnlockRelationOid,Module._relation_openrv=e.relation_openrv,Module._AcceptInvalidationMessages=e.AcceptInvalidationMessages,Module._RangeVarGetRelidExtended=e.RangeVarGetRelidExtended,Module._relation_close=e.relation_close,Module._RelationClose=e.RelationClose,Module._add_reloption_kind=e.add_reloption_kind,Module._register_reloptions_validator=e.register_reloptions_validator,Module._lappend=e.lappend,Module._pstrdup=e.pstrdup,Module._add_int_reloption=e.add_int_reloption,Module._add_real_reloption=e.add_real_reloption,Module._add_enum_reloption=e.add_enum_reloption,Module._add_string_reloption=e.add_string_reloption,Module._strdup=e.strdup,Module._MemoryContextStrdup=e.MemoryContextStrdup,Module._transformRelOptions=e.transformRelOptions,Module._deconstruct_array_builtin=e.deconstruct_array_builtin,Module._strncmp=e.strncmp,Module._defGetString=e.defGetString,Module._strchr=e.strchr,Module._defGetBoolean=e.defGetBoolean,Module._pg_sprintf=e.pg_sprintf,Module._untransformRelOptions=e.untransformRelOptions,Module._text_to_cstring=e.text_to_cstring,Module._makeString=e.makeString,Module._makeDefElem=e.makeDefElem,Module.___errno_location=e.__errno_location,Module._strtoull=e.strtoull,Module._psprintf=e.psprintf,Module._list_make1_impl=e.list_make1_impl,Module._heap_reloptions=e.heap_reloptions,Module._index_reloptions=e.index_reloptions,Module._strcpy=e.strcpy,Module._MemoryContextAlloc=e.MemoryContextAlloc,Module._parse_bool=e.parse_bool,Module._parse_int=e.parse_int,Module._parse_real=e.parse_real,Module._pg_strcasecmp=e.pg_strcasecmp,Module._ScanKeyInit=e.ScanKeyInit,Module._dsm_segment_handle=e.dsm_segment_handle,Module._dsm_create=e.dsm_create,Module._dsm_segment_address=e.dsm_segment_address,Module._dsa_pin_mapping=e.dsa_pin_mapping,Module._dsm_attach=e.dsm_attach,Module._dsm_detach=e.dsm_detach,Module._ShmemRequestStructWithOpts=e.ShmemRequestStructWithOpts,Module._LWLockAcquire=e.LWLockAcquire,Module._LWLockRelease=e.LWLockRelease,Module._LWLockConditionalAcquire=e.LWLockConditionalAcquire,Module._dsa_create_ext=e.dsa_create_ext,Module._dsa_allocate_extended=e.dsa_allocate_extended,Module._dsa_get_address=e.dsa_get_address,Module._LWLockInitialize=e.LWLockInitialize,Module._dsa_attach=e.dsa_attach,Module._dsa_free=e.dsa_free,Module._dsa_get_total_size=e.dsa_get_total_size,Module._MemoryContextMemAllocated=e.MemoryContextMemAllocated,Module._check_stack_depth=e.check_stack_depth,Module._GetCurrentCommandId=e.GetCurrentCommandId,Module._toast_open_indexes=e.toast_open_indexes,Module._GetNewOidWithIndex=e.GetNewOidWithIndex,Module._heap_insert=e.heap_insert,Module._RelationGetIndexList=e.RelationGetIndexList,Module._list_free=e.list_free,Module._systable_beginscan=e.systable_beginscan,Module._systable_getnext=e.systable_getnext,Module._systable_endscan=e.systable_endscan,Module._toast_close_indexes=e.toast_close_indexes,Module._systable_beginscan_ordered=e.systable_beginscan_ordered,Module._systable_getnext_ordered=e.systable_getnext_ordered,Module._systable_endscan_ordered=e.systable_endscan_ordered,Module._get_toast_snapshot=e.get_toast_snapshot,Module._convert_tuples_by_position=e.convert_tuples_by_position,Module._execute_attr_map_tuple=e.execute_attr_map_tuple,Module._ExecStoreVirtualTuple=e.ExecStoreVirtualTuple,Module._bms_is_member=e.bms_is_member,Module._bms_add_member=e.bms_add_member,Module._free_conversion_map=e.free_conversion_map,Module._CreateTupleDescCopy=e.CreateTupleDescCopy,Module._FreeTupleDesc=e.FreeTupleDesc,Module._ResourceOwnerEnlarge=e.ResourceOwnerEnlarge,Module._ResourceOwnerRemember=e.ResourceOwnerRemember,Module._ResourceOwnerForget=e.ResourceOwnerForget,Module._datumIsEqual=e.datumIsEqual,Module._equalRowTypes=e.equalRowTypes,Module._hashRowType=e.hashRowType,Module._namestrcpy=e.namestrcpy,Module._TupleDescInitEntryCollation=e.TupleDescInitEntryCollation,Module._BuildDescFromLists=e.BuildDescFromLists,Module._stringToNode=e.stringToNode,Module._get_typlenbyvalalign=e.get_typlenbyvalalign,Module._deconstruct_array=e.deconstruct_array,Module._repalloc_huge=e.repalloc_huge,Module._GinDataLeafPageGetItems=e.GinDataLeafPageGetItems,Module._tbm_add_tuples=e.tbm_add_tuples,Module._ginPostingListDecode=e.ginPostingListDecode,Module._ItemPointerCompare=e.ItemPointerCompare,Module._gintuple_get_attrnum=e.gintuple_get_attrnum,Module._gintuple_get_key=e.gintuple_get_key,Module._LockPage=e.LockPage,Module._UnlockPage=e.UnlockPage,Module._vacuum_delay_point=e.vacuum_delay_point,Module._RecordFreeIndexPage=e.RecordFreeIndexPage,Module._IndexFreeSpaceMapVacuum=e.IndexFreeSpaceMapVacuum,Module._repalloc_mul=e.repalloc_mul,Module._initGinState=e.initGinState,Module._pg_prng_double=e.pg_prng_double,Module._pgstat_progress_update_param=e.pgstat_progress_update_param,Module._log_newpage_range=e.log_newpage_range,Module._GetFreeIndexPage=e.GetFreeIndexPage,Module._ConditionalLockBuffer=e.ConditionalLockBuffer,Module._ReadBufferExtended=e.ReadBufferExtended,Module._LockBufferForCleanup=e.LockBufferForCleanup,Module._ReadNextFullTransactionId=e.ReadNextFullTransactionId,Module._PageIndexMultiDelete=e.PageIndexMultiDelete,Module._list_delete_first=e.list_delete_first,Module._lcons=e.lcons,Module._pow=e.pow,Module._smgrnblocks=e.smgrnblocks,Module._list_free_deep=e.list_free_deep,Module._BufFileCreateTemp=e.BufFileCreateTemp,Module._BufFileWrite=e.BufFileWrite,Module._BufFileReadExact=e.BufFileReadExact,Module._BufFileClose=e.BufFileClose,Module._pairingheap_remove_first=e.pairingheap_remove_first,Module._pairingheap_add=e.pairingheap_add,Module._float8_cmp_internal=e.float8_cmp_internal,Module._float_overflow_error=e.float_overflow_error,Module._float_underflow_error=e.float_underflow_error,Module._DirectFunctionCall5Coll=e.DirectFunctionCall5Coll,Module._pairingheap_allocate=e.pairingheap_allocate,Module._get_func_rettype=e.get_func_rettype,Module._OidFunctionCall1Coll=e.OidFunctionCall1Coll,Module._GenerationContextCreate=e.GenerationContextCreate,Module._estimate_rel_size=e.estimate_rel_size,Module.__hash_spareindex=e._hash_spareindex,Module.__hash_getbuf=e._hash_getbuf,Module.__hash_relbuf=e._hash_relbuf,Module.__hash_get_indextuple_hashkey=e._hash_get_indextuple_hashkey,Module._hashcharextended=e.hashcharextended,Module._hashint8=e.hashint8,Module._hashint8extended=e.hashint8extended,Module._hash_bytes_extended=e.hash_bytes_extended,Module._hashfloat8=e.hashfloat8,Module._hashfloat8extended=e.hashfloat8extended,Module.__hash_ovflblkno_to_bitno=e._hash_ovflblkno_to_bitno,Module.__hash_get_totalbuckets=e._hash_get_totalbuckets,Module._hash_destroy=e.hash_destroy,Module._list_append_unique_oid=e.list_append_unique_oid,Module._list_member_oid=e.list_member_oid,Module._CommandCounterIncrement=e.CommandCounterIncrement,Module._get_opclass_input_type=e.get_opclass_input_type,Module._list_concat_copy=e.list_concat_copy,Module._GetAccessStrategy=e.GetAccessStrategy,Module._FreeAccessStrategy=e.FreeAccessStrategy,Module._heap_getnext=e.heap_getnext,Module._HeapTupleSatisfiesVisibility=e.HeapTupleSatisfiesVisibility,Module._ExecStoreBufferHeapTuple=e.ExecStoreBufferHeapTuple,Module._heap_fetch=e.heap_fetch,Module._HeapTupleSatisfiesVacuum=e.HeapTupleSatisfiesVacuum,Module._GetMultiXactIdMembers=e.GetMultiXactIdMembers,Module._GetBulkInsertState=e.GetBulkInsertState,Module._FreeBulkInsertState=e.FreeBulkInsertState,Module._visibilitymap_clear=e.visibilitymap_clear,Module._pgstat_count_heap_insert=e.pgstat_count_heap_insert,Module._heap_multi_insert=e.heap_multi_insert,Module._ExecFetchSlotHeapTuple=e.ExecFetchSlotHeapTuple,Module._heap_delete=e.heap_delete,Module._IsInParallelMode=e.IsInParallelMode,Module._visibilitymap_pin=e.visibilitymap_pin,Module._HeapTupleSatisfiesUpdate=e.HeapTupleSatisfiesUpdate,Module._TransactionIdIsCurrentTransactionId=e.TransactionIdIsCurrentTransactionId,Module._TransactionIdDidCommit=e.TransactionIdDidCommit,Module._UnlockTuple=e.UnlockTuple,Module._TransactionIdIsInProgress=e.TransactionIdIsInProgress,Module._bms_free=e.bms_free,Module._bms_add_members=e.bms_add_members,Module._bms_next_member=e.bms_next_member,Module._bms_overlap=e.bms_overlap,Module._HeapTupleGetUpdateXid=e.HeapTupleGetUpdateXid,Module._heap_lock_tuple=e.heap_lock_tuple,Module._heap_tuple_needs_eventual_freeze=e.heap_tuple_needs_eventual_freeze,Module._PrefetchBuffer=e.PrefetchBuffer,Module._RelationTruncate=e.RelationTruncate,Module._FlushRelationBuffers=e.FlushRelationBuffers,Module._smgrexists=e.smgrexists,Module._index_beginscan=e.index_beginscan,Module._index_rescan=e.index_rescan,Module._table_slot_create=e.table_slot_create,Module._index_getnext_slot=e.index_getnext_slot,Module._index_endscan=e.index_endscan,Module._ExecDropSingleTupleTableSlot=e.ExecDropSingleTupleTableSlot,Module._CreateExecutorState=e.CreateExecutorState,Module._MakePerTupleExprContext=e.MakePerTupleExprContext,Module._ExecPrepareQual=e.ExecPrepareQual,Module._GetOldestNonRemovableTransactionId=e.GetOldestNonRemovableTransactionId,Module._FormIndexDatum=e.FormIndexDatum,Module._FreeExecutorState=e.FreeExecutorState,Module._MakeSingleTupleTableSlot=e.MakeSingleTupleTableSlot,Module._tuplesort_getdatum=e.tuplesort_getdatum,Module._ExecStoreHeapTuple=e.ExecStoreHeapTuple,Module._XidInMVCCSnapshot=e.XidInMVCCSnapshot,Module._bsearch=e.bsearch,Module._XLogRecGetBlockTagExtended=e.XLogRecGetBlockTagExtended,Module._visibilitymap_get_status=e.visibilitymap_get_status,Module._set_errcontext_domain=e.set_errcontext_domain,Module._errcontext_msg=e.errcontext_msg,Module._hash_seq_init=e.hash_seq_init,Module._hash_seq_search=e.hash_seq_search,Module._errcode_for_file_access=e.errcode_for_file_access,Module._pg_snprintf=e.pg_snprintf,Module._OpenTransientFile=e.OpenTransientFile,Module._ftruncate=e.ftruncate,Module._pwrite=e.pwrite,Module._CloseTransientFile=e.CloseTransientFile,Module._sscanf=e.sscanf,Module._unlink=e.unlink,Module._fsync_fname=e.fsync_fname,Module._GetCurrentTimestamp=e.GetCurrentTimestamp,Module._get_database_name=e.get_database_name,Module._get_namespace_name=e.get_namespace_name,Module._visibilitymap_count=e.visibilitymap_count,Module._pg_prng_uint32=e.pg_prng_uint32,Module._GetRecordedFreeSpace=e.GetRecordedFreeSpace,Module._vac_estimate_reltuples=e.vac_estimate_reltuples,Module._WaitLatch=e.WaitLatch,Module._ResetLatch=e.ResetLatch,Module._clock_gettime=e.clock_gettime,Module._WalUsageAccumDiff=e.WalUsageAccumDiff,Module._BufferUsageAccumDiff=e.BufferUsageAccumDiff,Module._appendStringInfoString=e.appendStringInfoString,Module._visibilitymap_prepare_truncate=e.visibilitymap_prepare_truncate,Module._GetIndexAmRoutine=e.GetIndexAmRoutine,Module._check_enable_rls=e.check_enable_rls,Module._pg_class_aclcheck=e.pg_class_aclcheck,Module._pg_attribute_aclcheck=e.pg_attribute_aclcheck,Module._try_index_open=e.try_index_open,Module._btboolcmp=e.btboolcmp,Module._btint2cmp=e.btint2cmp,Module._btint4cmp=e.btint4cmp,Module._btint8cmp=e.btint8cmp,Module._btint48cmp=e.btint48cmp,Module._btint84cmp=e.btint84cmp,Module._btint24cmp=e.btint24cmp,Module._btint42cmp=e.btint42cmp,Module._btint28cmp=e.btint28cmp,Module._btint82cmp=e.btint82cmp,Module._btoidcmp=e.btoidcmp,Module._btcharcmp=e.btcharcmp,Module.__bt_form_posting=e._bt_form_posting,Module.__bt_mkscankey=e._bt_mkscankey,Module.__bt_checkpage=e._bt_checkpage,Module.__bt_compare=e._bt_compare,Module.__bt_relbuf=e._bt_relbuf,Module.__bt_search=e._bt_search,Module.__bt_binsrch_insert=e._bt_binsrch_insert,Module.__bt_metaversion=e._bt_metaversion,Module._get_opfamily_member=e.get_opfamily_member,Module._OidFunctionCall2Coll=e.OidFunctionCall2Coll,Module.__bt_allequalimage=e._bt_allequalimage,Module.___wasm_setjmp_test=e.__wasm_setjmp_test,Module._before_shmem_exit=e.before_shmem_exit,Module.___wasm_setjmp=e.__wasm_setjmp,Module._cancel_before_shmem_exit=e.cancel_before_shmem_exit,Module._pg_re_throw=e.pg_re_throw,Module._emscripten_longjmp=e.emscripten_longjmp,Module._ConditionVariableBroadcast=e.ConditionVariableBroadcast,Module._time=e.time,Module._datum_image_eq=e.datum_image_eq,Module.__bt_check_natts=e._bt_check_natts,Module._strlcpy=e.strlcpy,Module._strncpy=e.strncpy,Module._timestamptz_to_str=e.timestamptz_to_str,Module._XLogRecGetBlockRefInfo=e.XLogRecGetBlockRefInfo,Module._hypot=e.hypot,Module._varstr_cmp=e.varstr_cmp,Module._get_atttype=e.get_atttype,Module._getBaseType=e.getBaseType,Module._exprType=e.exprType,Module._GetActiveSnapshot=e.GetActiveSnapshot,Module._errdetail_relkind_not_supported=e.errdetail_relkind_not_supported,Module._table_slot_callbacks=e.table_slot_callbacks,Module._clamp_row_est=e.clamp_row_est,Module._pre_format_elog_string=e.pre_format_elog_string,Module._format_elog_string=e.format_elog_string,Module._IsTransactionState=e.IsTransactionState,Module._estimate_expression_value=e.estimate_expression_value,Module._GetTsmRoutine=e.GetTsmRoutine,Module._SetConfigOption=e.SetConfigOption,Module._XLogFlush=e.XLogFlush,Module._get_call_result_type=e.get_call_result_type,Module._HeapTupleHeaderGetDatum=e.HeapTupleHeaderGetDatum,Module._GenericXLogStart=e.GenericXLogStart,Module._GenericXLogRegisterBuffer=e.GenericXLogRegisterBuffer,Module._GenericXLogFinish=e.GenericXLogFinish,Module._GenericXLogAbort=e.GenericXLogAbort,Module._errmsg_plural=e.errmsg_plural,Module._ReadNextMultiXactId=e.ReadNextMultiXactId,Module._ReadMultiXactIdRange=e.ReadMultiXactIdRange,Module._GetCurrentSubTransactionId=e.GetCurrentSubTransactionId,Module._GetSessionUserId=e.GetSessionUserId,Module._WaitForBackgroundWorkerShutdown=e.WaitForBackgroundWorkerShutdown,Module._RegisterDynamicBackgroundWorker=e.RegisterDynamicBackgroundWorker,Module._appendBinaryStringInfo=e.appendBinaryStringInfo,Module._pq_getmsgbyte=e.pq_getmsgbyte,Module._ThrowErrorData=e.ThrowErrorData,Module._pq_getmsgint=e.pq_getmsgint,Module._pq_getmsgint64=e.pq_getmsgint64,Module._BackgroundWorkerUnblockSignals=e.BackgroundWorkerUnblockSignals,Module._load_external_function=e.load_external_function,Module._BackgroundWorkerInitializeConnectionByOid=e.BackgroundWorkerInitializeConnectionByOid,Module._GetDatabaseEncoding=e.GetDatabaseEncoding,Module._StartTransactionCommand=e.StartTransactionCommand,Module._CommitTransactionCommand=e.CommitTransactionCommand,Module._PushActiveSnapshot=e.PushActiveSnapshot,Module._PopActiveSnapshot=e.PopActiveSnapshot,Module._RmgrNotFound=e.RmgrNotFound,Module._InitMaterializedSRF=e.InitMaterializedSRF,Module._tuplestore_putvalues=e.tuplestore_putvalues,Module._LWLockNewTrancheId=e.LWLockNewTrancheId,Module._pread=e.pread,Module._lseek=e.lseek,Module._strspn=e.strspn,Module._strtoll=e.strtoll,Module._AllocateFile=e.AllocateFile,Module._fgets=e.fgets,Module._ferror=e.ferror,Module._FreeFile=e.FreeFile,Module._getpid=e.getpid,Module._read=e.read,Module._write=e.write,Module._durable_rename=e.durable_rename,Module._init_MultiFuncCall=e.init_MultiFuncCall,Module._BlessTupleDesc=e.BlessTupleDesc,Module._per_MultiFuncCall=e.per_MultiFuncCall,Module._end_MultiFuncCall=e.end_MultiFuncCall,Module._fstat=e.fstat,Module._superuser_arg=e.superuser_arg,Module._wal_segment_close=e.wal_segment_close,Module._wal_segment_open=e.wal_segment_open,Module._XLogReaderAllocate=e.XLogReaderAllocate,Module._XLogReadRecord=e.XLogReadRecord,Module._XLogReaderFree=e.XLogReaderFree,Module._rename=e.rename,Module._access=e.access,Module._IsAbortedTransactionBlockState=e.IsAbortedTransactionBlockState,Module._GetTopFullTransactionId=e.GetTopFullTransactionId,Module._GetCurrentFullTransactionId=e.GetCurrentFullTransactionId,Module._GetCurrentTransactionNestLevel=e.GetCurrentTransactionNestLevel,Module._GetTopReadOnlyTransactionNestLevel=e.GetTopReadOnlyTransactionNestLevel,Module._ResourceOwnerCreate=e.ResourceOwnerCreate,Module._AbortCurrentTransaction=e.AbortCurrentTransaction,Module._PreventInTransactionBlock=e.PreventInTransactionBlock,Module._IsTransactionBlock=e.IsTransactionBlock,Module._RegisterXactCallback=e.RegisterXactCallback,Module._UnregisterXactCallback=e.UnregisterXactCallback,Module._RegisterSubXactCallback=e.RegisterSubXactCallback,Module._BeginInternalSubTransaction=e.BeginInternalSubTransaction,Module._ReleaseCurrentSubTransaction=e.ReleaseCurrentSubTransaction,Module._ResourceOwnerDelete=e.ResourceOwnerDelete,Module._RollbackAndReleaseCurrentSubTransaction=e.RollbackAndReleaseCurrentSubTransaction,Module._pg_usleep=e.pg_usleep,Module._close=e.close,Module._ReleaseExternalFD=e.ReleaseExternalFD,Module._GetDefaultCharSignedness=e.GetDefaultCharSignedness,Module._SplitIdentifierString=e.SplitIdentifierString,Module._guc_malloc=e.guc_malloc,Module._find_option=e.find_option,Module._gettimeofday=e.gettimeofday,Module._pg_strong_random=e.pg_strong_random,Module._stat=e.stat,Module._GetFlushRecPtr=e.GetFlushRecPtr,Module._GetXLogReplayRecPtr=e.GetXLogReplayRecPtr,Module._TimestampDifferenceMilliseconds=e.TimestampDifferenceMilliseconds,Module._strtoul=e.strtoul,Module._readlink=e.readlink,Module._pg_fprintf=e.pg_fprintf,_fflush=Module._fflush=e.fflush,Module._pgl_system=e.pgl_system,Module._wait_result_to_str=e.wait_result_to_str,Module._replace_percent_placeholders=e.replace_percent_placeholders,Module._makeStringInfo=e.makeStringInfo,Module._numeric_in=e.numeric_in,Module._DirectFunctionCall3Coll=e.DirectFunctionCall3Coll,Module._has_privs_of_role=e.has_privs_of_role,Module._palloc_extended=e.palloc_extended,Module._pg_vsnprintf=e.pg_vsnprintf,Module._XLogFindNextRecord=e.XLogFindNextRecord,Module._RestoreBlockImage=e.RestoreBlockImage,Module._timestamptz_in=e.timestamptz_in,Module._fscanf=e.fscanf,Module._symlink=e.symlink,Module._ConditionVariableTimedSleep=e.ConditionVariableTimedSleep,Module._GUC_check_errcode=e.GUC_check_errcode,Module._ParseDateTime=e.ParseDateTime,Module._DecodeDateTime=e.DecodeDateTime,Module._tm2timestamp=e.tm2timestamp,Module._XLogRecStoreStats=e.XLogRecStoreStats,Module._hash_get_num_entries=e.hash_get_num_entries,Module._read_local_xlog_page_no_wait=e.read_local_xlog_page_no_wait,Module._pairingheap_first=e.pairingheap_first,Module._on_shmem_exit=e.on_shmem_exit,Module._escape_json_with_len=e.escape_json_with_len,Module._BufFileSeek=e.BufFileSeek,Module._list_sort=e.list_sort,Module._lstat=e.lstat,Module._pgl_geteuid=e.pgl_geteuid,Module._getegid=e.getegid,Module._pg_checksum_page=e.pg_checksum_page,Module._CreateDestReceiver=e.CreateDestReceiver,Module._bbsink_forward_end_archive=e.bbsink_forward_end_archive,Module._bbsink_forward_begin_manifest=e.bbsink_forward_begin_manifest,Module._bbsink_forward_end_manifest=e.bbsink_forward_end_manifest,Module._bbsink_forward_end_backup=e.bbsink_forward_end_backup,Module._MemoryContextAllocExtended=e.MemoryContextAllocExtended,Module._appendStringInfoVA=e.appendStringInfoVA,Module._list_concat=e.list_concat,Module._strrchr=e.strrchr,Module._bbsink_forward_begin_backup=e.bbsink_forward_begin_backup,Module._bbsink_forward_archive_contents=e.bbsink_forward_archive_contents,Module._bbsink_forward_cleanup=e.bbsink_forward_cleanup,Module._bbsink_forward_begin_archive=e.bbsink_forward_begin_archive,Module._bbsink_forward_manifest_contents=e.bbsink_forward_manifest_contents,Module._BaseBackupAddTarget=e.BaseBackupAddTarget,Module._list_copy=e.list_copy,Module._tuplestore_puttuple=e.tuplestore_puttuple,Module._isatty=e.isatty,Module._makeRangeVar=e.makeRangeVar,Module._DefineIndex=e.DefineIndex,Module._getc=e.getc,Module._fread=e.fread,Module._clearerr=e.clearerr,Module._pqsignal_be=e.pqsignal_be,Module._OidInputFunctionCall=e.OidInputFunctionCall,Module._makeConst=e.makeConst,Module._nodeToString=e.nodeToString,Module._copyObjectImpl=e.copyObjectImpl,Module._lappend_oid=e.lappend_oid,Module._get_object_address=e.get_object_address,Module._makeTypeNameFromNameList=e.makeTypeNameFromNameList,Module._get_rolespec_oid=e.get_rolespec_oid,Module._SearchSysCacheLocked1=e.SearchSysCacheLocked1,Module._SearchSysCache2=e.SearchSysCache2,Module._SysCacheGetAttr=e.SysCacheGetAttr,Module._CatalogTupleUpdate=e.CatalogTupleUpdate,Module._get_attnum=e.get_attnum,Module._get_rel_name=e.get_rel_name,Module._CatalogTupleDelete=e.CatalogTupleDelete,Module._get_namespace_oid=e.get_namespace_oid,Module._SearchSysCache3=e.SearchSysCache3,Module._performDeletion=e.performDeletion,Module._CatalogTupleInsert=e.CatalogTupleInsert,Module._recordDependencyOn=e.recordDependencyOn,Module._RunObjectPostAlterHook=e.RunObjectPostAlterHook,Module._aclcheck_error_col=e.aclcheck_error_col,Module._get_element_type=e.get_element_type,Module._object_aclcheck=e.object_aclcheck,Module._isTempNamespace=e.isTempNamespace,Module._pg_attribute_aclcheck_all=e.pg_attribute_aclcheck_all,Module._IsToastNamespace=e.IsToastNamespace,Module._IsCatalogNamespace=e.IsCatalogNamespace,Module._superuser=e.superuser,Module._SearchSysCacheAttName=e.SearchSysCacheAttName,Module._LockDatabaseObject=e.LockDatabaseObject,Module._new_object_addresses=e.new_object_addresses,Module._UnlockDatabaseObject=e.UnlockDatabaseObject,Module._free_object_addresses=e.free_object_addresses,Module._performMultipleDeletions=e.performMultipleDeletions,Module._recordDependencyOnExpr=e.recordDependencyOnExpr,Module._get_typ_typrelid=e.get_typ_typrelid,Module._query_tree_walker_impl=e.query_tree_walker_impl,Module._expression_tree_walker_impl=e.expression_tree_walker_impl,Module._add_exact_object_address=e.add_exact_object_address,Module._isAnyTempNamespace=e.isAnyTempNamespace,Module._get_rel_relkind=e.get_rel_relkind,Module._SystemAttributeDefinition=e.SystemAttributeDefinition,Module._get_typtype=e.get_typtype,Module._list_delete_last=e.list_delete_last,Module._type_is_collatable=e.type_is_collatable,Module._CatalogOpenIndexes=e.CatalogOpenIndexes,Module._CatalogCloseIndexes=e.CatalogCloseIndexes,Module._get_relname_relid=e.get_relname_relid,Module._GetSysCacheOid=e.GetSysCacheOid,Module._SearchSysCacheCopy=e.SearchSysCacheCopy,Module._CheckTableNotInUse=e.CheckTableNotInUse,Module._RelationForgetRelation=e.RelationForgetRelation,Module._CacheInvalidateRelcacheByRelid=e.CacheInvalidateRelcacheByRelid,Module._construct_array=e.construct_array,Module._make_parsestate=e.make_parsestate,Module._addRangeTableEntryForRelation=e.addRangeTableEntryForRelation,Module._addNSItemToQuery=e.addNSItemToQuery,Module._transformExpr=e.transformExpr,Module._coerce_to_boolean=e.coerce_to_boolean,Module._assign_expr_collations=e.assign_expr_collations,Module._pull_var_clause=e.pull_var_clause,Module._get_attname=e.get_attname,Module._equal=e.equal,Module._coerce_to_target_type=e.coerce_to_target_type,Module._list_delete_nth_cell=e.list_delete_nth_cell,Module._lappend_int=e.lappend_int,Module._CatalogTupleInsertWithInfo=e.CatalogTupleInsertWithInfo,Module._heap_truncate_find_FKs=e.heap_truncate_find_FKs,Module._list_oid_cmp=e.list_oid_cmp,Module._buildint2vector=e.buildint2vector,Module._buildoidvector=e.buildoidvector,Module._parser_errposition=e.parser_errposition,Module._check_functions_in_node=e.check_functions_in_node,Module._exprLocation=e.exprLocation,Module._exprTypmod=e.exprTypmod,Module._get_base_element_type=e.get_base_element_type,Module._make_ands_explicit=e.make_ands_explicit,Module._SystemFuncName=e.SystemFuncName,Module._CreateTrigger=e.CreateTrigger,Module._plan_create_index_workers=e.plan_create_index_workers,Module._GetLatestSnapshot=e.GetLatestSnapshot,Module._make_ands_implicit=e.make_ands_implicit,Module._RelationGetIndexPredicate=e.RelationGetIndexPredicate,Module._get_rel_relispartition=e.get_rel_relispartition,Module._get_partition_ancestors=e.get_partition_ancestors,Module._tuplesort_begin_datum=e.tuplesort_begin_datum,Module._tuplesort_putdatum=e.tuplesort_putdatum,Module._list_delete_oid=e.list_delete_oid,Module._get_rel_namespace=e.get_rel_namespace,Module._ExecOpenIndices=e.ExecOpenIndices,Module._ExecCloseIndices=e.ExecCloseIndices,Module._CatalogTupleUpdateWithInfo=e.CatalogTupleUpdateWithInfo,Module._ConditionalLockRelationOid=e.ConditionalLockRelationOid,Module._RelnameGetRelid=e.RelnameGetRelid,Module._get_relkind_objtype=e.get_relkind_objtype,Module._RelationIsVisible=e.RelationIsVisible,Module._TypenameGetTypid=e.TypenameGetTypid,Module._FuncnameGetCandidates=e.FuncnameGetCandidates,Module._DeconstructQualifiedName=e.DeconstructQualifiedName,Module._get_func_arg_info=e.get_func_arg_info,Module._NameListToString=e.NameListToString,Module._OpernameGetOprid=e.OpernameGetOprid,Module._OpclassnameGetOpcid=e.OpclassnameGetOpcid,Module._OpclassIsVisible=e.OpclassIsVisible,Module._get_ts_config_oid=e.get_ts_config_oid,Module._makeRangeVarFromNameList=e.makeRangeVarFromNameList,Module._quote_identifier=e.quote_identifier,Module._atoi=e.atoi,Module._GetSearchPathMatcher=e.GetSearchPathMatcher,Module._SearchPathMatchesCurrentEnvironment=e.SearchPathMatchesCurrentEnvironment,Module._get_collation_oid=e.get_collation_oid,Module._GetDatabaseEncodingName=e.GetDatabaseEncodingName,Module._CacheRegisterSyscacheCallback=e.CacheRegisterSyscacheCallback,Module._fetch_search_path=e.fetch_search_path,Module._list_copy_head=e.list_copy_head,Module._get_extension_oid=e.get_extension_oid,Module._get_tablespace_oid=e.get_tablespace_oid,Module._get_role_oid=e.get_role_oid,Module._get_language_oid=e.get_language_oid,Module._get_am_oid=e.get_am_oid,Module._get_index_am_oid=e.get_index_am_oid,Module._GetForeignServerByName=e.GetForeignServerByName,Module._typeStringToTypeName=e.typeStringToTypeName,Module._makeFloat=e.makeFloat,Module._list_make2_impl=e.list_make2_impl,Module._check_object_ownership=e.check_object_ownership,Module._GetUserNameFromId=e.GetUserNameFromId,Module._format_type_extended=e.format_type_extended,Module._quote_qualified_identifier=e.quote_qualified_identifier,Module._get_tablespace_name=e.get_tablespace_name,Module._GetForeignServerExtended=e.GetForeignServerExtended,Module._GetForeignServer=e.GetForeignServer,Module._get_extension_name=e.get_extension_name,Module._construct_empty_array=e.construct_empty_array,Module._format_type_be_qualified=e.format_type_be_qualified,Module._get_namespace_name_or_temp=e.get_namespace_name_or_temp,Module._list_make3_impl=e.list_make3_impl,Module._get_am_name=e.get_am_name,Module._construct_md_array=e.construct_md_array,Module._pull_varattnos=e.pull_varattnos,Module._makeBoolExpr=e.makeBoolExpr,Module._eval_const_expressions=e.eval_const_expressions,Module._get_func_name=e.get_func_name,Module._construct_array_builtin=e.construct_array_builtin,Module._makeObjectName=e.makeObjectName,Module._get_primary_key_attnos=e.get_primary_key_attnos,Module._check_functional_grouping=e.check_functional_grouping,Module._bms_is_subset=e.bms_is_subset,Module._ProcessGUCArray=e.ProcessGUCArray,Module._LockHeldByMe=e.LockHeldByMe,Module._CheckRelationOidLockedByMe=e.CheckRelationOidLockedByMe,Module._getExtensionOfObject=e.getExtensionOfObject,Module._deleteDependencyRecordsFor=e.deleteDependencyRecordsFor,Module._find_inheritance_children=e.find_inheritance_children,Module._ActiveSnapshotSet=e.ActiveSnapshotSet,Module._find_all_inheritors=e.find_all_inheritors,Module._has_superclass=e.has_superclass,Module._get_opname=e.get_opname,Module._strstr=e.strstr,Module._memchr=e.memchr,Module._build_function_result_tupdesc_t=e.build_function_result_tupdesc_t,Module._CheckFunctionValidatorAccess=e.CheckFunctionValidatorAccess,Module._AcquireRewriteLocks=e.AcquireRewriteLocks,Module._pg_parse_query=e.pg_parse_query,Module._get_func_result_type=e.get_func_result_type,Module._function_parse_error_transpose=e.function_parse_error_transpose,Module._geterrposition=e.geterrposition,Module._getinternalerrposition=e.getinternalerrposition,Module._pg_mblen_cstr=e.pg_mblen_cstr,Module._pg_mbstrlen_with_len=e.pg_mbstrlen_with_len,Module._errposition=e.errposition,Module._internalerrposition=e.internalerrposition,Module._internalerrquery=e.internalerrquery,Module._bms_num_members=e.bms_num_members,Module._list_concat_unique_oid=e.list_concat_unique_oid,Module._ATExecChangeOwner=e.ATExecChangeOwner,Module._quote_literal_cstr=e.quote_literal_cstr,Module._get_array_type=e.get_array_type,Module._pnstrdup=e.pnstrdup,Module._pg_mbcliplen=e.pg_mbcliplen,Module._smgrtruncate=e.smgrtruncate,Module._smgrreadv=e.smgrreadv,Module._NewRelationCreateToastTable=e.NewRelationCreateToastTable,Module._parse_analyze_fixedparams=e.parse_analyze_fixedparams,Module._transformStmt=e.transformStmt,Module._free_parsestate=e.free_parsestate,Module._makeFromExpr=e.makeFromExpr,Module._assign_query_collations=e.assign_query_collations,Module._makeTargetEntry=e.makeTargetEntry,Module._ParseFuncOrColumn=e.ParseFuncOrColumn,Module._select_common_type=e.select_common_type,Module._coerce_to_common_type=e.coerce_to_common_type,Module._select_common_collation=e.select_common_collation,Module._contain_vars_of_level=e.contain_vars_of_level,Module._expandNSItemAttrs=e.expandNSItemAttrs,Module._transformSortClause=e.transformSortClause,Module._addRangeTableEntryForSubquery=e.addRangeTableEntryForSubquery,Module._assign_list_collations=e.assign_list_collations,Module._expandNSItemVars=e.expandNSItemVars,Module._makeAlias=e.makeAlias,Module._exprCollation=e.exprCollation,Module._markTargetListOrigins=e.markTargetListOrigins,Module._transformDistinctClause=e.transformDistinctClause,Module._addRangeTableEntryForJoin=e.addRangeTableEntryForJoin,Module._list_truncate=e.list_truncate,Module._makeVar=e.makeVar,Module._analyze_requires_snapshot=e.analyze_requires_snapshot,Module._get_tle_by_resno=e.get_tle_by_resno,Module._makeNullConst=e.makeNullConst,Module._get_sort_group_operators=e.get_sort_group_operators,Module._refnameNamespaceItem=e.refnameNamespaceItem,Module._getRTEPermissionInfo=e.getRTEPermissionInfo,Module._locate_var_of_level=e.locate_var_of_level,Module._setup_parser_errposition_callback=e.setup_parser_errposition_callback,Module._cancel_parser_errposition_callback=e.cancel_parser_errposition_callback,Module._makeBoolean=e.makeBoolean,Module._makeInteger=e.makeInteger,Module._defGetInt32=e.defGetInt32,Module._makeSimpleA_Expr=e.makeSimpleA_Expr,Module._makeTypeName=e.makeTypeName,Module._SystemTypeName=e.SystemTypeName,Module._makeFuncCall=e.makeFuncCall,Module._makeA_Expr=e.makeA_Expr,Module._list_make4_impl=e.list_make4_impl,Module._addTargetToSortList=e.addTargetToSortList,Module._locate_agg_of_level=e.locate_agg_of_level,Module._list_intersection_int=e.list_intersection_int,Module._get_sortgroupclause_tle=e.get_sortgroupclause_tle,Module._list_member_int=e.list_member_int,Module._list_union_int=e.list_union_int,Module._makeFuncExpr=e.makeFuncExpr,Module._get_rte_attribute_name=e.get_rte_attribute_name,Module._expression_tree_mutator_impl=e.expression_tree_mutator_impl,Module._IncrementVarSublevelsUp=e.IncrementVarSublevelsUp,Module._checkNameSpaceConflicts=e.checkNameSpaceConflicts,Module._addRangeTableEntryForENR=e.addRangeTableEntryForENR,Module._addRangeTableEntry=e.addRangeTableEntry,Module._FigureColname=e.FigureColname,Module._addRangeTableEntryForFunction=e.addRangeTableEntryForFunction,Module._coerce_to_specific_type=e.coerce_to_specific_type,Module._typenameTypeIdAndMod=e.typenameTypeIdAndMod,Module._get_typcollation=e.get_typcollation,Module._markNullableIfNeeded=e.markNullableIfNeeded,Module._markVarForSelectPriv=e.markVarForSelectPriv,Module._coerce_type=e.coerce_type,Module._LookupFuncName=e.LookupFuncName,Module._parserOpenTable=e.parserOpenTable,Module._strip_implicit_coercions=e.strip_implicit_coercions,Module._colNameToVar=e.colNameToVar,Module._op_hashjoinable=e.op_hashjoinable,Module._get_commutator=e.get_commutator,Module._get_ordering_op_properties=e.get_ordering_op_properties,Module._can_coerce_type=e.can_coerce_type,Module._get_sortgroupref_tle=e.get_sortgroupref_tle,Module._assignSortGroupRef=e.assignSortGroupRef,Module._targetIsInSortList=e.targetIsInSortList,Module._contain_aggs_of_level=e.contain_aggs_of_level,Module._find_coercion_pathway=e.find_coercion_pathway,Module._typeidType=e.typeidType,Module._typeTypeCollation=e.typeTypeCollation,Module._typeLen=e.typeLen,Module._typeByVal=e.typeByVal,Module._get_type_category_preferred=e.get_type_category_preferred,Module._type_is_enum=e.type_is_enum,Module._verify_common_type=e.verify_common_type,Module._type_is_range=e.type_is_range,Module._bms_del_member=e.bms_del_member,Module._list_member=e.list_member,Module._raw_expression_tree_walker_impl=e.raw_expression_tree_walker_impl,Module._type_is_rowtype=e.type_is_rowtype,Module._scanNSItemForColumn=e.scanNSItemForColumn,Module._make_op=e.make_op,Module._make_scalar_array_op=e.make_scalar_array_op,Module._makeBoolConst=e.makeBoolConst,Module._count_nonjunk_tlist_entries=e.count_nonjunk_tlist_entries,Module._getTypeInputInfo=e.getTypeInputInfo,Module._get_typlenbyval=e.get_typlenbyval,Module._makeWholeRowVar=e.makeWholeRowVar,Module._expandRTE=e.expandRTE,Module._contain_var_clause=e.contain_var_clause,Module._jsonb_in=e.jsonb_in,Module._get_func_prokind=e.get_func_prokind,Module._escape_json=e.escape_json,Module._geterrcode=e.geterrcode,Module._bit_in=e.bit_in,Module._repalloc0=e.repalloc0,Module._bms_union=e.bms_union,Module._varstr_levenshtein_less_equal=e.varstr_levenshtein_less_equal,Module._get_atttypetypmodcoll=e.get_atttypetypmodcoll,Module._raw_parser=e.raw_parser,Module._errsave_start=e.errsave_start,Module._errsave_finish=e.errsave_finish,Module._makeColumnDef=e.makeColumnDef,Module._GetDefaultOpClass=e.GetDefaultOpClass,Module._transformIndexStmt=e.transformIndexStmt,Module._ChooseRelationName=e.ChooseRelationName,Module._deparse_context_for=e.deparse_context_for,Module._deparse_expression=e.deparse_expression,Module._expression_planner=e.expression_planner,Module._scanner_init=e.scanner_init,Module._scanner_finish=e.scanner_finish,Module._core_yylex=e.core_yylex,Module._isxdigit=e.isxdigit,Module._scanner_isspace=e.scanner_isspace,Module._truncate_identifier=e.truncate_identifier,Module._ScanKeywordLookup=e.ScanKeywordLookup,Module._pg_verifymbstr=e.pg_verifymbstr,Module._downcase_truncate_identifier=e.downcase_truncate_identifier,Module._pg_strtoint32_safe=e.pg_strtoint32_safe,Module._downcase_identifier=e.downcase_identifier,Module._pg_database_encoding_max_length=e.pg_database_encoding_max_length,Module._RenameSchema=e.RenameSchema,Module._check_can_set_role=e.check_can_set_role,Module._namein=e.namein,Module._BlockSampler_Init=e.BlockSampler_Init,Module._reservoir_init_selection_state=e.reservoir_init_selection_state,Module._reservoir_get_next_S=e.reservoir_get_next_S,Module._sampler_random_fract=e.sampler_random_fract,Module._pgstat_report_analyze=e.pgstat_report_analyze,Module._attribute_is_analyzable=e.attribute_is_analyzable,Module._std_typanalyze=e.std_typanalyze,Module._BlockSampler_HasMore=e.BlockSampler_HasMore,Module._BlockSampler_Next=e.BlockSampler_Next,Module._Async_Notify=e.Async_Notify,Module._dsa_pin=e.dsa_pin,Module._dshash_create=e.dshash_create,Module._dsa_get_handle=e.dsa_get_handle,Module._dshash_get_hash_table_handle=e.dshash_get_hash_table_handle,Module._dshash_attach=e.dshash_attach,Module._dshash_find_or_insert_extended=e.dshash_find_or_insert_extended,Module._dshash_release_lock=e.dshash_release_lock,Module._dshash_find=e.dshash_find,Module._dshash_delete_entry=e.dshash_delete_entry,Module._dshash_seq_init=e.dshash_seq_init,Module._dshash_seq_next=e.dshash_seq_next,Module._dshash_delete_current=e.dshash_delete_current,Module._dshash_seq_term=e.dshash_seq_term,Module._dshash_memcmp=e.dshash_memcmp,Module._dshash_memcpy=e.dshash_memcpy,Module._OpenPipeStream=e.OpenPipeStream,Module._pg_is_ascii=e.pg_is_ascii,Module._ClosePipeStream=e.ClosePipeStream,Module._fix_opfuncids=e.fix_opfuncids,Module._PreventCommandIfReadOnly=e.PreventCommandIfReadOnly,Module._BeginCopyFrom=e.BeginCopyFrom,Module._EndCopyFrom=e.EndCopyFrom,Module._ProcessCopyOptions=e.ProcessCopyOptions,Module._pg_strtoint64=e.pg_strtoint64,Module._CopyFromErrorCallback=e.CopyFromErrorCallback,Module._bms_make_singleton=e.bms_make_singleton,Module._ExecInitRangeTable=e.ExecInitRangeTable,Module._ExecInitResultRelation=e.ExecInitResultRelation,Module._ExecInitQual=e.ExecInitQual,Module._contain_volatile_functions=e.contain_volatile_functions,Module._NextCopyFrom=e.NextCopyFrom,Module._ExecCloseResultRelations=e.ExecCloseResultRelations,Module._ExecCloseRangeTableRelations=e.ExecCloseRangeTableRelations,Module._ExecComputeStoredGenerated=e.ExecComputeStoredGenerated,Module._ExecConstraints=e.ExecConstraints,Module._ExecInsertIndexTuples=e.ExecInsertIndexTuples,Module._build_column_default=e.build_column_default,Module._ExecInitExpr=e.ExecInitExpr,Module._fileno=e.fileno,Module._NextCopyFromRawFields=e.NextCopyFromRawFields,Module._resetStringInfo=e.resetStringInfo,Module._pq_copymsgbytes=e.pq_copymsgbytes,Module._pg_encoding_max_length=e.pg_encoding_max_length,Module._pg_plan_query=e.pg_plan_query,Module._PushCopiedSnapshot=e.PushCopiedSnapshot,Module._UpdateActiveSnapshotCommandId=e.UpdateActiveSnapshotCommandId,Module._CreateQueryDesc=e.CreateQueryDesc,Module._ExecutorStart=e.ExecutorStart,Module._ExecutorFinish=e.ExecutorFinish,Module._ExecutorEnd=e.ExecutorEnd,Module._FreeQueryDesc=e.FreeQueryDesc,Module._ExecutorRun=e.ExecutorRun,Module._pg_server_to_any=e.pg_server_to_any,Module._fwrite=e.fwrite,Module._composite_to_json=e.composite_to_json,Module._CreateTableAsRelExists=e.CreateTableAsRelExists,Module._QueryRewrite=e.QueryRewrite,Module._DefineRelation=e.DefineRelation,Module._strpbrk=e.strpbrk,Module._rmdir=e.rmdir,Module._atof=e.atof,Module._int8in=e.int8in,Module._oidin=e.oidin,Module._GetCommandTagEnum=e.GetCommandTagEnum,Module._CreateCommandTag=e.CreateCommandTag,Module._GetCommandTagName=e.GetCommandTagName,Module._NewExplainState=e.NewExplainState,Module._ExplainBeginOutput=e.ExplainBeginOutput,Module._ExplainEndOutput=e.ExplainEndOutput,Module._ExplainOpenGroup=e.ExplainOpenGroup,Module._ExplainPrintPlan=e.ExplainPrintPlan,Module._ExplainIndentText=e.ExplainIndentText,Module._ExplainPropertyInteger=e.ExplainPropertyInteger,Module._ExplainCloseGroup=e.ExplainCloseGroup,Module._ExplainPropertyFloat=e.ExplainPropertyFloat,Module._ExplainPrintTriggers=e.ExplainPrintTriggers,Module._ExplainPropertyUInteger=e.ExplainPropertyUInteger,Module._ExplainPropertyText=e.ExplainPropertyText,Module._GetConfigOptionByName=e.GetConfigOptionByName,Module._ExplainPrintJITSummary=e.ExplainPrintJITSummary,Module._ExplainPropertyBool=e.ExplainPropertyBool,Module._appendStringInfoSpaces=e.appendStringInfoSpaces,Module._ExplainQueryText=e.ExplainQueryText,Module._ExplainQueryParameters=e.ExplainQueryParameters,Module._get_func_namespace=e.get_func_namespace,Module._escape_xml=e.escape_xml,Module._ApplyExtensionExplainOption=e.ApplyExtensionExplainOption,Module._GetExplainExtensionId=e.GetExplainExtensionId,Module._GetExplainExtensionState=e.GetExplainExtensionState,Module._SetExplainExtensionState=e.SetExplainExtensionState,Module._RegisterExtensionExplainOption=e.RegisterExtensionExplainOption,Module._GUCCheckExplainExtensionOption=e.GUCCheckExplainExtensionOption,Module._GUCCheckBooleanExplainOption=e.GUCCheckBooleanExplainOption,Module._strtol=e.strtol,Module._get_extension_schema=e.get_extension_schema,Module._get_function_sibling_type=e.get_function_sibling_type,Module._GetSysCacheHashValue=e.GetSysCacheHashValue,Module._CreateSchemaCommand=e.CreateSchemaCommand,Module._get_rel_type_id=e.get_rel_type_id,Module._set_config_option=e.set_config_option,Module._pg_any_to_server=e.pg_any_to_server,Module._DirectFunctionCall4Coll=e.DirectFunctionCall4Coll,Module._replace_text=e.replace_text,Module._ProcessUtility=e.ProcessUtility,Module._CleanQuerytext=e.CleanQuerytext,Module._GetForeignDataWrapper=e.GetForeignDataWrapper,Module._CreateExprContext=e.CreateExprContext,Module._EnsurePortalSnapshotExists=e.EnsurePortalSnapshotExists,Module._CheckIndexCompatible=e.CheckIndexCompatible,Module._op_input_types=e.op_input_types,Module._ResolveOpClass=e.ResolveOpClass,Module._get_opclass_family=e.get_opclass_family,Module._get_opfamily_member_for_cmptype=e.get_opfamily_member_for_cmptype,Module._RangeVarCallbackMaintainsTable=e.RangeVarCallbackMaintainsTable,Module._make_new_heap=e.make_new_heap,Module._finish_heap_swap=e.finish_heap_swap,Module._pgstat_count_truncate=e.pgstat_count_truncate,Module._SPI_connect=e.SPI_connect,Module._SPI_exec=e.SPI_exec,Module._SPI_execute=e.SPI_execute,Module._SPI_getvalue=e.SPI_getvalue,Module._generate_operator_clause=e.generate_operator_clause,Module._SPI_finish=e.SPI_finish,Module._CreateTransientRelDestReceiver=e.CreateTransientRelDestReceiver,Module._MemoryContextSetIdentifier=e.MemoryContextSetIdentifier,Module._checkExprHasSubLink=e.checkExprHasSubLink,Module._MemoryContextSetParent=e.MemoryContextSetParent,Module._copyParamList=e.copyParamList,Module._SetTuplestoreDestReceiverParams=e.SetTuplestoreDestReceiverParams,Module._tuplestore_rescan=e.tuplestore_rescan,Module._MemoryContextDeleteChildren=e.MemoryContextDeleteChildren,Module._GetCachedPlan=e.GetCachedPlan,Module._makeParamList=e.makeParamList,Module._ReleaseCachedPlan=e.ReleaseCachedPlan,Module._bms_equal=e.bms_equal,Module._func_volatile=e.func_volatile,Module._SharedFileSetInit=e.SharedFileSetInit,Module._ConditionVariablePrepareToSleep=e.ConditionVariablePrepareToSleep,Module._BufFileOpenFileSet=e.BufFileOpenFileSet,Module._InitResultRelInfo=e.InitResultRelInfo,Module._RenameRelationInternal=e.RenameRelationInternal,Module._ExecForceStoreHeapTuple=e.ExecForceStoreHeapTuple,Module._SharedFileSetAttach=e.SharedFileSetAttach,Module._BufFileCreateFileSet=e.BufFileCreateFileSet,Module._register_label_provider=e.register_label_provider,Module._DefineSequence=e.DefineSequence,Module._AlterSequence=e.AlterSequence,Module._RangeVarCallbackOwnsRelation=e.RangeVarCallbackOwnsRelation,Module._nextval=e.nextval,Module._textToQualifiedNameList=e.textToQualifiedNameList,Module._nextval_internal=e.nextval_internal,Module._setval_oid=e.setval_oid,Module._tuplestore_gettupleslot=e.tuplestore_gettupleslot,Module._list_delete=e.list_delete,Module._tuplestore_end=e.tuplestore_end,Module._list_append_unique=e.list_append_unique,Module._get_rel_relam=e.get_rel_relam,Module._contain_mutable_functions=e.contain_mutable_functions,Module._RemoveRelations=e.RemoveRelations,Module._ExecuteTruncateGuts=e.ExecuteTruncateGuts,Module._AlterTableLookupRelation=e.AlterTableLookupRelation,Module._AlterTable=e.AlterTable,Module._AlterTableInternal=e.AlterTableInternal,Module._AlterTableGetLockLevel=e.AlterTableGetLockLevel,Module._pg_get_indexdef_string=e.pg_get_indexdef_string,Module._ExecStoreAllNullTuple=e.ExecStoreAllNullTuple,Module._chmod=e.chmod,Module._ChangeVarNodes=e.ChangeVarNodes,Module._tuplestore_begin_heap=e.tuplestore_begin_heap,Module._tuplestore_puttupleslot=e.tuplestore_puttupleslot,Module._ExecUpdateLockMode=e.ExecUpdateLockMode,Module._bms_copy=e.bms_copy,Module._strtoint=e.strtoint,Module._strtod=e.strtod,Module._plain_crypt_verify=e.plain_crypt_verify,Module._ProcessConfigFile=e.ProcessConfigFile,Module._pgl_exit=e.pgl_exit,Module._pg_strncasecmp=e.pg_strncasecmp,Module._guc_free=e.guc_free,Module._ExecReScan=e.ExecReScan,Module._ExecAsyncResponse=e.ExecAsyncResponse,Module._ExecAsyncRequestDone=e.ExecAsyncRequestDone,Module._ExecAsyncRequestPending=e.ExecAsyncRequestPending,Module._ExprEvalPushStep=e.ExprEvalPushStep,Module._lookup_rowtype_tupdesc_copy=e.lookup_rowtype_tupdesc_copy,Module._ExecInitExprWithParams=e.ExecInitExprWithParams,Module._ExecInitExprList=e.ExecInitExprList,Module._ExecGetResultType=e.ExecGetResultType,Module._ExecInitExtraTupleSlot=e.ExecInitExtraTupleSlot,Module._MakeExpandedObjectReadOnlyInternal=e.MakeExpandedObjectReadOnlyInternal,Module._tuplesort_puttupleslot=e.tuplesort_puttupleslot,Module._ArrayGetNItems=e.ArrayGetNItems,Module._expanded_record_fetch_field=e.expanded_record_fetch_field,Module._json_validate=e.json_validate,Module._JsonbValueToJsonb=e.JsonbValueToJsonb,Module._numeric_out=e.numeric_out,Module._boolout=e.boolout,Module._bool_int4=e.bool_int4,Module._lookup_rowtype_tupdesc_domain=e.lookup_rowtype_tupdesc_domain,Module._MemoryContextGetParent=e.MemoryContextGetParent,Module._DeleteExpandedObject=e.DeleteExpandedObject,Module._CreateStandaloneExprContext=e.CreateStandaloneExprContext,Module._ExecFindJunkAttributeInTlist=e.ExecFindJunkAttributeInTlist,Module._standard_ExecutorStart=e.standard_ExecutorStart,Module._ExecInitNode=e.ExecInitNode,Module._standard_ExecutorRun=e.standard_ExecutorRun,Module._standard_ExecutorFinish=e.standard_ExecutorFinish,Module._standard_ExecutorEnd=e.standard_ExecutorEnd,Module._ExecEndNode=e.ExecEndNode,Module._MakeTupleTableSlot=e.MakeTupleTableSlot,Module._ExecWithCheckOptions=e.ExecWithCheckOptions,Module._ExecInitScanTupleSlot=e.ExecInitScanTupleSlot,Module._TupleDescGetAttInMetadata=e.TupleDescGetAttInMetadata,Module._BuildTupleFromCStrings=e.BuildTupleFromCStrings,Module._InputFunctionCall=e.InputFunctionCall,Module._list_delete_ptr=e.list_delete_ptr,Module._FreeExprContext=e.FreeExprContext,Module._ExecAssignExprContext=e.ExecAssignExprContext,Module._ExecAssignProjectionInfo=e.ExecAssignProjectionInfo,Module._ExecOpenScanRelation=e.ExecOpenScanRelation,Module._bms_intersect=e.bms_intersect,Module._GetAttributeByName=e.GetAttributeByName,Module._GetAttributeByNum=e.GetAttributeByNum,Module._ExecGetReturningSlot=e.ExecGetReturningSlot,Module._ExecGetResultRelCheckAsUser=e.ExecGetResultRelCheckAsUser,Module._MemoryContextRegisterResetCallback=e.MemoryContextRegisterResetCallback,Module._cached_function_compile=e.cached_function_compile,Module._CommandIsReadOnly=e.CommandIsReadOnly,Module._InstrUpdateTupleCount=e.InstrUpdateTupleCount,Module._tuplesort_begin_heap=e.tuplesort_begin_heap,Module._AggCheckCallContext=e.AggCheckCallContext,Module._tuplesort_gettupleslot=e.tuplesort_gettupleslot,Module._bms_del_members=e.bms_del_members,Module._AddWaitEventToSet=e.AddWaitEventToSet,Module._GetNumRegisteredWaitEvents=e.GetNumRegisteredWaitEvents,Module._tuplestore_clear=e.tuplestore_clear,Module._get_attstatsslot=e.get_attstatsslot,Module._free_attstatsslot=e.free_attstatsslot,Module._tuplesort_reset=e.tuplesort_reset,Module._bms_nonempty_difference=e.bms_nonempty_difference,Module._datum_image_hash=e.datum_image_hash,Module._tuplesort_rescan=e.tuplesort_rescan,Module._WinGetPartitionLocalMemory=e.WinGetPartitionLocalMemory,Module._WinGetCurrentPosition=e.WinGetCurrentPosition,Module._WinGetPartitionRowCount=e.WinGetPartitionRowCount,Module._WinGetFuncArgInPartition=e.WinGetFuncArgInPartition,Module._WinGetFuncArgCurrent=e.WinGetFuncArgCurrent,Module._SPI_connect_ext=e.SPI_connect_ext,Module._SPI_commit=e.SPI_commit,Module._CopyErrorData=e.CopyErrorData,Module._FlushErrorState=e.FlushErrorState,Module._ReThrowError=e.ReThrowError,Module._SPI_commit_and_chain=e.SPI_commit_and_chain,Module._SPI_rollback=e.SPI_rollback,Module._SPI_rollback_and_chain=e.SPI_rollback_and_chain,Module._SPI_freetuptable=e.SPI_freetuptable,Module._SPI_execute_extended=e.SPI_execute_extended,Module._SPI_execute_plan=e.SPI_execute_plan,Module._SPI_execp=e.SPI_execp,Module._SPI_execute_plan_extended=e.SPI_execute_plan_extended,Module._SPI_execute_plan_with_paramlist=e.SPI_execute_plan_with_paramlist,Module._SPI_execute_with_args=e.SPI_execute_with_args,Module._SPI_prepare=e.SPI_prepare,Module._SPI_prepare_extended=e.SPI_prepare_extended,Module._SPI_keepplan=e.SPI_keepplan,Module._SPI_saveplan=e.SPI_saveplan,Module._SPI_freeplan=e.SPI_freeplan,Module._SPI_copytuple=e.SPI_copytuple,Module._SPI_returntuple=e.SPI_returntuple,Module._SPI_modifytuple=e.SPI_modifytuple,Module._SPI_fnumber=e.SPI_fnumber,Module._SPI_fname=e.SPI_fname,Module._SPI_getbinval=e.SPI_getbinval,Module._SPI_gettype=e.SPI_gettype,Module._SPI_gettypeid=e.SPI_gettypeid,Module._SPI_getrelname=e.SPI_getrelname,Module._SPI_palloc=e.SPI_palloc,Module._SPI_repalloc=e.SPI_repalloc,Module._SPI_pfree=e.SPI_pfree,Module._SPI_datumTransfer=e.SPI_datumTransfer,Module._datumTransfer=e.datumTransfer,Module._SPI_cursor_open_with_args=e.SPI_cursor_open_with_args,Module._SPI_cursor_open_with_paramlist=e.SPI_cursor_open_with_paramlist,Module._SPI_cursor_parse_open=e.SPI_cursor_parse_open,Module._SPI_cursor_find=e.SPI_cursor_find,Module._SPI_cursor_fetch=e.SPI_cursor_fetch,Module._SPI_scroll_cursor_fetch=e.SPI_scroll_cursor_fetch,Module._SPI_scroll_cursor_move=e.SPI_scroll_cursor_move,Module._SPI_cursor_close=e.SPI_cursor_close,Module._SPI_plan_is_valid=e.SPI_plan_is_valid,Module._SPI_result_code_string=e.SPI_result_code_string,Module._SPI_plan_get_plan_sources=e.SPI_plan_get_plan_sources,Module._SPI_plan_get_cached_plan=e.SPI_plan_get_cached_plan,Module._SPI_register_relation=e.SPI_register_relation,Module._create_queryEnv=e.create_queryEnv,Module._register_ENR=e.register_ENR,Module._SPI_register_trigger_data=e.SPI_register_trigger_data,Module._tuplestore_tuple_count=e.tuplestore_tuple_count,Module._GetUserMapping=e.GetUserMapping,Module._GetForeignTable=e.GetForeignTable,Module._GetForeignColumnOptions=e.GetForeignColumnOptions,Module._initClosestMatch=e.initClosestMatch,Module._updateClosestMatch=e.updateClosestMatch,Module._getClosestMatch=e.getClosestMatch,Module._GetExistingLocalJoinPath=e.GetExistingLocalJoinPath,Module._pathkeys_contained_in=e.pathkeys_contained_in,Module._bloom_create=e.bloom_create,Module._bloom_free=e.bloom_free,Module._bloom_add_element=e.bloom_add_element,Module._bloom_lacks_element=e.bloom_lacks_element,Module._bloom_prop_bits_set=e.bloom_prop_bits_set,Module._dshash_detach=e.dshash_detach,Module._dshash_destroy=e.dshash_destroy,Module._dshash_delete_key=e.dshash_delete_key,Module._dshash_memhash=e.dshash_memhash,Module._tag_hash=e.tag_hash,Module._dshash_strcmp=e.dshash_strcmp,Module._dshash_strhash=e.dshash_strhash,Module._dshash_strcpy=e.dshash_strcpy,Module._ldexp=e.ldexp,Module._pg_b64_enc_len=e.pg_b64_enc_len,Module._pg_b64_encode=e.pg_b64_encode,Module._gai_strerror=e.gai_strerror,Module._bind=e.bind,Module._pgl_connect=e.pgl_connect,Module._pgl_send=e.pgl_send,Module._pgl_recv=e.pgl_recv,Module._libpqsrv_is_valid_proxy_option=e.libpqsrv_is_valid_proxy_option,Module._be_lo_unlink=e.be_lo_unlink,Module._text_to_cstring_buffer=e.text_to_cstring_buffer,Module._feof=e.feof,Module._pg_mb2wchar_with_len=e.pg_mb2wchar_with_len,Module._pg_regcomp=e.pg_regcomp,Module._pg_regerror=e.pg_regerror,Module._freeaddrinfo=e.freeaddrinfo,Module._pgl_getsockname=e.pgl_getsockname,Module._pgl_setsockopt=e.pgl_setsockopt,Module._pgl_fcntl=e.pgl_fcntl,Module._listen=e.listen,Module._accept=e.accept,Module._utime=e.utime,Module._pq_buffer_remaining_data=e.pq_buffer_remaining_data,Module._pgl_getsockopt=e.pgl_getsockopt,Module._pq_sendtext=e.pq_sendtext,Module._pq_sendfloat4=e.pq_sendfloat4,Module._pq_sendfloat8=e.pq_sendfloat8,Module._pq_begintypsend=e.pq_begintypsend,Module._pq_endtypsend=e.pq_endtypsend,Module._pq_getmsgfloat4=e.pq_getmsgfloat4,Module._pq_getmsgfloat8=e.pq_getmsgfloat8,Module._pq_getmsgtext=e.pq_getmsgtext,Module._pg_strtoint32=e.pg_strtoint32,Module._main=e.__main_argc_argv,Module._pgl_getuid=e.pgl_getuid,Module._getenv=e.getenv,Module._bms_subset_compare=e.bms_subset_compare,Module._bms_singleton_member=e.bms_singleton_member,Module._bms_get_singleton_member=e.bms_get_singleton_member,Module._bms_membership=e.bms_membership,Module._RegisterExtensibleNodeMethods=e.RegisterExtensibleNodeMethods,Module._list_make5_impl=e.list_make5_impl,Module._GetMemoryChunkContext=e.GetMemoryChunkContext,Module._list_insert_nth=e.list_insert_nth,Module._list_member_ptr=e.list_member_ptr,Module._list_delete_int=e.list_delete_int,Module._list_intersection=e.list_intersection,Module._list_append_unique_ptr=e.list_append_unique_ptr,Module._list_append_unique_int=e.list_append_unique_int,Module._list_concat_unique_int=e.list_concat_unique_int,Module._make_opclause=e.make_opclause,Module._exprIsLengthCoercion=e.exprIsLengthCoercion,Module._outToken=e.outToken,Module._outBitmapset=e.outBitmapset,Module._outNode=e.outNode,Module._appendStringInfoStringQuoted=e.appendStringInfoStringQuoted,Module._EnableQueryId=e.EnableQueryId,Module._ComputeConstantLengths=e.ComputeConstantLengths,Module._nodeRead=e.nodeRead,Module._pg_strtok=e.pg_strtok,Module._debackslash=e.debackslash,Module._GetPlannerExtensionId=e.GetPlannerExtensionId,Module._exp2=e.exp2,Module._find_base_rel=e.find_base_rel,Module._add_path=e.add_path,Module._create_sort_path=e.create_sort_path,Module._get_agg_clause_costs=e.get_agg_clause_costs,Module._grouping_is_sortable=e.grouping_is_sortable,Module._estimate_num_groups=e.estimate_num_groups,Module._create_projection_path=e.create_projection_path,Module._set_baserel_size_estimates=e.set_baserel_size_estimates,Module._get_func_support=e.get_func_support,Module._clauselist_selectivity=e.clauselist_selectivity,Module._get_tablespace_page_costs=e.get_tablespace_page_costs,Module._cost_qual_eval=e.cost_qual_eval,Module._pull_varnos=e.pull_varnos,Module._cost_sort=e.cost_sort,Module._get_sortgrouplist_exprs=e.get_sortgrouplist_exprs,Module._get_attavgwidth=e.get_attavgwidth,Module._make_restrictinfo=e.make_restrictinfo,Module._setup_eclass_member_iterator=e.setup_eclass_member_iterator,Module._eclass_member_iterator_next=e.eclass_member_iterator_next,Module._remove_nulling_relids=e.remove_nulling_relids,Module._get_mergejoin_opfamilies=e.get_mergejoin_opfamilies,Module._generate_implied_equalities_for_column=e.generate_implied_equalities_for_column,Module._eclass_useful_for_merging=e.eclass_useful_for_merging,Module._join_clause_is_movable_to=e.join_clause_is_movable_to,Module._get_plan_rowmark=e.get_plan_rowmark,Module._is_pseudo_constant_for_index=e.is_pseudo_constant_for_index,Module._update_mergeclause_eclasses=e.update_mergeclause_eclasses,Module._pull_vars_of_level=e.pull_vars_of_level,Module._find_join_rel=e.find_join_rel,Module._make_canonical_pathkey=e.make_canonical_pathkey,Module._get_sortgroupref_clause_noerr=e.get_sortgroupref_clause_noerr,Module._get_relids_in_jointree=e.get_relids_in_jointree,Module._op_mergejoinable=e.op_mergejoinable,Module._extract_actual_clauses=e.extract_actual_clauses,Module._tlist_member=e.tlist_member,Module._change_plan_targetlist=e.change_plan_targetlist,Module._make_foreignscan=e.make_foreignscan,Module._find_nonnullable_rels=e.find_nonnullable_rels,Module._setup_simple_rel_arrays=e.setup_simple_rel_arrays,Module._standard_planner=e.standard_planner,Module._flatten_join_alias_vars=e.flatten_join_alias_vars,Module._SS_process_sublinks=e.SS_process_sublinks,Module._add_new_columns_to_pathtarget=e.add_new_columns_to_pathtarget,Module._copy_pathtarget=e.copy_pathtarget,Module._contain_nonstrict_functions=e.contain_nonstrict_functions,Module._get_translated_update_targetlist=e.get_translated_update_targetlist,Module._add_row_identity_var=e.add_row_identity_var,Module._SetPlannerGlobalExtensionState=e.SetPlannerGlobalExtensionState,Module._SetRelOptInfoExtensionState=e.SetRelOptInfoExtensionState,Module._get_rel_all_updated_cols=e.get_rel_all_updated_cols,Module._get_baserel_parampathinfo=e.get_baserel_parampathinfo,Module._create_foreignscan_path=e.create_foreignscan_path,Module._create_foreign_join_path=e.create_foreign_join_path,Module._create_foreign_upper_path=e.create_foreign_upper_path,Module._adjust_limit_rows_costs=e.adjust_limit_rows_costs,Module._add_to_flat_tlist=e.add_to_flat_tlist,Module._get_fn_expr_variadic=e.get_fn_expr_variadic,Module._get_fn_expr_argtype=e.get_fn_expr_argtype,Module._pgl_shmdt=e.pgl_shmdt,Module._pgl_shmctl=e.pgl_shmctl,Module._pgl_shmat=e.pgl_shmat,Module._mmap=e.mmap,Module._pgl_shmget=e.pgl_shmget,Module._pgl_munmap=e.pgl_munmap,Module._SignalHandlerForConfigReload=e.SignalHandlerForConfigReload,Module._SignalHandlerForShutdownRequest=e.SignalHandlerForShutdownRequest,Module._procsignal_sigusr1_handler=e.procsignal_sigusr1_handler,Module._die=e.die,Module._ConditionalLockDatabaseObject=e.ConditionalLockDatabaseObject,Module._pgstat_beinit=e.pgstat_beinit,Module._pgstat_bestart_initial=e.pgstat_bestart_initial,Module._pgstat_bestart_final=e.pgstat_bestart_final,Module._RegisterBackgroundWorker=e.RegisterBackgroundWorker,Module._WaitForBackgroundWorkerStartup=e.WaitForBackgroundWorkerStartup,Module._open=e.open,Module._GetConfigOption=e.GetConfigOption,Module._puts=e.puts,Module._fopen=e.fopen,Module._fclose=e.fclose,Module._fputc=e.fputc,Module._ftello=e.ftello,_malloc=Module._malloc=e.malloc,Module._free=e.free,Module._realloc=e.realloc,Module._pg_reg_getinitialstate=e.pg_reg_getinitialstate,Module._pg_reg_getfinalstate=e.pg_reg_getfinalstate,Module._pg_reg_getnumoutarcs=e.pg_reg_getnumoutarcs,Module._pg_reg_getoutarcs=e.pg_reg_getoutarcs,Module._pg_reg_getnumcolors=e.pg_reg_getnumcolors,Module._pg_reg_colorisbegin=e.pg_reg_colorisbegin,Module._pg_reg_colorisend=e.pg_reg_colorisend,Module._pg_reg_getnumcharacters=e.pg_reg_getnumcharacters,Module._pg_reg_getcharacters=e.pg_reg_getcharacters,Module._OutputPluginPrepareWrite=e.OutputPluginPrepareWrite,Module._OutputPluginWrite=e.OutputPluginWrite,Module._array_contains_nulls=e.array_contains_nulls,Module._CacheRegisterRelcacheCallback=e.CacheRegisterRelcacheCallback,Module._hash_seq_term=e.hash_seq_term,Module._FreeErrorData=e.FreeErrorData,Module._RelidByRelfilenumber=e.RelidByRelfilenumber,Module._GetRunningTransactionData=e.GetRunningTransactionData,Module._SnapBuildRestoreSnapshot=e.SnapBuildRestoreSnapshot,Module._destroyStringInfo=e.destroyStringInfo,Module._WaitLatchOrSocket=e.WaitLatchOrSocket,Module._BufFileTell=e.BufFileTell,Module._get_row_security_policies=e.get_row_security_policies,Module._import_attribute_statistics=e.import_attribute_statistics,Module._delete_attribute_statistics=e.delete_attribute_statistics,Module._HasRelationExtStatistics=e.HasRelationExtStatistics,Module._int4in=e.int4in,Module._import_relation_statistics=e.import_relation_statistics,Module._extract_variadic_args=e.extract_variadic_args,Module._errhidestmt=e.errhidestmt,Module._errhidecontext=e.errhidecontext,Module._ShmemRequestHashWithOpts=e.ShmemRequestHashWithOpts,Module._hash_search_with_hash_value=e.hash_search_with_hash_value,Module._LockBufHdr=e.LockBufHdr,Module._EvictUnpinnedBuffer=e.EvictUnpinnedBuffer,Module._EvictAllUnpinnedBuffers=e.EvictAllUnpinnedBuffers,Module._EvictRelUnpinnedBuffers=e.EvictRelUnpinnedBuffers,Module._MarkDirtyUnpinnedBuffer=e.MarkDirtyUnpinnedBuffer,Module._MarkDirtyRelUnpinnedBuffers=e.MarkDirtyRelUnpinnedBuffers,Module._MarkDirtyAllUnpinnedBuffers=e.MarkDirtyAllUnpinnedBuffers,_calloc=Module._calloc=e.calloc,Module._BufFileExportFileSet=e.BufFileExportFileSet,Module._BufFileRead=e.BufFileRead,Module._copy_file=e.copy_file,Module._fdatasync=e.fdatasync,Module._truncate=e.truncate,Module._dup=e.dup,Module._AcquireExternalFD=e.AcquireExternalFD,Module._mkdir=e.mkdir,Module._pgl_popen=e.pgl_popen,Module._pgl_pclose=e.pgl_pclose,Module._closedir=e.closedir,Module._opendir=e.opendir,Module._readdir=e.readdir,Module._GetNamedDSMSegment=e.GetNamedDSMSegment,Module._pgl_atexit=e.pgl_atexit,Module._RequestAddinShmemSpace=e.RequestAddinShmemSpace,Module._RegisterShmemCallbacks=e.RegisterShmemCallbacks,Module._BackendXidGetPid=e.BackendXidGetPid,Module._hash_estimate_size=e.hash_estimate_size,Module._ShmemInitStruct=e.ShmemInitStruct,Module._pg_numa_init=e.pg_numa_init,Module._sysconf=e.sysconf,Module._pg_numa_query_pages=e.pg_numa_query_pages,Module._pg_get_shmem_pagesize=e.pg_get_shmem_pagesize,Module._ShmemInitHash=e.ShmemInitHash,Module._LockAcquire=e.LockAcquire,Module._LockRelease=e.LockRelease,Module._pgl_poll=e.pgl_poll,Module._GetLockmodeName=e.GetLockmodeName,Module._GetNamedLWLockTranche=e.GetNamedLWLockTranche,Module._RequestNamedLWLockTranche=e.RequestNamedLWLockTranche,Module._LWLockHeldByMe=e.LWLockHeldByMe,Module._LWLockHeldByMeInMode=e.LWLockHeldByMeInMode,Module._ProcessStartupPacket=e.ProcessStartupPacket,Module._pg_ulltoa_n=e.pg_ulltoa_n,_htons=e.htons,_htonl=e.htonl,Module._pgl_startPGlite=e.pgl_startPGlite,Module._pgl_pq_flush=e.pgl_pq_flush,Module._pgl_getMyProcPort=e.pgl_getMyProcPort,Module._pgl_sendConnData=e.pgl_sendConnData,Module._PostgresMainLongJmp=e.PostgresMainLongJmp,Module._PostgresMainLoopOnce=e.PostgresMainLoopOnce,Module._PostgresSendReadyForQueryIfNecessary=e.PostgresSendReadyForQueryIfNecessary,Module._GetCommandLogLevel=e.GetCommandLogLevel,Module._standard_ProcessUtility=e.standard_ProcessUtility,Module._lookup_ts_dictionary_cache=e.lookup_ts_dictionary_cache,Module._get_tsearch_config_filename=e.get_tsearch_config_filename,Module._str_tolower=e.str_tolower,Module._readstoplist=e.readstoplist,Module._searchstoplist=e.searchstoplist,Module._tsearch_readline_begin=e.tsearch_readline_begin,Module._tsearch_readline=e.tsearch_readline,Module._tsearch_readline_end=e.tsearch_readline_end,Module._stringToQualifiedNameList=e.stringToQualifiedNameList,Module._getTSCurrentConfig=e.getTSCurrentConfig,Module._to_tsvector_byid=e.to_tsvector_byid,Module._t_isalnum_with_len=e.t_isalnum_with_len,Module._pg_database_locale=e.pg_database_locale,Module._t_isalnum_cstr=e.t_isalnum_cstr,Module._pg_mblen_unbounded=e.pg_mblen_unbounded,Module._get_restriction_variable=e.get_restriction_variable,Module._pg_mblen_range=e.pg_mblen_range,Module._MemoryContextAllocHuge=e.MemoryContextAllocHuge,Module._fseek=e.fseek,Module._WaitEventExtensionNew=e.WaitEventExtensionNew,Module._isalnum=e.isalnum,Module._regprocedurein=e.regprocedurein,Module._is_member_of_role=e.is_member_of_role,Module._expand_array=e.expand_array,Module._exp=e.exp,Module._arraycontsel=e.arraycontsel,Module._arraycontjoinsel=e.arraycontjoinsel,Module._initArrayResult=e.initArrayResult,Module._array_create_iterator=e.array_create_iterator,Module._array_iterate=e.array_iterate,Module._array_free_iterator=e.array_free_iterator,Module._ArrayGetIntegerTypmods=e.ArrayGetIntegerTypmods,Module._boolin=e.boolin,Module._pg_detoast_datum_slice=e.pg_detoast_datum_slice,Module._byteaeq=e.byteaeq,Module._bytealt=e.bytealt,Module._byteale=e.byteale,Module._byteagt=e.byteagt,Module._byteage=e.byteage,Module._byteacmp=e.byteacmp,Module.___multi3=e.__multi3,Module._cash_cmp=e.cash_cmp,Module._int64_to_numeric=e.int64_to_numeric,Module._numeric_div=e.numeric_div,Module._numeric_round=e.numeric_round,Module._j2date=e.j2date,Module._EncodeDateOnly=e.EncodeDateOnly,Module._EncodeSpecialDate=e.EncodeSpecialDate,Module._date_eq=e.date_eq,Module._date_lt=e.date_lt,Module._date_le=e.date_le,Module._date_gt=e.date_gt,Module._date_ge=e.date_ge,Module._date_cmp=e.date_cmp,Module._date_mi=e.date_mi,Module._date2timestamp_safe=e.date2timestamp_safe,Module._date2timestamptz_safe=e.date2timestamptz_safe,Module._date_cmp_timestamp=e.date_cmp_timestamp,Module._date_cmp_timestamptz=e.date_cmp_timestamptz,Module._timestamp_cmp_date=e.timestamp_cmp_date,Module._timestamptz_cmp_date=e.timestamptz_cmp_date,Module._timestamp2date_safe=e.timestamp2date_safe,Module._timestamp2tm=e.timestamp2tm,Module._timestamptz2date_safe=e.timestamptz2date_safe,Module._time2tm=e.time2tm,Module._EncodeTimeOnly=e.EncodeTimeOnly,Module._time_eq=e.time_eq,Module._time_lt=e.time_lt,Module._time_le=e.time_le,Module._time_gt=e.time_gt,Module._time_ge=e.time_ge,Module._time_cmp=e.time_cmp,Module._time_mi_time=e.time_mi_time,Module._timetz2tm=e.timetz2tm,Module._timetz_cmp=e.timetz_cmp,Module._pg_tolower=e.pg_tolower,Module._pg_toupper=e.pg_toupper,Module._EncodeDateTime=e.EncodeDateTime,Module._TransferExpandedObject=e.TransferExpandedObject,Module._forkname_to_number=e.forkname_to_number,Module._numeric_abs=e.numeric_abs,Module._numeric_lt=e.numeric_lt,Module._numeric_ge=e.numeric_ge,Module._numeric_add=e.numeric_add,Module._numeric_sub=e.numeric_sub,Module._numeric_mul=e.numeric_mul,Module._numeric_int8=e.numeric_int8,Module._err_generic_string=e.err_generic_string,Module._domain_check=e.domain_check,Module._enum_lt=e.enum_lt,Module._enum_le=e.enum_le,Module._enum_ge=e.enum_ge,Module._enum_gt=e.enum_gt,Module._enum_cmp=e.enum_cmp,Module._make_expanded_record_from_typeid=e.make_expanded_record_from_typeid,Module._make_expanded_record_from_tupdesc=e.make_expanded_record_from_tupdesc,Module._make_expanded_record_from_exprecord=e.make_expanded_record_from_exprecord,Module._expanded_record_set_tuple=e.expanded_record_set_tuple,Module._expanded_record_fetch_tupdesc=e.expanded_record_fetch_tupdesc,Module._expanded_record_get_tuple=e.expanded_record_get_tuple,Module._deconstruct_expanded_record=e.deconstruct_expanded_record,Module._expanded_record_lookup_field=e.expanded_record_lookup_field,Module._expanded_record_set_field_internal=e.expanded_record_set_field_internal,Module._expanded_record_set_fields=e.expanded_record_set_fields,Module._float4in_internal=e.float4in_internal,Module._strtof=e.strtof,Module._float_to_shortest_decimal_buf=e.float_to_shortest_decimal_buf,Module._float8in=e.float8in,Module._float8in_internal=e.float8in_internal,Module._float8out=e.float8out,Module._float8out_internal=e.float8out_internal,Module._float8pl=e.float8pl,Module._float4_cmp_internal=e.float4_cmp_internal,Module._btfloat4cmp=e.btfloat4cmp,Module._btfloat8cmp=e.btfloat8cmp,Module._btfloat48cmp=e.btfloat48cmp,Module._btfloat84cmp=e.btfloat84cmp,Module._dtoi4=e.dtoi4,Module._dtoi2=e.dtoi2,Module._cbrt=e.cbrt,Module._dexp=e.dexp,Module._log10=e.log10,Module._dacos=e.dacos,Module._acos=e.acos,Module._dasin=e.dasin,Module._asin=e.asin,Module._datan=e.datan,Module._atan=e.atan,Module._datan2=e.datan2,Module._atan2=e.atan2,Module._dcos=e.dcos,Module._cos=e.cos,Module._dcot=e.dcot,Module._tan=e.tan,Module._dsin=e.dsin,Module._sin=e.sin,Module._dtan=e.dtan,Module._fmod=e.fmod,Module._degrees=e.degrees,Module._dpi=e.dpi,Module._radians=e.radians,Module._sinh=e.sinh,Module._cosh=e.cosh,Module._tanh=e.tanh,Module._asinh=e.asinh,Module._acosh=e.acosh,Module._atanh=e.atanh,Module._float8_accum=e.float8_accum,Module._float8_stddev_pop=e.float8_stddev_pop,Module._float8_stddev_samp=e.float8_stddev_samp,Module._frexp=e.frexp,Module._strcat=e.strcat,Module._asc_tolower=e.asc_tolower,Module._str_toupper=e.str_toupper,Module._pg_strfold=e.pg_strfold,Module._numeric_power=e.numeric_power,Module._dtoi8=e.dtoi8,Module._int8out=e.int8out,Module._fseeko=e.fseeko,Module._int4_bool=e.int4_bool,Module._int8pl=e.int8pl,Module._int84=e.int84,Module._int82=e.int82,Module._json_in=e.json_in,Module._EncodeSpecialTimestamp=e.EncodeSpecialTimestamp,Module._pushJsonbValue=e.pushJsonbValue,Module._numeric_int2=e.numeric_int2,Module._numeric_int4=e.numeric_int4,Module._numeric_float4=e.numeric_float4,Module._numeric_float8=e.numeric_float8,Module._numeric_normalize=e.numeric_normalize,Module._numeric_cmp=e.numeric_cmp,Module._numeric_eq=e.numeric_eq,Module._hash_numeric=e.hash_numeric,Module._hash_numeric_extended=e.hash_numeric_extended,Module._int2_numeric=e.int2_numeric,Module._int4_numeric=e.int4_numeric,Module._int8_numeric=e.int8_numeric,Module._float4_numeric=e.float4_numeric,Module._float8_numeric=e.float8_numeric,Module._numeric_uminus=e.numeric_uminus,Module._ltrim1=e.ltrim1,Module._rtrim1=e.rtrim1,Module._btrim1=e.btrim1,Module._numeric_ceil=e.numeric_ceil,Module._numeric_floor=e.numeric_floor,Module._timestamp_cmp=e.timestamp_cmp,Module._timestamp_cmp_timestamptz_internal=e.timestamp_cmp_timestamptz_internal,Module._pg_wchar2mb_with_len=e.pg_wchar2mb_with_len,Module._macaddr_cmp=e.macaddr_cmp,Module._macaddr_lt=e.macaddr_lt,Module._macaddr_le=e.macaddr_le,Module._macaddr_eq=e.macaddr_eq,Module._macaddr_ge=e.macaddr_ge,Module._macaddr_gt=e.macaddr_gt,Module._macaddr8_cmp=e.macaddr8_cmp,Module._macaddr8_lt=e.macaddr8_lt,Module._macaddr8_le=e.macaddr8_le,Module._macaddr8_eq=e.macaddr8_eq,Module._macaddr8_ge=e.macaddr8_ge,Module._macaddr8_gt=e.macaddr8_gt,Module._current_query=e.current_query,Module._generate_collation_name=e.generate_collation_name,Module._get_fn_expr_arg_stable=e.get_fn_expr_arg_stable,Module._unpack_sql_state=e.unpack_sql_state,Module._get_fn_expr_rettype=e.get_fn_expr_rettype,Module._btnamecmp=e.btnamecmp,Module._inet_in=e.inet_in,Module._network_cmp=e.network_cmp,Module._convert_network_to_scalar=e.convert_network_to_scalar,Module._numeric_sign=e.numeric_sign,Module._numeric_gt=e.numeric_gt,Module._numeric_le=e.numeric_le,Module._numeric_mod=e.numeric_mod,Module._numeric_sqrt=e.numeric_sqrt,Module.___divti3=e.__divti3,Module._numeric_exp=e.numeric_exp,Module._numeric_ln=e.numeric_ln,Module._numeric_log=e.numeric_log,Module._oidout=e.oidout,Module._tuplesort_skiptuples=e.tuplesort_skiptuples,Module._interval_mi=e.interval_mi,Module._setlocale=e.setlocale,Module._newlocale=e.newlocale,Module._strftime_l=e.strftime_l,Module._freelocale=e.freelocale,Module._pg_utf_mblen_private=e.pg_utf_mblen_private,Module._uselocale=e.uselocale,Module._strcoll_l=e.strcoll_l,Module._strxfrm_l=e.strxfrm_l,Module._towlower_l=e.towlower_l,Module._towupper_l=e.towupper_l,Module._iswdigit_l=e.iswdigit_l,Module._iswalpha_l=e.iswalpha_l,Module._iswupper_l=e.iswupper_l,Module._iswlower_l=e.iswlower_l,Module._iswprint_l=e.iswprint_l,Module._iswpunct_l=e.iswpunct_l,Module._iswspace_l=e.iswspace_l,Module._iswxdigit_l=e.iswxdigit_l,Module._isdigit_l=e.isdigit_l,Module._isxdigit_l=e.isxdigit_l,Module._toupper_l=e.toupper_l,Module._tolower_l=e.tolower_l,Module._drandom=e.drandom,Module._quote_ident=e.quote_ident,Module._textregexeq=e.textregexeq,Module._text_substr=e.text_substr,Module._regexp_split_to_array=e.regexp_split_to_array,Module._regclassin=e.regclassin,Module._regtypeout=e.regtypeout,Module._regconfigout=e.regconfigout,Module._pg_get_indexdef_columns_extended=e.pg_get_indexdef_columns_extended,Module._pg_get_querydef=e.pg_get_querydef,Module._strcspn=e.strcspn,Module._generic_restriction_selectivity=e.generic_restriction_selectivity,Module._genericcostestimate=e.genericcostestimate,Module._tidin=e.tidin,Module._tidout=e.tidout,Module._timestamp_in=e.timestamp_in,Module._timestamp2timestamptz_safe=e.timestamp2timestamptz_safe,Module._timestamptz2timestamp_safe=e.timestamptz2timestamp_safe,Module._timestamp_eq=e.timestamp_eq,Module._timestamp_lt=e.timestamp_lt,Module._timestamp_gt=e.timestamp_gt,Module._timestamp_le=e.timestamp_le,Module._timestamp_ge=e.timestamp_ge,Module._timestamp_cmp_timestamptz=e.timestamp_cmp_timestamptz,Module._timestamptz_cmp_timestamp=e.timestamptz_cmp_timestamp,Module._interval_eq=e.interval_eq,Module._interval_lt=e.interval_lt,Module._interval_gt=e.interval_gt,Module._interval_le=e.interval_le,Module._interval_ge=e.interval_ge,Module._interval_cmp=e.interval_cmp,Module._timestamp_mi=e.timestamp_mi,Module._interval_um=e.interval_um,Module._tsquery_requires_match=e.tsquery_requires_match,Module._TS_execute_ternary=e.TS_execute_ternary,Module._has_fn_opclass_options=e.has_fn_opclass_options,Module._uuid_in=e.uuid_in,Module._uuid_out=e.uuid_out,Module._uuid_cmp=e.uuid_cmp,Module._gen_random_uuid=e.gen_random_uuid,Module._varbit_in=e.varbit_in,Module._biteq=e.biteq,Module._bitlt=e.bitlt,Module._bitle=e.bitle,Module._bitgt=e.bitgt,Module._bitge=e.bitge,Module._bitcmp=e.bitcmp,Module._bitlength=e.bitlength,Module._bpchareq=e.bpchareq,Module._bpcharlt=e.bpcharlt,Module._bpcharle=e.bpcharle,Module._bpchargt=e.bpchargt,Module._bpcharge=e.bpcharge,Module._bpcharcmp=e.bpcharcmp,Module._text_substr_no_len=e.text_substr_no_len,Module._texteq=e.texteq,Module._text_lt=e.text_lt,Module._text_le=e.text_le,Module._text_gt=e.text_gt,Module._text_ge=e.text_ge,Module._bttextcmp=e.bttextcmp,Module._btnametextcmp=e.btnametextcmp,Module._bttextnamecmp=e.bttextnamecmp,Module._scan_identifier=e.scan_identifier,Module._to_hex32=e.to_hex32,Module._text_left=e.text_left,Module._text_right=e.text_right,Module._text_reverse=e.text_reverse,Module._varstr_levenshtein=e.varstr_levenshtein,Module._wcslen=e.wcslen,Module._pg_xml_init=e.pg_xml_init,Module._xml_ereport=e.xml_ereport,Module._pg_xml_done=e.pg_xml_done,Module._pg_do_encoding_conversion=e.pg_do_encoding_conversion,Module._pg_xml_error_occurred=e.pg_xml_error_occurred,Module._CreateCacheMemoryContext=e.CreateCacheMemoryContext,Module._cfunc_resolve_polymorphic_argtypes=e.cfunc_resolve_polymorphic_argtypes,Module._get_typsubscript=e.get_typsubscript,Module._CachedPlanAllowsSimpleValidityCheck=e.CachedPlanAllowsSimpleValidityCheck,Module._CachedPlanIsSimplyValid=e.CachedPlanIsSimplyValid,Module._GetCachedExpression=e.GetCachedExpression,Module._FreeCachedExpression=e.FreeCachedExpression,Module._ReleaseAllPlanCacheRefsInOwner=e.ReleaseAllPlanCacheRefsInOwner,Module._SearchSysCache=e.SearchSysCache,Module._lookup_rowtype_tupdesc_noerror=e.lookup_rowtype_tupdesc_noerror,Module._abort=e.abort,Module._in_error_recursion_trouble=e.in_error_recursion_trouble,Module._pg_vfprintf=e.pg_vfprintf,Module._pgl_longjmp=e.pgl_longjmp,Module._openlog=e.openlog,Module._syslog=e.syslog,Module._GetErrorContextStack=e.GetErrorContextStack,Module._initStringInfoExt=e.initStringInfoExt,Module._closelog=e.closelog,Module._dlsym=e.dlsym,Module._dlopen=e.dlopen,Module._dlerror=e.dlerror,Module._dlclose=e.dlclose,Module._find_rendezvous_variable=e.find_rendezvous_variable,Module._CallerFInfoFunctionCall1=e.CallerFInfoFunctionCall1,Module._CallerFInfoFunctionCall2=e.CallerFInfoFunctionCall2,Module._FunctionCall0Coll=e.FunctionCall0Coll,Module._RelationNameGetTupleDesc=e.RelationNameGetTupleDesc,Module._memcpy=e.memcpy,Module._hash_freeze=e.hash_freeze,Module._chdir=e.chdir,Module._InitializeSessionUserIdStandalone=e.InitializeSessionUserIdStandalone,Module._pg_bindtextdomain=e.pg_bindtextdomain,Module._pg_mblen=e.pg_mblen,Module._check_encoding_conversion_args=e.check_encoding_conversion_args,Module._DefineCustomBoolVariable=e.DefineCustomBoolVariable,Module._DefineCustomIntVariable=e.DefineCustomIntVariable,Module._DefineCustomRealVariable=e.DefineCustomRealVariable,Module._DefineCustomStringVariable=e.DefineCustomStringVariable,Module._DefineCustomEnumVariable=e.DefineCustomEnumVariable,Module._MarkGUCPrefixReserved=e.MarkGUCPrefixReserved,Module._sampler_random_init_state=e.sampler_random_init_state,Module._dsa_trim=e.dsa_trim,Module._MemoryContextUnregisterResetCallback=e.MemoryContextUnregisterResetCallback,Module._pchomp=e.pchomp,Module._PinPortal=e.PinPortal,Module._UnpinPortal=e.UnpinPortal,Module.___lshrti3=e.__lshrti3,Module._realpath=e.realpath,Module._float_to_shortest_decimal_bufn=e.float_to_shortest_decimal_bufn,Module._IsValidJsonNumber=e.IsValidJsonNumber,Module._pg_prng_uint64=e.pg_prng_uint64,Module._makeStringInfoExt=e.makeStringInfoExt,Module._pgl_getpwuid=e.pgl_getpwuid,Module._getcwd=e.getcwd,Module._pthread_mutex_lock=e.pthread_mutex_lock,Module._localeconv=e.localeconv,Module._pthread_mutex_unlock=e.pthread_mutex_unlock,Module._nanosleep=e.nanosleep,Module._sigaction=e.sigaction,Module._strchrnul=e.strchrnul,Module._snprintf=e.snprintf,Module._strerror_r=e.strerror_r,Module._clear_setitimer=e.clear_setitimer,Module._pgl_setPGliteActive=e.pgl_setPGliteActive,Module._pgl_siglongjmp=e.pgl_siglongjmp,Module._pgl_set_system_fn=e.pgl_set_system_fn,Module._pgl_set_popen_fn=e.pgl_set_popen_fn,Module._pgl_set_pclose_fn=e.pgl_set_pclose_fn,Module._pgl_run_atexit_funcs=e.pgl_run_atexit_funcs,Module._pgl_freopen=e.pgl_freopen,Module._fiprintf=e.fiprintf,Module._pgl_set_rw_cbs=e.pgl_set_rw_cbs,Module._vfprintf=e.vfprintf,Module._pthread_key_create=e.pthread_key_create,Module._pthread_getspecific=e.pthread_getspecific,Module._pthread_key_delete=e.pthread_key_delete,Module._pthread_setspecific=e.pthread_setspecific,Module._toupper=e.toupper,Module._iconv_open=e.iconv_open,Module._iconv_close=e.iconv_close,Module._iconv=e.iconv,Module._pthread_mutex_init=e.pthread_mutex_init,Module._pthread_mutex_destroy=e.pthread_mutex_destroy,Module._pthread_cond_init=e.pthread_cond_init,Module._pthread_cond_destroy=e.pthread_cond_destroy,Module._pthread_self=e.pthread_self,Module._pthread_cond_wait=e.pthread_cond_wait,Module._pthread_cond_signal=e.pthread_cond_signal,Module._pthread_once=e.pthread_once,Module.___cxa_atexit=e.__cxa_atexit,Module._fputs=e.fputs,Module._vsnprintf=e.vsnprintf,Module.___small_fprintf=e.__small_fprintf,Module._zcalloc=e.zcalloc,Module._zcfree=e.zcfree,Module.___dynamic_cast=e.__dynamic_cast,Module.___cxa_pure_virtual=e.__cxa_pure_virtual,Module._modf=e.modf,Module._localtime_r=e.localtime_r,Module._strncat=e.strncat,Module._munmap=e.munmap,Module.___ctype_get_mb_cur_max=e.__ctype_get_mb_cur_max,Module.___ctype_tolower_loc=e.__ctype_tolower_loc,Module.___ctype_toupper_loc=e.__ctype_toupper_loc,Module._fdopen=e.fdopen,Module._sqrt=e.sqrt,Module._acosl=e.acosl,Module._aligned_alloc=e.aligned_alloc,Module._atan2l=e.atan2l,___funcs_on_exit=e.__funcs_on_exit,Module._atexit=e.atexit,Module.___cxa_finalize=e.__cxa_finalize,Module._btowc=e.btowc,Module._clock=e.clock,Module._scalbn=e.scalbn,Module._cosl=e.cosl,Module._dladdr=e.dladdr,___dl_seterr=e.__dl_seterr,Module._duplocale=e.duplocale,__emscripten_find_dylib=e._emscripten_find_dylib,Module._memmove=e.memmove,Module._memset=e.memset,Module._fchmod=e.fchmod,Module._fchmodat=e.fchmodat,Module._fchown=e.fchown,Module._fcntl=e.fcntl,Module._fdopendir=e.fdopendir,Module._fma=e.fma,Module._fmax=e.fmax,Module._fmin=e.fmin,Module._fputwc=e.fputwc,Module._ftell=e.ftell,Module._getentropy=e.getentropy,Module._geteuid=e.geteuid,Module._getgid=e.getgid,Module._mbtowc=e.mbtowc,Module._getuid=e.getuid,Module._getwc=e.getwc,Module._gmtime=e.gmtime,Module._mbrtowc=e.mbrtowc,Module._ioctl=e.ioctl,Module._isalpha=e.isalpha,Module._isgraph=e.isgraph,Module._isspace=e.isspace,Module._iswblank_l=e.iswblank_l,Module._iswcntrl_l=e.iswcntrl_l,Module._pthread_cond_broadcast=e.pthread_cond_broadcast,Module._pthread_atfork=e.pthread_atfork,Module._pthread_mutex_trylock=e.pthread_mutex_trylock,Module._pthread_create=e.pthread_create,Module._pthread_join=e.pthread_join,Module._pthread_cond_timedwait=e.pthread_cond_timedwait,Module._pthread_detach=e.pthread_detach,Module._link=e.link,Module._llround=e.llround,Module._localtime=e.localtime,Module._log2=e.log2,Module._logb=e.logb,Module._lround=e.lround,Module._mbrlen=e.mbrlen,Module._mbsnrtowcs=e.mbsnrtowcs,Module._mbsrtowcs=e.mbsrtowcs,Module._memmem=e.memmem,Module._memrchr=e.memrchr,_emscripten_builtin_memalign=e.emscripten_builtin_memalign,Module._socket=e.socket,Module._nextafter=e.nextafter,Module._nextafterf=e.nextafterf,_ntohs=e.ntohs,Module._openat=e.openat,Module._pathconf=e.pathconf,Module._perror=e.perror,Module._iprintf=e.iprintf,Module.___small_printf=e.__small_printf,Module._pthread_mutexattr_getprotocol=e.pthread_mutexattr_getprotocol,Module._pthread_mutexattr_getpshared=e.pthread_mutexattr_getpshared,Module._pthread_mutexattr_getrobust=e.pthread_mutexattr_getrobust,Module._pthread_mutexattr_gettype=e.pthread_mutexattr_gettype,Module._pthread_mutexattr_destroy=e.pthread_mutexattr_destroy,Module._pthread_mutexattr_init=e.pthread_mutexattr_init,Module._pthread_mutexattr_setprotocol=e.pthread_mutexattr_setprotocol,Module._pthread_mutexattr_setpshared=e.pthread_mutexattr_setpshared,Module._pthread_mutexattr_settype=e.pthread_mutexattr_settype,Module._putchar=e.putchar,Module._qsort=e.qsort,Module._srand=e.srand,Module._rand=e.rand,Module._remainder=e.remainder,Module._remove=e.remove,Module._remquo=e.remquo,Module._round=e.round,Module._roundf=e.roundf,Module._select=e.select,__emscripten_timeout=e._emscripten_timeout,Module._sinl=e.sinl,Module._siprintf=e.siprintf,Module._sqrtl=e.sqrtl,Module._vsscanf=e.vsscanf,Module._statvfs=e.statvfs,Module._strcasecmp=e.strcasecmp,Module._strerror=e.strerror,Module._strftime=e.strftime,Module._strncasecmp=e.strncasecmp,Module.___floatsitf=e.__floatsitf,Module.___multf3=e.__multf3,Module.___addtf3=e.__addtf3,Module.___extenddftf2=e.__extenddftf2,Module.___getf2=e.__getf2,Module.___subtf3=e.__subtf3,Module.___divtf3=e.__divtf3,Module.___eqtf2=e.__eqtf2,Module.___letf2=e.__letf2,Module.___trunctfdf2=e.__trunctfdf2,Module._strtold=e.strtold,Module._strtof_l=e.strtof_l,Module._strtod_l=e.strtod_l,Module._strtold_l=e.strtold_l,Module._strtok=e.strtok,Module._strtoull_l=e.strtoull_l,Module._strtoll_l=e.strtoll_l,Module._swprintf=e.swprintf,Module._connect=e.connect,Module._tolower=e.tolower,Module._trunc=e.trunc,Module._ungetc=e.ungetc,Module._ungetwc=e.ungetwc,Module._unlinkat=e.unlinkat,Module._usleep=e.usleep,Module._utimensat=e.utimensat,Module._vasprintf=e.vasprintf,Module._wcrtomb=e.wcrtomb,Module._wcscoll_l=e.wcscoll_l,Module._wcsnrtombs=e.wcsnrtombs,Module._wcstof=e.wcstof,Module._wcstod=e.wcstod,Module._wcstold=e.wcstold,Module._wcstoull=e.wcstoull,Module._wcstoll=e.wcstoll,Module._wcstoul=e.wcstoul,Module._wcstol=e.wcstol,Module._wcsxfrm_l=e.wcsxfrm_l,Module._wctob=e.wctob,Module._wmemchr=e.wmemchr,Module._wmemcmp=e.wmemcmp,_emscripten_get_sbrk_ptr=e.emscripten_get_sbrk_ptr,Module.___ashlti3=e.__ashlti3,Module.___lttf2=e.__lttf2,_setThrew=e.setThrew,__emscripten_tempret_set=e._emscripten_tempret_set,__emscripten_tempret_get=e._emscripten_tempret_get,Module.___fixtfsi=e.__fixtfsi,__emscripten_stack_restore=e._emscripten_stack_restore,__emscripten_stack_alloc=e._emscripten_stack_alloc,_emscripten_stack_get_current=e.emscripten_stack_get_current,___cxa_decrement_exception_refcount=Module.___cxa_decrement_exception_refcount=e.__cxa_decrement_exception_refcount,___cxa_increment_exception_refcount=Module.___cxa_increment_exception_refcount=e.__cxa_increment_exception_refcount,Module.___cxa_bad_cast=e.__cxa_bad_cast,Module.___cxa_bad_typeid=e.__cxa_bad_typeid,Module.___cxa_allocate_exception=e.__cxa_allocate_exception,Module.___cxa_free_exception=e.__cxa_free_exception,Module.___cxa_init_primary_exception=e.__cxa_init_primary_exception,___cxa_get_exception_ptr=Module.___cxa_get_exception_ptr=e.__cxa_get_exception_ptr,Module._recvfrom=e.recvfrom,Module._sendto=e.sendto,Module.___stack_pointer=e.__stack_pointer,Module.___memory_base=e.__memory_base.value,Module._LocalBufferBlockPointers=e.LocalBufferBlockPointers.value,Module._BufferBlocks=e.BufferBlocks.value,Module._wal_level=e.wal_level.value,Module._CurrentMemoryContext=e.CurrentMemoryContext.value,Module._SnapshotAnyData=e.SnapshotAnyData.value,Module._debug_query_string=e.debug_query_string.value,Module._maintenance_work_mem=e.maintenance_work_mem.value,Module.___table_base=e.__table_base.value,wasmTable=e.__indirect_function_table,Module._CritSectionCount=e.CritSectionCount.value,Module._InterruptPending=e.InterruptPending.value,Module._ParallelWorkerNumber=e.ParallelWorkerNumber.value,Module._pg_number_of_ones=e.pg_number_of_ones.value,Module._TopMemoryContext=e.TopMemoryContext.value,Module._MainLWLockArray=e.MainLWLockArray.value,Module._CurrentResourceOwner=e.CurrentResourceOwner.value,Module._MyBackendType=e.MyBackendType.value,Module._work_mem=e.work_mem.value,Module._pg_global_prng_state=e.pg_global_prng_state.value,Module._NBuffers=e.NBuffers.value,Module._XactIsoLevel=e.XactIsoLevel.value,Module._MyDatabaseId=e.MyDatabaseId.value,Module._MyDatabaseTableSpace=e.MyDatabaseTableSpace.value,Module._TTSOpsBufferHeapTuple=e.TTSOpsBufferHeapTuple.value,Module._RecentXmin=e.RecentXmin.value,Module._bsysscan=e.bsysscan.value,Module._CheckXidAlive=e.CheckXidAlive.value,Module._TTSOpsHeapTuple=e.TTSOpsHeapTuple.value,Module._pgWalUsage=e.pgWalUsage.value,Module._pgBufferUsage=e.pgBufferUsage.value,Module._error_context_stack=e.error_context_stack.value,Module._MyLatch=e.MyLatch.value,Module._SnapshotSelfData=e.SnapshotSelfData.value,Module.___THREW__=e.__THREW__.value,Module.___threwValue=e.__threwValue.value,Module._PG_exception_stack=e.PG_exception_stack.value,Module._TTSOpsVirtual=e.TTSOpsVirtual.value,Module._GUC_check_errdetail_string=e.GUC_check_errdetail_string.value,Module._MyProc=e.MyProc.value,Module._TransamVariables=e.TransamVariables.value,Module._TopTransactionContext=e.TopTransactionContext.value,Module._InterruptHoldoffCount=e.InterruptHoldoffCount.value,Module._MyProcPid=e.MyProcPid.value,Module._RmgrTable=e.RmgrTable.value,Module._process_shared_preload_libraries_in_progress=e.process_shared_preload_libraries_in_progress.value,Module._wal_segment_size=e.wal_segment_size.value,Module._XactReadOnly=e.XactReadOnly.value,Module._XactDeferrable=e.XactDeferrable.value,Module._TopTransactionResourceOwner=e.TopTransactionResourceOwner.value,Module._IsBinaryUpgrade=e.IsBinaryUpgrade.value,Module._arch_module_check_errdetail_string=e.arch_module_check_errdetail_string.value,Module._stdout=e.stdout.value,Module._stdin=e.stdin.value,Module._creating_extension=e.creating_extension.value,Module._object_access_hook=e.object_access_hook.value,Module._InvalidObjectAddress=e.InvalidObjectAddress.value,Module._check_function_bodies=e.check_function_bodies.value,Module._post_parse_analyze_hook=e.post_parse_analyze_hook.value,Module._ScanKeywords=e.ScanKeywords.value,Module._None_Receiver=e.None_Receiver.value,Module._explain_per_plan_hook=e.explain_per_plan_hook.value,Module._explain_get_index_name_hook=e.explain_get_index_name_hook.value,Module._explain_per_node_hook=e.explain_per_node_hook.value,Module._CacheMemoryContext=e.CacheMemoryContext.value,Module._SPI_processed=e.SPI_processed.value,Module._SPI_tuptable=e.SPI_tuptable.value,Module._TTSOpsMinimalTuple=e.TTSOpsMinimalTuple.value,Module._check_password_hook=e.check_password_hook.value,Module._ConfigReloadPending=e.ConfigReloadPending.value,Module._max_parallel_maintenance_workers=e.max_parallel_maintenance_workers.value,Module._DateStyle=e.DateStyle.value,Module._ExecutorStart_hook=e.ExecutorStart_hook.value,Module._ExecutorRun_hook=e.ExecutorRun_hook.value,Module._ExecutorFinish_hook=e.ExecutorFinish_hook.value,Module._ExecutorEnd_hook=e.ExecutorEnd_hook.value,Module._ExecutorCheckPerms_hook=e.ExecutorCheckPerms_hook.value,Module._SPI_result=e.SPI_result.value,Module._stderr=e.stderr.value,Module._MyProcPort=e.MyProcPort.value,Module._ClientAuthentication_hook=e.ClientAuthentication_hook.value,Module._set_rel_pathlist_hook=e.set_rel_pathlist_hook.value,Module._cpu_tuple_cost=e.cpu_tuple_cost.value,Module._cpu_operator_cost=e.cpu_operator_cost.value,Module._seq_page_cost=e.seq_page_cost.value,Module._join_path_setup_hook=e.join_path_setup_hook.value,Module._planner_hook=e.planner_hook.value,Module._planner_setup_hook=e.planner_setup_hook.value,Module._planner_shutdown_hook=e.planner_shutdown_hook.value,Module._build_simple_rel_hook=e.build_simple_rel_hook.value,Module._joinrel_setup_hook=e.joinrel_setup_hook.value,Module._QueryCancelPending=e.QueryCancelPending.value,Module._ShutdownRequestPending=e.ShutdownRequestPending.value,Module._MyStartTime=e.MyStartTime.value,Module._cluster_name=e.cluster_name.value,Module._ProcDiePending=e.ProcDiePending.value,Module._application_name=e.application_name.value,Module._row_security_policy_hook_restrictive=e.row_security_policy_hook_restrictive.value,Module._row_security_policy_hook_permissive=e.row_security_policy_hook_permissive.value,Module._BufferDescriptors=e.BufferDescriptors.value,Module._shmem_startup_hook=e.shmem_startup_hook.value,Module._ProcessUtility_hook=e.ProcessUtility_hook.value,Module._IntervalStyle=e.IntervalStyle.value,Module._extra_float_digits=e.extra_float_digits.value,Module._ScanKeywordCategories=e.ScanKeywordCategories.value,Module._pg_crc32_table=e.pg_crc32_table.value,Module._shmem_request_hook=e.shmem_request_hook.value,Module._z_errmsg=e.z_errmsg.value,Module.__length_code=e._length_code.value,Module.__dist_code=e._dist_code.value,___heap_base=e.__heap_base.value}var wasmImports={__assert_fail:___assert_fail,__call_sighandler:___call_sighandler,__cxa_begin_catch:___cxa_begin_catch,__cxa_current_primary_exception:___cxa_current_primary_exception,__cxa_end_catch:___cxa_end_catch,__cxa_find_matching_catch_2:___cxa_find_matching_catch_2,__cxa_find_matching_catch_3:___cxa_find_matching_catch_3,__cxa_rethrow:___cxa_rethrow,__cxa_rethrow_primary_exception:___cxa_rethrow_primary_exception,__cxa_throw:___cxa_throw,__cxa_uncaught_exceptions:___cxa_uncaught_exceptions,__resumeException:___resumeException,__syscall_accept4:___syscall_accept4,__syscall_bind:___syscall_bind,__syscall_chdir:___syscall_chdir,__syscall_chmod:___syscall_chmod,__syscall_connect:___syscall_connect,__syscall_dup:___syscall_dup,__syscall_dup3:___syscall_dup3,__syscall_faccessat:___syscall_faccessat,__syscall_fadvise64:___syscall_fadvise64,__syscall_fallocate:___syscall_fallocate,__syscall_fchmod:___syscall_fchmod,__syscall_fchmodat2:___syscall_fchmodat2,__syscall_fchown32:___syscall_fchown32,__syscall_fchownat:___syscall_fchownat,__syscall_fcntl64:___syscall_fcntl64,__syscall_fdatasync:___syscall_fdatasync,__syscall_fstat64:___syscall_fstat64,__syscall_ftruncate64:___syscall_ftruncate64,__syscall_getcwd:___syscall_getcwd,__syscall_getdents64:___syscall_getdents64,__syscall_getegid32:___syscall_getegid32,__syscall_geteuid32:___syscall_geteuid32,__syscall_getgid32:___syscall_getgid32,__syscall_getuid32:___syscall_getuid32,__syscall_ioctl:___syscall_ioctl,__syscall_linkat:___syscall_linkat,__syscall_listen:___syscall_listen,__syscall_lstat64:___syscall_lstat64,__syscall_mkdirat:___syscall_mkdirat,__syscall_newfstatat:___syscall_newfstatat,__syscall_openat:___syscall_openat,__syscall_pipe2:___syscall_pipe2,__syscall_poll:___syscall_poll,__syscall_readlinkat:___syscall_readlinkat,__syscall_recvfrom:___syscall_recvfrom,__syscall_renameat:___syscall_renameat,__syscall_rmdir:___syscall_rmdir,__syscall_sendto:___syscall_sendto,__syscall_socket:___syscall_socket,__syscall_stat64:___syscall_stat64,__syscall_statfs64:___syscall_statfs64,__syscall_symlinkat:___syscall_symlinkat,__syscall_truncate64:___syscall_truncate64,__syscall_umask:___syscall_umask,__syscall_unlinkat:___syscall_unlinkat,__syscall_utimensat:___syscall_utimensat,_abort_js:__abort_js,_dlopen_js:__dlopen_js,_dlsym_js:__dlsym_js,_emscripten_runtime_keepalive_clear:__emscripten_runtime_keepalive_clear,_emscripten_throw_longjmp:__emscripten_throw_longjmp,_gmtime_js:__gmtime_js,_localtime_js:__localtime_js,_mmap_js:__mmap_js,_munmap_js:__munmap_js,_setitimer_js:__setitimer_js,_tzset_js:__tzset_js,clock_time_get:_clock_time_get,emscripten_date_now:_emscripten_date_now,emscripten_force_exit:_emscripten_force_exit,emscripten_get_heap_max:_emscripten_get_heap_max,emscripten_get_now:_emscripten_get_now,emscripten_resize_heap:_emscripten_resize_heap,environ_get:_environ_get,environ_sizes_get:_environ_sizes_get,exit:_exit,fd_close:_fd_close,fd_fdstat_get:_fd_fdstat_get,fd_pread:_fd_pread,fd_pwrite:_fd_pwrite,fd_read:_fd_read,fd_seek:_fd_seek,fd_sync:_fd_sync,fd_write:_fd_write,getTempRet0:_getTempRet0,getaddrinfo:_getaddrinfo,getnameinfo:_getnameinfo,invoke_di,invoke_i,invoke_id,invoke_ii,invoke_iii,invoke_iiii,invoke_iiiii,invoke_iiiiii,invoke_iiiiiii,invoke_iiiiiiii,invoke_iiiiiiiii,invoke_iiiiiiiiii,invoke_iiiiiiiiiii,invoke_iiiiiiiiiiiiii,invoke_iiiiiiiiiiiiiiiiii,invoke_iiiiiji,invoke_iiiij,invoke_iiij,invoke_iiijjjj,invoke_iij,invoke_iiji,invoke_iijii,invoke_iijj,invoke_iijjjj,invoke_ij,invoke_ijii,invoke_ijiiiii,invoke_ijiiiiii,invoke_ijj,invoke_ijji,invoke_j,invoke_ji,invoke_jii,invoke_jiii,invoke_jiiii,invoke_jiiiii,invoke_jiiiiii,invoke_jiiiiiiiii,invoke_jiij,invoke_jiijj,invoke_jiijjj,invoke_jiijjjj,invoke_jiji,invoke_jjii,invoke_jjiiiii,invoke_v,invoke_vi,invoke_vii,invoke_viii,invoke_viiii,invoke_viiiii,invoke_viiiiii,invoke_viiiiiii,invoke_viiiiiiii,invoke_viiiiiiiii,invoke_viiiiiiiiii,invoke_viiiiiiiiiiii,invoke_viiiiiiiiiiiii,invoke_viiiij,invoke_viiiji,invoke_viij,invoke_viiji,invoke_viijii,invoke_viijiiii,invoke_vij,invoke_viji,invoke_vijiji,invoke_vijjii,invoke_vj,invoke_vji,invoke_vjii,invoke_vjjii,memory:wasmMemory,proc_exit:_proc_exit,random_get:_random_get,sched_yield:_sched_yield,setTempRet0:_setTempRet0};function invoke_ii(e,r){var E=stackSave();try{return getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_vij(e,r,E){var M=stackSave();try{getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function invoke_viiiii(e,r,E,M,C,$n){var qn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_vi(e,r){var E=stackSave();try{getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_v(e){var r=stackSave();try{getWasmTableEntry(e)()}catch(E){if(stackRestore(r),!(E instanceof EmscriptenEH))throw E;_setThrew(1,0)}}function invoke_iii(e,r,E){var M=stackSave();try{return getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function invoke_viii(e,r,E,M){var C=stackSave();try{getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_iiii(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_jii(e,r,E){var M=stackSave();try{return getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;return _setThrew(1,0),0n}}function invoke_iiiii(e,r,E,M,C){var $n=stackSave();try{return getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;_setThrew(1,0)}}function invoke_i(e){var r=stackSave();try{return getWasmTableEntry(e)()}catch(E){if(stackRestore(r),!(E instanceof EmscriptenEH))throw E;_setThrew(1,0)}}function invoke_vii(e,r,E){var M=stackSave();try{getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function invoke_ji(e,r){var E=stackSave();try{return getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;return _setThrew(1,0),0n}}function invoke_jiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn){var Xn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn)}catch(Kn){if(stackRestore(Xn),!(Kn instanceof EmscriptenEH))throw Kn;return _setThrew(1,0),0n}}function invoke_jiiiiii(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;return _setThrew(1,0),0n}}function invoke_vji(e,r,E){var M=stackSave();try{getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function invoke_viiji(e,r,E,M,C){var $n=stackSave();try{getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;_setThrew(1,0)}}function invoke_iiiij(e,r,E,M,C){var $n=stackSave();try{return getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;_setThrew(1,0)}}function invoke_iiiiiiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei,Jn){var ii=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei,Jn)}catch(oi){if(stackRestore(ii),!(oi instanceof EmscriptenEH))throw oi;_setThrew(1,0)}}function invoke_vijiji(e,r,E,M,C,$n){var qn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_viji(e,r,E,M){var C=stackSave();try{getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_iiiiii(e,r,E,M,C,$n){var qn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_viiii(e,r,E,M,C){var $n=stackSave();try{getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;_setThrew(1,0)}}function invoke_iiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn){var Yn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn)}catch(Xn){if(stackRestore(Yn),!(Xn instanceof EmscriptenEH))throw Xn;_setThrew(1,0)}}function invoke_viiiiii(e,r,E,M,C,$n,qn){var jn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;_setThrew(1,0)}}function invoke_iij(e,r,E){var M=stackSave();try{return getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function invoke_iiiiiiiiiiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei,Jn,ii,oi,ri,ni){var Zn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei,Jn,ii,oi,ri,ni)}catch(ti){if(stackRestore(Zn),!(ti instanceof EmscriptenEH))throw ti;_setThrew(1,0)}}function invoke_jiij(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;return _setThrew(1,0),0n}}function invoke_iiiiiii(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;_setThrew(1,0)}}function invoke_vj(e,r){var E=stackSave();try{getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_viiiij(e,r,E,M,C,$n){var qn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_iiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn){var Xn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn)}catch(Kn){if(stackRestore(Xn),!(Kn instanceof EmscriptenEH))throw Kn;_setThrew(1,0)}}function invoke_jiijjjj(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;return _setThrew(1,0),0n}}function invoke_jiijjj(e,r,E,M,C,$n){var qn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;return _setThrew(1,0),0n}}function invoke_viij(e,r,E,M){var C=stackSave();try{getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_viiiiiiii(e,r,E,M,C,$n,qn,jn,Wn){var Yn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn)}catch(Xn){if(stackRestore(Yn),!(Xn instanceof EmscriptenEH))throw Xn;_setThrew(1,0)}}function invoke_viiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn,Xn){var Kn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn,Xn)}catch(ei){if(stackRestore(Kn),!(ei instanceof EmscriptenEH))throw ei;_setThrew(1,0)}}function invoke_jiii(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;return _setThrew(1,0),0n}}function invoke_iiji(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_iijjjj(e,r,E,M,C,$n){var qn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_iiijjjj(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;_setThrew(1,0)}}function invoke_viiiiiii(e,r,E,M,C,$n,qn,jn){var Wn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn)}catch(Yn){if(stackRestore(Wn),!(Yn instanceof EmscriptenEH))throw Yn;_setThrew(1,0)}}function invoke_viiiji(e,r,E,M,C,$n){var qn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_iiiiiiii(e,r,E,M,C,$n,qn,jn){var Wn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn)}catch(Yn){if(stackRestore(Wn),!(Yn instanceof EmscriptenEH))throw Yn;_setThrew(1,0)}}function invoke_iijj(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_jiiii(e,r,E,M,C){var $n=stackSave();try{return getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;return _setThrew(1,0),0n}}function invoke_iiij(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_iijii(e,r,E,M,C){var $n=stackSave();try{return getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;_setThrew(1,0)}}function invoke_jiiiii(e,r,E,M,C,$n){var qn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;return _setThrew(1,0),0n}}function invoke_j(e){var r=stackSave();try{return getWasmTableEntry(e)()}catch(E){if(stackRestore(r),!(E instanceof EmscriptenEH))throw E;return _setThrew(1,0),0n}}function invoke_vjjii(e,r,E,M,C){var $n=stackSave();try{getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;_setThrew(1,0)}}function invoke_ijji(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_viiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn){var Xn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn)}catch(Kn){if(stackRestore(Xn),!(Kn instanceof EmscriptenEH))throw Kn;_setThrew(1,0)}}function invoke_jiijj(e,r,E,M,C){var $n=stackSave();try{return getWasmTableEntry(e)(r,E,M,C)}catch(qn){if(stackRestore($n),!(qn instanceof EmscriptenEH))throw qn;return _setThrew(1,0),0n}}function invoke_jiji(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;return _setThrew(1,0),0n}}function invoke_ijiiiiii(e,r,E,M,C,$n,qn,jn){var Wn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn)}catch(Yn){if(stackRestore(Wn),!(Yn instanceof EmscriptenEH))throw Yn;_setThrew(1,0)}}function invoke_viijii(e,r,E,M,C,$n){var qn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_iiiiiji(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;_setThrew(1,0)}}function invoke_viijiiii(e,r,E,M,C,$n,qn,jn){var Wn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn)}catch(Yn){if(stackRestore(Wn),!(Yn instanceof EmscriptenEH))throw Yn;_setThrew(1,0)}}function invoke_vijjii(e,r,E,M,C,$n){var qn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n)}catch(jn){if(stackRestore(qn),!(jn instanceof EmscriptenEH))throw jn;_setThrew(1,0)}}function invoke_vjii(e,r,E,M){var C=stackSave();try{getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_ijj(e,r,E){var M=stackSave();try{return getWasmTableEntry(e)(r,E)}catch(C){if(stackRestore(M),!(C instanceof EmscriptenEH))throw C;_setThrew(1,0)}}function invoke_jjiiiii(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;return _setThrew(1,0),0n}}function invoke_viiiiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei){var Jn=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei)}catch(ii){if(stackRestore(Jn),!(ii instanceof EmscriptenEH))throw ii;_setThrew(1,0)}}function invoke_viiiiiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei,Jn){var ii=stackSave();try{getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn,Xn,Kn,ei,Jn)}catch(oi){if(stackRestore(ii),!(oi instanceof EmscriptenEH))throw oi;_setThrew(1,0)}}function invoke_di(e,r){var E=stackSave();try{return getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_id(e,r){var E=stackSave();try{return getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_ijii(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;_setThrew(1,0)}}function invoke_ijiiiii(e,r,E,M,C,$n,qn){var jn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn)}catch(Wn){if(stackRestore(jn),!(Wn instanceof EmscriptenEH))throw Wn;_setThrew(1,0)}}function invoke_ij(e,r){var E=stackSave();try{return getWasmTableEntry(e)(r)}catch(M){if(stackRestore(E),!(M instanceof EmscriptenEH))throw M;_setThrew(1,0)}}function invoke_jjii(e,r,E,M){var C=stackSave();try{return getWasmTableEntry(e)(r,E,M)}catch($n){if(stackRestore(C),!($n instanceof EmscriptenEH))throw $n;return _setThrew(1,0),0n}}function invoke_iiiiiiiiiii(e,r,E,M,C,$n,qn,jn,Wn,Yn,Xn){var Kn=stackSave();try{return getWasmTableEntry(e)(r,E,M,C,$n,qn,jn,Wn,Yn,Xn)}catch(ei){if(stackRestore(Kn),!(ei instanceof EmscriptenEH))throw ei;_setThrew(1,0)}}function callMain(e=[]){var r=resolveGlobalSymbol("main").sym;if(r){e.unshift(thisProgram);var E=e.length,M=stackAlloc((E+1)*4),C=M;for(var $n of e)HEAPU32[C>>2]=stringToUTF8OnStack($n),C+=4;HEAPU32[C>>2]=0;try{var qn=r(E,M);return exitJS(qn,!0),qn}catch(jn){return handleException(jn)}}}async function run(e=programArgs){if(preRun(),runDependencies&&await resolveRunDependencies(),!ABORT){initRuntime(),Module.onRuntimeInitialized?.();var r=Module.noInitialRun||!0;r||callMain(e),postRun()}}var wasmExports;return wasmExports=await createWasm(),await run(),quit_=(e,r)=>{throw r},Module}var He=lt,je=He,K=class{constructor(e={results:[],throwOnError:!1,onNotice:void 0,databaseError:null}){this.results=[],this.throwOnError=!1,this.databaseError=null,this.results=e.results||[],this.throwOnError=e.throwOnError||!1,this.onNotice=e.onNotice,this.databaseError=e.databaseError===void 0?null:e.databaseError}},G,$,Q,J,Z,_e,ce,be,ve,re,ne,ie,ue,ae,x,W,D,w,le,I,oe,j,U,O,N,pe,ge,fe,se,y,Ce,Pe,Ee,Ve,Xe,Ye,Ke,Ae,$e,L,Qe,Je,Ze,xe,we,z=class ui extends z$2{constructor(r={},E={}){super(),R$2(this,y),this.POSTGRES_MAIN_LONGJMP=100,this.PGLITE_EXIT_ALIVE=99,R$2(this,G),R$2(this,$,!1),R$2(this,Q,!1),R$2(this,J,!1),R$2(this,Z,!1),R$2(this,_e,new V),R$2(this,ce,new V),R$2(this,be,new V),R$2(this,ve,new V),R$2(this,re,!1),R$2(this,ne),this.debug=0,R$2(this,ie),R$2(this,ue,[]),R$2(this,ae,new pe$1),R$2(this,x),R$2(this,W),R$2(this,D,new Map),R$2(this,w,new Set),R$2(this,le,-1),R$2(this,I,new K),R$2(this,oe,-1),R$2(this,j,[]),R$2(this,U,0),R$2(this,O,new Uint8Array(0)),R$2(this,N,0),R$2(this,pe,-1),R$2(this,ge,-1),R$2(this,fe,-1),this.externalCommandStreamFd=null,R$2(this,se,!1),typeof r=="string"?E={dataDir:r,...E}:E=r,this.dataDir=E.dataDir,E.parsers!==void 0&&(this.parsers={...this.parsers,...E.parsers}),E.serializers!==void 0&&(this.serializers={...this.serializers,...E.serializers}),E?.debug!==void 0&&(this.debug=E.debug),E?.relaxedDurability!==void 0&&x$3(this,Z,E.relaxedDurability),x$3(this,ie,E.extensions??{}),this.waitReady=T$3(this,y,Ee).call(this,E??{})}get ENV(){return this.mod?.ENV}static async create(r,E){let M=typeof r=="string"?{dataDir:r,...E??{}}:r??E??{},C=new ui(M);return await C.waitReady,C}handleExternalCmd(r,E){if(r.startsWith("locale -a")&&E==="r"){let M=this.mod.stringToUTF8OnStack("/pglite/locale-a"),C=this.mod.stringToUTF8OnStack(E);return this.mod._fopen(M,C)}throw new Error("Unhandled cmd")}get Module(){return this.mod}get ready(){return h$1(this,$)&&!h$1(this,Q)&&!h$1(this,J)}get closed(){return h$1(this,J)}async close(){await this._checkReady(),await h$1(this,ce).runExclusive(async()=>{await h$1(this,_e).runExclusive(async()=>{await this._checkReady(),x$3(this,Q,!0)})});for(let r of h$1(this,ue))await r();try{this.mod._pgl_setPGliteActive(0),await this.execProtocol($e$1.end()),this.mod._pgl_run_atexit_funcs()}catch(r){let E=r;E.name==="ExitStatus"&&E.status===0||T$3(this,y,L).call(this,"An error occured while closing the db",r.toString())}finally{this.mod.removeFunction(h$1(this,oe)),this.mod.removeFunction(h$1(this,le))}await this.fs.closeFs(),x$3(this,J,!0),x$3(this,Q,!1),x$3(this,$,!1),x$3(this,se,!1);try{this.mod._emscripten_force_exit(0)}catch(r){T$3(this,y,L).call(this,r),r.status!==0&&T$3(this,y,L).call(this,"Error when exiting",r.toString())}finally{this.mod=void 0}}async[Symbol.asyncDispose](){await this.close()}async _handleBlob(r){x$3(this,x,r?await r.arrayBuffer():void 0)}async _cleanupBlob(){x$3(this,x,void 0)}async _getWrittenBlob(){if(!h$1(this,W))return;let r=new Blob(h$1(this,W));return x$3(this,W,void 0),r}async _checkReady(){if(h$1(this,Q))throw new Error("PGlite is closing");if(h$1(this,J))throw new Error("PGlite is closed");h$1(this,$)||await this.waitReady}execProtocolRawSync(r){let E=this.mod;if(x$3(this,U,0),x$3(this,N,0),x$3(this,j,r),h$1(this,G)||x$3(this,G,T$3(this,y,Ke)),h$1(this,O).length!==ui.DEFAULT_RECV_BUF_SIZE&&x$3(this,O,new Uint8Array(ui.DEFAULT_RECV_BUF_SIZE)),r[0]===88)return new Uint8Array(0);if(r[0]===0)return T$3(this,y,we).call(this,r);try{for(;h$1(this,U)<r.length||E._pq_buffer_remaining_data()>0;){let M;try{M=E.stackSave(),E._PostgresMainLoopOnce()}catch(C){E.stackRestore(M),C.status===this.POSTGRES_MAIN_LONGJMP&&E._PostgresMainLongJmp()}}}finally{E._PostgresSendReadyForQueryIfNecessary(),E._pgl_pq_flush()}return x$3(this,j,[]),h$1(this,N)?new Uint8Array(h$1(this,O).subarray(0,h$1(this,N))):new Uint8Array(0)}async execProtocolRaw(r,{syncToFs:E=!0}={}){let M=this.execProtocolRawSync(r);return E&&await this.syncToFs(),M}async execProtocolRawStream(r,{syncToFs:E=!0,onRawData:M}){x$3(this,G,C=>(M(C),C.length));try{this.execProtocolRawSync(r)}finally{x$3(this,G,void 0)}E&&await this.syncToFs()}async execProtocol(r,{syncToFs:E=!0,throwOnError:M=!0,onNotice:C}={}){x$3(this,I,new K({throwOnError:M,onNotice:C}));let $n=await this.execProtocolRaw(r,{syncToFs:E}),qn=h$1(this,I).databaseError,jn={messages:h$1(this,I).results,data:$n};if(x$3(this,I,new K),x$3(this,G,void 0),M&&qn)throw x$3(this,ae,new pe$1),qn;return jn}async execProtocolStream(r,{syncToFs:E,throwOnError:M=!0,onNotice:C}={}){x$3(this,I,new K({throwOnError:M,onNotice:C})),x$3(this,G,T$3(this,y,Ae)),await this.execProtocolRaw(r,{syncToFs:E});let $n=h$1(this,I).databaseError,qn=h$1(this,I).results;if(x$3(this,I,new K),x$3(this,G,void 0),M&&$n)throw x$3(this,ae,new pe$1),$n;return qn}isInTransaction(){return this.mod._IsTransactionBlock()!==0}async syncToFs(){if(h$1(this,re)){h$1(this,Z)||await h$1(this,ne);return}x$3(this,re,!0),x$3(this,ne,(async()=>{await h$1(this,ve).runExclusive(async()=>{x$3(this,re,!1),await this.fs.syncToFs(h$1(this,Z))})})()),h$1(this,Z)||await h$1(this,ne)}async listen(r,E,M){return this._runExclusiveListen(()=>T$3(this,y,Qe).call(this,r,E,M))}async unlisten(r,E,M){return this._runExclusiveListen(()=>T$3(this,y,Je).call(this,r,E,M))}onNotification(r){return h$1(this,w).add(r),()=>{h$1(this,w).delete(r)}}offNotification(r){h$1(this,w).delete(r)}async dumpDataDir(r){return await h$1(this,_e).runExclusive(async()=>{await this._checkReady();let E=this.dataDir?.split("/").pop()??"pgdata";return this.fs.dumpTar(E,r)})}_runExclusiveQuery(r){return h$1(this,_e).runExclusive(r)}_runExclusiveTransaction(r){return h$1(this,ce).runExclusive(r)}async clone(){return await ui.create({pgDataProxyFs:{fs:this.Module.FS,readOnly:!0,pgDataPath:I$1},extensions:h$1(this,ie)})}_runExclusiveListen(r){return h$1(this,be).runExclusive(r)}callMain(r){return this.mod.callMain(r)}copyToFS(r,E,M){de(this.mod.FS,r,E,M)}};G=new WeakMap,$=new WeakMap,Q=new WeakMap,J=new WeakMap,Z=new WeakMap,_e=new WeakMap,ce=new WeakMap,be=new WeakMap,ve=new WeakMap,re=new WeakMap,ne=new WeakMap,ie=new WeakMap,ue=new WeakMap,ae=new WeakMap,x=new WeakMap,W=new WeakMap,D=new WeakMap,w=new WeakMap,le=new WeakMap,I=new WeakMap,oe=new WeakMap,j=new WeakMap,U=new WeakMap,O=new WeakMap,N=new WeakMap,pe=new WeakMap,ge=new WeakMap,fe=new WeakMap,se=new WeakMap,y=new WeakSet,Ce=function(e){this.debug&&console.debug(e)},Pe=function(e){this.debug&&console.error(e)},Ee=async function(e){if(e.fs)this.fs=e.fs;else{let{dataDir:Xn,fsType:Kn}=Ge(e.dataDir);this.fs=await Ue(Xn,Kn)}let r={},E=[],M=[...this.debug?["-d",this.debug.toString()]:[]];e.pgliteWasmModule||w$1.startArtifactDownload(new URL("/pymex-demo/assets/pglite-CWWuW5br.wasm",import.meta.url)),e.initdbWasmModule||w$1.startArtifactDownload(new URL("/pymex-demo/assets/initdb-D0Jz49v4.wasm",import.meta.url));let C=e.fsBundle?e.fsBundle.arrayBuffer():w$1.getFsBundle(new URL("/pymex-demo/assets/pglite-Nhgtrg8E.data",import.meta.url)),$n;C.then(Xn=>{$n=Xn});let qn=new WebAssembly.Memory({initial:e.initialMemory?e.initialMemory/(64*1024):2048,maximum:32768}),jn={thisProgram:mt,PGLITE_ENV:{},WASM_PREFIX:w$1.WASM_PREFIX,arguments:M,noExitRuntime:!0,wasmMemory:qn,stdin:()=>null,print:Xn=>{if(e.onStdout&&e.onStdout(Xn))return T$3(this,y,Ce).call(this,Xn);T$3(this,y,Ce).call(this,Xn)},printErr:Xn=>{if(e.onStderr&&e.onStderr(Xn))return T$3(this,y,Pe).call(this,Xn);T$3(this,y,Pe).call(this,Xn)},instantiateWasm:(Xn,Kn)=>(w$1.instantiateWasm(Xn,e.pgliteWasmModule??(()=>new URL("/pymex-demo/assets/pglite-CWWuW5br.wasm",import.meta.url))).then(({instance:ei,module:Jn})=>{Kn(ei,Jn)}),{}),getPreloadedPackage:(Xn,Kn)=>{if(Xn==="pglite.data"){if($n.byteLength!==Kn)throw new Error(`Invalid FS bundle size: ${$n.byteLength} !== ${Kn}`);return $n}throw new Error(`Unknown package: ${Xn}`)},preRun:[Xn=>{Xn.onRuntimeInitialized=()=>{T$3(this,y,Ye).call(this,Xn)}},Xn=>{let Kn=Xn.FS.makedev(64,0),ei={open:Jn=>{},close:Jn=>{},read:(Jn,ii,oi,ri,ni)=>{let Zn=h$1(this,x);if(!Zn)throw new Error("No /dev/blob File or Blob provided to read from");let ti=new Uint8Array(Zn);if(ni>=ti.length)return 0;let ai=Math.min(ti.length-ni,ri);for(let ci=0;ci<ai;ci++)ii[oi+ci]=ti[ni+ci];return ai},write:(Jn,ii,oi,ri,ni)=>(h$1(this,W)??x$3(this,W,[]),h$1(this,W).push(ii.slice(oi,oi+ri)),ri),llseek:(Jn,ii,oi)=>{let ri=h$1(this,x);if(!ri)throw new Error("No /dev/blob File or Blob provided to llseek");let ni=ii;if(oi===1?ni+=Jn.position:oi===2&&(ni=new Uint8Array(ri).length),ni<0)throw new Xn.FS.ErrnoError(28);return ni}};Xn.FS.registerDevice(Kn,ei),Xn.FS.mkdev("/dev/blob",Kn)},Xn=>{Xn.ENV.HOME="/home/postgres",Xn.ENV.USER="postgres",Xn.ENV.LOGNAME="postgres",Xn.ENV.PGDATA=I$1,Xn.ENV.PGUSER=e.username??"postgres",Xn.ENV.PGDATABASE=e.database??"postgres",Xn.ENV.LANG=Xn.ENV.LC_COLLATE=Xn.ENV.LC_CTYPE="en_US.UTF-8",Xn.ENV.TZ="UTC",Xn.ENV.PGTZ="UTC",Xn.ENV.PGCLIENTENCODING="UTF8",Xn.ENV.ICU_DATA=Ur,Xn.PGLITE_ENV&&Object.assign(Xn.ENV,Xn.PGLITE_ENV)},Xn=>{if(e.pgDataProxyFs)if(e.pgDataProxyFs.readOnly){let Kn=`/tmp/_pgDataProxyFs_${Date.now()}`;try{Xn.FS.mkdir(Kn),Xn.FS.mount(Xn.PROXYFS,{root:e.pgDataProxyFs.pgDataPath??I$1,fs:e.pgDataProxyFs.fs},Kn),w$1.copyDir(Xn.FS,Kn,I$1,!0),Xn.FS.unmount(Kn)}finally{Xn.FS.rmdir(Kn)}}else Xn.FS.mkdirTree(I$1),Xn.FS.mount(Xn.PROXYFS,{root:e.pgDataProxyFs.pgDataPath??I$1,fs:e.pgDataProxyFs.fs},I$1)}]},{emscriptenOpts:Wn}=await this.fs.init(this,jn);jn=Wn;let Yn=[];for(let[Xn,Kn]of Object.entries(h$1(this,ie)))if(Kn instanceof URL)r[Xn]=Te(Kn);else{let ei=await Kn.setup(this,jn);if(ei.emscriptenOpts&&(jn=ei.emscriptenOpts),ei.namespaceObj){let Jn=this;Jn[Xn]=ei.namespaceObj}ei.bundlePath&&(r[Xn]=Te(ei.bundlePath)),ei.init&&E.push(ei.init),ei.close&&h$1(this,ue).push(ei.close),Yn.push(...ei.sharedPreloadLibraries??[])}if(jn.pg_extensions=r,await C,this.mod=await je(jn),this.mod.FS.chmod("/home/postgres/.pgpass",384),this.mod.FS.chmod(Hr,365),this.mod.FS.chmod(mt,365),await this.fs.initialSyncFs(),e.icuDataDir&&await T$3(this,y,Xe).call(this,e.icuDataDir),e.noInitDb!==!0){if(e.loadDataDir){if(w$1.pathExists(this.mod.FS,I$1+"/PG_VERSION"))throw new Error("Database already exists, cannot load from tarball");T$3(this,y,L).call(this,"pglite: loading data from tarball"),await Kr(this.mod.FS,e.loadDataDir,I$1)}else if(w$1.pathExists(this.mod.FS,I$1+"/PG_VERSION"))T$3(this,y,L).call(this,"pglite: found DB, resuming");else{T$3(this,y,L).call(this,"pglite: no db in filesystem, running initdb");let Xn={...e};Xn.noInitDb=!0,Xn.dataDir=void 0,Xn.extensions=void 0,Xn.loadDataDir=void 0,Xn.fs=void 0;let Kn=this.fs instanceof te;Kn&&(this.mod.FS.mkdirTree(I$1,448),Xn.pgDataProxyFs={fs:this.mod.FS,readOnly:!1,pgDataPath:I$1});let ei=await z.create(Xn);try{let Jn=await pt({pg:ei,debug:e.debug,wasmModule:e.initdbWasmModule,args:e.initDbStartParams});if(Jn.exitCode!==0&&!Jn.stderr.includes("exists but is not empty"))throw new Error("INITDB failed to initialize: "+Jn.stderr);if(!Kn){let ii=await ei.dumpDataDir("none");await Kr(this.mod.FS,ii,I$1)}}finally{await ei.close()}await this.syncToFs()}await Be(this.mod,(...Xn)=>T$3(this,y,L).call(this,...Xn)),T$3(this,y,Ve).call(this,Yn,e),this.mod._pgl_setPGliteActive(1),T$3(this,y,xe).call(this,{pgDataFolder:I$1,startParams:[...e.startParams||z.defaultStartParams,...this.debug?["-d",this.debug.toString()]:[]]}),T$3(this,y,Ze).call(this),x$3(this,$,!0),e.username&&await this.exec(`SET ROLE ${e.username};`),await this._initArrayTypes();for(let Xn of E)await Xn()}},Ve=function(e,r){if(e.length&&!r.postgresqlconf&&(r.postgresqlconf=new Array),r.postgresqlconf){let E=typeof r.postgresqlconf=="string"?r.postgresqlconf:r.postgresqlconf.join(`
`);if(e.length){let M=E.match(/^(shared_preload_libraries\s*=\s*)(.*)$/m);if(M){let C=M[2].split(",").map(qn=>qn.trim()),$n=[...new Set([...C,...e])];E=E.replace(M[0],`${M[1]}${$n.join(",")}`)}else E+=`
shared_preload_libraries=${e.join(",")}`}de(this.mod.FS,`${I$1}/postgresql.conf`,new TextEncoder().encode(E))}},Xe=async function(e){T$3(this,y,L).call(this,`pglite: icuDataDir specified, removing default icu data dir at ${Ur}`),w$1.rmdirRecursive(this.mod.FS,Ur),T$3(this,y,L).call(this,`pglite: loading icu data from tarball ${e}`),this.mod.FS.mkdirTree(Ur),await Kr(this.mod.FS,e,Ur)},Ye=function(e){x$3(this,pe,e.addFunction(r=>(T$3(this,y,L).call(this,`Postgres tried to execute ${e.UTF8ToString(r)}, returning 1.`),1),"pi")),e._pgl_set_system_fn(h$1(this,pe)),x$3(this,ge,e.addFunction((r,E)=>{let M=e.UTF8ToString(E),C=e.UTF8ToString(r);return this.externalCommandStreamFd=this.handleExternalCmd(C,M),this.externalCommandStreamFd},"ppp")),e._pgl_set_popen_fn(h$1(this,ge)),x$3(this,fe,e.addFunction(r=>{if(r===this.externalCommandStreamFd)this.mod._fclose(this.externalCommandStreamFd),this.externalCommandStreamFd=null;else throw`Unhandled pclose ${r}`;T$3(this,y,L).call(this,"pclose_fn",r)},"pi")),e._pgl_set_pclose_fn(h$1(this,fe)),x$3(this,le,e.addFunction((r,E)=>{let M;try{M=this.mod.HEAPU8.subarray(r,r+E)}catch(C){throw console.error("error",C),C}return h$1(this,G).call(this,M)},"ipi")),x$3(this,oe,e.addFunction((r,E)=>{let M=h$1(this,j).length-h$1(this,U);return M>E&&(M=E),this.mod.HEAPU8.set(h$1(this,j).subarray(h$1(this,U),h$1(this,U)+M),r),x$3(this,U,h$1(this,U)+M),M},"ipi")),e._pgl_set_rw_cbs(h$1(this,oe),h$1(this,le))},Ke=function(e){let r=e.slice(),E=h$1(this,N)+r.length;if(E>h$1(this,O).length){let M=h$1(this,O).length+(h$1(this,O).length>>1)+E;E>z.MAX_BUFFER_SIZE&&(E=z.MAX_BUFFER_SIZE);let C=new Uint8Array(M);C.set(h$1(this,O).subarray(0,h$1(this,N))),x$3(this,O,C)}return h$1(this,O).set(r,h$1(this,N)),x$3(this,N,h$1(this,N)+r.length),T$3(this,y,Ae).call(this,r)},Ae=function(e){return h$1(this,ae).parse(e,r=>{let E=T$3(this,y,$e).call(this,r);E&&h$1(this,I).results.push(E)}),e.length},$e=function(e){if(!h$1(this,I).databaseError){if(e instanceof O$2)h$1(this,I).throwOnError&&(h$1(this,I).databaseError=e);else if(e instanceof te$1)this.debug>0&&console.warn(e),h$1(this,I).onNotice&&h$1(this,I).onNotice(e);else if(e instanceof $$1){let r=h$1(this,D).get(e.channel);r&&r.forEach(E=>{queueMicrotask(()=>E(e.payload))}),h$1(this,w).forEach(E=>{queueMicrotask(()=>E(e.channel,e.payload))})}return e}return null},L=function(...e){this.debug>0&&console.log(...e)},Qe=async function(e,r,E){let M=w$1.toPostgresName(e),C=E??this;h$1(this,D).has(M)||h$1(this,D).set(M,new Set),h$1(this,D).get(M).add(r);try{await C.exec(`LISTEN ${e}`)}catch($n){throw h$1(this,D).get(M).delete(r),h$1(this,D).get(M)?.size===0&&h$1(this,D).delete(M),$n}return async $n=>{await this.unlisten(M,r,$n)}},Je=async function(e,r,E){let M=w$1.toPostgresName(e),C=E??this,$n=async()=>{await C.exec(`UNLISTEN ${e}`),h$1(this,D).get(M)?.size===0&&h$1(this,D).delete(M)};r?(h$1(this,D).get(M)?.delete(r),h$1(this,D).get(M)?.size===0&&await $n()):await $n()},Ze=function(){if(h$1(this,se))throw new Error("PGlite single mode already running");this.mod._pgl_startPGlite(),x$3(this,se,!0)},xe=function(e){let r=[...e.startParams,"-D",e.pgDataFolder,this.mod.ENV.PGDATABASE],E=-1;if(E=this.mod.callMain(r),E!==this.PGLITE_EXIT_ALIVE)throw new Error("PGlite failed to initialize properly")},we=function(e){x$3(this,U,0),x$3(this,N,0),x$3(this,j,e);let r=this.mod._pgl_getMyProcPort();if(this.mod._ProcessStartupPacket(r,!0,!0)!==0)throw new Error(`Cannot process startup packet + ${e.toString()}`);return this.mod._pgl_sendConnData(),this.mod._pgl_pq_flush(),x$3(this,j,[]),h$1(this,N)?h$1(this,O).subarray(0,h$1(this,N)):new Uint8Array(0)},z.paths={PG_ROOT:R,PGDATA:I$1,ICU_DATA_PATH:Ur,INITDB_EXE_PATH:Hr,POSTGRES_EXE_PATH:mt},z.DEFAULT_RECV_BUF_SIZE=1*1024*1024,z.MAX_BUFFER_SIZE=Math.pow(2,30),z.defaultStartParams=["--single","-F","-O","-j","-c","search_path=public","-c","exit_on_error=false","-c","log_checkpoints=false","-c","max_worker_processes=0","-c","max_parallel_workers=0","-c","max_parallel_workers_per_gather=0","-c","io_method=sync","-c","max_parallel_maintenance_workers=0"];var We=z;u$2();u$2();u$2();var t=async(e,r)=>({bundlePath:new URL("/pymex-demo/assets/pgcrypto.tar-dt8xMLtD.gz",import.meta.url)}),i={name:"pgcrypto",setup:t};const VERSION_ESQUEMA="54792815159c51a9",PASOS_ESQUEMA=[{nombre:"bootstrap.sql",sql:`create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticator') then
    create role authenticator login noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'app_auth_admin') then
    create role app_auth_admin login noinherit;
  end if;
end
$$;

alter role authenticator password 'pymex-demo-local';
alter role app_auth_admin password 'pymex-demo-local';
grant anon, authenticated to authenticator;

create schema if not exists auth;
revoke all on schema auth from public, anon, authenticated, authenticator;
grant usage on schema auth to app_auth_admin;

create table if not exists auth.users (
  instance_id uuid,
  id uuid primary key default gen_random_uuid(),
  aud text,
  role text,
  email text not null,
  encrypted_password text not null,
  confirmed_at timestamptz,
  raw_app_meta_data jsonb not null default '{}'::jsonb,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmation_token text not null default '',
  recovery_token text not null default '',
  email_change_token text not null default '',
  email_change text not null default ''
);

create unique index if not exists users_email_unique on auth.users(lower(email));
grant select, insert, update, delete on auth.users to app_auth_admin;

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create or replace function auth.role()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.role', true), '');
$$;

grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant execute on function auth.role() to anon, authenticated;
`},{nombre:"pymex_schema_migrations",sql:`create table if not exists public.pymex_schema_migrations (
  version text primary key,
  checksum text not null,
  aplicado_en timestamptz not null default now()
);`},{nombre:"schema.sql",sql:`-- ============================================================================
-- FlorisManager · Esquema de base de datos para Supabase (PostgreSQL)
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Entra a tu proyecto en https://supabase.com
--   2. Menú lateral → "SQL Editor" → "New query"
--   3. Pega TODO este archivo y pulsa "Run".
--
-- Crea las 8 tablas del sistema con sus relaciones (llaves foráneas) e IDs
-- autoincrementales. El orden respeta las dependencias entre tablas.
--
-- NOTA DE SEGURIDAD: al final se activa RLS con políticas abiertas (acceso con
-- la llave anónima), equivalente al modelo actual de localStorage (sin login en
-- la base). Cuando se migre la autenticación, estas políticas deben endurecerse.
-- ============================================================================

-- --- Categorías (OBSOLETA) ---------------------------------------------------
-- La aplicación ya no usa categorías. La tabla y la columna \`flores.categoria_id\`
-- se conservan únicamente para no romper los registros históricos; nada las lee
-- ni las escribe. Ver \`supabase/codigo_flor.sql\`.
create table if not exists categorias (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  creado_en   timestamptz not null default now()
);

-- --- Proveedores ------------------------------------------------------------
create table if not exists proveedores (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  empresa     text not null,
  telefono    text not null,
  correo      text,
  direccion   text,
  creado_en   timestamptz not null default now()
);

-- --- Clientes ---------------------------------------------------------------
create table if not exists clientes (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  telefono    text not null,
  correo      text,
  direccion   text,
  creado_en   timestamptz not null default now()
);

-- --- Flores (Inventario) ----------------------------------------------------
create table if not exists flores (
  id                    bigint generated always as identity primary key,
  -- El código lo asigna un trigger (ver supabase/codigo_flor.sql); nunca el cliente.
  codigo                text not null unique,
  nombre                text not null,
  categoria_id          bigint references categorias(id) on delete restrict, -- obsoleta, siempre NULL en registros nuevos
  color                 text not null,
  precio_compra         numeric(12,2) not null default 0, -- obsoleto: el costo se registra en cada entrada (precio_compra_historico)
  precio_venta          numeric(12,2) not null default 0,
  cantidad_disponible   integer not null default 0,
  stock_minimo          integer not null default 5,
  estado                text not null default 'Activo' check (estado in ('Activo','Inactivo')),
  imagen_url            text,
  descripcion           text,
  actualizado_en        timestamptz not null default now()
);

-- --- Entradas (ingreso de inventario) ---------------------------------------
create table if not exists entradas (
  id                        bigint generated always as identity primary key,
  -- El número lo asigna un trigger (ver supabase/codigos_automaticos.sql).
  numero_entrada            text not null,
  fecha                     date not null,
  flor_id                   bigint not null references flores(id) on delete restrict,
  proveedor_id              bigint references proveedores(id) on delete restrict, -- obsoleto, siempre NULL en registros nuevos
  cantidad                  integer not null check (cantidad > 0),
  precio_compra_historico   numeric(12,2) not null default 0,
  observaciones             text,
  creado_en                 timestamptz not null default now()
);

-- --- Salidas (egreso de inventario) -----------------------------------------
create table if not exists salidas (
  id                bigint generated always as identity primary key,
  numero_salida     text not null,
  fecha             date not null,
  flor_id           bigint not null references flores(id) on delete restrict,
  cantidad          integer not null check (cantidad > 0),
  motivo            text not null check (motivo in ('Venta','Merma','Daño','Uso interno','Otro')),
  observaciones     text,
  creado_en         timestamptz not null default now()
);

-- --- Cotizaciones -----------------------------------------------------------
create table if not exists cotizaciones (
  id                  bigint generated always as identity primary key,
  numero_cotizacion   text not null,
  fecha               date not null,
  cliente_id          bigint not null references clientes(id) on delete restrict,
  subtotal            numeric(12,2) not null default 0,
  total               numeric(12,2) not null default 0,
  observaciones       text,
  estado              text not null default 'Pendiente' check (estado in ('Pendiente','Aprobada','Rechazada')),
  creado_en           timestamptz not null default now()
);

-- --- Detalles de cotización (líneas de cada cotización) ----------------------
create table if not exists cotizacion_detalles (
  id                          bigint generated always as identity primary key,
  cotizacion_id               bigint not null references cotizaciones(id) on delete cascade,
  flor_id                     bigint not null references flores(id) on delete restrict,
  cantidad                    integer not null check (cantidad > 0),
  precio_unitario_historico   numeric(12,2) not null default 0,
  subtotal_linea              numeric(12,2) not null default 0
);

-- Índices útiles para las búsquedas de integridad (candados de borrado) y joins
create index if not exists idx_flores_categoria       on flores(categoria_id);
create index if not exists idx_entradas_flor          on entradas(flor_id);
create index if not exists idx_entradas_proveedor     on entradas(proveedor_id);
create index if not exists idx_salidas_flor           on salidas(flor_id);
create index if not exists idx_cotizaciones_cliente   on cotizaciones(cliente_id);
create index if not exists idx_cotdet_cotizacion      on cotizacion_detalles(cotizacion_id);
create index if not exists idx_cotdet_flor            on cotizacion_detalles(flor_id);

-- ============================================================================
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------
-- Supabase activa RLS por defecto y sin políticas NO deja leer ni escribir.
-- Aquí SOLO se habilita RLS (denegación por defecto). Las políticas granulares
-- (catálogo público, cotización pública controlada y acceso administrativo con
-- Supabase Auth) viven en \`supabase/rls_policies.sql\`.
--
--   ➜ IMPORTANTE: tras ejecutar este archivo, ejecuta también rls_policies.sql,
--     o de lo contrario las tablas quedarán bloqueadas para todos. Después,
--     codigo_flor.sql (código automático de flores) y reservas.sql.
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'categorias','proveedores','clientes','flores',
    'entradas','salidas','cotizaciones','cotizacion_detalles'
  ] loop
    execute format('alter table %I enable row level security;', t);
    -- Limpia la política abierta de versiones anteriores, si existiera.
    execute format('drop policy if exists "acceso_abierto" on %I;', t);
  end loop;
end $$;
`},{nombre:"rls_policies.sql",sql:`-- ============================================================================
-- FlorisManager · Políticas RLS granulares + RPC de cotización pública
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Entra a tu proyecto en https://supabase.com
--   2. Menú lateral → "SQL Editor" → "New query"
--   3. Pega TODO este archivo y pulsa "Run".
--
-- Es IDEMPOTENTE: puedes ejecutarlo las veces que quieras sin duplicar nada.
-- Ejecútalo DESPUÉS de supabase/schema.sql (las tablas ya deben existir).
--
-- ----------------------------------------------------------------------------
-- MODELO DE ACCESO (arquitectura de florería profesional)
-- ----------------------------------------------------------------------------
--   🌸 Catálogo (flores, categorias) ....... LECTURA pública (rol anon).
--   🌸 Cotización pública .................. SOLO vía la función
--        crear_cotizacion_publica() (SECURITY DEFINER). El visitante NUNCA
--        lee ni escribe directamente clientes, cotizaciones ni detalles.
--   👑 Escritura de catálogo / inventario / movimientos / gestión comercial
--        (aprobar, eliminar, etc.) ......... SOLO el administrador autenticado
--        (Supabase Auth → rol authenticated).
--
-- Nota: en esta aplicación TODO usuario autenticado es el administrador (solo se
-- crean usuarios admin en Supabase Auth), por eso el rol \`authenticated\` equivale
-- a "admin". Si en el futuro se agregan usuarios no-admin, habría que refinar las
-- políticas con un claim de rol (p. ej. auth.jwt() ->> 'role').
-- ============================================================================

-- 1) Asegurar RLS activo en las 8 tablas y eliminar la política abierta anterior.
--    (NO usamos FORCE ROW LEVEL SECURITY: la función SECURITY DEFINER de abajo
--     necesita poder escribir saltándose RLS como su dueño.)
do $$
declare t text;
begin
  foreach t in array array[
    'categorias','proveedores','clientes','flores',
    'entradas','salidas','cotizaciones','cotizacion_detalles'
  ] loop
    execute format('alter table %I enable row level security;', t);
    execute format('drop policy if exists "acceso_abierto" on %I;', t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 2) CATÁLOGO PÚBLICO: lectura para cualquiera (anon + authenticated),
--    escritura solo para el administrador autenticado.
-- ----------------------------------------------------------------------------

-- flores (productos / inventario)
drop policy if exists "flores_select_publico" on flores;
create policy "flores_select_publico" on flores
  for select to anon, authenticated using (true);

drop policy if exists "flores_admin_todo" on flores;
create policy "flores_admin_todo" on flores
  for all to authenticated using (true) with check (true);

-- categorias
drop policy if exists "categorias_select_publico" on categorias;
create policy "categorias_select_publico" on categorias
  for select to anon, authenticated using (true);

drop policy if exists "categorias_admin_todo" on categorias;
create policy "categorias_admin_todo" on categorias
  for all to authenticated using (true) with check (true);

-- ----------------------------------------------------------------------------
-- 3) TABLAS ADMINISTRATIVAS: acceso total SOLO para el administrador autenticado.
--    El rol anon no recibe ninguna política -> RLS deniega por defecto
--    (lectura devuelve 0 filas; cualquier escritura directa se rechaza).
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'proveedores','clientes','entradas','salidas',
    'cotizaciones','cotizacion_detalles'
  ] loop
    execute format('drop policy if exists "%s_admin_todo" on %I;', t, t);
    execute format(
      'create policy "%s_admin_todo" on %I for all to authenticated using (true) with check (true);',
      t, t
    );
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 4) COTIZACIÓN PÚBLICA CONTROLADA (SECURITY DEFINER)
-- ----------------------------------------------------------------------------
-- Un visitante sin sesión NO tiene acceso directo a clientes/cotizaciones/
-- detalles. La única vía pública para cotizar es esta función, que corre con los
-- privilegios de su dueño (salta RLS) y expone SOLO lo estrictamente necesario:
--   • Registra al visitante como cliente.
--   • Genera el número correlativo COT-<año>-NNN del lado del servidor.
--   • Toma el precio REAL desde flores.precio_venta (no confía en el cliente,
--     evita manipulación de precios).
--   • Inserta la cotización y sus líneas; devuelve solo el número generado.
-- Recibe p_items como jsonb: [{ "flor_id": <int>, "cantidad": <int> }, ...]
-- ----------------------------------------------------------------------------
create or replace function public.crear_cotizacion_publica(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_item_count  int;
  v_match_count int;
begin
  -- Validaciones de entrada.
  if coalesce(btrim(p_cliente_nombre), '') = '' or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;

  -- Cada flor_id debe existir y estar Activa (evita cotizar productos inválidos).
  v_item_count := jsonb_array_length(p_items);
  select count(*) into v_match_count
  from jsonb_array_elements(p_items) as it
  join flores f on f.id = (it->>'flor_id')::bigint and f.estado = 'Activo';
  if v_match_count <> v_item_count then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  -- Registrar al visitante como cliente.
  insert into clientes (nombre, telefono)
  values (btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  -- Número correlativo COT-<año>-NNN calculado en el servidor (sin colisiones).
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next
    from cotizaciones
    where numero_cotizacion ~ '\\d+$';
  v_numero := 'COT-' || to_char(p_fecha, 'YYYY') || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  -- Subtotal a partir del precio de venta real en flores (autoridad del servidor).
  select coalesce(sum(greatest((it->>'cantidad')::int, 0) * f.precio_venta), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) as it
    join flores f on f.id = (it->>'flor_id')::bigint;

  -- Encabezado de la cotización.
  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  -- Líneas de detalle (precio y subtotal tomados del servidor).
  insert into cotizacion_detalles (cotizacion_id, flor_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         f.id,
         (it->>'cantidad')::int,
         f.precio_venta,
         (it->>'cantidad')::int * f.precio_venta
  from jsonb_array_elements(p_items) as it
  join flores f on f.id = (it->>'flor_id')::bigint
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;

-- Solo anon (visitantes) y authenticated (admin) pueden EJECUTAR la función.
revoke all on function public.crear_cotizacion_publica(text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_publica(text, text, date, text, jsonb) to anon, authenticated;
`},{nombre:"codigos_automaticos.sql",sql:`-- ============================================================================
-- FlorisManager · Códigos AUTOMÁTICOS (flores, entradas, salidas)
--                 + retiro del concepto de Categorías
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de schema.sql y rls_policies.sql.
--   Es IDEMPOTENTE (puede correrse varias veces sin duplicar nada).
--
-- ----------------------------------------------------------------------------
-- QUÉ HACE
-- ----------------------------------------------------------------------------
--   1) Los identificadores los genera SIEMPRE la base de datos. Los formularios
--      no los envían, el administrador no los escribe y no los ve al registrar.
--
--        flores.codigo            R-RED-01       inicial + color + correlativo
--        entradas.numero_entrada  ENT-2026-001   prefijo + año + correlativo
--        salidas.numero_salida    SAL-2026-001   prefijo + año + correlativo
--
--   2) Ninguno se puede editar después de creado: los triggers BEFORE UPDATE
--      rechazan cualquier intento de cambiarlos.
--
--   3) \`flores.categoria_id\` pasa a ser opcional. La columna y la tabla
--      \`categorias\` NO se eliminan: los registros antiguos conservan su valor,
--      pero la aplicación ya no lee ni escribe categorías.
--
-- ----------------------------------------------------------------------------
-- POR QUÉ SECUENCIAS Y NO \`max(...) + 1\`
-- ----------------------------------------------------------------------------
--   Una inserción de varias filas en un solo INSERT no ve las filas que ella
--   misma acaba de crear: con max()+1 todas recibirían el mismo número y
--   chocarían entre sí. Las secuencias entregan valores únicos siempre.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Categorías: se vuelven opcionales sin perder los datos históricos.
--    La app ya no envía categoria_id, así que las flores nuevas quedan en NULL.
-- ----------------------------------------------------------------------------
alter table flores alter column categoria_id drop not null;


-- ----------------------------------------------------------------------------
-- 2) Normalización de texto: quita acentos y eñes para poder derivar iniciales
--    y códigos de color de forma estable ("Orquídea" -> "Orquidea").
-- ----------------------------------------------------------------------------
create or replace function public.texto_ascii(p_texto text)
returns text
language sql
immutable
as $$
  select translate(
    coalesce(p_texto, ''),
    'áéíóúüñÁÉÍÓÚÜÑàèìòùâêîôûçÀÈÌÒÙÂÊÎÔÛÇ',
    'aeiouunAEIOUUNaeiouaeioucAEIOUAEIOUC'
  );
$$;


-- ----------------------------------------------------------------------------
-- 3) Color -> 3 letras. Se reconocen los colores habituales (equivalencias en
--    inglés, como en los datos originales: Rojo->RED, Blanco->WHT, Rosado->PNK).
--    Cualquier otro color usa sus primeras 3 letras sin acentos (Fucsia->FUS).
-- ----------------------------------------------------------------------------
create or replace function public.flores_codigo_color(p_color text)
returns text
language plpgsql
immutable
as $$
declare
  c    text;
  base text;
begin
  c := lower(public.texto_ascii(p_color));

  if c ~ 'rojo|carmes|escarlata'        then return 'RED'; end if;
  if c ~ 'amarillo'                     then return 'YEL'; end if;
  if c ~ 'blanco'                       then return 'WHT'; end if;
  if c ~ 'rosado|rosa'                  then return 'PNK'; end if;
  if c ~ 'verde'                        then return 'GRN'; end if;
  if c ~ 'azul'                         then return 'BLU'; end if;
  if c ~ 'naranja|anaranjado'           then return 'ORG'; end if;
  if c ~ 'morado|violeta|lila|purpura'  then return 'PUR'; end if;
  if c ~ 'negro'                        then return 'BLK'; end if;
  if c ~ 'fucsia'                       then return 'FUS'; end if;
  if c ~ 'dorado'                       then return 'GLD'; end if;
  if c ~ 'salmon'                       then return 'SLM'; end if;
  if c ~ 'crema'                        then return 'CRM'; end if;
  if c ~ 'celeste'                      then return 'SKY'; end if;
  if c ~ 'multicolor|surtido'           then return 'MIX'; end if;

  -- Respaldo: primeras 3 letras del color, rellenando con X si es más corto.
  base := upper(regexp_replace(public.texto_ascii(p_color), '[^A-Za-z]', '', 'g'));
  if base = '' then
    return 'XXX';
  end if;
  return rpad(left(base, 3), 3, 'X');
end;
$$;


-- ----------------------------------------------------------------------------
-- 4) Nombre -> inicial. Ignora acentos, espacios y signos ("(Lilium)" -> L).
-- ----------------------------------------------------------------------------
create or replace function public.flores_codigo_inicial(p_nombre text)
returns text
language sql
immutable
as $$
  select coalesce(
    nullif(upper(left(regexp_replace(public.texto_ascii(p_nombre), '[^A-Za-z0-9]', '', 'g'), 1)), ''),
    'X'
  );
$$;


-- ----------------------------------------------------------------------------
-- 5) Secuencias, sincronizadas con el mayor correlativo ya existente.
--    setval(..., is_called => false): el próximo nextval() devuelve ese valor.
-- ----------------------------------------------------------------------------
create sequence if not exists flores_codigo_seq   as bigint;
create sequence if not exists entradas_numero_seq as bigint;
create sequence if not exists salidas_numero_seq  as bigint;

select setval(
  'flores_codigo_seq',
  coalesce((select max((regexp_match(codigo, '([0-9]+)$'))[1]::bigint)
              from flores where codigo ~ '[0-9]+$'), 0) + 1,
  false
);

select setval(
  'entradas_numero_seq',
  coalesce((select max((regexp_match(numero_entrada, '([0-9]+)$'))[1]::bigint)
              from entradas where numero_entrada ~ '[0-9]+$'), 0) + 1,
  false
);

select setval(
  'salidas_numero_seq',
  coalesce((select max((regexp_match(numero_salida, '([0-9]+)$'))[1]::bigint)
              from salidas where numero_salida ~ '[0-9]+$'), 0) + 1,
  false
);


-- ----------------------------------------------------------------------------
-- 6) FLORES · generador y triggers.
--    El bucle solo cubre el caso de que un código heredado ya ocupe el número
--    que la secuencia entrega (p. ej. tras restaurar un respaldo parcial).
-- ----------------------------------------------------------------------------
create or replace function public.generar_codigo_flor(p_nombre text, p_color text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  prefijo   text;
  candidato text;
begin
  prefijo := public.flores_codigo_inicial(p_nombre) || '-' || public.flores_codigo_color(p_color) || '-';

  loop
    candidato := prefijo || lpad(nextval('flores_codigo_seq')::text, 2, '0');
    exit when not exists (select 1 from flores where codigo = candidato);
  end loop;

  return candidato;
end;
$$;

-- El código lo pone la base de datos, siempre. Se ignora a propósito cualquier
-- \`codigo\` que llegue desde el cliente.
create or replace function public.flores_asignar_codigo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.codigo := public.generar_codigo_flor(new.nombre, new.color);
  return new;
end;
$$;

drop trigger if exists trg_flores_asignar_codigo on flores;
create trigger trg_flores_asignar_codigo
  before insert on flores
  for each row
  execute function public.flores_asignar_codigo();

create or replace function public.flores_bloquear_codigo()
returns trigger
language plpgsql
as $$
begin
  if new.codigo is distinct from old.codigo then
    raise exception 'El código único de una flor no se puede modificar (% -> %).', old.codigo, new.codigo;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_flores_bloquear_codigo on flores;
create trigger trg_flores_bloquear_codigo
  before update on flores
  for each row
  execute function public.flores_bloquear_codigo();


-- ----------------------------------------------------------------------------
-- 7) ENTRADAS · numeración automática ENT-<año de la fecha>-<correlativo>.
--    Sobrescribe también el número que arma \`cambiar_estado_cotizacion\`
--    (reservas.sql) al generar entradas compensatorias: un solo origen de verdad.
-- ----------------------------------------------------------------------------
create or replace function public.entradas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  prefijo   text;
  candidato text;
begin
  prefijo := 'ENT-' || to_char(coalesce(new.fecha, current_date), 'YYYY') || '-';

  loop
    candidato := prefijo || lpad(nextval('entradas_numero_seq')::text, 3, '0');
    exit when not exists (select 1 from entradas where numero_entrada = candidato);
  end loop;

  new.numero_entrada := candidato;
  return new;
end;
$$;

drop trigger if exists trg_entradas_asignar_numero on entradas;
create trigger trg_entradas_asignar_numero
  before insert on entradas
  for each row
  execute function public.entradas_asignar_numero();

create or replace function public.entradas_bloquear_numero()
returns trigger
language plpgsql
as $$
begin
  if new.numero_entrada is distinct from old.numero_entrada then
    raise exception 'El número de una entrada no se puede modificar (% -> %).', old.numero_entrada, new.numero_entrada;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_entradas_bloquear_numero on entradas;
create trigger trg_entradas_bloquear_numero
  before update on entradas
  for each row
  execute function public.entradas_bloquear_numero();


-- ----------------------------------------------------------------------------
-- 8) SALIDAS · numeración automática SAL-<año de la fecha>-<correlativo>.
--    Igual que arriba, también cubre las salidas que crea la aprobación de una
--    cotización.
-- ----------------------------------------------------------------------------
create or replace function public.salidas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  prefijo   text;
  candidato text;
begin
  prefijo := 'SAL-' || to_char(coalesce(new.fecha, current_date), 'YYYY') || '-';

  loop
    candidato := prefijo || lpad(nextval('salidas_numero_seq')::text, 3, '0');
    exit when not exists (select 1 from salidas where numero_salida = candidato);
  end loop;

  new.numero_salida := candidato;
  return new;
end;
$$;

drop trigger if exists trg_salidas_asignar_numero on salidas;
create trigger trg_salidas_asignar_numero
  before insert on salidas
  for each row
  execute function public.salidas_asignar_numero();

create or replace function public.salidas_bloquear_numero()
returns trigger
language plpgsql
as $$
begin
  if new.numero_salida is distinct from old.numero_salida then
    raise exception 'El número de una salida no se puede modificar (% -> %).', old.numero_salida, new.numero_salida;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_salidas_bloquear_numero on salidas;
create trigger trg_salidas_bloquear_numero
  before update on salidas
  for each row
  execute function public.salidas_bloquear_numero();


-- ----------------------------------------------------------------------------
-- 9) Limpieza: la previsualización del código de flor ya no se usa (el
--    administrador no ve el código al registrar). Se elimina si quedó de una
--    ejecución anterior de este script.
-- ----------------------------------------------------------------------------
drop function if exists public.previsualizar_codigo_flor(text, text);
`},{nombre:"entradas_sin_proveedor.sql",sql:`-- ============================================================================
-- FlorisManager · Las ENTRADAS dejan de tener proveedor
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de codigos_automaticos.sql.
--   3. Vuelve a ejecutar \`supabase/reservas.sql\` (también es idempotente): allí
--      vive \`cambiar_estado_cotizacion\`, que crea entradas compensatorias y ya
--      no debe asignarles proveedor.
--   Es IDEMPOTENTE (puede correrse varias veces sin duplicar nada).
--
-- ----------------------------------------------------------------------------
-- QUÉ HACE
-- ----------------------------------------------------------------------------
--   \`entradas.proveedor_id\` pasa a ser opcional. El formulario ya no pide
--   proveedor y la aplicación no lo guarda: las entradas nuevas quedan en NULL.
--
--   La columna y la tabla \`proveedores\` NO se eliminan. Las entradas antiguas
--   conservan el proveedor que tenían, el módulo Proveedores sigue funcionando
--   y la regla que impide borrar un proveedor con entradas asociadas sigue
--   protegiendo esos registros históricos.
-- ============================================================================

alter table entradas alter column proveedor_id drop not null;
`},{nombre:"multiempresa_schema.sql",sql:`-- ============================================================================
-- FlorisManager · Fase 1 SaaS: fundamentos multi-tenant (esquema y renames)
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de schema.sql, rls_policies.sql, codigos_automaticos.sql,
--      entradas_sin_proveedor.sql y reservas.sql (el orden histórico completo).
--   3. Después de este archivo, ejecutar EN ESTE ORDEN:
--        multiempresa_triggers.sql
--        multiempresa_rls.sql
--        reservas.sql (ya actualizado con los renames producto/producto_id)
--
-- ⚠️  DESTRUCTIVO A PROPÓSITO: este archivo VACÍA todas las tablas de negocio
--     (flores/productos, entradas, salidas, cotizaciones, cotizacion_detalles,
--     clientes, proveedores, categorias) antes de reestructurarlas. Es una
--     decisión de producto ya tomada: la app pasa de una sola floristería a un
--     SaaS multi-empresa genérico y no hace falta preservar los datos/demo
--     actuales. NO ejecutar este archivo sobre una base con datos reales que
--     deban conservarse.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 0) Vaciar las tablas de negocio existentes (ver advertencia arriba).
-- ----------------------------------------------------------------------------
truncate table
  cotizacion_detalles, cotizaciones, salidas, entradas,
  flores, clientes, proveedores, categorias
  restart identity cascade;


-- ----------------------------------------------------------------------------
-- 1) Empresas (tenants).
--    \`slug\` se reserva para la vitrina pública por empresa de una fase futura
--    (/{slug}); no se usa todavía en ninguna consulta ni política.
-- ----------------------------------------------------------------------------
create table if not exists empresas (
  id          bigint generated always as identity primary key,
  slug        text not null unique check (slug ~ '^[a-z0-9](-?[a-z0-9])*$'),
  nombre      text not null,
  estado      text not null default 'Activa' check (estado in ('Activa','Suspendida')),
  creado_en   timestamptz not null default now()
);


-- ----------------------------------------------------------------------------
-- 2) Super-administradores (nivel plataforma, fuera de cualquier empresa).
--    El primer registro se inserta a mano en el SQL Editor (sesión \`postgres\`,
--    sin RLS): es el único paso de bootstrap manual de todo este sistema.
-- ----------------------------------------------------------------------------
create table if not exists super_administradores (
  usuario_id  uuid primary key references auth.users(id) on delete cascade,
  creado_en   timestamptz not null default now()
);


-- ----------------------------------------------------------------------------
-- 3) Membresía empresa <-> usuario, con permisos granulares por acción.
--    Un usuario pertenece A LO SUMO A UNA empresa activa (índice único parcial
--    más abajo): no hay selector de "empresa activa" en esta fase. Pasar a
--    multi-empresa después es borrar ese índice, no un rediseño.
--    \`rol = 'dueño'\` implica TODOS los permisos; \`permisos\` solo se consulta
--    cuando \`rol = 'empleado'\` (ver función tiene_permiso en multiempresa_rls.sql
--    y el catálogo de claves en src/permissions.ts).
-- ----------------------------------------------------------------------------
create table if not exists empresa_miembros (
  id          bigint generated always as identity primary key,
  empresa_id  bigint not null references empresas(id) on delete cascade,
  usuario_id  uuid   not null references auth.users(id) on delete cascade,
  email       text   not null, -- denormalizado al crear: el navegador no puede hacer join con auth.users
  rol         text   not null default 'empleado' check (rol in ('dueño','empleado')),
  permisos    text[] not null default '{}',
  estado      text   not null default 'Activo' check (estado in ('Activo','Inactivo')),
  creado_en   timestamptz not null default now()
);
create index if not exists idx_empresa_miembros_empresa on empresa_miembros(empresa_id);
create unique index if not exists idx_empresa_miembros_usuario_activo
  on empresa_miembros(usuario_id) where estado = 'Activo';


-- ----------------------------------------------------------------------------
-- 4) flores -> productos: inventario genérico (deja de ser específico de
--    floristería). Se quita \`color\` (obligatorio, floristería) y las columnas
--    ya obsoletas \`categoria_id\`/\`precio_compra\`; se agrega \`categoria\` libre
--    y opcional, y \`empresa_id\`.
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'flores') then
    alter table flores rename to productos;
  end if;
end $$;

alter table productos drop constraint if exists flores_codigo_key; -- unique global anterior sobre codigo
alter table productos drop column if exists color;
alter table productos drop column if exists categoria_id;
alter table productos drop column if exists precio_compra;
alter table productos add column if not exists categoria text;
alter table productos add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
alter table productos add constraint productos_empresa_codigo_unique unique (empresa_id, codigo);
create index if not exists idx_productos_empresa on productos(empresa_id);

drop table if exists categorias cascade;


-- ----------------------------------------------------------------------------
-- 5) proveedores, clientes: se agrega empresa_id.
-- ----------------------------------------------------------------------------
alter table proveedores add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_proveedores_empresa on proveedores(empresa_id);

alter table clientes add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_clientes_empresa on clientes(empresa_id);


-- ----------------------------------------------------------------------------
-- 6) entradas, salidas, cotizacion_detalles: flor_id -> producto_id
--    (Postgres conserva la FK automáticamente al renombrar la columna) y se
--    agrega empresa_id.
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'entradas' and column_name = 'flor_id') then
    alter table entradas rename column flor_id to producto_id;
  end if;
end $$;
alter table entradas add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
alter table entradas add constraint entradas_empresa_numero_unique unique (empresa_id, numero_entrada);
create index if not exists idx_entradas_empresa on entradas(empresa_id);

do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'salidas' and column_name = 'flor_id') then
    alter table salidas rename column flor_id to producto_id;
  end if;
end $$;
alter table salidas add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
alter table salidas add constraint salidas_empresa_numero_unique unique (empresa_id, numero_salida);
create index if not exists idx_salidas_empresa on salidas(empresa_id);


-- ----------------------------------------------------------------------------
-- 7) cotizaciones, cotizacion_detalles: se agrega empresa_id. La numeración
--    (numero_cotizacion) SIGUE SIENDO GLOBAL por ahora a propósito: esa lógica
--    vive dentro de crear_cotizacion_publica/crear_cotizacion_admin, que quedan
--    fuera de esta fase (se revisan junto con facturación).
-- ----------------------------------------------------------------------------
alter table cotizaciones add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_cotizaciones_empresa on cotizaciones(empresa_id);

do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'cotizacion_detalles' and column_name = 'flor_id') then
    alter table cotizacion_detalles rename column flor_id to producto_id;
  end if;
end $$;
alter table cotizacion_detalles add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_cotdet_empresa on cotizacion_detalles(empresa_id);


-- ----------------------------------------------------------------------------
-- 8) RLS: se activa en las tablas nuevas. Las políticas concretas (helpers de
--    permisos, políticas por módulo) viven en multiempresa_rls.sql.
-- ----------------------------------------------------------------------------
alter table empresas enable row level security;
alter table super_administradores enable row level security;
alter table empresa_miembros enable row level security;
`},{nombre:"multiempresa_triggers.sql",sql:`-- ============================================================================
-- FlorisManager · Fase 1 SaaS: triggers de empresa_id y numeración por empresa
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql. Es IDEMPOTENTE.
--
-- Reemplaza los generadores de identificadores (codigo/numero_entrada/
-- numero_salida) de codigos_automaticos.sql, que eran GLOBALES (una sola
-- secuencia para toda la base), por versiones ESCOPADAS POR EMPRESA usando el
-- mismo patrón de \`pg_advisory_xact_lock\` + \`max()\` acotado que ya usa
-- \`numero_cotizacion\` en reservas.sql. Hace falta tocarlos de todas formas para
-- agregar empresa_id, y \`codigo\` ya no puede derivarse de nombre+color (el
-- color se eliminó del inventario genérico).
--
-- \`empresa_id\` ya quedó NOT NULL en multiempresa_schema.sql (las tablas se
-- vaciaron antes de agregar la columna), así que aquí no hace falta un paso
-- aparte de "agregar NOT NULL": el trigger de abajo simplemente tiene que
-- completarlo ANTES de que ese constraint se evalúe.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) mi_empresa_id(): empresa activa del usuario autenticado actual. La usan
--    tanto el trigger de abajo como las políticas RLS de multiempresa_rls.sql.
-- ----------------------------------------------------------------------------
create or replace function public.mi_empresa_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select empresa_id from empresa_miembros
  where usuario_id = auth.uid() and estado = 'Activo'
  limit 1;
$$;


-- ----------------------------------------------------------------------------
-- 2) Autocompletar empresa_id en el INSERT, sin que el frontend tenga que
--    enviarlo nunca (mismo espíritu que los triggers de codigo/numero_*):
--    corre en \`BEFORE INSERT\`, así que para cuando el RLS \`WITH CHECK\` evalúa
--    la fila, empresa_id ya está poblado.
-- ----------------------------------------------------------------------------
create or replace function public.asignar_empresa_id()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    new.empresa_id := public.mi_empresa_id();
  end if;
  if new.empresa_id is null then
    raise exception 'El usuario no pertenece a ninguna empresa activa.';
  end if;
  return new;
end;
$$;

-- cotizacion_detalles hereda su empresa_id de la cotización padre (no del
-- usuario): es más robusto también cuando lo inserta una función SECURITY
-- DEFINER (crear_cotizacion_publica/crear_cotizacion_admin en reservas.sql).
create or replace function public.asignar_empresa_id_detalle()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    select empresa_id into new.empresa_id from cotizaciones where id = new.cotizacion_id;
  end if;
  return new;
end;
$$;

-- Nombrado "00" a propósito: Postgres ejecuta los triggers BEFORE del mismo
-- evento en orden alfabético por nombre, así que esta asignación debe correr
-- ANTES que los triggers "10_..." que generan codigo/numero_* (necesitan
-- empresa_id ya poblado para acotar su búsqueda de colisiones).
drop trigger if exists trg_00_productos_asignar_empresa on productos;
create trigger trg_00_productos_asignar_empresa
  before insert on productos
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_proveedores_asignar_empresa on proveedores;
create trigger trg_00_proveedores_asignar_empresa
  before insert on proveedores
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_clientes_asignar_empresa on clientes;
create trigger trg_00_clientes_asignar_empresa
  before insert on clientes
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_entradas_asignar_empresa on entradas;
create trigger trg_00_entradas_asignar_empresa
  before insert on entradas
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_salidas_asignar_empresa on salidas;
create trigger trg_00_salidas_asignar_empresa
  before insert on salidas
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_cotizaciones_asignar_empresa on cotizaciones;
create trigger trg_00_cotizaciones_asignar_empresa
  before insert on cotizaciones
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_cotdet_asignar_empresa on cotizacion_detalles;
create trigger trg_00_cotdet_asignar_empresa
  before insert on cotizacion_detalles
  for each row execute function public.asignar_empresa_id_detalle();


-- ----------------------------------------------------------------------------
-- 3) PRODUCTOS · código por empresa (P-0001, P-0002, ...). Reemplaza el
--    esquema anterior derivado de nombre+color (R-RED-01), que ya no tiene
--    equivalente genérico.
-- ----------------------------------------------------------------------------
create or replace function public.generar_codigo_producto(p_empresa_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next    int;
  candidato text;
begin
  perform pg_advisory_xact_lock(hashtext('productos_codigo:' || p_empresa_id::text));
  select coalesce(max((substring(codigo from '(\\d+)$'))::int), 0) + 1
    into v_next
    from productos
    where empresa_id = p_empresa_id and codigo ~ '\\d+$';
  candidato := 'P-' || lpad(coalesce(v_next, 1)::text, 4, '0');
  return candidato;
end;
$$;

create or replace function public.productos_asignar_codigo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.codigo := public.generar_codigo_producto(new.empresa_id);
  return new;
end;
$$;

-- El trigger anterior (trg_flores_asignar_codigo) quedó apuntando a una
-- función que lee new.color, columna que ya no existe: hay que reemplazarlo,
-- no solo la función.
drop trigger if exists trg_flores_asignar_codigo on productos;
drop trigger if exists trg_10_productos_asignar_codigo on productos;
create trigger trg_10_productos_asignar_codigo
  before insert on productos
  for each row
  execute function public.productos_asignar_codigo();

create or replace function public.productos_bloquear_codigo()
returns trigger
language plpgsql
as $$
begin
  if new.codigo is distinct from old.codigo then
    raise exception 'El código único de un producto no se puede modificar (% -> %).', old.codigo, new.codigo;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_flores_bloquear_codigo on productos;
drop trigger if exists trg_productos_bloquear_codigo on productos;
create trigger trg_productos_bloquear_codigo
  before update on productos
  for each row
  execute function public.productos_bloquear_codigo();

-- Las secuencias globales anteriores quedan sin uso.
drop sequence if exists flores_codigo_seq;


-- ----------------------------------------------------------------------------
-- 4) ENTRADAS · numeración ENT-<año>-<correlativo>, ahora acotada por empresa
--    (antes era una secuencia global para toda la base).
-- ----------------------------------------------------------------------------
create or replace function public.entradas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anio    text;
  v_next    int;
  candidato text;
begin
  v_anio := to_char(coalesce(new.fecha, current_date), 'YYYY');
  perform pg_advisory_xact_lock(hashtext('entradas_numero:' || new.empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_entrada from '(\\d+)$'))::int), 0) + 1
    into v_next
    from entradas
    where empresa_id = new.empresa_id and numero_entrada like 'ENT-' || v_anio || '-%';
  candidato := 'ENT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');
  new.numero_entrada := candidato;
  return new;
end;
$$;
-- El trigger \`trg_entradas_asignar_numero\` ya existe (codigos_automaticos.sql)
-- y sigue apuntando a esta misma función tras el \`create or replace\`; como su
-- nombre ordena alfabéticamente después de "trg_00_...", sigue corriendo
-- después de la asignación de empresa_id sin tocarlo.

drop sequence if exists entradas_numero_seq;


-- ----------------------------------------------------------------------------
-- 5) SALIDAS · numeración SAL-<año>-<correlativo>, acotada por empresa.
-- ----------------------------------------------------------------------------
create or replace function public.salidas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anio    text;
  v_next    int;
  candidato text;
begin
  v_anio := to_char(coalesce(new.fecha, current_date), 'YYYY');
  perform pg_advisory_xact_lock(hashtext('salidas_numero:' || new.empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_salida from '(\\d+)$'))::int), 0) + 1
    into v_next
    from salidas
    where empresa_id = new.empresa_id and numero_salida like 'SAL-' || v_anio || '-%';
  candidato := 'SAL-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');
  new.numero_salida := candidato;
  return new;
end;
$$;
-- Mismo razonamiento que en (4): \`trg_salidas_asignar_numero\` ya existe y
-- ordena después de "trg_00_...".

drop sequence if exists salidas_numero_seq;
`},{nombre:"multiempresa_rls.sql",sql:`-- ============================================================================
-- FlorisManager · Fase 1 SaaS: RLS multi-tenant y helpers de permisos
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql y multiempresa_triggers.sql
-- (usa \`mi_empresa_id()\`, definida allí). Es IDEMPOTENTE.
--
-- Reemplaza el modelo anterior ("todo usuario autenticado es el administrador,
-- acceso total") por: cada empresa ve y edita SOLO sus propias filas, y dentro
-- de una empresa, un 'empleado' solo puede hacer lo que su lista \`permisos\`
-- (empresa_miembros.permisos) le habilite explícitamente. Un 'dueño' siempre
-- tiene todos los permisos. Mismo patrón "sin FORCE ROW LEVEL SECURITY" que ya
-- usa este proyecto: las funciones SECURITY DEFINER de abajo necesitan poder
-- leer empresa_miembros/super_administradores saltándose RLS como su dueño.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Helpers.
-- ----------------------------------------------------------------------------
create or replace function public.es_super_administrador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from super_administradores where usuario_id = auth.uid());
$$;

-- Nota: a propósito NO le da bypass a super_administrador() sobre las tablas de
-- negocio de los tenants (productos/clientes/cotizaciones/...) — el operador de
-- la plataforma no ve datos de negocio de ninguna empresa, solo administra
-- empresas/membresías.
create or replace function public.tiene_permiso(p_empresa_id bigint, p_permiso text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from empresa_miembros m
    where m.usuario_id = auth.uid() and m.empresa_id = p_empresa_id and m.estado = 'Activo'
      and (m.rol = 'dueño' or p_permiso = any(m.permisos))
  );
$$;

-- RPC angosta para el panel /super: resuelve un email ya existente en
-- Supabase Auth a su UUID (el navegador no tiene acceso a auth.users vía
-- PostgREST). El usuario se crea antes desde el Dashboard de Supabase.
create or replace function public.buscar_usuario_por_email(p_email text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_id uuid;
begin
  if not public.es_super_administrador() then
    raise exception 'No autorizado.';
  end if;
  select id into v_id from auth.users where email = p_email;
  return v_id;
end;
$$;
revoke all on function public.buscar_usuario_por_email(text) from public;
grant execute on function public.buscar_usuario_por_email(text) to authenticated;


-- ----------------------------------------------------------------------------
-- 2) Retirar las políticas abiertas anteriores ("todo autenticado = admin").
--    Los nombres "flores_*" siguen existiendo tras el rename a \`productos\`
--    (renombrar una tabla no renombra sus políticas).
-- ----------------------------------------------------------------------------
drop policy if exists "flores_select_publico" on productos;
drop policy if exists "flores_admin_todo" on productos;
drop policy if exists "proveedores_admin_todo" on proveedores;
drop policy if exists "clientes_admin_todo" on clientes;
drop policy if exists "entradas_admin_todo" on entradas;
drop policy if exists "salidas_admin_todo" on salidas;
drop policy if exists "cotizaciones_admin_todo" on cotizaciones;
drop policy if exists "cotizacion_detalles_admin_todo" on cotizacion_detalles;


-- ----------------------------------------------------------------------------
-- 3) Políticas por módulo, una tabla por bloque. \`select\`/\`update\` usan
--    \`.ver\` para decidir qué filas son visibles; \`insert\`/\`update\`/\`delete\`
--    exigen además el permiso específico de la acción en el WITH CHECK/USING.
-- ----------------------------------------------------------------------------

-- productos
drop policy if exists "productos_select" on productos;
create policy "productos_select" on productos for select to authenticated
  using (public.tiene_permiso(empresa_id, 'productos.ver'));
drop policy if exists "productos_insert" on productos;
create policy "productos_insert" on productos for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'productos.crear'));
drop policy if exists "productos_update" on productos;
create policy "productos_update" on productos for update to authenticated
  using (public.tiene_permiso(empresa_id, 'productos.ver'))
  with check (public.tiene_permiso(empresa_id, 'productos.editar'));
drop policy if exists "productos_delete" on productos;
create policy "productos_delete" on productos for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'productos.eliminar'));

-- proveedores
drop policy if exists "proveedores_select" on proveedores;
create policy "proveedores_select" on proveedores for select to authenticated
  using (public.tiene_permiso(empresa_id, 'proveedores.ver'));
drop policy if exists "proveedores_insert" on proveedores;
create policy "proveedores_insert" on proveedores for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'proveedores.crear'));
drop policy if exists "proveedores_update" on proveedores;
create policy "proveedores_update" on proveedores for update to authenticated
  using (public.tiene_permiso(empresa_id, 'proveedores.ver'))
  with check (public.tiene_permiso(empresa_id, 'proveedores.editar'));
drop policy if exists "proveedores_delete" on proveedores;
create policy "proveedores_delete" on proveedores for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'proveedores.eliminar'));

-- clientes
drop policy if exists "clientes_select" on clientes;
create policy "clientes_select" on clientes for select to authenticated
  using (public.tiene_permiso(empresa_id, 'clientes.ver'));
drop policy if exists "clientes_insert" on clientes;
create policy "clientes_insert" on clientes for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'clientes.crear'));
drop policy if exists "clientes_update" on clientes;
create policy "clientes_update" on clientes for update to authenticated
  using (public.tiene_permiso(empresa_id, 'clientes.ver'))
  with check (public.tiene_permiso(empresa_id, 'clientes.editar'));
drop policy if exists "clientes_delete" on clientes;
create policy "clientes_delete" on clientes for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'clientes.eliminar'));

-- entradas (sin update/delete: la app no ofrece editar/borrar movimientos)
drop policy if exists "entradas_select" on entradas;
create policy "entradas_select" on entradas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'entradas.ver'));
drop policy if exists "entradas_insert" on entradas;
create policy "entradas_insert" on entradas for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'entradas.crear'));

-- salidas (sin update/delete, mismo motivo)
drop policy if exists "salidas_select" on salidas;
create policy "salidas_select" on salidas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'salidas.ver'));
drop policy if exists "salidas_insert" on salidas;
create policy "salidas_insert" on salidas for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'salidas.crear'));

-- cotizaciones / cotizacion_detalles: las escrituras van SIEMPRE por las
-- funciones SECURITY DEFINER de reservas.sql (crear_cotizacion_*,
-- cambiar_estado_cotizacion), que se saltan RLS como su dueño — por eso aquí
-- solo hacen falta políticas de LECTURA y de BORRADO (StorageManager.
-- deleteCotizacion hace un delete directo).
-- Limitación conocida de esta fase: esas funciones no distinguen todavía
-- 'cotizaciones.crear' de 'cotizaciones.cambiar_estado' permiso por permiso
-- (cualquier miembro activo de la empresa puede invocarlas) — se cierra junto
-- con el diseño detallado de cotizaciones/facturación de la próxima fase.
drop policy if exists "cotizaciones_select" on cotizaciones;
create policy "cotizaciones_select" on cotizaciones for select to authenticated
  using (public.tiene_permiso(empresa_id, 'cotizaciones.ver'));
drop policy if exists "cotizaciones_delete" on cotizaciones;
create policy "cotizaciones_delete" on cotizaciones for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'cotizaciones.eliminar'));

drop policy if exists "cotizacion_detalles_select" on cotizacion_detalles;
create policy "cotizacion_detalles_select" on cotizacion_detalles for select to authenticated
  using (public.tiene_permiso(empresa_id, 'cotizaciones.ver'));


-- ----------------------------------------------------------------------------
-- 4) empresas / empresa_miembros / super_administradores.
-- ----------------------------------------------------------------------------
drop policy if exists "empresas_select_miembro" on empresas;
create policy "empresas_select_miembro" on empresas for select to authenticated
  using (id = public.mi_empresa_id() or public.es_super_administrador());
drop policy if exists "empresas_super_admin_todo" on empresas;
create policy "empresas_super_admin_todo" on empresas for all to authenticated
  using (public.es_super_administrador())
  with check (public.es_super_administrador());

drop policy if exists "empresa_miembros_select_propia_fila" on empresa_miembros;
create policy "empresa_miembros_select_propia_fila" on empresa_miembros for select to authenticated
  using (usuario_id = auth.uid());
drop policy if exists "empresa_miembros_select_mi_empresa" on empresa_miembros;
create policy "empresa_miembros_select_mi_empresa" on empresa_miembros for select to authenticated
  using (public.tiene_permiso(empresa_id, 'miembros.ver'));
drop policy if exists "empresa_miembros_update_mi_empresa" on empresa_miembros;
create policy "empresa_miembros_update_mi_empresa" on empresa_miembros for update to authenticated
  using (public.tiene_permiso(empresa_id, 'miembros.gestionar'))
  with check (public.tiene_permiso(empresa_id, 'miembros.gestionar'));
drop policy if exists "empresa_miembros_super_admin_todo" on empresa_miembros;
create policy "empresa_miembros_super_admin_todo" on empresa_miembros for all to authenticated
  using (public.es_super_administrador())
  with check (public.es_super_administrador());

-- ----------------------------------------------------------------------------
-- Cierra los huecos de la política de UPDATE de arriba: 'miembros.gestionar'
-- permite administrar a otros empleados, pero nunca autoeditarse ni tocar la
-- fila de un dueño. Solo un dueño (o super-admin) puede cambiar rol/empresa.
-- Además, ninguna operación puede dejar una empresa sin al menos un dueño
-- activo. El advisory lock serializa dos desactivaciones concurrentes.
-- ----------------------------------------------------------------------------
create or replace function public.empresa_miembros_bloquear_escalada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('empresa_dueno:' || old.empresa_id::text));

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.usuario_id = auth.uid()
  then
    raise exception 'Un empleado no puede modificar su propia membresía.';
  end if;

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.rol = 'dueño'
  then
    raise exception 'Solo un dueño puede modificar la membresía de otro dueño.';
  end if;

  if (new.rol is distinct from old.rol or new.empresa_id is distinct from old.empresa_id)
     and not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
  then
    raise exception 'Solo el dueño de la empresa puede cambiar el rol o reasignar la empresa de un miembro.';
  end if;

  if old.rol = 'dueño' and old.estado = 'Activo'
     and (new.rol <> 'dueño' or new.estado <> 'Activo' or new.empresa_id <> old.empresa_id)
     and not exists (
       select 1 from empresa_miembros m
       where m.empresa_id = old.empresa_id and m.id <> old.id
         and m.rol = 'dueño' and m.estado = 'Activo'
     )
  then
    raise exception 'La empresa debe conservar al menos un dueño activo.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_00_empresa_miembros_bloquear_escalada on empresa_miembros;
create trigger trg_00_empresa_miembros_bloquear_escalada
  before update on empresa_miembros
  for each row execute function public.empresa_miembros_bloquear_escalada();

-- super_administradores: cada quien solo puede comprobar su propia fila (para
-- decidir si mostrar el acceso a /super). Agregar nuevos super-admins sigue
-- siendo un paso manual por SQL en esta fase (ver comentario de bootstrap en
-- multiempresa_schema.sql).
drop policy if exists "super_administradores_select_self" on super_administradores;
create policy "super_administradores_select_self" on super_administradores for select to authenticated
  using (usuario_id = auth.uid());


-- ----------------------------------------------------------------------------
-- 5) Cerrar el acceso público (anon) que tenía sentido con un solo tenant y
--    deja de tenerlo en cuanto exista una segunda empresa: ya no hay ninguna
--    política que otorgue nada a \`anon\` sobre \`productos\` (arriba, en el
--    bloque 3, todas las políticas nuevas son \`to authenticated\`), y aquí se
--    revoca por si acaso la ejecución de las RPC públicas — la fuente de
--    verdad de esos GRANT queda en reservas.sql (ya actualizado sin \`anon\`),
--    esto es solo una red de seguridad adicional, idempotente.
-- ----------------------------------------------------------------------------
revoke execute on function public.crear_cotizacion_publica(text, text, date, text, jsonb) from anon;
-- stock_disponible_por_flor() se renombra a stock_disponible_por_producto()
-- en la pasada de reservas.sql (fuente de verdad de sus GRANT); no hace falta
-- un revoke aquí porque esa función vieja se elimina (drop function) en ese
-- mismo archivo.
`},{nombre:"reservas.sql",sql:`-- ============================================================================
-- FlorisManager · Sistema de RESERVAS de inventario para cotizaciones
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de schema.sql, rls_policies.sql, codigos_automaticos.sql,
--      entradas_sin_proveedor.sql, y (Fase 1 SaaS) multiempresa_schema.sql,
--      multiempresa_triggers.sql y multiempresa_rls.sql.
--   Es IDEMPOTENTE (puede correrse varias veces sin duplicar nada).
--
-- ----------------------------------------------------------------------------
-- MODELO (tres conceptos)
-- ----------------------------------------------------------------------------
--   • Stock FÍSICO    = productos.cantidad_disponible  (lo que hay en bodega).
--   • Stock RESERVADO = Σ cantidades de cotizacion_detalles cuyas cotizaciones
--                       están en estado 'Pendiente'  (se CALCULA, no se guarda).
--   • Stock DISPONIBLE = Físico − Reservado.
--
-- Reglas:
--   • Crear cotización  -> reserva (no toca el físico).
--   • Aprobar cotización -> crea salida, descuenta el físico y libera la reserva
--                           (la cotización deja de ser 'Pendiente'), todo atómico.
--   • Rechazar/cancelar  -> solo libera la reserva (no toca el físico).
--   • Concurrencia       -> SELECT ... FOR UPDATE sobre los productos evita
--                           sobreventa.
--
-- Fase 1 SaaS — multi-tenant: \`empresa_id\` en cotizaciones/cotizacion_detalles
-- se completa solo (trigger \`asignar_empresa_id\`/\`asignar_empresa_id_detalle\`,
-- ver multiempresa_triggers.sql).
--
-- Cerrado en esta pasada (antes documentado como pendiente, resultó ser más
-- grave de lo que decía la nota original):
--   • \`numero_cotizacion\` ahora es POR EMPRESA (COT-<año>-NNN, mismo patrón
--     advisory-lock + max() acotado que ya usan entradas/salidas/facturas).
--   • \`crear_cotizacion_publica\`/\`crear_cotizacion_admin\` exigen el permiso
--     'cotizaciones.crear' y verifican que TODOS los \`producto_id\` recibidos
--     pertenezcan a la empresa de quien llama (antes no se verificaba: un
--     item con el id de un producto de OTRA empresa se aceptaba igual).
--   • \`cambiar_estado_cotizacion\` exige 'cotizaciones.cambiar_estado' — pero
--     el chequeo usa el \`empresa_id\` de LA COTIZACIÓN (\`p_id\`), no el de quien
--     llama. Esto no era solo una falta de granularidad de permisos: al ser
--     SECURITY DEFINER, la función se salta RLS por completo, así que
--     cualquier usuario autenticado podía aprobar/rechazar la cotización de
--     OTRA empresa adivinando su id (correlativo, no confidencial). El mismo
--     patrón (fetch de la fila → permiso evaluado con el empresa_id de esa
--     fila, no el del caller) se aplicó también en supabase/facturacion.sql.
--
-- Vitrina pública por slug (ver supabase/vitrina_publica.sql): \`anon\` vuelve a
-- tener acceso a \`crear_cotizacion_publica\`, que ahora recibe \`p_empresa_id\`
-- explícito (resuelto del slug de la URL) en vez de \`mi_empresa_id()\`, nulo
-- para un visitante sin sesión.
-- ============================================================================

-- Defensa adicional (además del advisory-lock en las funciones de abajo):
-- mismo patrón que idx_facturas_empresa_numero en supabase/facturacion.sql.
create unique index if not exists idx_cotizaciones_empresa_numero on cotizaciones(empresa_id, numero_cotizacion);


-- ----------------------------------------------------------------------------
-- 1) Disponibilidad por producto (para el Catálogo y el formulario de
--    cotización). SECURITY DEFINER: calcula saltándose RLS y devuelve solo
--    agregados (nunca datos de clientes ni de cotizaciones).
-- ----------------------------------------------------------------------------
drop function if exists public.stock_disponible_por_flor();

create or replace function public.stock_disponible_por_producto()
returns table(producto_id bigint, reservado bigint, disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  select p.id as producto_id,
         coalesce(r.reservado, 0)::bigint as reservado,
         greatest(p.cantidad_disponible - coalesce(r.reservado, 0), 0)::bigint as disponible
  from productos p
  left join (
    select cd.producto_id, sum(cd.cantidad) as reservado
    from cotizacion_detalles cd
    join cotizaciones c on c.id = cd.cotizacion_id
    where c.estado = 'Pendiente'
    group by cd.producto_id
  ) r on r.producto_id = p.id;
$$;


-- ----------------------------------------------------------------------------
-- 2) Cotización PÚBLICA (visitante de la vitrina por slug, sin sesión): la
--    empresa la manda el cliente explícitamente (\`p_empresa_id\`, resuelta del
--    slug de la URL) — no se puede usar \`mi_empresa_id()\` porque depende de
--    \`auth.uid()\`, nulo para un visitante anónimo. El único chequeo de
--    autorización posible aquí es "la empresa existe y está Activa"; no hay
--    permisos granulares para un visitante sin cuenta.
-- ----------------------------------------------------------------------------
drop function if exists public.crear_cotizacion_publica(text, text, date, text, jsonb);

create or replace function public.crear_cotizacion_publica(
  p_empresa_id        bigint,
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_anio        text;
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_distintas   int;
  v_activas     int;
begin
  if not exists (select 1 from empresas where id = p_empresa_id and estado = 'Activa') then
    raise exception 'Esta tienda no está disponible.';
  end if;
  v_empresa_id := p_empresa_id;

  if coalesce(btrim(p_cliente_nombre), '') = '' or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;

  -- Bloquea los productos involucrados: serializa reservas concurrentes (anti-sobreventa).
  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  -- Todos los productos deben existir, pertenecer a ESTA empresa y estar
  -- activos (antes no se verificaba la empresa: un producto ajeno se aceptaba igual).
  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_activas
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.estado = 'Activo' and p.empresa_id = v_empresa_id;
  if v_activas <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  -- Verifica DISPONIBLE (físico − reservado en pendientes) por producto.
  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  insert into clientes (nombre, telefono)
  values (btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  -- Número correlativo POR EMPRESA (advisory lock evita números duplicados en concurrencia).
  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  -- Subtotal con el precio real del catálogo (no se confía en el cliente),
  -- aplicando el DESCUENTO POR CANTIDAD por línea (6→5%, 12→10%, 24→15%).
  -- IMPORTANTE: esto es SOLO cálculo de precio; la lógica de reservas/stock de
  -- arriba no cambia. El precio unitario con descuento se redondea a 2 decimales.
  select coalesce(sum(
           (it->>'cantidad')::int
           * round(p.precio_venta * (case
               when (it->>'cantidad')::int >= 24 then 0.85
               when (it->>'cantidad')::int >= 12 then 0.90
               when (it->>'cantidad')::int >= 6  then 0.95
               else 1 end), 2)
         ), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         p.id,
         (it->>'cantidad')::int,
         round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2),
         (it->>'cantidad')::int * round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2)
  from jsonb_array_elements(p_items) it
  join productos p on p.id = (it->>'producto_id')::bigint
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 3) Cotización del ADMINISTRADOR: el admin escribe el nombre y el teléfono del
--    cliente (AMBOS OPCIONALES; si faltan se usan valores por defecto), precios
--    que fija el admin. Mismo control de disponibilidad y de concurrencia; número
--    correlativo interno generado en el servidor.
-- ----------------------------------------------------------------------------
-- Elimina la versión anterior basada en cliente_id (cambió la firma).
drop function if exists public.crear_cotizacion_admin(bigint, date, text, jsonb);

create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_anio        text;
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_nombre      text;
  v_telefono    text;
  v_distintas   int;
  v_propios     int;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  -- Todos los productos deben pertenecer a ESTA empresa (antes no se
  -- verificaba: un producto de otra empresa se aceptaba igual).
  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.empresa_id = v_empresa_id;
  if v_propios <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  -- Cliente: nombre y teléfono OPCIONALES. Si faltan, se registran valores por
  -- defecto (la columna cliente_id de cotizaciones es obligatoria).
  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(p_items) it;

  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         (it->>'precio_unitario_historico')::numeric,
         (it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric
  from jsonb_array_elements(p_items) it
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 3.5) Helpers de venta/reversa de inventario, compartidos por
--      \`cambiar_estado_cotizacion\` (abajo) y por la facturación
--      (supabase/facturacion.sql: \`crear_factura_pos\`/\`anular_factura\`, que se
--      instala DESPUÉS de este archivo). Es la misma lógica que antes vivía
--      inline en \`cambiar_estado_cotizacion\` — se extrae para no duplicar
--      código sensible a concurrencia (locks) entre cotizaciones y facturas.
-- ----------------------------------------------------------------------------
create or replace function public._registrar_venta_productos(p_items jsonb, p_observaciones text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- p_items: [{producto_id, cantidad}, ...] ya agregado (sin duplicados) por
  -- el llamador. \`numero_salida\`/\`empresa_id\` los asignan los triggers.
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    insert into salidas (fecha, producto_id, cantidad, motivo, observaciones)
    values (current_date, r.producto_id, r.cantidad, 'Venta', p_observaciones);
    update productos
      set cantidad_disponible = cantidad_disponible - r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
-- Privada: sin chequeo de permisos propio (confía en que quien la llama ya
-- validó todo). Solo debe invocarse desde otra función SECURITY DEFINER (las
-- llamadas internas corren con los privilegios del dueño de la función, así
-- que estos revoke no rompen esas llamadas) — nunca expuesta como RPC directa.
revoke all on function public._registrar_venta_productos(jsonb, text) from public, anon, authenticated;

create or replace function public._revertir_venta_productos(p_items jsonb, p_observaciones text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- Inverso de _registrar_venta_productos: repone el físico con una ENTRADA
  -- compensatoria por línea (la salida/venta original NO se toca, queda como
  -- registro de auditoría). El costo se hereda de la última compra real de
  -- cada producto; si nunca se compró, queda en 0.
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    insert into entradas (fecha, producto_id, cantidad, precio_compra_historico, observaciones)
    values (
      current_date, r.producto_id, r.cantidad,
      coalesce((select e.precio_compra_historico
                  from entradas e
                 where e.producto_id = r.producto_id
                 order by e.id desc
                 limit 1), 0),
      p_observaciones
    );
    update productos
      set cantidad_disponible = cantidad_disponible + r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
-- Privada, mismo motivo que _registrar_venta_productos arriba.
revoke all on function public._revertir_venta_productos(jsonb, text) from public, anon, authenticated;


-- ----------------------------------------------------------------------------
-- 4) Cambio de estado de una cotización, con toda la lógica de inventario.
--    • Pendiente  -> Aprobada : crea salidas 'Venta', descuenta físico, libera reserva.
--    • Pendiente  -> Rechazada: solo libera la reserva (no toca el físico).
--    • Rechazada  -> Pendiente/Aprobada: re-verifica disponibilidad.
--    • Aprobada   -> Pendiente/Rechazada  (REVERSA):
--        La aprobación ya descontó el físico y dejó una salida 'Venta'. Para NO
--        borrar historial, se REPONE el físico con una ENTRADA compensatoria por
--        cada producto (la salida 'Venta' original se conserva intacta para
--        auditoría). Si vuelve a 'Pendiente', además re-reserva el stock (que
--        acaba de reponer).
-- ----------------------------------------------------------------------------
create or replace function public.cambiar_estado_cotizacion(
  p_id     bigint,
  p_nuevo  text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actual      text;
  v_numero      text;
  v_empresa_id  bigint;
begin
  if p_nuevo not in ('Pendiente', 'Aprobada', 'Rechazada') then
    raise exception 'Estado inválido.';
  end if;

  select estado, numero_cotizacion, empresa_id into v_actual, v_numero, v_empresa_id
  from cotizaciones where id = p_id for update;
  if not found then
    raise exception 'Cotización no encontrada.';
  end if;
  -- SECURITY DEFINER se salta RLS: sin este chequeo, cualquier usuario
  -- autenticado podría operar sobre la cotización de OTRA empresa adivinando
  -- su id (correlativo). Se evalúa con el empresa_id DE LA FILA, no el de
  -- quien llama, para que también bloquee a alguien que no pertenece a esta
  -- empresa en absoluto (mi_empresa_id() suyo sería NULL o distinto).
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.cambiar_estado') then
    raise exception 'No autorizado.';
  end if;
  if v_actual = p_nuevo then
    return;
  end if;

  -- Bloquea los productos involucrados (reserva/deducción segura frente a concurrencia).
  perform 1 from productos
   where id in (select producto_id from cotizacion_detalles where cotizacion_id = p_id)
   for update;

  -- REVERSA de una cotización APROBADA (-> Pendiente o Rechazada):
  -- se repone el físico con una ENTRADA compensatoria por producto. La salida
  -- 'Venta' original NO se toca (queda como registro de la venta que se
  -- revirtió). Esto ocurre ANTES de la verificación de disponibilidad, así que
  -- reponer el stock y volver a reservarlo para esta misma cotización siempre cabe.
  if v_actual = 'Aprobada' then
    perform public._revertir_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Entrada compensatoria por reversa de la cotización ' || coalesce(v_numero, '') ||
      ' (se revirtió su aprobación).'
    );
  end if;

  -- Volver a reservar (->Pendiente) o vender (->Aprobada) exige disponibilidad,
  -- excluyendo esta misma cotización del reservado. (Tras una reversa, el físico
  -- ya se repuso arriba, así que la reserva de esta misma cotización cabe.)
  if p_nuevo in ('Pendiente', 'Aprobada') then
    if exists (
      select 1
      from (select producto_id, sum(cantidad) as pedido from cotizacion_detalles
            where cotizacion_id = p_id group by producto_id) req
      join productos p on p.id = req.producto_id
      where req.pedido > p.cantidad_disponible - coalesce((
        select sum(cd.cantidad) from cotizacion_detalles cd
        join cotizaciones c on c.id = cd.cotizacion_id
        where c.estado = 'Pendiente' and cd.cotizacion_id <> p_id and cd.producto_id = req.producto_id), 0)
    ) then
      raise exception 'No hay stock disponible suficiente para esta operación.';
    end if;
  end if;

  -- Al aprobar: crear la salida por cada producto y descontar el físico (una sola operación).
  if p_nuevo = 'Aprobada' then
    perform public._registrar_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Salida automática por aprobación de cotización ' || coalesce(v_numero, '')
    );
  end if;

  update cotizaciones set estado = p_nuevo where id = p_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 5) Permisos de ejecución.
--    Vitrina pública por slug: \`crear_cotizacion_publica\` vuelve a otorgarse
--    a \`anon\` (ver supabase/vitrina_publica.sql para el resto de permisos
--    públicos: lectura de empresas/productos y stock_disponible_por_producto_publico).
-- ----------------------------------------------------------------------------
revoke all on function public.stock_disponible_por_producto() from public;
grant execute on function public.stock_disponible_por_producto() to authenticated;

revoke all on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) to anon, authenticated;

revoke all on function public.crear_cotizacion_admin(text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_admin(text, text, date, text, jsonb) to authenticated;

revoke all on function public.cambiar_estado_cotizacion(bigint, text) from public;
grant execute on function public.cambiar_estado_cotizacion(bigint, text) to authenticated;
`},{nombre:"marca_empresa.sql",sql:`-- ============================================================================
-- Fase 1 SaaS · Logo por empresa
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql, multiempresa_triggers.sql y
-- multiempresa_rls.sql. Es IDEMPOTENTE.
--
-- Cada empresa puede subir su propio logo (se usa en la navegación del panel,
-- el PDF de cotización y el ticket térmico). El login NO lo usa: se renderiza
-- antes de saber a qué empresa pertenece quien entra, así que sigue mostrando
-- una marca neutra (ver src/views/LoginView.tsx).
--
-- NO crea nada en el esquema \`storage\`: los archivos (logos y fotos de
-- producto) viven en Cloudflare R2, no en Supabase Storage — no hay servicio
-- Storage-API corriendo en esta arquitectura (ver docker/README.md). La
-- autorización que antes vivía en políticas RLS sobre \`storage.objects\`
-- (bucket \`logos\`, carpeta \`{empresa_id}/...\`) se reimplementa en
-- \`server/routes/storage.ts\`, reutilizando la misma \`tiene_permiso()\` de
-- abajo antes de emitir una URL firmada de subida a R2.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Columna logo_url en empresas.
-- ----------------------------------------------------------------------------
alter table empresas add column if not exists logo_url text;


-- ----------------------------------------------------------------------------
-- 2) Nuevo permiso: 'empresa.editar' (catálogo completo en src/permissions.ts).
--    No requiere ninguna tabla nueva: \`tiene_permiso()\` ya evalúa cualquier
--    clave contra \`empresa_miembros.permisos\` (o \`rol = 'dueño'\`).
-- ----------------------------------------------------------------------------
-- (sin objetos SQL propios — la clave 'empresa.editar' se usa directamente
-- abajo, en las políticas.)


-- ----------------------------------------------------------------------------
-- 3) Los miembros de una empresa pueden actualizar SU PROPIA fila en
--    \`empresas\` (hoy solo tenían \`select\`). Escrito para que además de
--    logo_url pueda cubrir otros campos de "configuración de empresa" a
--    futuro sin tocar la política de nuevo.
-- ----------------------------------------------------------------------------
drop policy if exists "empresas_update_mi_empresa" on empresas;
create policy "empresas_update_mi_empresa" on empresas for update to authenticated
  using (public.tiene_permiso(id, 'empresa.editar'))
  with check (public.tiene_permiso(id, 'empresa.editar'));
`},{nombre:"tema_empresa.sql",sql:`-- ============================================================================
-- Tema visual por empresa
-- ----------------------------------------------------------------------------
-- Ejecutar después de marca_empresa.sql. Es idempotente y reutiliza la política
-- empresas_update_mi_empresa, protegida por el permiso empresa.editar.
-- ============================================================================

alter table empresas add column if not exists tema jsonb;

alter table empresas drop constraint if exists empresas_tema_valido;
alter table empresas add constraint empresas_tema_valido check (
  tema is null or (
    jsonb_typeof(tema) = 'object'
    and tema ?& array['primary', 'secondary', 'background']
    and tema->>'primary' ~ '^#[0-9A-Fa-f]{6}$'
    and tema->>'secondary' ~ '^#[0-9A-Fa-f]{6}$'
    and tema->>'background' ~ '^#[0-9A-Fa-f]{6}$'
  )
);

`},{nombre:"facturacion.sql",sql:`-- ============================================================================
-- Facturación (simple, no fiscal)
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql, multiempresa_triggers.sql,
-- multiempresa_rls.sql, marca_empresa.sql, y de la versión actualizada de
-- reservas.sql (usa \`mi_empresa_id()\`/\`tiene_permiso()\` de multiempresa_rls.sql
-- y los helpers \`_registrar_venta_productos\`/\`_revertir_venta_productos\`
-- extraídos en reservas.sql). Es IDEMPOTENTE.
--
-- Una factura nace de dos formas (ver src/views/CotizacionesView.tsx y
-- src/components/CartDrawer.tsx):
--   • Desde una cotización YA APROBADA: la venta ya se confirmó y el stock ya
--     se descontó al aprobar; "generar factura" solo copia cliente/líneas/
--     totales a un nuevo documento, sin tocar inventario de nuevo.
--   • Venta directa de mostrador (sin cotización previa): descuenta stock
--     físico de inmediato, igual que aprobar una cotización.
--
-- Sin seguimiento de pago (solo Emitida/Anulada) — decisión de producto ya
-- tomada: el cobro se controla fuera del sistema por ahora.
--
-- Aislamiento entre empresas en las RPC (SECURITY DEFINER, se saltan RLS):
-- \`crear_factura_desde_cotizacion\`/\`anular_factura\` reciben un id existente
-- (cotización/factura) — el permiso se evalúa con el empresa_id DE ESA FILA,
-- nunca con el de quien llama, para bloquear de raíz a alguien que no
-- pertenece a esa empresa (mismo patrón aplicado a \`cambiar_estado_cotizacion\`
-- en reservas.sql). \`crear_factura_pos\` no recibe ningún id existente, pero sí
-- \`producto_id\` en \`p_items\`: se verifica que TODOS pertenezcan a la empresa
-- de quien llama antes de tocar nada (mismo chequeo que \`crear_cotizacion_admin\`).
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Esquema. Mismo patrón que cotizaciones/cotizacion_detalles (precios
--    históricos por línea, empresa_id en ambas tablas).
-- ----------------------------------------------------------------------------
create table if not exists facturas (
  id                 bigint generated always as identity primary key,
  numero_factura     text not null,
  empresa_id         bigint not null references empresas(id) on delete cascade,
  fecha              date not null,
  cliente_id         bigint not null references clientes(id) on delete restrict,
  cotizacion_id      bigint references cotizaciones(id) on delete restrict, -- null = venta directa de mostrador
  subtotal           numeric(12,2) not null default 0,
  total              numeric(12,2) not null default 0,
  observaciones      text,
  estado             text not null default 'Emitida' check (estado in ('Emitida','Anulada')),
  creado_en          timestamptz not null default now()
);
create unique index if not exists idx_facturas_empresa_numero on facturas(empresa_id, numero_factura);
-- Una cotización solo puede facturarse una vez (además de la comprobación
-- explícita en crear_factura_desde_cotizacion, que da un mensaje más claro).
create unique index if not exists idx_facturas_cotizacion_unica on facturas(cotizacion_id) where cotizacion_id is not null;
create index if not exists idx_facturas_cliente on facturas(cliente_id);

create table if not exists factura_detalles (
  id                          bigint generated always as identity primary key,
  factura_id                  bigint not null references facturas(id) on delete cascade,
  producto_id                 bigint not null references productos(id) on delete restrict,
  cantidad                    integer not null check (cantidad > 0),
  precio_unitario_historico   numeric(12,2) not null default 0,
  subtotal_linea              numeric(12,2) not null default 0,
  empresa_id                  bigint not null references empresas(id) on delete cascade
);
create index if not exists idx_facturadet_factura on factura_detalles(factura_id);
create index if not exists idx_facturadet_producto on factura_detalles(producto_id);

alter table facturas enable row level security;
alter table factura_detalles enable row level security;


-- ----------------------------------------------------------------------------
-- 2) empresa_id automático (mismo trigger \`asignar_empresa_id()\` ya usado por
--    productos/proveedores/clientes/entradas/salidas/cotizaciones — ver
--    multiempresa_triggers.sql) y numeración FAC-<año>-<correlativo> por
--    empresa (mismo patrón advisory-lock + max() acotado que ya usan
--    entradas_asignar_numero()/salidas_asignar_numero()).
-- ----------------------------------------------------------------------------
drop trigger if exists trg_00_facturas_asignar_empresa on facturas;
create trigger trg_00_facturas_asignar_empresa
  before insert on facturas
  for each row execute function public.asignar_empresa_id();

create or replace function public.facturas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anio    text;
  v_next    int;
  candidato text;
begin
  v_anio := to_char(coalesce(new.fecha, current_date), 'YYYY');
  perform pg_advisory_xact_lock(hashtext('facturas_numero:' || new.empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_factura from '(\\d+)$'))::int), 0) + 1
    into v_next
    from facturas
    where empresa_id = new.empresa_id and numero_factura like 'FAC-' || v_anio || '-%';
  candidato := 'FAC-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');
  new.numero_factura := candidato;
  return new;
end;
$$;

drop trigger if exists trg_10_facturas_asignar_numero on facturas;
create trigger trg_10_facturas_asignar_numero
  before insert on facturas
  for each row execute function public.facturas_asignar_numero();

-- factura_detalles hereda su empresa_id de la factura padre (mismo patrón que
-- asignar_empresa_id_detalle() para cotizacion_detalles).
create or replace function public.asignar_empresa_id_detalle_factura()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    select empresa_id into new.empresa_id from facturas where id = new.factura_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_facturadet_asignar_empresa on factura_detalles;
create trigger trg_00_facturadet_asignar_empresa
  before insert on factura_detalles
  for each row execute function public.asignar_empresa_id_detalle_factura();


-- ----------------------------------------------------------------------------
-- 3) RLS: solo lectura vía políticas de tabla — toda escritura pasa por las
--    RPC de la sección 4 (SECURITY DEFINER, sin FORCE ROW LEVEL SECURITY,
--    mismo patrón ya documentado en multiempresa_rls.sql).
-- ----------------------------------------------------------------------------
drop policy if exists "facturas_select" on facturas;
create policy "facturas_select" on facturas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'facturas.ver'));

drop policy if exists "factura_detalles_select" on factura_detalles;
create policy "factura_detalles_select" on factura_detalles for select to authenticated
  using (public.tiene_permiso(empresa_id, 'facturas.ver'));


-- ----------------------------------------------------------------------------
-- 4) RPC: generar factura desde una cotización YA APROBADA. No toca stock (ya
--    se descontó al aprobar la cotización) — solo copia cliente/líneas/totales.
-- ----------------------------------------------------------------------------
create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion  record;
  v_factura_id  bigint;
  v_numero      text;
begin
  -- Se lee la cotización PRIMERO y el permiso se evalúa con el empresa_id DE
  -- ESA FILA, no con mi_empresa_id() de quien llama: al ser SECURITY DEFINER,
  -- esta función se salta RLS, así que sin este orden cualquier usuario
  -- autenticado podría facturar la cotización de OTRA empresa adivinando su
  -- id (correlativo). El resultado termina siendo equivalente cuando el
  -- caller sí pertenece a esta empresa (un usuario pertenece a lo sumo a una),
  -- pero bloquea correctamente cuando no.
  select id, empresa_id, cliente_id, subtotal, total, estado
    into v_cotizacion
    from cotizaciones
    where id = p_cotizacion_id
    for update;
  if not found then
    raise exception 'La cotización no existe.';
  end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_cotizacion.estado <> 'Aprobada' then
    raise exception 'Solo se puede facturar una cotización Aprobada.';
  end if;
  if exists (select 1 from facturas where cotizacion_id = p_cotizacion_id) then
    raise exception 'Esta cotización ya tiene una factura generada.';
  end if;

  insert into facturas (fecha, cliente_id, cotizacion_id, subtotal, total)
  values (current_date, v_cotizacion.cliente_id, p_cotizacion_id, v_cotizacion.subtotal, v_cotizacion.total)
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea
  from cotizacion_detalles
  where cotizacion_id = p_cotizacion_id;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 5) RPC: venta directa de mostrador (sin cotización previa). Mismo patrón de
--    verificación de disponible/bloqueo que crear_cotizacion_admin en
--    reservas.sql, más el descuento de stock inmediato (_registrar_venta_productos).
-- ----------------------------------------------------------------------------
create or replace function public.crear_factura_pos(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_cliente_id  bigint;
  v_factura_id  bigint;
  v_numero      text;
  v_subtotal    numeric(12,2);
  v_nombre      text;
  v_telefono    text;
  v_items_agg   jsonb;
  v_distintas   int;
  v_propios     int;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La factura debe incluir al menos un ítem.';
  end if;

  -- Bloquea los productos involucrados (misma serialización anti-sobreventa
  -- que crear_cotizacion_admin/cambiar_estado_cotizacion).
  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  -- Todos los productos deben pertenecer a ESTA empresa (mismo chequeo que
  -- crear_cotizacion_admin en reservas.sql — sin esto, se podía facturar
  -- usando el producto de otra empresa).
  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.empresa_id = v_empresa_id;
  if v_propios <> v_distintas then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  -- Cliente: nombre y teléfono OPCIONALES, igual que crear_cotizacion_admin.
  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(p_items) it;

  insert into facturas (fecha, cliente_id, subtotal, total, observaciones)
  values (p_fecha, v_cliente_id, v_subtotal, v_subtotal, nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         (it->>'precio_unitario_historico')::numeric,
         (it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric
  from jsonb_array_elements(p_items) it
  where (it->>'cantidad')::int > 0;

  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items_agg
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as cantidad
            from jsonb_array_elements(p_items) it group by 1) x;

  perform public._registrar_venta_productos(v_items_agg, 'Venta directa — factura ' || coalesce(v_numero, ''));

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 6) RPC: anular una factura. Repone el físico con una entrada compensatoria
--    (mismo mecanismo que revertir una cotización aprobada). No toca el
--    estado de la cotización de origen, si la hay: son documentos
--    independientes a propósito (una cotización sigue Aprobada aunque su
--    factura se anule; volver a facturarla exige generar una factura nueva).
-- ----------------------------------------------------------------------------
create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura     record;
  v_items_agg   jsonb;
begin
  -- Mismo orden que crear_factura_desde_cotizacion: se lee la factura primero
  -- y el permiso se evalúa con el empresa_id DE ESA FILA (no el de quien
  -- llama), para no depender de que el caller "también resulte pertenecer" a
  -- la empresa correcta — bloquea de raíz a alguien de otra empresa.
  select id, empresa_id, numero_factura, estado into v_factura
    from facturas where id = p_id for update;
  if not found then
    raise exception 'La factura no existe.';
  end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado = 'Anulada' then
    raise exception 'Esta factura ya está anulada.';
  end if;

  perform 1 from productos
   where id in (select producto_id from factura_detalles where factura_id = p_id)
   for update;

  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items_agg
    from (select producto_id, sum(cantidad) as cantidad
            from factura_detalles where factura_id = p_id group by producto_id) x;

  perform public._revertir_venta_productos(
    v_items_agg,
    'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, '')
  );

  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 7) Permisos de ejecución (solo authenticated, igual que crear_cotizacion_admin
--    y cambiar_estado_cotizacion — sin acceso anónimo).
-- ----------------------------------------------------------------------------
revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;

revoke all on function public.crear_factura_pos(text, text, date, text, jsonb) from public;
grant execute on function public.crear_factura_pos(text, text, date, text, jsonb) to authenticated;

revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;
`},{nombre:"vitrina_publica.sql",sql:`-- ============================================================================
-- Vitrina pública por slug de empresa (/{slug})
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de facturacion.sql, y de la versión actualizada de
-- reservas.sql (crear_cotizacion_publica cambia de firma ahí — ver ese
-- archivo). Es IDEMPOTENTE.
--
-- Reactiva el catálogo público (deshabilitado desde la Fase 1: con un solo
-- tenant reconocido por la app, una ruta pública mostraba el catálogo de
-- CUALQUIER empresa). Ahora cada empresa tiene su propia URL (/{slug}); el
-- aislamiento entre tenants queda así:
--   • RLS (abajo) solo deja ver a \`anon\` lo que es público en general:
--     empresas Activas, y productos Activos de empresas Activas — de
--     TODAS las empresas activas, no de una sola (RLS no sabe "qué slug
--     está viendo el visitante").
--   • El recorte a UNA empresa lo hace el FRONTEND: toda consulta pública
--     filtra explícitamente por el empresa_id resuelto del slug de la URL
--     (ver src/App.tsx / src/data.ts::getProductosPublicos). Si ese filtro
--     se omitiera, un visitante seguiría sin poder escribir nada de otra
--     empresa (RLS de escritura no cambia), pero sí vería el catálogo activo
--     de todas — por eso es importante no perder ese \`.eq('empresa_id', ...)\`
--     en ningún query nuevo que toque estas dos tablas desde el modo público.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Lectura pública de \`empresas\` (para resolver slug -> id/nombre/logo) y de
--    \`productos\` (catálogo). Solo para \`anon\` — nunca \`authenticated\`: un
--    empleado de otra empresa sigue viendo solo lo suyo por la política ya
--    existente (\`tiene_permiso\`), esta política nueva no se le aplica.
-- ----------------------------------------------------------------------------
drop policy if exists "empresas_select_publico" on empresas;
create policy "empresas_select_publico" on empresas for select to anon
  using (estado = 'Activa');

drop policy if exists "productos_select_publico" on productos;
create policy "productos_select_publico" on productos for select to anon
  using (
    estado = 'Activo'
    and exists (select 1 from empresas e where e.id = productos.empresa_id and e.estado = 'Activa')
  );


-- ----------------------------------------------------------------------------
-- 2) Disponibilidad por producto para la vitrina pública: misma lógica que
--    \`stock_disponible_por_producto()\` (reservas.sql), pero recibe la empresa
--    por parámetro en vez de \`mi_empresa_id()\` (que depende de \`auth.uid()\`,
--    nulo para un visitante sin sesión). Se mantiene aparte de la versión
--    autenticada a propósito, para no mezclar los dos modelos de confianza.
-- ----------------------------------------------------------------------------
create or replace function public.stock_disponible_por_producto_publico(p_empresa_id bigint)
returns table(producto_id bigint, reservado bigint, disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  select p.id as producto_id,
         coalesce(r.reservado, 0)::bigint as reservado,
         greatest(p.cantidad_disponible - coalesce(r.reservado, 0), 0)::bigint as disponible
  from productos p
  left join (
    select cd.producto_id, sum(cd.cantidad) as reservado
    from cotizacion_detalles cd
    join cotizaciones c on c.id = cd.cotizacion_id
    where c.estado = 'Pendiente'
    group by cd.producto_id
  ) r on r.producto_id = p.id
  where p.empresa_id = p_empresa_id
    and p.estado = 'Activo'
    and exists (select 1 from empresas e where e.id = p_empresa_id and e.estado = 'Activa');
$$;

revoke all on function public.stock_disponible_por_producto_publico(bigint) from public;
grant execute on function public.stock_disponible_por_producto_publico(bigint) to anon, authenticated;


-- ----------------------------------------------------------------------------
-- 3) Un slug no puede coincidir con una ruta reservada del panel (mismo
--    listado que src/utils/rutasReservadas.ts) — si coincidiera, esa empresa
--    se volvería inalcanzable (la ruta del panel siempre gana) y de paso
--    confundiría el guard de acceso de App.tsx. Defensa en profundidad además
--    de la validación en el formulario de SuperAdminView.
-- ----------------------------------------------------------------------------
alter table empresas drop constraint if exists empresas_slug_no_reservado;
alter table empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','caja','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));
`},{nombre:"tipos_producto.sql",sql:`-- ============================================================================
-- Productos tipo Servicio (sin stock físico)
-- ----------------------------------------------------------------------------
-- Ejecutar AL FINAL, después de reservas.sql, facturacion.sql y
-- vitrina_publica.sql (redefine funciones que esos archivos ya crearon). Es
-- IDEMPOTENTE.
--
-- Hasta ahora toda fila de \`productos\` asumía stock físico rastreable. Esto
-- agrega \`productos.tipo\` ('Producto' | 'Servicio') y hace que un ítem
-- 'Servicio' quede completamente EXCLUIDO de: el chequeo de "¿hay stock
-- disponible?" en cotizaciones/facturas, el descuento/reposición de stock al
-- aprobar/anular, y Entradas/Salidas (nunca se inserta un movimiento para un
-- servicio). No cambia el comportamiento de ningún producto físico existente
-- — todas las filas actuales quedan en 'Producto' (el default) y las
-- funciones de abajo, para ellas, hacen exactamente lo mismo que antes.
--
-- No se editaron reservas.sql/facturacion.sql/multiempresa_triggers.sql en el
-- sitio: se redefinen sus funciones aquí vía \`create or replace function\`
-- (mismo patrón que vitrina_publica.sql/marca_empresa.sql), para no tocar el
-- historial de esos archivos.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Columna \`tipo\`. A diferencia de \`categoria\` (texto libre sin validar),
--    esta SÍ la lee lógica de negocio, así que lleva \`not null\` + \`check\`,
--    igual que \`estado\`.
-- ----------------------------------------------------------------------------
alter table productos add column if not exists tipo text not null default 'Producto';

alter table productos drop constraint if exists productos_tipo_check;
alter table productos add constraint productos_tipo_check check (tipo in ('Producto', 'Servicio'));


-- ----------------------------------------------------------------------------
-- 2) Cotización pública: el chequeo de disponibilidad ahora solo mira los
--    ítems \`tipo = 'Producto'\` — un servicio nunca puede disparar "no hay
--    stock disponible" (no tiene stock que agotar).
-- ----------------------------------------------------------------------------
create or replace function public.crear_cotizacion_publica(
  p_empresa_id        bigint,
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_anio        text;
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_distintas   int;
  v_activas     int;
begin
  if not exists (select 1 from empresas where id = p_empresa_id and estado = 'Activa') then
    raise exception 'Esta tienda no está disponible.';
  end if;
  v_empresa_id := p_empresa_id;

  if coalesce(btrim(p_cliente_nombre), '') = '' or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_activas
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.estado = 'Activo' and p.empresa_id = v_empresa_id;
  if v_activas <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  -- Verifica DISPONIBLE solo para ítems tipo 'Producto' (el join excluye
  -- 'Servicio' — nunca puede aparecer en este exists()).
  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id and p.tipo = 'Producto'
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  insert into clientes (nombre, telefono)
  values (btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  select coalesce(sum(
           (it->>'cantidad')::int
           * round(p.precio_venta * (case
               when (it->>'cantidad')::int >= 24 then 0.85
               when (it->>'cantidad')::int >= 12 then 0.90
               when (it->>'cantidad')::int >= 6  then 0.95
               else 1 end), 2)
         ), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         p.id,
         (it->>'cantidad')::int,
         round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2),
         (it->>'cantidad')::int * round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2)
  from jsonb_array_elements(p_items) it
  join productos p on p.id = (it->>'producto_id')::bigint
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 3) Cotización del administrador: mismo cambio, el chequeo de disponible
--    excluye 'Servicio'.
-- ----------------------------------------------------------------------------
create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_anio        text;
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_nombre      text;
  v_telefono    text;
  v_distintas   int;
  v_propios     int;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.empresa_id = v_empresa_id;
  if v_propios <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id and p.tipo = 'Producto'
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  select coalesce(sum(
           (it->>'cantidad')::int
           * round(p.precio_venta * (case
               when (it->>'cantidad')::int >= 24 then 0.85
               when (it->>'cantidad')::int >= 12 then 0.90
               when (it->>'cantidad')::int >= 6  then 0.95
               else 1 end), 2)
         ), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         p.id,
         (it->>'cantidad')::int,
         round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2),
         (it->>'cantidad')::int * round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2)
  from jsonb_array_elements(p_items) it
  join productos p on p.id = (it->>'producto_id')::bigint
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 4) Helpers de venta/reversa: el loop por ítem se salta por completo (sin
--    insertar en salidas/entradas, sin tocar cantidad_disponible) cuando el
--    producto es 'Servicio'.
-- ----------------------------------------------------------------------------
create or replace function public._registrar_venta_productos(p_items jsonb, p_observaciones text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    if exists (select 1 from productos where id = r.producto_id and tipo = 'Servicio') then
      continue;
    end if;
    insert into salidas (fecha, producto_id, cantidad, motivo, observaciones)
    values (current_date, r.producto_id, r.cantidad, 'Venta', p_observaciones);
    update productos
      set cantidad_disponible = cantidad_disponible - r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
revoke all on function public._registrar_venta_productos(jsonb, text) from public, anon, authenticated;

create or replace function public._revertir_venta_productos(p_items jsonb, p_observaciones text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    if exists (select 1 from productos where id = r.producto_id and tipo = 'Servicio') then
      continue;
    end if;
    insert into entradas (fecha, producto_id, cantidad, precio_compra_historico, observaciones)
    values (
      current_date, r.producto_id, r.cantidad,
      coalesce((select e.precio_compra_historico
                  from entradas e
                 where e.producto_id = r.producto_id
                 order by e.id desc
                 limit 1), 0),
      p_observaciones
    );
    update productos
      set cantidad_disponible = cantidad_disponible + r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
revoke all on function public._revertir_venta_productos(jsonb, text) from public, anon, authenticated;


-- ----------------------------------------------------------------------------
-- 5) Cambio de estado de cotización: mismo cambio en la re-verificación de
--    disponibilidad (excluye 'Servicio'); el resto de la función no toca
--    stock directamente, ya delega en los dos helpers de arriba.
-- ----------------------------------------------------------------------------
create or replace function public.cambiar_estado_cotizacion(
  p_id     bigint,
  p_nuevo  text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actual      text;
  v_numero      text;
  v_empresa_id  bigint;
begin
  if p_nuevo not in ('Pendiente', 'Aprobada', 'Rechazada') then
    raise exception 'Estado inválido.';
  end if;

  select estado, numero_cotizacion, empresa_id into v_actual, v_numero, v_empresa_id
  from cotizaciones where id = p_id for update;
  if not found then
    raise exception 'Cotización no encontrada.';
  end if;
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.cambiar_estado') then
    raise exception 'No autorizado.';
  end if;
  if v_actual = p_nuevo then
    return;
  end if;

  perform 1 from productos
   where id in (select producto_id from cotizacion_detalles where cotizacion_id = p_id)
   for update;

  if v_actual = 'Aprobada' then
    perform public._revertir_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Entrada compensatoria por reversa de la cotización ' || coalesce(v_numero, '') ||
      ' (se revirtió su aprobación).'
    );
  end if;

  if p_nuevo in ('Pendiente', 'Aprobada') then
    if exists (
      select 1
      from (select producto_id, sum(cantidad) as pedido from cotizacion_detalles
            where cotizacion_id = p_id group by producto_id) req
      join productos p on p.id = req.producto_id and p.tipo = 'Producto'
      where req.pedido > p.cantidad_disponible - coalesce((
        select sum(cd.cantidad) from cotizacion_detalles cd
        join cotizaciones c on c.id = cd.cotizacion_id
        where c.estado = 'Pendiente' and cd.cotizacion_id <> p_id and cd.producto_id = req.producto_id), 0)
    ) then
      raise exception 'No hay stock disponible suficiente para esta operación.';
    end if;
  end if;

  if p_nuevo = 'Aprobada' then
    perform public._registrar_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Salida automática por aprobación de cotización ' || coalesce(v_numero, '')
    );
  end if;

  update cotizaciones set estado = p_nuevo where id = p_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 6) Factura POS (venta directa de mostrador): mismo cambio en el chequeo de
--    disponible; el descuento de stock ya delega en _registrar_venta_productos.
-- ----------------------------------------------------------------------------
create or replace function public.crear_factura_pos(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_cliente_id  bigint;
  v_factura_id  bigint;
  v_numero      text;
  v_subtotal    numeric(12,2);
  v_nombre      text;
  v_telefono    text;
  v_items_agg   jsonb;
  v_distintas   int;
  v_propios     int;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La factura debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.empresa_id = v_empresa_id;
  if v_propios <> v_distintas then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id and p.tipo = 'Producto'
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  select coalesce(sum(
           (it->>'cantidad')::int
           * round(p.precio_venta * (case
               when (it->>'cantidad')::int >= 24 then 0.85
               when (it->>'cantidad')::int >= 12 then 0.90
               when (it->>'cantidad')::int >= 6  then 0.95
               else 1 end), 2)
         ), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  insert into facturas (fecha, cliente_id, subtotal, total, observaciones)
  values (p_fecha, v_cliente_id, v_subtotal, v_subtotal, nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id,
         p.id,
         (it->>'cantidad')::int,
         round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2),
         (it->>'cantidad')::int * round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2)
  from jsonb_array_elements(p_items) it
  join productos p on p.id = (it->>'producto_id')::bigint
  where (it->>'cantidad')::int > 0;

  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items_agg
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as cantidad
            from jsonb_array_elements(p_items) it group by 1) x;

  perform public._registrar_venta_productos(v_items_agg, 'Venta directa — factura ' || coalesce(v_numero, ''));

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 7) Bonus de coherencia: numeración con prefijo por tipo (P-0001 para
--    productos, S-0001 para servicios) en vez de un único correlativo ciego
--    al tipo — evita que un servicio se vea etiquetado "P-0002" en tablas/PDF.
--    \`p_tipo\` con default mantiene compatible cualquier llamada existente con
--    un solo argumento.
-- ----------------------------------------------------------------------------
create or replace function public.generar_codigo_producto(p_empresa_id bigint, p_tipo text default 'Producto')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next    int;
  v_prefijo text;
  candidato text;
begin
  v_prefijo := case when p_tipo = 'Servicio' then 'S' else 'P' end;
  perform pg_advisory_xact_lock(hashtext('productos_codigo:' || p_empresa_id::text || ':' || v_prefijo));
  select coalesce(max((substring(codigo from '(\\d+)$'))::int), 0) + 1
    into v_next
    from productos
    where empresa_id = p_empresa_id and codigo like v_prefijo || '-%' and codigo ~ '\\d+$';
  candidato := v_prefijo || '-' || lpad(coalesce(v_next, 1)::text, 4, '0');
  return candidato;
end;
$$;

create or replace function public.productos_asignar_codigo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.codigo := public.generar_codigo_producto(new.empresa_id, new.tipo);
  return new;
end;
$$;


-- ----------------------------------------------------------------------------
-- 8) \`tipo\` inmutable después de creado, mismo mecanismo que ya usa \`codigo\`
--    (trg_productos_bloquear_codigo, multiempresa_triggers.sql) — reclasificar
--    un producto con historial de Entradas/Salidas a 'Servicio' dejaría ese
--    historial huérfano y \`cantidad_disponible\` sin sentido; más simple no
--    permitirlo que reconciliarlo.
-- ----------------------------------------------------------------------------
create or replace function public.productos_bloquear_tipo()
returns trigger
language plpgsql
as $$
begin
  if new.tipo is distinct from old.tipo then
    raise exception 'El tipo de un producto no se puede modificar (% -> %).', old.tipo, new.tipo;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_productos_bloquear_tipo on productos;
create trigger trg_productos_bloquear_tipo
  before update on productos
  for each row
  execute function public.productos_bloquear_tipo();
`},{nombre:"pagos_factura.sql",sql:`-- ============================================================================
-- Estado de pago de facturas (Pendiente / Parcial / Pagada)
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de facturacion.sql. Es IDEMPOTENTE.
--
-- Explícitamente FUERA de alcance: NCF / facturación electrónica (e-CF) / ITBIS.
-- Esto es solo seguimiento de cobro — una factura sigue siendo "no fiscal"
-- (ver la nota al inicio de facturacion.sql, que sigue vigente).
--
-- Se registran los pagos como bitácora (factura_pagos), no como un simple
-- flag "pagada"/"no pagada": permite abonos parciales reales a lo largo del
-- tiempo. El saldo pendiente y el estado de pago se DERIVAN siempre de esa
-- bitácora (saldo_pagos_por_factura(), abajo) — nunca se guardan como columna
-- en \`facturas\`, mismo motivo que stock_disponible_por_producto() en
-- reservas.sql no se guarda en \`productos\`: evita que dos fuentes de verdad
-- se desincronicen.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Esquema. Mismo patrón que factura_detalles (empresa_id heredado de la
--    factura padre).
-- ----------------------------------------------------------------------------
create table if not exists factura_pagos (
  id             bigint generated always as identity primary key,
  factura_id     bigint not null references facturas(id) on delete cascade,
  empresa_id     bigint not null references empresas(id) on delete cascade,
  fecha          date not null,
  monto          numeric(12,2) not null check (monto > 0),
  metodo_pago    text not null default 'Efectivo' check (metodo_pago in ('Efectivo', 'Transferencia', 'Tarjeta', 'Otro')),
  observaciones  text,
  creado_en      timestamptz not null default now()
);
create index if not exists idx_facturapagos_factura on factura_pagos(factura_id);

alter table factura_pagos enable row level security;

create or replace function public.asignar_empresa_id_pago_factura()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    select empresa_id into new.empresa_id from facturas where id = new.factura_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_facturapagos_asignar_empresa on factura_pagos;
create trigger trg_00_facturapagos_asignar_empresa
  before insert on factura_pagos
  for each row execute function public.asignar_empresa_id_pago_factura();


-- ----------------------------------------------------------------------------
-- 2) RLS: solo lectura vía política de tabla — toda escritura pasa por las RPC
--    de abajo (SECURITY DEFINER), mismo patrón que facturas/factura_detalles.
-- ----------------------------------------------------------------------------
drop policy if exists "factura_pagos_select" on factura_pagos;
create policy "factura_pagos_select" on factura_pagos for select to authenticated
  using (public.tiene_permiso(empresa_id, 'facturas.ver'));


-- ----------------------------------------------------------------------------
-- 3) RPC: registrar un pago (abono) sobre una factura Emitida.
-- ----------------------------------------------------------------------------
create or replace function public.registrar_pago_factura(
  p_factura_id     bigint,
  p_monto          numeric,
  p_metodo_pago    text,
  p_fecha          date,
  p_observaciones  text
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura   record;
  v_pagado    numeric(12,2);
  v_pago_id   bigint;
begin
  -- Se lee la factura PRIMERO y el permiso se evalúa con el empresa_id DE ESA
  -- FILA, no con mi_empresa_id() de quien llama — mismo motivo documentado en
  -- anular_factura/cambiar_estado_cotizacion: al ser SECURITY DEFINER esta
  -- función se salta RLS, así que sin este orden cualquier usuario autenticado
  -- podría registrar un pago sobre la factura de OTRA empresa adivinando su id.
  select id, empresa_id, total, estado into v_factura
    from facturas where id = p_factura_id for update;
  if not found then
    raise exception 'La factura no existe.';
  end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.registrar_pago') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado <> 'Emitida' then
    raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.';
  end if;
  if p_monto is null or p_monto <= 0 then
    raise exception 'El monto debe ser mayor que cero.';
  end if;

  select coalesce(sum(monto), 0) into v_pagado from factura_pagos where factura_id = p_factura_id;
  if v_pagado + p_monto > v_factura.total then
    raise exception 'El monto excede el saldo pendiente de la factura.';
  end if;

  insert into factura_pagos (factura_id, fecha, monto, metodo_pago, observaciones)
  values (p_factura_id, p_fecha, p_monto, coalesce(nullif(btrim(coalesce(p_metodo_pago, '')), ''), 'Efectivo'),
          nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id into v_pago_id;

  return v_pago_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 4) RPC: eliminar un pago (corregir un abono mal registrado).
-- ----------------------------------------------------------------------------
create or replace function public.eliminar_pago_factura(p_pago_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pago  record;
begin
  select id, empresa_id into v_pago from factura_pagos where id = p_pago_id for update;
  if not found then
    raise exception 'El pago no existe.';
  end if;
  if not public.tiene_permiso(v_pago.empresa_id, 'facturas.registrar_pago') then
    raise exception 'No autorizado.';
  end if;

  delete from factura_pagos where id = p_pago_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 5) Saldo por factura (para FacturasView): mismo patrón que
--    stock_disponible_por_producto() en reservas.sql — agregado SECURITY
--    DEFINER sin filtrar por empresa en el cuerpo (server/routes/data.ts lo
--    fusiona solo sobre las facturas que el caller ya obtuvo vía RLS, igual
--    que hace con productos/stock).
-- ----------------------------------------------------------------------------
create or replace function public.saldo_pagos_por_factura()
returns table(factura_id bigint, pagado numeric, saldo numeric)
language sql
security definer
set search_path = public
stable
as $$
  select f.id as factura_id,
         coalesce(p.pagado, 0)::numeric(12,2) as pagado,
         greatest(f.total - coalesce(p.pagado, 0), 0)::numeric(12,2) as saldo
  from facturas f
  left join (
    select factura_id, sum(monto) as pagado
    from factura_pagos
    group by factura_id
  ) p on p.factura_id = f.id;
$$;


-- ----------------------------------------------------------------------------
-- 6) Permisos de ejecución (solo authenticated, igual que crear_factura_pos /
--    anular_factura — sin acceso anónimo).
-- ----------------------------------------------------------------------------
revoke all on function public.registrar_pago_factura(bigint, numeric, text, date, text) from public;
grant execute on function public.registrar_pago_factura(bigint, numeric, text, date, text) to authenticated;

revoke all on function public.eliminar_pago_factura(bigint) from public;
grant execute on function public.eliminar_pago_factura(bigint) to authenticated;

revoke all on function public.saldo_pagos_por_factura() from public;
grant execute on function public.saldo_pagos_por_factura() to authenticated;
`},{nombre:"citas.sql",sql:`-- ============================================================================
-- Agenda / Citas para servicios
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_rls.sql (usa tiene_permiso()/asignar_empresa_id()
-- de ahí) y tipos_producto.sql (una cita normalmente referencia un producto
-- tipo 'Servicio', aunque no es obligatorio). Es IDEMPOTENTE.
--
-- Una cita es solo un registro de agenda: NO genera venta, NO descuenta stock,
-- NO tiene numeración tipo numero_cotizacion/numero_factura. Por eso se modela
-- como tabla tenant-owned de CRUD directo vía RLS — igual que clientes/
-- proveedores — en vez de RPCs SECURITY DEFINER como cotizaciones/facturas
-- (que sí necesitan ese blindaje porque calculan precio/stock server-side). El
-- cambio de estado (Pendiente/Confirmada/Completada/Cancelada) es un UPDATE
-- normal gateado por 'citas.editar', no un RPC tipo cambiar_estado_cotizacion.
--
-- Explícitamente FUERA de alcance en esta primera versión: prevención de
-- doble-reserva de horario (no hay concepto de "empleado/recurso" en el
-- modelo de datos todavía) — dos citas pueden solaparse sin que la base lo
-- impida. Puede agregarse después con un exclusion constraint si hace falta.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Esquema.
-- ----------------------------------------------------------------------------
create table if not exists citas (
  id             bigint generated always as identity primary key,
  empresa_id     bigint not null references empresas(id) on delete cascade,
  cliente_id     bigint references clientes(id) on delete set null,
  producto_id    bigint references productos(id) on delete set null,
  titulo         text not null,
  fecha          date not null,
  hora_inicio    time not null,
  hora_fin       time not null,
  estado         text not null default 'Pendiente'
                   check (estado in ('Pendiente', 'Confirmada', 'Completada', 'Cancelada')),
  observaciones  text,
  creado_en      timestamptz not null default now(),
  constraint citas_horario_valido check (hora_fin > hora_inicio)
);
create index if not exists idx_citas_empresa_fecha on citas(empresa_id, fecha);

alter table citas enable row level security;


-- ----------------------------------------------------------------------------
-- 2) empresa_id: reutiliza la función genérica ya existente
--    (public.asignar_empresa_id(), multiempresa_triggers.sql) — mismo
--    mecanismo que clientes/proveedores, no hace falta una función nueva.
-- ----------------------------------------------------------------------------
drop trigger if exists trg_00_citas_asignar_empresa on citas;
create trigger trg_00_citas_asignar_empresa
  before insert on citas
  for each row execute function public.asignar_empresa_id();


-- ----------------------------------------------------------------------------
-- 3) Pertenencia tenant de cliente_id/producto_id: al ser un INSERT/UPDATE
--    directo (no un RPC que ya valida el payload), esta tabla necesita su
--    propio guard — mismo principio de aislamiento que ya aplican los RPCs
--    (verificar que cualquier id ajeno recibido pertenezca a la MISMA
--    empresa antes de usarlo). trg_10 corre después de trg_00 (empresa_id ya
--    asignado) por convención de nombre.
-- ----------------------------------------------------------------------------
create or replace function public.citas_validar_pertenencia()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.cliente_id is not null and not exists (
    select 1 from clientes where id = new.cliente_id and empresa_id = new.empresa_id
  ) then
    raise exception 'El cliente indicado no pertenece a esta empresa.';
  end if;
  if new.producto_id is not null and not exists (
    select 1 from productos where id = new.producto_id and empresa_id = new.empresa_id
  ) then
    raise exception 'El servicio indicado no pertenece a esta empresa.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_10_citas_validar_pertenencia on citas;
create trigger trg_10_citas_validar_pertenencia
  before insert or update on citas
  for each row execute function public.citas_validar_pertenencia();


-- ----------------------------------------------------------------------------
-- 4) RLS — mismo patrón de 4 políticas que clientes en multiempresa_rls.sql.
-- ----------------------------------------------------------------------------
drop policy if exists "citas_select" on citas;
create policy "citas_select" on citas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'citas.ver'));

drop policy if exists "citas_insert" on citas;
create policy "citas_insert" on citas for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'citas.crear'));

drop policy if exists "citas_update" on citas;
create policy "citas_update" on citas for update to authenticated
  using (public.tiene_permiso(empresa_id, 'citas.ver'))
  with check (public.tiene_permiso(empresa_id, 'citas.editar'));

drop policy if exists "citas_delete" on citas;
create policy "citas_delete" on citas for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'citas.eliminar'));


-- ----------------------------------------------------------------------------
-- 5) Slug reservado: 'citas' no puede coincidir con el slug de una empresa
--    (redefine el constraint de vitrina_publica.sql en vez de editarlo en el
--    sitio, mismo mecanismo que usa tipos_producto.sql). Mantener sincronizado
--    con src/utils/rutasReservadas.ts.
-- ----------------------------------------------------------------------------
alter table empresas drop constraint if exists empresas_slug_no_reservado;
alter table empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','caja','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));
`},{nombre:"integridad_operativa.sql",sql:`-- ============================================================================
-- Integridad operativa: membresías y dueños
-- ----------------------------------------------------------------------------
-- Migración incremental para bases existentes. En instalaciones nuevas,
-- multiempresa_rls.sql ya contiene esta misma versión de la función; ejecutar
-- este archivo al final es deliberadamente idempotente.
-- ============================================================================

create or replace function public.empresa_miembros_bloquear_escalada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('empresa_dueno:' || old.empresa_id::text));

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.usuario_id = auth.uid()
  then
    raise exception 'Un empleado no puede modificar su propia membresía.';
  end if;

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.rol = 'dueño'
  then
    raise exception 'Solo un dueño puede modificar la membresía de otro dueño.';
  end if;

  if (new.rol is distinct from old.rol or new.empresa_id is distinct from old.empresa_id)
     and not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
  then
    raise exception 'Solo el dueño de la empresa puede cambiar el rol o reasignar la empresa de un miembro.';
  end if;

  if old.rol = 'dueño' and old.estado = 'Activo'
     and (new.rol <> 'dueño' or new.estado <> 'Activo' or new.empresa_id <> old.empresa_id)
     and not exists (
       select 1 from empresa_miembros m
       where m.empresa_id = old.empresa_id and m.id <> old.id
         and m.rol = 'dueño' and m.estado = 'Activo'
     )
  then
    raise exception 'La empresa debe conservar al menos un dueño activo.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_00_empresa_miembros_bloquear_escalada on empresa_miembros;
create trigger trg_00_empresa_miembros_bloquear_escalada
  before update on empresa_miembros
  for each row execute function public.empresa_miembros_bloquear_escalada();
`},{nombre:"001_session_version.sql",sql:`begin;
-- Invalida los JWT emitidos antes de un restablecimiento de contrasena.
-- Aplicar manualmente como administrador de PostgreSQL antes de desplegar
-- la version del servidor que utiliza auth.users.session_version.

alter table auth.users
  add column if not exists session_version integer not null default 0;

comment on column auth.users.session_version is
  'Version de sesiones JWT; incrementarla revoca todos los tokens anteriores del usuario.';

;
insert into public.pymex_schema_migrations(version, checksum) values ('001_session_version.sql', 'fd84aa89694ee00982ff7749d0d95a1bac08603bd1e037173beaa0b888b45c70');
commit;`},{nombre:"002_auditoria.sql",sql:`begin;
-- Auditoria inmutable de operaciones administrativas sensibles.

create table if not exists public.auditoria (
  id bigint generated always as identity primary key,
  actor_usuario_id uuid not null references auth.users(id) on delete restrict,
  accion text not null,
  objetivo_tipo text not null,
  objetivo_id text,
  detalles jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);

create index if not exists idx_auditoria_creado_en on public.auditoria(creado_en desc);
create index if not exists idx_auditoria_actor on public.auditoria(actor_usuario_id);

alter table public.auditoria enable row level security;

drop policy if exists auditoria_superadmin_lectura on public.auditoria;
create policy auditoria_superadmin_lectura on public.auditoria
  for select to authenticated
  using (public.es_super_administrador());

revoke all on public.auditoria from anon, authenticated;
grant select on public.auditoria to authenticated;

create or replace function public.registrar_auditoria(
  p_accion text,
  p_objetivo_tipo text,
  p_objetivo_id text default null,
  p_detalles jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Sesión requerida.';
  end if;

  insert into public.auditoria(actor_usuario_id, accion, objetivo_tipo, objetivo_id, detalles)
  values (auth.uid(), p_accion, p_objetivo_tipo, p_objetivo_id, coalesce(p_detalles, '{}'::jsonb));
end;
$$;

revoke all on function public.registrar_auditoria(text, text, text, jsonb) from public;
grant execute on function public.registrar_auditoria(text, text, text, jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('002_auditoria.sql', '87ec26d8caee8d163ebdce649420aa7a2139c732c14afa9bdd5baedd4532148f');
commit;`},{nombre:"003_integridad_documental.sql",sql:`begin;
-- Coherencia entre cotizaciones, facturas y movimientos de inventario.

drop index if exists public.idx_facturas_cotizacion_unica;
create unique index if not exists idx_facturas_cotizacion_emitida_unica
  on public.facturas(cotizacion_id)
  where cotizacion_id is not null and estado = 'Emitida';

create or replace function public.cotizaciones_proteger_documento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    if old.estado = 'Aprobada' then
      raise exception 'Una cotización aprobada no se puede eliminar; primero debe revertirse de forma controlada.';
    end if;
    if exists (select 1 from facturas where cotizacion_id = old.id) then
      raise exception 'Una cotización con factura asociada no se puede eliminar.';
    end if;
    return old;
  end if;

  if new.estado is distinct from old.estado
     and exists (select 1 from facturas where cotizacion_id = old.id)
  then
    raise exception 'No se puede cambiar el estado de una cotización que ya tiene factura.';
  end if;
  return new;
end;
$$;

drop trigger if exists cotizaciones_proteger_documento_trigger on public.cotizaciones;
create trigger cotizaciones_proteger_documento_trigger
before update of estado or delete on public.cotizaciones
for each row execute function public.cotizaciones_proteger_documento();

create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion record;
  v_factura_id bigint;
  v_numero text;
begin
  select id, empresa_id, cliente_id, subtotal, total, estado
    into v_cotizacion
    from cotizaciones
    where id = p_cotizacion_id
    for update;
  if not found then
    raise exception 'La cotización no existe.';
  end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_cotizacion.estado <> 'Aprobada' then
    raise exception 'Solo se puede facturar una cotización Aprobada.';
  end if;
  if exists (
    select 1 from facturas
    where cotizacion_id = p_cotizacion_id and estado = 'Emitida'
  ) then
    raise exception 'Esta cotización ya tiene una factura emitida.';
  end if;

  insert into facturas (fecha, cliente_id, cotizacion_id, subtotal, total)
  values (current_date, v_cotizacion.cliente_id, p_cotizacion_id, v_cotizacion.subtotal, v_cotizacion.total)
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea
  from cotizacion_detalles
  where cotizacion_id = p_cotizacion_id;

  return v_numero;
end;
$$;

create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_items_agg jsonb;
begin
  select id, empresa_id, numero_factura, estado, cotizacion_id
    into v_factura
    from facturas where id = p_id for update;
  if not found then
    raise exception 'La factura no existe.';
  end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado = 'Anulada' then
    raise exception 'Esta factura ya está anulada.';
  end if;

  -- Solo una venta POS movió stock al emitir la factura. En una factura
  -- derivada, el stock pertenece al ciclo de la cotización aprobada.
  if v_factura.cotizacion_id is null then
    perform 1 from productos
      where id in (select producto_id from factura_detalles where factura_id = p_id)
      for update;

    select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
      into v_items_agg
      from (
        select producto_id, sum(cantidad) as cantidad
        from factura_detalles where factura_id = p_id group by producto_id
      ) x;

    perform public._revertir_venta_productos(
      v_items_agg,
      'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, '')
    );
  end if;

  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;

revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('003_integridad_documental.sql', 'd7df17181c93f0e0112e67dcbc937a29fa22cbf4020b2d2b2fdc5eec8058c1d8');
commit;`},{nombre:"004_reglas_operativas.sql",sql:`begin;
-- Suspension de empresas, nombres estructurados y pagos anulados.

alter table public.clientes add column if not exists nombres text;
alter table public.clientes add column if not exists apellidos text;

update public.clientes
set nombres = split_part(btrim(nombre), ' ', 1),
    apellidos = nullif(btrim(substr(btrim(nombre), length(split_part(btrim(nombre), ' ', 1)) + 1)), '')
where nombres is null;

create or replace function public.clientes_sincronizar_nombre()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if coalesce(btrim(new.nombres), '') = '' then
    new.nombres := split_part(btrim(new.nombre), ' ', 1);
    new.apellidos := nullif(btrim(substr(btrim(new.nombre), length(new.nombres) + 1)), '');
  else
    new.nombres := btrim(new.nombres);
    new.apellidos := nullif(btrim(coalesce(new.apellidos, '')), '');
    new.nombre := concat_ws(' ', new.nombres, new.apellidos);
  end if;
  return new;
end;
$$;

drop trigger if exists clientes_sincronizar_nombre_trigger on public.clientes;
create trigger clientes_sincronizar_nombre_trigger
before insert or update of nombre, nombres, apellidos on public.clientes
for each row execute function public.clientes_sincronizar_nombre();

alter table public.clientes alter column nombres set not null;
create index if not exists idx_clientes_nombre_orden
  on public.clientes(empresa_id, lower(apellidos), lower(nombres));

alter table public.factura_pagos
  add column if not exists estado text not null default 'Activo';
alter table public.factura_pagos drop constraint if exists factura_pagos_estado_check;
alter table public.factura_pagos add constraint factura_pagos_estado_check
  check (estado in ('Activo', 'Anulado'));

create or replace function public.saldo_pagos_por_factura()
returns table(factura_id bigint, pagado numeric, saldo numeric)
language sql
security definer
set search_path = public
stable
as $$
  select f.id,
         case when f.estado = 'Anulada' then 0 else coalesce(p.pagado, 0) end::numeric(12,2),
         case when f.estado = 'Anulada' then 0 else greatest(f.total - coalesce(p.pagado, 0), 0) end::numeric(12,2)
  from facturas f
  left join (
    select factura_id, sum(monto) as pagado
    from factura_pagos
    where estado = 'Activo'
    group by factura_id
  ) p on p.factura_id = f.id;
$$;

create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_items_agg jsonb;
begin
  select id, empresa_id, numero_factura, estado, cotizacion_id
    into v_factura from facturas where id = p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.estado = 'Anulada' then raise exception 'Esta factura ya está anulada.'; end if;

  if v_factura.cotizacion_id is null then
    perform 1 from productos
      where id in (select producto_id from factura_detalles where factura_id = p_id)
      for update;
    select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
      into v_items_agg
      from (select producto_id, sum(cantidad) cantidad from factura_detalles where factura_id = p_id group by producto_id) x;
    perform public._revertir_venta_productos(
      v_items_agg,
      'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, '')
    );
  end if;

  update factura_pagos set estado = 'Anulado' where factura_id = p_id and estado = 'Activo';
  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;

create or replace function public.tiene_permiso(p_empresa_id bigint, p_permiso text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from empresa_miembros m
    join empresas e on e.id = m.empresa_id and e.estado = 'Activa'
    where m.usuario_id = auth.uid()
      and m.empresa_id = p_empresa_id
      and m.estado = 'Activo'
      and (m.rol = 'dueño' or p_permiso = any(m.permisos))
  );
$$;

create or replace function public.eliminar_pago_factura(p_pago_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pago record;
begin
  select id, empresa_id, estado into v_pago from factura_pagos where id = p_pago_id for update;
  if not found then raise exception 'El pago no existe.'; end if;
  if not public.tiene_permiso(v_pago.empresa_id, 'facturas.registrar_pago') then raise exception 'No autorizado.'; end if;
  if v_pago.estado = 'Anulado' then raise exception 'Un pago anulado se conserva como historial y no puede eliminarse.'; end if;
  delete from factura_pagos where id = p_pago_id;
end;
$$;

create or replace function public.usar_cliente_existente_cotizacion(p_numero text, p_cliente_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_cotizacion
  from cotizaciones where numero_cotizacion = p_numero for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') then raise exception 'No autorizado.'; end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_cotizacion.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_cotizacion.cliente_id;
  update cotizaciones set cliente_id = p_cliente_id where id = v_cotizacion.id;
  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from cotizaciones where cliente_id = v_cliente_temporal)
     and not exists (select 1 from facturas where cliente_id = v_cliente_temporal)
     and not exists (select 1 from citas where cliente_id = v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;

create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;

  return jsonb_build_object(
    'productos', coalesce((select jsonb_agg(p order by p.id) from productos p where p.empresa_id = v_empresa_id), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(e order by e.id) from entradas e where e.empresa_id = v_empresa_id), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(s order by s.id) from salidas s where s.empresa_id = v_empresa_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(c order by c.id) from cotizaciones c where c.empresa_id = v_empresa_id), '[]'::jsonb),
    'clientes', coalesce((select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id) from clientes c where c.empresa_id = v_empresa_id), '[]'::jsonb)
  );
end;
$$;

grant execute on function public.saldo_pagos_por_factura() to authenticated;
grant execute on function public.anular_factura(bigint) to authenticated;
grant execute on function public.eliminar_pago_factura(bigint) to authenticated;
revoke all on function public.usar_cliente_existente_cotizacion(text, bigint) from public;
grant execute on function public.usar_cliente_existente_cotizacion(text, bigint) to authenticated;
revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('004_reglas_operativas.sql', '60dbc03085e1f5343592cb94f28c624fc703d0eec024196485fba9be697bf7c4');
commit;`},{nombre:"005_cliente_existente_factura.sql",sql:`begin;
-- Permite que la factura rápida reutilice una ficha de cliente seleccionada.
-- crear_factura_pos crea primero un cliente temporal; esta función lo reemplaza
-- dentro de la misma transacción y elimina la ficha temporal si quedó huérfana.

create or replace function public.usar_cliente_existente_factura(p_numero text, p_cliente_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_factura
  from facturas where numero_factura = p_numero for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.crear') then raise exception 'No autorizado.'; end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_factura.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_factura.cliente_id;
  update facturas set cliente_id = p_cliente_id where id = v_factura.id;
  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from cotizaciones where cliente_id = v_cliente_temporal)
     and not exists (select 1 from facturas where cliente_id = v_cliente_temporal)
     and not exists (select 1 from citas where cliente_id = v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;

revoke all on function public.usar_cliente_existente_factura(text, bigint) from public;
grant execute on function public.usar_cliente_existente_factura(text, bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('005_cliente_existente_factura.sql', '4e915f45a375d50f3b986de048009910c4d7d58dc15532b5629a90946336ca8a');
commit;`},{nombre:"006_sucursales.sql",sql:`begin;
-- Sucursales, inventario independiente y solicitudes de transferencia.
-- La columna productos.cantidad_disponible se conserva como total consolidado
-- por compatibilidad; inventario_sucursal es la fuente por local.

create table if not exists public.sucursales (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  nombre text not null,
  codigo text not null,
  direccion text,
  telefono text,
  estado text not null default 'Activa' check (estado in ('Activa','Inactiva')),
  es_principal boolean not null default false,
  creado_en timestamptz not null default now(),
  unique (empresa_id, codigo)
);
create unique index if not exists idx_sucursal_principal_empresa
  on public.sucursales(empresa_id) where es_principal;
create index if not exists idx_sucursales_empresa on public.sucursales(empresa_id);

insert into public.sucursales (empresa_id, nombre, codigo, es_principal)
select e.id, 'Sucursal Principal', 'PRINCIPAL', true
from public.empresas e
where not exists (select 1 from public.sucursales s where s.empresa_id = e.id);

create table if not exists public.miembro_sucursales (
  miembro_id bigint not null references public.empresa_miembros(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete cascade,
  es_predeterminada boolean not null default false,
  creado_en timestamptz not null default now(),
  primary key (miembro_id, sucursal_id)
);
create unique index if not exists idx_miembro_sucursal_predeterminada
  on public.miembro_sucursales(miembro_id) where es_predeterminada;

insert into public.miembro_sucursales (miembro_id, sucursal_id, es_predeterminada)
select m.id, s.id, true
from public.empresa_miembros m
join public.sucursales s on s.empresa_id = m.empresa_id and s.es_principal
on conflict (miembro_id, sucursal_id) do nothing;

create table if not exists public.inventario_sucursal (
  sucursal_id bigint not null references public.sucursales(id) on delete cascade,
  producto_id bigint not null references public.productos(id) on delete cascade,
  cantidad integer not null default 0 check (cantidad >= 0),
  stock_minimo integer not null default 0 check (stock_minimo >= 0),
  estado text not null default 'Activo' check (estado in ('Activo','Inactivo')),
  actualizado_en timestamptz not null default now(),
  primary key (sucursal_id, producto_id)
);
create index if not exists idx_inventario_sucursal_producto on public.inventario_sucursal(producto_id);

insert into public.inventario_sucursal (sucursal_id, producto_id, cantidad, stock_minimo, estado)
select s.id, p.id,
       case when s.es_principal and p.tipo = 'Producto' then p.cantidad_disponible else 0 end,
       case when p.tipo = 'Producto' then p.stock_minimo else 0 end,
       p.estado
from public.productos p
join public.sucursales s on s.empresa_id = p.empresa_id
on conflict (sucursal_id, producto_id) do nothing;

alter table public.entradas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.salidas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.cotizaciones add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.facturas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.citas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;

update public.entradas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.salidas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.cotizaciones x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.facturas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.citas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;

alter table public.entradas alter column sucursal_id set not null;
alter table public.salidas alter column sucursal_id set not null;
alter table public.cotizaciones alter column sucursal_id set not null;
alter table public.facturas alter column sucursal_id set not null;
alter table public.citas alter column sucursal_id set not null;
create index if not exists idx_entradas_sucursal on public.entradas(sucursal_id);
create index if not exists idx_salidas_sucursal on public.salidas(sucursal_id);
create index if not exists idx_cotizaciones_sucursal on public.cotizaciones(sucursal_id);
create index if not exists idx_facturas_sucursal on public.facturas(sucursal_id);

create table if not exists public.solicitudes_transferencia (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_solicitante_id bigint not null references public.sucursales(id) on delete restrict,
  sucursal_origen_id bigint not null references public.sucursales(id) on delete restrict,
  solicitada_por uuid not null references auth.users(id) on delete restrict,
  atendida_por uuid references auth.users(id) on delete restrict,
  estado text not null default 'Solicitada' check (estado in ('Solicitada','Aprobada','Aprobada parcialmente','Rechazada','Preparando','En tránsito','Recibida','Completada','Cancelada')),
  observaciones text,
  respuesta text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (sucursal_solicitante_id <> sucursal_origen_id)
);
create index if not exists idx_transferencias_empresa on public.solicitudes_transferencia(empresa_id);
create index if not exists idx_transferencias_solicitante on public.solicitudes_transferencia(sucursal_solicitante_id);
create index if not exists idx_transferencias_origen on public.solicitudes_transferencia(sucursal_origen_id);

create table if not exists public.solicitud_transferencia_detalles (
  id bigint generated always as identity primary key,
  solicitud_id bigint not null references public.solicitudes_transferencia(id) on delete cascade,
  producto_id bigint not null references public.productos(id) on delete restrict,
  cantidad_solicitada integer not null check (cantidad_solicitada > 0),
  cantidad_aprobada integer not null default 0 check (cantidad_aprobada >= 0 and cantidad_aprobada <= cantidad_solicitada),
  unique (solicitud_id, producto_id)
);

create or replace function public.resolver_sucursal_activa(p_sucursal_id bigint default null)
returns bigint language plpgsql security definer set search_path = public stable as $$
declare v_sucursal bigint;
begin
  if auth.uid() is null then return null; end if;
  if p_sucursal_id is not null then
    select s.id into v_sucursal
    from sucursales s
    join miembro_sucursales ms on ms.sucursal_id = s.id
    join empresa_miembros m on m.id = ms.miembro_id
    where s.id = p_sucursal_id and s.estado = 'Activa'
      and m.usuario_id = auth.uid() and m.estado = 'Activo';
    if v_sucursal is null then raise exception 'No tienes acceso a esa sucursal.'; end if;
    return v_sucursal;
  end if;
  select s.id into v_sucursal
  from empresa_miembros m
  join miembro_sucursales ms on ms.miembro_id = m.id
  join sucursales s on s.id = ms.sucursal_id and s.estado = 'Activa'
  where m.usuario_id = auth.uid() and m.estado = 'Activo'
  order by ms.es_predeterminada desc, s.es_principal desc, s.id
  limit 1;
  return v_sucursal;
end;
$$;

create or replace function public.mi_sucursal_id()
returns bigint language sql security definer set search_path = public stable as $$
  select coalesce(nullif(current_setting('app.sucursal_id', true), '')::bigint,
                  public.resolver_sucursal_activa(null));
$$;

create or replace function public.asignar_sucursal_operacion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.sucursal_id is null then
    new.sucursal_id := public.mi_sucursal_id();
  end if;
  if new.sucursal_id is null then
    select id into new.sucursal_id from sucursales
     where empresa_id = new.empresa_id and es_principal limit 1;
  end if;
  if not exists (select 1 from sucursales where id = new.sucursal_id and empresa_id = new.empresa_id) then
    raise exception 'La sucursal no pertenece a la empresa de la operación.';
  end if;
  return new;
end;
$$;

do $$ declare t text; begin
  foreach t in array array['entradas','salidas','cotizaciones','facturas','citas'] loop
    execute format('drop trigger if exists trg_05_asignar_sucursal on public.%I', t);
    execute format('create trigger trg_05_asignar_sucursal before insert on public.%I for each row execute function public.asignar_sucursal_operacion()', t);
  end loop;
end $$;

create or replace function public.inventario_sucursal_nuevo_producto()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into inventario_sucursal(sucursal_id, producto_id, cantidad, stock_minimo, estado)
  select id, new.id, 0, case when new.tipo = 'Producto' then new.stock_minimo else 0 end, new.estado
  from sucursales where empresa_id = new.empresa_id and estado = 'Activa'
  on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists trg_producto_crear_inventario_sucursales on public.productos;
create trigger trg_producto_crear_inventario_sucursales after insert on public.productos
for each row execute function public.inventario_sucursal_nuevo_producto();

create or replace function public.aplicar_movimiento_inventario_sucursal()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_delta integer; v_actual integer;
begin
  if exists (select 1 from productos where id = new.producto_id and tipo = 'Servicio') then return new; end if;
  v_delta := case when tg_table_name = 'entradas' then new.cantidad else -new.cantidad end;
  insert into inventario_sucursal(sucursal_id, producto_id, cantidad, stock_minimo)
  select new.sucursal_id, p.id, 0, p.stock_minimo from productos p where p.id = new.producto_id
  on conflict do nothing;
  select cantidad into v_actual from inventario_sucursal
   where sucursal_id = new.sucursal_id and producto_id = new.producto_id for update;
  if v_actual + v_delta < 0 then
    raise exception 'Inventario insuficiente en la sucursal seleccionada.';
  end if;
  update inventario_sucursal set cantidad = cantidad + v_delta, actualizado_en = now()
   where sucursal_id = new.sucursal_id and producto_id = new.producto_id;
  return new;
end;
$$;
drop trigger if exists trg_entradas_inventario_sucursal on public.entradas;
create trigger trg_entradas_inventario_sucursal after insert on public.entradas
for each row execute function public.aplicar_movimiento_inventario_sucursal();
drop trigger if exists trg_salidas_inventario_sucursal on public.salidas;
create trigger trg_salidas_inventario_sucursal after insert on public.salidas
for each row execute function public.aplicar_movimiento_inventario_sucursal();

create or replace function public.asignar_duenos_a_sucursal()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
  select id, new.id, false from empresa_miembros
   where empresa_id = new.empresa_id and rol = 'dueño' and estado = 'Activo'
  on conflict do nothing;
  insert into inventario_sucursal(sucursal_id, producto_id, cantidad, stock_minimo, estado)
  select new.id, id, 0, case when tipo = 'Producto' then stock_minimo else 0 end, estado
  from productos where empresa_id = new.empresa_id on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists trg_sucursal_asignar_duenos on public.sucursales;
create trigger trg_sucursal_asignar_duenos after insert on public.sucursales
for each row execute function public.asignar_duenos_a_sucursal();

create or replace function public.asignar_sucursal_principal_nuevo_miembro()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
  select new.id, id, true from sucursales where empresa_id=new.empresa_id and es_principal
  on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists trg_miembro_asignar_sucursal_principal on public.empresa_miembros;
create trigger trg_miembro_asignar_sucursal_principal after insert on public.empresa_miembros
for each row execute function public.asignar_sucursal_principal_nuevo_miembro();

create or replace function public.crear_sucursal_principal_empresa()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into sucursales(empresa_id,nombre,codigo,es_principal)
  values(new.id,'Sucursal Principal','PRINCIPAL',true)
  on conflict (empresa_id,codigo) do nothing;
  return new;
end;
$$;
drop trigger if exists trg_empresa_crear_sucursal_principal on public.empresas;
create trigger trg_empresa_crear_sucursal_principal after insert on public.empresas
for each row execute function public.crear_sucursal_principal_empresa();

alter table public.sucursales enable row level security;
alter table public.miembro_sucursales enable row level security;
alter table public.inventario_sucursal enable row level security;
alter table public.solicitudes_transferencia enable row level security;
alter table public.solicitud_transferencia_detalles enable row level security;

drop policy if exists sucursales_empresa on public.sucursales;
create policy sucursales_empresa on public.sucursales for all to authenticated
 using (public.tiene_permiso(empresa_id, 'productos.ver'))
 with check (public.tiene_permiso(empresa_id, 'empresa.editar'));
drop policy if exists miembro_sucursales_empresa on public.miembro_sucursales;
create policy miembro_sucursales_empresa on public.miembro_sucursales for all to authenticated
  using (exists (select 1 from empresa_miembros m where m.id = miembro_id and public.tiene_permiso(m.empresa_id, 'miembros.ver')))
  with check (exists (select 1 from empresa_miembros m where m.id = miembro_id and public.tiene_permiso(m.empresa_id, 'miembros.gestionar')));
drop policy if exists miembro_sucursales_propias on public.miembro_sucursales;
create policy miembro_sucursales_propias on public.miembro_sucursales for select to authenticated
  using (exists (select 1 from empresa_miembros m where m.id = miembro_id and m.usuario_id = auth.uid() and m.estado = 'Activo'));
drop policy if exists inventario_sucursal_empresa on public.inventario_sucursal;
create policy inventario_sucursal_empresa on public.inventario_sucursal for all to authenticated
 using (exists (select 1 from sucursales s where s.id = sucursal_id and public.tiene_permiso(s.empresa_id, 'productos.ver')))
 with check (exists (select 1 from sucursales s where s.id = sucursal_id and public.tiene_permiso(s.empresa_id, 'productos.ver')));
drop policy if exists transferencias_empresa on public.solicitudes_transferencia;
create policy transferencias_empresa on public.solicitudes_transferencia for all to authenticated
 using (public.tiene_permiso(empresa_id, 'productos.ver'))
 with check (public.tiene_permiso(empresa_id, 'productos.ver'));
drop policy if exists transferencia_detalles_empresa on public.solicitud_transferencia_detalles;
create policy transferencia_detalles_empresa on public.solicitud_transferencia_detalles for all to authenticated
 using (exists (select 1 from solicitudes_transferencia st where st.id = solicitud_id and public.tiene_permiso(st.empresa_id, 'productos.ver')))
 with check (exists (select 1 from solicitudes_transferencia st where st.id = solicitud_id and public.tiene_permiso(st.empresa_id, 'productos.ver')));

grant execute on function public.resolver_sucursal_activa(bigint) to authenticated;
grant execute on function public.mi_sucursal_id() to authenticated;

-- Mantiene el canal de reportes de solo lectura agregado por 004, pero limita
-- las operaciones y el inventario a la sucursal activa. Al ser SECURITY
-- DEFINER puede leer las tablas aunque el empleado solo tenga reportes.ver;
-- la comprobación inicial sigue siendo la frontera de autorización.
create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  return jsonb_build_object(
    'productos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.id)
      from (
        select p.*,
          coalesce(i.cantidad, 0)::int as cantidad_disponible,
          p.cantidad_disponible::int as cantidad_consolidada,
          greatest(
            coalesce(i.cantidad, 0) - coalesce((
              select sum(cd.cantidad)
              from cotizacion_detalles cd
              join cotizaciones c on c.id = cd.cotizacion_id
              where cd.producto_id = p.id
                and c.sucursal_id = v_sucursal_id
                and c.estado = 'Pendiente'
            ), 0),
            0
          )::int as stock_disponible
        from productos p
        left join inventario_sucursal i
          on i.producto_id = p.id and i.sucursal_id = v_sucursal_id
        where p.empresa_id = v_empresa_id
      ) x
    ), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(e order by e.id) from entradas e where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(s order by s.id) from salidas s where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(c order by c.id) from cotizaciones c where c.empresa_id = v_empresa_id and c.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'clientes', coalesce((select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id) from clientes c where c.empresa_id = v_empresa_id), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;

alter table public.empresas drop constraint if exists empresas_slug_no_reservado;
alter table public.empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));

;
insert into public.pymex_schema_migrations(version, checksum) values ('006_sucursales.sql', '067b0d639d32b872faa1bb2e0fe7fdacf4861a09efb9c4cd03ac918a759c1f6a');
commit;`},{nombre:"007_soporte_privacidad.sql",sql:`begin;
-- Soporte auditado del operador, exportaciones y solicitudes de privacidad.

create table if not exists public.soporte_accesos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  actor_usuario_id uuid not null references auth.users(id) on delete restrict,
  motivo text not null check (char_length(btrim(motivo)) between 10 and 500),
  duracion_horas integer not null check (duracion_horas between 1 and 72),
  estado text not null default 'Activo' check (estado in ('Activo','Cerrado')),
  expira_en timestamptz not null,
  cerrado_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists idx_soporte_empresa on public.soporte_accesos(empresa_id, creado_en desc);
create index if not exists idx_soporte_actor on public.soporte_accesos(actor_usuario_id, creado_en desc);

create table if not exists public.solicitudes_datos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  cliente_id bigint references public.clientes(id) on delete set null,
  tipo text not null check (tipo in ('Entrega','Corrección','Eliminación')),
  solicitante_nombre text not null check (char_length(btrim(solicitante_nombre)) between 2 and 160),
  solicitante_contacto text not null check (char_length(btrim(solicitante_contacto)) between 3 and 254),
  detalle text not null check (char_length(btrim(detalle)) between 10 and 1000),
  estado text not null default 'Recibida'
    check (estado in ('Recibida','En revisión','Completada','Rechazada')),
  resolucion text,
  creada_por uuid not null references auth.users(id) on delete restrict,
  resuelta_por uuid references auth.users(id) on delete restrict,
  resuelta_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists idx_solicitudes_datos_empresa on public.solicitudes_datos(empresa_id, creado_en desc);
create index if not exists idx_solicitudes_datos_cliente on public.solicitudes_datos(cliente_id);

create or replace function public.solicitud_datos_validar_cliente()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.cliente_id is not null and not exists (
    select 1 from clientes c where c.id=new.cliente_id and c.empresa_id=new.empresa_id
  ) then
    raise exception 'El cliente no pertenece a esta empresa.';
  end if;
  return new;
end;
$$;
drop trigger if exists solicitudes_datos_validar_cliente_trigger on public.solicitudes_datos;
create trigger solicitudes_datos_validar_cliente_trigger
before insert or update of empresa_id, cliente_id on public.solicitudes_datos
for each row execute function public.solicitud_datos_validar_cliente();

alter table public.soporte_accesos enable row level security;
alter table public.solicitudes_datos enable row level security;

drop policy if exists soporte_superadmin on public.soporte_accesos;
drop policy if exists soporte_superadmin_select on public.soporte_accesos;
drop policy if exists soporte_superadmin_insert on public.soporte_accesos;
drop policy if exists soporte_superadmin_update on public.soporte_accesos;
create policy soporte_superadmin_select on public.soporte_accesos
  for select to authenticated using (public.es_super_administrador());
create policy soporte_superadmin_insert on public.soporte_accesos
  for insert to authenticated
  with check (public.es_super_administrador() and actor_usuario_id = auth.uid());
create policy soporte_superadmin_update on public.soporte_accesos
  for update to authenticated
  using (public.es_super_administrador())
  with check (public.es_super_administrador());

drop policy if exists solicitudes_datos_partes on public.solicitudes_datos;
create policy solicitudes_datos_partes on public.solicitudes_datos
  for all to authenticated
  using (
    public.es_super_administrador()
    or exists (
      select 1 from empresa_miembros m
      where m.empresa_id = solicitudes_datos.empresa_id
        and m.usuario_id = auth.uid() and m.estado = 'Activo' and m.rol = 'dueño'
    )
  )
  with check (
    public.es_super_administrador()
    or exists (
      select 1 from empresa_miembros m
      where m.empresa_id = solicitudes_datos.empresa_id
        and m.usuario_id = auth.uid() and m.estado = 'Activo' and m.rol = 'dueño'
    )
  );

create or replace function public.exportar_datos_empresa(
  p_empresa_id bigint,
  p_cliente_id bigint default null,
  p_acceso_id bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_es_dueno boolean;
  v_soporte_valido boolean;
  v_empresa record;
begin
  select exists (
    select 1 from empresa_miembros m
    where m.empresa_id = p_empresa_id and m.usuario_id = auth.uid()
      and m.estado = 'Activo' and m.rol = 'dueño'
  ) into v_es_dueno;

  select exists (
    select 1 from soporte_accesos a
    where a.id = p_acceso_id and a.empresa_id = p_empresa_id
      and a.actor_usuario_id = auth.uid() and a.estado = 'Activo'
      and a.expira_en > now() and a.cerrado_en is null
  ) into v_soporte_valido;

  if not v_es_dueno and not v_soporte_valido then
    raise exception 'Abre una sesión auditada de soporte para acceder a estos datos.';
  end if;

  select * into v_empresa from empresas where id = p_empresa_id;
  if not found then raise exception 'La empresa no existe.'; end if;

  if p_cliente_id is not null then
    if not exists (select 1 from clientes where id = p_cliente_id and empresa_id = p_empresa_id) then
      raise exception 'El cliente no pertenece a esta empresa.';
    end if;
    return jsonb_build_object(
      'generado_en', now(),
      'alcance', 'cliente',
      'empresa', to_jsonb(v_empresa),
      'cliente', (select to_jsonb(c) from clientes c where c.id = p_cliente_id),
      'cotizaciones', coalesce((select jsonb_agg(to_jsonb(c) order by c.id) from cotizaciones c where c.empresa_id=p_empresa_id and c.cliente_id=p_cliente_id), '[]'::jsonb),
      'cotizacion_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from cotizacion_detalles d join cotizaciones c on c.id=d.cotizacion_id where c.empresa_id=p_empresa_id and c.cliente_id=p_cliente_id), '[]'::jsonb),
      'facturas', coalesce((select jsonb_agg(to_jsonb(f) order by f.id) from facturas f where f.empresa_id=p_empresa_id and f.cliente_id=p_cliente_id), '[]'::jsonb),
      'factura_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from factura_detalles d join facturas f on f.id=d.factura_id where f.empresa_id=p_empresa_id and f.cliente_id=p_cliente_id), '[]'::jsonb),
      'factura_pagos', coalesce((select jsonb_agg(to_jsonb(p) order by p.id) from factura_pagos p join facturas f on f.id=p.factura_id where f.empresa_id=p_empresa_id and f.cliente_id=p_cliente_id), '[]'::jsonb),
      'citas', coalesce((select jsonb_agg(to_jsonb(c) order by c.id) from citas c where c.empresa_id=p_empresa_id and c.cliente_id=p_cliente_id), '[]'::jsonb)
    );
  end if;

  return jsonb_build_object(
    'generado_en', now(),
    'alcance', 'empresa_completa',
    'empresa', to_jsonb(v_empresa),
    'sucursales', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from sucursales x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'miembros', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from empresa_miembros x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'productos', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from productos x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'proveedores', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from proveedores x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'clientes', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from clientes x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from entradas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from salidas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from cotizaciones x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'cotizacion_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from cotizacion_detalles d join cotizaciones c on c.id=d.cotizacion_id where c.empresa_id=p_empresa_id), '[]'::jsonb),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from facturas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'factura_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from factura_detalles d join facturas f on f.id=d.factura_id where f.empresa_id=p_empresa_id), '[]'::jsonb),
    'factura_pagos', coalesce((select jsonb_agg(to_jsonb(p) order by p.id) from factura_pagos p join facturas f on f.id=p.factura_id where f.empresa_id=p_empresa_id), '[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from citas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'inventario_sucursal', coalesce((select jsonb_agg(to_jsonb(i) order by i.sucursal_id,i.producto_id) from inventario_sucursal i join sucursales s on s.id=i.sucursal_id where s.empresa_id=p_empresa_id), '[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from solicitudes_transferencia x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'transferencia_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from solicitud_transferencia_detalles d join solicitudes_transferencia t on t.id=d.solicitud_id where t.empresa_id=p_empresa_id), '[]'::jsonb),
    'solicitudes_datos', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from solicitudes_datos x where x.empresa_id=p_empresa_id), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.exportar_datos_empresa(bigint,bigint,bigint) from public;
grant execute on function public.exportar_datos_empresa(bigint,bigint,bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('007_soporte_privacidad.sql', '6df22dc99a13e7671d4fb7f7d2239dcaf89d8c5efc51cc7c7ccdd053af0e9d56');
commit;`},{nombre:"008_password_temporal.sql",sql:`begin;
-- Las contraseñas creadas o restauradas por soporte son temporales.
-- El usuario debe reemplazarlas antes de acceder a cualquier dato operativo.

alter table auth.users
  add column if not exists must_change_password boolean not null default false;

comment on column auth.users.must_change_password is
  'True cuando soporte creó/restauró la contraseña y el usuario aún no la reemplazó.';

;
insert into public.pymex_schema_migrations(version, checksum) values ('008_password_temporal.sql', 'e912b6b9ae5a3e74974efa2b48591ad67aa7b6baa4699cc966593c46205924dd');
commit;`},{nombre:"009_consistencia_sucursales.sql",sql:`begin;
-- Coherencia operativa de la red de sucursales.

-- El flujo HTTP nunca produjo estos estados intermedios. Normalizamos las
-- filas históricas antes de reducir el contrato a los estados reales.
update public.solicitudes_transferencia set estado = 'Aprobada' where estado = 'Preparando';
update public.solicitudes_transferencia set estado = 'Completada' where estado = 'Recibida';
alter table public.solicitudes_transferencia drop constraint if exists solicitudes_transferencia_estado_check;
alter table public.solicitudes_transferencia
  add constraint solicitudes_transferencia_estado_check
  check (estado in ('Solicitada','Aprobada','Aprobada parcialmente','Rechazada','En tránsito','Completada','Cancelada'));

-- Un dueño activo debe poder trabajar en toda sucursal activa, incluso si fue
-- promovido después de que esas sucursales ya existían.
insert into public.miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
select m.id, s.id, false
from public.empresa_miembros m
join public.sucursales s on s.empresa_id = m.empresa_id and s.estado = 'Activa'
where m.rol = 'dueño' and m.estado = 'Activo'
on conflict do nothing;

create or replace function public.sincronizar_sucursales_dueno()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.rol = 'dueño' and new.estado = 'Activo'
     and (old.rol is distinct from new.rol or old.estado is distinct from new.estado) then
    insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
    select new.id, s.id, false
      from sucursales s
     where s.empresa_id = new.empresa_id and s.estado = 'Activa'
    on conflict do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_miembro_sincronizar_sucursales_dueno on public.empresa_miembros;
create trigger trg_miembro_sincronizar_sucursales_dueno
after update of rol, estado on public.empresa_miembros
for each row execute function public.sincronizar_sucursales_dueno();

-- Las transferencias dejan de heredar implícitamente productos.ver. Se separa
-- solicitar/cancelar de gestionar el despacho y la recepción.
drop policy if exists transferencias_empresa on public.solicitudes_transferencia;
drop policy if exists transferencias_lectura on public.solicitudes_transferencia;
drop policy if exists transferencias_creacion on public.solicitudes_transferencia;
drop policy if exists transferencias_actualizacion on public.solicitudes_transferencia;
create policy transferencias_lectura on public.solicitudes_transferencia for select to authenticated
  using (public.tiene_permiso(empresa_id, 'transferencias.solicitar')
      or public.tiene_permiso(empresa_id, 'transferencias.gestionar'));
create policy transferencias_creacion on public.solicitudes_transferencia for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'transferencias.solicitar'));
create policy transferencias_actualizacion on public.solicitudes_transferencia for update to authenticated
  using (public.tiene_permiso(empresa_id, 'transferencias.solicitar')
      or public.tiene_permiso(empresa_id, 'transferencias.gestionar'))
  with check (public.tiene_permiso(empresa_id, 'transferencias.solicitar')
      or public.tiene_permiso(empresa_id, 'transferencias.gestionar'));

drop policy if exists transferencia_detalles_empresa on public.solicitud_transferencia_detalles;
drop policy if exists transferencia_detalles_lectura on public.solicitud_transferencia_detalles;
drop policy if exists transferencia_detalles_creacion on public.solicitud_transferencia_detalles;
drop policy if exists transferencia_detalles_actualizacion on public.solicitud_transferencia_detalles;
create policy transferencia_detalles_lectura on public.solicitud_transferencia_detalles for select to authenticated
  using (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and (public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
        or public.tiene_permiso(st.empresa_id, 'transferencias.gestionar'))
  ));
create policy transferencia_detalles_creacion on public.solicitud_transferencia_detalles for insert to authenticated
  with check (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
  ));
create policy transferencia_detalles_actualizacion on public.solicitud_transferencia_detalles for update to authenticated
  using (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and public.tiene_permiso(st.empresa_id, 'transferencias.gestionar')
  ))
  with check (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and public.tiene_permiso(st.empresa_id, 'transferencias.gestionar')
  ));

;
insert into public.pymex_schema_migrations(version, checksum) values ('009_consistencia_sucursales.sql', '10ae2540ba31a2bae3d504c2a8a620fa0519d301cc02a902cdb8f2ced2a9c32f');
commit;`},{nombre:"009_editar_cotizacion.sql",sql:`begin;
-- Permite modificar una cotización en estado Pendiente: cliente, fecha,
-- observaciones y líneas de detalle. Rechaza si el estado no es Pendiente.
-- No crea ni elimina clientes — el servidor resuelve el cliente_id antes
-- de llamar esta función.
--
-- Alineada con el resto de RPCs multi-sucursal:
--   * Solo la sucursal activa del caller puede editar (mismo patrón que
--     cambiar_estado_cotizacion / crear_factura_desde_cotizacion en 021).
--   * Cada precio se valida contra el piso de costo promedio ponderado
--     acumulado hasta p_fecha y el tope de precio_venta del producto — misma
--     fórmula que validarPreciosVenta (server) y precio_sugerido_cotizacion.
--   * Los servicios (tipo = 'Servicio') tienen costo 0 → sin piso efectivo.

create or replace function public.editar_cotizacion(
  p_id             bigint,
  p_cliente_id     bigint,
  p_fecha          date,
  p_observaciones  text,
  p_items          jsonb   -- [{producto_id, cantidad, precio_unitario_historico}]
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_sucursal_id bigint;
  v_estado      text;
  v_subtotal    numeric(12,2);
  v_distintas   int;
  v_propios     int;
  v_item        jsonb;
  v_producto    record;
  v_cantidad    int;
  v_precio      numeric(12,2);
  v_costo       numeric(12,2);
  v_precio_lista numeric(12,2);
begin
  select empresa_id, sucursal_id, estado
    into v_empresa_id, v_sucursal_id, v_estado
    from cotizaciones where id = p_id for update;
  if not found then
    raise exception 'Cotización no encontrada.';
  end if;
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La cotización no pertenece a la sucursal activa.';
  end if;
  if v_estado <> 'Pendiente' then
    raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  if exists (select 1 from (
    select (it->>'producto_id')::bigint id, count(*) c
      from jsonb_array_elements(p_items) it group by 1
    ) x where c > 1
  ) then
    raise exception 'Cada producto o servicio debe aparecer una sola vez.';
  end if;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
    from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) req
    join productos p on p.id = req.id and p.empresa_id = v_empresa_id and p.estado = 'Activo';
  if v_propios <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if p_cliente_id is not null then
    if not exists (select 1 from clientes where id = p_cliente_id and empresa_id = v_empresa_id) then
      raise exception 'El cliente seleccionado no pertenece a esta empresa.';
    end if;
  end if;

  -- Piso de costo + tope de precio de lista, item por item. Misma fórmula
  -- que validarPreciosVenta (server) y precio_sugerido_cotizacion (021).
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_cantidad := (v_item->>'cantidad')::int;
    select id, nombre, tipo, round(precio_venta, 2) as precio_venta
      into v_producto from productos where id = (v_item->>'producto_id')::bigint;
    v_precio_lista := v_producto.precio_venta;
    select case when v_producto.tipo = 'Servicio' then 0 else coalesce(round(
      sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0), 2
    ), 0) end into v_costo
      from entradas e
      where e.producto_id = v_producto.id and e.sucursal_id = v_sucursal_id
        and e.fecha <= p_fecha
        and lower(coalesce(e.observaciones, '')) not like 'entrada compensatoria%';
    v_costo := coalesce(v_costo, 0);
    if v_precio_lista < v_costo then
      raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
        v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
    end if;
    v_precio := round((v_item->>'precio_unitario_historico')::numeric, 2);
    if not (v_precio >= 0) then
      raise exception 'El precio de % no es válido.', v_producto.nombre;
    end if;
    if v_precio < v_costo then
      raise exception 'El precio de % no puede ser menor que su costo (%).',
        v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
    end if;
    if v_precio > v_precio_lista then
      raise exception 'El precio de % no puede superar su precio de venta (%).',
        v_producto.nombre, to_char(v_precio_lista, 'FM999999999990.00');
    end if;
  end loop;

  delete from cotizacion_detalles where cotizacion_id = p_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select p_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         round((it->>'precio_unitario_historico')::numeric, 2),
         round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(p_items) it;

  select coalesce(sum(subtotal_linea), 0) into v_subtotal
    from cotizacion_detalles where cotizacion_id = p_id;

  update cotizaciones set
    cliente_id    = coalesce(p_cliente_id, cliente_id),
    fecha         = p_fecha,
    observaciones = nullif(btrim(coalesce(p_observaciones, '')), ''),
    subtotal      = v_subtotal,
    total         = v_subtotal
  where id = p_id;
end;
$$;

revoke all on function public.editar_cotizacion(bigint, bigint, date, text, jsonb) from public;
grant execute on function public.editar_cotizacion(bigint, bigint, date, text, jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('009_editar_cotizacion.sql', 'e560b7accb064984bdc09771faa64a5ae62b44a62c084d23ad8db8d7e0c77ecf');
commit;`},{nombre:"010_borradores_transferencias.sql",sql:`begin;
-- Solicitudes de mercancía editables antes de enviarlas a la sucursal origen.

alter table public.solicitudes_transferencia
  drop constraint if exists solicitudes_transferencia_estado_check;
alter table public.solicitudes_transferencia
  add constraint solicitudes_transferencia_estado_check
  check (estado in ('Borrador','Solicitada','Aprobada','Aprobada parcialmente','Rechazada','En tránsito','Completada','Cancelada'));

-- El creador puede reemplazar los renglones de su propio borrador. Una vez
-- enviado, los detalles vuelven a ser inmutables para quien solicita.
drop policy if exists transferencia_detalles_edicion_borrador on public.solicitud_transferencia_detalles;
create policy transferencia_detalles_edicion_borrador
on public.solicitud_transferencia_detalles for all to authenticated
using (exists (
  select 1
    from solicitudes_transferencia st
   where st.id = solicitud_id
     and st.estado = 'Borrador'
     and st.solicitada_por = auth.uid()
     and public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
))
with check (exists (
  select 1
    from solicitudes_transferencia st
   where st.id = solicitud_id
     and st.estado = 'Borrador'
     and st.solicitada_por = auth.uid()
     and public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
));

;
insert into public.pymex_schema_migrations(version, checksum) values ('010_borradores_transferencias.sql', '020edfb2e32155f986fb0d675b68ee58c6ef40c2633c9c7d9726825ac7136567');
commit;`},{nombre:"011_acceso_coherente_sucursales.sql",sql:`begin;
-- Alinea el acceso de Sucursales con las funciones disponibles en la vista.
-- Los permisos de transferencia pueden consultar el catálogo, las sucursales
-- y sus existencias sin otorgar permisos de edición del inventario.

drop policy if exists sucursales_lectura_funcional on public.sucursales;
create policy sucursales_lectura_funcional on public.sucursales for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'transferencias.solicitar')
    or public.tiene_permiso(empresa_id, 'transferencias.gestionar')
    or public.tiene_permiso(empresa_id, 'miembros.gestionar')
    or public.tiene_permiso(empresa_id, 'empresa.editar')
  );

-- La política histórica permitía insertar con empresa.editar, pero para
-- actualizar también exigía implícitamente productos.ver en USING.
drop policy if exists sucursales_actualizacion_empresa on public.sucursales;
create policy sucursales_actualizacion_empresa on public.sucursales for update to authenticated
  using (public.tiene_permiso(empresa_id, 'empresa.editar'))
  with check (public.tiene_permiso(empresa_id, 'empresa.editar'));

drop policy if exists productos_lectura_transferencias on public.productos;
create policy productos_lectura_transferencias on public.productos for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'transferencias.solicitar')
    or public.tiene_permiso(empresa_id, 'transferencias.gestionar')
  );

drop policy if exists inventario_sucursal_lectura_transferencias on public.inventario_sucursal;
create policy inventario_sucursal_lectura_transferencias on public.inventario_sucursal for select to authenticated
  using (exists (
    select 1
      from public.sucursales s
     where s.id = sucursal_id
       and (
         public.tiene_permiso(s.empresa_id, 'transferencias.solicitar')
         or public.tiene_permiso(s.empresa_id, 'transferencias.gestionar')
       )
  ));

;
insert into public.pymex_schema_migrations(version, checksum) values ('011_acceso_coherente_sucursales.sql', '2715730179383dd4d93475f3242b52e0ad980d305b80562addfe8d27ebde863e');
commit;`},{nombre:"012_catalogo_publico_sucursal.sql",sql:`begin;
-- Corrige la creación de cotizaciones desde la vitrina pública y alinea su
-- disponibilidad con la sucursal principal de la empresa.

create or replace function public.stock_disponible_por_producto_publico(p_empresa_id bigint)
returns table(producto_id bigint, reservado bigint, disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  with principal as (
    select s.id
      from sucursales s
     where s.empresa_id = p_empresa_id
       and s.es_principal
       and s.estado = 'Activa'
     limit 1
  ), reservas_cotizaciones as (
    select cd.producto_id, sum(cd.cantidad)::bigint as cantidad
      from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      join principal sp on sp.id = c.sucursal_id
     where c.estado = 'Pendiente'
     group by cd.producto_id
  ), reservas_transferencias as (
    select d.producto_id, sum(d.cantidad_aprobada)::bigint as cantidad
      from solicitud_transferencia_detalles d
      join solicitudes_transferencia st on st.id = d.solicitud_id
      join principal sp on sp.id = st.sucursal_origen_id
     where st.estado in ('Aprobada', 'Aprobada parcialmente')
     group by d.producto_id
  )
  select p.id,
         case when p.tipo = 'Servicio' then 0
              else coalesce(rc.cantidad, 0) + coalesce(rt.cantidad, 0)
          end::bigint as reservado,
         case when p.tipo = 'Servicio' then 0
              else greatest(
                coalesce(i.cantidad, 0) - coalesce(rc.cantidad, 0) - coalesce(rt.cantidad, 0),
                0
              )
          end::bigint as disponible
    from productos p
    left join principal sp on true
    left join inventario_sucursal i on i.sucursal_id = sp.id and i.producto_id = p.id
    left join reservas_cotizaciones rc on rc.producto_id = p.id
    left join reservas_transferencias rt on rt.producto_id = p.id
   where p.empresa_id = p_empresa_id
     and p.estado = 'Activo'
     and exists (
       select 1 from empresas e
        where e.id = p_empresa_id and e.estado = 'Activa'
     );
$$;

revoke all on function public.stock_disponible_por_producto_publico(bigint) from public;
grant execute on function public.stock_disponible_por_producto_publico(bigint) to anon, authenticated;

create or replace function public.crear_cotizacion_publica(
  p_empresa_id        bigint,
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id   bigint;
  v_sucursal_id  bigint;
  v_anio         text;
  v_cliente_id   bigint;
  v_cot_id       bigint;
  v_numero       text;
  v_next         int;
  v_subtotal     numeric(12,2);
  v_distintas    int;
  v_activas      int;
begin
  select e.id into v_empresa_id
    from empresas e
   where e.id = p_empresa_id and e.estado = 'Activa';
  if v_empresa_id is null then
    raise exception 'Esta tienda no está disponible.';
  end if;

  select s.id into v_sucursal_id
    from sucursales s
   where s.empresa_id = v_empresa_id
     and s.es_principal
     and s.estado = 'Activa'
   limit 1;
  if v_sucursal_id is null then
    raise exception 'Esta tienda no tiene una sucursal principal disponible.';
  end if;

  if coalesce(btrim(p_cliente_nombre), '') = ''
     or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) it
     where (it->>'cantidad')::int <= 0
  ) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  -- El bloqueo por producto serializa dos cotizaciones públicas concurrentes;
  -- el bloqueo del inventario protege la disponibilidad física de la sucursal.
  perform 1
    from productos p
   where p.id in (
     select distinct (it->>'producto_id')::bigint
       from jsonb_array_elements(p_items) it
   )
   order by p.id
   for update;

  perform 1
    from inventario_sucursal i
   where i.sucursal_id = v_sucursal_id
     and i.producto_id in (
       select distinct (it->>'producto_id')::bigint
         from jsonb_array_elements(p_items) it
     )
   order by i.producto_id
   for update;

  v_distintas := (
    select count(distinct (it->>'producto_id')::bigint)
      from jsonb_array_elements(p_items) it
  );
  select count(*) into v_activas
    from (
      select distinct (it->>'producto_id')::bigint as producto_id
        from jsonb_array_elements(p_items) it
    ) req
    join productos p on p.id = req.producto_id
                    and p.estado = 'Activo'
                    and p.empresa_id = v_empresa_id;
  if v_activas <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if exists (
    select 1
      from (
        select (it->>'producto_id')::bigint as producto_id,
               sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it
         group by 1
      ) req
      join productos p on p.id = req.producto_id and p.tipo = 'Producto'
      left join inventario_sucursal i
        on i.sucursal_id = v_sucursal_id and i.producto_id = req.producto_id
     where req.pedido > coalesce(i.cantidad, 0)
       - coalesce((
           select sum(cd.cantidad)
             from cotizacion_detalles cd
             join cotizaciones c on c.id = cd.cotizacion_id
            where cd.producto_id = req.producto_id
              and c.sucursal_id = v_sucursal_id
              and c.estado = 'Pendiente'
         ), 0)
       - coalesce((
           select sum(d.cantidad_aprobada)
             from solicitud_transferencia_detalles d
             join solicitudes_transferencia st on st.id = d.solicitud_id
            where d.producto_id = req.producto_id
              and st.sucursal_origen_id = v_sucursal_id
              and st.estado in ('Aprobada', 'Aprobada parcialmente')
         ), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  -- En una solicitud anónima no existe mi_empresa_id(); ambos valores deben
  -- quedar explícitos para no depender de los triggers de una sesión interna.
  insert into clientes (empresa_id, nombre, telefono)
  values (v_empresa_id, btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext(
    'cotizacion_numero:' || v_empresa_id::text || ':' || v_anio
  ));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next
    from cotizaciones
   where empresa_id = v_empresa_id
     and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  select coalesce(sum(
           (it->>'cantidad')::int
           * round(p.precio_venta * (case
               when (it->>'cantidad')::int >= 24 then 0.85
               when (it->>'cantidad')::int >= 12 then 0.90
               when (it->>'cantidad')::int >= 6  then 0.95
               else 1 end), 2)
         ), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  insert into cotizaciones (
    empresa_id, sucursal_id, numero_cotizacion, fecha, cliente_id,
    subtotal, total, observaciones, estado
  ) values (
    v_empresa_id, v_sucursal_id, v_numero, p_fecha, v_cliente_id,
    v_subtotal, v_subtotal,
    nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente'
  )
  returning id into v_cot_id;

  insert into cotizacion_detalles (
    cotizacion_id, producto_id, cantidad,
    precio_unitario_historico, subtotal_linea
  )
  select v_cot_id,
         p.id,
         (it->>'cantidad')::int,
         round(p.precio_venta * (case
           when (it->>'cantidad')::int >= 24 then 0.85
           when (it->>'cantidad')::int >= 12 then 0.90
           when (it->>'cantidad')::int >= 6  then 0.95
           else 1 end), 2),
         (it->>'cantidad')::int * round(p.precio_venta * (case
           when (it->>'cantidad')::int >= 24 then 0.85
           when (it->>'cantidad')::int >= 12 then 0.90
           when (it->>'cantidad')::int >= 6  then 0.95
           else 1 end), 2)
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  return v_numero;
end;
$$;

revoke all on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) to anon, authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('012_catalogo_publico_sucursal.sql', '3aef66217d72155b6b4f39c53d355dc2efcaf7a28df7f63c20add1d8a6ec1289');
commit;`},{nombre:"013_resumen_financiero_mensual.sql",sql:`begin;
-- Resumen financiero operativo por mes y sucursal activa.
-- No representa utilidad fiscal: compara ventas facturadas con compras de inventario.

create or replace function public.datos_financieros_mensuales(p_mes date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_inicio date;
  v_fin date;
  v_inicio_anterior date;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;

  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  v_inicio := date_trunc('month', p_mes)::date;
  v_fin := (v_inicio + interval '1 month')::date;
  v_inicio_anterior := (v_inicio - interval '1 month')::date;

  return jsonb_build_object(
    'periodo', to_char(v_inicio, 'YYYY-MM'),
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre) from sucursales s where s.id = v_sucursal_id),
    'facturas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select f.*, c.nombre as cliente,
          coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'), 0) as pagado,
          case when f.estado='Emitida' then greatest(f.total - coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'), 0), 0) else 0 end as saldo_pendiente
        from facturas f left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id
          and f.fecha >= v_inicio and f.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'pagos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select p.*, f.numero_factura, c.nombre as cliente
        from factura_pagos p
        join facturas f on f.id=p.factura_id
        left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id
          and p.estado='Activo' and p.fecha >= v_inicio and p.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'entradas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select e.*, p.codigo as producto_codigo, p.nombre as producto,
          e.cantidad * e.precio_compra_historico as costo_total
        from entradas e join productos p on p.id=e.producto_id
        where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id
          and e.fecha >= v_inicio and e.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'salidas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select s.*, p.codigo as producto_codigo, p.nombre as producto
        from salidas s join productos p on p.id=s.producto_id
        where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id
          and s.fecha >= v_inicio and s.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas', coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha >= v_inicio_anterior and f.fecha < v_inicio), 0),
      'compras', coalesce((select sum(e.cantidad * e.precio_compra_historico) from entradas e where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha >= v_inicio_anterior and e.fecha < v_inicio), 0)
    )
  );
end;
$$;

revoke all on function public.datos_financieros_mensuales(date) from public;
grant execute on function public.datos_financieros_mensuales(date) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('013_resumen_financiero_mensual.sql', 'bb3049c516f54ee8e915541c0dc26e55ebb9ac6a430720c397e898e1f2527b21');
commit;`},{nombre:"014_operacion_seguimiento_y_consistencia.sql",sql:`begin;
-- Consistencia de inventario, seguimiento de cobros y agenda operativa.

-- La existencia consolidada es la suma de las sucursales. Repara cualquier
-- diferencia histórica (incluida la detectada antes de esta migración).
update public.productos p
set cantidad_disponible = coalesce((
  select sum(i.cantidad)::int
  from public.inventario_sucursal i
  where i.producto_id = p.id
), 0),
actualizado_en = now()
where p.tipo <> 'Servicio'
  and p.cantidad_disponible <> coalesce((
    select sum(i.cantidad)::int
    from public.inventario_sucursal i
    where i.producto_id = p.id
  ), 0);

update public.productos
set cantidad_disponible = 0, actualizado_en = now()
where tipo = 'Servicio' and cantidad_disponible <> 0;

-- Condiciones de crédito de una factura. El NULL conserva el significado de
-- "sin vencimiento pactado" para documentos históricos.
alter table public.facturas
  add column if not exists fecha_vencimiento date,
  add column if not exists condiciones_pago text;

create index if not exists idx_facturas_sucursal_fecha_desc
  on public.facturas(sucursal_id, fecha desc, id desc);
create index if not exists idx_facturas_sucursal_vencimiento
  on public.facturas(sucursal_id, fecha_vencimiento)
  where estado = 'Emitida' and fecha_vencimiento is not null;
create index if not exists idx_cotizaciones_sucursal_fecha_desc
  on public.cotizaciones(sucursal_id, fecha desc, id desc);

-- Recurso/responsable permite distinguir agendas. Dos citas activas para el
-- mismo recurso no pueden cruzarse, pero sí pueden coincidir recursos distintos.
alter table public.citas
  add column if not exists responsable text not null default 'Agenda general',
  add column if not exists recordatorio_minutos integer not null default 60;

alter table public.citas drop constraint if exists citas_recordatorio_valido;
alter table public.citas add constraint citas_recordatorio_valido
  check (recordatorio_minutos between 0 and 10080);

create index if not exists idx_citas_sucursal_recurso_horario
  on public.citas(sucursal_id, fecha, lower(responsable), hora_inicio, hora_fin);

create or replace function public.citas_evitar_solapamiento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.responsable := coalesce(nullif(btrim(new.responsable), ''), 'Agenda general');
  if new.estado <> 'Cancelada' and exists (
    select 1
    from public.citas c
    where c.sucursal_id = new.sucursal_id
      and c.fecha = new.fecha
      and lower(btrim(c.responsable)) = lower(btrim(new.responsable))
      and c.estado <> 'Cancelada'
      and c.id <> coalesce(new.id, 0)
      and new.hora_inicio < c.hora_fin
      and new.hora_fin > c.hora_inicio
  ) then
    raise exception 'El responsable o recurso ya tiene otra cita en ese horario.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_20_citas_evitar_solapamiento on public.citas;
create trigger trg_20_citas_evitar_solapamiento
  before insert or update on public.citas
  for each row execute function public.citas_evitar_solapamiento();


;
insert into public.pymex_schema_migrations(version, checksum) values ('014_operacion_seguimiento_y_consistencia.sql', '80356538ea71bc3af65abef564dcb7893024a16b87593381302921aa7f25f6c1');
commit;`},{nombre:"015_gastos_y_utilidad_operativa.sql",sql:`begin;
-- Gastos operativos y utilidad sin impuestos.
-- El costo de venta usa el promedio ponderado acumulado de las entradas del
-- producto en la sucursal hasta la fecha de cada salida por Venta.

create table if not exists public.gastos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete restrict,
  fecha date not null,
  categoria text not null check (categoria in ('Nómina','Alquiler','Servicios','Transporte','Mantenimiento','Mercadeo','Suministros','Comisiones','Otros')),
  concepto text not null check (char_length(btrim(concepto)) between 3 and 160),
  monto numeric(14,2) not null check (monto > 0),
  metodo_pago text not null default 'Otro' check (metodo_pago in ('Efectivo','Transferencia','Tarjeta','Cheque','Otro')),
  observaciones text,
  estado text not null default 'Activo' check (estado in ('Activo','Anulado')),
  registrado_por uuid not null references auth.users(id) on delete restrict,
  anulado_por uuid references auth.users(id) on delete restrict,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists idx_gastos_sucursal_fecha
  on public.gastos(sucursal_id, fecha desc, id desc);
create index if not exists idx_entradas_sucursal_producto_fecha
  on public.entradas(sucursal_id, producto_id, fecha, id);

create or replace function public.gastos_asignar_contexto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.empresa_id := public.mi_empresa_id();
  new.sucursal_id := public.mi_sucursal_id();
  new.registrado_por := auth.uid();
  new.concepto := btrim(new.concepto);
  new.observaciones := nullif(btrim(new.observaciones), '');
  if new.empresa_id is null or new.sucursal_id is null or new.registrado_por is null then
    raise exception 'No hay una empresa y sucursal activas.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_gastos_asignar_contexto on public.gastos;
create trigger trg_00_gastos_asignar_contexto
  before insert on public.gastos
  for each row execute function public.gastos_asignar_contexto();

alter table public.gastos enable row level security;
drop policy if exists gastos_select on public.gastos;
create policy gastos_select on public.gastos for select to authenticated
  using (public.tiene_permiso(empresa_id, 'gastos.ver'));
drop policy if exists gastos_insert on public.gastos;
create policy gastos_insert on public.gastos for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'gastos.crear'));
drop policy if exists gastos_update on public.gastos;
create policy gastos_update on public.gastos for update to authenticated
  using (public.tiene_permiso(empresa_id, 'gastos.anular'))
  with check (public.tiene_permiso(empresa_id, 'gastos.anular'));

grant select, insert, update on public.gastos to authenticated;
grant usage, select on sequence public.gastos_id_seq to authenticated;

create or replace function public.datos_financieros_mensuales(p_mes date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_inicio date;
  v_fin date;
  v_inicio_anterior date;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;

  v_inicio := date_trunc('month', p_mes)::date;
  v_fin := (v_inicio + interval '1 month')::date;
  v_inicio_anterior := (v_inicio - interval '1 month')::date;

  return jsonb_build_object(
    'periodo', to_char(v_inicio, 'YYYY-MM'),
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre) from sucursales s where s.id=v_sucursal_id),
    'facturas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select f.*,c.nombre cliente,
          coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0) pagado,
          case when f.estado='Emitida' then greatest(f.total-coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0),0) else 0 end saldo_pendiente
        from facturas f left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.fecha>=v_inicio and f.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'pagos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select p.*,f.numero_factura,c.nombre cliente from factura_pagos p
        join facturas f on f.id=p.factura_id left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and p.estado='Activo' and p.fecha>=v_inicio and p.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'entradas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select e.*,p.codigo producto_codigo,p.nombre producto,e.cantidad*e.precio_compra_historico costo_total
        from entradas e join productos p on p.id=e.producto_id
        where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=v_inicio and e.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'salidas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select s.*,p.codigo producto_codigo,p.nombre producto,
          case when s.motivo='Venta' then round(s.cantidad*coalesce((
            select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0)
            from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and e.fecha<=s.fecha
              and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'
          ),0),2) else 0 end costo_venta
        from salidas s join productos p on p.id=s.producto_id
        where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.fecha>=v_inicio and s.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'gastos', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.fecha,g.id) from gastos g
      where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.fecha>=v_inicio and g.fecha<v_fin
    ),'[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas',coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha>=v_inicio_anterior and f.fecha<v_inicio),0),
      'compras',coalesce((select sum(e.cantidad*e.precio_compra_historico) from entradas e where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=v_inicio_anterior and e.fecha<v_inicio and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),
      'costo_ventas',coalesce((select sum(round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and e.fecha<=s.fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2)) from salidas s where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.motivo='Venta' and s.fecha>=v_inicio_anterior and s.fecha<v_inicio),0),
      'gastos',coalesce((select sum(g.monto) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.estado='Activo' and g.fecha>=v_inicio_anterior and g.fecha<v_inicio),0)
    )
  );
end;
$$;

revoke all on function public.datos_financieros_mensuales(date) from public;
grant execute on function public.datos_financieros_mensuales(date) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('015_gastos_y_utilidad_operativa.sql', '51b779f3ea87fed538033e9936bd09cb6ea13fca3cdd07ecfcdc84c5f1d1b4c9');
commit;`},{nombre:"016_reporte_actividad_por_periodo.sql",sql:`begin;
-- Informe automático de actividad por rango personalizado y sucursal.

-- Los productos históricos no tenían fecha de creación. Se conserva NULL para
-- ellos y se empieza a registrar el dato desde esta migración, sin atribuirlos
-- incorrectamente al mes de despliegue.
alter table public.productos add column if not exists creado_en timestamptz;
alter table public.productos alter column creado_en set default now();

create or replace function public.datos_actividad_periodo(p_desde date, p_hasta date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_fin date;
  v_inicio_anterior date;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then raise exception 'No autorizado.'; end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta-p_desde > 365 then
    raise exception 'El período debe contener entre 1 y 366 días.';
  end if;
  v_fin := p_hasta + 1;
  v_inicio_anterior := p_desde - (p_hasta-p_desde+1);

  return jsonb_build_object(
    'periodo', p_desde::text || '_' || p_hasta::text,
    'desde', p_desde,
    'hasta', p_hasta,
    'sucursal', (select jsonb_build_object('id',s.id,'nombre',s.nombre) from sucursales s where s.id=v_sucursal_id),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select f.*,c.nombre cliente,
        coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0) pagado,
        case when f.estado='Emitida' then greatest(f.total-coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0),0) else 0 end saldo_pendiente
      from facturas f left join clientes c on c.id=f.cliente_id
      where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.fecha>=p_desde and f.fecha<v_fin
    ) x),'[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select p.*,f.numero_factura,c.nombre cliente from factura_pagos p join facturas f on f.id=p.factura_id left join clientes c on c.id=f.cliente_id
      where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and p.estado='Activo' and p.fecha>=p_desde and p.fecha<v_fin
    ) x),'[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select e.*,p.codigo producto_codigo,p.nombre producto,e.cantidad*e.precio_compra_historico costo_total
      from entradas e join productos p on p.id=e.producto_id
      where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=p_desde and e.fecha<v_fin
    ) x),'[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select s.*,p.codigo producto_codigo,p.nombre producto,
        case when s.motivo='Venta' then round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and e.fecha<=s.fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2) else 0 end costo_venta
      from salidas s join productos p on p.id=s.producto_id
      where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.fecha>=p_desde and s.fecha<v_fin
    ) x),'[]'::jsonb),
    'gastos', coalesce((select jsonb_agg(to_jsonb(g) order by g.fecha,g.id) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.fecha>=p_desde and g.fecha<v_fin),'[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select c.*,cl.nombre cliente from cotizaciones c left join clientes cl on cl.id=c.cliente_id
      where c.empresa_id=v_empresa_id and c.sucursal_id=v_sucursal_id and c.fecha>=p_desde and c.fecha<v_fin
    ) x),'[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.hora_inicio,x.id) from (
      select c.*,cl.nombre cliente,p.nombre servicio from citas c left join clientes cl on cl.id=c.cliente_id left join productos p on p.id=c.producto_id
      where c.empresa_id=v_empresa_id and c.sucursal_id=v_sucursal_id and c.fecha>=p_desde and c.fecha<v_fin
    ) x),'[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en,x.id) from (
      select t.*,ss.nombre sucursal_solicitante,so.nombre sucursal_origen,
        (select jsonb_agg(jsonb_build_object('producto',p.nombre,'cantidad_solicitada',d.cantidad_solicitada,'cantidad_aprobada',d.cantidad_aprobada) order by d.id) from solicitud_transferencia_detalles d join productos p on p.id=d.producto_id where d.solicitud_id=t.id) detalles
      from solicitudes_transferencia t join sucursales ss on ss.id=t.sucursal_solicitante_id join sucursales so on so.id=t.sucursal_origen_id
      where t.empresa_id=v_empresa_id and (t.sucursal_solicitante_id=v_sucursal_id or t.sucursal_origen_id=v_sucursal_id) and t.creado_en::date>=p_desde and t.creado_en::date<v_fin
    ) x),'[]'::jsonb),
    'clientes_nuevos', coalesce((select jsonb_agg(to_jsonb(c) order by c.creado_en,c.id) from clientes c where c.empresa_id=v_empresa_id and c.creado_en::date>=p_desde and c.creado_en::date<v_fin),'[]'::jsonb),
    'productos_nuevos', coalesce((select jsonb_agg(to_jsonb(p) order by p.creado_en,p.id) from productos p where p.empresa_id=v_empresa_id and p.creado_en::date>=p_desde and p.creado_en::date<v_fin),'[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas',coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha>=v_inicio_anterior and f.fecha<p_desde),0),
      'costo_ventas',coalesce((select sum(round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and e.fecha<=s.fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2)) from salidas s where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.motivo='Venta' and s.fecha>=v_inicio_anterior and s.fecha<p_desde),0),
      'gastos',coalesce((select sum(g.monto) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.estado='Activo' and g.fecha>=v_inicio_anterior and g.fecha<p_desde),0)
    )
  );
end;
$$;

revoke all on function public.datos_actividad_periodo(date,date) from public;
grant execute on function public.datos_actividad_periodo(date,date) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('016_reporte_actividad_por_periodo.sql', '7b13037009b68d6541e4da13003df9c46447ef007708e7d709e72c21b9692573');
commit;`},{nombre:"017_separacion_temporal_movimientos.sql",sql:`begin;
-- Corrige los límites temporales del reporte por período.
--
-- Las fechas comerciales (facturas, pagos, inventario y gastos) son DATE y se
-- respetan tal como las registró el usuario. Los eventos que solo tienen un
-- instante de creación se agrupan por el día local de Santo Domingo, no por el
-- día UTC del servidor. El costo vendido tampoco puede usar una entrada que se
-- registró después de la salida cuando ambas comparten la misma fecha.

-- Las funciones históricas que generan movimientos físicos usan current_date.
-- Fijar la zona de la base evita que, desde las 20:00 locales, PostgreSQL los
-- registre con la fecha UTC del día siguiente. El SET cubre esta sesión de
-- migración y ALTER DATABASE deja el valor para todas las conexiones nuevas.
do $$
begin
  execute format(
    'alter database %I set timezone to %L',
    current_database(),
    'America/Santo_Domingo'
  );
end;
$$;
set timezone to 'America/Santo_Domingo';

create index if not exists idx_entradas_sucursal_producto_fecha_creado
  on public.entradas(sucursal_id, producto_id, fecha, creado_en);

create or replace function public.datos_actividad_periodo(p_desde date, p_hasta date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_fin date;
  v_inicio_anterior date;
  v_inicio_instante timestamptz;
  v_fin_instante timestamptz;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then raise exception 'No autorizado.'; end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta-p_desde > 365 then
    raise exception 'El período debe contener entre 1 y 366 días.';
  end if;
  v_fin := p_hasta + 1;
  v_inicio_anterior := p_desde - (p_hasta-p_desde+1);
  v_inicio_instante := p_desde::timestamp at time zone 'America/Santo_Domingo';
  v_fin_instante := v_fin::timestamp at time zone 'America/Santo_Domingo';

  return jsonb_build_object(
    'periodo', p_desde::text || '_' || p_hasta::text,
    'desde', p_desde,
    'hasta', p_hasta,
    'sucursal', (select jsonb_build_object('id',s.id,'nombre',s.nombre) from sucursales s where s.id=v_sucursal_id),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select f.*,c.nombre cliente,
        coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0) pagado,
        case when f.estado='Emitida' then greatest(f.total-coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0),0) else 0 end saldo_pendiente
      from facturas f left join clientes c on c.id=f.cliente_id
      where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.fecha>=p_desde and f.fecha<v_fin
    ) x),'[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select p.*,f.numero_factura,c.nombre cliente from factura_pagos p join facturas f on f.id=p.factura_id left join clientes c on c.id=f.cliente_id
      where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and p.estado='Activo' and p.fecha>=p_desde and p.fecha<v_fin
    ) x),'[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.creado_en,x.id) from (
      select e.*,p.codigo producto_codigo,p.nombre producto,e.cantidad*e.precio_compra_historico costo_total
      from entradas e join productos p on p.id=e.producto_id
      where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=p_desde and e.fecha<v_fin
    ) x),'[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.creado_en,x.id) from (
      select s.*,p.codigo producto_codigo,p.nombre producto,
        case when s.motivo='Venta' then round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and (e.fecha<s.fecha or (e.fecha=s.fecha and e.creado_en<=s.creado_en)) and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2) else 0 end costo_venta
      from salidas s join productos p on p.id=s.producto_id
      where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.fecha>=p_desde and s.fecha<v_fin
    ) x),'[]'::jsonb),
    'gastos', coalesce((select jsonb_agg(to_jsonb(g) order by g.fecha,g.creado_en,g.id) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.fecha>=p_desde and g.fecha<v_fin),'[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.creado_en,x.id) from (
      select c.*,cl.nombre cliente from cotizaciones c left join clientes cl on cl.id=c.cliente_id
      where c.empresa_id=v_empresa_id and c.sucursal_id=v_sucursal_id and c.fecha>=p_desde and c.fecha<v_fin
    ) x),'[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.hora_inicio,x.id) from (
      select c.*,cl.nombre cliente,p.nombre servicio from citas c left join clientes cl on cl.id=c.cliente_id left join productos p on p.id=c.producto_id
      where c.empresa_id=v_empresa_id and c.sucursal_id=v_sucursal_id and c.fecha>=p_desde and c.fecha<v_fin
    ) x),'[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en,x.id) from (
      select t.*,ss.nombre sucursal_solicitante,so.nombre sucursal_origen,
        (select jsonb_agg(jsonb_build_object('producto',p.nombre,'cantidad_solicitada',d.cantidad_solicitada,'cantidad_aprobada',d.cantidad_aprobada) order by d.id) from solicitud_transferencia_detalles d join productos p on p.id=d.producto_id where d.solicitud_id=t.id) detalles
      from solicitudes_transferencia t join sucursales ss on ss.id=t.sucursal_solicitante_id join sucursales so on so.id=t.sucursal_origen_id
      where t.empresa_id=v_empresa_id and (t.sucursal_solicitante_id=v_sucursal_id or t.sucursal_origen_id=v_sucursal_id) and t.creado_en>=v_inicio_instante and t.creado_en<v_fin_instante
    ) x),'[]'::jsonb),
    'clientes_nuevos', coalesce((select jsonb_agg(to_jsonb(c) order by c.creado_en,c.id) from clientes c where c.empresa_id=v_empresa_id and c.creado_en>=v_inicio_instante and c.creado_en<v_fin_instante),'[]'::jsonb),
    'productos_nuevos', coalesce((select jsonb_agg(to_jsonb(p) order by p.creado_en,p.id) from productos p where p.empresa_id=v_empresa_id and p.creado_en>=v_inicio_instante and p.creado_en<v_fin_instante),'[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas',coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha>=v_inicio_anterior and f.fecha<p_desde),0),
      'costo_ventas',coalesce((select sum(round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and (e.fecha<s.fecha or (e.fecha=s.fecha and e.creado_en<=s.creado_en)) and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2)) from salidas s where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.motivo='Venta' and s.fecha>=v_inicio_anterior and s.fecha<p_desde),0),
      'gastos',coalesce((select sum(g.monto) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.estado='Activo' and g.fecha>=v_inicio_anterior and g.fecha<p_desde),0)
    )
  );
end;
$$;

revoke all on function public.datos_actividad_periodo(date,date) from public;
grant execute on function public.datos_actividad_periodo(date,date) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('017_separacion_temporal_movimientos.sql', '4815423db52cf8910faf42c00f55704663206798142ad0fe71382b7f45ccf90a');
commit;`},{nombre:"018_cierres_caja.sql",sql:`begin;
-- Apertura, movimientos manuales y cierre diario de caja por sucursal.

create table if not exists public.cierres_caja (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete restrict,
  fecha date not null,
  estado text not null default 'Abierta' check (estado in ('Abierta','Cerrada')),
  saldo_inicial_esperado numeric(14,2) not null default 0 check (saldo_inicial_esperado >= 0),
  saldo_inicial_contado numeric(14,2) not null check (saldo_inicial_contado >= 0),
  diferencia_apertura numeric(14,2) not null default 0,
  efectivo_esperado_cierre numeric(14,2),
  efectivo_contado_cierre numeric(14,2) check (efectivo_contado_cierre is null or efectivo_contado_cierre >= 0),
  diferencia_cierre numeric(14,2),
  retiro_cierre numeric(14,2) not null default 0 check (retiro_cierre >= 0),
  saldo_final numeric(14,2) check (saldo_final is null or saldo_final >= 0),
  observaciones_apertura text,
  observaciones_cierre text,
  abierto_por uuid not null references auth.users(id) on delete restrict,
  cerrado_por uuid references auth.users(id) on delete restrict,
  corregido_por uuid references auth.users(id) on delete restrict,
  motivo_ultima_correccion text,
  abierto_en timestamptz not null default now(),
  cerrado_en timestamptz,
  corregido_en timestamptz,
  actualizado_en timestamptz not null default now(),
  unique (sucursal_id, fecha),
  check (retiro_cierre <= coalesce(efectivo_contado_cierre, retiro_cierre)),
  check (
    (estado='Abierta' and efectivo_esperado_cierre is null and efectivo_contado_cierre is null and diferencia_cierre is null and saldo_final is null and cerrado_por is null and cerrado_en is null)
    or
    (estado='Cerrada' and efectivo_esperado_cierre is not null and efectivo_contado_cierre is not null and diferencia_cierre is not null and saldo_final is not null and cerrado_por is not null and cerrado_en is not null)
  )
);

create table if not exists public.movimientos_caja (
  id bigint generated always as identity primary key,
  cierre_caja_id bigint not null references public.cierres_caja(id) on delete restrict,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete restrict,
  tipo text not null check (tipo in ('Aporte','Retiro')),
  monto numeric(14,2) not null check (monto > 0),
  concepto text not null check (char_length(btrim(concepto)) between 3 and 160),
  registrado_por uuid not null references auth.users(id) on delete restrict,
  creado_en timestamptz not null default now()
);

create index if not exists idx_cierres_caja_sucursal_fecha
  on public.cierres_caja(sucursal_id, fecha desc);
create index if not exists idx_movimientos_caja_cierre
  on public.movimientos_caja(cierre_caja_id, creado_en, id);

create or replace function public.cierre_caja_asignar_contexto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.empresa_id := public.mi_empresa_id();
  new.sucursal_id := public.mi_sucursal_id();
  new.abierto_por := auth.uid();
  new.diferencia_apertura := round(new.saldo_inicial_contado-new.saldo_inicial_esperado,2);
  new.observaciones_apertura := nullif(btrim(new.observaciones_apertura),'');
  if new.empresa_id is null or new.sucursal_id is null or new.abierto_por is null then
    raise exception 'No hay una empresa y sucursal activas.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_cierre_caja_contexto on public.cierres_caja;
create trigger trg_00_cierre_caja_contexto
  before insert on public.cierres_caja
  for each row execute function public.cierre_caja_asignar_contexto();

create or replace function public.movimiento_caja_asignar_contexto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_cierre record;
begin
  select empresa_id,sucursal_id,estado into v_cierre
  from public.cierres_caja where id=new.cierre_caja_id;
  if not found or v_cierre.estado<>'Abierta' then
    raise exception 'La caja no existe o ya está cerrada.';
  end if;
  if v_cierre.empresa_id<>public.mi_empresa_id() or v_cierre.sucursal_id<>public.mi_sucursal_id() then
    raise exception 'La caja no pertenece a la sucursal activa.';
  end if;
  new.empresa_id := v_cierre.empresa_id;
  new.sucursal_id := v_cierre.sucursal_id;
  new.registrado_por := auth.uid();
  new.concepto := btrim(new.concepto);
  return new;
end;
$$;

drop trigger if exists trg_00_movimiento_caja_contexto on public.movimientos_caja;
create trigger trg_00_movimiento_caja_contexto
  before insert on public.movimientos_caja
  for each row execute function public.movimiento_caja_asignar_contexto();

alter table public.cierres_caja enable row level security;
alter table public.movimientos_caja enable row level security;

drop policy if exists cierres_caja_select on public.cierres_caja;
create policy cierres_caja_select on public.cierres_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id,'caja.ver')
    or public.tiene_permiso(empresa_id,'caja.abrir')
    or public.tiene_permiso(empresa_id,'caja.cerrar')
    or public.tiene_permiso(empresa_id,'caja.movimientos')
  );
drop policy if exists cierres_caja_insert on public.cierres_caja;
create policy cierres_caja_insert on public.cierres_caja for insert to authenticated
  with check (public.tiene_permiso(empresa_id,'caja.abrir'));
drop policy if exists cierres_caja_update on public.cierres_caja;
create policy cierres_caja_update on public.cierres_caja for update to authenticated
  using (public.tiene_permiso(empresa_id,'caja.cerrar'))
  with check (public.tiene_permiso(empresa_id,'caja.cerrar'));

drop policy if exists movimientos_caja_select on public.movimientos_caja;
create policy movimientos_caja_select on public.movimientos_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id,'caja.ver')
    or public.tiene_permiso(empresa_id,'caja.abrir')
    or public.tiene_permiso(empresa_id,'caja.cerrar')
    or public.tiene_permiso(empresa_id,'caja.movimientos')
  );
drop policy if exists movimientos_caja_insert on public.movimientos_caja;
create policy movimientos_caja_insert on public.movimientos_caja for insert to authenticated
  with check (public.tiene_permiso(empresa_id,'caja.movimientos'));

grant select,insert,update on public.cierres_caja to authenticated;
grant select,insert on public.movimientos_caja to authenticated;
grant usage,select on sequence public.cierres_caja_id_seq to authenticated;
grant usage,select on sequence public.movimientos_caja_id_seq to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('018_cierres_caja.sql', '67021caf62d1ec4b0901439fa8ab6dcb442feb192ae66c9046690e7c9be12cbd');
commit;`},{nombre:"019_descuentos_controlados.sql",sql:`begin;
-- Precios acordados para cotizaciones y facturas internas.
-- El precio debe permanecer entre el costo promedio de la sucursal y la lista.

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,
  p_numero text,
  p_fecha date,
  p_items jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint;
  v_documento record;
  v_item jsonb;
  v_producto record;
  v_precio numeric(12,2);
  v_costo numeric(12,2);
  v_actualizadas integer;
begin
  if p_tipo not in ('cotizacion','factura') then
    raise exception 'El tipo de documento no es válido.';
  end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then
    raise exception 'Debe agregar al menos un producto.';
  end if;

  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(
    v_empresa_id,
    case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end
  ) then
    raise exception 'No autorizado.';
  end if;

  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento
      from cotizaciones
     where numero_cotizacion=p_numero and empresa_id=v_empresa_id
     for update;
  else
    select id,empresa_id,sucursal_id into v_documento
      from facturas
     where numero_factura=p_numero and empresa_id=v_empresa_id
     for update;
  end if;
  if not found then raise exception 'El documento no existe.'; end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    select p.id,p.nombre,p.tipo,round(p.precio_venta,2) precio_venta
      into v_producto
      from productos p
     where p.id=(v_item->>'producto_id')::bigint and p.empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;

    select case when v_producto.tipo='Servicio' then 0 else coalesce(round(
      sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2
    ),0) end
      into v_costo
      from entradas e
     where e.producto_id=v_producto.id and e.sucursal_id=v_documento.sucursal_id
       and e.fecha<=p_fecha
       and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%';
    v_costo := coalesce(v_costo,0);
    v_precio := round((v_item->>'precio_unitario_historico')::numeric,2);

    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_precio<v_costo then
      raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00');
    end if;
    if v_precio>v_producto.precio_venta then
      raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00');
    end if;

    if p_tipo='cotizacion' then
      update cotizacion_detalles
         set precio_unitario_historico=v_precio,subtotal_linea=round(cantidad*v_precio,2)
       where cotizacion_id=v_documento.id and producto_id=v_producto.id;
    else
      update factura_detalles
         set precio_unitario_historico=v_precio,subtotal_linea=round(cantidad*v_precio,2)
       where factura_id=v_documento.id and producto_id=v_producto.id;
    end if;
    get diagnostics v_actualizadas = row_count;
    if v_actualizadas<>1 then raise exception 'No se pudo aplicar el precio a una línea del documento.'; end if;
  end loop;

  if p_tipo='cotizacion' then
    update cotizaciones c set subtotal=x.total,total=x.total
      from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total
              from cotizacion_detalles where cotizacion_id=v_documento.id) x
     where c.id=v_documento.id;
  else
    update facturas f set subtotal=x.total,total=x.total
      from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total
              from factura_detalles where factura_id=v_documento.id) x
     where f.id=v_documento.id;
  end if;
end;
$$;

revoke all on function public.aplicar_precios_documento_interno(text,text,date,jsonb) from public;
grant execute on function public.aplicar_precios_documento_interno(text,text,date,jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('019_descuentos_controlados.sql', '28d9957c9d4d7d0f56ef1a3e5f4c67494d48562290d9ad54f68645ea5743d70d');
commit;`},{nombre:"020_ruta_caja_reservada.sql",sql:`begin;
-- La nueva vista interna /caja no puede coincidir con el slug público de una empresa.

alter table public.empresas drop constraint if exists empresas_slug_no_reservado;
alter table public.empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','caja','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));

;
insert into public.pymex_schema_migrations(version, checksum) values ('020_ruta_caja_reservada.sql', '160f1ef931e0b78031400116d40ff85993d5b1636e9b01b1807caa8b690a5953');
commit;`},{nombre:"021_cotizaciones_sin_inventario.sql",sql:`begin;
-- Las cotizaciones son documentos informativos: no reservan ni mueven stock.
-- El movimiento físico ocurre únicamente al emitir una factura.
-- También se aplica el piso de costo a los descuentos de la vitrina pública.

create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,
  p_sucursal_id bigint,
  p_fecha date,
  p_cantidad integer
)
returns numeric
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_producto record;
  v_costo numeric(12,2);
  v_descuento numeric(12,2);
begin
  select id,nombre,tipo,round(precio_venta,2) precio_venta
    into v_producto from productos where id=p_producto_id and estado='Activo';
  if not found then raise exception 'Uno o más productos no están disponibles.'; end if;

  select case when v_producto.tipo='Servicio' then 0 else coalesce(round(
    sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2
  ),0) end into v_costo
  from entradas e
  where e.producto_id=p_producto_id and e.sucursal_id=p_sucursal_id
    and e.fecha<=p_fecha
    and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%';
  v_costo := coalesce(v_costo,0);

  if v_producto.precio_venta<v_costo then
    raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
      v_producto.nombre,to_char(v_costo,'FM999999999990.00');
  end if;

  v_descuento := round(v_producto.precio_venta*(case
    when p_cantidad>=24 then 0.85 when p_cantidad>=12 then 0.90
    when p_cantidad>=6 then 0.95 else 1 end),2);
  return greatest(v_descuento,v_costo);
end;
$$;

revoke all on function public.precio_sugerido_cotizacion(bigint,bigint,date,integer) from public,anon,authenticated;

create or replace function public.inventario_disponible_venta(p_sucursal_id bigint,p_producto_id bigint)
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select greatest(coalesce(i.cantidad,0)-coalesce((
    select sum(d.cantidad_aprobada)
    from solicitud_transferencia_detalles d
    join solicitudes_transferencia st on st.id=d.solicitud_id
    where d.producto_id=p_producto_id and st.sucursal_origen_id=p_sucursal_id
      and st.estado in ('Aprobada','Aprobada parcialmente')
  ),0),0)::bigint
  from productos p
  left join inventario_sucursal i on i.producto_id=p.id and i.sucursal_id=p_sucursal_id
  where p.id=p_producto_id;
$$;

revoke all on function public.inventario_disponible_venta(bigint,bigint) from public,anon,authenticated;

create or replace function public.stock_disponible_por_producto()
returns table(producto_id bigint,reservado bigint,disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  with transferencias as (
    select d.producto_id,sum(d.cantidad_aprobada)::bigint cantidad
    from solicitud_transferencia_detalles d
    join solicitudes_transferencia st on st.id=d.solicitud_id
    where st.sucursal_origen_id=public.mi_sucursal_id()
      and st.estado in ('Aprobada','Aprobada parcialmente')
    group by d.producto_id
  )
  select p.id,case when p.tipo='Servicio' then 0 else coalesce(t.cantidad,0) end,
    case when p.tipo='Servicio' then 0 else greatest(coalesce(i.cantidad,0)-coalesce(t.cantidad,0),0) end
  from productos p
  left join inventario_sucursal i on i.producto_id=p.id and i.sucursal_id=public.mi_sucursal_id()
  left join transferencias t on t.producto_id=p.id;
$$;

create or replace function public.stock_disponible_por_producto_publico(p_empresa_id bigint)
returns table(producto_id bigint,reservado bigint,disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  with principal as (
    select id from sucursales where empresa_id=p_empresa_id and es_principal and estado='Activa' limit 1
  ), transferencias as (
    select d.producto_id,sum(d.cantidad_aprobada)::bigint cantidad
    from solicitud_transferencia_detalles d
    join solicitudes_transferencia st on st.id=d.solicitud_id
    join principal sp on sp.id=st.sucursal_origen_id
    where st.estado in ('Aprobada','Aprobada parcialmente') group by d.producto_id
  )
  select p.id,
    case when p.tipo='Servicio' then 0 else coalesce(t.cantidad,0) end,
    case when p.tipo='Servicio' then 0 else greatest(coalesce(i.cantidad,0)-coalesce(t.cantidad,0),0) end
  from productos p
  left join principal sp on true
  left join inventario_sucursal i on i.sucursal_id=sp.id and i.producto_id=p.id
  left join transferencias t on t.producto_id=p.id
  where p.empresa_id=p_empresa_id and p.estado='Activo'
    and exists(select 1 from empresas e where e.id=p_empresa_id and e.estado='Activa');
$$;

revoke all on function public.stock_disponible_por_producto_publico(bigint) from public;
grant execute on function public.stock_disponible_por_producto_publico(bigint) to anon,authenticated;

create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint;
  v_numero text; v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null or not public.tiene_permiso(v_empresa_id,'cotizaciones.crear') then raise exception 'No autorizado.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=v_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;

  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',case when it ? 'precio_unitario_historico' then round((it->>'precio_unitario_historico')::numeric,2)
      else public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int) end))
    into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(nombre,telefono) values(coalesce(nullif(btrim(coalesce(p_cliente_nombre,'')),''),'Cliente sin especificar'),coalesce(nullif(btrim(coalesce(p_cliente_telefono,'')),''),'N/D')) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||v_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=v_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado,sucursal_id)
    values(v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente',v_sucursal_id) returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('cotizacion',v_numero,p_fecha,v_items_precio);
  return v_numero;
end;
$$;

create or replace function public.crear_cotizacion_publica(
  p_empresa_id bigint,p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint; v_numero text;
  v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  if not exists(select 1 from empresas where id=p_empresa_id and estado='Activa') then raise exception 'Esta tienda no está disponible.'; end if;
  select id into v_sucursal_id from sucursales where empresa_id=p_empresa_id and es_principal and estado='Activa' limit 1;
  if v_sucursal_id is null then raise exception 'Esta tienda no tiene una sucursal principal disponible.'; end if;
  if coalesce(btrim(p_cliente_nombre),'')='' or coalesce(btrim(p_cliente_telefono),'')='' then raise exception 'Nombre y teléfono son obligatorios.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=p_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int)))
    into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(empresa_id,nombre,telefono) values(p_empresa_id,btrim(p_cliente_nombre),btrim(p_cliente_telefono)) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||p_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(empresa_id,sucursal_id,numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado)
    values(p_empresa_id,v_sucursal_id,v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente') returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  return v_numero;
end;
$$;

revoke all on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) to anon,authenticated;

create or replace function public.cambiar_estado_cotizacion(p_id bigint,p_nuevo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  if p_nuevo not in ('Pendiente','Aprobada','Rechazada') then raise exception 'Estado inválido.'; end if;
  select id,empresa_id,sucursal_id,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'Cotización no encontrada.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'cotizaciones.cambiar_estado') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado=p_nuevo then return; end if;
  update cotizaciones set estado=p_nuevo where id=p_id;
end;
$$;

create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text language plpgsql security definer set search_path=public as $$
declare v_cotizacion record; v_factura_id bigint; v_numero text; v_items jsonb;
begin
  select id,empresa_id,sucursal_id,cliente_id,subtotal,total,estado into v_cotizacion from cotizaciones where id=p_cotizacion_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado<>'Aprobada' then raise exception 'Solo se puede facturar una cotización Aprobada.'; end if;
  if exists(select 1 from facturas where cotizacion_id=p_cotizacion_id and estado='Emitida') then raise exception 'Esta cotización ya tiene una factura emitida.'; end if;
  perform 1 from productos where id in(select producto_id from cotizacion_detalles where cotizacion_id=p_cotizacion_id) order by id for update;
  perform 1 from inventario_sucursal where sucursal_id=v_cotizacion.sucursal_id and producto_id in(select producto_id from cotizacion_detalles where cotizacion_id=p_cotizacion_id) order by producto_id for update;
  if exists(select 1 from (select producto_id,sum(cantidad)::int cantidad from cotizacion_detalles where cotizacion_id=p_cotizacion_id group by producto_id) x
    join productos p on p.id=x.producto_id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_cotizacion.sucursal_id,x.producto_id))
  then raise exception 'No hay stock disponible suficiente para facturar esta cotización.'; end if;
  insert into facturas(fecha,cliente_id,cotizacion_id,subtotal,total,sucursal_id) values(current_date,v_cotizacion.cliente_id,p_cotizacion_id,v_cotizacion.subtotal,v_cotizacion.total,v_cotizacion.sucursal_id)
    returning id,numero_factura into v_factura_id,v_numero;
  insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea from cotizacion_detalles where cotizacion_id=p_cotizacion_id;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad,'precio_unitario_historico',precio_unitario_historico)) into v_items
    from factura_detalles where factura_id=v_factura_id;
  perform public.aplicar_precios_documento_interno('factura',v_numero,current_date,v_items);
  perform public._registrar_venta_productos((select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad))
    from (select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=v_factura_id group by producto_id) x),'Venta por factura '||v_numero||' desde cotización');
  return v_numero;
end;
$$;

create or replace function public.crear_factura_pos(p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb)
returns text language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_factura_id bigint; v_numero text; v_subtotal numeric(12,2); v_items_precio jsonb;
begin
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null or not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La factura debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  perform 1 from productos where id in(select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it) order by id for update;
  perform 1 from inventario_sucursal where sucursal_id=v_sucursal_id and producto_id in(select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it) order by producto_id for update;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=v_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;
  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,'precio_unitario_historico',
    case when it ? 'precio_unitario_historico' then round((it->>'precio_unitario_historico')::numeric,2)
      else public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int) end)) into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(nombre,telefono) values(coalesce(nullif(btrim(coalesce(p_cliente_nombre,'')),''),'Cliente sin especificar'),coalesce(nullif(btrim(coalesce(p_cliente_telefono,'')),''),'N/D')) returning id into v_cliente_id;
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into facturas(fecha,cliente_id,subtotal,total,observaciones,sucursal_id) values(p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),v_sucursal_id) returning id,numero_factura into v_factura_id,v_numero;
  insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_factura_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('factura',v_numero,p_fecha,v_items_precio);
  perform public._registrar_venta_productos((select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int)) from jsonb_array_elements(v_items_precio) it),'Venta directa — factura '||v_numero);
  return v_numero;
end;
$$;

create or replace function public.anular_factura(p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_items jsonb;
begin
  select id,empresa_id,sucursal_id,numero_factura,estado into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado='Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos where id in(select producto_id from factura_detalles where factura_id=p_id) order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad)) into v_items
    from (select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=p_id group by producto_id) x;
  perform public._revertir_venta_productos(v_items,'Entrada compensatoria por anulación de la factura '||coalesce(v_factura.numero_factura,''));
  update factura_pagos set estado='Anulado' where factura_id=p_id and estado='Activo';
  update facturas set estado='Anulada' where id=p_id;
end;
$$;

revoke all on function public.crear_cotizacion_admin(text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_admin(text,text,date,text,jsonb) to authenticated;
revoke all on function public.cambiar_estado_cotizacion(bigint,text) from public;
grant execute on function public.cambiar_estado_cotizacion(bigint,text) to authenticated;
revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;
revoke all on function public.crear_factura_pos(text,text,date,text,jsonb) from public;
grant execute on function public.crear_factura_pos(text,text,date,text,jsonb) to authenticated;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('021_cotizaciones_sin_inventario.sql', '7c5ad6a88ee3484275a004f7eca220ec66bed57951eea72f07fea9b18007c3b3');
commit;`},{nombre:"022_dueno_crea_miembros.sql",sql:`begin;
-- Permite que un dueño activo agregue empleados a su propia empresa.
-- La API crea primero la cuenta y fuerza rol='empleado'; esta política mantiene
-- la misma restricción incluso si otro cliente intenta llamar la base de datos.
drop policy if exists "empresa_miembros_insert_dueno" on public.empresa_miembros;
create policy "empresa_miembros_insert_dueno"
on public.empresa_miembros
for insert
to authenticated
with check (
  rol = 'empleado'
  and estado = 'Activo'
  and exists (
    select 1
    from public.empresa_miembros dueno
    where dueno.empresa_id = empresa_miembros.empresa_id
      and dueno.usuario_id = auth.uid()
      and dueno.estado = 'Activo'
      and dueno.rol = 'dueño'
  )
);

;
insert into public.pymex_schema_migrations(version, checksum) values ('022_dueno_crea_miembros.sql', 'b4df745e629762f2fd2e4dd5b0508d182c94d03c68435bad1a9d88e8695b34a4');
commit;`},{nombre:"023_cliente_general.sql",sql:`begin;
-- Consolida los registros duplicados de "Cliente sin especificar" (uno por empresa)
-- y modifica crear_factura_pos para reutilizar ese único registro en vez de crear
-- uno nuevo por cada venta anónima.

-- 1. Consolidar duplicados existentes: conservar el de menor ID por empresa y
--    reasignar las referencias de facturas/cotizaciones/citas al registro conservado.
do $$
declare
  v_rec record;
  v_keeper_id bigint;
  v_dup_ids bigint[];
begin
  for v_rec in (
    select empresa_id
    from clientes
    where nombre = 'Cliente sin especificar'
    group by empresa_id
    having count(*) > 1
  ) loop
    select min(id) into v_keeper_id
    from clientes
    where empresa_id = v_rec.empresa_id and nombre = 'Cliente sin especificar';

    select array_agg(id) into v_dup_ids
    from clientes
    where empresa_id = v_rec.empresa_id
      and nombre = 'Cliente sin especificar'
      and id <> v_keeper_id;

    update facturas    set cliente_id = v_keeper_id where cliente_id = any(v_dup_ids);
    update cotizaciones set cliente_id = v_keeper_id where cliente_id = any(v_dup_ids);
    update citas        set cliente_id = v_keeper_id where cliente_id = any(v_dup_ids);
    delete from clientes where id = any(v_dup_ids);
  end loop;
end;
$$;

-- 2. Reemplazar crear_factura_pos: cuando no hay nombre, reutilizar el
--    "Cliente sin especificar" existente de la empresa en vez de crear uno nuevo.
create or replace function public.crear_factura_pos(p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb)
returns text language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_factura_id bigint; v_numero text; v_subtotal numeric(12,2); v_items_precio jsonb;
begin
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null or not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La factura debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  perform 1 from productos where id in(select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it) order by id for update;
  perform 1 from inventario_sucursal where sucursal_id=v_sucursal_id and producto_id in(select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it) order by producto_id for update;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=v_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;
  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,'precio_unitario_historico',
    case when it ? 'precio_unitario_historico' then round((it->>'precio_unitario_historico')::numeric,2)
      else public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int) end)) into v_items_precio from jsonb_array_elements(p_items) it;

  if p_cliente_nombre is null or btrim(p_cliente_nombre)='' then
    -- Reutilizar el único "Cliente sin especificar" de la empresa; crear solo si aún no existe.
    select id into v_cliente_id from clientes
    where empresa_id=v_empresa_id and nombre='Cliente sin especificar' limit 1;
    if v_cliente_id is null then
      insert into clientes(nombre,telefono) values('Cliente sin especificar','N/D') returning id into v_cliente_id;
    end if;
  else
    insert into clientes(nombre,telefono)
    values(btrim(p_cliente_nombre),coalesce(nullif(btrim(coalesce(p_cliente_telefono,'')),''),'N/D'))
    returning id into v_cliente_id;
  end if;

  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into facturas(fecha,cliente_id,subtotal,total,observaciones,sucursal_id) values(p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),v_sucursal_id) returning id,numero_factura into v_factura_id,v_numero;
  insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_factura_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('factura',v_numero,p_fecha,v_items_precio);
  perform public._registrar_venta_productos((select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int)) from jsonb_array_elements(v_items_precio) it),'Venta directa — factura '||v_numero);
  return v_numero;
end;
$$;

-- 3. Proteger al "Cliente sin especificar" de ser eliminado cuando se asigna
--    un cliente real a una factura que antes era anónima.
create or replace function public.usar_cliente_existente_factura(p_numero text, p_cliente_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_factura record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_factura
  from facturas where numero_factura = p_numero for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_factura.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_factura.cliente_id;
  update facturas set cliente_id = p_cliente_id where id = v_factura.id;

  -- Nunca eliminar el "Cliente sin especificar" compartido; solo borrar clientes
  -- temporales que quedaron huérfanos al reemplazarlos por un cliente registrado.
  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from clientes where id=v_cliente_temporal and nombre='Cliente sin especificar')
     and not exists (select 1 from cotizaciones where cliente_id=v_cliente_temporal)
     and not exists (select 1 from facturas where cliente_id=v_cliente_temporal)
     and not exists (select 1 from citas where cliente_id=v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;

revoke all on function public.usar_cliente_existente_factura(text,bigint) from public;
grant execute on function public.usar_cliente_existente_factura(text,bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('023_cliente_general.sql', '99f3f7576a611ed5f52b4492be7e572aeca7320ef5dc92430caae700a1a9cb29');
commit;`},{nombre:"024_qa_hardening.sql",sql:`begin;
-- ============================================================================
-- 024 QA Hardening
-- ----------------------------------------------------------------------------
-- Correcciones detectadas en la auditoría QA 2026-09-06.
-- Idempotente donde es posible. No contiene DDL destructivo sobre datos.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. DAT-L12 — Índice faltante en factura_detalles(empresa_id)
-- ---------------------------------------------------------------------------
create index if not exists idx_facturadet_empresa
  on public.factura_detalles(empresa_id);

-- ---------------------------------------------------------------------------
-- 2. COR-C3 / DAT-M9 — Índice único cotizacion→factura solo para 'Emitida'
--    El anterior bloqueaba refacturar tras anular. El nuevo solo aplica a
--    facturas Emitidas, permitiendo una nueva factura si la anterior fue Anulada.
-- ---------------------------------------------------------------------------
drop index if exists public.idx_facturas_cotizacion_unica;
create unique index if not exists idx_facturas_cotizacion_emitida
  on public.facturas(cotizacion_id)
  where estado = 'Emitida' and cotizacion_id is not null;

-- ---------------------------------------------------------------------------
-- 3. COR-C1 / DAT-M10 — Columna tipo_movimiento en entradas
--    Permite filtrar entradas compensatorias por columna en lugar de texto libre.
-- ---------------------------------------------------------------------------
alter table public.entradas
  add column if not exists tipo_movimiento text
    not null default 'Compra'
    check (tipo_movimiento in ('Compra', 'Compensatoria', 'Ajuste', 'Transferencia'));

update public.entradas
  set tipo_movimiento = 'Compensatoria'
  where tipo_movimiento = 'Compra'
    and lower(coalesce(observaciones, '')) like 'entrada compensatoria%';

-- ---------------------------------------------------------------------------
-- 4. COR-M13 — registrar_pago_factura: filtrar pagos Anulados en el SUM
-- ---------------------------------------------------------------------------
create or replace function public.registrar_pago_factura(
  p_factura_id    bigint,
  p_monto         numeric,
  p_metodo_pago   text,
  p_fecha         date,
  p_observaciones text
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_pagado  numeric(12,2);
  v_pago_id bigint;
begin
  select id, empresa_id, total, estado into v_factura
    from facturas where id = p_factura_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.registrar_pago') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado <> 'Emitida' then
    raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.';
  end if;
  if p_monto is null or p_monto <= 0 then
    raise exception 'El monto debe ser mayor que cero.';
  end if;

  select coalesce(sum(monto), 0) into v_pagado
    from factura_pagos
    where factura_id = p_factura_id and estado = 'Activo';

  if v_pagado + p_monto > v_factura.total then
    raise exception 'El monto excede el saldo pendiente de la factura.';
  end if;

  insert into factura_pagos (factura_id, fecha, monto, metodo_pago, observaciones)
  values (p_factura_id, p_fecha, p_monto,
          coalesce(nullif(btrim(coalesce(p_metodo_pago, '')), ''), 'Efectivo'),
          nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id into v_pago_id;

  return v_pago_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. COR-L16 — usar_cliente_existente_cotizacion: no eliminar "Cliente sin
--    especificar" al reasignar un cliente real.
-- ---------------------------------------------------------------------------
create or replace function public.usar_cliente_existente_cotizacion(p_numero text, p_cliente_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion      record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_cotizacion
    from cotizaciones where numero_cotizacion = p_numero for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_cotizacion.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_cotizacion.cliente_id;
  update cotizaciones set cliente_id = p_cliente_id where id = v_cotizacion.id;

  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from clientes
                     where id = v_cliente_temporal and nombre = 'Cliente sin especificar')
     and not exists (select 1 from cotizaciones where cliente_id = v_cliente_temporal)
     and not exists (select 1 from facturas    where cliente_id = v_cliente_temporal)
     and not exists (select 1 from citas       where cliente_id = v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;
revoke all on function public.usar_cliente_existente_cotizacion(text, bigint) from public;
grant execute on function public.usar_cliente_existente_cotizacion(text, bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- 6. COR-H5 — Helpers de venta/reversa con fecha explícita (3er parámetro).
--    Las versiones de 2 parámetros de reservas.sql/021 quedan huérfanas pero
--    son inofensivas (revoke all las protege). Todos sus callers se redefinen
--    abajo para usar la nueva firma.
--    COR-C1 — _revertir_venta_productos establece tipo_movimiento='Compensatoria'.
-- ---------------------------------------------------------------------------
create or replace function public._registrar_venta_productos(
  p_items         jsonb,
  p_observaciones text,
  p_fecha         date
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in
    select (it->>'producto_id')::bigint as producto_id,
           (it->>'cantidad')::int       as cantidad
    from jsonb_array_elements(p_items) it
  loop
    insert into salidas (fecha, producto_id, cantidad, motivo, observaciones)
    values (p_fecha, r.producto_id, r.cantidad, 'Venta', p_observaciones);
    update productos
       set cantidad_disponible = cantidad_disponible - r.cantidad,
           actualizado_en = now()
     where id = r.producto_id;
  end loop;
end;
$$;
revoke all on function public._registrar_venta_productos(jsonb, text, date)
  from public, anon, authenticated;

create or replace function public._revertir_venta_productos(
  p_items         jsonb,
  p_observaciones text,
  p_fecha         date
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in
    select (it->>'producto_id')::bigint as producto_id,
           (it->>'cantidad')::int       as cantidad
    from jsonb_array_elements(p_items) it
  loop
    insert into entradas (fecha, producto_id, cantidad, precio_compra_historico,
                          observaciones, tipo_movimiento)
    values (
      p_fecha, r.producto_id, r.cantidad,
      coalesce((select e.precio_compra_historico from entradas e
                 where e.producto_id = r.producto_id order by e.id desc limit 1), 0),
      p_observaciones,
      'Compensatoria'
    );
    update productos
       set cantidad_disponible = cantidad_disponible + r.cantidad,
           actualizado_en = now()
     where id = r.producto_id;
  end loop;
end;
$$;
revoke all on function public._revertir_venta_productos(jsonb, text, date)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. DAT-H4 + COR-C1 — precio_sugerido_cotizacion: mensaje con nombre del
--    producto y filtro por tipo_movimiento en lugar de texto de observaciones.
-- ---------------------------------------------------------------------------
create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,
  p_sucursal_id bigint,
  p_fecha       date,
  p_cantidad    integer
)
returns numeric
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_producto  record;
  v_costo     numeric(12,2);
  v_descuento numeric(12,2);
begin
  select id, nombre, tipo, estado, round(precio_venta, 2) precio_venta
    into v_producto from productos where id = p_producto_id;
  if not found or v_producto.estado <> 'Activo' then
    raise exception 'El producto "%" ya no está activo.',
      coalesce(v_producto.nombre, p_producto_id::text);
  end if;

  select case
    when v_producto.tipo = 'Servicio' then 0
    else coalesce(round(
      sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0),
    2), 0)
  end into v_costo
  from entradas e
  where e.producto_id = p_producto_id
    and e.sucursal_id = p_sucursal_id
    and e.fecha <= p_fecha
    and e.tipo_movimiento <> 'Compensatoria';
  v_costo := coalesce(v_costo, 0);

  if v_producto.precio_venta < v_costo then
    raise exception
      'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
      v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
  end if;

  v_descuento := round(v_producto.precio_venta * (case
    when p_cantidad >= 24 then 0.85
    when p_cantidad >= 12 then 0.90
    when p_cantidad >=  6 then 0.95
    else 1
  end), 2);
  return greatest(v_descuento, v_costo);
end;
$$;
revoke all on function public.precio_sugerido_cotizacion(bigint, bigint, date, integer)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 8. DAT-C1 / SEC-H3 — empresa_id explícito en inserts de clientes.
--    COR-H5 — callers de _registrar/_revertir_venta_productos pasan p_fecha.
-- ---------------------------------------------------------------------------

-- 8a. crear_cotizacion_admin (redefinición de 021)
create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre text, p_cliente_telefono text, p_fecha date,
  p_observaciones text, p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint;
  v_numero text; v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  v_empresa_id := public.mi_empresa_id(); v_sucursal_id := public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null
     or not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id
                            from jsonb_array_elements(p_items) it) x
      join productos p on p.id = x.id and p.empresa_id = v_empresa_id and p.estado = 'Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id', (it->>'producto_id')::bigint,
    'cantidad', (it->>'cantidad')::int,
    'precio_unitario_historico', case
      when it ? 'precio_unitario_historico'
        then round((it->>'precio_unitario_historico')::numeric, 2)
      else public.precio_sugerido_cotizacion(
             (it->>'producto_id')::bigint, v_sucursal_id, p_fecha, (it->>'cantidad')::int)
    end
  )) into v_items_precio from jsonb_array_elements(p_items) it;

  insert into clientes(empresa_id, nombre, telefono)
  values(
    v_empresa_id,
    coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar'),
    coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D')
  ) returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int), 0) + 1
    into v_next from cotizaciones
    where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(v_next::text, 3, '0');

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(numero_cotizacion, fecha, cliente_id, subtotal, total,
                           observaciones, estado, sucursal_id)
  values(v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
         nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente', v_sucursal_id)
  returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id, producto_id, cantidad,
                                  precio_unitario_historico, subtotal_linea)
    select v_cot_id, (it->>'producto_id')::bigint, (it->>'cantidad')::int,
           (it->>'precio_unitario_historico')::numeric,
           round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('cotizacion', v_numero, p_fecha, v_items_precio);
  return v_numero;
end;
$$;
revoke all on function public.crear_cotizacion_admin(text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_admin(text, text, date, text, jsonb) to authenticated;

-- 8b. crear_factura_pos (redefinición de 023): empresa_id explícito + p_fecha a helper
create or replace function public.crear_factura_pos(
  p_cliente_nombre text, p_cliente_telefono text, p_fecha date,
  p_observaciones text, p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint;
  v_factura_id bigint; v_numero text; v_subtotal numeric(12,2); v_items_precio jsonb;
begin
  v_empresa_id := public.mi_empresa_id(); v_sucursal_id := public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null
     or not public.tiene_permiso(v_empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La factura debe incluir al menos un ítem.';
  end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  perform 1 from productos
    where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
    order by id for update;
  perform 1 from inventario_sucursal
    where sucursal_id = v_sucursal_id
      and producto_id in (select distinct (it->>'producto_id')::bigint
                          from jsonb_array_elements(p_items) it)
    order by producto_id for update;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id
                            from jsonb_array_elements(p_items) it) x
      join productos p on p.id = x.id and p.empresa_id = v_empresa_id and p.estado = 'Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(
    select 1 from (
      select (it->>'producto_id')::bigint id, sum((it->>'cantidad')::int) cantidad
      from jsonb_array_elements(p_items) it group by 1
    ) x
    join productos p on p.id = x.id and p.tipo = 'Producto'
    where x.cantidad > public.inventario_disponible_venta(v_sucursal_id, x.id)
  ) then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id', (it->>'producto_id')::bigint,
    'cantidad', (it->>'cantidad')::int,
    'precio_unitario_historico', case
      when it ? 'precio_unitario_historico'
        then round((it->>'precio_unitario_historico')::numeric, 2)
      else public.precio_sugerido_cotizacion(
             (it->>'producto_id')::bigint, v_sucursal_id, p_fecha, (it->>'cantidad')::int)
    end
  )) into v_items_precio from jsonb_array_elements(p_items) it;

  if p_cliente_nombre is null or btrim(p_cliente_nombre) = '' then
    select id into v_cliente_id from clientes
      where empresa_id = v_empresa_id and nombre = 'Cliente sin especificar' limit 1;
    if v_cliente_id is null then
      insert into clientes(empresa_id, nombre, telefono)
      values(v_empresa_id, 'Cliente sin especificar', 'N/D')
      returning id into v_cliente_id;
    end if;
  else
    insert into clientes(empresa_id, nombre, telefono)
    values(v_empresa_id, btrim(p_cliente_nombre),
           coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D'))
    returning id into v_cliente_id;
  end if;

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into facturas(fecha, cliente_id, subtotal, total, observaciones, sucursal_id)
  values(p_fecha, v_cliente_id, v_subtotal, v_subtotal,
         nullif(btrim(coalesce(p_observaciones, '')), ''), v_sucursal_id)
  returning id, numero_factura into v_factura_id, v_numero;
  insert into factura_detalles(factura_id, producto_id, cantidad,
                               precio_unitario_historico, subtotal_linea)
    select v_factura_id, (it->>'producto_id')::bigint, (it->>'cantidad')::int,
           (it->>'precio_unitario_historico')::numeric,
           round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('factura', v_numero, p_fecha, v_items_precio);
  perform public._registrar_venta_productos(
    (select jsonb_agg(jsonb_build_object(
       'producto_id', (it->>'producto_id')::bigint,
       'cantidad', (it->>'cantidad')::int
     )) from jsonb_array_elements(v_items_precio) it),
    'Venta directa — factura ' || v_numero,
    p_fecha
  );
  return v_numero;
end;
$$;
revoke all on function public.crear_factura_pos(text, text, date, text, jsonb) from public;
grant execute on function public.crear_factura_pos(text, text, date, text, jsonb) to authenticated;

-- 8c. crear_factura_desde_cotizacion (COR-H5: fecha explícita al helper)
create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion record; v_factura_id bigint; v_numero text; v_items jsonb;
begin
  select id, empresa_id, sucursal_id, cliente_id, subtotal, total, estado
    into v_cotizacion from cotizaciones where id = p_cotizacion_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_cotizacion.sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La cotización no pertenece a la sucursal activa.';
  end if;
  if v_cotizacion.estado <> 'Aprobada' then
    raise exception 'Solo se puede facturar una cotización Aprobada.';
  end if;
  if exists(select 1 from facturas
            where cotizacion_id = p_cotizacion_id and estado = 'Emitida') then
    raise exception 'Esta cotización ya tiene una factura emitida.';
  end if;
  perform 1 from productos
    where id in (select producto_id from cotizacion_detalles
                 where cotizacion_id = p_cotizacion_id)
    order by id for update;
  perform 1 from inventario_sucursal
    where sucursal_id = v_cotizacion.sucursal_id
      and producto_id in (select producto_id from cotizacion_detalles
                          where cotizacion_id = p_cotizacion_id)
    order by producto_id for update;
  if exists(
    select 1 from (
      select producto_id, sum(cantidad)::int cantidad
      from cotizacion_detalles where cotizacion_id = p_cotizacion_id group by producto_id
    ) x
    join productos p on p.id = x.producto_id and p.tipo = 'Producto'
    where x.cantidad > public.inventario_disponible_venta(v_cotizacion.sucursal_id, x.producto_id)
  ) then raise exception 'No hay stock disponible suficiente para facturar esta cotización.'; end if;

  insert into facturas(fecha, cliente_id, cotizacion_id, subtotal, total, sucursal_id)
  values(current_date, v_cotizacion.cliente_id, p_cotizacion_id,
         v_cotizacion.subtotal, v_cotizacion.total, v_cotizacion.sucursal_id)
  returning id, numero_factura into v_factura_id, v_numero;
  insert into factura_detalles(factura_id, producto_id, cantidad,
                               precio_unitario_historico, subtotal_linea)
    select v_factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea
    from cotizacion_detalles where cotizacion_id = p_cotizacion_id;
  select jsonb_agg(jsonb_build_object(
    'producto_id', producto_id, 'cantidad', cantidad,
    'precio_unitario_historico', precio_unitario_historico
  )) into v_items from factura_detalles where factura_id = v_factura_id;
  perform public.aplicar_precios_documento_interno('factura', v_numero, current_date, v_items);
  perform public._registrar_venta_productos(
    (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
     from (select producto_id, sum(cantidad) cantidad
           from factura_detalles where factura_id = v_factura_id group by producto_id) x),
    'Venta por factura ' || v_numero || ' desde cotización',
    current_date
  );
  return v_numero;
end;
$$;
revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;

-- 8d. anular_factura (COR-H5: fecha explícita al helper de reversa)
create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record; v_items jsonb;
begin
  select id, empresa_id, sucursal_id, numero_factura, estado
    into v_factura from facturas where id = p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La factura no pertenece a la sucursal activa.';
  end if;
  if v_factura.estado = 'Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos
    where id in (select producto_id from factura_detalles where factura_id = p_id)
    order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items
    from (select producto_id, sum(cantidad) cantidad
          from factura_detalles where factura_id = p_id group by producto_id) x;
  perform public._revertir_venta_productos(
    v_items,
    'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, ''),
    current_date
  );
  update factura_pagos set estado = 'Anulado' where factura_id = p_id and estado = 'Activo';
  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- 9. COR-C1 — datos_financieros_mensuales: filtro por tipo_movimiento
--    (redefinición de 015_gastos_y_utilidad_operativa.sql)
-- ---------------------------------------------------------------------------
create or replace function public.datos_financieros_mensuales(p_mes date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_inicio date;
  v_fin date;
  v_inicio_anterior date;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;

  v_inicio := date_trunc('month', p_mes)::date;
  v_fin := (v_inicio + interval '1 month')::date;
  v_inicio_anterior := (v_inicio - interval '1 month')::date;

  return jsonb_build_object(
    'periodo', to_char(v_inicio, 'YYYY-MM'),
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre)
                 from sucursales s where s.id = v_sucursal_id),
    'facturas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select f.*, c.nombre cliente,
          coalesce((select sum(p.monto) from factura_pagos p
                    where p.factura_id = f.id and p.estado = 'Activo'), 0) pagado,
          case when f.estado = 'Emitida'
            then greatest(f.total - coalesce((select sum(p.monto) from factura_pagos p
                                              where p.factura_id = f.id and p.estado = 'Activo'), 0), 0)
            else 0 end saldo_pendiente
        from facturas f left join clientes c on c.id = f.cliente_id
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and f.fecha >= v_inicio and f.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'pagos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select p.*, f.numero_factura, c.nombre cliente
        from factura_pagos p
        join facturas f on f.id = p.factura_id
        left join clientes c on c.id = f.cliente_id
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and p.estado = 'Activo' and p.fecha >= v_inicio and p.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'entradas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select e.*, p.codigo producto_codigo, p.nombre producto,
               e.cantidad * e.precio_compra_historico costo_total
        from entradas e join productos p on p.id = e.producto_id
        where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id
          and e.fecha >= v_inicio and e.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'salidas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select s.*, p.codigo producto_codigo, p.nombre producto,
          case when s.motivo = 'Venta'
            then round(s.cantidad * coalesce((
              select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
              from entradas e
              where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
                and e.fecha <= s.fecha
                and e.tipo_movimiento <> 'Compensatoria'
            ), 0), 2)
            else 0 end costo_venta
        from salidas s join productos p on p.id = s.producto_id
        where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
          and s.fecha >= v_inicio and s.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'gastos', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.fecha, g.id) from gastos g
      where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
        and g.fecha >= v_inicio and g.fecha < v_fin
    ), '[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas', coalesce((
        select sum(f.total) from facturas f
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and f.estado = 'Emitida' and f.fecha >= v_inicio_anterior and f.fecha < v_inicio
      ), 0),
      'compras', coalesce((
        select sum(e.cantidad * e.precio_compra_historico) from entradas e
        where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id
          and e.fecha >= v_inicio_anterior and e.fecha < v_inicio
          and e.tipo_movimiento <> 'Compensatoria'
      ), 0),
      'costo_ventas', coalesce((
        select sum(round(s.cantidad * coalesce((
          select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
          from entradas e
          where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
            and e.fecha <= s.fecha
            and e.tipo_movimiento <> 'Compensatoria'
        ), 0), 2))
        from salidas s
        where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
          and s.motivo = 'Venta' and s.fecha >= v_inicio_anterior and s.fecha < v_inicio
      ), 0),
      'gastos', coalesce((
        select sum(g.monto) from gastos g
        where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
          and g.estado = 'Activo' and g.fecha >= v_inicio_anterior and g.fecha < v_inicio
      ), 0)
    )
  );
end;
$$;
revoke all on function public.datos_financieros_mensuales(date) from public;
grant execute on function public.datos_financieros_mensuales(date) to authenticated;

-- ---------------------------------------------------------------------------
-- 10. COR-C1 — datos_actividad_periodo: filtro por tipo_movimiento
--     (redefinición de 017_separacion_temporal_movimientos.sql)
-- ---------------------------------------------------------------------------
create or replace function public.datos_actividad_periodo(p_desde date, p_hasta date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_fin date;
  v_inicio_anterior date;
  v_inicio_instante timestamptz;
  v_fin_instante    timestamptz;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta - p_desde > 365 then
    raise exception 'El período debe contener entre 1 y 366 días.';
  end if;
  v_fin := p_hasta + 1;
  v_inicio_anterior := p_desde - (p_hasta - p_desde + 1);
  v_inicio_instante := p_desde::timestamp at time zone 'America/Santo_Domingo';
  v_fin_instante    := v_fin::timestamp   at time zone 'America/Santo_Domingo';

  return jsonb_build_object(
    'periodo', p_desde::text || '_' || p_hasta::text,
    'desde', p_desde,
    'hasta', p_hasta,
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre)
                 from sucursales s where s.id = v_sucursal_id),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
      select f.*, c.nombre cliente,
        coalesce((select sum(p.monto) from factura_pagos p
                  where p.factura_id = f.id and p.estado = 'Activo'), 0) pagado,
        case when f.estado = 'Emitida'
          then greatest(f.total - coalesce((select sum(p.monto) from factura_pagos p
                                            where p.factura_id = f.id and p.estado = 'Activo'), 0), 0)
          else 0 end saldo_pendiente
      from facturas f left join clientes c on c.id = f.cliente_id
      where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
        and f.fecha >= p_desde and f.fecha < v_fin
    ) x), '[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
      select p.*, f.numero_factura, c.nombre cliente
      from factura_pagos p join facturas f on f.id = p.factura_id
      left join clientes c on c.id = f.cliente_id
      where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
        and p.estado = 'Activo' and p.fecha >= p_desde and p.fecha < v_fin
    ) x), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.creado_en, x.id) from (
      select e.*, p.codigo producto_codigo, p.nombre producto,
             e.cantidad * e.precio_compra_historico costo_total
      from entradas e join productos p on p.id = e.producto_id
      where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id
        and e.fecha >= p_desde and e.fecha < v_fin
    ) x), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.creado_en, x.id) from (
      select s.*, p.codigo producto_codigo, p.nombre producto,
        case when s.motivo = 'Venta'
          then round(s.cantidad * coalesce((
            select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
            from entradas e
            where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
              and (e.fecha < s.fecha or (e.fecha = s.fecha and e.creado_en <= s.creado_en))
              and e.tipo_movimiento <> 'Compensatoria'
          ), 0), 2)
          else 0 end costo_venta
      from salidas s join productos p on p.id = s.producto_id
      where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
        and s.fecha >= p_desde and s.fecha < v_fin
    ) x), '[]'::jsonb),
    'gastos', coalesce((select jsonb_agg(to_jsonb(g) order by g.fecha, g.creado_en, g.id)
      from gastos g
      where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
        and g.fecha >= p_desde and g.fecha < v_fin), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.creado_en, x.id) from (
      select c.*, cl.nombre cliente from cotizaciones c
      left join clientes cl on cl.id = c.cliente_id
      where c.empresa_id = v_empresa_id and c.sucursal_id = v_sucursal_id
        and c.fecha >= p_desde and c.fecha < v_fin
    ) x), '[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.hora_inicio, x.id) from (
      select c.*, cl.nombre cliente, p.nombre servicio from citas c
      left join clientes cl on cl.id = c.cliente_id
      left join productos p on p.id = c.producto_id
      where c.empresa_id = v_empresa_id and c.sucursal_id = v_sucursal_id
        and c.fecha >= p_desde and c.fecha < v_fin
    ) x), '[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en, x.id) from (
      select t.*, ss.nombre sucursal_solicitante, so.nombre sucursal_origen,
        (select jsonb_agg(jsonb_build_object(
           'producto', p.nombre,
           'cantidad_solicitada', d.cantidad_solicitada,
           'cantidad_aprobada', d.cantidad_aprobada
         ) order by d.id)
         from solicitud_transferencia_detalles d join productos p on p.id = d.producto_id
         where d.solicitud_id = t.id) detalles
      from solicitudes_transferencia t
      join sucursales ss on ss.id = t.sucursal_solicitante_id
      join sucursales so on so.id = t.sucursal_origen_id
      where t.empresa_id = v_empresa_id
        and (t.sucursal_solicitante_id = v_sucursal_id or t.sucursal_origen_id = v_sucursal_id)
        and t.creado_en >= v_inicio_instante and t.creado_en < v_fin_instante
    ) x), '[]'::jsonb),
    'clientes_nuevos', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.creado_en, c.id) from clientes c
      where c.empresa_id = v_empresa_id
        and c.creado_en >= v_inicio_instante and c.creado_en < v_fin_instante
    ), '[]'::jsonb),
    'productos_nuevos', coalesce((
      select jsonb_agg(to_jsonb(p) order by p.creado_en, p.id) from productos p
      where p.empresa_id = v_empresa_id
        and p.creado_en >= v_inicio_instante and p.creado_en < v_fin_instante
    ), '[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas', coalesce((
        select sum(f.total) from facturas f
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and f.estado = 'Emitida' and f.fecha >= v_inicio_anterior and f.fecha < p_desde
      ), 0),
      'costo_ventas', coalesce((
        select sum(round(s.cantidad * coalesce((
          select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
          from entradas e
          where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
            and (e.fecha < s.fecha or (e.fecha = s.fecha and e.creado_en <= s.creado_en))
            and e.tipo_movimiento <> 'Compensatoria'
        ), 0), 2))
        from salidas s
        where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
          and s.motivo = 'Venta' and s.fecha >= v_inicio_anterior and s.fecha < p_desde
      ), 0),
      'gastos', coalesce((
        select sum(g.monto) from gastos g
        where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
          and g.estado = 'Activo' and g.fecha >= v_inicio_anterior and g.fecha < p_desde
      ), 0)
    )
  );
end;
$$;
revoke all on function public.datos_actividad_periodo(date, date) from public;
grant execute on function public.datos_actividad_periodo(date, date) to authenticated;

-- ---------------------------------------------------------------------------
-- 11. COR-M9 — datos_reportes: versión canónica con sucursal activa y
--     stock_disponible (de 006_sucursales.sql, supersede la de 004).
-- ---------------------------------------------------------------------------
create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id  bigint;
  v_sucursal_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  return jsonb_build_object(
    'productos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.id)
      from (
        select p.*,
          coalesce(i.cantidad, 0)::int as cantidad_disponible,
          p.cantidad_disponible::int   as cantidad_consolidada,
          greatest(
            coalesce(i.cantidad, 0) - coalesce((
              select sum(cd.cantidad)
              from cotizacion_detalles cd
              join cotizaciones c on c.id = cd.cotizacion_id
              where cd.producto_id = p.id
                and c.sucursal_id = v_sucursal_id
                and c.estado = 'Pendiente'
            ), 0),
            0
          )::int as stock_disponible
        from productos p
        left join inventario_sucursal i
          on i.producto_id = p.id and i.sucursal_id = v_sucursal_id
        where p.empresa_id = v_empresa_id
      ) x
    ), '[]'::jsonb),
    'entradas',     coalesce((select jsonb_agg(e order by e.id)
                              from entradas e
                              where e.empresa_id = v_empresa_id
                                and e.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'salidas',      coalesce((select jsonb_agg(s order by s.id)
                              from salidas s
                              where s.empresa_id = v_empresa_id
                                and s.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(c order by c.id)
                              from cotizaciones c
                              where c.empresa_id = v_empresa_id
                                and c.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'clientes',     coalesce((select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id)
                              from clientes c
                              where c.empresa_id = v_empresa_id), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;

-- ---------------------------------------------------------------------------
-- 12. DAT-H6 — Trigger BEFORE UPDATE en salidas (coherencia sucursal/empresa)
-- ---------------------------------------------------------------------------
create or replace function public.validar_salida_sucursal_empresa()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint;
begin
  select empresa_id into v_empresa_id from sucursales where id = new.sucursal_id;
  if v_empresa_id is null or v_empresa_id <> new.empresa_id then
    raise exception 'La sucursal no pertenece a la empresa de la salida.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_salidas_validar_sucursal_update on public.salidas;
create trigger trg_salidas_validar_sucursal_update
  before update on public.salidas
  for each row execute function public.validar_salida_sucursal_empresa();

-- ---------------------------------------------------------------------------
-- 13. DAT-M8 — Trigger BEFORE UPDATE en factura_detalles (coherencia empresa)
-- ---------------------------------------------------------------------------
create or replace function public.validar_facturadet_empresa()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint;
begin
  select empresa_id into v_empresa_id from facturas where id = new.factura_id;
  if v_empresa_id is null or v_empresa_id <> new.empresa_id then
    raise exception 'El detalle no pertenece a la empresa de la factura.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_facturadet_validar_empresa_update on public.factura_detalles;
create trigger trg_facturadet_validar_empresa_update
  before update on public.factura_detalles
  for each row execute function public.validar_facturadet_empresa();

;
insert into public.pymex_schema_migrations(version, checksum) values ('024_qa_hardening.sql', '8f2bc37e17f866c0e982c676190813e5794982517a9bb757a267eaf4919856bd');
commit;`},{nombre:"025_alcance_datos_empleado.sql",sql:`begin;
-- 025_alcance_datos_empleado.sql
-- El dueño configura si un empleado ve los registros de toda la empresa
-- o únicamente los que él mismo creó (cotizaciones, facturas, citas).

-- 1. Columna de configuración en la membresía
ALTER TABLE empresa_miembros
  ADD COLUMN IF NOT EXISTS alcance_datos text NOT NULL DEFAULT 'empresa'
    CHECK (alcance_datos IN ('empresa', 'propio'));

-- 2. Columna creado_por en las tablas operativas (NULL = registro histórico,
--    visible para todos sin importar el alcance configurado)
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS creado_por uuid REFERENCES auth.users(id);
ALTER TABLE facturas     ADD COLUMN IF NOT EXISTS creado_por uuid REFERENCES auth.users(id);
ALTER TABLE citas        ADD COLUMN IF NOT EXISTS creado_por uuid REFERENCES auth.users(id);

-- 3. Función helper: devuelve el alcance del usuario activo.
--    Siempre retorna 'empresa' para dueños y para usuarios sin membresía activa.
CREATE OR REPLACE FUNCTION public.mi_alcance_datos()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT CASE WHEN rol = 'dueño' THEN 'empresa' ELSE alcance_datos END
       FROM empresa_miembros
      WHERE usuario_id = auth.uid()
        AND empresa_id = public.mi_empresa_id()
        AND estado = 'Activo'
      LIMIT 1),
    'empresa'
  )
$$;

-- 4. Función trigger: registra quién creó cada registro de cotización, factura o cita.
--    Solo rellena el campo si no viene ya informado (permite tests que lo pasen explícito).
CREATE OR REPLACE FUNCTION public.asignar_creado_por()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NEW.creado_por IS NULL THEN
    NEW.creado_por := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_cotizaciones_creado_por ON cotizaciones;
CREATE TRIGGER trg_cotizaciones_creado_por
  BEFORE INSERT ON cotizaciones
  FOR EACH ROW EXECUTE FUNCTION public.asignar_creado_por();

DROP TRIGGER IF EXISTS trg_facturas_creado_por ON facturas;
CREATE TRIGGER trg_facturas_creado_por
  BEFORE INSERT ON facturas
  FOR EACH ROW EXECUTE FUNCTION public.asignar_creado_por();

DROP TRIGGER IF EXISTS trg_citas_creado_por ON citas;
CREATE TRIGGER trg_citas_creado_por
  BEFORE INSERT ON citas
  FOR EACH ROW EXECUTE FUNCTION public.asignar_creado_por();

;
insert into public.pymex_schema_migrations(version, checksum) values ('025_alcance_datos_empleado.sql', 'e2a1266299228f9a3bada9aa73ceb7ea4399ce27548a9682853363a32f9a1e51');
commit;`},{nombre:"025_permission_caja_split.sql",sql:`begin;
-- Separa caja.movimientos en caja.aportes y caja.retiros, y agrega catalogo.usar.

-- 1. Backfill caja: quienes tenían movimientos reciben ambos nuevos permisos
update public.empresa_miembros
   set permisos = array_remove(permisos, 'caja.movimientos')
               || array['caja.aportes', 'caja.retiros']
 where 'caja.movimientos' = any(permisos);

-- 2. Backfill catalogo: quienes tenían productos.ver reciben catalogo.usar
update public.empresa_miembros
   set permisos = permisos || array['catalogo.usar']
 where 'productos.ver' = any(permisos)
   and not ('catalogo.usar' = any(permisos));

-- 3. SELECT en cierres_caja: aceptar los dos nuevos permisos de caja
drop policy if exists cierres_caja_select on public.cierres_caja;
create policy cierres_caja_select on public.cierres_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'caja.ver')
    or public.tiene_permiso(empresa_id, 'caja.abrir')
    or public.tiene_permiso(empresa_id, 'caja.cerrar')
    or public.tiene_permiso(empresa_id, 'caja.aportes')
    or public.tiene_permiso(empresa_id, 'caja.retiros')
  );

-- 4. SELECT en movimientos_caja: ídem
drop policy if exists movimientos_caja_select on public.movimientos_caja;
create policy movimientos_caja_select on public.movimientos_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'caja.ver')
    or public.tiene_permiso(empresa_id, 'caja.abrir')
    or public.tiene_permiso(empresa_id, 'caja.cerrar')
    or public.tiene_permiso(empresa_id, 'caja.aportes')
    or public.tiene_permiso(empresa_id, 'caja.retiros')
  );

-- 5. INSERT en movimientos_caja: una política por tipo de movimiento.
--    El trigger movimiento_caja_asignar_contexto() fija empresa_id antes de
--    que se evalúe el WITH CHECK, por lo que tiene_permiso() ya lo tiene.
drop policy if exists movimientos_caja_insert on public.movimientos_caja;
create policy movimientos_caja_insert_aporte on public.movimientos_caja
  for insert to authenticated
  with check (tipo = 'Aporte' and public.tiene_permiso(empresa_id, 'caja.aportes'));
create policy movimientos_caja_insert_retiro on public.movimientos_caja
  for insert to authenticated
  with check (tipo = 'Retiro' and public.tiene_permiso(empresa_id, 'caja.retiros'));

;
insert into public.pymex_schema_migrations(version, checksum) values ('025_permission_caja_split.sql', '4f86853a2beb2b218d8799a5ddf52ce641644bd95540e98552abeb4ba358c3e1');
commit;`},{nombre:"026_dashboard_kpis.sql",sql:`begin;
-- Nuevo permiso dashboard.kpis: controla si el empleado ve métricas agregadas
-- del negocio en el dashboard (totales de ventas, ganancias, stock, etc.).
-- El dueño siempre los ve (rol='dueño' implica todos los permisos).

-- Backfill: todos los empleados activos reciben el permiso para no romper
-- el comportamiento existente. El dueño puede quitárselo a quienes prefiera.
UPDATE public.empresa_miembros
   SET permisos = permisos || ARRAY['dashboard.kpis']
 WHERE rol = 'empleado'
   AND estado = 'Activo'
   AND NOT ('dashboard.kpis' = ANY(permisos));

;
insert into public.pymex_schema_migrations(version, checksum) values ('026_dashboard_kpis.sql', 'da49d0664e99c0fd7d03cd2420b2329c256a00bfa866725b83b7aa59c78b22a2');
commit;`},{nombre:"026_dueno_asigna_rol_al_crear.sql",sql:`begin;
-- El dueño puede elegir el rol al crear miembros de su propia empresa.
-- Mantiene intacta la política independiente del superadministrador.
drop policy if exists "empresa_miembros_insert_dueno" on public.empresa_miembros;
create policy "empresa_miembros_insert_dueno"
on public.empresa_miembros
for insert
to authenticated
with check (
  rol in ('empleado', 'dueño')
  and estado = 'Activo'
  and exists (
    select 1
    from public.empresa_miembros dueno
    where dueno.empresa_id = empresa_miembros.empresa_id
      and dueno.usuario_id = auth.uid()
      and dueno.estado = 'Activo'
      and dueno.rol = 'dueño'
  )
);

;
insert into public.pymex_schema_migrations(version, checksum) values ('026_dueno_asigna_rol_al_crear.sql', '8dc9446fe13e3ac85b89e81d879f4b3b48855c58283fd9feacb7a4c5333ee1ec');
commit;`},{nombre:"027_roles_plantilla.sql",sql:`begin;
-- Plantillas de roles: conjuntos reutilizables de permisos que el dueño
-- puede aplicar a sus empleados como punto de partida. Los permisos del
-- empleado siguen siendo individuales (se copian al momento de aplicar la
-- plantilla) y pueden ajustarse sin afectar la plantilla original.

CREATE TABLE IF NOT EXISTS public.roles_plantilla (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  empresa_id bigint NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nombre    text NOT NULL CHECK (char_length(trim(nombre)) BETWEEN 1 AND 60),
  permisos  text[] NOT NULL DEFAULT '{}',
  creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, nombre)
);

ALTER TABLE public.empresa_miembros
  ADD COLUMN IF NOT EXISTS rol_plantilla_id bigint
    REFERENCES public.roles_plantilla(id) ON DELETE SET NULL;

-- RLS
ALTER TABLE public.roles_plantilla ENABLE ROW LEVEL SECURITY;

CREATE POLICY roles_plantilla_select ON public.roles_plantilla
  FOR SELECT TO authenticated
  USING (empresa_id = public.mi_empresa_id());

CREATE POLICY roles_plantilla_insert ON public.roles_plantilla
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id = public.mi_empresa_id()
    AND public.tiene_permiso(public.mi_empresa_id(), 'miembros.gestionar')
  );

CREATE POLICY roles_plantilla_update ON public.roles_plantilla
  FOR UPDATE TO authenticated
  USING (
    empresa_id = public.mi_empresa_id()
    AND public.tiene_permiso(public.mi_empresa_id(), 'miembros.gestionar')
  );

CREATE POLICY roles_plantilla_delete ON public.roles_plantilla
  FOR DELETE TO authenticated
  USING (
    empresa_id = public.mi_empresa_id()
    AND public.tiene_permiso(public.mi_empresa_id(), 'miembros.gestionar')
  );

-- El trigger genérico asignar_empresa_id() ya existe (multiempresa_triggers.sql)
DROP TRIGGER IF EXISTS trg_roles_plantilla_empresa_id ON public.roles_plantilla;
CREATE TRIGGER trg_roles_plantilla_empresa_id
  BEFORE INSERT ON public.roles_plantilla
  FOR EACH ROW EXECUTE FUNCTION public.asignar_empresa_id();

-- Permisos de tabla para el rol autenticado
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roles_plantilla TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.roles_plantilla_id_seq TO authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('027_roles_plantilla.sql', '0f939b85a2c5f46d45a7ec1c756043d4ce210f1417ee78ed83e326c549c44fdf');
commit;`},{nombre:"028_cotizaciones_editar_permiso.sql",sql:`begin;
-- Corrige editar_cotizacion(): usa 'cotizaciones.editar' en vez de
-- 'cotizaciones.crear'. No podemos editar 009_editar_cotizacion.sql (ya
-- aplicado), así que se recrea la función entera con CREATE OR REPLACE.
-- El único cambio funcional está en la línea de tiene_permiso().

create or replace function public.editar_cotizacion(
  p_id             bigint,
  p_cliente_id     bigint,
  p_fecha          date,
  p_observaciones  text,
  p_items          jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id   bigint;
  v_sucursal_id  bigint;
  v_estado       text;
  v_subtotal     numeric(12,2);
  v_distintas    int;
  v_propios      int;
  v_item         jsonb;
  v_producto     record;
  v_cantidad     int;
  v_precio       numeric(12,2);
  v_costo        numeric(12,2);
  v_precio_lista numeric(12,2);
begin
  select empresa_id, sucursal_id, estado
    into v_empresa_id, v_sucursal_id, v_estado
    from cotizaciones where id = p_id for update;
  if not found then
    raise exception 'Cotización no encontrada.';
  end if;
  -- Permiso específico para editar cotizaciones (antes chequeaba cotizaciones.crear).
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.editar') then
    raise exception 'No autorizado.';
  end if;
  if v_sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La cotización no pertenece a la sucursal activa.';
  end if;
  if v_estado <> 'Pendiente' then
    raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  if exists (select 1 from (
    select (it->>'producto_id')::bigint id, count(*) c
      from jsonb_array_elements(p_items) it group by 1
    ) x where c > 1
  ) then
    raise exception 'Cada producto o servicio debe aparecer una sola vez.';
  end if;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
    from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) req
    join productos p on p.id = req.id and p.empresa_id = v_empresa_id and p.estado = 'Activo';
  if v_propios <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if p_cliente_id is not null then
    if not exists (select 1 from clientes where id = p_cliente_id and empresa_id = v_empresa_id) then
      raise exception 'El cliente seleccionado no pertenece a esta empresa.';
    end if;
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_cantidad := (v_item->>'cantidad')::int;
    select id, nombre, tipo, round(precio_venta, 2) as precio_venta
      into v_producto from productos where id = (v_item->>'producto_id')::bigint;
    v_precio_lista := v_producto.precio_venta;
    select case when v_producto.tipo = 'Servicio' then 0 else coalesce(round(
      sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0), 2
    ), 0) end into v_costo
      from entradas e
      where e.producto_id = v_producto.id and e.sucursal_id = v_sucursal_id
        and e.fecha <= p_fecha
        and lower(coalesce(e.observaciones, '')) not like 'entrada compensatoria%';
    v_costo := coalesce(v_costo, 0);
    if v_precio_lista < v_costo then
      raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
        v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
    end if;
    v_precio := round((v_item->>'precio_unitario_historico')::numeric, 2);
    if not (v_precio >= 0) then
      raise exception 'El precio de % no es válido.', v_producto.nombre;
    end if;
    if v_precio < v_costo then
      raise exception 'El precio de % no puede ser menor que su costo (%).',
        v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
    end if;
    if v_precio > v_precio_lista then
      raise exception 'El precio de % no puede superar su precio de venta (%).',
        v_producto.nombre, to_char(v_precio_lista, 'FM999999999990.00');
    end if;
  end loop;

  delete from cotizacion_detalles where cotizacion_id = p_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select p_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         round((it->>'precio_unitario_historico')::numeric, 2),
         round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(p_items) it;

  select coalesce(sum(subtotal_linea), 0) into v_subtotal
    from cotizacion_detalles where cotizacion_id = p_id;

  update cotizaciones set
    cliente_id    = coalesce(p_cliente_id, cliente_id),
    fecha         = p_fecha,
    observaciones = nullif(btrim(coalesce(p_observaciones, '')), ''),
    subtotal      = v_subtotal,
    total         = v_subtotal
  where id = p_id;
end;
$$;

revoke all on function public.editar_cotizacion(bigint, bigint, date, text, jsonb) from public;
grant execute on function public.editar_cotizacion(bigint, bigint, date, text, jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('028_cotizaciones_editar_permiso.sql', '2b544174382b813bfae02dbd6037f8e2aec79aacb9d1709639174748586e6c50');
commit;`},{nombre:"029_datos_reportes_permisos_granulares.sql",sql:`begin;
-- Parchea datos_reportes() para verificar el permiso de cada módulo antes de
-- incluir su sección. Sin esto, cualquier usuario con reportes.ver puede llamar
-- GET /api/reportes/datos y recibir entradas (con costos), salidas, cotizaciones
-- y clientes aunque no tenga permiso individual sobre esos módulos.

create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id  bigint;
  v_sucursal_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  return jsonb_build_object(
    'productos', case when public.tiene_permiso(v_empresa_id, 'productos.ver') then
      coalesce((
        select jsonb_agg(to_jsonb(x) order by x.id)
        from (
          select p.*,
            coalesce(i.cantidad, 0)::int as cantidad_disponible,
            p.cantidad_disponible::int   as cantidad_consolidada,
            greatest(
              coalesce(i.cantidad, 0) - coalesce((
                select sum(cd.cantidad)
                from cotizacion_detalles cd
                join cotizaciones c on c.id = cd.cotizacion_id
                where cd.producto_id = p.id
                  and c.sucursal_id = v_sucursal_id
                  and c.estado = 'Pendiente'
              ), 0),
              0
            )::int as stock_disponible
          from productos p
          left join inventario_sucursal i
            on i.producto_id = p.id and i.sucursal_id = v_sucursal_id
          where p.empresa_id = v_empresa_id
        ) x
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'entradas', case when public.tiene_permiso(v_empresa_id, 'entradas.ver') then
      coalesce((
        select jsonb_agg(e order by e.id)
        from entradas e
        where e.empresa_id = v_empresa_id
          and e.sucursal_id = v_sucursal_id
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'salidas', case when public.tiene_permiso(v_empresa_id, 'salidas.ver') then
      coalesce((
        select jsonb_agg(s order by s.id)
        from salidas s
        where s.empresa_id = v_empresa_id
          and s.sucursal_id = v_sucursal_id
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'cotizaciones', case when public.tiene_permiso(v_empresa_id, 'cotizaciones.ver') then
      coalesce((
        select jsonb_agg(c order by c.id)
        from cotizaciones c
        where c.empresa_id = v_empresa_id
          and c.sucursal_id = v_sucursal_id
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'clientes', case when public.tiene_permiso(v_empresa_id, 'clientes.ver') then
      coalesce((
        select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id)
        from clientes c
        where c.empresa_id = v_empresa_id
      ), '[]'::jsonb)
    else '[]'::jsonb end
  );
end;
$$;

revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('029_datos_reportes_permisos_granulares.sql', 'e9a5d645d503fd0e571150fe0478d814664f8b40462ab4b941e1ec5f3d565baa');
commit;`},{nombre:"030_fix_numeracion_empresa.sql",sql:`begin;
-- Corrige colisión de numeración entre empresas en las funciones que buscan
-- cotización/factura por número. Sin el filtro de empresa_id, dos empresas
-- con el mismo número (p.ej. COT-2026-001) podían interferir entre sí,
-- devolviendo "No autorizado" al dueño legítimo.

-- Redefine usar_cliente_existente_cotizacion (originalmente en 024_qa_hardening.sql)
CREATE OR REPLACE FUNCTION public.usar_cliente_existente_cotizacion(
  p_numero   text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cotizacion  record;
  v_cliente_empresa bigint;
BEGIN
  SELECT id, empresa_id, cliente_id INTO v_cotizacion
    FROM cotizaciones
   WHERE numero_cotizacion = p_numero
     AND empresa_id = public.mi_empresa_id()
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La cotización no existe.';
  END IF;
  IF NOT public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  SELECT empresa_id INTO v_cliente_empresa FROM clientes WHERE id = p_cliente_id;
  IF NOT FOUND OR v_cliente_empresa <> v_cotizacion.empresa_id THEN
    RAISE EXCEPTION 'El cliente seleccionado no pertenece a esta empresa.';
  END IF;

  UPDATE cotizaciones SET cliente_id = p_cliente_id WHERE id = v_cotizacion.id;
END;
$$;

-- Redefine usar_cliente_existente_factura (originalmente en 005_cliente_existente_factura.sql)
CREATE OR REPLACE FUNCTION public.usar_cliente_existente_factura(
  p_numero     text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_factura         record;
  v_cliente_empresa bigint;
BEGIN
  SELECT id, empresa_id, cliente_id INTO v_factura
    FROM facturas
   WHERE numero_factura = p_numero
     AND empresa_id = public.mi_empresa_id()
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La factura no existe.';
  END IF;
  IF NOT public.tiene_permiso(v_factura.empresa_id, 'facturas.crear') THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  SELECT empresa_id INTO v_cliente_empresa FROM clientes WHERE id = p_cliente_id;
  IF NOT FOUND OR v_cliente_empresa <> v_factura.empresa_id THEN
    RAISE EXCEPTION 'El cliente seleccionado no pertenece a esta empresa.';
  END IF;

  UPDATE facturas SET cliente_id = p_cliente_id WHERE id = v_factura.id;
END;
$$;

;
insert into public.pymex_schema_migrations(version, checksum) values ('030_fix_numeracion_empresa.sql', '42c2a27c79f99cffa3c1decba2903c953a51580754a594793148087bc857d677');
commit;`},{nombre:"031_rls_factura_pagos_y_renombrar_indice.sql",sql:`begin;
-- 031_rls_factura_pagos_y_renombrar_indice.sql
--
-- DAT-C2: Políticas RLS explícitas de escritura denegada en factura_pagos.
--   Con RLS habilitado, la ausencia de política ya deniega la operación;
--   estas políticas hacen la intención visible y evitan sorpresas si en el
--   futuro se agrega un GRANT de INSERT/UPDATE accidentalmente.
--   Toda escritura real va por las RPCs SECURITY DEFINER
--   (registrar_pago_factura / eliminar_pago_factura).
--
-- DAT-L11: Renombrar índice legado idx_cotdet_flor → idx_cotdet_producto
--   (el campo se llama producto_id desde la migración multiempresa_schema.sql).

-- DAT-C2 -----------------------------------------------------------------------
drop policy if exists "factura_pagos_insert_deny" on public.factura_pagos;
create policy "factura_pagos_insert_deny" on public.factura_pagos
  for insert to authenticated with check (false);

drop policy if exists "factura_pagos_update_deny" on public.factura_pagos;
create policy "factura_pagos_update_deny" on public.factura_pagos
  for update to authenticated using (false) with check (false);

drop policy if exists "factura_pagos_delete_deny" on public.factura_pagos;
create policy "factura_pagos_delete_deny" on public.factura_pagos
  for delete to authenticated using (false);

-- DAT-L11 -----------------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'idx_cotdet_flor'
  ) then
    alter index public.idx_cotdet_flor rename to idx_cotdet_producto;
  end if;
end;
$$;

;
insert into public.pymex_schema_migrations(version, checksum) values ('031_rls_factura_pagos_y_renombrar_indice.sql', '66dff9eb698f215adb106834de0918aa07596b9cf1f7f72dbd0ed472a21b0fe3');
commit;`},{nombre:"032_limpieza_cliente_temporal.sql",sql:`begin;
-- Conserva el filtro multiempresa agregado por 030_fix_numeracion_empresa.sql
-- y restaura la limpieza del cliente temporal que se perdió en esa redefinición.

CREATE OR REPLACE FUNCTION public.usar_cliente_existente_cotizacion(
  p_numero text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cotizacion record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
BEGIN
  SELECT id, empresa_id, cliente_id INTO v_cotizacion
    FROM cotizaciones
   WHERE numero_cotizacion = p_numero
     AND empresa_id = public.mi_empresa_id()
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La cotización no existe.';
  END IF;
  IF NOT public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  SELECT empresa_id INTO v_cliente_empresa FROM clientes WHERE id = p_cliente_id;
  IF NOT FOUND OR v_cliente_empresa <> v_cotizacion.empresa_id THEN
    RAISE EXCEPTION 'El cliente seleccionado no pertenece a esta empresa.';
  END IF;

  v_cliente_temporal := v_cotizacion.cliente_id;
  UPDATE cotizaciones SET cliente_id = p_cliente_id WHERE id = v_cotizacion.id;

  IF v_cliente_temporal <> p_cliente_id
     AND NOT EXISTS (
       SELECT 1 FROM clientes
        WHERE id = v_cliente_temporal AND nombre = 'Cliente sin especificar'
     )
     AND NOT EXISTS (SELECT 1 FROM cotizaciones WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM facturas WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM citas WHERE cliente_id = v_cliente_temporal)
  THEN
    DELETE FROM clientes WHERE id = v_cliente_temporal;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.usar_cliente_existente_factura(
  p_numero text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_factura record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
BEGIN
  SELECT id, empresa_id, cliente_id INTO v_factura
    FROM facturas
   WHERE numero_factura = p_numero
     AND empresa_id = public.mi_empresa_id()
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La factura no existe.';
  END IF;
  IF NOT public.tiene_permiso(v_factura.empresa_id, 'facturas.crear') THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  SELECT empresa_id INTO v_cliente_empresa FROM clientes WHERE id = p_cliente_id;
  IF NOT FOUND OR v_cliente_empresa <> v_factura.empresa_id THEN
    RAISE EXCEPTION 'El cliente seleccionado no pertenece a esta empresa.';
  END IF;

  v_cliente_temporal := v_factura.cliente_id;
  UPDATE facturas SET cliente_id = p_cliente_id WHERE id = v_factura.id;

  IF v_cliente_temporal <> p_cliente_id
     AND NOT EXISTS (
       SELECT 1 FROM clientes
        WHERE id = v_cliente_temporal AND nombre = 'Cliente sin especificar'
     )
     AND NOT EXISTS (SELECT 1 FROM cotizaciones WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM facturas WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM citas WHERE cliente_id = v_cliente_temporal)
  THEN
    DELETE FROM clientes WHERE id = v_cliente_temporal;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.usar_cliente_existente_cotizacion(text, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usar_cliente_existente_cotizacion(text, bigint) TO authenticated;
REVOKE ALL ON FUNCTION public.usar_cliente_existente_factura(text, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usar_cliente_existente_factura(text, bigint) TO authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('032_limpieza_cliente_temporal.sql', 'ec0700143393d8e5f9b52061d1e906d84024ebba3bf78a3cb615c9a4ebaffcf9');
commit;`},{nombre:"033_servicios_costos_y_cobros.sql",sql:`begin;
-- Servicios sin unidades, costo histórico y cobros auditables con anticipos.

alter table public.productos
  add column if not exists costo_estimado numeric(12,2) not null default 0
    check (costo_estimado >= 0);

alter table public.cotizacion_detalles
  add column if not exists costo_unitario_historico numeric(12,2) not null default 0
    check (costo_unitario_historico >= 0);
alter table public.factura_detalles
  add column if not exists costo_unitario_historico numeric(12,2) not null default 0
    check (costo_unitario_historico >= 0);

alter table public.cotizaciones
  add column if not exists fecha_vencimiento date,
  add column if not exists condiciones_pago text;

create or replace function public._registrar_venta_productos(p_items jsonb,p_observaciones text,p_fecha date)
returns void language plpgsql security definer set search_path=public as $$
declare r record;
begin
 for r in select (it->>'producto_id')::bigint producto_id,(it->>'cantidad')::int cantidad
   from jsonb_array_elements(p_items) it join productos p on p.id=(it->>'producto_id')::bigint and p.tipo='Producto'
 loop
  insert into salidas(fecha,producto_id,cantidad,motivo,observaciones) values(p_fecha,r.producto_id,r.cantidad,'Venta',p_observaciones);
  update productos set cantidad_disponible=cantidad_disponible-r.cantidad,actualizado_en=now() where id=r.producto_id;
 end loop;
end; $$;

create or replace function public._revertir_venta_productos(p_items jsonb,p_observaciones text,p_fecha date)
returns void language plpgsql security definer set search_path=public as $$
declare r record;
begin
 for r in select (it->>'producto_id')::bigint producto_id,(it->>'cantidad')::int cantidad
   from jsonb_array_elements(p_items) it join productos p on p.id=(it->>'producto_id')::bigint and p.tipo='Producto'
 loop
  insert into entradas(fecha,producto_id,cantidad,precio_compra_historico,observaciones,tipo_movimiento)
  values(p_fecha,r.producto_id,r.cantidad,coalesce((select e.precio_compra_historico from entradas e where e.producto_id=r.producto_id order by e.id desc limit 1),0),p_observaciones,'Compensatoria');
  update productos set cantidad_disponible=cantidad_disponible+r.cantidad,actualizado_en=now() where id=r.producto_id;
 end loop;
end; $$;

alter table public.factura_pagos
  add column if not exists numero_recibo text,
  add column if not exists referencia text,
  add column if not exists descripcion_metodo text,
  add column if not exists registrado_por uuid references auth.users(id) on delete restrict,
  add column if not exists anulado_por uuid references auth.users(id) on delete restrict,
  add column if not exists anulado_en timestamptz,
  add column if not exists motivo_anulacion text;

revoke all on function public.eliminar_pago_factura(bigint) from public, authenticated;

create unique index if not exists idx_factura_pagos_empresa_recibo
  on public.factura_pagos(empresa_id, numero_recibo) where numero_recibo is not null;

create or replace function public.factura_pagos_completar_auditoria()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_anio text; v_next int;
begin
  if new.registrado_por is null then new.registrado_por := auth.uid(); end if;
  if new.numero_recibo is null then
    v_anio := to_char(coalesce(new.fecha,current_date),'YYYY');
    perform pg_advisory_xact_lock(hashtext('recibo:'||new.empresa_id::text||':'||v_anio));
    select coalesce(max((substring(numero_recibo from '(\\d+)$'))::int),0)+1 into v_next
      from factura_pagos where empresa_id=new.empresa_id and numero_recibo like 'REC-'||v_anio||'-%';
    new.numero_recibo := 'REC-'||v_anio||'-'||lpad(v_next::text,4,'0');
  end if;
  return new;
end; $$;
drop trigger if exists trg_10_factura_pagos_auditoria on public.factura_pagos;
create trigger trg_10_factura_pagos_auditoria before insert on public.factura_pagos
for each row execute function public.factura_pagos_completar_auditoria();

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then
    if new.cantidad<>1 then raise exception 'Los servicios deben registrarse una sola vez y no admiten cantidades.'; end if;
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico := round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico < new.costo_unitario_historico then
      raise exception 'El precio del servicio no puede ser menor que su costo estimado.';
    end if;
    new.subtotal_linea := round(new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;
drop trigger if exists trg_30_cotizacion_detalle_servicio on public.cotizacion_detalles;
create trigger trg_30_cotizacion_detalle_servicio before insert or update on public.cotizacion_detalles
for each row execute function public.validar_detalle_servicio();
drop trigger if exists trg_30_factura_detalle_servicio on public.factura_detalles;
create trigger trg_30_factura_detalle_servicio before insert or update on public.factura_detalles
for each row execute function public.validar_detalle_servicio();

create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,p_sucursal_id bigint,p_fecha date,p_cantidad integer
) returns numeric language plpgsql security definer set search_path=public stable as $$
declare v_producto record; v_costo numeric(12,2); v_factor numeric;
begin
  select tipo,precio_venta,costo_estimado into v_producto from productos where id=p_producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then return greatest(round(v_producto.precio_venta,2),round(v_producto.costo_estimado,2)); end if;
  select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0)
    into v_costo from entradas where producto_id=p_producto_id and sucursal_id=p_sucursal_id
      and fecha<=p_fecha and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%';
  v_factor:=case when p_cantidad>=24 then .85 when p_cantidad>=12 then .90 when p_cantidad>=6 then .95 else 1 end;
  return greatest(round(v_producto.precio_venta*v_factor,2),coalesce(v_costo,0));
end; $$;

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_documento record; v_item jsonb; v_producto record;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_actualizadas int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end) then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
  end if;
  if not found then raise exception 'El documento no existe.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where cotizacion_id=v_documento.id and producto_id=v_producto.id;
    else
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where factura_id=v_documento.id and producto_id=v_producto.id;
    end if;
    get diagnostics v_actualizadas=row_count;
    if v_actualizadas<>1 then raise exception 'No se pudo aplicar el precio a una línea del documento.'; end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

create table if not exists public.anticipos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references empresas(id) on delete cascade,
  sucursal_id bigint not null references sucursales(id) on delete restrict,
  cliente_id bigint not null references clientes(id) on delete restrict,
  cotizacion_id bigint references cotizaciones(id) on delete restrict,
  cita_id bigint references citas(id) on delete restrict,
  numero_recibo text not null,
  fecha date not null,
  monto numeric(12,2) not null check(monto>0),
  metodo_pago text not null check(metodo_pago in('Efectivo','Transferencia','Tarjeta','Otro')),
  referencia text,
  descripcion_metodo text,
  observaciones text,
  estado text not null default 'Activo' check(estado in('Activo','Anulado')),
  registrado_por uuid not null references auth.users(id) on delete restrict,
  anulado_por uuid references auth.users(id) on delete restrict,
  anulado_en timestamptz,
  motivo_anulacion text,
  creado_en timestamptz not null default now(),
  unique(empresa_id,numero_recibo),
  check(num_nonnulls(cotizacion_id,cita_id)=1)
);
create table if not exists public.anticipo_aplicaciones (
  id bigint generated always as identity primary key,
  anticipo_id bigint not null references anticipos(id) on delete restrict,
  factura_id bigint not null references facturas(id) on delete restrict,
  monto numeric(12,2) not null check(monto>0),
  aplicado_por uuid not null references auth.users(id) on delete restrict,
  creado_en timestamptz not null default now(),
  unique(anticipo_id,factura_id)
);
create index if not exists idx_anticipos_sucursal_fecha on anticipos(sucursal_id,fecha desc);
create index if not exists idx_anticipo_aplicaciones_factura on anticipo_aplicaciones(factura_id);
alter table anticipos enable row level security;
alter table anticipo_aplicaciones enable row level security;
create policy anticipos_lectura on anticipos for select to authenticated using(
  public.tiene_permiso(empresa_id,'anticipos.ver') or public.tiene_permiso(empresa_id,'facturas.crear')
);
create policy anticipos_insertar on anticipos for insert to authenticated with check(
  empresa_id=public.mi_empresa_id() and sucursal_id=public.mi_sucursal_id()
  and registrado_por=auth.uid() and public.tiene_permiso(empresa_id,'anticipos.registrar')
);
create policy anticipos_actualizar on anticipos for update to authenticated using(
  empresa_id=public.mi_empresa_id() and sucursal_id=public.mi_sucursal_id()
  and (public.tiene_permiso(empresa_id,'anticipos.anular') or public.tiene_permiso(empresa_id,'anticipos.aplicar') or public.tiene_permiso(empresa_id,'facturas.crear'))
) with check(empresa_id=public.mi_empresa_id() and sucursal_id=public.mi_sucursal_id());
create policy anticipo_aplicaciones_lectura on anticipo_aplicaciones for select to authenticated using(exists(select 1 from anticipos a where a.id=anticipo_id and (
  public.tiene_permiso(a.empresa_id,'anticipos.ver') or public.tiene_permiso(a.empresa_id,'anticipos.anular') or public.tiene_permiso(a.empresa_id,'anticipos.aplicar') or public.tiene_permiso(a.empresa_id,'facturas.crear')
)));
create policy anticipo_aplicaciones_insertar on anticipo_aplicaciones for insert to authenticated with check(
  aplicado_por=auth.uid() and exists(select 1 from anticipos a where a.id=anticipo_id and a.empresa_id=public.mi_empresa_id() and a.sucursal_id=public.mi_sucursal_id()
    and (public.tiene_permiso(a.empresa_id,'anticipos.aplicar') or public.tiene_permiso(a.empresa_id,'facturas.crear')))
);
create policy anticipo_aplicaciones_actualizar on anticipo_aplicaciones for update to authenticated using(
  exists(select 1 from anticipos a where a.id=anticipo_id and a.empresa_id=public.mi_empresa_id() and a.sucursal_id=public.mi_sucursal_id()
    and public.tiene_permiso(a.empresa_id,'anticipos.aplicar'))
) with check(exists(select 1 from anticipos a where a.id=anticipo_id and a.empresa_id=public.mi_empresa_id() and a.sucursal_id=public.mi_sucursal_id()));

create or replace function public.saldo_pagos_por_factura()
returns table(factura_id bigint,pagado numeric,saldo numeric) language sql security definer set search_path=public stable as $$
 select f.id,
   (coalesce(p.pagado,0)+coalesce(a.aplicado,0))::numeric(12,2),
   greatest(f.total-coalesce(p.pagado,0)-coalesce(a.aplicado,0),0)::numeric(12,2)
 from facturas f
 left join(select factura_id,sum(monto) pagado from factura_pagos where estado='Activo' group by factura_id)p on p.factura_id=f.id
 left join(select aa.factura_id,sum(aa.monto) aplicado from anticipo_aplicaciones aa join anticipos a on a.id=aa.anticipo_id and a.estado='Activo' group by aa.factura_id)a on a.factura_id=f.id;
$$;

create or replace function public.actualizar_condiciones_documento(
 p_tipo text,p_numero text,p_fecha_vencimiento date,p_condiciones_pago text
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_fecha date; v_permitido boolean;
begin
 v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
 if v_empresa_id is null or v_sucursal_id is null then raise exception 'No hay una empresa y sucursal activas.'; end if;
 if p_tipo='cotizacion' then
  v_permitido:=public.tiene_permiso(v_empresa_id,'cotizaciones.crear') or public.tiene_permiso(v_empresa_id,'cotizaciones.editar');
  select fecha into v_fecha from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not v_permitido then raise exception 'No autorizado.'; end if;
  if p_fecha_vencimiento is not null and p_fecha_vencimiento<v_fecha then raise exception 'El vencimiento no puede ser anterior a la cotización.'; end if;
  update cotizaciones set fecha_vencimiento=p_fecha_vencimiento,condiciones_pago=nullif(btrim(coalesce(p_condiciones_pago,'')),'') where numero_cotizacion=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
 elsif p_tipo='factura' then
  if not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  select fecha into v_fecha from facturas where numero_factura=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
  if not found then raise exception 'La factura no existe.'; end if;
  if p_fecha_vencimiento is not null and p_fecha_vencimiento<v_fecha then raise exception 'El vencimiento no puede ser anterior a la factura.'; end if;
  update facturas set fecha_vencimiento=p_fecha_vencimiento,condiciones_pago=nullif(btrim(coalesce(p_condiciones_pago,'')),'') where numero_factura=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
 else raise exception 'El tipo de documento no es válido.';
 end if;
end; $$;
revoke all on function public.actualizar_condiciones_documento(text,text,date,text) from public;
grant execute on function public.actualizar_condiciones_documento(text,text,date,text) to authenticated;

create or replace function public.sincronizar_factura_desde_cotizacion(p_numero text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_empresa_id bigint;
begin
 v_empresa_id:=public.mi_empresa_id();
 select f.id,f.cotizacion_id,f.sucursal_id into v_factura from facturas f where f.numero_factura=p_numero and f.empresa_id=v_empresa_id for update;
 if not found or v_factura.cotizacion_id is null then raise exception 'La factura derivada no existe.'; end if;
 if v_factura.sucursal_id<>public.mi_sucursal_id() or not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
 update factura_detalles fd set costo_unitario_historico=cd.costo_unitario_historico
   from cotizacion_detalles cd where fd.factura_id=v_factura.id and cd.cotizacion_id=v_factura.cotizacion_id and cd.producto_id=fd.producto_id;
 update facturas f set fecha_vencimiento=case when c.fecha_vencimiento is null then null else greatest(c.fecha_vencimiento,f.fecha) end,condiciones_pago=c.condiciones_pago
   from cotizaciones c where f.id=v_factura.id and c.id=v_factura.cotizacion_id;
end; $$;
revoke all on function public.sincronizar_factura_desde_cotizacion(text) from public;
grant execute on function public.sincronizar_factura_desde_cotizacion(text) to authenticated;

create or replace function public.aplicar_anticipos_cotizacion(p_factura_id bigint,p_cotizacion_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_anticipo record; v_restante numeric(12,2); v_aplicar numeric(12,2);
begin
 select id,empresa_id,sucursal_id,cliente_id,cotizacion_id,total into v_factura from facturas where id=p_factura_id for update;
 if not found or v_factura.cotizacion_id<>p_cotizacion_id then raise exception 'La factura no corresponde a la cotización.'; end if;
 if v_factura.empresa_id<>public.mi_empresa_id() or v_factura.sucursal_id<>public.mi_sucursal_id() or not public.tiene_permiso(v_factura.empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
 select greatest(coalesce(saldo,v_factura.total),0) into v_restante from public.saldo_pagos_por_factura() where factura_id=v_factura.id;
 for v_anticipo in
  select a.id,greatest(a.monto-coalesce((select sum(aa.monto) from anticipo_aplicaciones aa where aa.anticipo_id=a.id),0),0) disponible
    from anticipos a where a.cotizacion_id=p_cotizacion_id and a.cliente_id=v_factura.cliente_id and a.empresa_id=v_factura.empresa_id and a.sucursal_id=v_factura.sucursal_id and a.estado='Activo'
    order by a.fecha,a.id for update
 loop
  exit when v_restante<=0;
  v_aplicar:=round(least(v_restante,v_anticipo.disponible),2);
  if v_aplicar>0 then
   insert into anticipo_aplicaciones(anticipo_id,factura_id,monto,aplicado_por) values(v_anticipo.id,v_factura.id,v_aplicar,auth.uid())
   on conflict(anticipo_id,factura_id) do update set monto=anticipo_aplicaciones.monto+excluded.monto;
   v_restante:=round(v_restante-v_aplicar,2);
  end if;
 end loop;
end; $$;
revoke all on function public.aplicar_anticipos_cotizacion(bigint,bigint) from public;
grant execute on function public.aplicar_anticipos_cotizacion(bigint,bigint) to authenticated;

create or replace function public.liberar_anticipos_factura_anulada()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.estado='Anulada' and old.estado is distinct from new.estado then
  delete from anticipo_aplicaciones where factura_id=new.id;
 end if;
 return new;
end; $$;
drop trigger if exists trg_90_liberar_anticipos_factura on facturas;
create trigger trg_90_liberar_anticipos_factura after update of estado on facturas
for each row execute function public.liberar_anticipos_factura_anulada();

create or replace function public.registrar_pago_factura(
 p_factura_id bigint,p_monto numeric,p_metodo_pago text,p_fecha date,p_observaciones text,
 p_referencia text default null,p_descripcion_metodo text default null
) returns bigint language plpgsql security definer set search_path=public as $$
declare v_factura record; v_pagado numeric; v_id bigint; v_metodo text;
begin
 select id,empresa_id,sucursal_id,total,estado into v_factura from facturas where id=p_factura_id for update;
 if not found then raise exception 'La factura no existe.'; end if;
 if not public.tiene_permiso(v_factura.empresa_id,'facturas.registrar_pago') then raise exception 'No autorizado.'; end if;
 if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
 if v_factura.estado<>'Emitida' then raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.'; end if;
 if p_monto is null or p_monto<=0 then raise exception 'El monto debe ser mayor que cero.'; end if;
 if p_fecha is null or p_fecha>current_date then raise exception 'La fecha del pago no puede ser futura.'; end if;
 v_metodo:=coalesce(nullif(btrim(p_metodo_pago),''),'Efectivo');
 if v_metodo not in('Efectivo','Transferencia','Tarjeta','Otro') then raise exception 'El método de pago no es válido.'; end if;
 if v_metodo in('Transferencia','Tarjeta') and coalesce(btrim(p_referencia),'')='' then raise exception 'La referencia del pago es obligatoria.'; end if;
 if v_metodo='Otro' and coalesce(btrim(p_descripcion_metodo),'')='' then raise exception 'Describe el método de pago utilizado.'; end if;
 select coalesce(pagado,0) into v_pagado from public.saldo_pagos_por_factura() where factura_id=p_factura_id;
 if v_pagado+p_monto>v_factura.total then raise exception 'El monto excede el saldo pendiente de la factura.'; end if;
 insert into factura_pagos(factura_id,fecha,monto,metodo_pago,referencia,descripcion_metodo,observaciones)
 values(p_factura_id,p_fecha,round(p_monto,2),v_metodo,nullif(btrim(p_referencia),''),nullif(btrim(p_descripcion_metodo),''),nullif(btrim(p_observaciones),'')) returning id into v_id;
 return v_id;
end; $$;

create or replace function public.anular_pago_factura(p_pago_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_pago record;
begin
 select p.id,p.empresa_id,p.estado,f.sucursal_id into v_pago from factura_pagos p join facturas f on f.id=p.factura_id where p.id=p_pago_id for update;
 if not found then raise exception 'El pago no existe.'; end if;
 if not public.tiene_permiso(v_pago.empresa_id,'facturas.anular_pago') then raise exception 'No autorizado.'; end if;
 if v_pago.sucursal_id<>public.mi_sucursal_id() then raise exception 'El pago no pertenece a la sucursal activa.'; end if;
 if v_pago.estado='Anulado' then raise exception 'El pago ya fue anulado.'; end if;
 if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la anulación.'; end if;
 update factura_pagos set estado='Anulado',motivo_anulacion=btrim(p_motivo),anulado_por=auth.uid(),anulado_en=now() where id=p_pago_id;
end; $$;

revoke all on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) from public;
grant execute on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) to authenticated;
revoke all on function public.anular_pago_factura(bigint,text) from public;
grant execute on function public.anular_pago_factura(bigint,text) to authenticated;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from(select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1)x where c>1) then raise exception 'Cada producto o servicio debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
 select p_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(p_items)it;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;
revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('033_servicios_costos_y_cobros.sql', '05cd9b657945bf0967d52c57b0ec7dbac1c97aadae55508c6ce8adf830148425');
commit;`},{nombre:"034_correcciones_cobros_y_anticipos.sql",sql:`begin;
-- Cierra reglas de ciclo de vida, auditoría y permisos de cobros y anticipos.

-- La firma antigua omitía referencia, descripción del método y validaciones nuevas.
revoke all on function public.registrar_pago_factura(bigint,numeric,text,date,text) from public, authenticated;

alter table public.factura_pagos
  add constraint factura_pagos_metodo_detalle_chk check (
    (metodo_pago not in ('Transferencia','Tarjeta') or nullif(btrim(referencia),'') is not null)
    and (metodo_pago <> 'Otro' or nullif(btrim(descripcion_metodo),'') is not null)
  ) not valid;

alter table public.anticipos
  add constraint anticipos_metodo_detalle_chk check (
    (metodo_pago not in ('Transferencia','Tarjeta') or nullif(btrim(referencia),'') is not null)
    and (metodo_pago <> 'Otro' or nullif(btrim(descripcion_metodo),'') is not null)
  ) not valid;

drop policy if exists anticipos_insertar on public.anticipos;
drop policy if exists anticipos_actualizar on public.anticipos;
drop policy if exists anticipo_aplicaciones_insertar on public.anticipo_aplicaciones;
drop policy if exists anticipo_aplicaciones_actualizar on public.anticipo_aplicaciones;
revoke insert, update, delete on public.anticipos from authenticated;
revoke insert, update, delete on public.anticipo_aplicaciones from authenticated;

create or replace function public.registrar_anticipo(
  p_cotizacion_id bigint,
  p_cita_id bigint,
  p_fecha date,
  p_monto numeric,
  p_metodo_pago text,
  p_referencia text default null,
  p_descripcion_metodo text default null,
  p_observaciones text default null
) returns bigint
language plpgsql security definer set search_path=public as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_total numeric(12,2);
  v_estado text; v_metodo text; v_anticipado numeric(12,2); v_anio text; v_next int;
  v_numero text; v_id bigint;
begin
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null then raise exception 'No hay una empresa y sucursal activas.'; end if;
  if not public.tiene_permiso(v_empresa_id,'anticipos.registrar') then raise exception 'No autorizado.'; end if;
  if num_nonnulls(p_cotizacion_id,p_cita_id)<>1 then raise exception 'Selecciona una cotización o cita para el anticipo.'; end if;
  if p_fecha is null or p_fecha>current_date then raise exception 'La fecha del anticipo no puede ser futura.'; end if;
  if p_monto is null or round(p_monto,2)<=0 then raise exception 'El monto debe ser mayor que cero.'; end if;
  v_metodo:=coalesce(nullif(btrim(p_metodo_pago),''),'Efectivo');
  if v_metodo not in('Efectivo','Transferencia','Tarjeta','Otro') then raise exception 'El método de pago no es válido.'; end if;
  if v_metodo in('Transferencia','Tarjeta') and nullif(btrim(p_referencia),'') is null then raise exception 'La referencia del anticipo es obligatoria.'; end if;
  if v_metodo='Otro' and nullif(btrim(p_descripcion_metodo),'') is null then raise exception 'Describe el método de pago utilizado.'; end if;

  if p_cotizacion_id is not null then
    select cliente_id,empresa_id,sucursal_id,total,estado into v_cliente_id,v_empresa_id,v_sucursal_id,v_total,v_estado
      from cotizaciones where id=p_cotizacion_id for update;
    if not found or v_cliente_id is null or v_empresa_id<>public.mi_empresa_id() or v_sucursal_id<>public.mi_sucursal_id() then
      raise exception 'La cotización no pertenece a la empresa y sucursal activas o no tiene cliente.';
    end if;
    if v_estado='Rechazada' then raise exception 'No se pueden registrar anticipos en una cotización rechazada.'; end if;
    if exists(select 1 from facturas where cotizacion_id=p_cotizacion_id and estado='Emitida') then
      raise exception 'La cotización ya fue facturada y no admite nuevos anticipos.';
    end if;
    select coalesce(sum(monto),0) into v_anticipado from anticipos
      where cotizacion_id=p_cotizacion_id and estado='Activo';
    if v_anticipado+round(p_monto,2)>v_total then
      raise exception 'El anticipo excede el monto pendiente de la cotización.';
    end if;
  else
    select cliente_id,empresa_id,sucursal_id into v_cliente_id,v_empresa_id,v_sucursal_id
      from citas where id=p_cita_id for update;
    if not found or v_cliente_id is null or v_empresa_id<>public.mi_empresa_id() or v_sucursal_id<>public.mi_sucursal_id() then
      raise exception 'La cita no pertenece a la empresa y sucursal activas o no tiene cliente.';
    end if;
  end if;

  v_anio:=to_char(p_fecha,'YYYY');
  perform pg_advisory_xact_lock(hashtext('anticipo:'||v_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_recibo from '(\\d+)$'))::int),0)+1 into v_next
    from anticipos where empresa_id=v_empresa_id and numero_recibo like 'ANT-'||v_anio||'-%';
  v_numero:='ANT-'||v_anio||'-'||lpad(v_next::text,4,'0');
  insert into anticipos(empresa_id,sucursal_id,cliente_id,cotizacion_id,cita_id,numero_recibo,fecha,monto,metodo_pago,referencia,descripcion_metodo,observaciones,registrado_por)
  values(v_empresa_id,v_sucursal_id,v_cliente_id,p_cotizacion_id,p_cita_id,v_numero,p_fecha,round(p_monto,2),v_metodo,
    nullif(btrim(p_referencia),''),nullif(btrim(p_descripcion_metodo),''),nullif(btrim(p_observaciones),''),auth.uid())
  returning id into v_id;
  return v_id;
end; $$;

create or replace function public.anular_anticipo(p_anticipo_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_anticipo record;
begin
  select id,empresa_id,sucursal_id,estado into v_anticipo from anticipos where id=p_anticipo_id for update;
  if not found then raise exception 'El anticipo no existe.'; end if;
  if v_anticipo.empresa_id<>public.mi_empresa_id() or v_anticipo.sucursal_id<>public.mi_sucursal_id()
     or not public.tiene_permiso(v_anticipo.empresa_id,'anticipos.anular') then raise exception 'No autorizado.'; end if;
  if v_anticipo.estado<>'Activo' then raise exception 'El anticipo ya fue anulado.'; end if;
  if exists(select 1 from anticipo_aplicaciones where anticipo_id=p_anticipo_id) then
    raise exception 'No se puede anular un anticipo que está aplicado a una factura.';
  end if;
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la anulación.'; end if;
  update anticipos set estado='Anulado',motivo_anulacion=btrim(p_motivo),anulado_por=auth.uid(),anulado_en=now()
    where id=p_anticipo_id;
end; $$;

create or replace function public.aplicar_anticipo_factura(p_anticipo_id bigint,p_factura_id bigint,p_monto numeric default null)
returns bigint language plpgsql security definer set search_path=public as $$
declare v_anticipo record; v_factura record; v_disponible numeric(12,2); v_saldo numeric(12,2); v_monto numeric(12,2); v_id bigint;
begin
  select * into v_anticipo from anticipos where id=p_anticipo_id for update;
  if not found or v_anticipo.estado<>'Activo' then raise exception 'El anticipo no está disponible.'; end if;
  if v_anticipo.empresa_id<>public.mi_empresa_id() or v_anticipo.sucursal_id<>public.mi_sucursal_id()
     or not public.tiene_permiso(v_anticipo.empresa_id,'anticipos.aplicar') then raise exception 'No autorizado.'; end if;
  select * into v_factura from facturas where id=p_factura_id for update;
  if not found or v_factura.estado<>'Emitida' or v_factura.empresa_id<>v_anticipo.empresa_id
     or v_factura.sucursal_id<>v_anticipo.sucursal_id or v_factura.cliente_id<>v_anticipo.cliente_id then
    raise exception 'La factura no corresponde al cliente, empresa y sucursal del anticipo.';
  end if;
  select greatest(v_anticipo.monto-coalesce(sum(monto),0),0) into v_disponible
    from anticipo_aplicaciones where anticipo_id=v_anticipo.id;
  select greatest(coalesce(saldo,v_factura.total),0) into v_saldo
    from public.saldo_pagos_por_factura() where factura_id=v_factura.id;
  v_monto:=round(least(coalesce(p_monto,v_disponible),v_disponible,v_saldo),2);
  if v_monto<=0 then raise exception 'El anticipo o la factura ya no tienen saldo disponible.'; end if;
  insert into anticipo_aplicaciones(anticipo_id,factura_id,monto,aplicado_por)
    values(v_anticipo.id,v_factura.id,v_monto,auth.uid())
    on conflict(anticipo_id,factura_id) do update set monto=anticipo_aplicaciones.monto+excluded.monto
    returning id into v_id;
  return v_id;
end; $$;

revoke all on function public.registrar_anticipo(bigint,bigint,date,numeric,text,text,text,text) from public;
grant execute on function public.registrar_anticipo(bigint,bigint,date,numeric,text,text,text,text) to authenticated;
revoke all on function public.anular_anticipo(bigint,text) from public;
grant execute on function public.anular_anticipo(bigint,text) to authenticated;
revoke all on function public.aplicar_anticipo_factura(bigint,bigint,numeric) from public;
grant execute on function public.aplicar_anticipo_factura(bigint,bigint,numeric) to authenticated;

create or replace function public.cambiar_estado_cotizacion(p_id bigint,p_nuevo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  if p_nuevo not in('Pendiente','Aprobada','Rechazada') then raise exception 'Estado inválido.'; end if;
  select id,empresa_id,sucursal_id,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'Cotización no encontrada.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'cotizaciones.cambiar_estado') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado=p_nuevo then return; end if;
  if p_nuevo='Rechazada' and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then
    raise exception 'Anula los anticipos activos antes de rechazar la cotización.';
  end if;
  update cotizaciones set estado=p_nuevo where id=p_id;
end; $$;
revoke all on function public.cambiar_estado_cotizacion(bigint,text) from public;
grant execute on function public.cambiar_estado_cotizacion(bigint,text) to authenticated;

create or replace function public.anular_factura(p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_items jsonb;
begin
  select id,empresa_id,sucursal_id,numero_factura,estado into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado='Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos where id in(select producto_id from factura_detalles where factura_id=p_id) order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad)) into v_items
    from(select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=p_id group by producto_id)x;
  perform public._revertir_venta_productos(v_items,'Entrada compensatoria por anulación de la factura '||coalesce(v_factura.numero_factura,''),current_date);
  update factura_pagos set estado='Anulado',motivo_anulacion='Factura anulada: '||coalesce(v_factura.numero_factura,''),
    anulado_por=auth.uid(),anulado_en=now() where factura_id=p_id and estado='Activo';
  update facturas set estado='Anulada' where id=p_id;
end; $$;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('034_correcciones_cobros_y_anticipos.sql', '59c23f822b1b8bf5dbcb17dc07cff7308fb672ad6ea8016aa95e851ebd681afa');
commit;`},{nombre:"035_estructura_clientes.sql",sql:`begin;
-- Datos comerciales y de contacto estructurados para clientes.

alter table public.clientes
  add column if not exists rnc text,
  add column if not exists persona_contacto text;

create or replace function public.clientes_normalizar_datos()
returns trigger language plpgsql set search_path=public as $$
begin
  new.rnc:=nullif(regexp_replace(coalesce(new.rnc,''),'[^0-9]','','g'),'');
  new.persona_contacto:=nullif(btrim(coalesce(new.persona_contacto,'')),'');
  new.telefono:=btrim(new.telefono);
  new.correo:=nullif(lower(btrim(coalesce(new.correo,''))),'');
  new.direccion:=nullif(btrim(coalesce(new.direccion,'')),'');
  return new;
end; $$;

drop trigger if exists clientes_normalizar_datos_trigger on public.clientes;
create trigger clientes_normalizar_datos_trigger
before insert or update of rnc,persona_contacto,telefono,correo,direccion on public.clientes
for each row execute function public.clientes_normalizar_datos();

alter table public.clientes
  add constraint clientes_rnc_formato_chk check(rnc is null or rnc ~ '^([0-9]{9}|[0-9]{11})$') not valid,
  add constraint clientes_contacto_longitud_chk check(persona_contacto is null or char_length(persona_contacto) between 2 and 160) not valid;

create unique index if not exists idx_clientes_empresa_rnc_unico
  on public.clientes(empresa_id,rnc) where rnc is not null;

;
insert into public.pymex_schema_migrations(version, checksum) values ('035_estructura_clientes.sql', 'dab4f7f9b7db12f523edba14b97b5c900d517de9b34ced905c47183ff493c80a');
commit;`},{nombre:"036_datos_empresa.sql",sql:`begin;
-- Datos fiscales, comerciales y de contacto de cada empresa.

alter table public.empresas
  add column if not exists razon_social text,
  add column if not exists rnc text,
  add column if not exists direccion text,
  add column if not exists telefono text,
  add column if not exists whatsapp text,
  add column if not exists correo text,
  add column if not exists sitio_web text,
  add column if not exists instagram text,
  add column if not exists facebook text,
  add column if not exists mensaje_documentos text,
  add column if not exists mostrar_direccion_documentos boolean not null default false;

create or replace function public.empresas_normalizar_datos()
returns trigger language plpgsql set search_path=public as $$
begin
  new.nombre:=btrim(new.nombre);
  new.razon_social:=nullif(btrim(coalesce(new.razon_social,'')),'');
  new.rnc:=nullif(regexp_replace(coalesce(new.rnc,''),'[^0-9]','','g'),'');
  new.direccion:=nullif(btrim(coalesce(new.direccion,'')),'');
  new.telefono:=nullif(btrim(coalesce(new.telefono,'')),'');
  new.whatsapp:=nullif(btrim(coalesce(new.whatsapp,'')),'');
  new.correo:=nullif(lower(btrim(coalesce(new.correo,''))),'');
  new.sitio_web:=nullif(btrim(coalesce(new.sitio_web,'')),'');
  new.instagram:=nullif(btrim(coalesce(new.instagram,'')),'');
  new.facebook:=nullif(btrim(coalesce(new.facebook,'')),'');
  new.mensaje_documentos:=nullif(btrim(coalesce(new.mensaje_documentos,'')),'');
  return new;
end; $$;

drop trigger if exists empresas_normalizar_datos_trigger on public.empresas;
create trigger empresas_normalizar_datos_trigger
before insert or update of nombre,razon_social,rnc,direccion,telefono,whatsapp,correo,sitio_web,instagram,facebook,mensaje_documentos on public.empresas
for each row execute function public.empresas_normalizar_datos();

alter table public.empresas
  add constraint empresas_rnc_formato_chk check(rnc is null or rnc ~ '^([0-9]{9}|[0-9]{11})$') not valid,
  add constraint empresas_datos_longitud_chk check(
    char_length(nombre) between 2 and 160
    and (razon_social is null or char_length(razon_social) between 2 and 160)
    and (direccion is null or char_length(direccion) <= 500)
    and (telefono is null or char_length(telefono) <= 40)
    and (whatsapp is null or char_length(whatsapp) <= 40)
    and (correo is null or char_length(correo) <= 254)
    and (sitio_web is null or char_length(sitio_web) <= 300)
    and (instagram is null or char_length(instagram) <= 200)
    and (facebook is null or char_length(facebook) <= 200)
    and (mensaje_documentos is null or char_length(mensaje_documentos) <= 300)
  ) not valid;

;
insert into public.pymex_schema_migrations(version, checksum) values ('036_datos_empresa.sql', 'b1bc8dfee92a11f92e99783e2c89d81a4c1f1f745e88eb5de76a6660cdb227c6');
commit;`},{nombre:"037_fecha_pago_factura.sql",sql:`begin;
-- Impide registrar cobros antes de la fecha de emisión de la factura.
create or replace function public.registrar_pago_factura(
  p_factura_id bigint,
  p_monto numeric,
  p_metodo_pago text,
  p_fecha date,
  p_observaciones text,
  p_referencia text default null,
  p_descripcion_metodo text default null
) returns bigint
language plpgsql security definer set search_path=public as $$
declare
  v_factura record;
  v_pagado numeric;
  v_id bigint;
  v_metodo text;
begin
  select id, empresa_id, sucursal_id, total, estado, fecha
    into v_factura
    from facturas
   where id=p_factura_id
   for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.registrar_pago') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado<>'Emitida' then raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.'; end if;
  if p_monto is null or p_monto<=0 then raise exception 'El monto debe ser mayor que cero.'; end if;
  if p_fecha is null or p_fecha>current_date then raise exception 'La fecha del pago no puede ser futura.'; end if;
  if p_fecha<v_factura.fecha then raise exception 'La fecha del pago no puede ser anterior a la factura.'; end if;
  v_metodo:=coalesce(nullif(btrim(p_metodo_pago),''),'Efectivo');
  if v_metodo not in('Efectivo','Transferencia','Tarjeta','Otro') then raise exception 'El método de pago no es válido.'; end if;
  if v_metodo in('Transferencia','Tarjeta') and coalesce(btrim(p_referencia),'')='' then raise exception 'La referencia del pago es obligatoria.'; end if;
  if v_metodo='Otro' and coalesce(btrim(p_descripcion_metodo),'')='' then raise exception 'Describe el método de pago utilizado.'; end if;
  select coalesce(pagado,0) into v_pagado from public.saldo_pagos_por_factura() where factura_id=p_factura_id;
  if v_pagado+p_monto>v_factura.total then raise exception 'El monto excede el saldo pendiente de la factura.'; end if;
  insert into factura_pagos(factura_id,fecha,monto,metodo_pago,referencia,descripcion_metodo,observaciones)
  values(p_factura_id,p_fecha,round(p_monto,2),v_metodo,nullif(btrim(p_referencia),''),nullif(btrim(p_descripcion_metodo),''),nullif(btrim(p_observaciones),''))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) from public;
grant execute on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('037_fecha_pago_factura.sql', 'e70a64e2eba0b36605520e3940d8dfcfa64eb938f504e85e7ff5e72423191db4');
commit;`},{nombre:"038_itbis_y_precio_libre_servicios.sql",sql:`begin;
-- ITBIS opcional por documento y precio libre para servicios.
-- El costo estimado del servicio se conserva como instantánea para márgenes,
-- pero no limita el precio acordado. Los productos físicos mantienen el piso
-- de costo y el tope de precio de lista.

alter table public.cotizaciones
  add column if not exists aplica_itbis boolean not null default false,
  add column if not exists itbis numeric(12,2) not null default 0
    check (itbis >= 0);

alter table public.facturas
  add column if not exists aplica_itbis boolean not null default false,
  add column if not exists itbis numeric(12,2) not null default 0
    check (itbis >= 0);

create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,p_sucursal_id bigint,p_fecha date,p_cantidad integer
) returns numeric language plpgsql security definer set search_path=public stable as $$
declare v_producto record; v_costo numeric(12,2); v_factor numeric;
begin
  select tipo,precio_venta into v_producto from productos where id=p_producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then return round(v_producto.precio_venta,2); end if;
  select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0)
    into v_costo from entradas where producto_id=p_producto_id and sucursal_id=p_sucursal_id
      and fecha<=p_fecha and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%';
  v_factor:=case when p_cantidad>=24 then .85 when p_cantidad>=12 then .90 when p_cantidad>=6 then .95 else 1 end;
  return greatest(round(v_producto.precio_venta*v_factor,2),coalesce(v_costo,0));
end; $$;

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_documento record; v_item jsonb; v_producto record;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_actualizadas int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end) then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
  end if;
  if not found then raise exception 'El documento no existe.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where cotizacion_id=v_documento.id and producto_id=v_producto.id;
    else
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where factura_id=v_documento.id and producto_id=v_producto.id;
    end if;
    get diagnostics v_actualizadas=row_count;
    if v_actualizadas<>1 then raise exception 'No se pudo aplicar el precio a una línea del documento.'; end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from(select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1)x where c>1) then raise exception 'Cada producto o servicio debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
 select p_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(p_items)it;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;

revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('038_itbis_y_precio_libre_servicios.sql', 'edd68e94e665f842b5bfeb7e702bb417c386f760e0751843f2eb086c0cf94876');
commit;`},{nombre:"039_itbis_seguro_y_servicios.sql",sql:`begin;
-- Completa el precio libre de servicios en el trigger de detalles y expone una
-- operación segura para recalcular ITBIS sin depender de UPDATE directo por RLS.

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then
    if new.cantidad<>1 then raise exception 'Los servicios deben registrarse una sola vez y no admiten cantidades.'; end if;
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico := round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico<0 then
      raise exception 'El precio del servicio no es válido.';
    end if;
    new.subtotal_linea := round(new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;

create or replace function public.actualizar_itbis_documento(
  p_tipo text,p_numero text,p_aplica_itbis boolean
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_actualizadas int; v_permitido boolean;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_aplica_itbis is null then raise exception 'La selección de ITBIS no es válida.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  v_permitido:=case when p_tipo='cotizacion'
    then public.tiene_permiso(v_empresa_id,'cotizaciones.crear') or public.tiene_permiso(v_empresa_id,'cotizaciones.editar')
    else public.tiene_permiso(v_empresa_id,'facturas.crear') end;
  if v_empresa_id is null or not coalesce(v_permitido,false) then raise exception 'No autorizado.'; end if;

  if p_tipo='cotizacion' then
    update cotizaciones
       set aplica_itbis=p_aplica_itbis,
           itbis=case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end,
           total=subtotal+case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end
     where numero_cotizacion=p_numero and empresa_id=v_empresa_id;
  else
    update facturas
       set aplica_itbis=p_aplica_itbis,
           itbis=case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end,
           total=subtotal+case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end
     where numero_factura=p_numero and empresa_id=v_empresa_id;
  end if;
  get diagnostics v_actualizadas=row_count;
  if v_actualizadas<>1 then raise exception 'No se pudo actualizar el ITBIS del documento.'; end if;
end; $$;

revoke all on function public.actualizar_itbis_documento(text,text,boolean) from public;
grant execute on function public.actualizar_itbis_documento(text,text,boolean) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('039_itbis_seguro_y_servicios.sql', '9167a07d5632207ab79d62e378811893f5c32522f2af5c0857140ca2651c97e2');
commit;`},{nombre:"040_cifrado_contactos_empresa.sql",sql:`begin;
-- Primera fase del cifrado por empresa: copia cifrada autenticada de los datos
-- de contacto, índices ciegos y utilidades restringidas al backend para
-- rellenar registros históricos. Las columnas legibles se conservan hasta el
-- corte posterior para no romper búsquedas/reportes existentes.

alter table public.clientes
  add column if not exists datos_cifrados text,
  add column if not exists rnc_hash text,
  add column if not exists telefono_hash text;

alter table public.proveedores
  add column if not exists datos_cifrados text,
  add column if not exists telefono_hash text,
  add column if not exists correo_hash text;

create unique index if not exists idx_clientes_empresa_rnc_hash_unico
  on public.clientes(empresa_id, rnc_hash) where rnc_hash is not null;
create index if not exists idx_clientes_empresa_telefono_hash
  on public.clientes(empresa_id, telefono_hash) where telefono_hash is not null;
create index if not exists idx_proveedores_empresa_telefono_hash
  on public.proveedores(empresa_id, telefono_hash) where telefono_hash is not null;
create index if not exists idx_proveedores_empresa_correo_hash
  on public.proveedores(empresa_id, correo_hash) where correo_hash is not null;

create or replace function public.contactos_pendientes_cifrado(p_limite integer default 200)
returns table(entidad text, id bigint, empresa_id bigint, datos jsonb)
language sql
security definer
set search_path = public
as $$
  select 'cliente'::text, c.id, c.empresa_id,
         jsonb_build_object(
           'nombre', c.nombre, 'nombres', c.nombres, 'apellidos', c.apellidos,
           'rnc', c.rnc, 'persona_contacto', c.persona_contacto,
           'telefono', c.telefono, 'correo', c.correo, 'direccion', c.direccion
         )
    from public.clientes c
   where c.datos_cifrados is null
  union all
  select 'proveedor'::text, p.id, p.empresa_id,
         jsonb_build_object(
           'nombre', p.nombre, 'empresa', p.empresa, 'telefono', p.telefono,
           'correo', p.correo, 'direccion', p.direccion
         )
    from public.proveedores p
   where p.datos_cifrados is null
   limit greatest(1, least(coalesce(p_limite, 200), 1000));
$$;

create or replace function public.guardar_contacto_cifrado(
  p_entidad text,
  p_id bigint,
  p_datos_cifrados text,
  p_hash_principal text default null,
  p_hash_secundario text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_datos_cifrados is null or p_datos_cifrados not like 'pymex:v1:%' then
    raise exception 'Carga cifrada inválida.';
  end if;
  if p_entidad = 'cliente' then
    update public.clientes
       set datos_cifrados = p_datos_cifrados,
           rnc_hash = p_hash_principal,
           telefono_hash = p_hash_secundario
     where id = p_id;
  elsif p_entidad = 'proveedor' then
    update public.proveedores
       set datos_cifrados = p_datos_cifrados,
           telefono_hash = p_hash_principal,
           correo_hash = p_hash_secundario
     where id = p_id;
  else
    raise exception 'Entidad de cifrado inválida.';
  end if;
end;
$$;

revoke all on function public.contactos_pendientes_cifrado(integer) from public, anon, authenticated;
revoke all on function public.guardar_contacto_cifrado(text,bigint,text,text,text) from public, anon, authenticated;
grant execute on function public.contactos_pendientes_cifrado(integer) to authenticator;
grant execute on function public.guardar_contacto_cifrado(text,bigint,text,text,text) to authenticator;

create or replace function public.guardar_cifrado_cliente_documento(
  p_tipo text,
  p_numero text,
  p_empresa_id bigint,
  p_datos_cifrados text,
  p_telefono_hash text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente_id bigint;
begin
  if p_datos_cifrados is null or p_datos_cifrados not like 'pymex:v1:%' then
    raise exception 'Carga cifrada inválida.';
  end if;

  if p_tipo = 'cotizacion' then
    select c.cliente_id into v_cliente_id
      from public.cotizaciones c
     where c.empresa_id = p_empresa_id and c.numero_cotizacion = p_numero;
    if auth.role() = 'anon' then
      if v_cliente_id is null then raise exception 'Cotización inválida.'; end if;
    elsif not public.tiene_permiso(p_empresa_id, 'cotizaciones.crear') then
      raise exception 'No autorizado.';
    end if;
  elsif p_tipo = 'factura' then
    if auth.role() <> 'authenticated' or not public.tiene_permiso(p_empresa_id, 'facturas.crear') then
      raise exception 'No autorizado.';
    end if;
    select f.cliente_id into v_cliente_id
      from public.facturas f
     where f.empresa_id = p_empresa_id and f.numero_factura = p_numero;
  else
    raise exception 'Tipo de documento inválido.';
  end if;

  if v_cliente_id is null then raise exception 'Documento inválido.'; end if;
  update public.clientes
     set datos_cifrados = p_datos_cifrados,
         telefono_hash = p_telefono_hash
   where id = v_cliente_id and empresa_id = p_empresa_id;
end;
$$;

revoke all on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) from public;
grant execute on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) to anon, authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('040_cifrado_contactos_empresa.sql', 'b68d232e8cd704484fc838f2ef0fc5de4f4b22f4f904e786d9c8a96e60cecd21');
commit;`},{nombre:"041_retirar_contactos_legibles.sql",sql:`begin;
-- Segunda fase: una vez que existe la copia cifrada, retirar de las columnas
-- operativas los datos privados de clientes y proveedores. Se conservan las
-- columnas por compatibilidad estructural, pero solo contienen marcadores.

create or replace function public.contactos_pendientes_depuracion(p_limite integer default 200)
returns table(entidad text, id bigint)
language sql security definer set search_path=public as $$
  select 'cliente'::text,c.id from clientes c
   where c.datos_cifrados is not null
     and c.nombre <> 'Cliente sin especificar'
     and (c.nombre <> '[dato cifrado]' or c.telefono <> '[dato cifrado]' or c.rnc is not null
          or c.correo is not null or c.direccion is not null or c.persona_contacto is not null)
  union all
  select 'proveedor'::text,p.id from proveedores p
   where p.datos_cifrados is not null
     and (p.nombre <> '[dato cifrado]' or p.empresa <> '[dato cifrado]' or p.telefono <> '[dato cifrado]'
          or p.correo is not null or p.direccion is not null)
  limit greatest(1,least(coalesce(p_limite,200),1000));
$$;

create or replace function public.depurar_contacto_legible(p_entidad text,p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
begin
  if p_entidad='cliente' then
    update clientes set nombre='[dato cifrado]',nombres='[dato cifrado]',apellidos=null,
      rnc=null,persona_contacto=null,telefono='[dato cifrado]',correo=null,direccion=null
    where id=p_id and datos_cifrados is not null and nombre<>'Cliente sin especificar';
  elsif p_entidad='proveedor' then
    update proveedores set nombre='[dato cifrado]',empresa='[dato cifrado]',telefono='[dato cifrado]',
      correo=null,direccion=null where id=p_id and datos_cifrados is not null;
  else raise exception 'Entidad de cifrado inválida.';
  end if;
end; $$;

revoke all on function public.contactos_pendientes_depuracion(integer) from public,anon,authenticated;
revoke all on function public.depurar_contacto_legible(text,bigint) from public,anon,authenticated;
grant execute on function public.contactos_pendientes_depuracion(integer) to authenticator;
grant execute on function public.depurar_contacto_legible(text,bigint) to authenticator;

create or replace function public.guardar_cifrado_cliente_documento(
  p_tipo text,p_numero text,p_empresa_id bigint,p_datos_cifrados text,p_telefono_hash text
) returns void language plpgsql security definer set search_path=public as $$
declare v_cliente_id bigint;
begin
  if p_datos_cifrados is null or p_datos_cifrados not like 'pymex:v1:%' then raise exception 'Carga cifrada inválida.'; end if;
  if p_tipo='cotizacion' then
    select cliente_id into v_cliente_id from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion=p_numero;
    if auth.role()='anon' then
      if v_cliente_id is null then raise exception 'Cotización inválida.'; end if;
    elsif not public.tiene_permiso(p_empresa_id,'cotizaciones.crear') then raise exception 'No autorizado.'; end if;
  elsif p_tipo='factura' then
    if auth.role()<>'authenticated' or not public.tiene_permiso(p_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
    select cliente_id into v_cliente_id from facturas where empresa_id=p_empresa_id and numero_factura=p_numero;
  else raise exception 'Tipo de documento inválido.'; end if;
  if v_cliente_id is null then raise exception 'Documento inválido.'; end if;
  update clientes set datos_cifrados=p_datos_cifrados,telefono_hash=p_telefono_hash
   where id=v_cliente_id and empresa_id=p_empresa_id;
  perform public.depurar_contacto_legible('cliente',v_cliente_id);
end; $$;
revoke all on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) from public;
grant execute on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) to anon,authenticated;

create or replace function public.clientes_cifrados_autorizados(p_permiso text)
returns table(id bigint,datos_cifrados text)
language plpgsql security definer stable set search_path=public as $$
declare v_empresa_id bigint;
begin
  if p_permiso not in ('clientes.ver','cotizaciones.ver','facturas.ver','reportes.ver') then raise exception 'Permiso inválido.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,p_permiso) then raise exception 'No autorizado.'; end if;
  return query select c.id,c.datos_cifrados from clientes c where c.empresa_id=v_empresa_id and c.datos_cifrados is not null;
end; $$;
revoke all on function public.clientes_cifrados_autorizados(text) from public;
grant execute on function public.clientes_cifrados_autorizados(text) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('041_retirar_contactos_legibles.sql', '7b389a44c87691bdbace18cb57681adde1597c0d9dad1c0a665e96401135d2ff');
commit;`},{nombre:"042_servicios_generalizados.sql",sql:`begin;
-- Servicios generalizados en documentos comerciales:
-- precio base cero, cantidades, renglones repetidos y detalle libre por línea.

alter table public.cotizacion_detalles
  add column if not exists nombre_historico text not null default '',
  add column if not exists descripcion_linea text;

alter table public.factura_detalles
  add column if not exists nombre_historico text not null default '',
  add column if not exists descripcion_linea text;

update public.cotizacion_detalles d
   set nombre_historico=p.nombre
  from public.productos p
 where d.producto_id=p.id and d.nombre_historico='';

update public.factura_detalles d
   set nombre_historico=p.nombre
  from public.productos p
 where d.producto_id=p.id and d.nombre_historico='';

alter table public.cotizacion_detalles
  drop constraint if exists cotizacion_detalles_descripcion_linea_check;
alter table public.cotizacion_detalles
  add constraint cotizacion_detalles_descripcion_linea_check
  check (descripcion_linea is null or char_length(descripcion_linea)<=500);

alter table public.factura_detalles
  drop constraint if exists factura_detalles_descripcion_linea_check;
alter table public.factura_detalles
  add constraint factura_detalles_descripcion_linea_check
  check (descripcion_linea is null or char_length(descripcion_linea)<=500);

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select nombre,tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if new.nombre_historico is null or btrim(new.nombre_historico)='' then
    new.nombre_historico:=v_producto.nombre;
  end if;
  new.descripcion_linea:=nullif(btrim(coalesce(new.descripcion_linea,'')),'');
  if char_length(coalesce(new.descripcion_linea,''))>500 then
    raise exception 'El detalle del servicio no puede exceder 500 caracteres.';
  end if;
  if v_producto.tipo='Servicio' then
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico:=round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico<0 then
      raise exception 'El precio del servicio no es válido.';
    end if;
    new.subtotal_linea:=round(new.cantidad*new.precio_unitario_historico,2);
  else
    new.descripcion_linea:=null;
  end if;
  return new;
end; $$;

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_documento record; v_item jsonb; v_producto record; v_detalle_id bigint;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_indice int:=0; v_total_detalles int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end) then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
    if not found then raise exception 'El documento no existe.'; end if;
    select count(*) into v_total_detalles from cotizacion_detalles where cotizacion_id=v_documento.id;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
    if not found then raise exception 'El documento no existe.'; end if;
    select count(*) into v_total_detalles from factura_detalles where factura_id=v_documento.id;
  end if;
  if v_total_detalles<>jsonb_array_length(p_items) then raise exception 'Las líneas del documento no coinciden con los artículos enviados.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_indice:=v_indice+1;
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_cantidad<=0 then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      select id into v_detalle_id from cotizacion_detalles where cotizacion_id=v_documento.id order by id offset (v_indice-1) limit 1;
      if not exists(select 1 from cotizacion_detalles where id=v_detalle_id and producto_id=v_producto.id) then raise exception 'El orden de las líneas del documento no es válido.'; end if;
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,
        nombre_historico=v_producto.nombre,descripcion_linea=nullif(btrim(coalesce(v_item->>'descripcion_linea','')),''),subtotal_linea=round(v_cantidad*v_precio,2)
       where id=v_detalle_id;
    else
      select id into v_detalle_id from factura_detalles where factura_id=v_documento.id order by id offset (v_indice-1) limit 1;
      if not exists(select 1 from factura_detalles where id=v_detalle_id and producto_id=v_producto.id) then raise exception 'El orden de las líneas del documento no es válido.'; end if;
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,
        nombre_historico=v_producto.nombre,descripcion_linea=nullif(btrim(coalesce(v_item->>'descripcion_linea','')),''),subtotal_linea=round(v_cantidad*v_precio,2)
       where id=v_detalle_id;
    end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where char_length(coalesce(it->>'descripcion_linea',''))>500) then raise exception 'El detalle del servicio no puede exceder 500 caracteres.'; end if;
 if exists(select 1 from (select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1 having count(*)>1)x join productos p on p.id=x.id where p.tipo='Producto') then raise exception 'Cada producto físico debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,nombre_historico,descripcion_linea,subtotal_linea)
 select p_id,p.id,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),p.nombre,
   case when p.tipo='Servicio' then nullif(btrim(coalesce(it->>'descripcion_linea','')),'') else null end,
   round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
 from jsonb_array_elements(p_items)it join productos p on p.id=(it->>'producto_id')::bigint;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;

revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;

create or replace function public.sincronizar_factura_desde_cotizacion(p_numero text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_empresa_id bigint;
begin
 v_empresa_id:=public.mi_empresa_id();
 select f.id,f.cotizacion_id,f.sucursal_id into v_factura from facturas f where f.numero_factura=p_numero and f.empresa_id=v_empresa_id for update;
 if not found or v_factura.cotizacion_id is null then raise exception 'La factura derivada no existe.'; end if;
 if v_factura.sucursal_id<>public.mi_sucursal_id() or not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
 delete from factura_detalles where factura_id=v_factura.id;
 insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,costo_unitario_historico,nombre_historico,descripcion_linea,subtotal_linea)
 select v_factura.id,producto_id,cantidad,precio_unitario_historico,costo_unitario_historico,nombre_historico,descripcion_linea,subtotal_linea
   from cotizacion_detalles where cotizacion_id=v_factura.cotizacion_id order by id;
 update facturas f set fecha_vencimiento=case when c.fecha_vencimiento is null then null else greatest(c.fecha_vencimiento,f.fecha) end,condiciones_pago=c.condiciones_pago
   from cotizaciones c where f.id=v_factura.id and c.id=v_factura.cotizacion_id;
end; $$;

revoke all on function public.sincronizar_factura_desde_cotizacion(text) from public;
grant execute on function public.sincronizar_factura_desde_cotizacion(text) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('042_servicios_generalizados.sql', '1276ede91d2b92269d5fd6dccad3349c62a293fb929d8f62d189a66e0df47c9c');
commit;`},{nombre:"043_servicio_general_por_empresa.sql",sql:`begin;
-- Un servicio reutilizable para conceptos no recurrentes por cada empresa.

alter table public.productos
  add column if not exists es_servicio_general boolean not null default false;

alter table public.productos
  drop constraint if exists productos_servicio_general_tipo_check;
alter table public.productos
  add constraint productos_servicio_general_tipo_check
  check (not es_servicio_general or tipo='Servicio');

-- Si una empresa ya creó manualmente un servicio con este nombre, se reutiliza
-- el primero en lugar de agregarle un duplicado.
with candidatos as (
  select distinct on (p.empresa_id) p.id
    from public.productos p
   where p.tipo='Servicio'
     and lower(btrim(p.nombre))='servicio general'
     and not exists (
       select 1
         from public.productos marcado
        where marcado.empresa_id=p.empresa_id
          and marcado.es_servicio_general
     )
   order by p.empresa_id,p.id
)
update public.productos p
   set es_servicio_general=true,
       precio_venta=0,
       cantidad_disponible=0,
       stock_minimo=0
  from candidatos c
 where p.id=c.id;

create unique index if not exists productos_servicio_general_empresa_unique
  on public.productos(empresa_id)
  where es_servicio_general;

create or replace function public.crear_servicio_general_empresa(p_empresa_id bigint)
returns void
language plpgsql
security definer
set search_path=public
as $$
begin
  if not exists (
    select 1
      from productos
     where empresa_id=p_empresa_id
       and es_servicio_general
  ) then
    insert into productos(
      empresa_id,nombre,categoria,precio_venta,costo_estimado,
      cantidad_disponible,stock_minimo,estado,descripcion,tipo,
      es_servicio_general
    ) values (
      p_empresa_id,'Servicio general','Servicios',0,0,
      0,0,'Activo','Servicio flexible para conceptos no recurrentes.','Servicio',
      true
    );
  end if;
end;
$$;

do $$
declare v_empresa record;
begin
  for v_empresa in select id from public.empresas order by id loop
    perform public.crear_servicio_general_empresa(v_empresa.id);
  end loop;
end;
$$;

create or replace function public.crear_servicio_general_nueva_empresa()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
  perform public.crear_servicio_general_empresa(new.id);
  return new;
end;
$$;

drop trigger if exists trg_empresa_crear_servicio_general on public.empresas;
create trigger trg_empresa_crear_servicio_general
after insert on public.empresas
for each row execute function public.crear_servicio_general_nueva_empresa();

revoke all on function public.crear_servicio_general_empresa(bigint) from public;
revoke all on function public.crear_servicio_general_nueva_empresa() from public;

;
insert into public.pymex_schema_migrations(version, checksum) values ('043_servicio_general_por_empresa.sql', '240ac402811c67db4ce27d3891e9bbee5aac7ce261b260d8770b8bd2cfb8a140');
commit;`},{nombre:"044_observaciones_por_concepto.sql",sql:`begin;
-- Observaciones asociadas a cada concepto, tanto productos como servicios.

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select nombre,tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if new.nombre_historico is null or btrim(new.nombre_historico)='' then
    new.nombre_historico:=v_producto.nombre;
  end if;
  new.descripcion_linea:=nullif(btrim(coalesce(new.descripcion_linea,'')),'');
  if char_length(coalesce(new.descripcion_linea,''))>500 then
    raise exception 'El detalle u observación no puede exceder 500 caracteres.';
  end if;
  if v_producto.tipo='Servicio' then
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico:=round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico<0 then
      raise exception 'El precio del servicio no es válido.';
    end if;
    new.subtotal_linea:=round(new.cantidad*new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;

create or replace function public.crear_cotizacion_publica(
  p_empresa_id bigint,p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
) returns text language plpgsql security definer set search_path=public as $$
declare
  v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint; v_numero text;
  v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  if not exists(select 1 from empresas where id=p_empresa_id and estado='Activa') then raise exception 'Esta tienda no está disponible.'; end if;
  select id into v_sucursal_id from sucursales where empresa_id=p_empresa_id and es_principal and estado='Activa' limit 1;
  if v_sucursal_id is null then raise exception 'Esta tienda no tiene una sucursal principal disponible.'; end if;
  if coalesce(btrim(p_cliente_nombre),'')='' or coalesce(btrim(p_cliente_telefono),'')='' then raise exception 'Nombre y teléfono son obligatorios.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where char_length(coalesce(it->>'descripcion_linea',''))>500) then raise exception 'El detalle u observación no puede exceder 500 caracteres.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=p_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id',(it->>'producto_id')::bigint,
    'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int),
    'descripcion_linea',nullif(btrim(coalesce(it->>'descripcion_linea','')),'')
  )) into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(empresa_id,nombre,telefono) values(p_empresa_id,btrim(p_cliente_nombre),btrim(p_cliente_telefono)) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||p_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(empresa_id,sucursal_id,numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado)
    values(p_empresa_id,v_sucursal_id,v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente') returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,descripcion_linea,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      nullif(btrim(coalesce(it->>'descripcion_linea','')),''),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
      from jsonb_array_elements(v_items_precio) it;
  return v_numero;
end; $$;

revoke all on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) to anon,authenticated;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where char_length(coalesce(it->>'descripcion_linea',''))>500) then raise exception 'El detalle u observación no puede exceder 500 caracteres.'; end if;
 if exists(select 1 from (select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1 having count(*)>1)x join productos p on p.id=x.id where p.tipo='Producto') then raise exception 'Cada producto físico debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,nombre_historico,descripcion_linea,subtotal_linea)
 select p_id,p.id,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),p.nombre,
   nullif(btrim(coalesce(it->>'descripcion_linea','')),''),
   round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
 from jsonb_array_elements(p_items)it join productos p on p.id=(it->>'producto_id')::bigint;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;

revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('044_observaciones_por_concepto.sql', 'd2b751165ecc9a2fd94c81b52544e118bc38c47d1c6adb11cb1df6236e3194c3');
commit;`},{nombre:"045_control_servicio_general.sql",sql:`begin;
-- Control explícito del servicio general y aislamiento adicional por sucursal.

-- Agrega o restaura el único servicio general oficial de la empresa actual.
-- La operación es idempotente y toma un advisory lock por empresa para que dos
-- solicitudes simultáneas no creen duplicados. El índice parcial introducido en
-- 043 sigue siendo la última defensa de unicidad.
create or replace function public.agregar_o_restaurar_servicio_general()
returns bigint
language plpgsql
security definer
set search_path=public
as $$
declare
  v_empresa_id bigint;
  v_producto_id bigint;
  v_estado text;
begin
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null then raise exception 'No autorizado.'; end if;
  if not public.tiene_permiso(v_empresa_id,'productos.crear')
     and not public.tiene_permiso(v_empresa_id,'productos.editar')
  then raise exception 'No tienes permiso para administrar servicios.'; end if;

  perform pg_advisory_xact_lock(hashtext('servicio_general:'||v_empresa_id::text));

  select id,estado
    into v_producto_id,v_estado
    from productos
   where empresa_id=v_empresa_id
     and es_servicio_general
   order by id
   limit 1
   for update;

  if v_producto_id is not null then
    if v_estado='Activo' then return v_producto_id; end if;
    if not public.tiene_permiso(v_empresa_id,'productos.editar') then
      raise exception 'No tienes permiso para restaurar servicios.';
    end if;
    update productos
       set estado='Activo',
           cantidad_disponible=0,
           stock_minimo=0,
           actualizado_en=now()
     where id=v_producto_id;
    return v_producto_id;
  end if;

  if not public.tiene_permiso(v_empresa_id,'productos.crear') then
    raise exception 'No tienes permiso para crear servicios.';
  end if;

  -- Si ya existe un servicio común con el nombre esperado, se adopta en vez de
  -- insertar otra fila con el mismo propósito.
  select id
    into v_producto_id
    from productos
   where empresa_id=v_empresa_id
     and tipo='Servicio'
     and lower(btrim(nombre))='servicio general'
   order by case when estado='Activo' then 0 else 1 end,id
   limit 1
   for update;

  if v_producto_id is not null then
    update productos
       set es_servicio_general=true,
           estado='Activo',
           cantidad_disponible=0,
           stock_minimo=0,
           actualizado_en=now()
     where id=v_producto_id;
    return v_producto_id;
  end if;

  insert into productos(
    empresa_id,nombre,categoria,precio_venta,costo_estimado,
    cantidad_disponible,stock_minimo,estado,descripcion,tipo,
    es_servicio_general
  ) values (
    v_empresa_id,'Servicio general','Servicios',0,0,
    0,0,'Activo','Servicio flexible para conceptos no recurrentes.','Servicio',
    true
  ) returning id into v_producto_id;

  return v_producto_id;
end;
$$;

revoke all on function public.agregar_o_restaurar_servicio_general() from public,anon;
grant execute on function public.agregar_o_restaurar_servicio_general() to authenticated;

-- Reemplaza la versión de 042 con la misma lógica de líneas repetidas y
-- descripciones, añadiendo la comprobación de sucursal activa.
create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_documento record; v_item jsonb; v_producto record; v_detalle_id bigint;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_indice int:=0; v_total_detalles int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null
     or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end)
  then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
    if not found then raise exception 'El documento no existe.'; end if;
    select count(*) into v_total_detalles from cotizacion_detalles where cotizacion_id=v_documento.id;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
    if not found then raise exception 'El documento no existe.'; end if;
    select count(*) into v_total_detalles from factura_detalles where factura_id=v_documento.id;
  end if;
  if v_documento.sucursal_id<>v_sucursal_id then raise exception 'El documento no pertenece a la sucursal activa.'; end if;
  if v_total_detalles<>jsonb_array_length(p_items) then raise exception 'Las líneas del documento no coinciden con los artículos enviados.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_indice:=v_indice+1;
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_cantidad<=0 then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      select id into v_detalle_id from cotizacion_detalles where cotizacion_id=v_documento.id order by id offset (v_indice-1) limit 1;
      if not exists(select 1 from cotizacion_detalles where id=v_detalle_id and producto_id=v_producto.id) then raise exception 'El orden de las líneas del documento no es válido.'; end if;
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,
        nombre_historico=v_producto.nombre,descripcion_linea=nullif(btrim(coalesce(v_item->>'descripcion_linea','')),''),subtotal_linea=round(v_cantidad*v_precio,2)
       where id=v_detalle_id;
    else
      select id into v_detalle_id from factura_detalles where factura_id=v_documento.id order by id offset (v_indice-1) limit 1;
      if not exists(select 1 from factura_detalles where id=v_detalle_id and producto_id=v_producto.id) then raise exception 'El orden de las líneas del documento no es válido.'; end if;
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,
        nombre_historico=v_producto.nombre,descripcion_linea=nullif(btrim(coalesce(v_item->>'descripcion_linea','')),''),subtotal_linea=round(v_cantidad*v_precio,2)
       where id=v_detalle_id;
    end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

revoke all on function public.aplicar_precios_documento_interno(text,text,date,jsonb) from public,anon;
grant execute on function public.aplicar_precios_documento_interno(text,text,date,jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('045_control_servicio_general.sql', 'a41340ea68db930af1ec5300d5dfeab2f5c54cc3df25b1235e539f4900793420');
commit;`},{nombre:"046_correccion_facturacion_accidental.sql",sql:`begin;
-- Corrección segura de facturación accidental y conservación del historial.

alter table public.facturas
  add column if not exists motivo_anulacion text,
  add column if not exists anulada_por uuid references auth.users(id) on delete restrict,
  add column if not exists anulada_en timestamptz,
  add column if not exists archivada boolean not null default false,
  add column if not exists archivada_por uuid references auth.users(id) on delete restrict,
  add column if not exists archivada_en timestamptz;

alter table public.cotizaciones
  add column if not exists reabierta_para_correccion_en timestamptz;

create index if not exists idx_facturas_archivada on public.facturas(empresa_id, sucursal_id, archivada, fecha desc);

create or replace function public.cotizaciones_proteger_documento()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op='DELETE' then
    if old.estado='Aprobada' then raise exception 'Una cotización aprobada no se puede eliminar; primero debe revertirse de forma controlada.'; end if;
    if exists(select 1 from facturas where cotizacion_id=old.id) then raise exception 'Una cotización con factura asociada no se puede eliminar.'; end if;
    return old;
  end if;
  if new.estado is distinct from old.estado and exists(select 1 from facturas where cotizacion_id=old.id) then
    if exists(select 1 from facturas where cotizacion_id=old.id and estado='Emitida')
       or coalesce(new.reabierta_para_correccion_en,old.reabierta_para_correccion_en) is null then
      raise exception 'No se puede cambiar el estado de una cotización que ya tiene factura.';
    end if;
  end if;
  return new;
end; $$;

-- Se ejecuta antes del asignador de número (trg_10_...) y evita también que
-- una ruta futura salte las validaciones del servidor.
create or replace function public.validar_factura_con_saldo()
returns trigger language plpgsql set search_path=public as $$
begin
  if coalesce(new.total,0)<=0 then
    raise exception 'No se puede emitir una factura con total igual o menor que cero.';
  end if;
  if new.cotizacion_id is not null
     and exists(select 1 from facturas f where f.cotizacion_id=new.cotizacion_id and f.estado='Anulada')
     and not exists(select 1 from cotizaciones c where c.id=new.cotizacion_id and c.reabierta_para_correccion_en is not null) then
    raise exception 'Reabre la cotización anulada antes de volver a facturarla.';
  end if;
  return new;
end; $$;
drop trigger if exists trg_01_factura_con_saldo on public.facturas;
create trigger trg_01_factura_con_saldo before insert on public.facturas
for each row execute function public.validar_factura_con_saldo();

create or replace function public.consumir_reapertura_cotizacion()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.cotizacion_id is not null then
    update cotizaciones set reabierta_para_correccion_en=null where id=new.cotizacion_id;
  end if;
  return new;
end; $$;
drop trigger if exists trg_95_consumir_reapertura_cotizacion on public.facturas;
create trigger trg_95_consumir_reapertura_cotizacion after insert on public.facturas
for each row execute function public.consumir_reapertura_cotizacion();

create or replace function public.es_dueno_activo(p_empresa_id bigint)
returns boolean language sql security definer set search_path=public stable as $$
  select exists(select 1 from empresa_miembros m where m.empresa_id=p_empresa_id
    and m.usuario_id=auth.uid() and m.estado='Activo' and m.rol='dueño');
$$;
revoke all on function public.es_dueno_activo(bigint) from public;
grant execute on function public.es_dueno_activo(bigint) to authenticated;

drop function if exists public.anular_factura(bigint);
create function public.anular_factura(p_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_items jsonb; v_aplicaciones integer; v_monto_anticipos numeric;
begin
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la anulación.'; end if;
  select id,empresa_id,sucursal_id,numero_factura,estado into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado='Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos where id in(select producto_id from factura_detalles where factura_id=p_id) order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad)) into v_items
    from(select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=p_id group by producto_id)x;
  select count(*),coalesce(sum(monto),0) into v_aplicaciones,v_monto_anticipos from anticipo_aplicaciones where factura_id=p_id;
  perform public._revertir_venta_productos(v_items,'Entrada compensatoria por anulación de la factura '||coalesce(v_factura.numero_factura,''),current_date);
  update factura_pagos set estado='Anulado',motivo_anulacion='Factura anulada: '||btrim(p_motivo),
    anulado_por=auth.uid(),anulado_en=now() where factura_id=p_id and estado='Activo';
  update facturas set estado='Anulada',motivo_anulacion=btrim(p_motivo),anulada_por=auth.uid(),anulada_en=now() where id=p_id;
  perform public.registrar_auditoria('factura.anular','factura',p_id::text,jsonb_build_object(
    'empresa_id',v_factura.empresa_id,'sucursal_id',v_factura.sucursal_id,'numero',v_factura.numero_factura,
    'motivo',btrim(p_motivo),'anticipos_liberados',v_aplicaciones,'monto_anticipos_liberado',v_monto_anticipos));
end; $$;
revoke all on function public.anular_factura(bigint,text) from public;
grant execute on function public.anular_factura(bigint,text) to authenticated;

create or replace function public.reabrir_cotizacion(p_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la reapertura.'; end if;
  select id,empresa_id,sucursal_id,numero_cotizacion,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.es_dueno_activo(v_cotizacion.empresa_id) then raise exception 'Solo el dueño puede reabrir una cotización facturada.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado<>'Aprobada' then raise exception 'Solo se puede reabrir una cotización aprobada.'; end if;
  if exists(select 1 from facturas where cotizacion_id=p_id and estado='Emitida') then raise exception 'Anula primero todas las facturas emitidas de esta cotización.'; end if;
  if not exists(select 1 from facturas where cotizacion_id=p_id and estado='Anulada') then raise exception 'La cotización no tiene una factura anulada que corregir.'; end if;
  update cotizaciones set estado='Pendiente',reabierta_para_correccion_en=now() where id=p_id;
  perform public.registrar_auditoria('cotizacion.reabrir','cotizacion',p_id::text,jsonb_build_object(
    'empresa_id',v_cotizacion.empresa_id,'sucursal_id',v_cotizacion.sucursal_id,'numero',v_cotizacion.numero_cotizacion,'motivo',btrim(p_motivo)));
end; $$;
revoke all on function public.reabrir_cotizacion(bigint,text) from public;
grant execute on function public.reabrir_cotizacion(bigint,text) to authenticated;

create or replace function public.archivar_factura(p_id bigint,p_archivar boolean,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_accion text;
begin
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la operación.'; end if;
  select id,empresa_id,sucursal_id,numero_factura,estado,archivada into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.es_dueno_activo(v_factura.empresa_id) then raise exception 'Solo el dueño puede archivar o restaurar facturas.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado<>'Anulada' then raise exception 'Solo se pueden archivar facturas anuladas.'; end if;
  if v_factura.archivada=p_archivar then return; end if;
  update facturas set archivada=p_archivar,archivada_por=case when p_archivar then auth.uid() else null end,
    archivada_en=case when p_archivar then now() else null end where id=p_id;
  v_accion:=case when p_archivar then 'factura.archivar' else 'factura.restaurar' end;
  perform public.registrar_auditoria(v_accion,'factura',p_id::text,jsonb_build_object(
    'empresa_id',v_factura.empresa_id,'sucursal_id',v_factura.sucursal_id,'numero',v_factura.numero_factura,'motivo',btrim(p_motivo)));
end; $$;
revoke all on function public.archivar_factura(bigint,boolean,text) from public;
grant execute on function public.archivar_factura(bigint,boolean,text) to authenticated;

create or replace function public.eliminar_cotizacion_controlada(p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  select id,empresa_id,sucursal_id,numero_cotizacion,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'cotizaciones.eliminar') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado not in('Pendiente','Rechazada') then raise exception 'Solo se pueden eliminar cotizaciones pendientes o rechazadas.'; end if;
  if exists(select 1 from facturas where cotizacion_id=p_id) then raise exception 'No se puede eliminar una cotización con facturas asociadas.'; end if;
  if exists(select 1 from anticipos where cotizacion_id=p_id) then raise exception 'No se puede eliminar una cotización con anticipos asociados.'; end if;
  delete from cotizaciones where id=p_id;
  perform public.registrar_auditoria('cotizacion.eliminar','cotizacion',p_id::text,jsonb_build_object(
    'empresa_id',v_cotizacion.empresa_id,'sucursal_id',v_cotizacion.sucursal_id,'numero',v_cotizacion.numero_cotizacion));
end; $$;
revoke all on function public.eliminar_cotizacion_controlada(bigint) from public;
grant execute on function public.eliminar_cotizacion_controlada(bigint) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('046_correccion_facturacion_accidental.sql', '805ecf3256e2964912e6173d84567fae645a53c7c117b48c2e967cdb361361c8');
commit;`},{nombre:"047_observaciones_concepto_sin_limite.sql",sql:`begin;
-- Permite observaciones extensas por concepto. Las columnas ya son TEXT;
-- esta migración retira únicamente el límite artificial de 500 caracteres.

alter table public.cotizacion_detalles
  drop constraint if exists cotizacion_detalles_descripcion_linea_check;

alter table public.factura_detalles
  drop constraint if exists factura_detalles_descripcion_linea_check;

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select nombre,tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if new.nombre_historico is null or btrim(new.nombre_historico)='' then
    new.nombre_historico:=v_producto.nombre;
  end if;
  new.descripcion_linea:=nullif(btrim(coalesce(new.descripcion_linea,'')),'');
  if v_producto.tipo='Servicio' then
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico:=round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico<0 then
      raise exception 'El precio del servicio no es válido.';
    end if;
    new.subtotal_linea:=round(new.cantidad*new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;

create or replace function public.crear_cotizacion_publica(
  p_empresa_id bigint,p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
) returns text language plpgsql security definer set search_path=public as $$
declare
  v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint; v_numero text;
  v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  if not exists(select 1 from empresas where id=p_empresa_id and estado='Activa') then raise exception 'Esta tienda no está disponible.'; end if;
  select id into v_sucursal_id from sucursales where empresa_id=p_empresa_id and es_principal and estado='Activa' limit 1;
  if v_sucursal_id is null then raise exception 'Esta tienda no tiene una sucursal principal disponible.'; end if;
  if coalesce(btrim(p_cliente_nombre),'')='' or coalesce(btrim(p_cliente_telefono),'')='' then raise exception 'Nombre y teléfono son obligatorios.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=p_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id',(it->>'producto_id')::bigint,
    'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int),
    'descripcion_linea',nullif(btrim(coalesce(it->>'descripcion_linea','')),'')
  )) into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(empresa_id,nombre,telefono) values(p_empresa_id,btrim(p_cliente_nombre),btrim(p_cliente_telefono)) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||p_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(empresa_id,sucursal_id,numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado)
    values(p_empresa_id,v_sucursal_id,v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente') returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,descripcion_linea,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      nullif(btrim(coalesce(it->>'descripcion_linea','')),''),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
      from jsonb_array_elements(v_items_precio) it;
  return v_numero;
end; $$;

revoke all on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) to anon,authenticated;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from (select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1 having count(*)>1)x join productos p on p.id=x.id where p.tipo='Producto') then raise exception 'Cada producto físico debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,nombre_historico,descripcion_linea,subtotal_linea)
 select p_id,p.id,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),p.nombre,
   nullif(btrim(coalesce(it->>'descripcion_linea','')),''),
   round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
 from jsonb_array_elements(p_items)it join productos p on p.id=(it->>'producto_id')::bigint;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;

revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;

;
insert into public.pymex_schema_migrations(version, checksum) values ('047_observaciones_concepto_sin_limite.sql', '7b2406f337d9c8ca0a12644a4f304d38b07bf4e6a739cef8884f8d56dd14894a');
commit;`},{nombre:"finalize-permissions.sql",sql:`grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated;

-- El historial de migraciones es infraestructura interna. La API no necesita
-- leerlo ni modificarlo, aunque los grants generales anteriores incluyan
-- automáticamente cualquier tabla nueva del esquema public.
revoke all on table public.pymex_schema_migrations from anon, authenticated;
`}],VERSION_DATOS_DEMO=2,VERSION_COMPLETA=`${VERSION_ESQUEMA}-${VERSION_DATOS_DEMO}`;async function abrirBaseDemo(e){const r=await We.create({dataDir:e,relaxedDurability:!0,extensions:{pgcrypto:i}});if((await r.query("select to_regclass('public.pymex_demo_meta') is not null as existe")).rows[0]?.existe){const M=await r.query("select valor from public.pymex_demo_meta where clave = 'version'"),C=await r.query("select valor from public.pymex_demo_meta where clave = 'sembrado'");return M.rows[0]?.valor!==VERSION_COMPLETA||C.rows[0]?.valor!=="si"?{db:r,estado:"reiniciar"}:(await prepararSesion(r),setDemoDatabase(r),{db:r,estado:"lista"})}for(const M of PASOS_ESQUEMA)try{await r.exec(M.sql)}catch(C){throw new Error(`No se pudo aplicar ${M.nombre}: ${C.message}`)}return await r.exec(`
    create table public.pymex_demo_meta (clave text primary key, valor text not null);
    revoke all on public.pymex_demo_meta from public, anon, authenticated;
    insert into public.pymex_demo_meta values ('version', '${VERSION_COMPLETA}'), ('sembrado', 'no');
  `),await prepararSesion(r),setDemoDatabase(r),{db:r,estado:"nueva"}}async function prepararSesion(e){await e.exec("set time zone 'America/Santo_Domingo'")}async function marcarSembrado(e){await e.exec("update public.pymex_demo_meta set valor = 'si' where clave = 'sembrado'")}const db=Object.freeze(Object.defineProperty({__proto__:null,VERSION_COMPLETA,VERSION_DATOS_DEMO,abrirBaseDemo,marcarSembrado},Symbol.toStringTag,{value:"Module"}));export{Ce$1 as C,I$1 as I,Le$1 as L,R$2 as R,T$3 as T,U$2 as U,Ie as a,db as d,h$1 as h,u$2 as u,x$3 as x};
