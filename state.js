export const KEY='johnny-mars-story-v1';
export function fresh(){return{version:1,page:0,unlocked:1,done:[],muted:true,world:{lamp:true,mailbox:false,cat:false,screw:false,toolbox:false,roof:false},found:[false,false],fins:[null,null],attached:[false,false],engine:[false,false,false],switches:[false,false],alignment:0,crossing:{part:false,home:false},rocket:{name:'Stardust',color:'#e9e4c7',nose:'#e5846d',stripe:'#76b4b3',sticker:'star',pattern:'none'},checklist:[false,false,false],stars:[],message:false,pip:false}}
let initial=fresh();try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved?.version===1)initial={...initial,...saved}}catch{}
export const state=initial;
let saveTimer;export function save(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(state));document.querySelector('#save-label').textContent='SAVED ON THIS DEVICE'}catch{document.querySelector('#save-label').textContent='PROGRESS HELD FOR THIS VISIT'}},120)}
export function complete(page=state.page){if(!state.done.includes(page))state.done.push(page);state.unlocked=Math.max(state.unlocked,Math.min(9,page+1));save()}
export function reset(){Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,fresh());save()}
