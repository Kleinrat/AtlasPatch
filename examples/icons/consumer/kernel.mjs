function $oob() {
  throw new Error("Index out of bounds");
}
function _M0FP25local10icon__grid4emit(cols, slots, cell, out, at, page, src, dst, w, h, pixels) {
  const x = Math.imul(dst % cols | 0, cell) | 0;
  const y = Math.imul(dst / cols | 0, cell) | 0;
  const source = src < 0 ? -1 : src / slots | 0;
  const origin = src < 0 ? dst : src % slots | 0;
  const sx = Math.imul(origin % cols | 0, cell) | 0;
  const sy = Math.imul(origin / cols | 0, cell) | 0;
  let tw = w;
  let th = h;
  if ((Math.imul(w, h) | 0) > pixels) {
    tw = w > pixels ? pixels : w;
    const _p = pixels / tw | 0;
    th = h > _p ? _p : h;
    const ch = h > pixels ? pixels : h;
    const _p$2 = pixels / ch | 0;
    const cw = w > _p$2 ? _p$2 : w;
    const rows = Math.imul(1 + ((w - 1 | 0) / tw | 0) | 0, 1 + ((h - 1 | 0) / th | 0) | 0) | 0;
    const cols$2 = Math.imul(1 + ((w - 1 | 0) / cw | 0) | 0, 1 + ((h - 1 | 0) / ch | 0) | 0) | 0;
    if (cols$2 < rows) {
      tw = cw;
      th = ch;
    }
  }
  let cursor = at;
  let _tmp = 0;
  while (true) {
    const dy = _tmp;
    if (dy < h) {
      let _tmp$2 = 0;
      while (true) {
        const dx = _tmp$2;
        if (dx < w) {
          if ((cursor + 8 | 0) > out.length) {
            return -1;
          }
          const _tmp$3 = cursor;
          if (_tmp$3 >>> 0 < out.length) {
            out[_tmp$3] = source;
          } else {
            $oob();
          }
          const _tmp$4 = cursor + 1 | 0;
          if (_tmp$4 >>> 0 < out.length) {
            out[_tmp$4] = sx + dx | 0;
          } else {
            $oob();
          }
          const _tmp$5 = cursor + 2 | 0;
          if (_tmp$5 >>> 0 < out.length) {
            out[_tmp$5] = sy + dy | 0;
          } else {
            $oob();
          }
          const _tmp$6 = cursor + 3 | 0;
          if (_tmp$6 >>> 0 < out.length) {
            out[_tmp$6] = page;
          } else {
            $oob();
          }
          const _tmp$7 = cursor + 4 | 0;
          if (_tmp$7 >>> 0 < out.length) {
            out[_tmp$7] = x + dx | 0;
          } else {
            $oob();
          }
          const _tmp$8 = cursor + 5 | 0;
          if (_tmp$8 >>> 0 < out.length) {
            out[_tmp$8] = y + dy | 0;
          } else {
            $oob();
          }
          const _tmp$9 = cursor + 6 | 0;
          const _p = tw;
          const _p$2 = w - dx | 0;
          if (_tmp$9 >>> 0 < out.length) {
            out[_tmp$9] = _p > _p$2 ? _p$2 : _p;
          } else {
            $oob();
          }
          const _tmp$10 = cursor + 7 | 0;
          const _p$3 = th;
          const _p$4 = h - dy | 0;
          if (_tmp$10 >>> 0 < out.length) {
            out[_tmp$10] = _p$3 > _p$4 ? _p$4 : _p$3;
          } else {
            $oob();
          }
          cursor = cursor + 8 | 0;
          _tmp$2 = dx + tw | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = dy + th | 0;
      continue;
    } else {
      break;
    }
  }
  return cursor;
}
function _M0FP25local10icon__grid5merge(cols, slots, sources, latest, spans) {
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < cols) {
      if (i >>> 0 < latest.length) {
        latest[i] = -1;
      } else {
        $oob();
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let end = 0;
  let pos = 0;
  while (true) {
    if (pos < slots) {
      const _tmp$2 = pos;
      const src = _tmp$2 >>> 0 < sources.length ? sources[_tmp$2] : $oob();
      const start = pos;
      pos = pos + 1 | 0;
      if (src === -2) {
        continue;
      }
      while (true) {
        if ((pos % cols | 0) !== 0) {
          const _tmp$3 = pos;
          const next = _tmp$3 >>> 0 < sources.length ? sources[_tmp$3] : $oob();
          if (!(src === -1 && next === -1) && !(src >= 0 && (next === ((src + pos | 0) - start | 0) && (src / cols | 0) === (next / cols | 0)))) {
            break;
          }
          pos = pos + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const width = pos - start | 0;
      const column = start % cols | 0;
      const last = column >>> 0 < latest.length ? latest[column] : $oob();
      let _tmp$3;
      if (last >= 0) {
        const _tmp$4 = last + 2 | 0;
        _tmp$3 = (_tmp$4 >>> 0 < spans.length ? spans[_tmp$4] : $oob()) === width;
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        const _tmp$4 = last + 3 | 0;
        const delta = Math.imul(_tmp$4 >>> 0 < spans.length ? spans[_tmp$4] : $oob(), cols) | 0;
        const prev = last >>> 0 < spans.length ? spans[last] : $oob();
        let _tmp$5;
        const _tmp$6 = last + 1 | 0;
        if (((_tmp$6 >>> 0 < spans.length ? spans[_tmp$6] : $oob()) + delta | 0) === start) {
          _tmp$5 = src === -1 && prev === -1 || prev >= 0 && (src === (prev + delta | 0) && (src / slots | 0) === (prev / slots | 0));
        } else {
          _tmp$5 = false;
        }
        if (_tmp$5) {
          const _index_2 = last + 3 | 0;
          if (_index_2 >>> 0 < spans.length) {
            spans[_index_2] = (_index_2 >>> 0 < spans.length ? spans[_index_2] : $oob()) + 1 | 0;
          } else {
            $oob();
          }
          continue;
        }
      }
      if (column >>> 0 < latest.length) {
        latest[column] = end;
      } else {
        $oob();
      }
      const _tmp$4 = end;
      if (_tmp$4 >>> 0 < spans.length) {
        spans[_tmp$4] = src;
      } else {
        $oob();
      }
      const _tmp$5 = end + 1 | 0;
      if (_tmp$5 >>> 0 < spans.length) {
        spans[_tmp$5] = start;
      } else {
        $oob();
      }
      const _tmp$6 = end + 2 | 0;
      if (_tmp$6 >>> 0 < spans.length) {
        spans[_tmp$6] = width;
      } else {
        $oob();
      }
      const _tmp$7 = end + 3 | 0;
      if (_tmp$7 >>> 0 < spans.length) {
        spans[_tmp$7] = 1;
      } else {
        $oob();
      }
      end = end + 4 | 0;
      continue;
    } else {
      break;
    }
  }
  return end;
}
function _M0FP25local10icon__grid6choose(cols, slots, old, next, first, sources, count, old_page, page, copy) {
  let _tmp = 0;
  while (true) {
    const pos = _tmp;
    if (pos < slots) {
      _L: {
        const _tmp$2 = (Math.imul(page, slots) | 0) + pos | 0;
        const key = _tmp$2 >>> 0 < next.length ? next[_tmp$2] : $oob();
        if (key === 0) {
          if (pos >>> 0 < sources.length) {
            sources[pos] = -2;
          } else {
            $oob();
          }
          break _L;
        }
        const fallback = key >>> 0 < first.length ? first[key] : $oob();
        if (!copy || (fallback >= count || (fallback >>> 0 < old.length ? old[fallback] : $oob()) !== key)) {
          if (pos >>> 0 < sources.length) {
            sources[pos] = -1;
          } else {
            $oob();
          }
          break _L;
        }
        if ((pos % cols | 0) > 0) {
          const _tmp$3 = pos - 1 | 0;
          const left = _tmp$3 >>> 0 < sources.length ? sources[_tmp$3] : $oob();
          let _tmp$4;
          if (left >= 0) {
            let _tmp$5;
            if ((left % cols | 0) < (cols - 1 | 0)) {
              const _tmp$6 = left + 1 | 0;
              _tmp$5 = (_tmp$6 >>> 0 < old.length ? old[_tmp$6] : $oob()) === key;
            } else {
              _tmp$5 = false;
            }
            _tmp$4 = _tmp$5;
          } else {
            _tmp$4 = false;
          }
          if (_tmp$4) {
            if (pos >>> 0 < sources.length) {
              sources[pos] = left + 1 | 0;
            } else {
              $oob();
            }
            break _L;
          }
        }
        if (pos >= cols) {
          const _tmp$3 = pos - cols | 0;
          const top = _tmp$3 >>> 0 < sources.length ? sources[_tmp$3] : $oob();
          let _tmp$4;
          if (top >= 0) {
            let _tmp$5;
            if ((top % slots | 0) < (slots - cols | 0)) {
              const _tmp$6 = top + cols | 0;
              _tmp$5 = (_tmp$6 >>> 0 < old.length ? old[_tmp$6] : $oob()) === key;
            } else {
              _tmp$5 = false;
            }
            _tmp$4 = _tmp$5;
          } else {
            _tmp$4 = false;
          }
          if (_tmp$4) {
            if (pos >>> 0 < sources.length) {
              sources[pos] = top + cols | 0;
            } else {
              $oob();
            }
            break _L;
          }
        }
        const same = (Math.imul(old_page, slots) | 0) + pos | 0;
        if (pos >>> 0 < sources.length) {
          sources[pos] = old_page >= 0 && (same >>> 0 < old.length ? old[same] : $oob()) === key ? same : fallback;
        } else {
          $oob();
        }
        break _L;
      }
      _tmp = pos + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FP25local10icon__grid15grid__migration(cols, slots, cell, old_count, prior, old, next, first, sources, latest, spans, reuse, out, staging_limit, step_limit, copy) {
  const count = Math.imul(old_count, slots) | 0;
  let _tmp = count - 1 | 0;
  while (true) {
    const i = _tmp;
    if (i >= 0) {
      const _tmp$2 = i >>> 0 < old.length ? old[i] : $oob();
      if (_tmp$2 >>> 0 < first.length) {
        first[_tmp$2] = i;
      } else {
        $oob();
      }
      _tmp = i - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let staging = 0;
  let copied = 0;
  let uploaded = 0;
  let cursor = 3;
  const _bind = prior.length;
  let _tmp$2 = 0;
  while (true) {
    const page = _tmp$2;
    if (page < _bind) {
      _L: {
        const prev = page >>> 0 < prior.length ? prior[page] : $oob();
        let same = prev >= 0;
        if (same) {
          let _tmp$3 = 0;
          while (true) {
            const i = _tmp$3;
            if (i < slots) {
              const _tmp$4 = (Math.imul(prev, slots) | 0) + i | 0;
              const _tmp$5 = _tmp$4 >>> 0 < old.length ? old[_tmp$4] : $oob();
              const _tmp$6 = (Math.imul(page, slots) | 0) + i | 0;
              if (_tmp$5 !== (_tmp$6 >>> 0 < next.length ? next[_tmp$6] : $oob())) {
                same = false;
                break;
              }
              _tmp$3 = i + 1 | 0;
              continue;
            } else {
              break;
            }
          }
        }
        if (same) {
          if (page >>> 0 < reuse.length) {
            reuse[page] = prev;
          } else {
            $oob();
          }
          break _L;
        }
        if (page >>> 0 < reuse.length) {
          reuse[page] = -1;
        } else {
          $oob();
        }
        staging = staging + (Math.imul(Math.imul(Math.imul(slots, cell) | 0, cell) | 0, 4) | 0) | 0;
        if (staging > staging_limit) {
          return -1;
        }
        _M0FP25local10icon__grid6choose(cols, slots, old, next, first, sources, count, prev, page, copy);
        const end = _M0FP25local10icon__grid5merge(cols, slots, sources, latest, spans);
        let _tmp$3 = 0;
        while (true) {
          const i = _tmp$3;
          if (i < end) {
            const src = i >>> 0 < spans.length ? spans[i] : $oob();
            const _tmp$4 = i + 2 | 0;
            const w = Math.imul(_tmp$4 >>> 0 < spans.length ? spans[_tmp$4] : $oob(), cell) | 0;
            const _tmp$5 = i + 3 | 0;
            const h = Math.imul(_tmp$5 >>> 0 < spans.length ? spans[_tmp$5] : $oob(), cell) | 0;
            if (src < 0) {
              uploaded = uploaded + (Math.imul(Math.imul(w, h) | 0, 4) | 0) | 0;
            } else {
              copied = copied + (Math.imul(Math.imul(w, h) | 0, 4) | 0) | 0;
            }
            const _tmp$6 = cursor;
            const _tmp$7 = i + 1 | 0;
            cursor = _M0FP25local10icon__grid4emit(cols, slots, cell, out, _tmp$6, page, src, _tmp$7 >>> 0 < spans.length ? spans[_tmp$7] : $oob(), w, h, step_limit / 4 | 0);
            if (cursor < 0) {
              return -1;
            }
            _tmp$3 = i + 4 | 0;
            continue;
          } else {
            break;
          }
        }
        break _L;
      }
      _tmp$2 = page + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (0 >>> 0 < out.length) {
    out[0] = staging;
  } else {
    $oob();
  }
  if (1 >>> 0 < out.length) {
    out[1] = copied;
  } else {
    $oob();
  }
  if (2 >>> 0 < out.length) {
    out[2] = uploaded;
  } else {
    $oob();
  }
  return cursor;
}
export { _M0FP25local10icon__grid15grid__migration as grid_migration }
