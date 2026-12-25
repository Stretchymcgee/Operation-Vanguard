# Assembles public/index.html (multi-file site) and one self-contained file for download and preview.
import re,hashlib,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'public')
rd=lambda f:open(os.path.join(D,f),encoding='utf8').read()
def wr(f,s):open(os.path.join(D,f),'w',encoding='utf8').write(s)
src=rd('index.src.html');J=re.findall(r'<script src="(\w+)\.js"></script>',src)
pwa='<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#2a1a26"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" sizes="180x180" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Vanguard">'
wr('index.html',src.replace('<!--PWA-->',pwa))
js='\n'.join(rd(j+'.js') for j in J)
one=re.sub(r'(<script src="\w+\.js"></script>\n)+',lambda m:'<script>self.OV_COOP=false</script>\n<script>\n'+js.replace("'use strict';","'use strict';",1)+'\n</script>\n',src).replace('<!--PWA-->','')
wr('operation-vanguard.html',one)
sw=re.sub(r"ov-\w+","ov-"+hashlib.sha1((src+js).encode()).hexdigest()[:10],rd('sw.js'),count=1);wr('sw.js',sw)
print(len(one))
