// Original, articulated steppe warriors. Build in the rig's bind space, in metres.
// A cached indexed skin per costume keeps the embroidery and armour in two draws.
window.DalaBatyrs = (() => {
  const V = THREE.Vector3, tau = Math.PI*2;
  const skins = new Map(), motions = new WeakMap();
  // coat, metal, silk, helmet, beard length, build, skin, hair
  const looks = {
    kabanbai: [0x076272,0x304459,0xc53623,'crest',.108,1.04,0xc47d50,0x251819],
    bogenbai: [0x1c447c,0x91a7b9,0xf6e6bd,'wing',.16,1.08,0xb27149,0x56443d],
    nauryzbai:[0x9f3021,0x544039,0xd95021,'fur',.05,1.16,0xc78154,0x211719],
    rayymbek: [0x057a63,0x536674,0x0aafa5,'spike',.025,.97,0xd38f65,0x211618],
    bayan:    [0x42582a,0x60413a,0xb99456,'cap',0,.9,0xce8b5d,0x2b1916],
    malaisary:[0xa64319,0x253342,0x283859,'wing',.075,.96,0xaf6443,0x23171c],
    olzhabay: [0x54255b,0x67576b,0xeed3af,'fur',.13,1.09,0xc1835b,0x372127],
    zhanibek: [0x1c3557,0x8299a5,0x9c2125,'spike',.09,1.12,0xc88761,0x2a1b17],
    eset:     [0x943728,0x734529,0xf1dba8,'cap',.21,.96,0xb47954,0xd1c5b1],
    shakshak: [0x681a23,0xb68034,0xf9d987,'crest',.153,1.06,0xb7754d,0x47342c]
  };

  function retarget(source) {
    if (motions.has(source)) return motions.get(source);
    const clips = source.map(c => {
      // Bind lengths replace the short proportions baked into the source translations.
      const tracks = c.tracks.filter(t => !t.name.endsWith('.position') ||
        t.name === 'root.position' || t.name === 'hips.position').map(t => {
        if (t.name !== 'hips.position') return t;
        const track = t.clone();
        for (let i=1; i<track.values.length; i+=3) {
          track.values[i] += .5 * Math.min(1,Math.max(0,(track.values[i]-.12)/.19));
        }
        return track;
      });
      return new THREE.AnimationClip(c.name,c.duration,tracks);
    });
    motions.set(source,clips);
    return clips;
  }

  function fit(model) {
    const bones = [];
    model.traverse(o => {
      if (o.isMesh) o.visible = false;
      if (!o.isBone) return;
      bones.push(o);
      if (o.name === 'hips') o.position.y += .5;
      if (/^upperleg[lr]$/.test(o.name)) o.position.x *= .74;
      if (/^lowerleg[lr]$/.test(o.name)) o.position.y = .435;
      if (/^foot[lr]$/.test(o.name)) o.position.y = .443;
      if (/^lowerarm[lr]$/.test(o.name)) o.position.y = .315;
      if (/^wrist[lr]$/.test(o.name)) o.position.y = .293;
    });
    model.updateMatrixWorld(true);
    return bones;
  }

  function sculpt(bones, spec) {
    const [coat,steel,silk,hat,beard,build,skin,hair] = looks[spec.id] ||
      [0x7b2721,spec.tint,0x84241a,spec.handL?'spike':'cap',.057,1,0xb5744e,0x261919];
    const gold = spec.category ? 0xb58b59 : 0xe6ae50;
    const dark = 0x211923, hide = 0x482821, trim = 0xfada89;
    const metal = new Set([gold,steel,trim,0xcadbe1,0x647583]);
    const positions=[], normals=[], colors=[], joints=[], weights=[], faces=[[],[]];
    const ids = Object.fromEntries(bones.map((b,i)=>[b.name,i]));
    const point = name => new V().setFromMatrixPosition(bones[ids[name]].matrixWorld);
    let joint = 'chest', socket = null;

    function add(geo,color,transform) {
      const start = positions.length/3, c = new THREE.Color(color).convertSRGBToLinear();
      const pos = geo.attributes.position, normal = geo.attributes.normal;
      const indices = faces[+metal.has(color)];
      const p=new V(), n=new V();
      for(let i=0;i<pos.count;i++) {
        p.fromBufferAttribute(pos,i); n.fromBufferAttribute(normal,i);
        if(transform) transform(p,n);
        if(socket) { p.applyMatrix4(socket); n.transformDirection(socket); }
        positions.push(p.x,p.y,p.z); normals.push(n.x,n.y,n.z);
        colors.push(c.r,c.g,c.b);
        const blend = joint==='spine' ? THREE.MathUtils.smoothstep(p.y,1.22,1.54) : 0;
        joints.push(ids[joint],ids.chest,0,0); weights.push(1-blend,blend,0,0);
      }
      for(const i of geo.index.array) indices.push(i+start);
      geo.dispose();
    }
    function oval(color,x,y,z,w,h,d,tilt=0,segments=12) {
      const geo = new THREE.SphereGeometry(1,segments,Math.max(6,segments/2));
      geo.scale(w,h,d).rotateZ(tilt).translate(x,y,z);
      add(geo,color);
    }
    function cord(color,coords,r,steps=8) {
      const curve = new THREE.CatmullRomCurve3(coords.map(p=>new V(...p)));
      add(new THREE.TubeGeometry(curve,steps,r,6,false),color);
    }
    // Elliptical cross-sections [height, half width, half depth, centre x, centre z].
    function loft(color,rows,N=20,transform) {
      const xyz=[], tris=[];
      rows.forEach(([y,w,d,x=0,z=0],j)=>{
        for(let i=0;i<N;i++) {
          const a=i*tau/N;
          xyz.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
          if(j) {
            const u=(j-1)*N+i,v=(j-1)*N+(i+1)%N;
            tris.push(u,v,u+N,v,v+N,u+N);
          }
        }
      });
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.setIndex(tris); geo.computeVertexNormals(); add(geo,color,transform);
    }
    function piping(color,y,w,d,r=.009,x=0,z=0) {
      const geo=new THREE.TorusGeometry(1,r/w,6,32);
      geo.rotateX(Math.PI/2).scale(w,w,d).translate(x,y,z);
      add(geo,color);
    }
    function limb(name,end,rows,color) {
      joint=name;
      const a=point(name), line=point(end).sub(a);
      const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),line.clone().normalize());
      loft(color,rows.map(([u,r,d=r])=>[u*line.length(),r,d]),14,(p,n)=>{
        p.applyQuaternion(q).add(a); n.applyQuaternion(q);
      });
    }

    // Tunic, leather belts, overlapping curved lamellae and silk collar.
    joint='hips';
    loft(coat,[[.745,.329,.248],[.8,.324,.242],[1.12,.248,.188],[1.19,.193,.16]]);
    piping(gold,.753,.329,.248,.011);
    piping(silk,.793,.326,.243,.013);
    for(let i=-3;i<=3;i++) {
      const a=i*.39;
      cord(hide,[[.326*Math.sin(a),.806,.244*Math.cos(a)],[.252*Math.sin(a),1.095,.192*Math.cos(a)]],.006,2);
    }
    joint='spine';
    loft(coat,[[1,.236,.185],[1.21,.207,.16],[1.53,.282,.202],[1.635,.258,.17],[1.7,.11,.105]]);
    for(let i=0;i<5;i++){
      const y=1.15+i*.077,w=(.224+.013*i)*build,d=.175+i*.008;
      loft(steel,[[y,w-.022,d-.016],[y+.012,w,d],[y+.084,w+.002,d],[y+.09,w-.014,d-.012]]);
      piping(i===0?gold:0x647583,y+.014,w,d,.0055);
      for(let j=-3;j<=3;j++){
        const a=j*.42+(i%2)*.21;
        oval(gold,w*Math.sin(a),y+.037,d*Math.cos(a),.009,.009,.009,0,6);
      }
    }
    loft(hide,[[1.039,.237,.189],[1.053,.245,.195],[1.143,.233,.189],[1.152,.225,.182]]);
    piping(gold,1.053,.244,.195,.007); piping(gold,1.14,.235,.19,.006);
    oval(gold,0,1.097,.197,.081,.067,.024);
    oval(coat,0,1.097,.219,.051,.046,.013);
    oval(trim,0,1.097,.234,.021,.031,.009);
    joint='chest';
    oval(skin,0,1.741,0,.112,.151,.109);
    oval(coat,0,1.611,0,.31*build,.115,.21,0,24);
    piping(gold,1.595,.312*build,.211);
    for(let i=0;i<3;i++) oval(silk,0,1.66+.036*i,0,.235-.023*i,.06,.174-i*.012,(i-1)*.14,20);
    // Convex chest medallion and mirrored ram-horn filigree.
    oval(gold,0,1.518,.213,.104,.103,.029,0,20);
    oval(coat,0,1.518,.231,.086,.084,.024,0,20);
    oval(trim,0,1.518,.254,.026,.05,.012);
    for(const s of [-1,1]){
      joint='chest';
      cord(gold,[[.06*s,1.55,.248],[.14*s,1.594,.193],[.198*s,1.55,.168],[.159*s,1.515,.186],[.144*s,1.543,.201]],.011,16);
      cord(trim,[[.016*s,1.481,.254],[.058*s,1.527,.249],[.04*s,1.545,.252]],.006);
      // Boots with raised toes, padded trousers, greaves and knee cops.
      const t=s>0?'l':'r', thigh='upperleg'+t, shin='lowerleg'+t, foot='foot'+t;
      limb(thigh,shin,[[-.12,.09],[.14,.12],[.46,.122],[.83,.104],[1.08,.086]],0x312633);
      limb(shin,foot,[[-.12,.094],[.15,.11],[.4,.107],[.88,.075],[1.13,.079]],hide);
      limb(shin,foot,[[.08,.109],[.13,.117],[.64,.099],[.75,.082]],steel);
      for(const k of [.12,.69,.87]) limb(shin,foot,[[k,k<.3?.12:.097],[k+.04,k<.3?.118:.093]],gold);
      let p=point(shin);
      oval(gold,p.x,p.y,p.z+.073,.103,.112,.055);
      oval(steel,p.x,p.y,p.z+.095,.09,.093,.05);
      joint=foot; p=point(foot);
      oval(dark,p.x,p.y-.124,p.z+.087,.105,.044,.189);
      oval(hide,p.x,p.y-.083,p.z+.081,.106,.074,.186);
      oval(hide,p.x,p.y-.015,p.z,.087,.116,.1);
      oval(gold,p.x,p.y-.071,p.z+.231,.067,.038,.05);
      const upper='upperarm'+t, lower='lowerarm'+t, wrist='wrist'+t;
      limb(upper,lower,[[-.27,.1],[.12,.132],[.58,.121],[1.07,.084]],coat);
      limb(lower,wrist,[[-.2,.082],[.18,.103],[.84,.074],[1.14,.068]],hide);
      limb(lower,wrist,[[.12,.104],[.23,.11],[.81,.087],[.93,.078],[.94,.06]],steel);
      for(const k of [.18,.8]) limb(lower,wrist,[[k,k<.5?.112:.09],[k+.055,k<.5?.114:.089]],gold);
      joint=upper; p=point(upper);
      oval(steel,p.x+s*.07,p.y,p.z,.174*build,.164,.19,0,18);
      for(let j=0;j<3;j++){
        const u=.19+j*.17;
        limb(upper,lower,[[u,.146-j*.009,.17-j*.012],[u+.17,.155-j*.009,.179-j*.012]],steel);
        limb(upper,lower,[[u+.14,.157-j*.009,.18-j*.012],[u+.19,.155-j*.009,.179-j*.012]],gold);
      }
      limb(wrist,'hand'+t,[[-.15,.071],[.95,.077],[1.75,.069],[1.81,.002]],hide);
      joint='hand'+t; p=point('handslot'+t);
      oval(hide,p.x,p.y+.026,p.z,.105,.086,.092);
      for(let i=0;i<4;i++) oval(0x653928,p.x+s*.038,p.y-.012,p.z+(i-1.5)*.041,.061,.056,.026,0,8);
      oval(hide,p.x-s*.046,p.y-.013,p.z+.033,.039,.047,.062);
    }
    // Stylised portrait. Brow ridges, irises, nose, jaw, moustache and beard
    // are modelled surfaces and follow the head through the entire turn.
    joint='head';
    oval(hair,0,1.971,-.044,.183,.227,.169,0,24);
    loft(skin,[[1.755,.018,.029,0,.089],[1.775,.077,.092,0,.063],[1.827,.136,.123,0,.04],
      [1.925,.164,.154,0,.023],[1.99,.167,.154,0,.017],[2.067,.162,.17],[2.149,.123,.134],[2.181,.02,.024]],32);
    for(const s of [-1,1]){
      oval(skin,.159*s,1.921,.026,.036,.059,.029);
      oval(0x753e30,.07*s,1.968,.157,.057,.021,.011,s*.12);
      oval(0xffdfb7,.069*s,1.964,.16,.044,.014,.011,s*.11);
      oval(0x211719,.071*s,1.964,.17,.016,.016,.009);
      oval(0xfff4cb,.068*s,1.969,.178,.004,.004,.003,0,6);
      cord(hair,[[.023*s,1.988,.179],[.074*s,2.005,.161],[.129*s,2.004,.118]],.013);
      oval(0xac6142,s*.022,1.898,.184,.02,.016,.019);
    }
    loft(skin,[[1.883,.024,.013,0,.177],[1.903,.033,.031,0,.19],[1.931,.021,.035,0,.164],[2.005,.014,.017,0,.162]],14);
    oval(0x692e29,0,1.839,.164,.058,.009,.009);
    if(beard){
      loft(hair,[[1.784-beard,.012,.01,0,.149],[1.795-beard*.56,.083,.074,0,.105],[1.816,.125,.098,0,.083],[1.855,.143,.091,0,.052]]);
      for(const s of [-1,1]) oval(hair,s*.125,1.862,.072,.031,.101,.055,-s*.34);
    }
    for(const s of [-1,1]) cord(hair,[[0,1.872,.178],[.043*s,1.869,.182],[.094*s,1.839,.148],[.115*s,1.844,.131]],beard ? .016 : .01);
    // Domed helmets, felt caps, fur brims and plumes.
    const fur=hat==='cap'||hat==='fur', top=fur?2.246:2.287;
    loft(fur?coat:steel,[[2.026,.197,.2],[2.109,.192,.198],[2.18,.162,.161],[top-.034,.092,.094],[top,.022,.025]],32);
    piping(gold,2.044,.198,.201,.014);
    if(fur){
      const fleece=hat==='fur'?0x503530:hair;
      piping(fleece,2.074,.192,.192,.041);
      for(let i=0;i<28;i++) oval(fleece,.191*Math.sin(tau*i/28),2.078,.194*Math.cos(tau*i/28),.041,.048,.04,i*.23,8);
    } else {
      piping(gold,2.107,.19,.198,.007);
      for(let j=0;j<8;j++){
        const a=tau*j/8;
        cord(gold,[[.197*Math.sin(a),2.05,.202*Math.cos(a)],[.165*Math.sin(a),2.18,.165*Math.cos(a)],[.029*Math.sin(a),top,.029*Math.cos(a)]],.007);
      }
      for(const s of [-1,1]){
        oval(steel,s*.171,1.935,.003,.043,.162,.099,s*.11);
        cord(gold,[[.16*s,2.04,.113],[.179*s,1.927,.094],[.182*s,1.819,.061]],.008);
      }
    }
    oval(gold,0,2.081,.216,.046,.055,.017);
    oval(coat,0,2.081,.23,.025,.033,.011);
    oval(gold,0,top,0,.048,.038,.048);
    if(hat==='spike') loft(gold,[[top,.032,.032],[2.433,.002,.002]]);
    if(hat==='crest'||hat==='wing'||hat==='fur'){
      const reach=hat==='wing' ? .39 : hat==='fur' ? .15 : .29;
      for(let i=-2;i<=2;i++){
        const x=i*.018;
        cord(i===0?trim:silk,[[0,top,0],[x,top+.097,-.035],[x*1.8,top+.13,-reach*.55],[x*2,top+.05-x*x*42,-reach],[x,top-.064-x*x*55,-reach*1.15]],.024,14);
      }
    }
    // The blade, bow and shield are built in each animated hand socket's local frame.
    function arm(side, file) {
      if (!file) return;
      joint='handslot'+side;
      socket=bones[ids[joint]].matrixWorld;
      const sign=side==='r'?-1:1, blade=0xcadbe1;
      if(file.includes('shield')) {
        const r=spec.id==='zhanibek' ? .46 : .385;
        socket=socket.clone().multiply(new THREE.Matrix4().makeRotationX(-.37));
        oval(steel,0,0,.132,r,r,.093,0,32);
        for(const [radius,z,thickness] of [[r-.011,.15,.019],[r*.83,.189,.01],[r*.42,.222,.013]]) {
          add(new THREE.TorusGeometry(radius,thickness,7,40).translate(0,0,z),gold);
        }
        for(let i=0;i<12;i++){
          const a=tau*i/12, x=Math.cos(a), y=Math.sin(a);
          oval(trim,x*r*.906,y*r*.906,.177,.015,.015,.014,0,8);
          oval(coat,x*r*.625,y*r*.625,.211,.064,.034,.015,a,10);
        }
        oval(gold,0,0,.222,.121,.121,.061,0,20);
        oval(coat,0,0,.27,.069,.069,.026);
      } else if(file.includes('crossbow')){
        for(const s of [-1,1]){
          cord(hide,[[0,0,0],[s*.26,.033,0],[s*.49,-.1,0],[s*.625,-.21,0],[s*.696,-.175,0]],.028,16);
          cord(gold,[[s*.60,-.195,0],[s*.625,-.21,0],[s*.696,-.175,0]],.032);
          cord(trim,[[s*.65,-.208,0],[0,-.208,0]],.004,2);
        }
        cord(gold,[[-.11,0,0],[.11,0,0]],.033,2);
      } else if(file.includes('axe')||file.includes('staff')){
        const staff=file.includes('staff'), l=staff?1.28:file.includes('2handed')?1.02:.71;
        cord(hide,[[0,-.37,0],[0,l,0]],.035,3);
        oval(gold,0,-.37,0,.047,.05,.047);
        if(staff) {
          oval(gold,0,l,0,.105,.165,.068);
          oval(coat,0,l,.045,.066,.11,.043);
        } else {
          loft(blade,[[l-.27,.008,.006,-.265],[l-.19,.066,.018,-.213],
            [l-.12,.164,.036,-.128],[l-.02,.202,.044,-.09],
            [l+.045,.166,.031,-.114],[l+.127,.005,.004,-.244]]);
          oval(gold,0,l-.042,0,.081,.119,.064);
          oval(steel,0,l-.04,.05,.054,.074,.031);
        }
      } else {
        const l=file.includes('dagger')?.47:file.includes('2handed')?1.26:1.02;
        cord(hide,[[0,-.198,0],[0,.161,0]],.033,3);
        oval(gold,0,-.187,0,.05,.056,.048);
        cord(gold,[[-.155,.185,0],[0,.141,0],[.155,.11,0]],.023);
        oval(gold,0,.145,0,.064,.053,.05);
        const rows=[];
        for(let i=0;i<=14;i++) {
          const t=i/14;
          rows.push([.155+(l-.155)*t,.051*(1-.25*t)*(i===14?.02:1),.013,sign*l*.16*t*t*t]);
        }
        loft(spec.id==='shakshak'?trim:blade,rows,8);
        cord(steel,rows.slice(0,13).map(([y,w,d,x])=>[x,y,d]),.005,12);
      }
      socket=null;
    }
    arm('r',spec.handR); arm('l',spec.handL);
    const geo=new THREE.BufferGeometry();
    for(const [name,array] of Object.entries({position:positions,normal:normals,color:colors}))
      geo.setAttribute(name,new THREE.Float32BufferAttribute(array,3));
    geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(joints,4));
    geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
    geo.setIndex(faces[0].concat(faces[1]));
    geo.addGroup(0,faces[0].length,0); geo.addGroup(faces[0].length,faces[1].length,1);
    return geo;
  }

  function dress(model, spec, source) {
    const bones=fit(model);
    if(!skins.has(spec.id)) skins.set(spec.id,sculpt(bones,spec));
    const mesh=new THREE.SkinnedMesh(skins.get(spec.id),[
      new THREE.MeshStandardMaterial({vertexColors:true,roughness:.81}),
      new THREE.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.56})
    ]);
    mesh.name='Batyr_'+spec.id;
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.frustumCulled=false;
    model.add(mesh);
    mesh.bind(new THREE.Skeleton(bones));
    return retarget(source);
  }
  return {dress};
})();
