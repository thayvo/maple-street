"""Run python3 tools/catalog.py /path/to/thichhoc-dict from repo root.
Upstream revision 4d6e92e8bcf8e3e762410c2b0a9f98fea8e62e5b. No download at build time.
"""
from pathlib import Path
import re, csv, json, sys
from collections import Counter
directory=Path("vocabulary")
words={p.stem.replace('-',' ') for p in Path('voice').glob('*.mp3')}
curated={row['name']:row for row in csv.DictReader(open('ielts.tsv'),delimiter='\t')}
topics={}
for row in (directory/'topics.txt').read_text().splitlines():
    tag,names=row.split('|')
    for name in names.split(): topics.setdefault(name,tag)
pos={'n':'noun','v':'verb','adj':'adjective','adv':'adverb'}
skip=set('ass shit fuck fucking damn hell bitch sex cock pussy dick cum porn slave naked gay rape sexual bloody blow bullshit nazi ass hole asshole idiot gun rifle pistol weapon bomb kill murder suicide heroin cocaine penis breast adult sex sexy sexual anal abortion aids drunk piss bastard dick butt stupid damn silly bloody god jesus christian muslim islam american english french german russian chinese british indian canadian spanish australian john mary tom mike alex peter james william george michael david king queen america washington europe london paris china india africa spain york japan asia canada italy march august may april june july january february september october november december friday monday sunday saturday tuesday thursday wednesday yes yeah hey gonna gonna kinda gotta okay lol haha wanna thanks oh wow bye sir miss hello www com ltd usa iii inc etc per pro con mad guy cos pan sex mum dad till sit lie ton taxon ten thou thy thee won gonna ill can does did has had was were been are him man men her she you its your his they our their who for and not why now all but than what also one three two how that the new york'.split())
rows={}; ipa={}
for f in sorted((Path(sys.argv[1])/'dict-en-vi/data/entries').glob('*.jsonl')):
 for l in open(f):
    e=json.loads(l); w=e['headword']; p=pos.get(e['pos']); x=e.get('extra') or {}
    ph=e.get('pron','').strip('/')
    if not p or not ph or w in words: continue
    ipa[w,p]=ph
    if w not in topics and (w in ('years','britain','harry','asses','anal','damn','hell','fucking','damned','pussy','cum','wales','canada','canadian','mexico','japanese','germany','turkey','spain','scotland','chinese','european','russia','united','boston','england','ireland','mexican','australia','greece','united','india','chicago','france','california','israel','italy','brazil','arab','african','poland','africa','korea','vietnam','shanghai','washington','british','england','australian','british','indian') or x.get('tag',0)==0 and w.endswith(('ing','ed','s'))):continue
    if not re.fullmatch('[a-z]{3,22}',w) or w in curated or (w in skip and w not in topics): continue
    if not e.get('senses_vi') or x.get('llm_confidence')=='low':continue
    vi=e['senses_vi'][0].strip()
    if len(vi)>78 or len(vi)<2 or not re.search('[^ -~]',vi) or any(c in vi for c in '<>\t\n') or '/' in ph:continue
    if re.search(r'viết tắt|tên riêng|đồng tính|tục tĩu|tiếng lóng|chửi|\(tục|tình dục|\bđéo\b|dương vật|âm hộ|thủ dâm|\bđịt\b|không rõ nghĩa|khiêu dâm',vi,re.I):continue
    gloss=(e.get('gloss_en') or [''])[0]
    if re.search(r'United States (politician|writer|physician|actor|poet)|genus of|a (town|city) in|a native of|\b[A-Z].*\(\d{4}',gloss): continue
    freq=e.get('freq') or 0; tag=x.get('tag') or 0
    score= freq+min(tag,30)*.025+(tag>0)*.53+(w in topics)*12+(len(w)>=5)*.24+(p=='verb')*.03
    if score>rows.get(w,(0,))[0]: rows[w]=(score,p,vi,ph)
manual={'increase':'ɪnˈkriːs','decrease':'dɪˈkriːs','record':'rɪˈkɔrd','estimate':'ˈɛstəmeɪt'}
manual.update(dict(whereas='werˈæz',overall='ˌoʊvərˈɔl',convert='kənˈvɝt',extract='ɪkˈstrækt',tuition='tuˈɪʃən',curriculum='kəˈrɪkjələm',priority='praɪˈɔrəti',address='əˈdrɛs',implement='ˈɪmpləˌmɛnt',underestimate='ˌʌndərˈɛstəmeɪt',outweigh='ˌaʊtˈweɪ',career='kəˈrɪr',however='haʊˈɛvər',increase='ɪnˈkriːs',quarterly='ˈkwɔrtərli'))
corrections={}
for line in (directory/'corrections.txt').read_text().splitlines():
    key,p,v=line.split('|');corrections[key]=(p,v)
out=[]
for w,e in curated.items():
    p=e['pos'];ph=ipa.get((w,p)) or next((v for (k,_),v in ipa.items() if k==w),'')
    ph=manual.get(w,ph)
    if not ph: print('missing',w,p)
    out.append((w,ph,p,e['topic'],''))
for w,(score,p,vi,ph) in sorted(rows.items(),key=lambda el:-el[1][0]):
    if len(out)>=5000-len(words):break
    p,vi=corrections.get(w,(p,vi))
    out.append((w,manual.get(w,ph) if w not in ('estimate','record') or p=='verb' else ph,p,topics.get(w,''),vi))
print(len(out),len(words),len(curated),Counter(x[3] for x in out))
print('missed',sorted(set(topics)-{x[0] for x in out})[:90])
for i in range(0,len(out),600):
 with (directory/('part-%02d.tsv'%(i//600))).open('w') as dst:
    for row in out[i:i+600]:print(*row,sep='\t',file=dst)
