(function(){var v=document.getElementById("fu");if(!v)return;var x=v.getAttribute("data-ui")==="en",c=x?{client:"Client name",me:"Your name",project:"Project name",price:"Quote price",cur:"Currency",tone:"Tone",tones:["Formal","Friendly"],rh:"Your messages",copy:"Copy",copied:"Copied",fromSaved:"Start from a saved quote",days:["After 2 days","After 5 days","After 10 days","Polite close"],tip:"Tip: send one message per stage and wait for a reply. The tool only copies text, you send it yourself.",sample:"the project",cl:"there"}:{client:"\u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644",me:"\u0627\u0633\u0645\u0643",project:"\u0627\u0633\u0645 \u0627\u0644\u0645\u0634\u0631\u0648\u0639",price:"\u0633\u0639\u0631 \u0627\u0644\u0639\u0631\u0636",cur:"\u0627\u0644\u0639\u0645\u0644\u0629",tone:"\u0627\u0644\u0646\u0628\u0631\u0629",tones:["\u0631\u0633\u0645\u064A\u0629","\u0648\u062F\u064A\u0629"],rh:"\u0631\u0633\u0627\u0626\u0644\u0643",copy:"\u0646\u0633\u062E",copied:"\u062A\u0645 \u0627\u0644\u0646\u0633\u062E",fromSaved:"\u0627\u0628\u062F\u0623 \u0645\u0646 \u0639\u0631\u0636 \u0645\u062D\u0641\u0648\u0638",days:["\u0628\u0639\u062F \u064A\u0648\u0645\u064A\u0646","\u0628\u0639\u062F 5 \u0623\u064A\u0627\u0645","\u0628\u0639\u062F 10 \u0623\u064A\u0627\u0645","\u0625\u063A\u0644\u0627\u0642 \u0644\u0628\u0642"],tip:"\u0646\u0635\u064A\u062D\u0629: \u0623\u0631\u0633\u0644 \u0631\u0633\u0627\u0644\u0629 \u0648\u0627\u062D\u062F\u0629 \u0644\u0643\u0644 \u0645\u0631\u062D\u0644\u0629 \u0648\u0627\u0646\u062A\u0638\u0631 \u0627\u0644\u0631\u062F. \u0627\u0644\u0623\u062F\u0627\u0629 \u062A\u0646\u0633\u062E \u0627\u0644\u0646\u0635 \u0641\u0642\u0637 \u0648\u0623\u0646\u062A \u0645\u0646 \u064A\u0631\u0633\u0644.",sample:"\u0627\u0644\u0645\u0634\u0631\u0648\u0639",cl:""},o={client:"",me:"",project:"",price:"",cur:"USD",tone:0};function i(e,n,t){var r=document.createElement(e);return n&&(r.className=n),t!=null&&(r.textContent=t),r}function A(e){var n=parseFloat(String(e).replace(",","."));return isFinite(n)&&n>0?n.toLocaleString("en-US",{maximumFractionDigits:2}):""}function E(){var e=o.client.trim(),n=o.me.trim(),t=o.project.trim(),r=A(o.price),a=(o.cur||"").trim(),h=r?r+" "+a:"",l=t||c.sample,d=o.tone===1,f=n?`
`+n:"";if(x){var g=d?"Hi "+(e||"there")+",":"Dear "+(e||"Sir/Madam")+",",I=h?" ("+h+")":"";return[g+`

I hope you're doing well. I wanted to follow up on the quote I sent for `+l+I+". Did you get a chance to look at it? I'm happy to answer any question."+(d?`

Thanks!`:`

Best regards,`)+f,g+`

Just a gentle reminder about the quote for `+l+I+". If something needs adjusting, such as scope, timing or budget, tell me and I'll see what I can do. If it's easier, we can talk for 10 minutes."+(d?`

Thanks!`:`

Best regards,`)+f,g+`

I'm checking in one more time on `+l+I+". I'm planning my schedule for the coming weeks and want to know if I should keep a slot for you. A quick yes, no or not now helps a lot."+(d?`

Thanks!`:`

Best regards,`)+f,g+`

I haven't heard back, so I'll assume the timing isn't right for `+l+" and I'll close the quote for now. If things change, message me anytime and we'll pick it up. Wishing you all the best with it."+(d?`

Take care!`:`

Kind regards,`)+f]}var s=d?"\u0623\u0647\u0644\u0627\u064B "+(e||"")+"\u060C":"\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064A\u0643\u0645 "+(e?"\u0623\u0633\u062A\u0627\u0630/\u0629 "+e:"")+"\u060C",S=h?" ("+h+")":"",w=d?`

\u062A\u0633\u0644\u0645!`:`

\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u062D\u064A\u0629\u060C`;return s=s.replace(/\s+،/,"\u060C"),[s+`

\u0623\u062A\u0645\u0646\u0649 \u062A\u0643\u0648\u0646 \u0628\u062E\u064A\u0631. \u062D\u0628\u064A\u062A \u0623\u062A\u0627\u0628\u0639 \u0645\u0639\u0627\u0643 \u0628\u062E\u0635\u0648\u0635 \u0639\u0631\u0636 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0644\u064A \u0628\u0639\u062A\u0647\u0648\u0644\u0643 \u0639\u0646 `+l+S+". \u0647\u0644 \u0642\u062F\u0631\u062A \u062A\u0634\u0648\u0641\u0647\u061F \u0648\u0623\u0646\u0627 \u062C\u0627\u0647\u0632 \u0644\u0623\u064A \u0633\u0624\u0627\u0644."+w+(n?`
`+n:""),s+`

\u062A\u0630\u0643\u064A\u0631 \u0628\u0633\u064A\u0637 \u0628\u0639\u0631\u0636 \u0633\u0639\u0631 `+l+S+". \u0644\u0648 \u0641\u064A \u0623\u064A \u062D\u0627\u062C\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u062A\u062A\u0639\u062F\u0644\u060C \u0632\u064A \u0627\u0644\u0646\u0637\u0627\u0642 \u0623\u0648 \u0627\u0644\u0645\u0648\u0639\u062F \u0623\u0648 \u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629\u060C \u0642\u0648\u0644\u0651\u064A \u0648\u0623\u0634\u0648\u0641 \u0625\u064A\u0647 \u0627\u0644\u0645\u0645\u0643\u0646. \u0648\u0644\u0648 \u0623\u0633\u0647\u0644 \u0646\u062A\u0643\u0644\u0645 \u0639\u0634\u0631 \u062F\u0642\u0627\u064A\u0642\u060C \u0623\u0646\u0627 \u0645\u0648\u062C\u0648\u062F."+w+(n?`
`+n:""),s+`

\u0628\u0627\u0637\u0645\u0651\u0646 \u0639\u0644\u064A\u0643 \u0645\u0631\u0629 \u0623\u062E\u064A\u0631\u0629 \u0628\u062E\u0635\u0648\u0635 `+l+S+". \u0628\u0646\u0638\u0651\u0645 \u062C\u062F\u0648\u0644\u064A \u0644\u0644\u0623\u0633\u0627\u0628\u064A\u0639 \u0627\u0644\u062C\u0627\u064A\u0629 \u0648\u0639\u0627\u064A\u0632 \u0623\u0639\u0631\u0641 \u0644\u0648 \u0623\u062D\u062C\u0632 \u0644\u0643 \u0645\u0643\u0627\u0646. \u0643\u0644\u0645\u0629 \u0633\u0631\u064A\u0639\u0629\u060C \u0622\u0647 \u0623\u0648 \u0644\u0623 \u0623\u0648 \u0645\u0634 \u062F\u0644\u0648\u0642\u062A\u064A\u060C \u0647\u062A\u0641\u064A\u062F\u0646\u064A \u062C\u062F\u0627\u064B."+w+(n?`
`+n:""),s+`

\u0644\u0633\u0647 \u0645\u0627\u0648\u0635\u0644\u0646\u064A\u0634 \u0631\u062F\u060C \u0641\u0647\u0641\u062A\u0631\u0636 \u0625\u0646 \u0627\u0644\u062A\u0648\u0642\u064A\u062A \u0645\u0634 \u0645\u0646\u0627\u0633\u0628 \u0628\u062E\u0635\u0648\u0635 `+l+" \u0648\u0647\u0642\u0641\u0644 \u0627\u0644\u0639\u0631\u0636 \u0645\u0624\u0642\u062A\u0627\u064B. \u0644\u0648 \u0627\u0644\u0638\u0631\u0648\u0641 \u0627\u062A\u063A\u064A\u0631\u062A \u0643\u0644\u0645\u0646\u064A \u0641\u064A \u0623\u064A \u0648\u0642\u062A \u0648\u0646\u0643\u0645\u0644 \u0645\u0646 \u0639\u0646\u062F \u0645\u0627 \u0648\u0642\u0641\u0646\u0627. \u0628\u062A\u0645\u0646\u0627\u0644\u0643 \u0627\u0644\u062A\u0648\u0641\u064A\u0642."+(d?`

\u062A\u0633\u0644\u0645!`:`

\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u0642\u062F\u064A\u0631\u060C`)+(n?`
`+n:"")]}var p=i("div","pc-c"),y=i("div"),C={};function T(e,n,t){var r=i("label","ql-f");r.appendChild(i("span","",e));var a=i("input");return a.type=t,t==="number"&&(a.setAttribute("inputmode","decimal"),a.step="any",a.min="0"),a.value=o[n],a.maxLength=60,a.oninput=function(){o[n]=a.value,m()},C[n]=a,r.appendChild(a),r}function F(e,n){var t=function(){n.textContent=c.copied,setTimeout(function(){n.textContent=c.copy},1500)};if(navigator.clipboard)navigator.clipboard.writeText(e).then(t,t);else{var r=i("textarea");r.value=e,document.body.appendChild(r),r.select();try{document.execCommand("copy")}catch{}r.remove(),t()}}function m(){y.textContent="",E().forEach(function(e,n){var t=i("div","fu-m");t.appendChild(i("h3","",c.days[n]));var r=i("pre","",e);r.setAttribute("dir","auto"),t.appendChild(r);var a=i("button","pc-t",c.copy);a.type="button",a.onclick=function(){F(r.textContent,a)},t.appendChild(a),y.appendChild(t)})}var j=i("div","mg-in");[["client","text"],["me","text"],["project","text"],["price","number"],["cur","text"]].forEach(function(e){j.appendChild(T(c[e[0]],e[0],e[1]))}),p.appendChild(j);var u=[];try{u=JSON.parse(localStorage.getItem("mk-pricing-quotes-v1")||"[]")}catch{}if(u=u.filter(function(e){return e&&(e.client||e.project)&&e.price}).slice(0,4),u.length){p.appendChild(i("h2","",c.fromSaved));var k=i("div","fu-q");u.forEach(function(e){var n=i("button","pc-t",(e.project||e.client)+" \xB7 "+e.price);n.type="button",n.onclick=function(){o.client=e.client||"",o.project=e.project||"";var t=String(e.price).match(/\d[\d,.]*/g)||[];t.length&&(o.price=String(parseFloat(t[0].replace(/,/g,""))));var r=String(e.price).match(/USD|EGP|EUR|SAR|AED|GBP|ج\.م|جنيه|دولار|ريال/);r&&(o.cur=r[0]),Object.keys(C).forEach(function(a){C[a].value=o[a]}),m()},k.appendChild(n)}),p.appendChild(k)}p.appendChild(i("h2","",c.tone));var b=i("div","pc-seg");c.tones.forEach(function(e,n){var t=i("button","",e);t.type="button",t.setAttribute("aria-pressed",n===o.tone?"true":"false"),t.onclick=function(){o.tone=n,[].forEach.call(b.children,function(r,a){r.setAttribute("aria-pressed",a===n?"true":"false")}),m()},b.appendChild(t)}),p.appendChild(b),p.appendChild(i("p","pc-pn",c.tip)),p.appendChild(i("h2","",c.rh)),p.appendChild(y),v.appendChild(p),m()})();
