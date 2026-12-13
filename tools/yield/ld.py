import json,sys
p,out=sys.argv[1],sys.argv[2]
d=json.load(open(p)); t=''.join(x['text'] for x in d if x['type']=='text')
i=t.index('"'); s=json.JSONDecoder(strict=False).raw_decode(t[i:])[0]
open(out,'w').write(s); print(len(s), 'TRUNC' if 'truncated' in s[-300:] else 'ok')
