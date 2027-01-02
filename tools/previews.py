from pathlib import Path
import subprocess,concurrent.futures,json,tempfile
root=Path(__file__).resolve().parents[1]
# Use staged assets after running python build.py --stage-only.
import sys
app=Path(sys.argv[1])/'resources'/'app' if len(sys.argv)>1 else None
def folder(role):
    if not app:return root/role
    if role=='whale':return app/'assets'/'webm'
    return app/'runtime'/'electron-helper'/role
def catalog(role):
    if role=='whale':return [(p.stem,p.stem) for p in sorted(folder(role).glob('*.webm'))]
    return [(a[1],a[2]) for a in json.loads((root/role/'actions.json').read_text('utf8'))]
def long_previews(role,source):
    """Show each activity once. No random story selection or repeated holds."""
    sets=json.loads((root/role/'pastimes.json').read_text('utf8'))
    out=root/'previews'/role/'long'
    out.mkdir(exist_ok=True,parents=True)
    for key,a in (sets['poses']|sets['stories']).items():
        ids=a.get('loop') or a['scene']
        with tempfile.TemporaryDirectory() as tmp:
            playlist=Path(tmp)/'frames.ffconcat'
            paths=[(source/(name+'.webm')).resolve().as_posix().replace("'","'\\''") for name in ids]
            playlist.write_text(''.join("file '"+p+"'\n" for p in paths),'utf8')
            subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-c:v','libvpx-vp9',
                '-f','concat','-safe','0','-i',str(playlist),'-an','-filter_threads','1',
                '-vf','settb=1/24,setpts=N,fps=5,scale=192:108:flags=lanczos,crop=136:108,format=yuva420p,lut=a=if(lt(val\\,5)\\,0\\,val)',
                '-c:v','libwebp_anim','-quality','48','-compression_level','4','-loop','0',str(out/(key+'.webp'))],check=True)
def preview(pair):
    role,key=pair
    out=root/'previews'/role/(key+'.webp')
    out.parent.mkdir(exist_ok=True,parents=True)
    crop='' if role=='whale' else 'crop=136:108,'
    subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-c:v','libvpx-vp9','-i',str(folder(role)/(key+'.webm')),'-an','-filter_threads','1','-vf','fps=5,scale=192:108:flags=lanczos,'+crop+'format=yuva420p,lut=a=if(lt(val\\,5)\\,0\\,val)','-c:v','libwebp_anim','-quality','48','-compression_level','4','-loop','0',str(out)],check=True)
if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        list(pool.map(preview,[(role,key) for role in ['dragon','whale','pika'] for key,_ in catalog(role)]))
    for role in ('dragon','pika'):
        if (root/role/'pastimes.json').exists():
            long_previews(role,folder(role))
