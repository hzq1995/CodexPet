"""Build a portable x64 Windows app from pinned, verified npm and Electron releases.
SPDX-License-Identifier: MIT
Python 3.10+ and .NET Framework 4.x on Windows. No npm install scripts.
"""
import argparse,base64,hashlib,os,shutil,struct,subprocess,tarfile,tempfile,urllib.request,zipfile,json
from pathlib import Path
HERE=Path(__file__).resolve().parent
VERSION='2.1.0'
PET_URL="https://registry.npmjs.org/dsh-pet/-/dsh-pet-0.4.15.tgz"
PET_SHA=base64.b64decode('fHwwA/Kr1yBzuPTw+hDkWgO3VPBElDeYUWwQqIWUMjsG/EfAiCA91uWMPnY1RaK02s0xDwIP7JdFvZt/xfF5pw==').hex()
EL_NAME='electron-v45.2.3-win32-x64.zip'
EL_URL="https://github.com/electron/electron/releases/download/v45.2.3/"+EL_NAME
EL_SHA="489cd061908e697394b004298bf5ffd345c935d10e8ca197ba819f019ab2dec0"
def digest(path,method='sha256'):
    h=hashlib.new(method)
    with path.open('rb') as f:
        while chunk:=f.read(1024*1024): h.update(chunk)
    return h.hexdigest()
def fetch(path,url,expected,method='sha256'):
    if not path.exists():
        print('Downloading',url,flush=True)
        tmp=path.with_suffix('.download')
        with urllib.request.urlopen(url,timeout=90) as src,tmp.open('wb') as dst:
            shutil.copyfileobj(src,dst)
        if digest(tmp,method)!=expected:raise ValueError('Unexpected digest for '+url)
        tmp.replace(path)
    if digest(path,method)!=expected:raise ValueError('Wrong package digest for '+str(path))
PACKS = {'dragon': 'd15175dcd9a97eb288335535fd6284ebcb66f8c4a6ab11bad1834a15f3316024', 'pika': '6164d634fd60e62e9e8fdf9e2ee38643a100649b55a474ee41e692a9321d6f91'}
PACK_URL = "https://github.com/hzq1995/CodexPet/releases/download/assets-1.7.1/"

EXTRAS = {
    "dragon": "2427fbe26c009d3805e5b9c6d797dc88b2d5354db40e0821585e313cfda0cebd",
    "pika": "a1c56e85c076ff2dfd2466311585e0cc8a1ea073d12d6bd54f0752c2fc896802",
}
EXTRA_URL = "https://github.com/hzq1995/CodexPet/releases/download/assets-1.9.0/"

UPDATES = {
    "dragon": "a9a6ee09d9cf6f3aa491a2680e7de4cc9397e7da85195bbcbf4f89815a7c4579",
    "pika": "c9050d00391dfb02289c7dede2a4a1f2671c7e00e24ebfa4c148ea8f8ad1b0f9"
}
UPDATE_URL = "https://github.com/hzq1995/CodexPet/releases/download/assets-2.0.0/"

PASTIMES = {
    'dragon': ('2.1.0', '646bc945f3e0d42e3d37be38a6ea722500aab1febd9b90dd75c47a6a38ec8024'),
}

