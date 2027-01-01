# SPDX-License-Identifier: MIT
"""Repair the decoded 4:2:0 edge of dragon clips without keying the artwork again.
Usage: python defringe.py ../src17/dragon ./dragon
For cyan residue on already de-greened footage, supply the *input* manifest:
python defringe.py --mint --manifest dragon/verification.json SRC DEST look shysmile
"""
from pathlib import Path
import argparse
import subprocess as sp, numpy as np, scipy.ndimage as nd, json, hashlib, time
from concurrent.futures import ThreadPoolExecutor
W,H=640,720
N=W*H
def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()
def decode(src):
    p=sp.Popen(['ffmpeg','-v','error','-c:v','libvpx-vp9','-threads','2','-i',str(src),
        '-vf','crop=640:720:320:0','-pix_fmt','yuva420p','-f','rawvideo','-'],stdout=sp.PIPE)
    try:
        while block:=p.stdout.read(N*5//2):
            assert len(block)==N*5//2
            yield np.frombuffer(block,np.uint8).copy()
    finally:
        p.stdout.close()
        assert p.wait()==0
def planes(a):
    return a[:N].reshape(H,W),a[N:5*N//4].reshape(H//2,W//2),a[5*N//4:3*N//2].reshape(H//2,W//2),a[3*N//2:].reshape(H,W)
def correct(a,apply):
    # Work directly in decoded chroma samples. Keep luma and all alpha values.
    y,u,v,alpha=planes(a)
    du=u.astype(np.int16)-128
    dv=v.astype(np.int16)-128
    # BT.601 limited range, 10x min(G-R,G-B). One U,V sample per 2x2.
    excess=np.minimum(-4*du-24*dv,-24*du-8*dv)
    a1 = np.maximum(alpha[::2],alpha[1::2])
    visible=np.maximum(a1[:,::2],a1[:,1::2])>30
    a2 = np.minimum(alpha[::2],alpha[1::2])
    core=np.minimum(a2[:,::2],a2[:,1::2])>210
    near=~nd.minimum_filter(core,15)
    band=near & visible
    # Small isolated flecks in cavities between locks and wing tips.
    labels,total=nd.label((excess>70)&visible)
    if total:
        sizes=np.bincount(labels.ravel())
        isolated=sizes<=24
        isolated[0]=False
        band|=isolated[labels]&~nd.minimum_filter(core,57)
    strong=(excess>210)&band
    stats=[int(strong.sum()),int(((excess>100)&band).sum()),int(((excess>210)&visible&~band).sum())]
    if apply:
        # Neutralize green along the contour with a small violet bias.
        # Retain legitimate saturated detail on broad, solid props.
        sel=band & (excess>4)
        change=np.clip((excess[sel]+95)//28,1,112)
        for c in (u,v):c[sel]=np.minimum(255,c[sel]+change)
    return stats
def clean_mint(a):
    """Repair low-saturation cyan spill in white-dragon footage, in YUVA420p.

    The green key leaves blue-grey on lavender, even where G <= B. Only
    restore chroma near the alpha contour; never key an opaque colour out.
    """
    y,u,v,alpha=planes(a)
    low=np.minimum(alpha[::2],alpha[1::2])
    core=np.minimum(low[:,::2],low[:,1::2])>=224
    high=np.maximum(alpha[::2],alpha[1::2])
    vis=np.maximum(high[:,::2],high[:,1::2])>10
    # Feather the inner boundary so a moving lock doesn't cross a hard mask.
    near=nd.maximum_filter(~core,41)
    weight=nd.uniform_filter(near.astype(np.float32),size=17)
    # Allow one sample of bleed into clear space for bilinear UV upsampling.
    # Leave gold, flesh tones and saturated props intact.
    sel=(weight>0)&nd.maximum_filter(vis,3)&(v<131)&(u>=124)&(u<=148)&(v>=106)
    uu,vv=u[sel].astype(np.float32),v[sel].astype(np.float32)
    w=weight[sel]*np.clip((131-vv)/3,0,1)*np.clip((149-uu)/6,0,1)
    # Chroma of the clean reference pose: near-white highlights, lilac shade.
    bright=np.maximum(y[::2],y[1::2])
    light=np.maximum(bright[:,::2],bright[:,1::2])[sel].astype(np.float32)
    shade=np.clip((224-light)/68,0,1)
    u[sel]=np.rint(uu+w*np.maximum(0,131+8*shade-uu))
    v[sel]=np.rint(vv+w*(130+shade-vv))

def mint(a,apply):
    # Count affected 2x2 chroma samples within 18 pixels of transparency.
    _,u,v,alpha=planes(a)
    du=u.astype(np.int16)-128
    dv=v.astype(np.int16)-128
    gr=(-4*du-24*dv)//10
    gb=(-24*du-8*dv)//10
    high=np.maximum(alpha[::2],alpha[1::2])
    visible=np.maximum(high[:,::2],high[:,1::2])
    rim=(visible>=45)&(nd.minimum_filter(visible,19)<232)
    stats=[int(((gr>=12)&(gb>=-7)&rim).sum()),
           int(np.maximum(0,gr-6)[(gb>=-14)&rim].sum())]
    if apply:
        clean_mint(a)
    return stats

def run(pair):
    k,src,dest,original,mode=pair
    repair=mint if mode=='mint' else correct
    start=time.monotonic()
    f=src/(k+'.webm')
    assert sha(f)==original['output'] and original['metrics']['bounds'][0]>320 and original['metrics']['bounds'][1]<959
    tmp=dest/(k+'.clean.webm')
    p=sp.Popen(['ffmpeg','-v','error','-y','-pix_fmt','yuva420p','-s','640x720','-r','24','-f','rawvideo','-i','-',
        '-vf','pad=1280:720:320:0:color=black@0','-an','-c:v','libvpx-vp9','-pix_fmt','yuva420p',
        '-b:v','0','-crf','10' if mode=='mint' else '11','-auto-alt-ref','0','-row-mt','1','-threads','2','-cpu-used','4','-g','120',str(tmp)],stdin=sp.PIPE)
    before=[]
    coverage=[]
    with p.stdin:
        for a in decode(f):
            before.append(repair(a,True))
            coverage.append(int((planes(a)[-1]>128).sum()))
            p.stdin.write(a)
    assert p.wait()==0 and len(before)==243
    after=[]
    diff=[]
    for i,a in enumerate(decode(tmp)):
        after.append(repair(a,False))
        alpha=planes(a)[-1]
        diff.append(abs(int((alpha>128).sum())-coverage[i])/coverage[i])
        assert not np.any(alpha[:,[0,-1]]>16) and alpha.max()>240
    assert len(after)==len(before) and max(diff)<.003
    meta=dict(input=sha(f),frames=len(after),maxAreaChange=round(max(diff),6),
        before=np.sum(before,axis=0).tolist(),after=np.sum(after,axis=0).tolist())
    tmp.replace(dest/f.name)
    data=dict(original,output=sha(dest/f.name))
    data[mode+'Repair']=meta
    print(k,round(time.monotonic()-start,2),meta['before'],meta['after'],meta['maxAreaChange'],flush=True)
    (dest/(k+'.'+mode+'.json')).write_text(json.dumps(data),'utf8')
    return k,data
def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--mint',action='store_true')
    cli.add_argument('--manifest',type=Path)
    cli.add_argument('src',type=Path)
    cli.add_argument('dest',type=Path)
    cli.add_argument('keys',nargs='*')
    args=cli.parse_args()
    src,dest=args.src.resolve(),args.dest.resolve()
    mode='mint' if args.mint else 'edge'
    assert src!=dest
    dest.mkdir(exist_ok=True)
    files=json.loads((args.manifest or src/'verification.json').read_text('utf8'))
    keys=args.keys or list(files)
    if any(not k.isascii() or not k.isalpha() for k in keys) or len(set(keys))!=len(keys) or not set(keys)<=files.keys():
        cli.error('Invalid, duplicate or unknown clip')
    todo=[]
    for k in keys:
        check=dest/(k+'.'+mode+'.json')
        if check.exists() and (dest/(k+'.webm')).is_file():
            cached=json.loads(check.read_text())
            if cached[mode+'Repair']['input']==files[k]['output'] and cached['output']==sha(dest/(k+'.webm')):continue
        todo.append((k,src,dest,files[k],mode))
    with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(run,todo))
    if len(keys)==len(files):
        out={k:json.loads((dest/(k+'.'+mode+'.json')).read_text()) for k in keys}
        (dest/'verification.json').write_text(json.dumps(out,indent=2),'utf8')
        for k in keys:(dest/(k+'.'+mode+'.json')).unlink()
if __name__=='__main__':main()
