export const grid=(a,b,n=160)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
export function rng(seed=42){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
export function normals(n,seed=42){let r=rng(seed);return Array.from({length:n},()=>Math.sqrt(-2*Math.log(Math.max(r(),1e-12)))*Math.cos(2*Math.PI*r()));}
export function pk(t,d=100,cl=3,ka=1.5,v=30){if(!(d>=0&&cl>0&&ka>0&&v>0))throw Error('Invalid PK parameters');if(t<0)return 0;let k=cl/v;return Math.abs(ka-k)<1e-8?d/v*ka*t*Math.exp(-k*t):d/v*ka/(ka-k)*(Math.exp(-k*t)-Math.exp(-ka*t));}
export const repeated=(t,d,cl,ka,interval=12)=>Array.from({length:Math.floor(t/interval)+1},(_,j)=>pk(t-j*interval,d,cl,ka)).reduce((a,b)=>a+b,0);
export const auc=(d,cl)=>d/cl;
export const hill=(x,ec=20,h=2)=>x**h/(ec**h+x**h);
export function population(n,cv,seed=42){let w=Math.sqrt(Math.log(1+(cv/100)**2));return normals(n,seed).map(z=>3*Math.exp(w*z));}
export function quantile(x,p){let a=[...x].sort((a,b)=>a-b),i=(a.length-1)*p,j=Math.floor(i);return a[j]+(a[Math.min(j+1,a.length-1)]-a[j])*(i-j);}
export function samples(cl=4.5,n=3,late=false,noise=.15){let times=late?[8,12,18,24,30]:[1,2,4,8,12];return times.slice(0,n).map((t,i)=>({x:t,y:pk(t,100,cl)*Math.exp(normals(5,91)[i]*noise)}));}
export function posterior(data=[],noise=.15){let xs=grid(Math.log(.3),Math.log(15),350),logs=xs.map(x=>-.5*((x-Math.log(3))/.45)**2+data.reduce((s,p)=>s-.5*((Math.log(p.y)-Math.log(pk(p.x,100,Math.exp(x))))/noise)**2,0));let max=Math.max(...logs),w=logs.map(x=>Math.exp(x-max)),sum=w.reduce((a,b)=>a+b);return xs.map((x,i)=>({cl:Math.exp(x),w:w[i]/sum}));}
export function weighted(a,p){a=[...a].sort((a,b)=>a.x-b.x);let c=0;for(let v of a){c+=v.w;if(c>=p)return v.x;}return a.at(-1).x;}
export function band(post,times,d=100){return times.map(x=>{let a=post.map(p=>({x:pk(x,d,p.cl),w:p.w}));return {x,y:weighted(a,.5),lo:weighted(a,.025),hi:weighted(a,.975)};});}
export function attain(post,d,l=25,u=45){return post.reduce((s,p)=>s+p.w*(d/p.cl>=l&&d/p.cl<=u),0);}
export function optimize(post){return grid(25,250,45).reduce((best,d)=>attain(post,d)>attain(post,best)?d:best,25);}
export function trial(n,d,cv,individual=false){return population(n,cv).map(cl=>{let post=posterior(samples(cl));let dose=individual?optimize(post):d;return dose/cl;});}
// Fisher information for log-clearance with known volume, absorption and log-error.
export function precision(n,late=false){let ts=late?[8,12,24]:[.5,1,2],eps=1e-4;let info=ts.reduce((s,t)=>s+((Math.log(pk(t,100,3*Math.exp(eps)))-Math.log(pk(t,100,3*Math.exp(-eps))))/(2*eps)/.2)**2,0);return 100/Math.sqrt(n*info);}
export function cholesky(a){let n=a.length,L=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let v=a[i][j];for(let k=0;k<j;k++)v-=L[i][k]*L[j][k];if(i===j){if(v<=0)throw Error('Non-positive covariance');L[i][j]=Math.sqrt(v);}else L[i][j]=v/L[j][j];}return L;}
function solve(L,b,transpose=false){let n=b.length,x=Array(n).fill(0);for(let z=0;z<n;z++){let i=transpose?n-1-z:z,s=b[i];for(let j=0;j<n;j++)if(transpose?j>i:j<i)s-=(transpose?L[j][i]:L[i][j])*x[j];x[i]=s/L[i][i];}return x;}
export function gp(data,xs,length=.2,noise=.08,hybrid=false){let mean=x=>hybrid?hill(x,.45,3):0,k=(x,y)=>.25*Math.exp(-.5*((x-y)/length)**2);let L=cholesky(data.map((p,i)=>data.map((q,j)=>k(p.x,q.x)+(i===j?noise**2+1e-9:0)))),alpha=solve(L,solve(L,data.map(p=>p.y-mean(p.x))),true);return xs.map(x=>{let kv=data.map(p=>k(x,p.x)),v=solve(L,kv),y=mean(x)+kv.reduce((s,a,i)=>s+a*alpha[i],0),sd=Math.sqrt(Math.max(0,k(x,x)-v.reduce((s,a)=>s+a*a,0)));return {x,y,lo:y-1.96*sd,hi:y+1.96*sd};});}
