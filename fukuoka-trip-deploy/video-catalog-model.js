(()=>{"use strict";
const dateValue=v=>{const official=Date.parse(v.publishedAt||v.publishedDate||"");if(Number.isFinite(official))return official;const age=v.observedUploadAge,observed=Date.parse(age?.observedAt||"");if(Number.isFinite(observed)&&Number.isFinite(age.days))return observed-age.days*86400000;for(const key of ["playlistAddedAt","firstSeenAt"]){const t=Date.parse(v[key]||"");if(Number.isFinite(t))return t;}return -Infinity;};
function sortRecent(list){return list.map((v,i)=>({v,i})).sort((a,b)=>dateValue(b.v)-dateValue(a.v)||a.i-b.i).map(x=>x.v);}
function catalogVideos(data){return [...new Map(data.videos.filter(v=>/^[\w-]{11}$/.test(v.id)&&v.availability!=="removed").map(v=>[v.id,v])).values()];}
async function load(){const response=await fetch("video-data.json?v="+Date.now(),{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);return response.json();}
function thumbnail(v){const source=v.thumbnailUrl||"https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg";if(v.id==="f328AH5lpHs")return source+(source.includes("?")?"&":"?")+"v="+Date.now();return source;}
window.HATSUBOSHI_VIDEO_CATALOG=Object.freeze({load,catalogVideos,sortRecent,thumbnail});
})();
