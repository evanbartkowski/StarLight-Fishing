import test from 'node:test';import assert from 'node:assert/strict';
const {SanctuaryEditor}=await import('../src/ui/SanctuaryEditor.js').catch(()=>({}));
test('decoration commands undo and redo placements without changing ownership; cancelled drafts stay isolated',()=>{
 assert.equal(typeof SanctuaryEditor,'function');const state={placements:[{id:'a',catalogId:'shoals_eelgrass',x:.2,y:.8,scale:1,flip:false,layer:1}],ownedDecor:{shoals_eelgrass:2}};
 const editor=new SanctuaryEditor(state);editor.change('a',{x:.7,scale:2});editor.undo();assert.equal(editor.placements[0].x,.2);editor.redo();assert.equal(editor.placements[0].scale,2);editor.remove('a');editor.undo();assert.equal(editor.placements.length,1);assert.equal(state.placements[0].x,.2);assert.deepEqual(state.ownedDecor,{shoals_eelgrass:2});
});
