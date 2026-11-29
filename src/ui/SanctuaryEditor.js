export class SanctuaryEditor {
 constructor(state){this.placements=structuredClone(state.placements);this.past=[];this.future=[];this.selected=null;}
 commit(next){this.past.push(structuredClone(this.placements));if(this.past.length>50)this.past.shift();this.placements=structuredClone(next);this.future=[];}
 change(id,patch){this.commit(this.placements.map(p=>p.id===id?{...p,...patch}:p));}
 add(catalogId){const id=`decor-${crypto.randomUUID()}`;this.commit([...this.placements,{id,catalogId,x:.5,y:.85,scale:1,flip:false,layer:1}]);this.selected=id;return id;}
 remove(id){this.commit(this.placements.filter(p=>p.id!==id));this.selected=null;}
 undo(){if(!this.past.length)return;this.future.push(structuredClone(this.placements));this.placements=this.past.pop();}
 redo(){if(!this.future.length)return;this.past.push(structuredClone(this.placements));this.placements=this.future.pop();}
}
