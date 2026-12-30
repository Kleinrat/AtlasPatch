// Original 32 px harbor tiles. Each color pairs sunlight with its moonlit counterpart.
export const harborNames = Object.freeze([
  '碧海', '西北岬', '东北岬', '北岸', '东南岬', '西北东南双岬', '东岸', '西南湾',
  '西南岬', '西岸', '东北西南双岬', '东南湾', '南岸', '东北湾', '西北湾', '草地',
  '红瓦民宿', '蓝顶渔舍', '钟楼市政厅', '条纹集市', '风车', '大叶树', '松树林', '棕榈树',
  '横向小路', '纵向小路', '十字路口', '东北弯', '东南弯', '西南弯', '西北弯', '喷水广场',
  '白帆船', '红帆船', '远洋渔船', '浮标', '小岛灯塔', '横向栈桥', '纵向栈桥', '码头平台',
  '礁石', '珊瑚', '鱼群', '白浪', '瓶中信', '小木舟', '小沙洲', '漩涡',
  '花圃', '菜园', '路牌', '露营帐篷', '货箱', '石墙', '长椅', '港口仓库',
  '鲸鱼', '海龟', '龙虾笼', '海鸥', '水上木屋', '航标塔', '海草', '宝藏岛',
])

const colors = {
  sea: '23b9d8 144675', wave: '31c6e0 195081', trough: '1cb1d3 123f6c',
  glint: '6fe3ed 3473a2', deep: '1387b6 102b52', lagoon: '32d3d8 19658c',
  surf: '75ede3 288cac', foam: 'e3fff2 80d4e3', wet: 'ffdf95 8b7f90',
  sand: 'fff0b3 b2a49f', dune: 'ecb777 766381', dirt: 'c4895e 544568',
  grass: '96d661 2f7768', sprig: '79c656 276760', light: 'b4e66b 458e74',
  shade: '51a756 1d5057', leaf: '25845a 14425a', foliage: '41b95a 17615e',
  lime: '81d948 318576', bud: 'c9f76a 65b38a', ink: '214451 0c1a37',
  bark: '794448 341f44', log: 'ae6241 603750', wood: 'd58a4d 86505a',
  plank: 'ffbd69 b67563', straw: 'ffe78d d19772', stone: '70828a 39476a',
  silver: 'a3b3ae 5b6585', rim: 'e3dfc8 8997b4', wall: 'fff5d9 b7bfce',
  white: 'fffef3 deeaff', glass: '3984a4 ffb23a', shine: '7fe3e8 fff690',
  ruby: 'a43641 632955', coral: 'f45a39 ad3d58', peach: 'ff9a55 f17c63',
  blue: '275885 1b2952', azure: '2b92c3 2b578a', sky: '6dd7e9 53a5d2',
  gold: 'ffca32 ffa326', lamp: 'fff78e fffb9f', blush: 'ff9da1 ed84a4',
}
const palettes = [0, 1].map(time => Object.fromEntries(
  Object.entries(colors).map(([name, pair]) => {
    const rgb = parseInt(pair.split(' ')[time], 16)
    return [name, [rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255]]
  }),
))

function brush(night) {
  const pixels = new Uint8Array(32 * 32 * 4)
  const palette = palettes[Number(night)]
  function dot(x, y, c) {
    if (x >= 0 && x < 32 && y >= 0 && y < 32) pixels.set(palette[c], 4 * (32 * y + x))
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; ++j) {
      for (let i = x; i < x + w; ++i) dot(i, j, c)
    }
  }
  function oval(x, y, rx, ry, c) {
    for (let j = -ry; j <= ry; ++j) {
      const r = Math.floor((rx + 0.25) * Math.sqrt(1 - (j / (ry + 0.25)) ** 2))
      rect(x - r, y + j, 2 * r + 1, 1, c)
    }
  }
  function line(x, y, u, v, c) {
    const count = Math.max(Math.abs(x - u), Math.abs(y - v), 1)
    for (let i = 0; i <= count; i++) {
      dot(x + Math.round((u - x) * i / count), y + Math.round((v - y) * i / count), c)
    }
  }
  return { pixels, dot, rect, oval, line, night }
}