def stage_pastimes(build, helper, role, version, checksum):
    # Sequence pieces are private to the scheduler. Never put them in a
    # random-action bag: the beginning and end of each have different poses.
    sets = json.loads((HERE / role / 'pastimes.json').read_text('utf8'))
    clips = json.loads((HERE / role / 'sequences.json').read_text('utf8'))
    names = set()
    for pose in sets['poses'].values():
        names.update([pose['in'], *pose['loop'], pose['out']])
    for story in sets['stories'].values():
        names.update([*story['scene'], story['hold'], story['out']])
    if len(sets['poses']) != 6 or len(sets['stories']) != 3 or names != set(clips):
        raise ValueError('Incomplete sequence catalog: ' + role)
    if any(len({c[key] for c in clips.values()}) != len(clips) for key in ('source','output')):
        raise ValueError('Duplicate sequence clips: ' + role)
    filename = role + '-' + version + '.zip'
    archive = build / filename
    fetch(archive, 'https://github.com/hzq1995/CodexPet/releases/download/assets-' + version + '/' + filename, checksum)
    with zipfile.ZipFile(archive) as z:
        if sorted(z.namelist()) != sorted(n + '.webm' for n in names):
            raise ValueError('Unexpected sequence archive contents: ' + role)
        for name, spec in clips.items():
            if not name.isascii() or not name.isalpha():
                raise ValueError('Unexpected clip name: ' + name)
            target = helper / role / (name + '.webm')
            if target.exists() or spec['resolution'] != [704,832] or spec['webm'] != [1280,720]:
                raise ValueError('Unexpected sequence clip: ' + name)
            data = z.read(target.name)
            if hashlib.sha256(data).hexdigest() != spec['output']:
                raise ValueError('Wrong sequence clip: ' + name)
            target.write_bytes(data)
    return sets

def unpack_assets(build, role, manifest, dest):
    # Keep the original release usable from cache. Fetch only the added clips.
    archives = [(role + ".zip", PACK_URL, PACKS[role])]
    if role in EXTRAS:
        archives.append((role + "-1.9.0.zip", EXTRA_URL, EXTRAS[role]))
    archives.append((role + "-2.0.0.zip", UPDATE_URL, UPDATES[role]))
    # Only 17 dragon clips may replace earlier versions. Both old and new
    # hashes are pinned. All other keys must occur exactly once.
    repairs = {k: v["mintRepair"]["input"] for k, v in manifest.items() if "mintRepair" in v}
    dest.mkdir()
    remaining = set(manifest)
    for filename, url, checksum in archives:
        archive = build / filename
        fetch(archive, url + filename, checksum)
        with zipfile.ZipFile(archive) as source:
            for name in source.namelist():
                if not name.endswith(".webm"):
                    continue
                key = name[:-5]
                if url == UPDATE_URL and key in repairs:
                    if key in remaining or digest(dest / name) != repairs.pop(key):
                        raise ValueError("Incorrect base for repaired clip: " + key)
                    remaining.add(key)
                if not key.isascii() or not key.isalpha() or key not in remaining:
                    raise ValueError("Unexpected or duplicate clip: " + name)
                (dest / name).write_bytes(source.read(name))
                remaining.remove(key)
    if repairs:
        raise ValueError("Missing dragon repairs")
    if remaining:
        raise ValueError("Incomplete " + role + " archives: " + ", ".join(sorted(remaining)))

def handoff_frames(manifest):
    cues = {}
    for key, item in manifest.items():
        if "handoffFrame" not in item:
            continue
        frame = item["handoffFrame"]
        if key in ("doze","sleep","wake","lift","trip","walk","run","fall") or type(frame) is not int or not 171 <= frame <= 230:
            raise ValueError("Invalid static tail for " + key)
        cues[key] = frame
    return cues

def patch(file,*edits):
    s=file.read_text('utf-8')
    for old,new in edits:
        if s.count(old)!=1:raise ValueError('Unexpected upstream text in '+str(file)+': '+old[:100])
        s=s.replace(old,new)
    file.write_text(s,encoding='utf-8',newline='\n')
