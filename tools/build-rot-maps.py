# Dựng lại mặt đĩa (nhìn thẳng) của các thiên hà từ bản đồ H I THINGS và ảnh quang học.
import numpy as np,sys,os,json
from PIL import Image,ImageFilter
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
def rd(f):
    b=open(f,'rb').read();h={};i=0
    while True:
        c=b[i:i+80].decode('latin1');i+=80
        if c.startswith('END'):break
        if c[8:9]=='=':h[c[:8].strip()]=c[10:].split('/')[0].strip(" '")
    i=-(-i//2880)*2880;n=int(h['NAXIS1']);m=int(h['NAXIS2'])
    return h,np.nan_to_num(np.frombuffer(b,'>f4',n*m,i).reshape(m,n).astype('f8'))
def bil(a,x,y):
    n,m=a.shape[1],a.shape[0];ok=(x>=0)&(x<n-1)&(y>=0)&(y<m-1);xi=np.clip(x.astype(int),0,n-2);yi=np.clip(y.astype(int),0,m-2);fx=np.clip(x-xi,0,1);fy=np.clip(y-yi,0,1)
    r=lambda A:(A[yi,xi]*(1-fx)+A[yi,xi+1]*fx)*(1-fy)+(A[yi+1,xi]*(1-fx)+A[yi+1,xi+1]*fx)*fy
    return r(a)*ok
def box(a,k):
    for ax in(0,1):
        p=np.pad(a,[(k,k) if q==ax else (0,0) for q in(0,1)],mode='edge');c=np.cumsum(p,ax);c=np.insert(c,0,0,ax);w=2*k+1
        a=(np.take(c,range(w,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-w),ax))/w
    return a
# D (Mpc), i, PA phía lùi xa, Vsys, Rmax (kpc), ảnh, "/px, V thang
G={'n3198':('NGC_3198',13.8,73,216,659,44.08,154.979,45.5497,'z-n3198-sdss',.75),
'n2403':('NGC_2403',3.16,63,126,133,20.87,114.214,65.6026,'z-n2403-sdss',1.8),
'n6503':(None,6.26,74,121,0,23.5,267.360,70.1444,'z-n6503-ls-dr9',.63),
'd154':('DDO154',4.04,64,226,379,5.92,193.522,27.1497,'z-d154-sdss',.33)}
N=512;info={};prev=Image.new('RGB',(N*4//2,N*3//2))
for q,(k,(f,D,inc,pa,vs,Rm,ra,de,img,ps)) in enumerate(G.items()):
    p=np.radians(pa);ci=np.cos(np.radians(inc));g=(np.arange(N)+.5)/N*2-1;X,Y=np.meshgrid(g,-g) # Y lên trên
    J={}
    def sky(half):
        a=X*half;b=Y*half*ci;return a*np.sin(p)+b*np.cos(p),a*np.cos(p)-b*np.sin(p) # Đông, Bắc (kpc)
    if f:
        h0,m0=rd(f'{src}/{f}_MOM0.fits');h1,m1=rd(f'{src}/{f}_MOM1.fits');s=float(h0['CDELT2'])*3600;kpc=D*1e3/206265*s
        cx=float(h0['CRPIX1'])-1-(ra-float(h0['CRVAL1']))*np.cos(np.radians(de))*3600/s;cy=float(h0['CRPIX2'])-1+(de-float(h0['CRVAL2']))*3600/s
        half=Rm*1.12;E,No=sky(half);x=cx-E/kpc;y=cy+No/kpc
        good=((m0>0)&(m1!=0)).astype(float);k0=max(1,int(half*2/N/kpc/2))
        d=bil(box(np.maximum(m0,0)*good,k0),x,y);w=bil(box(good,k0),x,y);v=bil(box((m1/1e3-vs)*good,k0),x,y)/np.maximum(w,1e-6);R=np.hypot(X,Y)
        d*=np.clip((1-R)/.06,0,1);top=np.percentile(d[d>0],99.3);dn=np.clip(d/top,0,1)**.6
        V0=200. if Rm>10 else 80.
        vn=np.where(w>.3,np.clip(v/V0,-1,1),0.)
        # lấp chỗ trống của trường vận tốc bằng trung bình lân cận để khỏi viền gắt
        wt=(w>.3).astype(float)
        for r in(6,16,40):
            m=box(wt,r);fil=box(vn*wt,r)/np.maximum(m,1e-3);vn=np.where(wt>0,vn,np.where(m>.02,fil,vn));wt=np.maximum(wt,(m>.02))
        A=np.hstack([dn*255,127.5+vn*127.5]).round().astype('u1')
        Image.fromarray(A).save(f'{out}/{k}-hi.jpg',quality=82,optimize=True)
        J['hi']=round(half,2);J['v0']=V0
        prev.paste(Image.fromarray((dn*255).astype('u1')).resize((N//2,N//2)),(q*N//2,N//2));prev.paste(Image.fromarray((127.5+vn*127.5).astype('u1')).resize((N//2,N//2)),(q*N//2,N))
    im=Image.open(f'{src}/{img}.jpg').convert('RGB')
    med=np.asarray(im.filter(ImageFilter.MedianFilter(13))).astype(float);a=np.asarray(im).astype(float)
    if k=='n6503': # máy đo lệch màu và có vệt sao bão hòa: chỉ dùng độ sáng, lấy phần chung với ảnh xoay 180°
        L=med[...,0:3].mean(2);L=np.minimum(L,L[::-1,::-1]);bg=np.median(L[:80,:80]);L=np.clip(L-bg,0,None);t=np.clip(L/190,0,1)[...,None];a=L[...,None]*(np.array([.82,.93,1.12])*(1-t)+np.array([1.05,1.,.86])*t)
    else:
        bg=np.median(np.concatenate([a[-120:,:120].reshape(-1,3),a[-120:,-120:].reshape(-1,3)]),0);
        yy,xx=np.mgrid[:800,:800]-399.5;e=-xx;n=-yy;aa=(e*np.sin(p)+n*np.cos(p));bb=(e*np.cos(p)-n*np.sin(p))/ci;R=np.hypot(aa,bb)/400
        lum=a.max(2)-med.max(2);blue=(a[...,2]>a[...,0]*1.12)
        star=(lum>(26 if k!='d154' else 45))&~(blue&(R<1.05))
        S=np.asarray(Image.fromarray((star*255).astype('u1')).filter(ImageFilter.MaxFilter(9)))>0
        big=np.asarray(im.filter(ImageFilter.MedianFilter(5)))
        a=np.where(S[...,None],med,a);
        rot=a[::-1,::-1];sat=(med.max(2)>med[::-1,::-1].max(2)+34)&(R>.35);sat=np.asarray(Image.fromarray((sat*255).astype('u1')).filter(ImageFilter.MaxFilter(15)))>0
        w=np.asarray(Image.fromarray((sat*255).astype('u1')).filter(ImageFilter.GaussianBlur(7))).astype(float)[...,None]/255
        a=a*(1-w)+np.minimum(a,rot)*w;a=np.clip(a-bg-4,0,None)*255/(255-bg.max())
    half=400*ps*D*1e3/206265;E,No=sky(half);x=399.5-E/half*400;y=399.5-No/half*400;R=np.hypot(X,Y)
    c=np.dstack([bil(a[...,j],x,y) for j in range(3)])*np.clip((1-R)/.25,0,1)[...,None]
    if k!='n6503':
        lm=c.mean(2,keepdims=True);t=np.clip((lm-6)/40,0,1);c=(lm*np.array([.86,.97,1.17])*(1-t)+c*t);c*=np.clip((lm-1)/10,0,1)
    if k=='n2403':c*=np.clip((1.05-R)/.5,0,1)[...,None]
    c=np.clip(c*1.15,0,255);Image.fromarray(c.astype('u1')).save(f'{out}/{k}-star.jpg',quality=84,optimize=True);J['st']=round(half,2)
    prev.paste(Image.fromarray(c.astype('u1')).resize((N//2,N//2)),(q*N//2,0))
    # chiều xoắn: biến đổi Fourier theo xoắn ốc logarit (m=2) trên ảnh nhìn thẳng
    I=c.mean(2);th=np.arctan2(Y,X);res=[]
    m=(R>.18)&(R<.85);prof=np.zeros_like(I);b=(R*60).astype(int)
    for t in range(60):
        s_=b==t
        if s_.any():prof[s_]=I[s_].mean()
    rr=np.where(prof>1,I/np.maximum(prof,1)-1,0).clip(-1,1.5)
    for pp in range(-14,15):res.append((abs((rr[m]*np.exp(1j*(2*th[m]+pp*np.log(R[m])))).sum()),pp))
    pos=sum(a for a,pp in res if pp>=3);neg=sum(a for a,pp in res if pp<=-3);J['spiral']=[round(pos),round(neg),max(res)[1]]
    info[k]=J
prev.save(f'{src}/prev.png');print(json.dumps(info))
