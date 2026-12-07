import {crossingLayout, marsLayout, sceneSize, workshopLayout, yard} from './scene-layout.js';
import{state,save,complete,reset}from'./state.js';
import{sound,toggle,read}from'./sound.js';
import{chapters,pipMessage}from'./content.js';
import{canvas,motion,render,tick,burst,capturePage}from'./art.js?v=scene-props';
import { createPageTurn } from './page-turn.js';
import{openDrawing}from'./drawing.js';
const $=s=>document.querySelector(s),activity=$('#activity'),hotspots=$('#hotspots');let pageTime=0,last=0,bubbleTimer,toastTimer,drag=null,launching=false,sensorHandler=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3400)}
function say(t,duration=4800){$('#bubble').textContent=t;$('#bubble').style.display='block';clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>$('#bubble').style.display='none',duration)}
function show(html){if($('#modal').open)$('#modal').close();$('#modal-body').innerHTML=html;$('#modal').showModal()}
$('#close-modal').onclick=()=>$('#modal').close();$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').close()});
function completed(){return state.done.includes(state.page)}
function finish(msg){complete();sound('success');burst(440,350);if(msg)say(msg);updateNav();const note=$('#completion');if(note)note.innerHTML='<span class="complete">Ready for the next page</span>'}
function button(id,text,cls='small-button full'){return`<button id="${id}" class="${cls}">${text}</button>`}
function on(id,fn){const el=$('#'+id);if(el)el.onclick=fn}
function hot(id,label,x,y,fn,done=false){const el=document.createElement('button');el.id=id;el.className='hotspot'+(done?' done':'');el.textContent=label;el.style.left=x+'%';el.style.top=y+'%';el.onclick=e=>{e.stopPropagation();sound('click');fn()};hotspots.append(el);return el}
function sceneHot(id, label, [x, y], action, done = false) {
  const marker = hot(id, label, x / sceneSize.width * 100, y / sceneSize.height * 100, action, done);
  marker.classList.add('scene-pin');
  return marker;
}
function zone(id,x,y){const el=document.createElement('div');el.className='drop-zone';el.id=id;el.style.left=x+'%';el.style.top=y+'%';hotspots.append(el);return el}
function makeDrag(el,target,fn){el.classList.add('draggable');el.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId);const ghost=document.createElement('div');ghost.className='floating-drag';ghost.textContent=el.textContent;document.body.append(ghost);ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';drag={el,target,fn,ghost,startX:e.clientX,startY:e.clientY,moved:false};el.classList.add('dragging')};el.onpointermove=e=>{if(drag?.el!==el)return;drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>7)drag.moved=true};el.onpointerup=e=>{if(drag?.el!==el)return;const d=drag,r=target.getBoundingClientRect();const ok=e.clientX>r.left-45&&e.clientX<r.right+45&&e.clientY>r.top-45&&e.clientY<r.bottom+45;d.ghost.remove();el.classList.remove('dragging');drag=null;if(ok||!d.moved)fn();else toast('Nearly! Try the glowing outline. You can also tap the piece.')};el.onpointercancel=()=>{drag?.ghost.remove();drag=null;el.classList.remove('dragging')};el.onclick=e=>{e.preventDefault();if(e.detail===0)fn()}}
function updateNav(){const p=state.page;$('#back').disabled=p===0||launching;$('#next').disabled=launching||(p>0&&!completed());$('#next').innerHTML=p===0?'Begin adventure <span>✦</span>':p===9?'Read it again <span>✦</span>':'Turn the page <span>✦</span>';$('#page-track').innerHTML=Array.from({length:10},(_,i)=>`<button class="page-dot ${p===i?'current':state.done.includes(i)?'done':''}" aria-label="${i===0?'Cover':'Chapter '+i}: ${chapters[i].title}" ${i>state.unlocked?'disabled':''} data-page="${i}"></button>`).join('');document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(+b.dataset.page));$('#page-note').textContent=`${String(p).padStart(2,'0')} / 09 · JOHNNY BUILDS TO MARS`;$('#save-label').textContent='SAVED ON THIS DEVICE'}
function pagePreview(page) {
  const view = document.createElement('div');
  view.className = 'leaf-preview' + (page === 0 ? ' leaf-cover' : '');
  const art = capturePage(page);
  art.className = 'leaf-illustration';
  view.append(art);
  if (page === 0) {
    const cover = $('#cover').cloneNode(true);
    cover.classList.add('leaf-cover-title');
    view.append(cover);
  } else {
    const chapter = chapters[page];
    const notes = document.createElement('div');
    notes.className = 'leaf-notes';
    const label = document.createElement('div');
    label.className = 'chapter-label';
    label.textContent = 'CHAPTER ' + String(page).padStart(2, '0');
    const title = document.createElement('h2');
    title.textContent = chapter.title;
    notes.append(label, title);
    const story = document.createElement('div');
    story.className = 'story';
    for (const line of chapter.text) {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      story.append(paragraph);
    }
    notes.append(story);
    view.append(notes);
  }
  return view;
}

