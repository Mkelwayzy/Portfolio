(function(){var f=document.getElementById("fu");if(!f)return;var x=f.getAttribute("data-ui")==="en",i=x?{client:"Client name",me:"Your name",project:"Project name",price:"Quote price",cur:"Currency",tone:"Tone",tones:["Formal","Friendly"],rh:"Your messages",copy:"Copy",copied:"Copied",days:["After 2 days","After 5 days","After 10 days","Polite close"],tip:"Tip: send one message per stage and wait for a reply. The tool only copies text, you send it yourself.",sample:"the project",cl:"there"}:{client:"\u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644",me:"\u0627\u0633\u0645\u0643",project:"\u0627\u0633\u0645 \u0627\u0644\u0645\u0634\u0631\u0648\u0639",price:"\u0633\u0639\u0631 \u0627\u0644\u0639\u0631\u0636",cur:"\u0627\u0644\u0639\u0645\u0644\u0629",tone:"\u0627\u0644\u0646\u0628\u0631\u0629",tones:["\u0631\u0633\u0645\u064A\u0629","\u0648\u062F\u064A\u0629"],rh:"\u0631\u0633\u0627\u0626\u0644\u0643",copy:"\u0646\u0633\u062E",copied:"\u062A\u0645 \u0627\u0644\u0646\u0633\u062E",days:["\u0628\u0639\u062F \u064A\u0648\u0645\u064A\u0646","\u0628\u0639\u062F 5 \u0623\u064A\u0627\u0645","\u0628\u0639\u062F 10 \u0623\u064A\u0627\u0645","\u0625\u063A\u0644\u0627\u0642 \u0644\u0628\u0642"],tip:"\u0646\u0635\u064A\u062D\u0629: \u0623\u0631\u0633\u0644 \u0631\u0633\u0627\u0644\u0629 \u0648\u0627\u062D\u062F\u0629 \u0644\u0643\u0644 \u0645\u0631\u062D\u0644\u0629 \u0648\u0627\u0646\u062A\u0638\u0631 \u0627\u0644\u0631\u062F. \u0627\u0644\u0623\u062F\u0627\u0629 \u062A\u0646\u0633\u062E \u0627\u0644\u0646\u0635 \u0641\u0642\u0637 \u0648\u0623\u0646\u062A \u0645\u0646 \u064A\u0631\u0633\u0644.",sample:"\u0627\u0644\u0645\u0634\u0631\u0648\u0639",cl:""},c={client:"",me:"",project:"",price:"",cur:"USD",tone:0};function a(n,e,t){var o=document.createElement(n);return e&&(o.className=e),t!=null&&(o.textContent=t),o}function k(n){var e=parseFloat(String(n).replace(",","."));return isFinite(e)&&e>0?e.toLocaleString("en-US",{maximumFractionDigits:2}):""}function T(){var n=c.client.trim(),e=c.me.trim(),t=c.project.trim(),o=k(c.price),r=(c.cur||"").trim(),u=o?o+" "+r:"",p=t||i.sample,d=c.tone===1,m=e?`
`+e:"";if(x){var h=d?"Hi "+(n||"there")+",":"Dear "+(n||"Sir/Madam")+",",C=u?" ("+u+")":"";return[h+`

I hope you're doing well. I wanted to follow up on the quote I sent for `+p+C+". Did you get a chance to look at it? I'm happy to answer any question."+(d?`

Thanks!`:`

Best regards,`)+m,h+`

Just a gentle reminder about the quote for `+p+C+". If something needs adjusting, such as scope, timing or budget, tell me and I'll see what I can do. If it's easier, we can talk for 10 minutes."+(d?`

Thanks!`:`

Best regards,`)+m,h+`

I'm checking in one more time on `+p+C+". I'm planning my schedule for the coming weeks and want to know if I should keep a slot for you. A quick yes, no or not now helps a lot."+(d?`

Thanks!`:`

Best regards,`)+m,h+`

I haven't heard back, so I'll assume the timing isn't right for `+p+" and I'll close the quote for now. If things change, message me anytime and we'll pick it up. Wishing you all the best with it."+(d?`

Take care!`:`

Kind regards,`)+m]}var s=d?"\u0623\u0647\u0644\u0627\u064B "+(n||"")+"\u060C":"\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064A\u0643\u0645 "+(n?"\u0623\u0633\u062A\u0627\u0630/\u0629 "+n:"")+"\u060C",b=u?" ("+u+")":"",w=d?`

\u062A\u0633\u0644\u0645!`:`

\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u062D\u064A\u0629\u060C`;return s=s.replace(/\s+،/,"\u060C"),[s+`

\u0623\u062A\u0645\u0646\u0649 \u062A\u0643\u0648\u0646 \u0628\u062E\u064A\u0631. \u062D\u0628\u064A\u062A \u0623\u062A\u0627\u0628\u0639 \u0645\u0639\u0627\u0643 \u0628\u062E\u0635\u0648\u0635 \u0639\u0631\u0636 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0644\u064A \u0628\u0639\u062A\u0647\u0648\u0644\u0643 \u0639\u0646 `+p+b+". \u0647\u0644 \u0642\u062F\u0631\u062A \u062A\u0634\u0648\u0641\u0647\u061F \u0648\u0623\u0646\u0627 \u062C\u0627\u0647\u0632 \u0644\u0623\u064A \u0633\u0624\u0627\u0644."+w+(e?`
`+e:""),s+`

\u062A\u0630\u0643\u064A\u0631 \u0628\u0633\u064A\u0637 \u0628\u0639\u0631\u0636 \u0633\u0639\u0631 `+p+b+". \u0644\u0648 \u0641\u064A \u0623\u064A \u062D\u0627\u062C\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u062A\u062A\u0639\u062F\u0644\u060C \u0632\u064A \u0627\u0644\u0646\u0637\u0627\u0642 \u0623\u0648 \u0627\u0644\u0645\u0648\u0639\u062F \u0623\u0648 \u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629\u060C \u0642\u0648\u0644\u0651\u064A \u0648\u0623\u0634\u0648\u0641 \u0625\u064A\u0647 \u0627\u0644\u0645\u0645\u0643\u0646. \u0648\u0644\u0648 \u0623\u0633\u0647\u0644 \u0646\u062A\u0643\u0644\u0645 \u0639\u0634\u0631 \u062F\u0642\u0627\u064A\u0642\u060C \u0623\u0646\u0627 \u0645\u0648\u062C\u0648\u062F."+w+(e?`
`+e:""),s+`

\u0628\u0627\u0637\u0645\u0651\u0646 \u0639\u0644\u064A\u0643 \u0645\u0631\u0629 \u0623\u062E\u064A\u0631\u0629 \u0628\u062E\u0635\u0648\u0635 `+p+b+". \u0628\u0646\u0638\u0651\u0645 \u062C\u062F\u0648\u0644\u064A \u0644\u0644\u0623\u0633\u0627\u0628\u064A\u0639 \u0627\u0644\u062C\u0627\u064A\u0629 \u0648\u0639\u0627\u064A\u0632 \u0623\u0639\u0631\u0641 \u0644\u0648 \u0623\u062D\u062C\u0632 \u0644\u0643 \u0645\u0643\u0627\u0646. \u0643\u0644\u0645\u0629 \u0633\u0631\u064A\u0639\u0629\u060C \u0622\u0647 \u0623\u0648 \u0644\u0623 \u0623\u0648 \u0645\u0634 \u062F\u0644\u0648\u0642\u062A\u064A\u060C \u0647\u062A\u0641\u064A\u062F\u0646\u064A \u062C\u062F\u0627\u064B."+w+(e?`
`+e:""),s+`

\u0644\u0633\u0647 \u0645\u0627\u0648\u0635\u0644\u0646\u064A\u0634 \u0631\u062F\u060C \u0641\u0647\u0641\u062A\u0631\u0636 \u0625\u0646 \u0627\u0644\u062A\u0648\u0642\u064A\u062A \u0645\u0634 \u0645\u0646\u0627\u0633\u0628 \u0628\u062E\u0635\u0648\u0635 `+p+" \u0648\u0647\u0642\u0641\u0644 \u0627\u0644\u0639\u0631\u0636 \u0645\u0624\u0642\u062A\u0627\u064B. \u0644\u0648 \u0627\u0644\u0638\u0631\u0648\u0641 \u0627\u062A\u063A\u064A\u0631\u062A \u0643\u0644\u0645\u0646\u064A \u0641\u064A \u0623\u064A \u0648\u0642\u062A \u0648\u0646\u0643\u0645\u0644 \u0645\u0646 \u0639\u0646\u062F \u0645\u0627 \u0648\u0642\u0641\u0646\u0627. \u0628\u062A\u0645\u0646\u0627\u0644\u0643 \u0627\u0644\u062A\u0648\u0641\u064A\u0642."+(d?`

\u062A\u0633\u0644\u0645!`:`

\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u0642\u062F\u064A\u0631\u060C`)+(e?`
`+e:"")]}var l=a("div","pc-c"),g=a("div");function j(n,e,t){var o=a("label","ql-f");o.appendChild(a("span","",n));var r=a("input");return r.type=t,t==="number"&&(r.setAttribute("inputmode","decimal"),r.step="any",r.min="0"),r.value=c[e],r.maxLength=60,r.oninput=function(){c[e]=r.value,v()},o.appendChild(r),o}function A(n,e){var t=function(){e.textContent=i.copied,setTimeout(function(){e.textContent=i.copy},1500)};if(navigator.clipboard)navigator.clipboard.writeText(n).then(t,t);else{var o=a("textarea");o.value=n,document.body.appendChild(o),o.select();try{document.execCommand("copy")}catch{}o.remove(),t()}}function v(){g.textContent="",T().forEach(function(n,e){var t=a("div","fu-m");t.appendChild(a("h3","",i.days[e]));var o=a("pre","",n);o.setAttribute("dir","auto"),t.appendChild(o);var r=a("button","pc-t",i.copy);r.type="button",r.onclick=function(){A(o.textContent,r)},t.appendChild(r),g.appendChild(t)})}var I=a("div","mg-in");[["client","text"],["me","text"],["project","text"],["price","number"],["cur","text"]].forEach(function(n){I.appendChild(j(i[n[0]],n[0],n[1]))}),l.appendChild(I),l.appendChild(a("h2","",i.tone));var y=a("div","pc-seg");i.tones.forEach(function(n,e){var t=a("button","",n);t.type="button",t.setAttribute("aria-pressed",e===c.tone?"true":"false"),t.onclick=function(){c.tone=e,[].forEach.call(y.children,function(o,r){o.setAttribute("aria-pressed",r===e?"true":"false")}),v()},y.appendChild(t)}),l.appendChild(y),l.appendChild(a("p","pc-pn",i.tip)),l.appendChild(a("h2","",i.rh)),l.appendChild(g),f.appendChild(l),v()})();
