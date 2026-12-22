import re,base64,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","estiem-site")
rd=lambda p:open(os.path.join(R,p),encoding="utf-8").read()
h=rd("index.html")
for css in ["style.css","voyage.css","polish.css","playground.css"]:
    h=re.sub(r'<link rel="stylesheet" href="css/%s"\s*/?>'%re.escape(css),lambda m,c=css:"<style>"+rd("css/"+c)+"</style>",h)
for f in ["data","media","i18n","geomap","wrapped","guide","events","prices","group-archive","event-details","catalog","portal","calendar","fares","europe","app","vendor/three-suitcase.min","suitcase-logos","suitcase3d","nerpa-ai","playground"]:
    h=re.sub(r'<script src="js/%s.js"></script>'%re.escape(f),lambda m,f=f:"<script>"+rd("js/%s.js"%f)+"</script>",h)
def uri(p):
    if p=="img/logo.png":
        import io
        from PIL import Image
        im=Image.open(os.path.join(R,p)); im.thumbnail((320,320)); b=io.BytesIO(); im.save(b,"PNG",optimize=True); return "data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()
    fp=os.path.join(R,p)
    if not os.path.isfile(fp) or os.path.getsize(fp)>400000: return None
    t={"png":"png","jpg":"jpeg","jpeg":"jpeg","webp":"webp","svg":"svg+xml"}.get(p.rsplit(".",1)[-1].lower())
    return t and "data:image/%s;base64,%s"%(t,base64.b64encode(open(fp,"rb").read()).decode())
def sub(m):
    u=uri(m.group(2)); return m.group(1)+u+m.group(3) if u else m.group(0)
h=re.sub(r'(["\'])((?:img|passports)/[\w./-]+\.(?:png|jpg|jpeg|webp|svg))(["\'])',sub,h)
def auri(m):
    p=m.group(2); fp=os.path.join(R,p)
    if not os.path.isfile(fp) or os.path.getsize(fp)>6000000: return m.group(0)
    t={"mp3":"mpeg","m4a":"mp4","ogg":"ogg","wav":"wav"}[p.rsplit(".",1)[-1].lower()]
    return m.group(1)+"data:audio/%s;base64,%s"%(t,base64.b64encode(open(fp,"rb").read()).decode())+m.group(3)
h=re.sub(r'(["\'])(audio/[^"\'\r\n]+\.(?:mp3|m4a|ogg|wav))(["\'])',auri,h)
open(sys.argv[1] if len(sys.argv)>1 else "estiem-lg-spb.html","w",encoding="utf-8").write(h)
