function portrait(i,compact=false){let colors=["#ff735b","#a69aff","#ffd364"];let c=colors[i],ink='#161723'

return `<svg viewBox="${compact?"0 65 200 290":"0 0 200 470"}" preserveAspectRatio="${compact?"xMidYMid meet":"xMidYMid slice"}" aria-hidden="true"><g stroke="${ink}" stroke-width="6" stroke-linejoin="round" fill="${ink}">
<path d="M-35 490L-10 355Q0 320 66 302L135 302Q202 324 220 380L230 490Z"/>
<path fill="${c}" d="M24 326L76 303H128L177 326L141 343L161 354L104 443L45 354L64 343Z"/>
<path fill="ivory" d="M60 304L104 395L141 304Z"/><path d="M91 324H117L107 340L117 368L104 387L92 364L100 340Z"/>
<g transform="rotate(${[-9,4,10][i]} 100 220)">
<rect x="20" y="118" width="162" height="201" rx="74"/>
<path fill="${c}" d="M24 235Q96 210 178 230L162 270Q145 300 102 302Q47 300 24 235Z"/>
<rect x="11" y="162" width="178" height="99" rx="48" fill="#fff8df"/>
<rect x="21" y="174" width="158" height="75" rx="37"/>
<g class="eyes" fill="#fff9e9" stroke="none"><ellipse cx="72" cy="211" rx="12" ry="20"/><ellipse cx="133" cy="211" rx="12" ry="20"/></g>
${i===0?'<path d="M23 144L42 68Q47 55 92 73L144 59L177 142Z"/><path fill="#fff9e9" d="M29 111L166 109L171 135L26 139Z"/><ellipse cx="100" cy="147" rx="131" ry="17"/>':i===1?'<path d="M6 207V159A94 94 0 0 1 194 159V209" fill="none" stroke-width="18"/><g fill="#fff9e9"><rect x="-6" y="177" width="32" height="80" rx="14"/><rect x="174" y="177" width="32" height="80" rx="14"/></g><path fill="none" d="M184 253Q190 290 119 285"/><rect x="100" y="276" width="32" height="14" rx="6"/>':'<path d="M23 167L-6 95L82 117L150 80L144 106L200 92L172 171Z"/><path fill="#fff9e9" d="M23 152L99 178L178 145L165 182L99 193L32 180Z"/><path d="M81 279L112 272"/>'}
</g><g class="prop">${i==0?'<path stroke="#fff9e9" stroke-width="22" d="M43 370L93 286"/><circle cx="119" cy="247" r="57" fill="#ffbba833" stroke="#fff9e9" stroke-width="10"/><circle cx="119" cy="247" r="65" fill="none"/><path stroke="#fff9e9" fill="none" d="M81 241Q84 220 101 213"/>':i==2?'<path fill="#fff9e9" d="M108 336L142 325L178 336Q177 382 142 392Q108 376 108 336Z"/><path class="tick" pathLength="1" fill="none" d="M125 353L139 367L161 341"/>':'<path fill="#fff9e9" d="M83 112L120 86L111 110H130L88 146L99 118Z"/>'}
</g></g></svg>`
}

export {portrait}