const pageTurn = createPageTurn({
  book: $('#book'),
  illustration: $('#illustration'),
  layer: $('#turn-sheet'),
  preview: pagePreview,
  changePage(page) {
    state.page = page;
    save();
    setup();
  }
});

function canTurn(page, feedback = true) {
  if (pageTurn.busy || launching || page < 0 || page === state.page) return false;
  if (page > state.unlocked || (page > state.page && state.page > 0 && !completed())) {
    if (feedback) toast(chapters[state.page].hint || 'Finish this chapter to turn the page.');
    return false;
  }
  return true;
}

function go(page, direction = page < state.page ? -1 : 1) {
  if (page > 9) page = 0;
  if (!canTurn(page)) return;
  sound('page');
  pageTurn.turn(page, direction);
}
function setup(){pageTime=0;clearTimeout(bubbleTimer);$('#bubble').style.display='none';hotspots.replaceChildren();activity.innerHTML='';document.body.classList.toggle('reading',state.page!==0);document.body.classList.toggle('cover',state.page===0);const ch=chapters[state.page];$('#chapter-label').textContent='CHAPTER '+String(state.page).padStart(2,'0');$('#chapter-title').textContent=ch.title;$('#story').innerHTML=ch.text.map(t=>`<p>${t}</p>`).join('');$('#scene-caption').textContent=ch.place;$('#hint').textContent=state.page?ch.hint:'A story to read. A world to touch. A rocket to make your own.';$('#begin').innerHTML=state.done.length?'Continue the adventure <span>✦</span>':'Open the story <span>✦</span>';$('#narration').scrollTop=0;if(state.page===1)sky();if(state.page===2)visitor();if(state.page===3)fins();if(state.page===4)crossing();if(state.page===5)engine();if(state.page===6)customize();if(state.page===7)launch();if(state.page===8)journey();if(state.page===9)mars();updateNav()}
function completion(){return`<div id="completion">${completed()?'<span class="complete">Ready for the next page</span>':''}</div>`}
function sky(){motion.crash=completed()?3:0;motion.tilt=0;activity.innerHTML='<div class="activity-title">Can you turn your world upside down?</div><label for="tilt">Slide to tip the illustrated sky</label><input id="tilt" type="range" min="0" max="180" value="0">'+button('tumble',completed()?'Watch the crash again':'Turn the world upside down')+'<button id="sensor" class="sensor-button">Use my device’s motion</button>'+completion();$('#tilt').oninput=e=>{motion.tilt=+e.target.value;if(motion.tilt>150)crash()};on('tumble',crash);on('sensor',async()=>{if(!('DeviceOrientationEvent'in window)){toast('No motion sensor here. The sky slider works just as well.');return}try{if(typeof DeviceOrientationEvent.requestPermission==='function'){if(await DeviceOrientationEvent.requestPermission()!=='granted'){toast('That’s okay. Use the sky slider instead.');return}}if(!sensorHandler){let baseline=null;sensorHandler=e=>{if(state.page!==1||motion.crash>0)return;if(baseline===null)baseline=e.beta??0;motion.tilt=Math.min(180,Math.abs((e.beta??0)-baseline)*2+Math.abs(e.gamma??0));$('#tilt').value=motion.tilt;if(motion.tilt>110)crash()};window.addEventListener('deviceorientation',sensorHandler)}toast('Gently tilt your device. Or use the button anytime.')}catch{toast('The sky slider is ready to help instead.')}})}
function crash(){if(motion.crash>0&&!completed())return;motion.crash=.001;motion.tilt=0;pageTime=0;sound('engine');$('#tumble').disabled=true;toast('Something very small is falling very fast…')}
function catAnchor() {
  const [x, y] = state.world.cat ? yard.cats.following : yard.cats.garden;
  return [x, y - 23];
}
function visitor(){activity.innerHTML='<div class="activity-title">A rocket with something to say</div><p>Tap the glowing things in the garden. Start with the dashboard.</p>'+button('message','Read the rocket’s message')+completion();const showMessage=()=>{show('<div class="chapter-label">INCOMING · MARS TO EARTH</div><h2>A message from Pip</h2><div class="pip-message"></div><p>“Hang on, Pip,” Johnny said. “We’re coming.”</p>'+button('promise','Let’s help Pip','primary full'));$('.pip-message').textContent=pipMessage;on('promise',()=>{$('#modal').close();finish('“A friend on Mars? That’s worth a little roof repair.”')})};on('message',showMessage);sceneHot('dashboard','Blinking dashboard',[yard.rocket.x + 9, yard.rocket.y - 28],showMessage,completed());sceneHot('lamp',state.world.lamp?'Bedroom lamp':'Dark window',yard.window,()=>{state.world.lamp=!state.world.lamp;save();say(state.world.lamp?'“A light on for when we get home.”':'“Saving a little Earth energy!”');$('#lamp').textContent=state.world.lamp?'Bedroom lamp':'Dark window'});sceneHot('roof','Wobbly roof',yard.roof,()=>{state.world.roof=!state.world.roof;save();say('“The roof has a new skylight. Mum will be… surprised.”')});sceneHot('mail','Mailbox',yard.mailbox,()=>{state.world.mailbox=!state.world.mailbox;save();say(state.world.mailbox?'A postcard! “Dear Johnny, keep looking up. Love, Grandma.”':'The mailbox clicks shut. Grandma’s postcard is safe.')});sceneHot('tools','Toolbox',yard.toolbox,()=>{state.world.toolbox=!state.world.toolbox;if(!state.world.screw){state.world.screw=true;toast('Found: one useful little screw. Saved for the engine!');burst(175,490)}save();say('“Aha! The world’s smallest important thing.”')},state.world.screw);sceneHot('cat','Meet Button',catAnchor(),()=>{state.world.cat=!state.world.cat;const [x,y]=catAnchor();$('#cat').style.left=x/sceneSize.width*100+'%';$('#cat').style.top=y/sceneSize.height*100+'%';save();say(state.world.cat?'Button purrs. This adventure clearly needs a cat.':'Button settles down to guard the house. Very important work.')},state.world.cat)}
function fins(){activity.innerHTML='<div class="activity-title">Two fins. Infinite possibilities.</div><p id="fin-instruction">Find the two pointy pieces in the garden.</p>'+button('decorate','Decorate the fins')+completion();on('decorate',()=>{if(!state.found.every(Boolean)){toast('First find both pieces: by the tree and the toolbox.');return}openDrawing(show,()=>{fins();toast('Your exact drawings are saved. Now attach both fins!')})});$('#decorate').disabled=!state.found.every(Boolean);hotspots.replaceChildren();for(let i=0;i<2;i++){if(!state.found[i])sceneHot('find-fin-'+i,i?'A pointy piece':'Something by the tree',yard.fins[i],()=>{state.found[i]=true;save();sound('success');burst(...yard.fins[i]);fins();say(state.found.every(Boolean)?'“Two fins! They look a bit plain. Shall we fix that?”':'“One down. One wonderfully pointy piece to go.”')});if(state.fins[i]&&!state.attached[i]){const target=zone('fin-slot-'+i,(yard.rocket.x+(i?48:-48))/sceneSize.width*100,(yard.rocket.y+46)/sceneSize.height*100);const el=hot('attach-'+i,i?'Right fin':'Left fin',i?68:17,94,()=>{});makeDrag(el,target,()=>{if(state.attached[i])return;state.attached[i]=true;save();burst(yard.rocket.x+(i?48:-48),yard.rocket.y+46);sound('success');fins();if(state.attached.every(Boolean))finish('“Now those are fins with personality!”')})}}if(state.found.every(Boolean))$('#fin-instruction').textContent=state.fins.every(Boolean)?'Drag each fin to its glowing outline. You can also tap a fin to attach it.':'Both pieces found! Open the studio and make your mark.';if(state.attached.every(Boolean)&&!completed())finish();if(completed())$('#fin-instruction').textContent='Your drawings are on the rocket. Want to add another little flourish?'}
function crossing(){motion.johnnyY=state.crossing.home?crossingLayout.nearSide:state.crossing.part?crossingLayout.farSide:crossingLayout.nearSide;activity.innerHTML='<div class="activity-title">Stop. Look. Listen.</div><div id="signal" class="signal"><i></i><span>WAIT — cars are moving</span></div><p style="margin-top:12px">Drag Johnny along the zebra crossing. Or use the crossing button when it says WALK.</p>'+button('cross',state.crossing.part?'Walk safely home':'Walk safely across')+completion();on('cross',()=>{if(completed()){say('“Safe and sound, with one glow-coil!”');return}if(motion.crossTime<=8){say('“Let’s wait on the sidewalk. Green means we can walk.”');motion.johnnyY=state.crossing.part?crossingLayout.farSide:crossingLayout.nearSide;return}motion.walkTarget=state.crossing.part?crossingLayout.nearSide:crossingLayout.farSide;motion.walking=true;sound('step')});if(!state.crossing.part)sceneHot('coil','The missing glow-coil',crossingLayout.coil,()=>say('“There it is! We’ll use the crossing to get it.”'),state.crossing.part)}
function crossingReached(){motion.walking=false;motion.walkTarget=null;if(!state.crossing.part&&motion.johnnyY<=crossingLayout.farSide+5){state.crossing.part=true;sound('success');save();say('“Got it! Now let’s wait for green and go home.”');$('#cross').textContent='Walk safely home';$('#coil')?.remove();burst(...crossingLayout.coil)}else if(state.crossing.part&&motion.johnnyY>=crossingLayout.nearSide-5){state.crossing.home=true;save();finish('“Home again. That’s how explorers cross the road.”')}}
function engine(){activity.innerHTML='<div class="activity-title">A place for every little part</div><p>Drag a piece to its matching socket. Or tap the piece to fit it.</p><div class="activity-row" id="pieces"></div><label for="align">Line up the energy paths</label><input id="align" type="range" min="0" max="100" value="'+state.alignment+'"><div class="activity-row">'+button('switch0','Left switch','small-button')+button('switch1','Right switch','small-button')+'</div>'+completion();hotspots.replaceChildren();const names=['Glow-coil','Moon gear','Brave spark'];for(let i=0;i<3;i++){const [x,y]=workshopLayout.slots[i];const z=zone('engine-slot-'+i,x/sceneSize.width*100,y/sceneSize.height*100);if(state.engine[i])z.style.borderStyle='solid';const el=document.createElement('button');el.className='small-button'+(state.engine[i]?' active':'');el.textContent=names[i]+(state.engine[i]?' ✓':'');$('#pieces').append(el);makeDrag(el,z,()=>{state.engine[i]=true;save();sound('success');burst(x,y);engine();checkEngine()})}if(state.world.screw){const p=document.createElement('p');p.className='fine';p.textContent='The screw from the toolbox is holding everything snug.';activity.append(p)}$('#align').oninput=e=>{state.alignment=+e.target.value;save();checkEngine()};for(let i=0;i<2;i++){const b=$('#switch'+i);b.classList.toggle('active',state.switches[i]);b.onclick=()=>{state.switches[i]=!state.switches[i];save();b.classList.toggle('active',state.switches[i]);sound('click');checkEngine()}}}
function checkEngine(){if(state.engine.every(Boolean)&&state.switches.every(Boolean)&&state.alignment>=43&&state.alignment<=65){if(!completed()){finish('The engine hums. “That’s the sound of nearly ready.”');sound('engine')}}else if(state.engine.every(Boolean)&&state.switches.every(Boolean))say('“Almost! Slide the energy paths near the middle.”')}
function customize(){const r=state.rocket;activity.innerHTML='<label for="rocket-name">Our rocket’s name</label><input id="rocket-name" type="text" maxlength="18" value=""><label>Paint the body</label><div class="activity-row" id="body-colors"></div><label>Add a stripe</label><div class="activity-row" id="stripe-colors"></div><label>Choose a nose color</label><div class="activity-row" id="nose-colors"></div><div class="activity-row">'+['star','planet','pip'].map(x=>`<button class="small-button ${r.sticker===x?'active':''}" data-sticker="${x}">${x==='pip'?'Pip':x[0].toUpperCase()+x.slice(1)}</button>`).join('')+'</div><div class="activity-row">'+['none','dots','stars'].map(x=>`<button class="small-button ${r.pattern===x?'active':''}" data-pattern="${x}">${x==='none'?'Plain':x[0].toUpperCase()+x.slice(1)}</button>`).join('')+'</div>'+button('keep-design','This is our rocket','primary full')+completion();$('#rocket-name').value=r.name;$('#rocket-name').oninput=e=>{r.name=e.target.value;save()};const colors=['#e9e4c7','#e5846d','#88b4b1','#b398bd','#dfbd78'];for(const [key,id]of[['color','body-colors'],['stripe','stripe-colors'],['nose','nose-colors']]){$('#'+id).innerHTML=colors.map(c=>`<button class="swatch ${r[key]===c?'active':''}" style="--color:${c}" data-key="${key}" data-value="${c}" aria-label="${key} ${c}"></button>`).join('');$('#'+id).querySelectorAll('button').forEach(b=>b.onclick=()=>{r[key]=b.dataset.value;save();sound();$('#'+id).querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b))})}document.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=()=>{r.sticker=b.dataset.sticker;save();document.querySelectorAll('[data-sticker]').forEach(x=>x.classList.toggle('active',x===b));sound()});document.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{r.pattern=b.dataset.pattern;save();document.querySelectorAll('[data-pattern]').forEach(x=>x.classList.toggle('active',x===b));sound()});on('keep-design',()=>{r.name=r.name.trim()||'Stardust';$('#rocket-name').value=r.name;save();finish('“'+r.name+'… That sounds like a ship that can find a friend.”')})}
function launch(){motion.launch=0;activity.innerHTML='<div class="activity-title">Our very important checklist</div>'+['Helmet on and buckle snug','Snacks packed (extra for Pip)','Garden clear, ready for takeoff'].map((t,i)=>`<label class="check"><input type="checkbox" data-check="${i}" ${state.checklist[i]?'checked':''}>${t}</label>`).join('')+button('blastoff',completed()?'Launch again':'Let’s go to Mars!','primary full')+completion();document.querySelectorAll('[data-check]').forEach(c=>c.onchange=()=>{state.checklist[+c.dataset.check]=c.checked;save();$('#blastoff').disabled=!state.checklist.every(Boolean)});$('#blastoff').disabled=!state.checklist.every(Boolean);on('blastoff',()=>{if(!state.checklist.every(Boolean))return;launching=true;motion.launch=.001;pageTime=0;hotspots.replaceChildren();$('#blastoff').disabled=true;$('#blastoff').textContent='Three… two… one…';updateNav();sound('launch');if(state.world.cat)say('Button has checked the snacks. Twice.',2600)})}
function journey(){activity.innerHTML='<div class="activity-title">Leave a little starlight behind</div><p>Drag the rocket to explore. Tap five golden stars to make a constellation.</p><p class="fine">Keyboard: use the direction keys to fly.</p>'+button('pip-note','Find Pip’s floating message')+'<p id="star-count"></p>'+completion();motion.rocketX=480;motion.rocketY=410;const pts=[[250,110],[370,75],[450,155],[365,240],[245,220]];for(let i=0;i<5;i++){const b=hot('star'+i,state.stars.includes(i)?'Star found':'Star',pts[i][0]/9.6,pts[i][1]/6,()=>{if(!state.stars.includes(i)){state.stars.push(i);save();sound('pip');burst(...pts[i]);b.textContent='Star found';b.classList.add('done');updateStars()}},state.stars.includes(i));b.style.padding='7px';b.style.fontSize='10px'}hot('planet','A ringed giant',85,21,()=>say('Its rings sparkle like a thousand tiny bracelets. “No hula-hooping with that one.”'));hot('earth','Our blue marble',11,77,()=>say('“Hello, home,” Johnny whispered. “We’ll be back. With company.”'));const note=()=>{state.message=true;save();show('<div class="chapter-label">ONE NEW MESSAGE FROM PIP</div><h2>Are you nearly here?</h2><div class="pip-message">DEAR EARTH FRIEND,\nI SAVED YOU THE CRUNCHY ONES.\nI AM BY THE GLOWY PLANTS.\n\nP.S. I AM A LITTLE NERVOUS.\nP.P.S. AND VERY EXCITED.</div><p>“Me too, Pip,” Johnny said. “Me too.”</p>');sound('pip');updateStars()};hot('floating-note','Pip’s message',79,62,note,state.message);on('pip-note',note);updateStars()}
function updateStars(){$('#star-count').textContent=state.stars.length+' of 5 stars connected'+(state.message?' · Pip’s message found':'');if(state.stars.length===5&&state.message&&!completed())finish('Your constellation will help you find the way home.')}
function mars(){activity.innerHTML='<div class="activity-title">A friend is waiting</div>'+button('find-pip',state.pip?'Say hello again':'Look behind the glowing plants')+completion();sceneHot('plant','A hopeful little squeak',marsLayout.plant,reveal,state.pip);sceneHot('shelter','Pip’s little shelter',marsLayout.door,()=>say('A sign on the door says: “BACK SOON. PROBABLY EARTH.”'));sceneHot('crystal','Glowing crystals',marsLayout.crystals,()=>{burst(...marsLayout.crystals);sound('pip');say('The crystals sing a tiny, tinkly welcome.')});on('find-pip',reveal);if(state.pip)ending()}
function reveal(){if(!state.pip){motion.arrivalAge=0;state.pip=true;save();finish('“You came!” Pip squeaked. “You really, really came!”');burst(marsLayout.reunion[0],marsLayout.reunion[1]-60)}else say('Pip offers you the crunchy ones. Friendship tastes rather good.');sound('pip');ending()}
function ending(){hotspots.replaceChildren();$('#hint').textContent='A little imagination. A very big friendship.';$('#story').innerHTML='<p>Pip ran into Johnny’s arms. He smelled a little like cinnamon, and a little like space.</p><p>“I knew someone would come,” he said. “I just didn’t know they’d bring such a beautiful rocket.”</p><p>And that was how Johnny discovered that even the biggest adventures can begin with a very small crash.</p>';activity.innerHTML='<div class="end-title">THE END…<br>FOR NOW.</div><p style="margin-top:14px">You made the fins. You named the rocket. You brought a friend home.</p>'+button('revisit','Revisit our adventure')+button('restart-final','Start a fresh story')+completion();on('revisit',chapterMenu);on('restart-final',restartDialog);updateNav()}
function chapterMenu(){show('<div class="chapter-label">EVERY PAGE IS A LITTLE WORLD</div><h2>Your adventure</h2><p class="fine">Revisit open chapters. Your rocket and discoveries travel with you.</p><div class="chapter-menu">'+chapters.map((c,i)=>`<button data-chapter="${i}" ${i>state.unlocked?'disabled':''}><span>${i===0?'✦':String(i).padStart(2,'0')}</span>${c.title} ${state.done.includes(i)?'✓':''}</button>`).join('')+'</div><p>'+button('restart','Start a fresh story')+'</p>');document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{if(launching){toast('First, let’s finish this wonderful takeoff.');return}$('#modal').close();const page=+b.dataset.chapter;if(page!==state.page&&!pageTurn.busy){sound('page');pageTurn.turn(page,page<state.page?-1:1)}});on('restart',restartDialog)}
function restartDialog(){show('<h2>A brand-new adventure?</h2><p>This clears this device’s story progress, fin drawings, and rocket design. Your next adventure starts with a clean canvas.</p><div class="activity-row">'+button('confirm-reset','Start fresh','primary')+button('cancel-reset','Keep our adventure','small-button')+'</div>');on('confirm-reset',()=>{reset();motion.crash=0;motion.launch=0;launching=false;$('#modal').close();setup();toast('A fresh Tuesday. A sky full of possibilities.')});on('cancel-reset',()=>$('#modal').close())}
$('#chapters').onclick=chapterMenu;$('#home').onclick=e=>{e.preventDefault();go(0)};$('#help').onclick=()=>{show('<div class="chapter-label">A SMALL GUIDE FOR BIG ADVENTURES</div><h2>Make yourself at home.</h2><p>Tap the little glowing labels to explore. Turn pages with the buttons, the book’s edges, or your keyboard’s left and right keys. You can also drag a bottom corner inward to curl the page.</p><p>Take your time. Finish each page’s activity to open the next. You can always revisit a chapter.</p><p>Drag with a finger or mouse. Every dragging activity also has a tap or button alternative. The sky works with its slider even without motion sensors.</p><p>Your drawings, discoveries, and rocket are saved on this device. No accounts. No scores. Just you and the stars.</p><p class="fine">Sound is optional. “Read to me” uses your browser’s voice, if available. Reduced motion follows your device preference.</p>')};$('#sound').onclick=()=>{toggle();updateSound()};function updateSound(){$('#sound .slash').style.display=state.muted?'block':'none';$('#sound').setAttribute('aria-label',state.muted?'Turn sound on':'Mute sound')}$('#read').onclick=()=>{if(!read($('#story').textContent))toast('This browser doesn’t have a reading voice. You can read together instead.')};$('#begin').onclick=()=>go(state.done.length?Math.max(1,Math.min(state.unlocked,9)):1);$('#back').onclick=()=>go(state.page-1);$('#next').onclick=()=>go(state.page===9?0:state.page+1,1);bindPageCorner($('#edge-left'), -1);
bindPageCorner($('#edge-right'), 1);

