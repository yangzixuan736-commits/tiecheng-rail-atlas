"""Make an offline, approximate shape index paired to one checked GTFS release.
Run after build.py with the same input archive. No external packages required."""
import hashlib,json,math,sys
from pathlib import Path
from zipfile import ZipFile
from collections import defaultdict
from build import ASSETS

def simplify(points,eps=.006):
    # Approximate Douglas-Peucker at country/regional scale.
    stack=[(0,len(points)-1)]
    keep={0,len(points)-1}
    while stack:
        start,end=stack.pop()
        x,y=points[start];u,v=points[end];dx=u-x;dy=v-y
        best,d2=None,eps*eps
        d=dx*dx+dy*dy
        if d<1e-15:continue
        for i in range(start+1,end):
            a,b=points[i];a-=x;b-=y
            r=min(1,max(0,(a*dx+b*dy)/d))
            e=(a-r*dx)**2+(b-r*dy)**2
            if e>d2:best,d2=i,e
        if best is not None:
            keep.add(best);stack.extend([(start,best),(best,end)])
    return [points[i] for i in sorted(keep)]

def shapes(archive):
    with archive.open('shapes.txt') as stream:
        assert stream.readline().strip()==b'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence'
        points=[];prev=None
        for row in stream:
            name,y,x,num=row.strip().split(b',')
            if points and name!=prev:
                yield prev,points
                points=[]
            prev=name
            points.append((float(x),float(y)))
        if points:yield prev,points

def main():
    archive=Path(sys.argv[1])
    raw=(ASSETS/'gtfs10.js').read_text('utf8')
    sha=hashlib.sha256()
    with archive.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024), b''):sha.update(chunk)
    if 'Source ZIP SHA-256: '+sha.hexdigest() not in raw:
        raise ValueError('first run build.py with this exact release')
    data=json.loads(raw.split('window.GTFS10=')[1].strip().rstrip(';'))
    center=[tuple(s[2:]) for s in data['stops']]
    trips=data['trips']
    lines=[None]*len(trips);parts=[];paths={}
    found=total=0
    with ZipFile(archive) as z:
        records=defaultdict(list)
        for i,row in enumerate(z.read('trips.txt').splitlines()[1:]):
            code,service,identifier,title,terminal,route=row.split(b',')
            assert trips[i][1]==identifier.decode('ascii')
            if route:records[route].append(i)
        for name,points in shapes(z):
            if name not in records:continue
            nodes=defaultdict(list)
            for idx,(x,y) in enumerate(points):
                nodes[int(x*16),int(y*16)].append(idx)
            def nearest(pos,start):
                x,y=pos;xx,yy=int(x*16),int(y*16)
                c=math.cos(y*math.pi/180)
                best=None;d2=(2.5/111)**2
                for u in range(xx-1,xx+2):
                    for v in range(yy-1,yy+2):
                        for i in nodes.get((u,v),()):
                            if i<=start:continue
                            px,py=points[i]
                            e=((px-x)*c)**2+(py-y)**2
                            if e<d2:d2=e;best=i
                return best
            for i in records[name]:
                t=trips[i]
                result=[]
                last=-1
                a=nearest(center[t[3]],last)
                if a is not None:last=a
                for j in range(6,len(t),3):
                    x,y=center[t[j-3]];u,v=center[t[j]]
                    b=nearest((u,v),last)
                    path=0
                    if b is not None and a is not None:
                        line=simplify([(x,y)]+points[a+1:b]+[(u,v)])
                        # Exclude malformed outliers and infeasible speeds.
                        km=sum(math.hypot((q[0]-p[0])*math.cos(math.radians(p[1])),q[1]-p[1])*111.2 for p,q in zip(line,line[1:]))
                        if .05<km<(t[j+1]-t[j-1])*450/60 and all(60<x<150 and 5<y<60 for x,y in line):
                            rev=t[j-3]>t[j]
                            if rev:line.reverse()
                            coords=tuple(round(n*1000) for xy in line[1:-1] for n in xy)
                            key=(min(t[j-3],t[j]),max(t[j-3],t[j]),coords)
                            if key not in paths:
                                paths[key]=len(parts)+1;parts.append(coords)
                            path=paths[key]*(-1 if rev else 1)
                            found+=1
                    if b is not None:last=b
                    a=b;result.append(path)
                if any(result):lines[i]=result
    total=sum(len(t)//3-2 for t in trips)
    out={'version':data['version'],'count':len(lines),'refs':lines,'parts':parts}
    header=raw.split('window.GTFS10=')[0]+'// Selected, simplified and indexed by scheduled station pair. For simulations only.\n'
    target=ASSETS/'replaytracks11.js'
    target.write_text(header+'window.REPLAY_ROUTES11='+json.dumps(out,separators=(',',':'))+';\n',encoding='utf8')
    print('Mapped',found,'of',total,'links;',sum(1 for r in lines if r),'trains;',len(parts),'shapes;',target.stat().st_size,'bytes')
if __name__=='__main__':main()
