"""Keep compact actual test outcomes instead of recordings or trace archives."""
from pathlib import Path
import json,re,sys
data=json.loads(Path('test-results/results.json').read_text())
cases=[]
def visit(suite):
    for spec in suite.get('specs',[]):
        for test in spec['tests']:
            cases.append({'file':spec.get('file',suite.get('file')),'title':spec['title'],'expectedStatus':test['expectedStatus'],'results':[{'status':r['status'],'durationMs':r['duration'],'errors':[re.sub(r'\x1b\[[0-9;]*m','',e.get('message','')) for e in r.get('errors',[])]} for r in test['results']]})
    for child in suite.get('suites',[]):visit(child)
for suite in data['suites']:visit(suite)
out={'stats':data['stats'],'cases':cases}
Path('docs/audit/tests-'+sys.argv[1]+'.json').write_text(json.dumps(out,indent=2),encoding='utf-8')
print(json.dumps(data['stats']))
