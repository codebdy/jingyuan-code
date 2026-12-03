"""Conservative, reversible pixel-based grading, explicitly approved 2026-12-03.
No image synthesis, cropping, resizing, text removal or geometry changes.
Run from project root; originals stay untouched. Review inventory is fixed.
"""
from pathlib import Path
import json, hashlib, io
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

inventory=json.loads(Path('output/image-review/inventory.json').read_text())
excluded={0,10,11,32,36,46,95,96,97,98,104,105,106,107,109,110,111}
products={1,2,4,6,15,20,22,26,34,47,50,51,54,55,58,60,61,65,68,69,72,75,81,85,87,91}
records=[]
for group in inventory:
    index=group['index']
    if index in excluded:
        records.append(dict(group,status='preserved',reason='Official document, logo, diagram or video/animation-matched still'))
        continue
    original=Image.open(group['paths'][0]).convert('RGBA')
    rgb=original.convert('RGB')
    # Estimate a tiny neutral correction from near-neutral pixels only.
    sample=np.asarray(rgb.resize((160,160)),dtype=float)
    neutral=(sample.max(2)-sample.min(2)<24)&(sample.mean(2)>50)&(sample.mean(2)<215)
    gains=np.ones(3)
    if index not in products and neutral.sum()>600:
        means=sample[neutral].mean(0)
        gains=np.clip(means.mean()/np.maximum(means,1),.98,1.02)
    arr=np.asarray(rgb,dtype=float)
    for c in range(3): arr[:,:,c]*=gains[c]
    arr=np.clip(arr,0,255)
    # Gentle midtone opening, while maintaining exact black/white endpoints.
    lift=1.2 if index in products else 3.5
    arr+=lift*np.sin(np.pi*arr/255)
    graded=Image.fromarray(np.uint8(np.clip(arr,0,255)))
    graded=ImageEnhance.Contrast(graded).enhance(1.018 if index in products else 1.035)
    graded=ImageEnhance.Color(graded).enhance(.99 if index in products else .97)
    graded=graded.filter(ImageFilter.UnsharpMask(radius=.8,percent=35 if index in products else 45,threshold=4))
    graded.putalpha(original.getchannel('A'))
    encoded=io.BytesIO()
    has_alpha=original.getchannel('A').getextrema()[0]<255
    (graded if has_alpha else graded.convert('RGB')).save(encoded,'WEBP',lossless=has_alpha,quality=94,method=4)
    payload=encoded.getvalue()
    targets=[]
    for name in group['paths']:
        p=Path(name)
        if name.startswith('src/assets/'):
            dest=Path('src/assets/retouched')/p.parent.name/(p.stem+'.webp')
        elif name.startswith('public/figma/'):
            dest=Path('public/retouched')/(p.stem+'.webp')
        else: raise ValueError(name)
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(payload)
        decoded=Image.open(dest).convert('RGBA')
        assert decoded.size==original.size
        assert decoded.getchannel('A').tobytes()==original.getchannel('A').tobytes()
        targets.append({'source':name,'output':str(dest),'sourceSha256':hashlib.sha256(p.read_bytes()).hexdigest(),'outputSha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
    records.append(dict(group,status='retouched',profile='product' if index in products else 'photograph',neutralGains=gains.tolist(),targets=targets))
    print(index,group['paths'][0],flush=True)
Path('brief/image-retouch-manifest.json').write_text(json.dumps({'method':'User-approved traditional pixel grading; lossless WebP for transparency, quality 94 for opaque photos; original dimensions and alpha preserved','records':records},ensure_ascii=False,indent=2))

# Route every current textual asset reference to its matching sibling output.
mapping={t['source']:t['output'] for r in records if r['status']=='retouched' for t in r['targets']}
for p in Path('src').rglob('*'):
    if p.suffix not in {'.astro','.ts','.json','.css','.js'}: continue
    text=p.read_text(); changed=text
    for src,dest in mapping.items():
        if src.startswith('public/'):
            changed=changed.replace('/'+src[7:],'/'+dest[7:])
        else:
            changed=changed.replace(src[4:],dest[4:])
    if changed!=text:p.write_text(changed)
print('Retouched',sum(r['status']=='retouched' for r in records),'unique images;',len(mapping),'asset paths')