def stage(build):
    tgz=build/'dsh-pet.tgz'
    runtime=build/EL_NAME
    if not runtime.exists():
        cache=Path(os.environ['LOCALAPPDATA'])/'electron'/'Cache'
        for p in cache.glob('*/'+EL_NAME):
            if digest(p)==EL_SHA:
                runtime=p
                break
    fetch(tgz,PET_URL,PET_SHA,'sha512')
    fetch(runtime,EL_URL,EL_SHA)
    folder=Path(tempfile.mkdtemp(prefix='pet-',dir=build))
    app=folder/'resources'/'app'
    with zipfile.ZipFile(runtime) as z:z.extractall(folder)
    (folder/'electron.exe').rename(folder/'CodexPetHost.exe')
    (folder/'resources'/'default_app.asar').unlink(missing_ok=True)
    with tarfile.open(tgz) as z:
        for item in z:
            if not item.isfile() or not item.name.startswith('package/'):continue
            relative=item.name[8:]
            if relative in ('lib/client.js','lib/index.js','lib/standalone.js'):continue
            if not (relative.startswith(('lib/','runtime/electron-helper/','assets/webm/','assets/pic/','assets/sound/')) or
                    relative in ['assets/config.jsonc','assets/logo.png','assets/main-character.png','LICENSE']):continue
            dest=app/relative
            if app not in dest.resolve().parents:raise ValueError('Invalid path')
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(z.extractfile(item).read())
    # Use the same artwork in the system tray and PE resource.
    ico=(HERE/'whale.ico').read_bytes()
    reserved,kind,count=struct.unpack_from('<HHH',ico)
    if (reserved,kind)!=(0,1) or count!=10:raise ValueError('Invalid whale.ico')
    frames={}
    for i in range(count):
        width,height,_,_,_,bits,length,offset=struct.unpack_from('<BBBBHHII',ico,6+i*16)
        png=ico[offset:offset+length]
        if width!=height or bits!=32 or len(png)!=length or not png.startswith(b'\x89PNG'):raise ValueError('Invalid icon frame')
        frames[width or 256]=png
    (app/'assets'/'logo.png').write_bytes(frames[256])
    if len(list((app/'assets'/'webm').glob('*.webm')))!=115:raise ValueError('Unexpected animation library')
    for src in ['boot.mjs','packs.cjs','listener.cjs','remote.cjs','monitor.cjs','threads.cjs','companion.cjs','NOTICE.txt','LICENSE','THIRD_PARTY.txt']:
        shutil.copy2(HERE/src,app/src)
    (app/'package.json').write_text(json.dumps(dict(name='codex-pet',productName='Codex Pet',main='boot.mjs',type='module',version=VERSION,license='SEE LICENSE IN NOTICE.txt')),encoding='utf-8')
    helper=app/'runtime'/'electron-helper'
    for name in ['pastimes.js','motion.js','threads.js','threads.css','status.js','status.css']:shutil.copy2(HERE/name,helper/name)
    clips=sorted(f.stem for f in (app/'assets'/'webm').glob('*.webm'))
    with (helper/'motion.js').open('a',encoding='utf8') as f:
        f.write('\n;window.petCatalog='+json.dumps(clips)+';\n')
    actions=json.loads((HERE/'pika'/'actions.json').read_text('utf8'))
    ids=[a[1] for a in actions]
    if len(set(ids))!=120 or len(ids)!=120:raise ValueError("Incomplete Pika manifest")
    specs=json.loads((HERE/'pika'/'verification.json').read_text('utf8'))
    if set(specs)!=set(ids) or len(set(m['output'] for m in specs.values()))!=120 or len(set(m['source'] for m in specs.values()))!=120:
        raise ValueError('Missing or repeated Pika motion')
    if sum(v['resolution']==[704,832] for v in specs.values())!=120:raise ValueError('Unexpected HD set')
    unpack_assets(build, 'pika', specs, helper/'pika')
    for key in ids:
        asset=helper/'pika'/(key+'.webm')
        if asset.parent!=helper/'pika' or not key.isalpha() or not key.isascii():raise ValueError(key)
        spec=specs[key]
        if (spec['resolution'],spec['webm']) !=([704,832],[1280,720]) or spec['metrics']['count']!=243 or digest(asset)!=spec['output']:
            raise ValueError('Unexpected Pika animation: '+key)
    with (helper/'motion.js').open('a',encoding='utf8') as f:
        f.write('\n;window.pikaCatalog='+json.dumps([a[:3] for a in actions])+';\n')
    dragon=HERE/'dragon'
    catalog=json.loads((dragon/'actions.json').read_text('utf8'))
    meta=json.loads((dragon/'verification.json').read_text('utf8'))
    if len(catalog)!=120 or len({a[1] for a in catalog})!=120 or set(meta)!={a[1] for a in catalog}:
        raise ValueError('Incomplete GPT dragon manifest')
    if any(len({v[k] for v in meta.values()})!=120 for k in ('source','output')):
        raise ValueError('Duplicate dragon footage')
    unpack_assets(build, 'dragon', meta, helper/'dragon')
    for key,spec in meta.items():
        if not key.isascii() or not key.isalpha():raise ValueError(key)
        asset=helper/'dragon'/(key+'.webm')
        if spec['resolution']!=[704,832] or spec['webm']!=[1280,720] or spec['metrics']['count']!=243 or spec['output']!=digest(asset):
            raise ValueError('Unexpected GPT dragon take: '+key)
    sets = {role: stage_pastimes(build,helper,role,*spec) for role,spec in PASTIMES.items()}
    with (helper/'motion.js').open('a',encoding='utf8') as f:
        f.write('\n;window.petLongSets='+json.dumps(sets)+';\n')
        f.write('\n;window.dragonCatalog='+json.dumps([a[:3] for a in catalog])+';\n')
        cues = dict(dragon=handoff_frames(meta), pika=handoff_frames(specs))
        f.write('\n;window.petHandoffs='+json.dumps(cues)+';\n')
    patch(helper/'index.html',('</head>','<link rel="stylesheet" href="./threads.css">\n    <link rel="stylesheet" href="./status.css">\n  </head>'),
        ('<script src="./renderer.js"></script>','<script src="./pastimes.js"></script>\n    <script src="./motion.js"></script>\n    <script src="./status.js"></script>\n    <script src="./threads.js"></script>\n    <script src="./renderer.js"></script>'))
    patch(helper/'index.html',('transition: opacity 0.18s ease;', 'transition: none;'))
    patch(helper/'renderer.js',('sprites = [new PetSprite(pet)];','sprites = [new PetSprite(pet)];\n    window.codexDeck.mount(sprites[0]);'))
    patch(helper/'sprite.js',('this.reportWindow(fit);','this.reportWindow(fit);\n      window.codexDeck?.place();'))
    sprite=helper/'sprite.js'
    code=sprite.read_text('utf-8')
    start=code.index('    this.size = pet.size;')
    end=code.index('    this.winOffset = ',start)
    geom=code[start:end].replace('const m = this.size * WINDOW_MARGIN_RATIO;', 'const m = Math.max(178, this.size * WINDOW_MARGIN_RATIO);')
    code=code[:start]+"    this.configureSize(pet);\n    const fontConf = pet.font || config.font || S.DEFAULT_FONT;\n"+code[end:]
    code=code.replace("  dispose() {","  configureSize(pet){\n"+geom+"  }\n  dispose() {")
    sprite.write_text(code,'utf-8')
    patch(helper/'sprite'/'input.js',
        ("this.dragState.active ||\n      this.menuOpen ||","this.dragState.active ||\n      (!!this.threadBox && !this.threadBox.hidden) ||\n      this.menuOpen ||"),
        (".pet-bubble.is-clickable',",".pet-bubble.is-clickable, .cp-threads:not([hidden])',"),
        ("this.setInteractive(inBody);","""const cp=this.threadBox && !this.threadBox.hidden && this.threadBox.getBoundingClientRect();
    this.setInteractive(inBody || !!(cp && wx>=cp.left && wx<cp.right && wy>=cp.top && wy<cp.bottom));"""))
    # Keep left click and captured dragging. Ignore right clicks and upstream shortcuts.
    init=helper/'sprite'/'init.js'
    txt=init.read_text('utf-8')
    start=txt.index("    this.hit.addEventListener('pointerdown'")
    end=txt.index("    // 文本输入拿到焦点",start)
    txt=txt[:start]+'''    this.hit.addEventListener('pointerenter',()=>window.petMotion.pauseWalk(this),{signal:ac.signal})
    this.hit.addEventListener('pointerdown',e=>this.onPointerDown(e),{signal:ac.signal})
    this.hit.addEventListener('pointermove',e=>this.onPointerMove(e),{signal:ac.signal})
    this.hit.addEventListener('lostpointercapture',e=>{if(this.dragState.active)this.onPointerUp(e)},{signal:ac.signal})
    this.hit.addEventListener('click',e=>{if(e.button===0)this.onClick(e)},{signal:ac.signal})
    window.addEventListener('pointerup', e=>{if(this.dragState.active)this.onPointerUp(e)}, {signal:ac.signal})
    window.addEventListener('pointercancel', e=>{if(this.dragState.active)this.onPointerUp(e)}, {signal:ac.signal})
    window.addEventListener('contextmenu', e=>e.preventDefault(), {capture:true,signal:ac.signal})
    window.addEventListener('dragover', e=>e.preventDefault(), {signal:ac.signal})
    window.addEventListener('drop', e=>e.preventDefault(), {signal:ac.signal})
''' + txt[end:]
    init.write_text(txt,'utf-8')
    # Keep native body hit testing at all display scales. No upstream host shortcuts.
    patch(init,('this.animations = pet.animations;', 'this.animations = window.petMotion.withWalks(pet.animations);'))
    patch(helper/'sprite'/'motion.js',
        ('        this.customPos = { rx: targetRatio, ry: targetYRatio };','        this.customPos = { rx: targetRatio, ry: targetYRatio };\n        window.petMotion.touchDown(this);'),
        ('this.playOnce(S.pick(this.animations.impacts));',"""this.playOnce(this.cpGroups ? window.petMotion.draw(this,'impacts',this.animations.impacts) : S.pick(this.animations.impacts));"""),
        ('  stopMove() {','  stopMove() {\n    window.petMotion.park(this);'),
        ('this.sendBounds(current.x * W - this.halfW, current.y * H - this.halfH);',
         '''const x=current.x * W - this.halfW, y=current.y * H - this.halfH;
      this.sendBounds(x,y);
      if(window.petMotion.blocked(this,x,y,t)){
        window.petMotion.pauseWalk(this);
        return;
      }'''))
    source=helper/'sprite'/'input.js'
    code=source.read_text('utf-8')
    a=code.index('    // Ctrl（macOS',code.index('  onClick(e) {'))
    b=code.index('    // 积分判定已在',a)
    code=code[:a]+code[b:]
    a=code.index("      this.postSleepAction('wake');",code.index('  onClick(e) {'))
    b=code.index('    // 点击音效与',a)
    code=code[:a]+'''      window.petMotion.wake(this);
      if(this.sleeping)return;
    }
''' +code[b:]
    code=code.replace('this.playOnce(S.pick(this.animations.clicks));','this.playOnce(this.cpGroups ? window.petMotion.draw(this,"clicks",this.animations.clicks) : S.pick(this.animations.clicks,this.anim));')
    source.write_text(code,'utf-8')
    patch(helper/'sprite'/'input.js',
          ('this.hoverBody = inBody;', 'this.hoverBody = inBody; if(inBody)window.petMotion.pauseWalk(this);'),
          ('const input = { dragging: this.dragState.active, rects };','const input = { dragging: this.dragState.active || !!this.scaleActive, rects };'),
          ('this.hit.setPointerCapture(e.pointerId);','e.currentTarget.setPointerCapture(e.pointerId);'),
          ('this.setTip(inBody);','this.setTip(false);'),
          ('this.setTip(px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);','this.setTip(false);'))
    for rel in ['sprite/playback.js']:
        source=helper/rel
        content=source.read_text('utf-8')
        for prop in ['sleeping']:
            for v in ['true','false']:
                token='this.'+prop+' = '+v+';'
                content=content.replace(token,token+' window.codexDeck?.draw();')
        source.write_text(content,'utf-8')
    # Keep the selected loopback port compatible with both browser and Node Fetch.
    patch(app/'lib'/'app.js',('''server.once("error", reject);
		server.listen(0, "127.0.0.1", () => {''','''createRequire(import.meta.url)("../listener.cjs").listenLocal(server).then(() => {'''),
        ('''server.closeAllConnections();
					await new Promise((done) => server.close(() => done()));
				}
			});
		});''','''server.closeAllConnections();
					await new Promise((done) => server.close(() => done()));
				}
			});
		}).catch(reject);'''))
    patch(app/'lib'/'app.js',('app.on("second-instance", () => log("已有一个实例在运行，忽略本次启动"));',''),
        ('const workStatusBridge = createWorkStatusBridge({',
        '''// Publish through the upstream in-process state store, including a validated local thread ID.
    createRequire(import.meta.url)("../companion.cjs").attach(view=>state$1.writeSection("workStatus",view));
    const workStatusBridge = createWorkStatusBridge({'''))
    patch(helper/'main.js',("app.setName('dsh-pet-electron-helper');","app.setName('Codex Pet');"),
        ("'com.dsh.pet.app'","'org.community.codexpet.desktop'"),
        ("if (APP_MODE) app.setPath('userData', path.join(app.getPath('appData'), 'dsh-pet'));","// boot.mjs has already selected our isolated profile."))
    patch(helper/'main'/'tray.js',
        ("'use strict';","'use strict';\nconst codexPet = require('../../../companion.cjs');"),
        ("...(dataLocationMarker\n","...(false && dataLocationMarker\n"),
        ("async function buildMenu() {","async function readPets() {"),
        ("if (!pets.length) return null;", """return pets;
  }

  // A second launch or a left click only restores visibility. The character
  // is chosen by the overlay from options.json, independently of the host name.
  let restoring = false;
  async function restorePet() {
    if (restoring) return;
    restoring = true;
    try {
      const pets = await readPets();
      const pet = pets?.find(p => p.id === 'main') || pets?.[0];
      if (pet && !isDesktopDisplay(pet.display)) {
        await traySetPetDisplay(pet.id, toggleDisplay(pet.display));
      }
    } catch (err) {
      console.error('[CodexPet] Could not restore pet:', err);
    } finally {
      restoring = false;
    }
  }
  app.on('second-instance', restorePet);

  async function buildMenu() {
    const pets = await readPets();
    if (!pets?.length) return null;"""),
        ("hostRequest('POST', petRoute + '/pet-display',","return hostRequest('POST', petRoute + '/pet-display',"),
        ("label: pet.name || pet.id,", "label: pets.length === 1 || pet.id === 'main' ? '显示宠物' : '显示宠物（' + pet.id + '）',"),
        ("const appItems = [","const appItems = [\n      {label:'关于与开源许可',click:codexPet.about},"),
        ("img = img.resize({ width: 16, height: 16 });","if (process.platform !== 'win32') img = img.resize({ width: 16, height: 16 });"),
        ("tray.setToolTip('dsh-pet 桌面宠物');" ,"codexPet.bindTray(tray);"),
        ("if (platform.leftClickPopsMenu) tray.on('click', () => tray.popUpContextMenu());","tray.on('click', restorePet);"))
    patch(helper/'preload.js',("contextBridge.exposeInMainWorld('petBridge', {","""contextBridge.exposeInMainWorld('petBridge', {
  watchCodex(fn){
    ipcRenderer.on('codex:threads',(_,data)=>fn(data));
    ipcRenderer.send('codex:listen');
  },
  dismissCodex(id){ipcRenderer.send('codex:dismiss',id)},
  foldCodex(value){ipcRenderer.send('codex:fold',value)},
  codexOpen(id){ipcRenderer.send('codex:open',id)},
  codexScale(value){ipcRenderer.send('codex:scale',value)},
  codexControl(name){ipcRenderer.send('codex:controls',name)},"""))
    patch(helper/'events.js',
        ('applyMenuLeaf(s.sections ? s.sections.menu : null);','''applyMenuLeaf(s.sections ? s.sections.menu : null);
        // A running Codex turn can predate the renderer. Render the first snapshot as well.
        if(s.sections?.workStatus?.data?.state) applyWorkStatusLeaf(s.sections.workStatus);'''),
        ("this.workText = (snapshot && snapshot.task) || configuredText || null;","this.workText = null; // Replaced by the persistent Codex conversation list."),
        ("const stateChanged = this.prevWorkState !== state;","const stateChanged = this.prevWorkState !== state || this.prevCodexSession !== this.workSessionId;\n  this.prevCodexSession = this.workSessionId;"),
        ("""  S.postAction(FOCUS_SESSION_URL, { sessionId }).then((ok) => {
    if (!ok) console.warn('[dsh-pet] 跳会话：宿主未接受 pet=' + this.pet.id);
  });
  if (window.petBridge) window.petBridge.focusDshHost(config.revealScheme);""","  window.petBridge?.codexOpen(sessionId);"))
    patch(helper/'events.js',
         ('for (const s of sprites) if (!s.sleeping) s.onWorkTick(snap, workTick);', '''for (const s of sprites) {
    if(snap?.state)window.petMotion.wake(s);
    s.onWorkTick(snap,workTick);
  }'''),
         ('this.workState = state;', 'const previous=this.workState; this.workState = state; window.petPastimes.change(this,state,previous);'),
         ('const name = S.pickSlot(slot, this.anim); // 数组槽位档内随机抽 1，避开当前正播动画（与浏览器一致）', '''// Routine changes take effect at the next natural clip boundary.
  if(this.sleeping || this.dragState.active || !stateChanged ||
     (this.cpLong && previous==='waiting' && state==='waiting') ||
     (window.petMotion.routine(state) && (window.petMotion.recovering(this) ||
        (this.cpShown && (this.cpLong || this.cpDragon || !window.petMotion.isQuiet(this,this.cpShown))))) ||
     (window.petMotion.routine(previous) && window.petMotion.routine(state))) return;
  const name = window.petMotion.choose(this,state,slot);'''),
         ('const rotating = !terminal && Array.isArray(slot) && slot.length > 1;', 'const rotating = !terminal;'))
    playback=helper/'sprite'/'playback.js'
    code=playback.read_text('utf-8')
    a=code.index('  playIdle() {')
    b=code.index('  handleEnded() {',a)
    code=code[:a]+'''  playIdle(){ window.petMotion.idle(this) },
''' + code[b:]
    a=code.index('    const isEvent = S.isEventAnim(animations.events, this.anim);')
    b=code.index('  resumeWorkStatusAnim() {',a)
    code=code[:a]+'''    if(animations.turn.includes(this.anim)) this.facing=this.facing==='left'?'right':'left';
    this.playIdle();
  },
''' +code[b:]
    a=code.index('    const name = S.pickSlot(slot, this.anim);',code.index('  resumeWorkStatusAnim() {'))
    b=code.index('    return true;',a)
    code=code[:a]+'''    this.playOnce(window.petMotion.choose(this,state,slot));
''' +code[b:]
    # The current sprite owns exactly two decoder slots. Keep upstream sleep
    # and movement behavior but replace its loadeddata/opacity handoff.
    i=code.index('  switchTo(next,')
    j=code.index('  restartLoop(el)',i)
    code=code[:i]+code[j:]+'\n'+(HERE/'player.js').read_text('utf8')
    playback.write_text(code,'utf-8')
    # Drag release always lands in a relaxed pose. Activity resumes after it.
    patch(helper/'sprite'/'input.js',("""      if (!this.sleeping && !this.resumeWorkStatusAnim()) {
        if (this.animations.idle.length) this.playOnce(S.pick(this.animations.idle, this.anim));
      }""","""      if (!this.sleeping) this.playOnce(window.petMotion.settle(this));"""))
    # One-shot work clips already advance on ended. Never reassign the
    # visible video's ended handler while another action is loading.
    events=helper/'events.js'
    text=events.read_text('utf8')
    i=text.index('    // 回空闲：把正在循环播')
    j=text.index('    // 空闲：收起常驻气泡',i)
    events.write_text(text[:i]+text[j:],'utf8')
    # Drop the complete context-menu entry points, retaining the upstream action dispatcher.
    menu=helper/'sprite'/'menu.js'
    txt=menu.read_text('utf-8')
    txt=txt[:txt.index('  onContextMenu(e) {')]+txt[txt.index('  /** keepFacing ='):]
    txt=txt[:txt.index("    if (leaf.action === 'open-site')")]+txt[txt.index("    if (leaf.action === 'show-balance')"):]
    txt=txt[:txt.index("    if (leaf.action === 'pick-position')")]+txt[txt.index("    if (leaf.action === 'set-display')"):]
    menu.write_text(txt,'utf-8')
    txt=(helper/'renderer.js').read_text('utf-8')
    patch(helper/'renderer.js',(txt[txt.index("    '@font-face{"):txt.index("    '.pet-hit{cursor:")],""))
    patch(app/'assets'/'config.jsonc',('"family": "candy"','"family": "yahei"'),('"size": 462','"size": 386'),
        ('"corner": "top-right"','"corner": "bottom-right"'),('"marginY": 100','"marginY": 22'),
        ('"clickSoundEnabled": true','"clickSoundEnabled": false'),
        ('"whisperEnabled": true','"whisperEnabled": false'),('"balanceEnabled": true','"balanceEnabled": false'),
        ('"menu": []','"menu": ["display"]'))
    patch(helper/'sprite.js',('    this.ac.abort();','    clearTimeout(this.cpNap);this.cpCancelLoad?.();this.cpBlend?.();this.pending=null;this.ac.abort();'))
    return folder
