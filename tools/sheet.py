import sys
from PIL import Image
a=[Image.open('.shots/'+n+'.png').convert('RGB') for n in sys.argv[2:]]
W=sum(i.width for i in a);H=max(i.height for i in a);w=Image.new('RGB',(W,H));x=0
for i in a: w.paste(i,(x,0));x+=i.width
w.save('.shots/'+sys.argv[1]+'.png')
