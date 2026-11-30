export class SanctuaryEditor {
 constructor(state,onChange=()=>{}){this.placements=structuredClone(state.placements);this.anchors=structuredClone(state.anchors||{});this.past=[];this.future=[];this.selected=null;this.selectedResident=null;this.onChange=onChange;}
 snapshot(){return{placements:structuredClone(this.placements),anchors:structuredClone(this.anchors)};}
 restore(value){this.placements=structuredClone(value.placements);this.anchors=structuredClone(value.anchors);}
 commit(next,anchors=this.anchors){this.past.push(this.snapshot());if(this.past.length>50)this.past.shift();this.placements=structuredClone(next);this.anchors=structuredClone(anchors);this.future=[];this.onChange(this.snapshot());}
 change(id,patch){this.commit(this.placements.map(p=>p.id===id?{...p,...patch}:p));}
 moveResident(id,point){this.commit(this.placements,{...this.anchors,[id]:point});this.selectedResident=id;this.selected=null;}
 add(catalogId,point={x:.5,y:.85}){const id=`decor-${crypto.randomUUID()}`;this.commit([...this.placements,{id,catalogId,x:point.x,y:point.y,scale:1,flip:false,layer:1}]);this.selected=id;this.selectedResident=null;return id;}
 remove(id){this.commit(this.placements.filter(p=>p.id!==id));this.selected=null;}
 undo(){if(!this.past.length)return;this.future.push(this.snapshot());this.restore(this.past.pop());this.onChange(this.snapshot());}
 redo(){if(!this.future.length)return;this.past.push(this.snapshot());this.restore(this.future.pop());this.onChange(this.snapshot());}
}
