import json,sys
n,s,c=sys.argv[1:];p=f'/tmp/c/{n}/clips.json';A=json.load(open(p));B={x['name']:x for x in json.load(open(f'/tmp/c/{n}-s{s}/clips.json'))}
i=[x['name'] for x in A].index(c);assert len(A[i]['t'])==len(B[c]['t']);A[i]=B[c];json.dump(A,open(p,'w'))
import os
q=f'/tmp/c/{n}/clips-speeds.json'