def pack(build,folder,out):
    payload=build/'runtime.zip'
    with zipfile.ZipFile(payload,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
        for file in sorted(folder.rglob('*')):
            if file.is_file():
                direct=file.suffix.lower() in ('.webm','.png','.jpg','.zip')
                z.write(file,file.relative_to(folder),compress_type=zipfile.ZIP_STORED if direct else zipfile.ZIP_DEFLATED)
    stamp=VERSION+'-'+digest(payload)[:14]
    icon=HERE/'whale.ico'
    cs=build/'Launcher.cs'
    cs.write_text((HERE/'Launcher.cs').read_text('utf-8').replace('BUILD_ID',stamp),encoding='utf-8-sig')
    compiler=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    out.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run([str(compiler),'/nologo','/target:winexe','/platform:x64','/optimize+','/reference:System.IO.Compression.dll',
        '/reference:System.Windows.Forms.dll','/win32icon:'+str(icon),'/resource:'+str(payload)+',runtime.zip','/out:'+str(out),str(cs)],check=True)
    print('Build',stamp,'SHA256',digest(out),flush=True)
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--build',type=Path,default=HERE/'build')
    cli.add_argument('--out',type=Path,default=HERE/'dist'/'CodexPet.exe')
    cli.add_argument('--stage-only',action='store_true')
    args=cli.parse_args()
    b=args.build.resolve();b.mkdir(parents=True,exist_ok=True)
    folder=stage(b)
    print(folder,flush=True)
    if not args.stage_only:pack(b,folder,args.out.resolve())
