import {SanctuaryEditor} from './SanctuaryEditor.js';
import {SanctuaryLayoutAutosave} from './SanctuaryLayoutAutosave.js';
export function updateLayoutStatus(page){
 const node=page.root.querySelector('#aq-autosave');if(!node)return;const saver=page.layoutSaver;node.dataset.state=saver?.status||'saved';
 node.replaceChildren(document.createTextNode(saver?.status==='error'?'Edits kept on this device. '+(saver.error?.message||'Please retry syncing.'):saver?.status==='saving'?'Saving edits…':'All edits saved'));
 if(saver?.status==='error'){const b=document.createElement('button');b.type='button';b.className='aq-button';b.dataset.editor='retry';b.textContent='Retry';node.appendChild(b);}
}
export function beginAquariumEditing(page){
 const tank=page.scene.tankRect();
 const anchors=Object.fromEntries([...page.scene.actors.values()].map(a=>{const n=page.scene.toTankNorm(a.x,a.y,tank);return[a.id,{x:Math.max(.04,Math.min(.96,n.x)),y:Math.max(.16,Math.min(.94,n.y))}];}));
 const key=page.controller.key+'_aquarium_layout_draft';
 page.layoutSaver=new SanctuaryLayoutAutosave(snapshot=>page.controller.act({op:'layout',...snapshot}),{key,onStatus:()=>{if(page.root.isConnected)updateLayoutStatus(page);}});
 page.editor=new SanctuaryEditor({...page.state,anchors},snapshot=>{page.layoutSaver.queue(snapshot);for(const op of ['undo','redo']){const b=page.root.querySelector('[data-editor="'+op+'"]');if(b)b.disabled=!(op==='undo'?page.editor.past:page.editor.future).length;}});
 page.editorStart=structuredClone(anchors);
 try{const draft=JSON.parse(localStorage.getItem(key)||'null');if(draft&&Array.isArray(draft.placements)&&draft.anchors){page.editor.restore(draft);page.layoutSaver.queue(draft);}}catch{}
}
export async function finishAquariumEditing(page){
 if(!page.editor)return true;
 if(page.sliderBefore){page.sliderBefore=null;page.layoutSaver.queue(page.editor.snapshot());}
 if(await page.layoutSaver.flush()===false){page.message('Your edits are saved on this device. Reconnect and retry to finish syncing.','error','Layout needs syncing');return false;}
 page.editor=null;page.layoutSaver=null;page.scene.draft=null;page.scene.selected=null;page.scene.selectedResident=null;page.scene.editorMode=false;page.panelName=null;page.root.querySelector('#aq-panel').hidden=true;page.updateDock?.();return true;
}