function bindPageCorner(handle, direction) {
  let gesture = null;
  let skipClick = false;
  const target = () => (state.page + direction > 9 ? 0 : state.page + direction);

  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pageTurn.busy) return;
    skipClick = false;
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY, active: false};
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const inward = (gesture.x - event.clientX) * direction;
    const vertical = event.clientY - gesture.y;
    if (!gesture.active && inward > 7 && canTurn(target(), false)) {
      gesture.active = pageTurn.start(target(), direction);
    }
    if (gesture.active) pageTurn.drag(inward, vertical);
    else if (inward > 12) skipClick = true;
  });
  function endGesture(event, cancelled) {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.active) {
      const inward = (gesture.x - event.clientX) * direction;
      const width = $('#turn-sheet').clientWidth;
      const complete = !cancelled && inward > width * .24;
      skipClick = true;
      if (complete) sound('page');
      pageTurn.release(complete);
    }
    if (!gesture.active && skipClick && !cancelled) {
      if (canTurn(target())) go(target(), direction);
    }
    gesture = null;
  }
  handle.addEventListener('pointerup', event => endGesture(event, false));
  handle.addEventListener('pointercancel', event => endGesture(event, true));
  handle.addEventListener('lostpointercapture', event => endGesture(event, true));
  handle.addEventListener('click', event => {
    if (skipClick && event.detail) {
      skipClick = false;
      return;
    }
    go(target(), direction);
  });
}
let sceneDrag=false;function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*960,y:(e.clientY-r.top)/r.height*600}}
canvas.onpointerdown=e=>{if(state.page!==4&&state.page!==8)return;sceneDrag=true;canvas.setPointerCapture(e.pointerId);const p=point(e);if(state.page===8){motion.rocketX=p.x;motion.rocketY=p.y}else if(Math.abs(p.x-crossingLayout.center)>130){sceneDrag=false;toast('Use the zebra crossing in the middle of the road.')}};canvas.onpointermove=e=>{const p=point(e);if(!sceneDrag){motion.targetX=(p.x/960-.5)*18;motion.targetY=(p.y/600-.5)*14;return}if(state.page===8){motion.rocketX=Math.max(70,Math.min(890,p.x));motion.rocketY=Math.max(155,Math.min(520,p.y))}else if(state.page===4&&!completed()){if(motion.crossTime<=8){motion.johnnyY=state.crossing.part?crossingLayout.farSide:crossingLayout.nearSide;say('“Wait for the green walking light. We have all the time in the world.”');sceneDrag=false;return}motion.johnnyY=Math.max(crossingLayout.farSide,Math.min(crossingLayout.nearSide,p.y));motion.walking=true;if((!state.crossing.part&&motion.johnnyY<=crossingLayout.farSide+5)||(state.crossing.part&&motion.johnnyY>=crossingLayout.nearSide-5)){crossingReached();sceneDrag=false}}};canvas.onpointerup=canvas.onpointercancel=()=>{sceneDrag=false;if(!motion.walkTarget)motion.walking=false};
window.addEventListener('keydown',e=>{if($('#modal').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(state.page===8&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')motion.rocketX=Math.max(70,motion.rocketX-25);if(e.key==='ArrowRight')motion.rocketX=Math.min(890,motion.rocketX+25);if(e.key==='ArrowUp')motion.rocketY=Math.max(155,motion.rocketY-25);if(e.key==='ArrowDown')motion.rocketY=Math.min(520,motion.rocketY+25);return}if(e.key==='ArrowRight'){e.preventDefault();go(state.page+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(state.page-1)}});
let lastSignal=null;function frame(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;pageTime+=dt;tick(dt);if(state.page===1&&motion.crash>0&&motion.crash<3){motion.crash+=dt;if(motion.crash>=2.8){motion.crash=3;motion.impactAge=0;state.world.roof=true;save();sound('crash');burst(...yard.roof);finish('KER-PLOINK! “That was not a cricket,” said Johnny.');$('#tumble').disabled=false;$('#tumble').textContent='Watch the crash again'}}if(state.page===4){const safe=motion.crossTime>8;if(lastSignal!==safe){lastSignal=safe;const signal=$('#signal');signal?.classList.toggle('safe',safe);if(signal)signal.querySelector('span').textContent=safe?'WALK — cars have stopped':'WAIT — cars are moving'}if(motion.walkTarget){if(!safe){motion.walkTarget=null;motion.walking=false;motion.johnnyY=state.crossing.part?crossingLayout.farSide:crossingLayout.nearSide;say('The signal changed. Back to our safe sidewalk.')}else{const d=motion.walkTarget-motion.johnnyY;motion.johnnyY+=Math.sign(d)*dt*105;if(Math.abs(d)<6){motion.johnnyY=motion.walkTarget;crossingReached()}}}}if(launching){motion.launch+=dt;if(motion.launch>8.7){launching=false;motion.launch=9;finish('Next stop: a friend. The stars are waiting for '+state.rocket.name+'.');$('#blastoff').textContent='We’re in space!';updateNav()}}render(now/1000);requestAnimationFrame(frame)}
const illustration = $('#illustration');
new ResizeObserver(([entry]) => {
  $('#book').style.setProperty('--spread-height', entry.contentRect.height + 'px');
}).observe(illustration);
updateSound();setup();requestAnimationFrame(frame);window.addEventListener('pagehide',()=>{try{localStorage.setItem('johnny-mars-story-v1',JSON.stringify(state))}catch{}});
