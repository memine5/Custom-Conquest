const {setup}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
const st=p=>p.evaluate(()=>{const D=window.RealmDebug();return {role:D.NET.role,seat:D.NET.seat,ph:D.G&&D.G.ph,turn:D.G&&D.G.turn,screen:document.querySelector('.app')&&!document.querySelector('.app').hidden}});
console.log('host',await st(H),'guest',await st(Gp));await H.screenshot({path:'h1.png'});await Gp.screenshot({path:'g1.png'});console.log(errs.slice(0,10));await S.b.close()})()
