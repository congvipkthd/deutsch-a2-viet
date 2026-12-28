import sherpa_onnx,glob,json,os,re,subprocess,sys,numpy as np
H=os.path.expanduser('~/tts/');J=json.load(open(H+'jobs.json'));mine=sys.argv[1].split(',')
V={'M':'thorsten-medium','F':'kerstin-low','N':'karlsson-low'};T={}
def tts(v):
    if v not in T:
        d=H+'dl/'+V[v];m=glob.glob(d+'/*.onnx')[0]
        T[v]=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=m,tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data'),num_threads=1)))
    return T[v]
O={1:'ersten',2:'zweiten',3:'dritten',10:'zehnten',14:'vierzehnten',20:'zwanzigsten'}
def norm(t):
    t=re.sub(r'(\d+)\.(\d\d) Uhr',lambda m:f'{m[1]} Uhr {int(m[2])}' if m[2]!='00' else f'{m[1]} Uhr',t)
    t=re.sub(r'(\d{1,2}):(\d\d) Uhr',r'\1 Uhr \2',t)
    t=re.sub(r'(\d)\.(\d{3})',r'\1\2',t)
    t=re.sub(r'(\d+)\. (?=Mai|Juni|Juli|Oktober|Stock|März)',lambda m:O.get(int(m[1]),m[1]+'.')+' ',t)
    return t.replace('m²','Quadratmeter').replace('€','Euro').replace('3er-WG','Dreier-WG').replace('–',',').replace('„','').replace('“','').replace('(',', ').replace(')',',')
os.makedirs(H+'out',exist_ok=True)
for pk in mine:
    idx={};pos=0;f=open(H+f'out/{pk}.mp3','wb')
    for j in [x for x in J if x['pack']==pk]:
        a=tts(j['v']).generate(norm(j['text']),sid=0,speed=j['sp']);x=np.array(a.samples,dtype='f4')
        x=x/max(abs(x).max(),1e-3)*.85;sr=a.sample_rate;x=np.concatenate([np.zeros(int(sr*.05),'f4'),x,np.zeros(int(sr*.15),'f4')])
        b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','22050','-b:a','48k','-write_xing','0','-id3v2_version','0','-map_metadata','-1','-f','mp3','-'],input=x.tobytes(),capture_output=True,check=True).stdout
        f.write(b);idx[j['key']]=[pos,len(b),round(len(x)/sr,2)];pos+=len(b)
    f.close();json.dump(idx,open(H+f'out/{pk}.json','w'),ensure_ascii=False)
    print(pk,len(idx),pos,flush=True)
