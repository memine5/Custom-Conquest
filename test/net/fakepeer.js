(function(){var bc=new BroadcastChannel('fakepeer');var peers={};
function Em(){this.h={}}Em.prototype.on=function(e,f){(this.h[e]=this.h[e]||[]).push(f);return this};Em.prototype.emit=function(e,a){(this.h[e]||[]).forEach(function(f){try{f(a)}catch(x){console.error('peer handler',x&&x.stack||x)}})};
function Conn(p,remote,cid){Em.call(this);this.peer=remote;this._p=p;this.cid=cid;this.open=false}Conn.prototype=Object.create(Em.prototype);
Conn.prototype.send=function(d){bc.postMessage({t:'data',to:this.peer,from:this._p.id,cid:this.cid,d:JSON.parse(JSON.stringify(d))})};Conn.prototype.close=function(){if(!this.open&&this._closed)return;this._closed=true;this.open=false;bc.postMessage({t:'close',to:this.peer,cid:this.cid});this.emit('close')};
window.Peer=function(id){Em.call(this);var s=this;this.id=id||('p'+Math.random().toString(36).slice(2,8));this.conns={};peers[this.id]=this;setTimeout(function(){s.emit('open',s.id)},50)};
Peer.prototype=Object.create(Em.prototype);
Peer.prototype.connect=function(rid){var cid=Math.random().toString(36).slice(2);var c=new Conn(this,rid,cid);this.conns[cid]=c;bc.postMessage({t:'conn',to:rid,from:this.id,cid:cid});return c};
Peer.prototype.destroy=function(){};
bc.onmessage=function(ev){var m=ev.data,p=peers[m.to];if(!p)return;if(m.t==='conn'){var c=new Conn(p,m.from,m.cid);p.conns[m.cid]=c;p.emit('connection',c);setTimeout(function(){c.open=true;c.emit('open');bc.postMessage({t:'ack',to:m.from,cid:m.cid})},30)}else if(m.t==='ack'){var c2=p.conns[m.cid];if(c2){c2.open=true;c2.emit('open')}}else if(m.t==='close'){var c4=p.conns[m.cid];if(c4&&!c4._closed){c4._closed=true;c4.open=false;c4.emit('close')}}else if(m.t==='data'){var c3=p.conns[m.cid];if(c3)c3.emit('data',m.d)}};})();