// Signed distances share a 15.5 px midpoint at every crossing. Opposite capes
// leave a navigable channel. The small shoreline variation vanishes at seams.
function coast(mask, x, y) {
  const w = 31 - x, h = 31 - y, r = 15.5
  switch (mask) {
    case 0: return -32
    case 1: return r - Math.hypot(x, y)
    case 2: return r - Math.hypot(w, y)
    case 3: return r - y
    case 4: return r - Math.hypot(w, h)
    case 5: return r - Math.min(Math.hypot(x, y), Math.hypot(w, h))
    case 6: return x - r
    case 7: return Math.hypot(x, h) - r
    case 8: return r - Math.hypot(x, h)
    case 9: return r - x
    case 10: return r - Math.min(Math.hypot(w, y), Math.hypot(x, h))
    case 11: return Math.hypot(w, h) - r
    case 12: return y - r
    case 13: return Math.hypot(w, y) - r
    case 14: return Math.hypot(x, y) - r
    case 15: return 32
  }
}

function terrain({ dot }, mask) {
  for (let y = 0; y < 32; ++y) {
    for (let x = 0; x < 32; ++x) {
      const i = x % 31, j = y % 31
      const noise = (131 * i + 239 * j + 47 * i * j + i * i) % 101
      const wobble = Math.sin((x + y) * 0.34) * Math.min(x, y, 31 - x, 31 - y, 4) * 0.31
      const d = coast(mask, x, y) + wobble
      let c
      if (d < -7) {
        const ripple = (x + j * 7 + j * j * 3) % 31
        c = j % 3 === 1 && ripple < 5 ? 'wave' :
          j % 5 === 3 && ripple < 6 ? 'trough' :
          j === 12 && ripple < 3 || j === 25 && ripple === 7 ? 'glint' : 'sea'
      } else if (d < -4) c = noise < 5 ? 'glint' : 'lagoon'
      else if (d < -1) c = noise < 7 ? 'foam' : 'surf'
      else if (d < 0.55) c = 'foam'
      else if (d < 2.2) c = 'wet'
      else if (d < 5) c = noise < 11 ? 'wet' : 'sand'
      else if (d < 6.2) c = 'dune'
      else if (d < 7.6) c = noise < 30 ? 'light' : 'sprig'
      else c = noise < 4 ? 'sprig' : noise > 97 ? 'light' : 'grass'
      dot(x, y, c)
    }
  }
}

export function harborTile(id, night = false) {
  if (!Number.isInteger(id) || id < 0 || id >= harborNames.length) throw new RangeError('Invalid harbor tile')
  if (typeof night !== 'boolean') throw new TypeError('Expected a boolean night flag')
  const b = brush(night)
  terrain(b, id < 16 ? id : id < 32 || (id >= 48 && id < 56) ? 15 : 0)
  if (id >= 16 && id < 21 || id === 55 || id === 60) building(b, id)
  else if (id >= 21 && id < 24) trees(b, id)
  else if (id >= 24 && id < 32) path(b, id)
  else if (id >= 32 && id < 35 || id === 45) boat(b, id)
  else if (id >= 37 && id <= 39) pier(b, id)
  else if (id >= 48 && id < 55) garden(b, id)
  else if (id >= 35) ocean(b, id)
  return b.pixels
}

function windowPane({ rect }, x, y) {
  rect(x, y, 5, 6, 'ink')
  rect(x + 1, y + 1, 3, 3, 'glass')
  rect(x + 1, y + 1, 2, 1, 'shine')
  rect(x, y + 5, 5, 1, 'wood')
}

