// Decorative artwork for the three sample purchases. No external images or fonts.
const objects = {
  company: `<g stroke-linejoin="round">
    <g fill="#112f30">
      <path d="M141 230v-98l56-22 37 24v96Zm201 0V91l28 18v120Z"/>
      <path d="M195 230V66l70-42 50 31v175Z" stroke="#9fc8b2" stroke-width="2"/>
    </g>
    <path d="M195 66l70-42v206h-70Z" fill="#568d81"/>
    <path d="M205 73v146m12-153v153m12-160v160m12-167v167m12-175v175" stroke="#c4dbb4" stroke-width="5"/>
    <path d="M278 44v174m12-166v166m12-159v159" stroke="#4c8274" stroke-width="5"/>
    <path d="M142 133l54-22v119h-54Z" fill="url(#peach)"/>
    <path d="M151 145l35-14m-35 30 35-13m-35 29 35-13m-35 29 35-13m-35 29 35-13" stroke="#855532" stroke-width="6"/>
    <path d="M280 230V100l62-10v140" fill="url(#peach)"/>
    <path d="M289 111l44-7m-44 21 44-7m-44 21 44-7m-44 21 44-7m-44 21 44-7m-44 21 44-7m-44 21 44-7" stroke="#935631" stroke-width="6"/>
    <path d="M197 230v-37h80v37" fill="#113935"/>
    <path d="M207 230v-29h60v29" fill="#ffe4ab"/>
    <path d="M227 201v29m20-29v29" stroke="#153931" stroke-width="4"/>
    <path d="M131 233h247" stroke="#ffedc7" stroke-width="7" stroke-linecap="round"/>
  </g>`,
  wallet: `<g stroke-linejoin="round">
    <path d="M154 194V94Q154 78 171 76L329 56Q348 54 348 73V184" fill="#173732" stroke="#e9ba73" stroke-width="3"/>
    <g transform="rotate(-13 255 120)">
      <rect x="171" y="53" width="152" height="96" rx="11" fill="#93c6ad" stroke="#dfefd6" stroke-width="2"/>
      <path d="M172 73h150" stroke="#316e61" stroke-width="13"/>
      <rect x="185" y="89" width="25" height="15" rx="3" fill="#ffe4ae"/>
    </g>
    <g transform="rotate(12 314 119)">
      <path d="M258 43l9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6v126H258Z" fill="#fff2cc"/>
      <path d="M275 67h55M275 82h33m16 0h23m-72 14h42m8 0h22" stroke="#82a491" stroke-width="5" stroke-linecap="round"/>
    </g>
    <path d="M154 94q0 15 18 15h184q13 0 13 14v95q0 16-17 16H175q-21 0-21-20Z" fill="#b76134"/>
    <rect x="154" y="110" width="212" height="119" rx="17" fill="url(#peach)"/>
    <rect x="163" y="118" width="196" height="103" rx="12" stroke="#ac692e" stroke-dasharray="4 4" stroke-width="1.5"/>
    <path d="M368 148h-39a22 22 0 0 0 0 44h39q9 0 9-9v-26q0-9-9-9" fill="#275f52" stroke="#174537" stroke-width="3"/>
    <circle cx="330" cy="170" r="9" fill="#ffdf9e" stroke="#173732" stroke-width="2"/>
    <g fill="#f9c878" stroke="#b97933" stroke-width="2">
      <path d="M128 209h58v27q-29 9-58 0Z"/><ellipse cx="157" cy="209" rx="29" ry="6"/>
      <path d="M128 218q29 10 58 0m-58 8q29 10 58 0" />
      <circle cx="203" cy="218" r="25"/><circle cx="203" cy="218" r="19" fill="#ffdf9e"/>
    </g>
    <path d="M203 206q1 11 10 12-9 2-10 12-1-10-10-12 9-1 10-12" fill="#c48b44"/>
  </g>`,
  laptop: `<path d="M139 217l9-137q1-9 11-9h207q11 0 10 11l-10 135" fill="#102f30" stroke="#bdd6bc" stroke-width="3"/>
    <g transform="translate(157 81) skewX(-4)">
      <clipPath id="glass"><rect width="209" height="126" rx="4"/></clipPath>
      <g clip-path="url(#glass)">
        <rect width="209" height="126" fill="url(#peach)"/>
        <circle cx="129" cy="57" r="29" fill="#fff4c6"/>
        <path d="M0 47Q54 48 122 83T222 80V130H0" fill="#e49b57"/>
        <path d="M0 98C65 106 142 45 214 62V130H0" fill="#ad613e"/>
        <path d="M0 111Q56 68 120 99T218 94V130H0" fill="#307268"/>
        <path d="M0 114Q72 126 132 101T225 92V130H0" fill="#174842"/>
        <path d="M61 35q6-2 9 4 2-6 8-6m-28 8q4-1 6 3 1-4 5-4" fill="none" stroke="#955339" stroke-linecap="round" stroke-width="1.6"/>
      </g>
    </g>
    <circle cx="263" cy="76" r="1.5" fill="#a2b2a9"/>
    <path d="M139 216h228l28 16H110z" fill="#c9d6bf"/>
    <path d="M151 218h206l13 7H138z" fill="#486963"/>
    <path d="M231 226h45l4 5h-54z" fill="#9db3a8"/>
    <path d="M110 232h285q-1 7-12 7H122q-11 0-12-7" fill="url(#metal)"/>
    <path d="M110 232h285" stroke="#fff2c4" stroke-width="2"/>`,
  headphones: `<path d="M163 170C140 10 373 10 350 170" stroke="#10322e" stroke-width="28" fill="none"/>
    <path d="M163 170C140 10 373 10 350 170" stroke="url(#metal)" stroke-width="18" fill="none"/>
    <path d="M165 128C186 30 327 30 348 128" stroke="#bf703a" stroke-width="23" fill="none"/>
    <path d="M165 123C186 25 327 25 348 123" stroke="url(#peach)" stroke-width="19" fill="none"/>
    <g id="ear" transform="rotate(-15 181 185)">
      <rect x="144" y="142" width="62" height="88" rx="29" fill="url(#peach)" stroke="#ffe4a4" stroke-width="2"/>
      <rect x="182" y="132" width="40" height="109" rx="18" fill="#112f2e" stroke="#4e897c" stroke-width="3"/>
      <rect x="195" y="133" width="26" height="106" rx="13" fill="#24544e"/>
      <path d="M159 184v-38" stroke="#9d5630" stroke-width="13" stroke-linecap="round"/>
      <circle cx="159" cy="185" r="10" fill="#e6ac63" stroke="#fbe4b4" stroke-width="3"/>
    </g><use href="#ear" transform="translate(513 0) scale(-1 1)"/>`,
  trip: `<rect x="226" y="44" width="64" height="70" rx="7" stroke="#cee2cc" stroke-width="6" fill="none"/>
    <rect x="221" y="39" width="74" height="12" rx="5" fill="#102f2d"/>
    <rect x="181" y="220" width="20" height="22" rx="8" fill="#102f2d"/>
    <rect x="308" y="220" width="20" height="22" rx="8" fill="#102f2d"/>
    <rect x="164" y="86" width="187" height="145" rx="23" fill="#a35d33" stroke="#ffda91" stroke-width="2"/>
    <rect x="164" y="86" width="168" height="145" rx="23" fill="url(#peach)"/>
    <path d="M197 86v145m103 0V86" stroke="#875333" stroke-width="14"/>
    <path d="M191 131h12v15h-12zm103 0h12v15h-12z" fill="none" stroke="#ffe2a3" stroke-width="4"/>
    <g transform="rotate(-14 250 160)"><rect x="219" y="137" width="59" height="45" rx="6" fill="#286b60" stroke="#fff5d6" stroke-width="4"/>
    <path d="M228 163l14-5-6-13 5-1 12 12 15-2q8 3 0 6l-16 2-10 12h-5l6-12-14 3-6-7 4-1z" fill="#fff6da"/></g>`,
}
export function illustration(key) {
  return `<svg class="quickArt" viewBox="0 0 520 274" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="peach" x2="0" y2="1"><stop stop-color="#ffe2a2"/><stop offset="1" stop-color="#ed9e54"/></linearGradient>
      <linearGradient id="metal"><stop stop-color="#8eaca1"/><stop offset=".5" stop-color="#e2e9cb"/><stop offset="1" stop-color="#79978e"/></linearGradient>
      <linearGradient id="skyLight" x2="0" y2="1"><stop stop-color="#438878" stop-opacity="0"/><stop offset="1" stop-color="#7fc2a8" stop-opacity=".68"/></linearGradient>
    </defs>
    <path fill="url(#skyLight)" d="M0 0h520v199H0z"/>
    <g stroke="#f8d489" stroke-opacity=".2"><circle cx="366" cy="129" r="117"/><circle cx="366" cy="129" r="136"/></g>
    <circle cx="366" cy="129" r="89" fill="url(#peach)"/>
    <g fill="#ffdf9e"><path id="star" d="M0-8Q1-1 7 0 1 1 0 8-1 1-7 0-1-1 0-8" transform="translate(123 47)"/><use href="#star" x="353" y="21"/><use href="#star" x="64" y="-17"/><circle cx="49" cy="74" r="2"/><circle cx="285" cy="33" r="2"/><circle cx="446" cy="39" r="2"/></g>
    <path d="M0 173v-42h15v-14h14v36h12v-17h10v-12h9v38h51v-32h18v17h23v-23h17v36h191v-39l18-8v33h9v-17h12v-25l15-12v51h17v-27h15v38h9v-28h12v16h20v-25h10v-13l9-8v24h14v53" fill="#35665d"/>
    <g fill="#22514b" stroke="#efcc86" stroke-linejoin="round">
      <path d="M74 164 82 33l7 131m8 0 5-99 6 99m-51 0 5-78 4 78"/>
      <circle cx="82" cy="98" r="15"/><circle cx="82" cy="67" r="8"/><circle cx="102" cy="119" r="12"/>
      <path d="M68 94q14 7 28 0M74 66q8 4 16 0m0 50q12 6 24 0"/>
    </g>
    <path d="M0 161h520v49H0z" fill="#427969"/><path d="M0 162h520M40 174h60m275-5h114m-82 7h31m-330-9h22" stroke="#f8e3ad" opacity=".65"/>
    <path d="M0 186q245-14 520 0v88H0" fill="#235047"/>
    <ellipse cx="259" cy="237" rx="201" ry="13" fill="#122f2a" opacity=".6"/>
    ${objects[key]}
    <g stroke="#eac681" stroke-width="6"><path d="M448 198q31-5 17 16-4 5-18 5"/></g>
    <path d="M407 191h46v32q0 10-9 10h-28q-9 0-9-10" fill="url(#peach)"/>
    <ellipse cx="430" cy="191" rx="23" ry="4" fill="#74462b" stroke="#ffdf9e" stroke-width="3"/>
    <path d="M424 178q-8-7 0-14t0-13m10 24q-7-5 1-12" stroke="#fff9dd" stroke-width="2" stroke-linecap="round" opacity=".75"/>
    <path d="M87 202q-36-6-39-38 28 2 39 38M85 200q-18-35 4-58 15 25-4 58" fill="#99bd87"/>
    <path d="M85 200q9-38 37-36-3 28-37 36" fill="#639d77"/>
    <path d="M64 195h45l-7 36H71" fill="#d78950"/><rect x="60" y="193" width="52" height="9" fill="#f2bc7c" rx="3"/>
  </svg>`
    .replaceAll('id="', 'id="' + key + '-')
    .replaceAll('url(#', 'url(#' + key + '-')
    .replaceAll('href="#', 'href="#' + key + '-')
}
