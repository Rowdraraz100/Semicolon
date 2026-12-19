import { BIT_ITEMS } from "../data/play-games.js";
// Reuse Semicolon's original Bit character proportions and palette; accessories
// are original illustrated overlays, not external icon assets.
export function bitAvatar(wardrobe = {}) {
  const color = BIT_ITEMS.palettes.find(item => item.id === wardrobe.palette)?.color || BIT_ITEMS.palettes[0].color;
  const accessory = BIT_ITEMS.accessories.find(item => item.id === wardrobe.accessory)?.id || "none";
  const ornaments = {
    none: "",
    cap: '<path d="M51 40Q56 16 91 17Q120 17 132 40Z" fill="#7b4fd6" stroke="#23232b" stroke-width="3"/><path d="M48 40H147Q151 47 142 50H65Z" fill="#b9a3ff" stroke="#23232b" stroke-width="3"/><circle cx="93" cy="18" r="4" fill="#f9a912"/>',
    crown: '<path d="M57 44 48 19 75 30 92 7 109 30 136 19 127 44Z" fill="#ffce52" stroke="#23232b" stroke-width="3" stroke-linejoin="round"/><path d="M57 44H127V52H57Z" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="92" cy="34" r="5" fill="#ec6289"/>',
    star: '<path d="M92 10 98 24 113 25 101 35 105 50 92 42 79 50 83 35 71 25 86 24Z" fill="#ffe396" stroke="#23232b" stroke-width="3" stroke-linejoin="round"/>'
  };
  return '<svg class="play-bit" viewBox="0 0 184 190" role="img" aria-label="Bit, your learning companion" xmlns="http://www.w3.org/2000/svg">' +
    '<ellipse cx="92" cy="170" rx="63" ry="10" fill="#23232b" opacity=".12"/><path d="M51 130 38 146M133 130l13 16" stroke="#23232b" stroke-width="12" stroke-linecap="round"/><path d="M68 155v16M116 155v16" stroke="#23232b" stroke-width="12" stroke-linecap="round"/><rect x="55" y="119" width="74" height="48" rx="23" fill="'+color+'" stroke="#23232b" stroke-width="3.5"/><path d="M55 141Q38 146 31 133M129 141Q146 145 153 131" fill="none" stroke="#23232b" stroke-width="8" stroke-linecap="round"/><circle cx="30" cy="132" r="9" fill="#ffe396" stroke="#23232b" stroke-width="3"/><circle cx="154" cy="132" r="9" fill="#ffe396" stroke="#23232b" stroke-width="3"/><path d="M45 52 30 23M139 52l15-29" stroke="#ec2a5c" stroke-width="8" stroke-linecap="round"/><circle cx="92" cy="82" r="61" fill="'+color+'" stroke="#23232b" stroke-width="4"/><circle cx="92" cy="83" r="46" fill="#1c2133" stroke="#23232b" stroke-width="2"/><ellipse cx="75" cy="77" rx="8" ry="12" fill="#19d3e6"/><ellipse cx="109" cy="77" rx="8" ry="12" fill="#19d3e6"/><path d="M72 99Q92 117 112 99" fill="none" stroke="#19d3e6" stroke-width="6" stroke-linecap="round"/><path d="M52 45Q64 35 76 34" stroke="white" stroke-width="5" fill="none" stroke-linecap="round" opacity=".42"/><circle cx="92" cy="142" r="12" fill="#23232b"/><text x="92" y="148" text-anchor="middle" font-family="Nunito, sans-serif" font-size="20" font-weight="bold" fill="#ffe396">;</text>'+ornaments[accessory]+"</svg>";
}