function building(b, id) {
  const { dot, rect, line, oval } = b
  if (id === 60) pier(b, 39)
  else oval(17, 25, 12, 4, 'shade')
  if (id === 19) {
    for (const x of [6, 23]) rect(x, 11, 2, 13, 'bark')
    rect(5, 19, 22, 8, 'bark')
    for (let x = 6; x < 26; x += 4) rect(x, 21, 3, 5, 'wood')
    for (let i = 0; i < 6; i++) {
      const x = 4 + i * 4
      const red = i % 2 === 0
      rect(x, 7, 4, 7, red ? 'coral' : 'wall')
      rect(x, 7, 4, 1, red ? 'peach' : 'white')
      rect(x, 13, 4, 2, red ? 'ruby' : 'rim')
      rect(x + 1, 15, 2, 1, red ? 'ruby' : 'rim')
    }
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 2
      oval(x, 19, 1, i % 3 === 1 ? 2 : 1, ['gold', 'foliage', 'coral'][Math.floor(i / 3)])
    }
    rect(5, 20, 22, 1, 'plank')
    return
  }
  if (id === 20) {
    rect(9, 11, 14, 16, 'bark')
    rect(10, 12, 12, 14, 'rim')
    rect(10, 12, 9, 14, 'wall')
    for (let i = 0; i < 8; i++) rect(14 - i, 4 + i, i * 2 + 3, 1, i < 6 ? 'coral' : 'ruby')
    rect(13, 20, 5, 7, 'bark')
    rect(14, 21, 3, 5, 'wood')
    for (const sign of [-1, 1]) {
      for (let i = 0; i <= 10; i++) {
        const x = 15 + i * sign, y = 13 + i * sign
        rect(x, y, 1, sign > 0 ? 3 : 1, 'bark')
        for (let j = 1; j <= 3 && i >= 4; j++) {
          dot(x - j * sign, y, j === 3 ? 'log' : 'straw')
          dot(x, 26 - y + j * sign, j === 3 ? 'log' : 'straw')
        }
      }
    }
    line(5, 3, 25, 23, 'bark')
    line(5, 23, 25, 3, 'bark')
    oval(15, 13, 2, 2, 'ink')
    dot(15, 13, 'gold')
    return
  }
  const blue = id === 17 || id === 55
  const roof = blue ? ['sky', 'azure', 'blue'] : ['peach', 'coral', 'ruby']
  rect(5, 14, 22, 13, 'bark')
  rect(6, 16, 20, 9, 'rim')
  rect(6, 17, 17, 8, 'wall')
  if (id === 55) {
    rect(10, 18, 12, 9, 'ink')
    for (const x of [11, 16]) {
      rect(x, 19, 4, 7, 'wood')
      line(x, 25, x + 3, 19, 'straw')
    }
  } else {
    windowPane(b, 7, 18)
    windowPane(b, 20, 18)
    rect(13, 18, 6, 9, 'bark')
    rect(14, 19, 4, 7, 'log')
    rect(14, 19, 4, 2, 'glass')
    dot(17, 23, 'gold')
    rect(12, 27, 8, 1, 'rim')
  }
  rect(21, 4, 4, 9, 'bark')
  rect(22, 5, 2, 6, 'rim')
  rect(20, 4, 6, 2, 'bark')
  for (let i = 0; i < 10; i++) {
    const x = 7 - Math.floor(i / 2)
    rect(x, 7 + i, 32 - 2 * x, 1, 'bark')
    if (i < 9) rect(x + 1, 7 + i, 30 - 2 * x, 1, i === 0 ? roof[0] : i === 8 ? roof[2] : roof[1])
    if (i % 3 === 1) {
      for (let u = x + 2; u < 29 - x; u += 4) {
        rect(u, i + 7, 2, 1, roof[0])
        dot(u + 2, i + 8, roof[2])
      }
    }
  }
  if (id === 18) {
    rect(10, 6, 11, 10, 'bark')
    rect(11, 6, 9, 10, 'wall')
    for (let i = 0; i <= 5; i++) rect(14 - i, 1 + i, 3 + 2 * i, 1, i < 5 ? 'azure' : 'blue')
    oval(15, 11, 3, 3, 'ink')
    oval(15, 11, 2, 2, 'lamp')
    line(15, 9, 15, 11, 'ink')
    dot(16, 11, 'ink')
  }
}

