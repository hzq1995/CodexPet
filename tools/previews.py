from pathlib import Path
import subprocess,concurrent.futures,json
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
def preview(pair):
    role,key=pair
    out=root/'previews'/role/(key+'.webp')
    out.parent.mkdir(exist_ok=True,parents=True)
    crop='' if role=='whale' else 'crop=136:108,'
    subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-c:v','libvpx-vp9','-i',str(folder(role)/(key+'.webm')),'-an','-filter_threads','1','-vf','fps=5,scale=192:108:flags=lanczos,'+crop+'format=yuva420p,lut=a=if(lt(val\\,5)\\,0\\,val)','-c:v','libwebp_anim','-quality','48','-compression_level','4','-loop','0',str(out)],check=True)
if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        list(pool.map(preview,[(role,key) for role in ['dragon','whale','pika'] for key,_ in catalog(role)]))
