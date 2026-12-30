# Música original para el vídeo, creada con síntesis (sin derechos de terceros). Uso: python crear-musica.py salida.wav segundos
import sys,wave,numpy as np
R=44100;D=float(sys.argv[2]);N=int(D*R);L=np.zeros(N+R*3);Rr=np.zeros(N+R*3);rng=np.random.default_rng(5);b=60/116
f=lambda m:440*2**((m-69)/12)
def pon(s,t,v,p=0):
    i=int(t*R)
    if i>=N:return
    L[i:i+len(s)]+=s*v*(1-p)*.7;Rr[i:i+len(s)]+=s*v*(1+p)*.7
def marimba(m,d=.6):
    t=np.arange(int(d*R))/R;return(np.sin(2*np.pi*f(m)*t)+.35*np.sin(2*np.pi*f(m)*4*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*f(m)*10*t)*np.exp(-t*50))*np.exp(-t*7)*np.minimum(1,t*400)
def cuerda(m,d=.7):
    n=int(R/f(m));x=rng.uniform(-1,1,n);x=(x+np.roll(x,1))/2;o=np.empty(int(d*R));
    for i in range(0,len(o),n):
        k=min(n,len(o)-i);o[i:i+k]=x[:k];x=.497*(x+np.roll(x,1))
    return o
def bajo(m,d=.45):
    t=np.arange(int(d*R))/R;return np.tanh(2*np.sin(2*np.pi*f(m)*t))*np.exp(-t*4)*np.minimum(1,t*300)
def bombo():
    t=np.arange(int(.22*R))/R;return np.sin(2*np.pi*(48*t+12*(1-np.exp(-t*30))))*np.exp(-t*16)
def ruido(d,k):
    t=np.arange(int(d*R))/R;x=rng.normal(size=len(t));return np.diff(x,prepend=0)*np.exp(-t*k)*.4
palma=lambda:ruido(.14,34)
A=[(60,64,67),(55,59,62),(57,60,64),(53,57,60)];M=[[76,0,79,76,0,74,72,0],[74,0,71,74,0,79,0,74],[72,0,76,72,0,71,69,0],[69,72,0,77,76,0,74,0]];M2=[[84,79,76,79,84,0,83,79],[83,79,74,79,0,83,86,83],[81,76,72,76,81,0,79,76],[77,81,84,0,83,81,79,0]]
c=0
while c*4*b<D:
    t=c*4*b;a=A[c%4];s=c//4;fin=t>D-4.5*b
    for q in range(8):
        T=t+q*b/2
        if s>0 or c>1:
            for j,m in enumerate(a if q%2 else a[1:]):pon(cuerda(m+12 if m<57 else m),T+j*.012+(0.02 if q%2 else 0),.16,(-.5,.0,.5)[j])
        m=(M2 if s%3==2 else M)[c%4][q]
        if m and not fin:pon(marimba(m),T,.34,.25*np.sin(q))
        if s>0 and not fin:pon(ruido(.05,70),T+b/4,.10,.4);pon(ruido(.05,60),T,.14,-.4)
    if t < D:
        pon(bajo(a[0]-24 if a[0]>55 else a[0]-12),t,.3);pon(bajo(a[0]-24 if a[0]>55 else a[0]-12),t+2.5*b,.24)
    if s>0 and not fin:
        for q in(0,2):pon(bombo(),t+q*b,.6)
        for q in(1,3):pon(palma(),t+q*b,.5)
    c+=1
x=np.stack([L[:N],Rr[:N]],1);e=np.ones(N);k=int(1.8*R);e[-k:]=np.linspace(1,0,k)**1.5;x*=e[:,None];x=np.tanh(x/np.abs(x).max()*1.3)*.82
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