function palm({ dot, rect, line }, x, y) {
  for (let k = 0; k < 11; k++) {
    const u = x + Math.floor(k * k / 40)
    rect(u, y + k, 3, 1, 'bark')
    rect(u, y + k, 2, 1, k % 3 ? 'wood' : 'log')
  }
  for (const s of [-1, 1]) {
    for (const [w, h, c] of [[9, 5, 'leaf'], [11, 1, 'foliage'], [6, -4, 'lime']]) {
      for (let k = 0; k <= w; k++) {
        const v = y + Math.round(k * h / w - 2.5 * Math.sin(k * Math.PI / w))
        rect(x + s * k, v, 1, k === w ? 1 : 3, c)
        if (k < w - 1 && k % 3 !== 1) dot(x + s * k, v, c === 'lime' ? 'bud' : 'lime')
      }
    }
  }
  line(x - 1, y + 2, x + 1, y + 3, 'log')
}

function trees(b, id) {
  const { rect, oval, dot } = b
  oval(18, 26, 10, 3, 'shade')
  if (id === 23) return palm(b, 14, 13)
  if (id === 22) {
    for (const [x, y] of [[20, 21], [10, 27]]) {
      rect(x - 1, y - 6, 3, 7, 'bark')
      for (let tier = 0; tier < 3; tier++) {
        for (let k = 0; k < 8 - tier; k++) {
          const r = Math.floor(k * 0.85)
          const v = y - 11 - tier * 4 + k
          rect(x - r, v, 2 * r + 1, 1, 'leaf')
          if (k < 6) rect(x - r, v, r + 1, 1, tier === 2 ? 'lime' : 'foliage')
        }
      }
    }
    return
  }
  rect(14, 16, 5, 11, 'bark')
  rect(15, 17, 2, 9, 'wood')
  for (const [x, y, r] of [[11, 15, 7], [20, 14, 8], [15, 9, 7]]) {
    oval(x, y, r, r - 1, 'leaf')
    oval(x - 1, y - 1, r - 1, r - 2, 'foliage')
    oval(x - 2, y - 3, r - 3, 2, 'lime')
    rect(x - 3, y - 4, 3, 1, 'bud')
  }
  for (const [x, y] of [[8, 14], [18, 8], [21, 15], [14, 17]]) {
    rect(x, y, 2, 2, 'coral')
    dot(x, y, 'gold')
  }
}

function path({ dot, rect, oval }, id) {
  const arms = ['EW', 'NS', 'NESW', 'NE', 'ES', 'SW', 'WN', 'NESW'][id - 24]
  for (const [r, c] of [[7, 'sprig'], [6, 'dune'], [5, 'wet'], [4, 'sand']]) {
    const a = 16 - r, b = 16 + r
    if (arms.includes('N')) rect(a, 0, 2 * r, b, c)
    if (arms.includes('E')) rect(a, a, b, 2 * r, c)
    if (arms.includes('S')) rect(a, a, 2 * r, b, c)
    if (arms.includes('W')) rect(0, a, b, 2 * r, c)
  }
  for (const [arm, x, y] of [['N', 13, 7], ['E', 23, 14], ['S', 18, 24], ['W', 6, 18]]) {
    if (arms.includes(arm)) {
      rect(x, y, 2, 1, 'wet')
      dot(x - 2, y + 1, 'wet')
    }
  }
  if (id === 31) {
    oval(16, 18, 12, 9, 'stone')
    oval(16, 16, 12, 9, 'rim')
    oval(16, 16, 10, 7, 'deep')
    oval(16, 17, 9, 6, 'sea')
    oval(16, 17, 6, 3, 'surf')
    oval(16, 16, 4, 3, 'stone')
    rect(14, 9, 5, 8, 'silver')
    oval(16, 10, 5, 2, 'wall')
    oval(16, 9, 4, 1, 'sky')
    rect(15, 5, 2, 5, 'foam')
    dot(12, 7, 'white')
    dot(19, 6, 'white')
  }
}

