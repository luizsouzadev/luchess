export const dailyCount=500;
let catalogPromise;
async function json(path){const response=await fetch(path);if(!response.ok)throw Error('Não foi possível carregar a partida do dia. Tente novamente.');return response.json();}
export async function selectDaily(date=new Date()){const key=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);const [y,m,d]=key.split('-').map(Number),day=Math.floor(Date.UTC(y,m-1,d)/86400000);if(!catalogPromise)catalogPromise=json('assets/daily/index.json').catch(e=>{catalogPromise=null;throw e});const catalog=await catalogPromise;const entry=catalog[((day%catalog.length)+catalog.length)%catalog.length];return {key,game:await json('assets/daily/'+entry.id+'.json')};}
