"""Use a temporary build with 10,000 synthetic catalog entries. Never point this at production."""
from integration import client,register,event,batch,vocab
a=client()
register(a)
a.player=a("v1/profile")["playerId"]
last=0
for end in [4999,5000,5001,5029,10000]:
    while last<end:
        group=[event(str(i),vocabularyId="vocab.fixture"+str(i)) for i in range(last,min(end,last+50))]
        r=a(batch,group)
        assert all(x["code"]==200 for x in r),r[:1]
        last+=len(group)
    assert a(batch,group)==r
    cursor=0
    ids=set()
    while cursor is not None:
        page=a(vocab+"?limit=100&cursor="+str(cursor))
        ids.update(i["vocabularyId"] for i in page["items"])
        cursor=page["nextCursor"]
    assert len(ids)==end,len(ids)
    print("PASS",end,flush=True)