function boat({ rect, oval, line, dot }, id) {
  const small = id === 45
  const y = small ? 16 : 22
  oval(16, y + 3, 13, 3, 'glint')
  oval(16, y + 2, 11, 3, 'deep')
  rect(2, y + 1, 5, 1, 'foam')
  rect(23, y + 4, 6, 1, 'foam')
  for (let i = 0; i < 5; i++) {
    rect(4 + i, y + i, 24 - 2 * i, 1, i === 0 ? 'wall' : i === 1 ? 'coral' : i === 4 ? 'ink' : 'blue')
  }
  if (small) {
    oval(16, 16, 11, 4, 'bark')
    oval(16, 15, 10, 3, 'plank')
    oval(16, 15, 8, 2, 'log')
    for (const x of [12, 18]) rect(x, 13, 2, 5, 'plank')
    line(12, 6, 20, 24, 'bark')
    rect(18, 21, 3, 4, 'wood')
    rect(11, 6, 3, 4, 'wood')
  } else if (id === 34) {
    rect(10, 10, 4, 9, 'ink')
    rect(10, 11, 4, 3, 'coral')
    rect(16, 6, 1, 8, 'ink')
    rect(14, 8, 5, 1, 'ink')
    rect(8, 17, 17, 5, 'rim')
    rect(13, 13, 10, 8, 'wall')
    rect(12, 12, 12, 2, 'coral')
    for (const x of [14, 19]) rect(x, 15, 3, 3, 'glass')
    oval(9, 21, 2, 2, 'ink')
    dot(9, 21, 'rim')
    dot(16, 5, 'lamp')
  } else {
    rect(15, 3, 2, 19, 'bark')
    for (let i = 0; i < 15; i++) {
      const w = 1 + Math.floor(10 * i / 14)
      rect(15 - w, 5 + i, w, 1, id === 32 ? 'white' : 'coral')
      if (w > 4) rect(14 - w, 5 + i, 2, 1, id === 32 ? 'rim' : 'peach')
      if (i > 2) rect(18, 5 + i, w - 2, 1, i > 12 ? 'sky' : 'wall')
    }
    rect(15, 3, 6, 2, id === 32 ? 'coral' : 'gold')
    rect(15, 5, 3, 1, 'ruby')
  }
}

function pier({ rect, dot }, id) {
  const vertical = id === 38
  const pad = id === 39
  const board = (x, y, w, h, c) => vertical ? rect(y, x, h, w, c) : rect(x, y, w, h, c)
  const edge = pad ? 4 : 0
  const top = pad ? 5 : 9
  const size = 32 - 2 * top
  board(edge, top + 2, 32 - 2 * edge, size + 2, 'deep')
  board(edge, top, 32 - 2 * edge, size + 2, 'bark')
  for (let x = edge; x < 32 - edge; x += 4) {
    board(x, top, 3, size, 'wood')
    board(x, top, 3, 1, 'straw')
    board(x, top + 1, 1, size - 2, 'plank')
    board(x + 1, top + 2, 1, 1, 'log')
    board(x + 1, top + size - 3, 1, 1, 'log')
  }
  for (const x of [4, 24]) {
    for (const y of [top - 2, top + size - 4]) {
      board(x, y, 4, 6, 'bark')
      board(x, y, 4, 3, 'plank')
      board(x + 1, y + 1, 2, 1, 'log')
    }
  }
}

