```javascript
const sess = getSession(); if(!sess) throw new Error('Not logged in');
const users = getUsers(); const u = users[sess.email];
if(!u) throw new Error('User missing');
// if email change, move record
if(email !== u.email){ if(users[email]) throw new Error('Email already in use'); delete users[u.email]; u.email = email; users[email] = u; setSession({email}); }
u.name = name; u.phone = phone; users[u.email] = u; setUsers(users);
},


changePassword: async function({current,newPassword}){
const sess = getSession(); if(!sess) throw new Error('Not logged in');
const users = getUsers(); const u = users[sess.email];
const curHash = await sha256(current);
if(curHash !== u.hash) throw new Error('Current password incorrect');
const newHash = await sha256(newPassword);
u.hash = newHash; users[u.email] = u; setUsers(users);
},


toggleTheme: function(){ const t = localStorage.getItem(THEME_KEY); if(t==='dark'){ localStorage.setItem(THEME_KEY,'light'); document.documentElement.style.background=''; } else { localStorage.setItem(THEME_KEY,'dark'); document.documentElement.style.background='#0b1220'; } },


renderDashboard: function(){
try{
const user = this.getCurrentUser();
document.getElementById('greeting').textContent = `Welcome back, ${user.name.split(' ')[0]} 👋`;
// show stored latest eligibility if exists
const apps = getApps().filter(a=>a.email===user.email);
document.getElementById('appsCount').textContent = apps.length;
if(apps.length>0) document.getElementById('limitVal').textContent = `KES ${apps[apps.length-1].amount.toLocaleString()}`;
if(user.lastScore) document.getElementById('scoreVal').textContent = user.lastScore; else document.getElementById('scoreVal').textContent = '—';
}catch(e){ /* not logged in — leave defaults*/ }
},


createApplication: function({income,expenses,existing,credit,term}){
const sess = getSession(); if(!sess) throw new Error('Not logged in');
// validate
if(income<=0) throw new Error('Invalid income');
const disposable = Math.max(0, income - expenses - existing);
const creditFactor = Math.max(0.6, Math.min(1.25, (credit - 300) / 550 * (1.25-0.6) + 0.6));
const repaymentShare = 0.4 * creditFactor;
const maxMonthly = disposable * repaymentShare;
const amount = Math.max(1000, Math.floor(maxMonthly * term));
const apps = getApps();
const rec = {id:Date.now(), email:sess.email, amount, income, expenses, existing, credit, term, status:'Pending', submittedAt:new Date().toISOString()};
apps.push(rec); setApps(apps);
// update user meta
const users = getUsers(); if(users[sess.email]){ users[sess.email].lastScore = credit; setUsers(users); }
return rec;
},


getApplications: function(){ const sess = getSession(); if(!sess) return []; return getApps().filter(a=>a.email===sess.email).sort((a,b)=>b.id-a.id); },
};
})();


// expose App to window for pages
window.App = App;
```


---