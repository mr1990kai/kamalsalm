// Prayer times for Tanta, Egyptian General Authority of Survey method (Fajr 19.5, Isha 17.5), Shafi Asr.
(function(root){
var LAT=30.7865, LNG=31.0004, R=Math.PI/180;
function fix(a,b){a=a-b*Math.floor(a/b);return a<0?a+b:a}
function sin(d){return Math.sin(d*R)} function cos(d){return Math.cos(d*R)} function tan(d){return Math.tan(d*R)}
function asin(x){return Math.asin(x)/R} function acos(x){return Math.acos(x)/R} function atan2(y,x){return Math.atan2(y,x)/R} function acot(x){return Math.atan(1/x)/R}
function julian(y,m,d){if(m<=2){y-=1;m+=12}var A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){var D=jd-2451545.0,g=fix(357.529+0.98560028*D,360),q=fix(280.459+0.98564736*D,360),L=fix(q+1.915*sin(g)+0.020*sin(2*g),360),e=23.439-0.00000036*D,RA=fix(atan2(cos(e)*sin(L),cos(L))/15,24);return{decl:asin(sin(e)*sin(L)),eq:q/15-RA}}
function tzOffset(y,m,d){var s=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',timeZoneName:'shortOffset'}).formatToParts(new Date(Date.UTC(y,m-1,d,12))).find(function(p){return p.type==='timeZoneName'}).value;var r=/GMT([+-]\d+)(?::(\d+))?/.exec(s);return r?(parseInt(r[1],10)+(r[2]?Math.sign(parseInt(r[1],10))*parseInt(r[2],10)/60:0)):2}
function times(y,m,d){
 var jd=julian(y,m,d)-LNG/(15*24),sp=sunPos(jd),tz=tzOffset(y,m,d);
 var eq=sp.eq; if(eq>12)eq-=24; if(eq<-12)eq+=24;
 var dhuhr=12+tz-LNG/15-eq;
 function T(a){return acos((-sin(a)-sin(sp.decl)*sin(LAT))/(cos(sp.decl)*cos(LAT)))/15}
 var asrA=-acot(1+tan(Math.abs(LAT-sp.decl)));
 var asr=dhuhr+acos((-sin(asrA)-sin(sp.decl)*sin(LAT))/(cos(sp.decl)*cos(LAT)))/15;
 return{fajr:dhuhr-T(19.5),sunrise:dhuhr-T(0.833),dhuhr:dhuhr,asr:asr,maghrib:dhuhr+T(0.833),isha:dhuhr+T(17.5)}
}
function fmt(h){h=fix(h+0.5/60,24);var H=Math.floor(h),M=Math.floor((h-H)*60);return (H<10?'0':'')+H+':'+(M<10?'0':'')+M}
root.Prayer={times:times,fmt:fmt};
})(typeof window!=='undefined'?window:globalThis);