function crate({ rect, line }, x, y) {
  rect(x, y, 10, 11, 'bark')
  rect(x + 1, y + 1, 8, 9, 'wood')
  rect(x + 1, y + 1, 8, 2, 'plank')
  rect(x + 1, y + 3, 8, 1, 'log')
  line(x + 1, y + 4, x + 8, y + 9, 'straw')
  line(x + 1, y + 9, x + 8, y + 4, 'plank')
}

function garden(b, id) {
  const { rect, dot, line, oval } = b
  if (id === 48 || id === 49) {
    rect(4, 7, 24, 19, 'shade')
    rect(4, 6, 24, 18, 'log')
    for (let row = 0; row < 3; row++) {
      const y = 7 + row * 6
      rect(5, y, 22, 4, 'dirt')
      for (let col = 0; col < 4; col++) {
        const x = 8 + col * 5
        oval(x, y + 2, 2, 1, 'leaf')
        oval(x - 1, y + 1, 1, 1, 'lime')
        if (id === 48) {
          oval(x, y, 1, 1, ['blush', 'wall', 'coral'][(col + row) % 3])
          dot(x, y, 'gold')
        } else {
          oval(x + 1, y, 1, 2, 'foliage')
          dot(x, y - 1, 'bud')
          rect(x, y + 2, 2, 2, 'peach')
        }
      }
    }
  } else if (id === 50) {
    oval(16, 25, 6, 2, 'shade')
    rect(14, 6, 3, 20, 'bark')
    rect(14, 6, 1, 20, 'wood')
    for (let i = -3; i <= 3; i++) {
      rect(6, 11 + i, 20 - Math.abs(i), 1, i === 3 ? 'bark' : 'wood')
      rect(5 + Math.abs(i), 19 + i, 18 - Math.abs(i), 1, i === 3 ? 'bark' : 'plank')
    }
    line(18, 10, 20, 11, 'white')
    line(18, 12, 20, 11, 'white')
    rect(10, 11, 9, 1, 'white')
    rect(9, 19, 10, 1, 'log')
  } else if (id === 51) {
    oval(16, 24, 13, 3, 'shade')
    for (let i = 0; i < 15; i++) {
      const k = Math.floor(i / 2)
      rect(11 - k, 9 + i, 10 + 2 * k, 1, 'coral')
      rect(11 - k, 9 + i, 2 * k + 1, 1, 'straw')
      if (k > 1) rect(13 - k, 9 + i, k * 2 - 3, 1, 'bark')
    }
    line(10, 7, 20, 24, 'log')
    line(13, 7, 3, 24, 'log')
  } else if (id === 52) {
    oval(16, 23, 12, 4, 'shade')
    crate(b, 11, 6)
    crate(b, 6, 15)
    crate(b, 16, 15)
  } else if (id === 53) {
    rect(0, 11, 32, 11, 'stone')
    for (let x = -4; x < 32; x += 8) {
      rect(x, 16, 7, 4, 'silver')
      rect(x + 4, 11, 7, 4, 'rim')
      rect(x + 4, 12, 7, 3, 'silver')
    }
  } else {
    oval(16, 22, 12, 3, 'shade')
    for (const x of [8, 22]) rect(x, 11, 2, 12, 'ink')
    for (const y of [10, 14, 17]) {
      rect(6, y, 20, 3, 'log')
      rect(6, y, 20, 2, 'wood')
      rect(6, y, 20, 1, 'plank')
    }
  }
}

