from pathlib import Path
import os,base64,json
os.chdir(Path(__file__).parent)
def read(p):return Path(p).read_text(encoding='utf-8-sig')
def inline(f,m):return 'data:'+m+';base64,'+base64.b64encode(Path(f).read_bytes()).decode()
art={p.stem:inline(p,'image/webp') for p in Path().glob('*.webp')}
code='\n'.join(read(f+'.js') for f in ['stage','character','winter','summer','wave','play'])
audio=inline('score.mp3' if Path('score.mp3').exists() else 'sleigh.mp3','audio/mpeg')
out=read('player.html').replace('__STORY__',read('../PLOT.md').strip()).replace('__CODE__',code).replace('__ART__',json.dumps(art)).replace('__SOUND__',audio)
Path('../index.html').write_text(out,encoding='utf-8')