function ocean(b, id) {
  const {dot, line, oval, rect} = b
  const gleam = (x,y) => {
    line(x-2,y,x+2,y,'foam')
    line(x,y-2,x,y+2,'foam')
  }
  oval(16,21,12,4,'trough')
  if (id === 36 || id === 61) {
    const rock = id === 36
    oval(16,22,11,4,rock?'stone':'deep')
    oval(16,21,10,3,rock?'silver':'wood')
    for (let y=9; y<=21; y++) {
      const w=2+Math.floor((y-9)/4)
      rect(16-w,y,2*w+1,1,y%8<4?'white':rock?'coral':'gold')
      dot(16+w,y,'ink')
    }
    rect(11,8,11,2,'ink')
    rect(13,4,7,4,'bark')
    rect(14,5,5,3,'lamp')
    for(let y=0;y<4;y++)rect(16-y,1+y,1+2*y,1,'ruby')
    if (b.night) {line(21,6,29,4,'lamp'); line(21,6,29,8,'lamp')}
  } else if(id===35){
    oval(16,21,6,2,'foam')
    oval(16,19,5,3,'ruby')
    rect(14,11,5,8,'white')
    rect(14,14,5,3,'coral')
    rect(15,7,3,5,'gold')
    gleam(16,7)
  } else if(id===40){
    for(const [x,y,w] of [[10,19,6],[19,15,8],[23,23,4]]){
      oval(x,y,w,w-2,'ink');oval(x-1,y-1,w-1,w-3,'stone');line(x-w+3,y-2,x,y-w+2,'silver')
    }
  } else if(id===41||id===62){
    for(let i=0;i<5;i++){
      const x=8+i*4, y=8+(i*5)%9
      const c=id===41?'coral':'leaf'
      line(x,23,x-2,y,c);line(x-1,19,x+3,14,c)
      oval(x-2,y,2,3,id===41?'peach':'lime')
    }
  } else if(id===42){
    for(const [x,y] of [[9,10],[20,15],[12,22]]){
      oval(x,y,4,2,'gold');line(x-5,y-2,x-5,y+2,'coral');dot(x+2,y,'ink')
    }
  } else if(id===43||id===47){
    for(let i=0;i<60;i++){
      const a=i/4,r=i/5
      const x=id===43?3+i%24:Math.round(16+Math.cos(a)*r)
      const y=id===43?8+Math.floor(i/24)*7+Math.round(2*Math.sin(i*.53)):Math.round(16+Math.sin(a)*r*.65)
      rect(x,y,3,2,'surf');dot(x,y,'foam')
    }
  } else if(id===44){
    line(9,22,22,9,'leaf');line(20,10,23,7,'bark')
    for(let i=0;i<10;i++)line(7+i,20-i,11+i,24-i,'lime')
    line(10,19,16,13,'white');gleam(23,15)
  } else if(id===46||id===63){
    oval(16,19,14,7,'surf'); oval(16,18,12,6,'sand')
    if(id===63){palm(b,12,10);crate(b,17,15)} else {oval(17,17,6,2,'grass');gleam(7,8)}
  } else if(id===56){
    oval(14,18,10,6,'blue');oval(13,16,9,5,'azure');dot(9,16,'ink')
    line(21,19,26,14,'blue');oval(25,13,4,2,'blue')
    line(14,10,14,7,'foam');line(14,7,10,5,'foam');line(14,7,17,4,'foam')
  } else if(id===57){
    for(const y of [10,20])for(const x of [11,21])oval(x,y,3,3,'shade')
    oval(24,15,4,3,'grass');oval(15,15,8,6,'leaf');oval(15,14,6,4,'lime')
    dot(26,14,'ink')
  } else if(id===58){
    rect(8,12,16,11,'log')
    for(let x=9;x<24;x+=3)rect(x,11,1,11,'straw')
    for(let y=11;y<23;y+=4)rect(8,y,16,1,'plank')
    line(13,11,17,5,'rim');oval(17,5,2,2,'coral')
  } else if(id===59){
    for(const [x,y] of [[13,13],[21,22]]){
      line(x-7,y-4,x,y,'white');line(x,y,x+7,y-4,'white')
      oval(x,y,3,1,'rim');dot(x+4,y,'gold')
    }
  }
}
