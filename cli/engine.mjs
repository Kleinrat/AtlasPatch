var $reinterpret_view = new DataView(new ArrayBuffer(8));
function $i64_reinterpret_f64(a) {
  $reinterpret_view.setBigUint64(0, BigInt.asUintN(64, a), false);
  return $reinterpret_view.getFloat64(0, false);
}
function _M0TPC28internal7strconv9FloatInfo(param0, param1, param2) {
  this.mantissa_bits = param0;
  this.exponent_bits = param1;
  this.bias = param2;
}
function _M0DTPC14json4Json4Null() {}
_M0DTPC14json4Json4Null.prototype.$tag = 0;
var _M0DTPC14json4Json4Null__ = new _M0DTPC14json4Json4Null();
function _M0DTPC14json4Json4True() {}
_M0DTPC14json4Json4True.prototype.$tag = 1;
var _M0DTPC14json4Json4True__ = new _M0DTPC14json4Json4True();
function _M0DTPC14json4Json5False() {}
_M0DTPC14json4Json5False.prototype.$tag = 2;
var _M0DTPC14json4Json5False__ = new _M0DTPC14json4Json5False();
function _M0DTPC14json4Json6Number(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json4Json6Number.prototype.$tag = 3;
function _M0DTPC14json4Json6String(param0) {
  this._0 = param0;
}
_M0DTPC14json4Json6String.prototype.$tag = 4;
function _M0DTPC14json4Json5Array(param0) {
  this._0 = param0;
}
_M0DTPC14json4Json5Array.prototype.$tag = 5;
function _M0DTPC14json4Json6Object(param0) {
  this._0 = param0;
}
_M0DTPC14json4Json6Object.prototype.$tag = 6;
function _M0TPC111sorted__map13OrderedPrefix(param0, param1) {
  this.length = param0;
  this.ascending = param1;
}
function _M0DTPB6ResultGusE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGusE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGusE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGusE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok.prototype.$tag = 1;
function _M0TPC16string10StringView(param0, param1, param2) {
  this.str = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE2Ok.prototype.$tag = 1;
function $oob() {
  throw new Error("Index out of bounds");
}
class $PanicError extends Error {}
function $panic(message) {
  throw new $PanicError(message);
}
function _M0TPB13StringBuilder(param0) {
  this.val = param0;
}
function $compare_int(a, b) {
  return (a >= b) - (a <= b);
}
function $compare_int64(a, b) {
  const c = BigInt.asIntN(64, a);
  const d = BigInt.asIntN(64, b);
  if (c < d) return -1;
  if (c > d) return 1;
  return 0;
}
var _M0FPB12random__seed = () => {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj != null && typeof cryptoObj.getRandomValues === "function") {
    try {
      const array = new Uint32Array(1);
      cryptoObj.getRandomValues(array);
      return array[0] | 0; // Convert to signed 32
    } catch (_) {
      // The host refuses Web Crypto here, e.g. Workers at module load
    }
  }
  return Math.floor(Math.random() * 0x100000000) | 0; // Fallback to Math.random
};
function _M0TPB6Hasher(param0) {
  this.acc = param0;
}
var _M0FPB19int__to__string__js = (x, radix) => {
  return x.toString(radix);
};
var _M0FPB21int64__to__string__js = (num, radix) => BigInt.asIntN(64, num).toString(radix);
function _M0DTPC16result6ResultGsRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGsRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure.prototype.$tag = 7;
function _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar.prototype.$tag = 6;
function _M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof() {}
_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof.prototype.$tag = 5;
var _M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__ = new _M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof();
function _M0DTPC15error5Error54moonbitlang_2fcore_2fjson_2eParseError_2eInvalidNumber(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC15error5Error54moonbitlang_2fcore_2fjson_2eParseError_2eInvalidNumber.prototype.$tag = 4;
function _M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eInvalidIdentEscape(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eInvalidIdentEscape.prototype.$tag = 3;
function _M0DTPC15error5Error53moonbitlang_2fcore_2fjson_2eParseError_2eDuplicateKey(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC15error5Error53moonbitlang_2fcore_2fjson_2eParseError_2eDuplicateKey.prototype.$tag = 2;
function _M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eDepthLimitExceeded() {}
_M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eDepthLimitExceeded.prototype.$tag = 1;
function _M0DTPC15error5Error61moonbitlang_2fcore_2fjson_2eJsonDecodeError_2eJsonDecodeError(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error61moonbitlang_2fcore_2fjson_2eJsonDecodeError_2eJsonDecodeError.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPB7FailureE2Ok.prototype.$tag = 1;
function _M0TPB4IterGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1) {
  this.f = param0;
  this.size_hint = param1;
}
function _M0TPB4IterGcE(param0, param1) {
  this.f = param0;
  this.size_hint = param1;
}
function $make_array_len_and_init(a, b) {
  const arr = new Array(a);
  arr.fill(b);
  return arr;
}
function _M0TPB9ArrayViewGkE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function $makebytes(a, b) {
  const arr = new Uint8Array(a);
  if (b !== 0) {
    arr.fill(b);
  }
  return arr;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB8MutLocalGiE(param0) {
  this.val = param0;
}
function _M0TPB5ArrayGlE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGiE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGbE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB3MapGiiE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGsRPC14json4JsonE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGibE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGsbE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGliE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB5EntryGiiE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRPC14json4JsonE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGssE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGibE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsbE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGliE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB8MutLocalGORPB5EntryGsRPC14json4JsonEE(param0) {
  this.val = param0;
}
function _M0TPB8MutLocalGORPB5EntryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEEE(param0) {
  this.val = param0;
}
function _M0TPB12MutArrayViewGlE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB12MutArrayViewGiE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB12MutArrayViewGUiiiiEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB12MutArrayViewGUiliEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB12MutArrayViewGRP48Kleinrat10atlaspatch3src5atlas4RectE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGlE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPC16result6ResultGUiRPC16string10StringViewbERPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGUiRPC16string10StringViewbERPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGUiRPC16string10StringViewbERPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGUiRPC16string10StringViewbERPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGlRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGlRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGlRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGlRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGiRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGiRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGdRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGdRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok.prototype.$tag = 1;
function _M0TPC28internal7strconv6Number(param0, param1, param2, param3) {
  this.exponent = param0;
  this.mantissa = param1;
  this.negative = param2;
  this.many_digits = param3;
}
function _M0DTPC16result6ResultGdRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPC15error5ErrorE2Ok.prototype.$tag = 1;
function $i64_clz(a) {
  a = BigInt.asUintN(64, a);
  if (a === 0n) return 64;
  const hi = Number(a >> 32n);
  if (hi !== 0) {
    return Math.clz32(hi);
  }
  return 32 + Math.clz32(Number(a & 0xffffffffn));
}
function _M0DTPC16result6ResultGlRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGlRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGlRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGlRPC15error5ErrorE2Ok.prototype.$tag = 1;
function _M0TPC28internal7strconv12EiselProduct(param0, param1) {
  this.lo = param0;
  this.hi = param1;
}
function _M0TPC28internal7strconv7Decimal(param0, param1, param2, param3, param4, param5) {
  this.digits = param0;
  this.digits_num = param1;
  this.decimal_point = param2;
  this.negative = param3;
  this.truncated = param4;
  this.overflowed = param5;
}
function _M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE2Ok.prototype.$tag = 1;
function $f64_convert_i64_u(a) {
  return Number(a);
}
function _M0DTPC16option6OptionGdE4None() {}
_M0DTPC16option6OptionGdE4None.prototype.$tag = 0;
var _M0DTPC16option6OptionGdE4None__ = new _M0DTPC16option6OptionGdE4None();
function _M0DTPC16option6OptionGdE4Some(param0) {
  this._0 = param0;
}
_M0DTPC16option6OptionGdE4Some.prototype.$tag = 1;
function _M0TPC14json8Position(param0, param1) {
  this.line = param0;
  this.column = param1;
}
function _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGiRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC14json13DecodeContext4Root() {}
_M0DTPC14json13DecodeContext4Root.prototype.$tag = 0;
var _M0DTPC14json13DecodeContext4Root__ = new _M0DTPC14json13DecodeContext4Root();
function _M0DTPC14json13DecodeContext3Key(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json13DecodeContext3Key.prototype.$tag = 1;
function _M0DTPC14json13DecodeContext5Index(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json13DecodeContext5Index.prototype.$tag = 2;
function _M0DTPC16result6ResultGlRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGlRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGlRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGlRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGiRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGiRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGuRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function $f64_convert_i64(a) {
  return Number(BigInt.asIntN(64, a));
}
function _M0TPC14json11LexedNumber(param0, param1) {
  this.repr = param0;
  this.value = param1;
}
function _M0TPC14json14JsonNumberScan(param0, param1, param2, param3, param4) {
  this.negative = param0;
  this.is_integer = param1;
  this.mantissa = param2;
  this.exponent = param3;
  this.many_digits = param4;
}
function _M0TPC14json12ParseContext(param0, param1, param2, param3, param4) {
  this.offset = param0;
  this.input = param1;
  this.end_offset = param2;
  this.reject_duplicate_keys = param3;
  this.preserve_number_repr = param4;
}
function _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0TPB9ArrayViewGUsRPC14json4JsonEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGRPC14json4JsonE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPC14json11ParserStack9Outermost() {}
_M0DTPC14json11ParserStack9Outermost.prototype.$tag = 0;
var _M0DTPC14json11ParserStack9Outermost__ = new _M0DTPC14json11ParserStack9Outermost();
function _M0DTPC14json11ParserStack11InsideArray(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json11ParserStack11InsideArray.prototype.$tag = 1;
function _M0DTPC14json11ParserStack12InsideObject(param0, param1, param2) {
  this._0 = param0;
  this._1 = param1;
  this._2 = param2;
}
_M0DTPC14json11ParserStack12InsideObject.prototype.$tag = 2;
function _M0TPB5ArrayGsE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRPC14json10WriteFrameE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPC14json10WriteFrame5Array(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json10WriteFrame5Array.prototype.$tag = 0;
function _M0DTPC14json10WriteFrame6Object(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json10WriteFrame6Object.prototype.$tag = 1;
function _M0DTPC16result6ResultGsRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGsRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteERPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteERPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteERPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteERPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementERPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementERPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementERPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementERPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas7TileRunERPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas7TileRunERPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas7TileRunERPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas7TileRunERPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateERPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateERPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateERPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateERPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TPB9ArrayViewGUssEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPC16result6ResultGRPB3MapGssERPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB3MapGssERPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPB3MapGssERPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB3MapGssERPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TPC111sorted__map4NodeGiiE(param0, param1, param2, param3, param4) {
  this.key = param0;
  this.value = param1;
  this.left = param2;
  this.right = param3;
  this.height = param4;
}
function _M0TPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1, param2, param3, param4) {
  this.key = param0;
  this.value = param1;
  this.left = param2;
  this.right = param3;
  this.height = param4;
}
function _M0TPB9ArrayViewGUiiEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPC111sorted__map9SortedMapGiiE(param0, param1) {
  this.root = param0;
  this.size = param1;
}
function _M0TPB9ArrayViewGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPC111sorted__map9SortedMapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1) {
  this.root = param0;
  this.size = param1;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src5atlas6Sprite(param0, param1, param2) {
  this.id = param0;
  this.w = param1;
  this.h = param2;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(param0, param1, param2, param3, param4, param5) {
  this.id = param0;
  this.page = param1;
  this.x = param2;
  this.y = param3;
  this.w = param4;
  this.h = param5;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src5atlas7TileRun(param0, param1, param2) {
  this.row = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(param0, param1, param2, param3) {
  this.width = param0;
  this.height = param1;
  this.pages = param2;
  this.placements = param3;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src5atlas15UpdateCandidate(param0, param1, param2, param3, param4) {
  this.id = param0;
  this.pages = param1;
  this.anchor_moves = param2;
  this.moved_area = param3;
  this.transfer_bytes = param4;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(param0, param1, param2, param3) {
  this.x = param0;
  this.y = param1;
  this.w = param2;
  this.h = param3;
}
function _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB9ArrayViewGUsbEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB8MutLocalGRPB5ArrayGiEE(param0) {
  this.val = param0;
}
function _M0TPB8MutLocalGlE(param0) {
  this.val = param0;
}
function _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB9ArrayViewGUUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas13LayoutVariant(param0, param1, param2, param3) {
  this.strategy = param0;
  this.layout = param1;
  this.anchor_moves = param2;
  this.moved_area = param3;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas11PatchRegion(param0, param1, param2, param3) {
  this.x = param0;
  this.y = param1;
  this.w = param2;
  this.h = param3;
}
function _M0TPB5ArrayGRPB5ArrayGiEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRPB5ArrayGlEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(param0, param1, param2, param3) {
  this.regions = param0;
  this.dirty_regions = param1;
  this.bytes = param2;
  this.full_bytes = param3;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas11SearchStats(param0, param1, param2, param3, param4, param5) {
  this.trials = param0;
  this.nodes = param1;
  this.node_limit_hit = param2;
  this.region_limit_hit = param3;
  this.cover_nodes = param4;
  this.cover_limit_hit = param5;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas10PackReport(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12, param13) {
  this.layout = param0;
  this.stable_pages = param1;
  this.page_lower_bound = param2;
  this.anchor_moves = param3;
  this.moved_area = param4;
  this.optimal = param5;
  this.proof = param6;
  this.strategy = param7;
  this.trials = param8;
  this.search_nodes = param9;
  this.node_limit_hit = param10;
  this.region_limit_hit = param11;
  this.cover_nodes = param12;
  this.cover_limit_hit = param13;
}
function _M0TPB5ArrayGUiliEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGUiiEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGUiiiiEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB9ArrayViewGUibEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB8MutLocalGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(param0) {
  this.val = param0;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas10CoverStrip(param0, param1, param2) {
  this.x = param0;
  this.level = param1;
  this.ceiling = param2;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB9ArrayViewGUiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB8MutLocalGbE(param0) {
  this.val = param0;
}
function _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas6SpriteEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB8MutLocalGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(param0) {
  this.val = param0;
}
function _M0TPB8MutLocalGsE(param0) {
  this.val = param0;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas15PlacementChange(param0, param1, param2, param3, param4) {
  this.id = param0;
  this.before = param1;
  this.after = param2;
  this.moved = param3;
  this.resized = param4;
}
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffsE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffsE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffsE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffsE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src5atlas10LayoutDiff(param0, param1, param2, param3, param4) {
  this.retained = param0;
  this.added = param1;
  this.removed = param2;
  this.moved = param3;
  this.resized = param4;
}
function _M0TPB9ArrayViewGUliEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRPB3MapGliEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP48Kleinrat10atlaspatch3src5atlas14UpdateDecision(param0, param1, param2, param3) {
  this.selected = param0;
  this.frontier = param1;
  this.feasible = param2;
  this.rule = param3;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src6bridge14RegionsRequest(param0, param1, param2, param3) {
  this.width = param0;
  this.height = param1;
  this.tile = param2;
  this.runs = param3;
}
function _M0DTPC16option6OptionGORPB3MapGssEE4None() {}
_M0DTPC16option6OptionGORPB3MapGssEE4None.prototype.$tag = 0;
var _M0DTPC16option6OptionGORPB3MapGssEE4None__ = new _M0DTPC16option6OptionGORPB3MapGssEE4None();
function _M0DTPC16option6OptionGORPB3MapGssEE4Some(param0) {
  this._0 = param0;
}
_M0DTPC16option6OptionGORPB3MapGssEE4Some.prototype.$tag = 1;
function _M0DTPC16option6OptionGOiE4None() {}
_M0DTPC16option6OptionGOiE4None.prototype.$tag = 0;
var _M0DTPC16option6OptionGOiE4None__ = new _M0DTPC16option6OptionGOiE4None();
function _M0DTPC16option6OptionGOiE4Some(param0) {
  this._0 = param0;
}
_M0DTPC16option6OptionGOiE4Some.prototype.$tag = 1;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src6bridge14VariantRequest(param0, param1, param2, param3, param4) {
  this.before = param0;
  this.after = param1;
  this.extra_moves = param2;
  this.before_keys = param3;
  this.target_keys = param4;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src6bridge14CompareRequest(param0, param1) {
  this.before = param0;
  this.after = param1;
}
function _M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4None() {}
_M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4None.prototype.$tag = 0;
var _M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4None__ = new _M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4None();
function _M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4Some(param0) {
  this._0 = param0;
}
_M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4Some.prototype.$tag = 1;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src6bridge7Request(param0, param1, param2, param3, param4) {
  this.width = param0;
  this.height = param1;
  this.sprites = param2;
  this.previous = param3;
  this.move_budget = param4;
}
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src6bridge13UploadRequest(param0, param1, param2, param3, param4, param5) {
  this.width = param0;
  this.height = param1;
  this.tile = param2;
  this.runs = param3;
  this.call_cost = param4;
  this.max_calls = param5;
}
function _M0DTPC16option6OptionGOlE4None() {}
_M0DTPC16option6OptionGOlE4None.prototype.$tag = 0;
var _M0DTPC16option6OptionGOlE4None__ = new _M0DTPC16option6OptionGOlE4None();
function _M0DTPC16option6OptionGOlE4Some(param0) {
  this._0 = param0;
}
_M0DTPC16option6OptionGOlE4Some.prototype.$tag = 1;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE2Ok.prototype.$tag = 1;
function _M0TP48Kleinrat10atlaspatch3src6bridge15DecisionRequest(param0, param1, param2, param3, param4, param5) {
  this.strategy = param0;
  this.candidates = param1;
  this.max_pages = param2;
  this.max_anchor_moves = param3;
  this.max_moved_area = param4;
  this.max_transfer_bytes = param5;
}
function _M0DTPC16result6ResultGuRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC15error5ErrorE2Ok.prototype.$tag = 1;
var _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow = { method_0: _M0IP016_24default__implPB4Show6outputGsE, method_1: _M0IPC16string6StringPB4Show10to__string };
var _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger = { method_0: _M0IPB13StringBuilderPB6Logger13write__string, method_1: _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE, method_2: _M0IPB13StringBuilderPB6Logger11write__view, method_3: _M0IPB13StringBuilderPB6Logger11write__char, method_4: _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE, method_5: _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE };
var _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow = { method_0: _M0IP016_24default__implPB4Show6outputGiE, method_1: _M0IPC13int3IntPB4Show10to__string };
function _M0FP15Error10to__string(_e) {
  const _f = _M0FP15Error10_2amethods[_e.$tag]._1;
  return _f(_e);
}
var _M0FP15Error13_2amethods__0 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json15JsonDecodeErrorE };
var _M0FP15Error13_2amethods__1 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE };
var _M0FP15Error13_2amethods__2 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE };
var _M0FP15Error13_2amethods__3 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE };
var _M0FP15Error13_2amethods__4 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE };
var _M0FP15Error13_2amethods__5 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE };
var _M0FP15Error13_2amethods__6 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE };
var _M0FP15Error13_2amethods__7 = { _0: "", _1: _M0IP016_24default__implPB4Show10to__stringGRPB7FailureE };
var _M0FP15Error10_2amethods = [_M0FP15Error13_2amethods__0, _M0FP15Error13_2amethods__1, _M0FP15Error13_2amethods__2, _M0FP15Error13_2amethods__3, _M0FP15Error13_2amethods__4, _M0FP15Error13_2amethods__5, _M0FP15Error13_2amethods__6, _M0FP15Error13_2amethods__7];
var _M0FPB18double__max__value = $i64_reinterpret_f64(9218868437227405311n);
var _M0FPB18double__min__value = $i64_reinterpret_f64(18442240474082181119n);
var _M0MPB4Iter4nextN6constrS797GUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE = 0;
var _M0MPB4Iter4nextN6constrS798GUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE = 0;
var _M0MPB4Iter4nextN6constrS813GcE = 0;
var _M0MPB4Iter4nextN6constrS814GcE = 0;
var _M0MPB4Iter4IterN6constrS839GUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE = 0;
var _M0MPB4Iter4IterN6constrS851GcE = 0;
var _M0FPC16double14not__a__number = $i64_reinterpret_f64(9221120237041090561n);
var _M0FPC16double8infinity = $i64_reinterpret_f64(9218868437227405312n);
var _M0FPC16double13neg__infinity = $i64_reinterpret_f64(18442240474082181120n);
var _M0FPC28internal7strconv14base__err__str = "invalid base";
var _M0FPC28internal7strconv15range__err__str = "value out of range";
var _M0FPC28internal7strconv16syntax__err__str = "invalid syntax";
var _M0FPC28internal7strconv17min__19digit__int = 1000000000000000000n;
var _M0FPC28internal7strconv27eisel__lemire__pow10__table = [18054884314459144840n, 1671618768450675795n, 11284302696536965525n, 1044761730281672372n, 14105378370671206906n, 5917638181279478369n, 17631722963339008632n, 16620419763454123769n, 11019826852086880395n, 10387762352158827356n, 13774783565108600494n, 8373016921771146291n, 17218479456385750618n, 1242899115359157055n, 10761549660241094136n, 5388497965526861063n, 13451937075301367670n, 6735622456908576329n, 16814921344126709587n, 17642900107990496220n, 10509325840079193492n, 8720969558280366185n, 13136657300098991865n, 10901211947850457732n, 16420821625123739831n, 18238200953240460069n, 10263013515702337394n, 18316404623416369399n, 12828766894627921743n, 13672133742415685941n, 16035958618284902179n, 12478481159592219522n, 10022474136428063862n, 5493207715531443249n, 12528092670535079827n, 16089881681269079869n, 15660115838168849784n, 15500666083158961933n, 9787572398855531115n, 9687916301974351208n, 12234465498569413894n, 7498209359040551106n, 15293081873211767368n, 149389661945913074n, 9558176170757354605n, 93368538716195671n, 11947720213446693256n, 4728396691822632493n, 14934650266808366570n, 5910495864778290617n, 9334156416755229106n, 8305745933913819539n, 11667695520944036383n, 1158810380537498616n, 14584619401180045478n, 15283571030954036982n, 18230774251475056848n, 9881091751837770420n, 11394233907171910530n, 6175682344898606512n, 14242792383964888162n, 16942974967978033949n, 17803490479956110203n, 11955346673117766628n, 11127181549972568877n, 5166248661484910190n, 13908976937465711096n, 11069496845283525642n, 17386221171832138870n, 13836871056604407053n, 10866388232395086794n, 4036358391950366504n, 13582985290493858492n, 14268820026792733938n, 16978731613117323115n, 17836025033490917422n, 10611707258198326947n, 8841672636718129437n, 13264634072747908684n, 6440404777470273892n, 16580792590934885855n, 8050505971837842365n, 10362995369334303659n, 11949095260039733334n, 12953744211667879574n, 10324683056622278764n, 16192180264584849468n, 3682481783923072647n, 10120112665365530917n, 11524923151806696212n, 12650140831706913647n, 571095884476206553n, 15812676039633642058n, 14548927910877421904n, 9882922524771026286n, 13704765962725776594n, 12353653155963782858n, 7907585416552444934n, 15442066444954728573n, 661109733835780360n, 9651291528096705358n, 2719036592861056677n, 12064114410120881697n, 12622167777931096654n, 15080143012651102122n, 1942651667131707105n, 9425089382906938826n, 5825843310384704845n, 11781361728633673532n, 16505676174835656864n, 14726702160792091916n, 2185351144835019464n, 18408377700990114895n, 2731688931043774330n, 11505236063118821809n, 8624834609543440812n, 14381545078898527261n, 15392729280356688919n, 17976931348623159077n, 5405853545163697437n, 11235582092889474423n, 5684501474941004850n, 14044477616111843029n, 2493940825248868159n, 17555597020139803786n, 7729112049988473103n, 10972248137587377366n, 9442381049670183593n, 13715310171984221708n, 2579604275232953683n, 17144137714980277135n, 3224505344041192104n, 10715086071862673209n, 8932844867666826921n, 13393857589828341511n, 15777742103010921555n, 16742321987285426889n, 15110491610336264040n, 10463951242053391806n, 2526528228819083169n, 13079939052566739757n, 12381532322878629770n, 16349923815708424697n, 1641857348316123500n, 10218702384817765435n, 12555375888766046947n, 12773377981022206794n, 11082533842530170780n, 15966722476277758493n, 4629795266307937667n, 9979201547673599058n, 5199465050656154994n, 12474001934591998822n, 15722703350174969551n, 15592502418239998528n, 10430007150863936130n, 9745314011399999080n, 6518754469289960081n, 12181642514249998850n, 8148443086612450102n, 15227053142812498563n, 962181821410786819n, 9516908214257811601n, 16742264702877599426n, 11896135267822264502n, 7092772823314835570n, 14870169084777830627n, 18089338065998320271n, 9293855677986144142n, 8999993282035256217n, 11617319597482680178n, 2026619565689294464n, 14521649496853350222n, 11756646493966393888n, 18152061871066687778n, 5472436080603216552n, 11345038669416679861n, 8031958568804398249n, 14181298336770849826n, 14651634229432885715n, 17726622920963562283n, 9091170749936331336n, 11079139325602226427n, 3376138709496513133n, 13848924157002783033n, 18055231442152805128n, 17311155196253478792n, 8733981247408842698n, 10819471997658424245n, 5458738279630526686n, 13524339997073030306n, 11435108867965546262n, 16905424996341287883n, 5070514048102157020n, 10565890622713304927n, 863228270850154185n, 13207363278391631158n, 14914093393844856443n, 16509204097989538948n, 9419244705451294746n, 10318252561243461842n, 15110399977761835024n, 12897815701554327303n, 9664627935347517973n, 16122269626942909129n, 7469098900757009562n, 10076418516839318205n, 16197401859041600736n, 12595523146049147757n, 6411694268519837208n, 15744403932561434696n, 12626303854077184414n, 9840252457850896685n, 7891439908798240259n, 12300315572313620856n, 14475985904425188227n, 15375394465392026070n, 18094982380531485284n, 9609621540870016294n, 6697677969404790399n, 12012026926087520367n, 17595469498610763806n, 15015033657609400459n, 17382650854836066854n, 9384396036005875287n, 8558313775058847832n, 11730495045007344109n, 6086206200396171886n, 14663118806259180136n, 12219443768922602761n, 18328898507823975170n, 15274304711153253452n, 11455561567389984481n, 14158126462898171311n, 14319451959237480602n, 3862600023340550427n, 17899314949046850752n, 14051622066030463842n, 11187071843154281720n, 8782263791269039901n, 13983839803942852150n, 10977829739086299876n, 17479799754928565188n, 4498915137003099037n, 10924874846830353242n, 12035193997481712706n, 13656093558537941553n, 5820620459997365075n, 17070116948172426941n, 11887461593424094248n, 10668823092607766838n, 9735506505103752857n, 13336028865759708548n, 2946011094524915263n, 16670036082199635685n, 3682513868156144079n, 10418772551374772303n, 4607414176811284001n, 13023465689218465379n, 1147581702586717097n, 16279332111523081723n, 15269535183515560084n, 10174582569701926077n, 7237616480483531100n, 12718228212127407596n, 13658706619031801779n, 15897785265159259495n, 17073383273789752224n, 9936115790724537184n, 17588393573759676996n, 12420144738405671481n, 3538747893490044629n, 15525180923007089351n, 9035120885289943691n, 9703238076879430844n, 12564479580947296663n, 12129047596099288555n, 15705599476184120828n, 15161309495124110694n, 15020313326802763131n, 9475818434452569184n, 4776009810824339053n, 11844773043065711480n, 5970012263530423816n, 14805966303832139350n, 7462515329413029771n, 9253728939895087094n, 52386062455755702n, 11567161174868858867n, 9288854614924470436n, 14458951468586073584n, 6999382250228200141n, 18073689335732591980n, 8749227812785250177n, 11296055834832869987n, 14691639419845557168n, 14120069793541087484n, 13752863256379558556n, 17650087241926359355n, 17191079070474448196n, 11031304526203974597n, 8438581409832836170n, 13789130657754968246n, 15159912780718433117n, 17236413322193710308n, 9726518939043265588n, 10772758326371068942n, 15302446373756816800n, 13465947907963836178n, 9904685930341245193n, 16832434884954795223n, 3157485376071780683n, 10520271803096747014n, 8890957387685944783n, 13150339753870933768n, 1890324697752655170n, 16437924692338667210n, 2362905872190818963n, 10273702932711667006n, 6088502188546649756n, 12842128665889583757n, 16833999772538088003n, 16052660832361979697n, 7207441660390446292n, 10032913020226237310n, 16033866083812498692n, 12541141275282796638n, 10818960567910847557n, 15676426594103495798n, 4300328673033783639n, 9797766621314684873n, 16522763475928278486n, 12247208276643356092n, 6818396289628184396n, 15309010345804195115n, 8522995362035230495n, 9568131466127621947n, 3021029092058325107n, 11960164332659527433n, 17611344420355070096n, 14950205415824409292n, 8179122470161673908n, 9343878384890255807n, 14335323580705822000n, 11679847981112819759n, 13307468457454889596n, 14599809976391024699n, 12022649553391224092n, 18249762470488780874n, 10416625923311642211n, 11406101544055488046n, 11122077220497164286n, 14257626930069360058n, 4679224488766679549n, 17822033662586700072n, 15072402647813125244n, 11138771039116687545n, 9420251654883203278n, 13923463798895859431n, 16387000587031392001n, 17404329748619824289n, 15872064715361852097n, 10877706092887390181n, 3002511419460075705n, 13597132616109237726n, 8364825292752482535n, 16996415770136547158n, 1232659579085827361n, 10622759856335341973n, 14605470292210805812n, 13278449820419177467n, 4421779809981343554n, 16598062275523971834n, 915538744049291538n, 10373788922202482396n, 5183897733458195115n, 12967236152753102995n, 6479872166822743894n, 16209045190941378744n, 3488154190101041964n, 10130653244338361715n, 2180096368813151227n, 12663316555422952143n, 16560178516298602746n, 15829145694278690179n, 16088537126945865529n, 9893216058924181362n, 7749492695127472003n, 12366520073655226703n, 463493832054564196n, 15458150092069033378n, 14414425345350368957n, 9661343807543145861n, 13620701859271368502n, 12076679759428932327n, 3190819268807046916n, 15095849699286165408n, 17823582141290972357n, 9434906062053853380n, 11139738838306857723n, 11793632577567316725n, 13924673547883572154n, 14742040721959145907n, 3570783879572301480n, 18427550902448932383n, 18298537904747540562n, 11517219314030582739n, 18354115218108294707n, 14396524142538228424n, 18330958004207980480n, 17995655178172785531n, 4466953431550423984n, 11247284486357990957n, 486002885505321038n, 14059105607947488696n, 5219189625309039202n, 17573882009934360870n, 6523987031636299002n, 10983676256208975543n, 17912549950054850588n, 13729595320261219429n, 17779001419141175331n, 17161994150326524287n, 8388693718644305452n, 10726246343954077679n, 12160462601793772764n, 13407807929942597099n, 10588892233814828051n, 16759759912428246374n, 8624429273841147159n, 10474849945267653984n, 778582277723329070n, 13093562431584567480n, 973227847154161338n, 16366953039480709350n, 1216534808942701673n, 10229345649675443343n, 14595392310871352257n, 12786682062094304179n, 13632554370161802418n, 15983352577617880224n, 12429006944274865118n, 9989595361011175140n, 7768129340171790699n, 12486994201263968925n, 9710161675214738374n, 15608742751579961156n, 16749388112445810871n, 9755464219737475723n, 1244995533423855986n, 12194330274671844653n, 15391302472061983695n, 15242912843339805817n, 5404070034795315907n, 9526820527087378635n, 14906758817815542202n, 11908525658859223294n, 14021762503842039848n, 14885657073574029118n, 8303831092947774002n, 9303535670983768199n, 578208414664970847n, 11629419588729710248n, 14557818573613377271n, 14536774485912137810n, 18197273217016721589n, 18170968107390172263n, 13523219484416126178n, 11356855067118857664n, 15369541205401160717n, 14196068833898572081n, 765182433041899281n, 17745086042373215101n, 5568164059729762005n, 11090678776483259438n, 5785945546544795205n, 13863348470604074297n, 16455803970035769814n, 17329185588255092872n, 6734696907262548556n, 10830740992659433045n, 4209185567039092847n, 13538426240824291306n, 9873167977226253963n, 16923032801030364133n, 3118087934678041646n, 10576895500643977583n, 4254647968387469981n, 13221119375804971979n, 706623942056949572n, 16526399219756214973n, 14718337982853350677n, 10328999512347634358n, 11504804248497038125n, 12911249390434542948n, 5157633273766521849n, 16139061738043178685n, 6447041592208152311n, 10086913586276986678n, 6335244004343789146n, 12608641982846233347n, 17142427042284512241n, 15760802478557791684n, 16816347784428252397n, 9850501549098619803n, 1286845328412881940n, 12313126936373274753n, 15443614715798266137n, 15391408670466593442n, 5469460339465668959n, 9619630419041620901n, 8030098730593431003n, 12024538023802026126n, 14649309431669176658n, 15030672529752532658n, 9088264752731695015n, 9394170331095332911n, 10291851488884697288n, 11742712913869166139n, 8253128342678483706n, 14678391142336457674n, 5704724409920716729n, 18347988927920572092n, 16354277549255671720n, 11467493079950357558n, 998051431430019017n, 14334366349937946947n, 10470936326142299579n, 17917957937422433684n, 8476984389250486570n, 11198723710889021052n, 14521487280136329914n, 13998404638611276315n, 18151859100170412392n, 17498005798264095394n, 18078137856785627587n, 10936253623915059621n, 15910522178918405146n, 13670317029893824527n, 6053094668365842720n, 17087896287367280659n, 2954682317029915496n, 10679935179604550411n, 17987577512639554849n, 13349918974505688014n, 17872785872372055657n, 16687398718132110018n, 13117610303610293764n, 10429624198832568761n, 12810192458183821506n, 13037030248540710952n, 2177682517447613171n, 16296287810675888690n, 2722103146809516464n, 10185179881672430431n, 6313000485183335694n, 12731474852090538039n, 3279564588051781713n, 15914343565113172548n, 17934513790346890853n, 9946464728195732843n, 1985699082112030975n, 12433080910244666053n, 16317181907922202431n, 15541351137805832567n, 6561419329620589327n, 9713344461128645354n, 11018416108653950185n, 12141680576410806693n, 4549648098962661924n, 15177100720513508366n, 10298746142130715309n, 9485687950320942729n, 1825030320404309164n, 11857109937901178411n, 6892973918932774359n, 14821387422376473014n, 4004531380238580045n, 9263367138985295633n, 16337890167931276240n, 11579208923731619542n, 6587304654631931588n, 14474011154664524427n, 17457502855144690293n, 18092513943330655534n, 17210192550503474962n, 11307821214581659709n, 6144684325637283947n, 14134776518227074636n, 12292541425473992838n, 17668470647783843295n, 15365676781842491048n, 11042794154864902059n, 16521077016292638761n, 13803492693581127574n, 16039660251938410547n, 17254365866976409468n, 10826203278068237376n, 10783978666860255917n, 15989749085647424168n, 13479973333575319897n, 6152128301777116498n, 16849966666969149871n, 12301846395648783526n, 10531229166855718669n, 14606183024921571560n, 13164036458569648337n, 4422670725869800738n, 16455045573212060421n, 10140024425764638826n, 10284403483257537763n, 8643358275316593218n, 12855504354071922204n, 6192511825718353619n, 16069380442589902755n, 7740639782147942024n, 10043362776618689222n, 2532056854628769813n, 12554203470773361527n, 12388443105140738074n, 15692754338466701909n, 10873867862998534689n, 9807971461541688693n, 9102010423587778132n, 12259964326927110866n, 15989199047912110569n, 15324955408658888583n, 10763126773035362404n, 9578097130411805364n, 13644483260788183358n, 11972621413014756705n, 17055604075985229198n, 14965776766268445882n, 7484447039699372786n, 9353610478917778676n, 9289465418239495895n, 11692013098647223345n, 11611831772799369869n, 14615016373309029182n, 679731660717048624n, 18268770466636286477n, 10073036612751086588n, 11417981541647679048n, 8601490892183123069n, 14272476927059598810n, 10751863615228903837n, 17840596158824498513n, 4216457482181353988n, 11150372599265311570n, 14164500972431816002n, 13937965749081639463n, 8482254178684994195n, 17422457186352049329n, 5991131704928854840n, 10889035741470030830n, 15273672361649004035n, 13611294676837538538n, 9868718415206479236n, 17014118346046923173n, 3112525982153323237n, 10633823966279326983n, 4251171748059520975n, 13292279957849158729n, 702278666647013314n, 16615349947311448411n, 5489534351736154547n, 10384593717069655257n, 1125115960621402640n, 12980742146337069071n, 6018080969204141204n, 16225927682921336339n, 2910915193077788601n, 10141204801825835211n, 17960223060169475539n, 12676506002282294014n, 17838592806784456520n, 15845632502852867518n, 13074868971625794843n, 9903520314283042199n, 3560107088838733872n, 12379400392853802748n, 18285191916330581053n, 15474250491067253436n, 4409745821703674700n, 9671406556917033397n, 11979463175419572495n, 12089258196146291747n, 1139270913992301907n, 15111572745182864683n, 15259146697772541096n, 9444732965739290427n, 7231123676894144233n, 11805916207174113034n, 4427218577690292387n, 14757395258967641292n, 14757395258967641292n, 9223372036854775808n, 0n, 11529215046068469760n, 0n, 14411518807585587200n, 0n, 18014398509481984000n, 0n, 11258999068426240000n, 0n, 14073748835532800000n, 0n, 17592186044416000000n, 0n, 10995116277760000000n, 0n, 13743895347200000000n, 0n, 17179869184000000000n, 0n, 10737418240000000000n, 0n, 13421772800000000000n, 0n, 16777216000000000000n, 0n, 10485760000000000000n, 0n, 13107200000000000000n, 0n, 16384000000000000000n, 0n, 10240000000000000000n, 0n, 12800000000000000000n, 0n, 16000000000000000000n, 0n, 10000000000000000000n, 0n, 12500000000000000000n, 0n, 15625000000000000000n, 0n, 9765625000000000000n, 0n, 12207031250000000000n, 0n, 15258789062500000000n, 0n, 9536743164062500000n, 0n, 11920928955078125000n, 0n, 14901161193847656250n, 0n, 9313225746154785156n, 4611686018427387904n, 11641532182693481445n, 5764607523034234880n, 14551915228366851806n, 11817445422220181504n, 18189894035458564758n, 5548434740920451072n, 11368683772161602973n, 17302829768357445632n, 14210854715202003717n, 7793479155164643328n, 17763568394002504646n, 14353534962383192064n, 11102230246251565404n, 4359273333062107136n, 13877787807814456755n, 5449091666327633920n, 17347234759768070944n, 2199678564482154496n, 10842021724855044340n, 1374799102801346560n, 13552527156068805425n, 1718498878501683200n, 16940658945086006781n, 6759809616554491904n, 10587911840678754238n, 6530724019560251392n, 13234889800848442797n, 17386777061305090048n, 16543612251060553497n, 7898413271349198848n, 10339757656912845935n, 16465723340661719040n, 12924697071141057419n, 15970468157399760896n, 16155871338926321774n, 15351399178322313216n, 10097419586828951109n, 4982938468024057856n, 12621774483536188886n, 10840359103457460224n, 15777218104420236108n, 4327076842467049472n, 9860761315262647567n, 11927795063396681728n, 12325951644078309459n, 10298057810818464256n, 15407439555097886824n, 8260886245095692416n, 9629649721936179265n, 5163053903184807760n, 12037062152420224081n, 11065503397408397604n, 15046327690525280101n, 18443565265187884909n, 9403954806578300063n, 13833071299956122020n, 11754943508222875079n, 12679653106517764621n, 14693679385278593849n, 11237880364719817872n, 18367099231598242312n, 212292400617608628n, 11479437019748901445n, 132682750386005392n, 14349296274686126806n, 4777539456409894645n, 17936620343357658507n, 15195296357367144114n, 11210387714598536567n, 7191217214140771119n, 14012984643248170709n, 4377335499248575995n, 17516230804060213386n, 10083355392488107898n, 10947644252537633366n, 10913783138732455340n, 13684555315672041708n, 4418856886560793367n, 17105694144590052135n, 5523571108200991709n, 10691058840368782584n, 10369760970266701674n, 13363823550460978230n, 12962201212833377092n, 16704779438076222788n, 6979379479186945558n, 10440487148797639242n, 13585484211346616781n, 13050608935997049053n, 7758483227328495169n, 16313261169996311316n, 14309790052588006865n, 10195788231247694572n, 18166990819722280098n, 12744735289059618216n, 4261994450943298507n, 15930919111324522770n, 5327493063679123134n, 9956824444577826731n, 7941369183226839863n, 12446030555722283414n, 5315025460606161924n, 15557538194652854267n, 15867153862612478214n, 9723461371658033917n, 7611128154919104931n, 12154326714572542396n, 14125596212076269068n, 15192908393215677995n, 17656995265095336336n, 9495567745759798747n, 8729779031470891258n, 11869459682199748434n, 6300537770911226168n, 14836824602749685542n, 17099044250493808518n, 9273015376718553464n, 6075216638131242420n, 11591269220898191830n, 7594020797664053025n, 14489086526122739788n, 269153960225290473n, 18111358157653424735n, 336442450281613091n, 11319598848533390459n, 7127805559067090038n, 14149498560666738074n, 4298070930406474644n, 17686873200833422592n, 14595960699862869113n, 11054295750520889120n, 9122475437414293195n, 13817869688151111400n, 11403094296767866494n, 17272337110188889250n, 14253867870959833118n, 10795210693868055781n, 13520353437777283602n, 13494013367335069727n, 3065383741939440791n, 16867516709168837158n, 17666787732706464701n, 10542197943230523224n, 6430056314514152534n, 13177747429038154030n, 8037570393142690668n, 16472184286297692538n, 823590954573587527n, 10295115178936057836n, 5126430365035880108n, 12868893973670072295n, 6408037956294850135n, 16086117467087590369n, 3398361426941174765n, 10053823416929743980n, 13653190937906703988n, 12567279271162179975n, 17066488672383379985n, 15709099088952724969n, 16721424822051837077n, 9818186930595453106n, 3533361486141316317n, 12272733663244316382n, 13640073894531421205n, 15340917079055395478n, 7826720331309500698n, 9588073174409622174n, 280014188641050032n, 11985091468012027717n, 9573389772656088348n, 14981364335015034646n, 16578423234247498339n, 9363352709384396654n, 5749828502977298558n, 11704190886730495817n, 16410657665576399005n, 14630238608413119772n, 6678264026688335045n, 18287798260516399715n, 8347830033360418806n, 11429873912822749822n, 2911550761636567802n, 14287342391028437277n, 12862810488900485560n, 17859177988785546597n, 2243455055843443238n, 11161986242990966623n, 3708002419115845976n, 13952482803738708279n, 23317005467419566n, 17440603504673385348n, 13864204312116438170n, 10900377190420865842n, 17888499731927549664n, 13625471488026082303n, 13137252628054661272n, 17031839360032602879n, 11809879766640938686n, 10644899600020376799n, 14298703881791668535n, 13306124500025470999n, 13261693833812197764n, 16632655625031838749n, 11965431273837859301n, 10395409765644899218n, 9784237555362356015n, 12994262207056124023n, 3006924907348169211n, 16242827758820155028n, 17593714189467375226n, 10151767349262596893n, 1772699331562333708n, 12689709186578246116n, 6827560182880305039n, 15862136483222807645n, 8534450228600381299n, 9913835302014254778n, 7639874402088932264n, 12392294127517818473n, 326470965756389522n, 15490367659397273091n, 5019774725622874806n, 9681479787123295682n, 831516194300602802n, 12101849733904119602n, 10262767279730529310n, 15127312167380149503n, 3605087062808385830n, 9454570104612593439n, 9170708441896323000n, 11818212630765741799n, 6851699533943015846n, 14772765788457177249n, 3952938399001381903n, 9232978617785735780n, 13999801545444333449n, 11541223272232169725n, 17499751931805416812n, 14426529090290212157n, 8039631859474607303n, 18033161362862765196n, 14661225842770647033n, 11270725851789228247n, 18386638188586430203n, 14088407314736535309n, 18371611717305649850n, 17610509143420669137n, 9129456591349898601n, 11006568214637918210n, 17235125415662156385n, 13758210268297397763n, 12320534732722919674n, 17197762835371747204n, 10788982397476261688n, 10748601772107342002n, 15966486035277439363n, 13435752215134177503n, 10734735507242023396n, 16794690268917721879n, 8806733365625141341n, 10496681418073576174n, 12421737381156795194n, 13120851772591970218n, 6303799689591218185n, 16401064715739962772n, 17103121648843798539n, 10250665447337476733n, 1466078993672598279n, 12813331809171845916n, 6444284760518135752n, 16016664761464807395n, 8055355950647669691n, 10010415475915504622n, 2728754459941099604n, 12513019344894380777n, 12634315111781150314n, 15641274181117975972n, 1957835834444274180n, 9775796363198734982n, 10447019433382447170n, 12219745453998418728n, 3835402254873283155n, 15274681817498023410n, 4794252818591603944n, 9546676135936264631n, 7608094030047140369n, 11933345169920330789n, 4898431519131537557n, 14916681462400413486n, 10734725417341809851n, 9322925914000258429n, 2097517367411243253n, 11653657392500323036n, 7233582727691441970n, 14567071740625403795n, 9041978409614302462n, 18208839675781754744n, 6690786993590490174n, 11380524797363596715n, 4181741870994056359n, 14225655996704495894n, 615491320315182544n, 17782069995880619867n, 9992736187248753989n, 11113793747425387417n, 3939617107816777291n, 13892242184281734271n, 9536207403198359517n, 17365302730352167839n, 7308573235570561493n, 10853314206470104899n, 11485387299872682789n, 13566642758087631124n, 9745048106413465582n, 16958303447609538905n, 12181310133016831978n, 10598939654755961816n, 695789805494438130n, 13248674568444952270n, 869737256868047663n, 16560843210556190337n, 10310543607939835386n, 10350527006597618960n, 17973304801030866876n, 12938158758247023701n, 4019886927579031980n, 16172698447808779626n, 9636544677901177879n, 10107936529880487266n, 10634526442115624078n, 12634920662350609083n, 4069786015789754290n, 15793650827938261354n, 475546501309804958n, 9871031767461413346n, 4908902581746016003n, 12338789709326766682n, 15359500264037295811n, 15423487136658458353n, 9976003293191843956n, 9639679460411536470n, 17764217104313372233n, 12049599325514420588n, 12981899343536939483n, 15061999156893025735n, 16227374179421174354n, 9413749473058141084n, 17059637889779315827n, 11767186841322676356n, 2877803288514593168n, 14708983551653345445n, 3597254110643241460n, 18386229439566681806n, 9108253656731439729n, 11491393399729176129n, 1080972517029761926n, 14364241749661470161n, 5962901664714590312n, 17955302187076837701n, 12065313099320625794n, 11222063866923023563n, 9846663696289085073n, 14027579833653779454n, 7696643601933968437n, 17534474792067224318n, 397432465562684739n, 10959046745042015198n, 14083453346258841674n, 13698808431302518998n, 8380944645968776284n, 17123510539128148748n, 1252808770606194547n, 10702194086955092967n, 10006377518483647400n, 13377742608693866209n, 7896285879677171346n, 16722178260867332761n, 14482043368023852087n, 10451361413042082976n, 2133748077373825698n, 13064201766302603720n, 2667185096717282123n, 16330252207878254650n, 3333981370896602653n, 10206407629923909156n, 6695424375237764562n, 12758009537404886445n, 8369280469047205703n, 15947511921756108056n, 15073286604736395033n, 9967194951097567535n, 9420804127960246895n, 12458993688871959419n, 7164319141522920715n, 15573742111089949274n, 4343712908476262990n, 9733588819431218296n, 7326506586225052273n, 12166986024289022870n, 9158133232781315341n, 15208732530361278588n, 2224294504121868368n, 9505457831475799117n, 10613556101930943538n, 11881822289344748896n, 17878631145841067327n, 14852277861680936121n, 3901544858591782542n, 9282673663550585075n, 13967680582688333849n, 11603342079438231344n, 12847914709933029407n, 14504177599297789180n, 16059893387416286759n, 18130221999122236476n, 1628122660560806833n, 11331388749451397797n, 10240948699705280078n, 14164235936814247246n, 17412871893058988002n, 17705294921017809058n, 12542717829468959195n, 11065809325636130661n, 12450884661845487401n, 13832261657045163327n, 1728547772024695539n, 17290327071306454158n, 15995742770313033136n, 10806454419566533849n, 5385653213018257806n, 13508068024458167311n, 11343752534700210161n, 16885085030572709139n, 9568004649947874797n, 10553178144107943212n, 3674159897003727796n, 13191472680134929015n, 4592699871254659745n, 16489340850168661269n, 1129188820640936778n, 10305838031355413293n, 3011586022114279438n, 12882297539194266616n, 8376168546070237202n, 16102871923992833270n, 10470210682587796502n, 10064294952495520794n, 1932195658189984910n, 12580368690619400992n, 11638616609592256945n, 15725460863274251240n, 14548270761990321182n, 9828413039546407025n, 9092669226243950738n, 12285516299433008781n, 15977522551232326327n, 15356895374291260977n, 6136845133758244197n, 9598059608932038110n, 15364743254667372383n, 11997574511165047638n, 9982557031479439671n, 14996968138956309548n, 3254824252494523781n, 9373105086847693467n, 11257637194663853171n, 11716381358559616834n, 9460360474902428559n, 14645476698199521043n, 2602078556773259891n, 18306845872749401303n, 17087656251248738576n, 11441778670468375814n, 17597314184671543466n, 14302223338085469768n, 12773270693984653525n, 17877779172606837210n, 15966588367480816906n, 11173611982879273256n, 14590803748102898470n, 13967014978599091570n, 18238504685128623088n, 17458768723248864463n, 13574758819556003052n, 10911730452030540289n, 15401753289863583763n, 13639663065038175362n, 5417133557047315992n, 17049578831297719202n, 15994788983163920798n, 10655986769561074501n, 14608429132904838403n, 13319983461951343127n, 4425478360848884291n, 16649979327439178909n, 920161932633717460n, 10406237079649486818n, 2880944217109767365n, 13007796349561858522n, 12824552308241985014n, 16259745436952323153n, 6807318348447705459n, 10162340898095201970n, 15783789013848285672n, 12702926122619002463n, 10506364230455581282n, 15878657653273753079n, 8521269269642088699n, 9924161033296095674n, 12243322321167387293n, 12405201291620119593n, 6080780864604458308n, 15506501614525149491n, 12212662099182960789n, 9691563509078218432n, 5327070802775656541n, 12114454386347773040n, 6658838503469570676n, 15143067982934716300n, 8323548129336963345n, 9464417489334197687n, 14425589617690377899n, 11830521861667747109n, 13420301003685584469n, 14788152327084683887n, 2940318199324816875n, 9242595204427927429n, 8755227902219092403n, 11553244005534909286n, 15555720896201253407n, 14441555006918636608n, 10221279083396790951n, 18051943758648295760n, 12776598854245988689n, 11282464849155184850n, 7985374283903742931n, 14103081061443981063n, 758345818024902856n, 17628851326804976328n, 14782990327813292282n, 11018032079253110205n, 9239368954883307676n, 13772540099066387756n, 16160897212031522499n, 17215675123832984696n, 1754377441329851508n, 10759796952395615435n, 1096485900831157192n, 13449746190494519293n, 15205665431321110202n, 16812182738118149117n, 5172023733869224041n, 10507614211323843198n, 5538357842881958977n, 13134517764154803997n, 16146319340457224530n, 16418147205193504997n, 6347841120289366950n, 10261342003245940623n, 6273243709394548296n, 12826677504057425779n, 3229868618315797466n, 16033346880071782223n, 17872393828176910545n, 10020841800044863889n, 18087775170251650946n, 12526052250056079862n, 8774660907532399971n, 15657565312570099828n, 1744954097560724156n, 9785978320356312392n, 10313968347830228405n, 12232472900445390490n, 12892460434787785506n, 15290591125556738113n, 6892203506629956075n, 9556619453472961320n, 15836842237712192307n, 11945774316841201651n, 1349308723430688768n, 14932217896051502063n, 15521693959570524672n, 9332636185032188789n, 16618587752372659776n, 11665795231290235987n, 6938176635183661008n, 14582244039112794984n, 4061034775552188356n, 18227805048890993730n, 5076293469440235445n, 11392378155556871081n, 7784369436827535057n, 14240472694446088851n, 14342147814461806725n, 17800590868057611064n, 13315998749649870503n, 11125369292536006915n, 8322499218531169064n, 13906711615670008644n, 5791438004736573426n, 17383389519587510805n, 7239297505920716783n, 10864618449742194253n, 6830403950414141941n, 13580773062177742816n, 13149690956445065330n, 16975966327722178520n, 16437113695556331663n, 10609978954826361575n, 10273196059722707289n, 13262473693532951969n, 8229809056225996208n, 16578092116916189961n, 14898947338709883164n, 10361307573072618726n, 2394313059052595121n, 12951634466340773407n, 12216263360670519709n, 16189543082925966759n, 10658643182410761733n, 10118464426828729224n, 13579181016647807939n, 12648080533535911530n, 16973976270809759924n, 15810100666919889413n, 11994098301657424097n, 9881312916824930883n, 9802154447749584012n, 12351641146031163604n, 7641007041259592112n, 15439551432538954505n, 9551258801574490140n, 9649719645336846565n, 17498751797052526097n, 12062149556671058207n, 8038381691033493909n, 15077686945838822759n, 5436291095364479483n];
var _M0FPC28internal7strconv12double__info = new _M0TPC28internal7strconv9FloatInfo(52, 11, -1023);
var _M0FPC28internal7strconv25min__exponent__fast__path = 18446744073709551594n;
var _M0FPC28internal7strconv25max__exponent__fast__path = 22n;
var _M0FPC28internal7strconv36max__exponent__disguised__fast__path = 37n;
var _M0FPC28internal7strconv25max__mantissa__fast__path = 9007199254740992n;
var _M0FPC28internal7strconv6powtab = [1, 3, 6, 9, 13, 16, 19, 23, 26, 29, 33, 36, 39, 43, 46, 49, 53, 56, 59];
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4278 = { _0: 0, _1: "" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4279 = { _0: 1, _1: "5" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4280 = { _0: 1, _1: "25" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4281 = { _0: 1, _1: "125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4282 = { _0: 2, _1: "625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4283 = { _0: 2, _1: "3125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4284 = { _0: 2, _1: "15625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4285 = { _0: 3, _1: "78125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4286 = { _0: 3, _1: "390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4287 = { _0: 3, _1: "1953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4288 = { _0: 4, _1: "9765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4289 = { _0: 4, _1: "48828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4290 = { _0: 4, _1: "244140625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4291 = { _0: 4, _1: "1220703125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4292 = { _0: 5, _1: "6103515625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4293 = { _0: 5, _1: "30517578125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4294 = { _0: 5, _1: "152587890625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4295 = { _0: 6, _1: "762939453125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4296 = { _0: 6, _1: "3814697265625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4297 = { _0: 6, _1: "19073486328125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4298 = { _0: 7, _1: "95367431640625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4299 = { _0: 7, _1: "476837158203125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4300 = { _0: 7, _1: "2384185791015625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4301 = { _0: 7, _1: "11920928955078125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4302 = { _0: 8, _1: "59604644775390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4303 = { _0: 8, _1: "298023223876953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4304 = { _0: 8, _1: "1490116119384765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4305 = { _0: 9, _1: "7450580596923828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4306 = { _0: 9, _1: "37252902984619140625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4307 = { _0: 9, _1: "186264514923095703125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4308 = { _0: 10, _1: "931322574615478515625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4309 = { _0: 10, _1: "4656612873077392578125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4310 = { _0: 10, _1: "23283064365386962890625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4311 = { _0: 10, _1: "116415321826934814453125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4312 = { _0: 11, _1: "582076609134674072265625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4313 = { _0: 11, _1: "2910383045673370361328125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4314 = { _0: 11, _1: "14551915228366851806640625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4315 = { _0: 12, _1: "72759576141834259033203125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4316 = { _0: 12, _1: "363797880709171295166015625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4317 = { _0: 12, _1: "1818989403545856475830078125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4318 = { _0: 13, _1: "9094947017729282379150390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4319 = { _0: 13, _1: "45474735088646411895751953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4320 = { _0: 13, _1: "227373675443232059478759765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4321 = { _0: 13, _1: "1136868377216160297393798828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4322 = { _0: 14, _1: "5684341886080801486968994140625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4323 = { _0: 14, _1: "28421709430404007434844970703125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4324 = { _0: 14, _1: "142108547152020037174224853515625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4325 = { _0: 15, _1: "710542735760100185871124267578125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4326 = { _0: 15, _1: "3552713678800500929355621337890625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4327 = { _0: 15, _1: "17763568394002504646778106689453125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4328 = { _0: 16, _1: "88817841970012523233890533447265625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4329 = { _0: 16, _1: "444089209850062616169452667236328125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4330 = { _0: 16, _1: "2220446049250313080847263336181640625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4331 = { _0: 16, _1: "11102230246251565404236316680908203125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4332 = { _0: 17, _1: "55511151231257827021181583404541015625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4333 = { _0: 17, _1: "277555756156289135105907917022705078125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4334 = { _0: 17, _1: "1387778780781445675529539585113525390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4335 = { _0: 18, _1: "6938893903907228377647697925567626953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4336 = { _0: 18, _1: "34694469519536141888238489627838134765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4337 = { _0: 18, _1: "173472347597680709441192448139190673828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4338 = { _0: 19, _1: "867361737988403547205962240695953369140625" };
var _M0FPC28internal7strconv19left__shift__cheats = [_M0FPC28internal7strconv19left__shift__cheatsN5tupleS4278, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4279, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4280, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4281, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4282, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4283, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4284, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4285, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4286, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4287, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4288, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4289, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4290, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4291, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4292, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4293, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4294, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4295, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4296, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4297, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4298, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4299, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4300, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4301, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4302, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4303, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4304, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4305, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4306, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4307, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4308, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4309, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4310, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4311, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4312, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4313, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4314, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4315, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4316, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4317, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4318, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4319, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4320, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4321, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4322, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4323, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4324, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4325, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4326, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4327, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4328, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4329, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4330, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4331, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4332, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4333, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4334, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4335, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4336, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4337, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS4338];
var _M0FPC28internal7strconv10int__pow10 = [1n, 10n, 100n, 1000n, 10000n, 100000n, 1000000n, 10000000n, 100000000n, 1000000000n, 10000000000n, 100000000000n, 1000000000000n, 10000000000000n, 100000000000000n, 1000000000000000n];
var _M0FPC28internal7strconv5table = [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000, 100000000000, 1e+12, 1e+13, 1e+14, 1e+15, 1e+16, 1e+17, 1e+18, 1e+19, 1e+20, 1e+21, 1e+22, 0, 0, 0, 0, 0, 0, 0, 0, 0];
var _M0FPC28internal7strconv12checked__mulN6constrS4536 = 0n;
var _M0FPC14json4null = _M0DTPC14json4Json4Null__;
var _M0FPC14json17int__pow10__table = [1n, 10n, 100n, 1000n, 10000n, 100000n, 1000000n, 10000000n, 100000000n, 1000000000n, 10000000000n, 100000000000n, 1000000000000n, 10000000000000n, 100000000000000n, 1000000000000000n];
var _M0FPC14json12pow10__table = [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000, 100000000000, 1e+12, 1e+13, 1e+14, 1e+15, 1e+16, 1e+17, 1e+18, 1e+19, 1e+20, 1e+21, 1e+22, 0, 0, 0, 0, 0, 0, 0, 0, 0];
var _M0FPC14json12checked__mulN6constrS4940 = 0n;
var _M0FPC111sorted__map28sorted__map__ordered__prefixN6recordS5786GiiE = new _M0TPC111sorted__map13OrderedPrefix(1, true);
var _M0FPC111sorted__map28sorted__map__ordered__prefixN6recordS5795GiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE = new _M0TPC111sorted__map13OrderedPrefix(1, true);
var _M0FPB4seed = _M0FPB12random__seed();
var _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6452 = new _M0DTPB6ResultGusE3Err("page dimensions must be in 1..16384");
var _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6453 = new _M0DTPB6ResultGusE3Err("invalid page count");
var _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6454 = new _M0DTPB6ResultGusE3Err("invalid or duplicate old sprite ID");
var _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6455 = new _M0DTPB6ResultGusE3Err("old placement is out of bounds");
var _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6456 = new _M0DTPB6ResultGusE3Err("overlapping old placements");
var _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN6constrS6475 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE3Err("extra_moves must be nonnegative");
var _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN6constrS6476 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE3Err("variant layouts require matching page sizes");
var _M0FPC28internal7strconv17parse__scientificN8exp__numS4408 = 0n;
var _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6695 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE3Err("page dimensions must be in 1..16384");
var _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6696 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE3Err("tile must be positive");
var _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6697 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE3Err("tile run outside the page or empty");
var _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6698 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE3Err("tile runs must be ordered and non-overlapping");
var _M0FP48Kleinrat10atlaspatch3src5atlas21plan__uploads_2einnerN6constrS6733 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE3Err("call_cost must be non-negative and max_calls positive");
var _M0FPC28internal7strconv20parse__int64_2einnerN6recordS4542 = new _M0TPC16string10StringView("", 0, 0);
var _M0IPC14json13DecodeContextPB4Show6outputN6recordS5431 = new _M0TPC16string10StringView("~/", 0, 2);
var _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einnerN6constrS7992 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE3Err("decision limits must be nonnegative");
var _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einnerN6constrS7993 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE3Err("candidate IDs must be nonempty and unique");
var _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einnerN6constrS7994 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE3Err("candidate costs must be nonnegative");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7817 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("page dimensions must be in 1..16384");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7818 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("move_budget must be non-negative");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7819 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("empty or duplicate sprite ID");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7820 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("page size differs from previous layout");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7821 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("too many pages");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7822 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("too many pages");
var _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7823 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err("too many pages");
var _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparisonN6constrS8418 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE3Err("invalid comparison JSON");
var _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparisonN6constrS8419 = new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE3Err("invalid comparison geometry");
var _M0FP48Kleinrat10atlaspatch3src5atlas16diff__placementsN6constrS7917 = new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE3Err("comparison requires matching page sizes");
function _M0MPC16string10StringView12unsafe__view(self, start, end) {
  return new _M0TPC16string10StringView(self.str, self.start + start | 0, self.start + end | 0);
}
function _M0FPB13consume4__acc(acc, input) {
  const _p = (acc >>> 0) + ((Math.imul(input, -1028477379) | 0) >>> 0) | 0;
  return Math.imul(_p << 17 | (_p >>> 15 | 0), 668265263) | 0;
}
function _M0MPB6Hasher8consume4(self, input) {
  self.acc = _M0FPB13consume4__acc(self.acc, input);
}
function _M0MPB6Hasher13combine__uint(self, value) {
  self.acc = (self.acc >>> 0) + (4 >>> 0) | 0;
  _M0MPB6Hasher8consume4(self, value);
}
function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGUiiiiEEE(dst, dst_offset, src, src_offset, len) {
  if (dst === src && dst_offset < src_offset) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const _tmp$2 = dst_offset + i | 0;
        const _tmp$3 = src_offset + i | 0;
        if (_tmp$2 >>> 0 < dst.length) {
          dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  } else {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
}
function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len) {
  if (dst === src && dst_offset < src_offset) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const _tmp$2 = dst_offset + i | 0;
        const _tmp$3 = src_offset + i | 0;
        if (_tmp$2 >>> 0 < dst.length) {
          dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  } else {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
}
function _M0MPB18UninitializedArray12unsafe__blitGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGUiiiiEEE(dst, dst_offset, src, src_offset, len);
}
function _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len);
}
function _M0MPB18UninitializedArray23unsafe__make__and__blitGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(src, allocate_len, src_offset, dst_offset, blit_len) {
  const dst = new Array(allocate_len);
  _M0MPB18UninitializedArray12unsafe__blitGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(dst, dst_offset, src, src_offset, blit_len);
  return dst;
}
function _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, blit_len) {
  const dst = new Array(allocate_len);
  _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, blit_len);
  return dst;
}
function _M0MPB13StringBuilder13write__objectGRPC15error5ErrorE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGRPC15error5ErrorE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(self, obj) {
  const _p = { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger };
  _p.method_table.method_2(_p.self, obj);
}
function _M0MPB13StringBuilder13write__objectGRPB9SourceLocE(self, obj) {
  const _p = { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger };
  _p.method_table.method_0(_p.self, obj);
}
function _M0MPB13StringBuilder13write__objectGiE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGiE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB13StringBuilder13write__objectGsE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGsE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB13StringBuilder13write__objectGdE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGdE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB18UninitializedArray23make__and__blit_2einnerGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(src, allocate_len, len, src_offset, dst_offset) {
  let _tmp;
  if (allocate_len >= 0) {
    let _tmp$2;
    if (len >= 0) {
      let _tmp$3;
      const _p = src.length;
      if (src_offset >= 0 && src_offset <= (_p - len | 0)) {
        _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
      } else {
        _tmp$3 = false;
      }
      _tmp$2 = _tmp$3;
    } else {
      _tmp$2 = false;
    }
    _tmp = _tmp$2;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0MPB18UninitializedArray23unsafe__make__and__blitGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(src, allocate_len, src_offset, dst_offset, len);
  } else {
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _p = "bounds check failed: allocate_len = ";
    _string_builder.val = `${_string_builder.val}${_p}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
    const _p$2 = ", src_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$2}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
    const _p$3 = ", dst_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
    const _p$4 = ", len = ";
    _string_builder.val = `${_string_builder.val}${_p$4}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
    const _p$5 = ", src.length = ";
    _string_builder.val = `${_string_builder.val}${_p$5}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
    return $panic(_string_builder.val);
  }
}
function _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(src, allocate_len, len, src_offset, dst_offset) {
  let _tmp;
  if (allocate_len >= 0) {
    let _tmp$2;
    if (len >= 0) {
      let _tmp$3;
      const _p = src.length;
      if (src_offset >= 0 && src_offset <= (_p - len | 0)) {
        _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
      } else {
        _tmp$3 = false;
      }
      _tmp$2 = _tmp$3;
    } else {
      _tmp$2 = false;
    }
    _tmp = _tmp$2;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, len);
  } else {
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _p = "bounds check failed: allocate_len = ";
    _string_builder.val = `${_string_builder.val}${_p}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
    const _p$2 = ", src_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$2}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
    const _p$3 = ", dst_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
    const _p$4 = ", len = ";
    _string_builder.val = `${_string_builder.val}${_p$4}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
    const _p$5 = ", src.length = ";
    _string_builder.val = `${_string_builder.val}${_p$5}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
    return $panic(_string_builder.val);
  }
}
function _M0MPB13StringBuilder21StringBuilder_2einner(capacity) {
  return capacity >= 0 ? new _M0TPB13StringBuilder("") : $panic("capacity must be non-negative");
}
function _M0IPB13StringBuilderPB6Logger11write__char(self, ch) {
  self.val = `${self.val}${String.fromCodePoint(ch)}`;
}
function _M0IPB13StringBuilderPB6Logger13write__string(self, str) {
  self.val = `${self.val}${str}`;
}
function _M0FPB32code__point__of__surrogate__pair(leading, trailing) {
  return (((Math.imul(leading - 55296 | 0, 1024) | 0) + trailing | 0) - 56320 | 0) + 65536 | 0;
}
function _M0MPC16string6String16unsafe__char__at(self, index) {
  const c1 = self.charCodeAt(index);
  if (c1 >= 55296 && c1 <= 56319) {
    const c2 = self.charCodeAt(index + 1 | 0);
    return _M0FPB32code__point__of__surrogate__pair(c1, c2);
  } else {
    return c1;
  }
}
function _M0MPC14byte4Byte7to__hexN14to__hex__digitS663(i) {
  if (i < 10) {
    const _p = (i + 48 | 0) & 255;
    return _p;
  } else {
    const _p = (i + 97 | 0) & 255;
    const _p$2 = (_p - 10 | 0) & 255;
    return _p$2;
  }
}
function _M0MPC14byte4Byte7to__hex(b) {
  const _self = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0IPB13StringBuilderPB6Logger11write__char(_self, _M0MPC14byte4Byte7to__hexN14to__hex__digitS663((b / 16 | 0) & 255));
  _M0IPB13StringBuilderPB6Logger11write__char(_self, _M0MPC14byte4Byte7to__hexN14to__hex__digitS663((b % 16 | 0) & 255));
  const _p = _self;
  return _p.val;
}
function _M0MPC16string10StringView21clamped__view_2einner(self, start, end) {
  const len = self.end - self.start | 0;
  const str = self.str;
  const base = self.start;
  let lo;
  if (start <= 0) {
    lo = 0;
  } else {
    if (start >= len) {
      lo = len;
    } else {
      let _tmp;
      const _p = str.charCodeAt(base + start | 0);
      if (_p >= 56320 && _p <= 57343) {
        const _p$2 = str.charCodeAt((base + start | 0) - 1 | 0);
        _tmp = _p$2 >= 55296 && _p$2 <= 56319;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        lo = start + 1 | 0;
      } else {
        lo = start;
      }
    }
  }
  let hi;
  if (end === undefined) {
    hi = len;
  } else {
    const _Some = end;
    const _e = _Some;
    if (_e <= 0) {
      hi = 0;
    } else {
      if (_e >= len) {
        hi = len;
      } else {
        let _tmp;
        const _p = str.charCodeAt(base + _e | 0);
        if (_p >= 56320 && _p <= 57343) {
          const _p$2 = str.charCodeAt((base + _e | 0) - 1 | 0);
          _tmp = _p$2 >= 55296 && _p$2 <= 56319;
        } else {
          _tmp = false;
        }
        if (_tmp) {
          hi = _e - 1 | 0;
        } else {
          hi = _e;
        }
      }
    }
  }
  return lo >= hi ? new _M0TPC16string10StringView(str, base + lo | 0, base + lo | 0) : new _M0TPC16string10StringView(str, base + lo | 0, base + hi | 0);
}
function _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i) {
  const logger = _env._1;
  const self = _env._0;
  if (i > seg) {
    logger.method_table.method_2(logger.self, _M0MPC16string10StringView21clamped__view_2einner(self, seg, i));
    return;
  } else {
    return;
  }
}
function _M0MPC16string10StringView18escape__to_2einner(self, logger, quote) {
  if (quote) {
    logger.method_table.method_3(logger.self, 34);
  }
  const len = self.end - self.start | 0;
  const _env = { _0: self, _1: logger };
  let _tmp = 0;
  let _tmp$2 = 0;
  _L: while (true) {
    const i = _tmp;
    const seg = _tmp$2;
    if (i >= len) {
      _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
      break;
    }
    const code = self.str.charCodeAt(self.start + i | 0);
    let c;
    _L$2: {
      switch (code) {
        case 34: {
          c = code;
          break _L$2;
        }
        case 92: {
          c = code;
          break _L$2;
        }
        case 10: {
          _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
          logger.method_table.method_0(logger.self, "\\n");
          _tmp = i + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue _L;
        }
        case 13: {
          _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
          logger.method_table.method_0(logger.self, "\\r");
          _tmp = i + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue _L;
        }
        case 8: {
          _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
          logger.method_table.method_0(logger.self, "\\b");
          _tmp = i + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue _L;
        }
        case 9: {
          _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
          logger.method_table.method_0(logger.self, "\\t");
          _tmp = i + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue _L;
        }
        default: {
          if (code < 32) {
            _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
            logger.method_table.method_0(logger.self, "\\u{");
            logger.method_table.method_4(logger.self, { self: _M0MPC14byte4Byte7to__hex(code & 255), method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
            logger.method_table.method_0(logger.self, "}");
            _tmp = i + 1 | 0;
            _tmp$2 = i + 1 | 0;
            continue _L;
          } else {
            _tmp = i + 1 | 0;
            continue _L;
          }
        }
      }
    }
    _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS677(_env, seg, i);
    logger.method_table.method_3(logger.self, 92);
    logger.method_table.method_3(logger.self, c);
    _tmp = i + 1 | 0;
    _tmp$2 = i + 1 | 0;
    continue;
  }
  if (quote) {
    logger.method_table.method_3(logger.self, 34);
    return;
  } else {
    return;
  }
}
function _M0MPC16string6String14escape_2einner(self, quote) {
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0MPC16string10StringView18escape__to_2einner(new _M0TPC16string10StringView(self, 0, self.length), { self: buf, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger }, quote);
  return buf.val;
}
function _M0MPB6Hasher12combine__int(self, value) {
  _M0MPB6Hasher13combine__uint(self, value);
}
function _M0MPB6Hasher7combineGUiisEE(self, value) {
  _M0IPC15tuple6Tuple3PB4Hash13hash__combineGiisE(value, self);
}
function _M0MPB6Hasher7combineGsE(self, value) {
  _M0IPC16string6StringPB4Hash13hash__combine(value, self);
}
function _M0MPB6Hasher7combineGiE(self, value) {
  _M0IPC13int3IntPB4Hash13hash__combine(value, self);
}
function _M0IPC15tuple6Tuple3PB4Hash13hash__combineGiisE(self, hasher) {
  const _a = self._0;
  const _b = self._1;
  const _c = self._2;
  _M0MPB6Hasher7combineGiE(hasher, _a);
  _M0MPB6Hasher7combineGiE(hasher, _b);
  _M0MPB6Hasher7combineGsE(hasher, _c);
}
function _M0IPC15tuple6Tuple4PB2Eq5equalGiiiiE(self, other) {
  return self._0 === other._0 && (self._1 === other._1 && (self._2 === other._2 && self._3 === other._3));
}
function _M0IPC15tuple6Tuple3PB7Compare7compareGiliE(self, other) {
  const t0 = $compare_int(self._0, other._0);
  if (t0 === 0) {
    const t1 = $compare_int64(self._1, other._1);
    return t1 === 0 ? $compare_int(self._2, other._2) : t1;
  } else {
    return t0;
  }
}
function _M0IPC15tuple6Tuple4PB7Compare7compareGiiiiE(self, other) {
  const t0 = $compare_int(self._0, other._0);
  if (t0 === 0) {
    const t1 = $compare_int(self._1, other._1);
    if (t1 === 0) {
      const t2 = $compare_int(self._2, other._2);
      return t2 === 0 ? $compare_int(self._3, other._3) : t2;
    } else {
      return t1;
    }
  } else {
    return t0;
  }
}
function _M0IP016_24default__implPB2Eq10not__equalGRPC16string10StringViewE(x, y) {
  return !_M0IPC16string10StringViewPB2Eq5equal(x, y);
}
function _M0IP016_24default__implPB2Eq10not__equalGORPC111sorted__map4NodeGiiEE(x, y) {
  return !_M0IPC16option6OptionPB2Eq5equalGRPC111sorted__map4NodeGiiEE(x, y);
}
function _M0IP016_24default__implPB2Eq10not__equalGORPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(x, y) {
  return !_M0IPC16option6OptionPB2Eq5equalGRPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(x, y);
}
function _M0IP016_24default__implPB7Compare2ltGUiiiiEE(x, y) {
  return _M0IPC15tuple6Tuple4PB7Compare7compareGiiiiE(x, y) < 0;
}
function _M0IP016_24default__implPB7Compare2ltGUiliEE(x, y) {
  return _M0IPC15tuple6Tuple3PB7Compare7compareGiliE(x, y) < 0;
}
function _M0IP016_24default__implPB7Compare2gtGUiiiiEE(x, y) {
  return _M0IPC15tuple6Tuple4PB7Compare7compareGiiiiE(x, y) > 0;
}
function _M0IP016_24default__implPB7Compare2gtGUiliEE(x, y) {
  return _M0IPC15tuple6Tuple3PB7Compare7compareGiliE(x, y) > 0;
}
function _M0IP016_24default__implPB7Compare2geGUiiiiEE(x, y) {
  return _M0IPC15tuple6Tuple4PB7Compare7compareGiiiiE(x, y) >= 0;
}
function _M0IP016_24default__implPB7Compare2geGUiliEE(x, y) {
  return _M0IPC15tuple6Tuple3PB7Compare7compareGiliE(x, y) >= 0;
}
function _M0MPB6Hasher14Hasher_2einner(seed) {
  return new _M0TPB6Hasher((seed >>> 0) + (374761393 >>> 0) | 0);
}
function _M0MPB6Hasher6Hasher(seed$46$opt) {
  let seed;
  if (seed$46$opt === undefined) {
    seed = _M0FPB4seed;
  } else {
    const _Some = seed$46$opt;
    seed = _Some;
  }
  return _M0MPB6Hasher14Hasher_2einner(seed);
}
function _M0FPB14avalanche__acc(acc) {
  let acc$2 = acc;
  acc$2 = acc$2 ^ (acc$2 >>> 15 | 0);
  acc$2 = Math.imul(acc$2, -2048144777) | 0;
  acc$2 = acc$2 ^ (acc$2 >>> 13 | 0);
  acc$2 = Math.imul(acc$2, -1028477379) | 0;
  acc$2 = acc$2 ^ (acc$2 >>> 16 | 0);
  return acc$2;
}
function _M0FPB13finalize__acc(acc) {
  return _M0FPB14avalanche__acc(acc);
}
function _M0MPB6Hasher8finalize(self) {
  return _M0FPB13finalize__acc(self.acc);
}
function _M0IP016_24default__implPB4Hash4hashGUiisEE(self) {
  const h = _M0MPB6Hasher6Hasher(undefined);
  _M0MPB6Hasher7combineGUiisEE(h, self);
  return _M0MPB6Hasher8finalize(h);
}
function _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE(self, show) {
  show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE(self, show) {
  show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPC16string6String21clamped__view_2einner(self, start, end) {
  const len = self.length;
  let lo;
  if (start <= 0) {
    lo = 0;
  } else {
    if (start >= len) {
      lo = len;
    } else {
      let _tmp;
      const _p = self.charCodeAt(start);
      if (_p >= 56320 && _p <= 57343) {
        const _p$2 = self.charCodeAt(start - 1 | 0);
        _tmp = _p$2 >= 55296 && _p$2 <= 56319;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        lo = start + 1 | 0;
      } else {
        lo = start;
      }
    }
  }
  let hi;
  if (end === undefined) {
    hi = len;
  } else {
    const _Some = end;
    const _e = _Some;
    if (_e <= 0) {
      hi = 0;
    } else {
      if (_e >= len) {
        hi = len;
      } else {
        let _tmp;
        const _p = self.charCodeAt(_e);
        if (_p >= 56320 && _p <= 57343) {
          const _p$2 = self.charCodeAt(_e - 1 | 0);
          _tmp = _p$2 >= 55296 && _p$2 <= 56319;
        } else {
          _tmp = false;
        }
        if (_tmp) {
          hi = _e - 1 | 0;
        } else {
          hi = _e;
        }
      }
    }
  }
  return lo >= hi ? new _M0TPC16string10StringView(self, lo, lo) : new _M0TPC16string10StringView(self, lo, hi);
}
function _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE(self, value, start, len) {
  _M0IPB13StringBuilderPB6Logger11write__view(self, _M0MPC16string6String21clamped__view_2einner(value, start, start + len | 0));
}
function _M0IP016_24default__implPB4Show6outputGRPC15error5ErrorE(self, logger) {
  logger.method_table.method_0(logger.self, _M0IPC15error5ErrorPB4Show10to__string(self));
}
function _M0IP016_24default__implPB4Show6outputGiE(self, logger) {
  logger.method_table.method_0(logger.self, _M0IPC13int3IntPB4Show10to__string(self));
}
function _M0IP016_24default__implPB4Show6outputGsE(self, logger) {
  logger.method_table.method_0(logger.self, self);
}
function _M0IP016_24default__implPB4Show6outputGdE(self, logger) {
  logger.method_table.method_0(logger.self, _M0IPC16double6DoublePB4Show10to__string(self));
}
function _M0IP016_24default__implPB4Show10to__stringGRPC14json15JsonDecodeErrorE(self) {
  const logger = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0IPC14json15JsonDecodeErrorPB4Show6output(self, { self: logger, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  return logger.val;
}
function _M0IP016_24default__implPB4Show10to__stringGRPC14json10ParseErrorE(self) {
  const logger = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0IPC14json10ParseErrorPB4Show6output(self, { self: logger, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  return logger.val;
}
function _M0IP016_24default__implPB4Show10to__stringGRPB7FailureE(self) {
  const logger = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0IPB7FailurePB4Show6output(self, { self: logger, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  return logger.val;
}
function _M0MPB6Logger13write__objectGRPC14json13DecodeContextE(self, obj) {
  _M0IPC14json13DecodeContextPB4Show6output(obj, self);
}
function _M0MPB6Logger13write__objectGiE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGiE(obj, self);
}
function _M0MPB6Logger13write__objectGsE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGsE(obj, self);
}
function _M0MPB4Iter4nextGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self) {
  const _func = self.f;
  const result = _func();
  const _bind = self.size_hint;
  if (result === undefined) {
    self.size_hint = _M0MPB4Iter4nextN6constrS798GUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE;
  } else {
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const _n = _Some;
      self.size_hint = _n > 0 ? _n - 1 | 0 : _M0MPB4Iter4nextN6constrS797GUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE;
    }
  }
  return result;
}
function _M0MPB4Iter4nextGcE(self) {
  const _func = self.f;
  const result = _func();
  const _bind = self.size_hint;
  if (result === -1) {
    self.size_hint = _M0MPB4Iter4nextN6constrS814GcE;
  } else {
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const _n = _Some;
      self.size_hint = _n > 0 ? _n - 1 | 0 : _M0MPB4Iter4nextN6constrS813GcE;
    }
  }
  return result;
}
function _M0MPC13int3Int18to__string_2einner(self, radix) {
  return _M0FPB19int__to__string__js(self, radix);
}
function _M0MPC15int645Int6418to__string_2einner(self, radix) {
  return _M0FPB21int64__to__string__js(self, radix);
}
function _M0FPB4failGsE(msg, loc) {
  const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0MPB13StringBuilder13write__objectGRPB9SourceLocE(_string_builder, loc);
  const _p = " FAILED: ";
  _string_builder.val = `${_string_builder.val}${_p}`;
  _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(_string_builder, msg);
  return new _M0DTPC16result6ResultGsRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_string_builder.val));
}
function _M0FPB4failGuE(msg, loc) {
  const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0MPB13StringBuilder13write__objectGRPB9SourceLocE(_string_builder, loc);
  const _p = " FAILED: ";
  _string_builder.val = `${_string_builder.val}${_p}`;
  _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(_string_builder, msg);
  return new _M0DTPC16result6ResultGuRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_string_builder.val));
}
function _M0MPB4Iter4IterGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(f, size_hint) {
  let size_hint$2;
  if (size_hint === undefined) {
    size_hint$2 = undefined;
  } else {
    const _Some = size_hint;
    const _n = _Some;
    size_hint$2 = _n > 0 ? _n : _M0MPB4Iter4IterN6constrS839GUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE;
  }
  return new _M0TPB4IterGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(f, size_hint$2);
}
function _M0MPB4Iter4IterGcE(f, size_hint) {
  let size_hint$2;
  if (size_hint === undefined) {
    size_hint$2 = undefined;
  } else {
    const _Some = size_hint;
    const _n = _Some;
    size_hint$2 = _n > 0 ? _n : _M0MPB4Iter4IterN6constrS851GcE;
  }
  return new _M0TPB4IterGcE(f, size_hint$2);
}
function _M0MPC16string10StringView11code__units(self) {
  const _p = self.str.length;
  let _bind;
  if (_p <= 0) {
    _bind = [];
  } else {
    const _p$2 = $make_array_len_and_init(_p, self.str.charCodeAt(0));
    let _tmp = 1;
    while (true) {
      const _p$3 = _tmp;
      if (_p$3 < _p) {
        if (_p$3 >>> 0 < _p$2.length) {
          _p$2[_p$3] = self.str.charCodeAt(_p$3);
        } else {
          $oob();
        }
        _tmp = _p$3 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _bind = _p$2;
  }
  const _bind$2 = self.start;
  const _bind$3 = self.end;
  const _bind$4 = _bind.length;
  const _bind$5 = _bind$2 < 0 ? 0 : _bind$2 > _bind$4 ? _bind$4 : _bind$2;
  const _bind$6 = _bind$3 < 0 ? 0 : _bind$3 > _bind$4 ? _bind$4 : _bind$3;
  return new _M0TPB9ArrayViewGkE(_bind, _bind$5, _bind$6 > _bind$5 ? _bind$6 : _bind$5);
}
function _M0MPC16string10StringView9to__owned(self) {
  return self.str.substring(self.start, self.end);
}
function _M0MPC16string6String20unsafe__range__equal(self, start, other, other_start, len) {
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      if (self.charCodeAt(start + i | 0) === other.charCodeAt(other_start + i | 0)) {
      } else {
        return false;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return true;
}
function _M0IPC16string10StringViewPB2Eq5equal(self, other) {
  const len = self.end - self.start | 0;
  if (len === (other.end - other.start | 0)) {
    if (self.str === other.str && self.start === other.start) {
      return true;
    }
    return _M0MPC16string6String20unsafe__range__equal(self.str, self.start, other.str, other.start, len);
  } else {
    return false;
  }
}
function _M0MPC16string10StringView16lexical__compare(self, other) {
  const self_len = self.end - self.start | 0;
  const other_len = other.end - other.start | 0;
  const min_len = self_len < other_len ? self_len : other_len;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < min_len) {
      const x = self.str.charCodeAt(self.start + i | 0);
      const y = other.str.charCodeAt(other.start + i | 0);
      if (x !== y) {
        return x < y ? -1 : 1;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return $compare_int(self_len, other_len);
}
function _M0MPC16string6String19exact__view_2einner(self, start, end) {
  const len = self.length;
  let end$2;
  if (end === undefined) {
    end$2 = len;
  } else {
    const _Some = end;
    const _end = _Some;
    end$2 = _end;
  }
  if (start >= 0 && (start <= end$2 && end$2 <= len)) {
    if (start < len) {
      const _p = self.charCodeAt(start);
      if (!(_p >= 56320 && _p <= 57343)) {
      } else {
        $panic();
      }
    }
    if (end$2 < len) {
      const _p = self.charCodeAt(end$2);
      if (!(_p >= 56320 && _p <= 57343)) {
      } else {
        $panic();
      }
    }
    return new _M0TPC16string10StringView(self, start, end$2);
  } else {
    return $panic();
  }
}
function _M0MPC16string6String24char__length__eq_2einner(self, len, start, end) {
  let end$2;
  if (end === undefined) {
    end$2 = self.length;
  } else {
    const _Some = end;
    end$2 = _Some;
  }
  let _tmp = start;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp;
    const count = _tmp$2;
    if (index < end$2 && count < len) {
      const c1 = self.charCodeAt(index);
      if (c1 >= 55296 && c1 <= 56319 && (index + 1 | 0) < end$2) {
        const c2 = self.charCodeAt(index + 1 | 0);
        if (c2 >= 56320 && c2 <= 57343) {
          _tmp = index + 2 | 0;
          _tmp$2 = count + 1 | 0;
          continue;
        } else {
          $panic("invalid surrogate pair");
        }
      }
      _tmp = index + 1 | 0;
      _tmp$2 = count + 1 | 0;
      continue;
    } else {
      return count === len && index === end$2;
    }
  }
}
function _M0MPC16string6String24char__length__ge_2einner(self, len, start, end) {
  let end$2;
  if (end === undefined) {
    end$2 = self.length;
  } else {
    const _Some = end;
    end$2 = _Some;
  }
  let _tmp = start;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp;
    const count = _tmp$2;
    if (index < end$2 && count < len) {
      const c1 = self.charCodeAt(index);
      if (c1 >= 55296 && c1 <= 56319 && (index + 1 | 0) < end$2) {
        const c2 = self.charCodeAt(index + 1 | 0);
        if (c2 >= 56320 && c2 <= 57343) {
          _tmp = index + 2 | 0;
          _tmp$2 = count + 1 | 0;
          continue;
        } else {
          $panic("invalid surrogate pair");
        }
      }
      _tmp = index + 1 | 0;
      _tmp$2 = count + 1 | 0;
      continue;
    } else {
      return count >= len;
    }
  }
}
function _M0MPC16string6String31offset__of__nth__char__backward(self, n, start_offset, end_offset) {
  let _tmp = end_offset;
  let _tmp$2 = 0;
  while (true) {
    const utf16_offset = _tmp;
    const char_count = _tmp$2;
    if ((utf16_offset - 1 | 0) >= start_offset && char_count < n) {
      const c = self.charCodeAt(utf16_offset - 1 | 0);
      if (c >= 56320 && c <= 57343) {
        _tmp = utf16_offset - 2 | 0;
        _tmp$2 = char_count + 1 | 0;
        continue;
      } else {
        _tmp = utf16_offset - 1 | 0;
        _tmp$2 = char_count + 1 | 0;
        continue;
      }
    } else {
      return char_count < n || utf16_offset < start_offset ? undefined : utf16_offset;
    }
  }
}
function _M0MPC16string6String30offset__of__nth__char__forward(self, n, start_offset, end_offset) {
  if (start_offset >= 0 && start_offset <= end_offset) {
    let _tmp = start_offset;
    let _tmp$2 = 0;
    while (true) {
      const utf16_offset = _tmp;
      const char_count = _tmp$2;
      if (utf16_offset < end_offset && char_count < n) {
        const c = self.charCodeAt(utf16_offset);
        if (c >= 55296 && c <= 56319) {
          _tmp = utf16_offset + 2 | 0;
          _tmp$2 = char_count + 1 | 0;
          continue;
        } else {
          _tmp = utf16_offset + 1 | 0;
          _tmp$2 = char_count + 1 | 0;
          continue;
        }
      } else {
        return char_count < n || utf16_offset >= end_offset ? undefined : utf16_offset;
      }
    }
  } else {
    return $panic("Invalid start index");
  }
}
function _M0MPC16string6String29offset__of__nth__char_2einner(self, i, start, end) {
  let end$2;
  if (end === undefined) {
    end$2 = self.length;
  } else {
    const _Some = end;
    end$2 = _Some;
  }
  return i >= 0 ? _M0MPC16string6String30offset__of__nth__char__forward(self, i, start, end$2) : _M0MPC16string6String31offset__of__nth__char__backward(self, -i | 0, start, end$2);
}
function _M0IPB13StringBuilderPB6Logger11write__view(self, str) {
  self.val = `${self.val}${_M0MPC16string10StringView9to__owned(str)}`;
}
function _M0IPC16string6StringPB4Show10to__string(self) {
  return self;
}
function _M0MPC16string6String6repeat(self, n) {
  if (n < 0) {
    return $panic("negative repeat count");
  } else {
    if (n === 0) {
      return "";
    } else {
      if (n === 1) {
        return self;
      } else {
        const len = self.length;
        const total = Math.imul(len, n) | 0;
        if (len === 0 || (total / n | 0) === len) {
          const buf = _M0MPB13StringBuilder21StringBuilder_2einner(total);
          const str = self;
          let _tmp = 0;
          while (true) {
            const _ = _tmp;
            if (_ < n) {
              buf.val = `${buf.val}${str}`;
              _tmp = _ + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          return buf.val;
        } else {
          return $panic("repeat result too large");
        }
      }
    }
  }
}
function _M0MPC15array5Array13Array_2einnerGRP48Kleinrat10atlaspatch3src5atlas4RectE(capacity) {
  return capacity >= 0 ? (capacity === 0 ? new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE([], 0) : new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE(new Array(capacity), 0)) : $panic("capacity must be non-negative");
}
function _M0FPB23array__growth__capacity(current, len, required) {
  if (required < len) {
    $panic("Array capacity overflow");
  }
  const start = current === 0 ? 8 : current;
  let _tmp = start;
  while (true) {
    const space = _tmp;
    if (space < required) {
      const next = Math.imul(space, 2) | 0;
      if (next <= space) {
        return required;
      }
      _tmp = next;
      continue;
    } else {
      return space;
    }
  }
}
function _M0MPC15array5Array8capacityGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self) {
  return self.buf.length;
}
function _M0MPC15array5Array8capacityGiE(self) {
  return self.buf.length;
}
function _M0MPC15array5Array14resize__bufferGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, new_capacity) {
  const old_buf = self.buf;
  self.buf = [];
  const len = self.len;
  const copy_len = len < new_capacity ? len : new_capacity;
  const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(old_buf, new_capacity, copy_len, 0, 0);
  self.buf = new_buf;
}
function _M0MPC15array5Array14resize__bufferGiE(self, new_capacity) {
  const old_buf = self.buf;
  self.buf = [];
  const len = self.len;
  const copy_len = len < new_capacity ? len : new_capacity;
  const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(old_buf, new_capacity, copy_len, 0, 0);
  self.buf = new_buf;
}
function _M0MPC15array5Array7reallocGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, required) {
  const old_cap = _M0MPC15array5Array8capacityGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self);
  const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
  _M0MPC15array5Array14resize__bufferGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, new_cap);
}
function _M0MPC15array5Array7reallocGiE(self, required) {
  const old_cap = _M0MPC15array5Array8capacityGiE(self);
  const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
  _M0MPC15array5Array14resize__bufferGiE(self, new_cap);
}
function _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, value) {
  if (self.len === self.buf.length) {
    _M0MPC15array5Array7reallocGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, self.len + 1 | 0);
  }
  const length = self.len;
  self.buf[length] = value;
  self.len = length + 1 | 0;
}
function _M0MPC15array5Array4pushGiE(self, value) {
  if (self.len === self.buf.length) {
    _M0MPC15array5Array7reallocGiE(self, self.len + 1 | 0);
  }
  const length = self.len;
  self.buf[length] = value;
  self.len = length + 1 | 0;
}
function _M0FPB36string__contains__code__unit__scalar(str, start, end, code) {
  let _tmp = start;
  while (true) {
    const i = _tmp;
    if (i < end) {
      if (str.charCodeAt(i) === code) {
        return true;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FPB28string__contains__code__unit(str, start, end, code) {
  return _M0FPB36string__contains__code__unit__scalar(str, start, end, code);
}
function _M0MPC16string10StringView20contains__code__unit(self, code) {
  return _M0FPB28string__contains__code__unit(self.str, self.start, self.end, code);
}
function _M0FPB23build__ascii__char__set(chars) {
  let bits0 = 0;
  let bits1 = 0;
  let bits2 = 0;
  let bits3 = 0;
  const _bind = chars.str;
  const _bind$2 = chars.start;
  const _bind$3 = chars.end;
  let _tmp = _bind$2;
  while (true) {
    const _string_index = _tmp;
    if (_string_index < _bind$3) {
      let _decoded_next_string_index;
      let _decoded_char;
      _L: {
        const _bind$4 = _bind.charCodeAt(_string_index);
        if (_bind$4 >= 55296 && _bind$4 <= 56319 && (_string_index + 1 | 0) < _bind$3) {
          const _bind$5 = _bind.charCodeAt(_string_index + 1 | 0);
          if (_bind$5 >= 56320 && _bind$5 <= 57343) {
            const _tmp$2 = _string_index + 2 | 0;
            const _p = (((Math.imul(_bind$4 - 55296 | 0, 1024) | 0) + _bind$5 | 0) - 56320 | 0) + 65536 | 0;
            _decoded_next_string_index = _tmp$2;
            _decoded_char = _p;
            break _L;
          } else {
            const _tmp$2 = _string_index + 1 | 0;
            const _p = _bind$4;
            _decoded_next_string_index = _tmp$2;
            _decoded_char = _p;
            break _L;
          }
        } else {
          const _tmp$2 = _string_index + 1 | 0;
          const _p = _bind$4;
          _decoded_next_string_index = _tmp$2;
          _decoded_char = _p;
          break _L;
        }
      }
      const code = _decoded_char;
      if (code >>> 0 < 128 >>> 0) {
        const bit = 1 << (code & 31);
        const _bind$4 = code >>> 5 | 0;
        switch (_bind$4) {
          case 0: {
            bits0 = bits0 | bit;
            break;
          }
          case 1: {
            bits1 = bits1 | bit;
            break;
          }
          case 2: {
            bits2 = bits2 | bit;
            break;
          }
          default: {
            bits3 = bits3 | bit;
          }
        }
      } else {
        return undefined;
      }
      _tmp = _decoded_next_string_index;
      continue;
    } else {
      break;
    }
  }
  return { _0: bits0, _1: bits1, _2: bits2, _3: bits3 };
}
function _M0FPB26ascii__char__set__contains(bits0, bits1, bits2, bits3, code) {
  if (code >>> 0 < 128 >>> 0) {
    const bit = 1 << (code & 31);
    const _bind = code >>> 5 | 0;
    switch (_bind) {
      case 0: {
        return (bits0 & bit) !== 0;
      }
      case 1: {
        return (bits1 & bit) !== 0;
      }
      case 2: {
        return (bits2 & bit) !== 0;
      }
      default: {
        return (bits3 & bit) !== 0;
      }
    }
  } else {
    return false;
  }
}
function _M0MPC16string10StringView27contains__any__ascii__chars(self, bits0, bits1, bits2, bits3) {
  const _bind = self.str;
  const _bind$2 = self.start;
  const _bind$3 = self.end;
  let _tmp = _bind$2;
  while (true) {
    const _string_index = _tmp;
    if (_string_index < _bind$3) {
      let _decoded_next_string_index;
      let _decoded_char;
      _L: {
        const _bind$4 = _bind.charCodeAt(_string_index);
        if (_bind$4 >= 55296 && _bind$4 <= 56319 && (_string_index + 1 | 0) < _bind$3) {
          const _bind$5 = _bind.charCodeAt(_string_index + 1 | 0);
          if (_bind$5 >= 56320 && _bind$5 <= 57343) {
            const _tmp$2 = _string_index + 2 | 0;
            const _p = (((Math.imul(_bind$4 - 55296 | 0, 1024) | 0) + _bind$5 | 0) - 56320 | 0) + 65536 | 0;
            _decoded_next_string_index = _tmp$2;
            _decoded_char = _p;
            break _L;
          } else {
            const _tmp$2 = _string_index + 1 | 0;
            const _p = _bind$4;
            _decoded_next_string_index = _tmp$2;
            _decoded_char = _p;
            break _L;
          }
        } else {
          const _tmp$2 = _string_index + 1 | 0;
          const _p = _bind$4;
          _decoded_next_string_index = _tmp$2;
          _decoded_char = _p;
          break _L;
        }
      }
      if (_M0FPB26ascii__char__set__contains(bits0, bits1, bits2, bits3, _decoded_char)) {
        return true;
      }
      _tmp = _decoded_next_string_index;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FPB28string__contains__any__ascii(str, start, end, _chars, bits0, bits1, bits2, bits3) {
  return _M0MPC16string10StringView27contains__any__ascii__chars(new _M0TPC16string10StringView(str, start, end), bits0, bits1, bits2, bits3);
}
function _M0MPC16string10StringView14contains__char(self, c) {
  const len = self.end - self.start | 0;
  if (len > 0) {
    const c$2 = c;
    if (c$2 >= 0 && c$2 <= 65535) {
      return _M0MPC16string10StringView20contains__code__unit(self, c$2 & 65535);
    } else {
      if (c$2 < 0) {
        return false;
      } else {
        if (len >= 2) {
          const adj = c$2 - 65536 | 0;
          const high = 55296 + (adj >> 10) | 0;
          if (high <= 65535) {
            const high$2 = high & 65535;
            const low = (56320 + (adj & 1023) | 0) & 65535;
            let _tmp = 0;
            while (true) {
              const i = _tmp;
              if (i < (len - 1 | 0)) {
                if (self.str.charCodeAt(self.start + i | 0) === high$2) {
                  if (self.str.charCodeAt(self.start + (i + 1 | 0) | 0) === low) {
                    return true;
                  }
                  _tmp = i + 2 | 0;
                  continue;
                }
                _tmp = i + 1 | 0;
                continue;
              } else {
                break;
              }
            }
          } else {
            return false;
          }
        } else {
          return false;
        }
      }
    }
    return false;
  } else {
    return false;
  }
}
function _M0MPC16string10StringView13contains__any(self, chars) {
  if ((chars.end - chars.start | 0) === 0) {
    return false;
  } else {
    if (_M0MPC16string6String24char__length__eq_2einner(chars.str, 1, chars.start, chars.end)) {
      const _c = _M0MPC16string6String16unsafe__char__at(chars.str, _M0MPC16string6String29offset__of__nth__char_2einner(chars.str, 0, chars.start, chars.end));
      return _M0MPC16string10StringView14contains__char(self, _c);
    } else {
      const _bind = _M0FPB23build__ascii__char__set(chars);
      if (_bind === undefined) {
        const _bind$2 = self.str;
        const _bind$3 = self.start;
        const _bind$4 = self.end;
        let _tmp = _bind$3;
        while (true) {
          const _string_index = _tmp;
          if (_string_index < _bind$4) {
            let _decoded_next_string_index;
            let _decoded_char;
            _L: {
              const _bind$5 = _bind$2.charCodeAt(_string_index);
              if (_bind$5 >= 55296 && _bind$5 <= 56319 && (_string_index + 1 | 0) < _bind$4) {
                const _bind$6 = _bind$2.charCodeAt(_string_index + 1 | 0);
                if (_bind$6 >= 56320 && _bind$6 <= 57343) {
                  const _tmp$2 = _string_index + 2 | 0;
                  const _p = (((Math.imul(_bind$5 - 55296 | 0, 1024) | 0) + _bind$6 | 0) - 56320 | 0) + 65536 | 0;
                  _decoded_next_string_index = _tmp$2;
                  _decoded_char = _p;
                  break _L;
                } else {
                  const _tmp$2 = _string_index + 1 | 0;
                  const _p = _bind$5;
                  _decoded_next_string_index = _tmp$2;
                  _decoded_char = _p;
                  break _L;
                }
              } else {
                const _tmp$2 = _string_index + 1 | 0;
                const _p = _bind$5;
                _decoded_next_string_index = _tmp$2;
                _decoded_char = _p;
                break _L;
              }
            }
            if (_M0MPC16string10StringView14contains__char(chars, _decoded_char)) {
              return true;
            }
            _tmp = _decoded_next_string_index;
            continue;
          } else {
            return false;
          }
        }
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _bits0 = _x._0;
        const _bits1 = _x._1;
        const _bits2 = _x._2;
        const _bits3 = _x._3;
        return _M0FPB28string__contains__any__ascii(self.str, self.start, self.end, chars, _bits0, _bits1, _bits2, _bits3);
      }
    }
  }
}
function _M0MPC16string6String13contains__any(self, chars) {
  return _M0MPC16string10StringView13contains__any(new _M0TPC16string10StringView(self, 0, self.length), chars);
}
function _M0MPC16string6String4iter(self) {
  const len = self.length;
  const index = new _M0TPB8MutLocalGiE(0);
  return _M0MPB4Iter4IterGcE(() => {
    if (index.val < len) {
      const c1 = self.charCodeAt(index.val);
      if (c1 >= 55296 && c1 <= 56319 && (index.val + 1 | 0) < len) {
        const c2 = self.charCodeAt(index.val + 1 | 0);
        if (c2 >= 56320 && c2 <= 57343) {
          const c = _M0FPB32code__point__of__surrogate__pair(c1, c2);
          index.val = index.val + 2 | 0;
          return c;
        }
      }
      index.val = index.val + 1 | 0;
      return c1;
    } else {
      return -1;
    }
  }, undefined);
}
function _M0MPC16string10StringView3get(self, idx) {
  return idx >= 0 && idx < (self.end - self.start | 0) ? self.str.charCodeAt(self.start + idx | 0) : -1;
}
function _M0MPC16string10StringView9get__char(self, idx) {
  if (idx >= 0 && idx < (self.end - self.start | 0)) {
    const c = self.str.charCodeAt(self.start + idx | 0);
    if (c >= 55296 && c <= 56319) {
      if ((idx + 1 | 0) < (self.end - self.start | 0)) {
        const next = self.str.charCodeAt(self.start + (idx + 1 | 0) | 0);
        return next >= 56320 && next <= 57343 ? _M0FPB32code__point__of__surrogate__pair(c, next) : -1;
      } else {
        return -1;
      }
    } else {
      return c >= 56320 && c <= 57343 ? -1 : c;
    }
  } else {
    return -1;
  }
}
function _M0MPC16string6String16lexical__compare(self, other) {
  return _M0MPC16string10StringView16lexical__compare(new _M0TPC16string10StringView(self, 0, self.length), new _M0TPC16string10StringView(other, 0, other.length));
}
function _M0IPC13int3IntPB4Show10to__string(self) {
  return _M0MPC13int3Int18to__string_2einner(self, 10);
}
function _M0MPC15array5Array20unsafe__make__uninitGlE(len) {
  return new _M0TPB5ArrayGlE(new Array(len), len);
}
function _M0MPC15array5Array20unsafe__make__uninitGiE(len) {
  return new _M0TPB5ArrayGiE(new Array(len), len);
}
function _M0MPC15array5Array20unsafe__make__uninitGbE(len) {
  return new _M0TPB5ArrayGbE(new Array(len), len);
}
function _M0MPC15array9ArrayView16lexical__compareGlE(self, other) {
  const self_len = self.end - self.start | 0;
  const other_len = other.end - other.start | 0;
  const min_len = self_len < other_len ? self_len : other_len;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < min_len) {
      const cmp = $compare_int64(self.buf[self.start + i | 0], other.buf[other.start + i | 0]);
      if (cmp !== 0) {
        return cmp;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return $compare_int(self_len, other_len);
}
function _M0IPC16option6OptionPB2Eq5equalGRPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(self, other) {
  if (self === undefined) {
    return other === undefined;
  } else {
    const _Some = self;
    const _x = _Some;
    if (other === undefined) {
      return false;
    } else {
      const _Some$2 = other;
      const _y = _Some$2;
      return _x.key === _y.key;
    }
  }
}
function _M0IPC16option6OptionPB2Eq5equalGRPC111sorted__map4NodeGiiEE(self, other) {
  if (self === undefined) {
    return other === undefined;
  } else {
    const _Some = self;
    const _x = _Some;
    if (other === undefined) {
      return false;
    } else {
      const _Some$2 = other;
      const _y = _Some$2;
      return _x.key === _y.key;
    }
  }
}
function _M0MPC16option6Option10unwrap__orGlE(self, default$$) {
  if (self === undefined) {
    return default$$;
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option10unwrap__orGcE(self, default$$) {
  if (self === -1) {
    return default$$;
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option10unwrap__orGiE(self, default$$) {
  if (self === undefined) {
    return default$$;
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option16unwrap__or__elseGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteEE(self, default$$) {
  if (self === undefined) {
    return default$$();
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option3mapGRP48Kleinrat10atlaspatch3src5atlas6LayoutRP48Kleinrat10atlaspatch3src5atlas6LayoutE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRPC16string10StringViewsE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRPC111sorted__map4NodeGiiEUiiEE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0FPB21calc__grow__threshold(capacity) {
  return (Math.imul(capacity / 16 | 0, 13) | 0) + ((Math.imul(capacity % 16 | 0, 13) | 0) / 16 | 0) | 0;
}
function _M0MPC13int3Int20next__power__of__two(self) {
  if (self >= 0) {
    if (self <= 1) {
      return 1;
    }
    if (self > 1073741824) {
      return 1073741824;
    }
    return (2147483647 >> (Math.clz32(self - 1 | 0) - 1 | 0)) + 1 | 0;
  } else {
    return $panic();
  }
}
function _M0FPB8new__mapGiiE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGiiE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGsRPC14json4JsonE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGsRPC14json4JsonE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGibE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGibE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGsbE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGsbE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGliE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGliE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB21capacity__for__length(length) {
  if (length <= _M0FPB21calc__grow__threshold(1073741824)) {
    let capacity = _M0MPC13int3Int20next__power__of__two(length);
    if (length > _M0FPB21calc__grow__threshold(capacity)) {
      capacity = Math.imul(capacity, 2) | 0;
    }
    return capacity;
  } else {
    return $panic("Map capacity overflow");
  }
}
function _M0MPB3Map20add__entry__to__tailGiiE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGibE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGsbE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGliE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map10set__entryGiiE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGsRPC14json4JsonE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGibE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGsbE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGliE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10push__awayGiiE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGiiE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGiiE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGsRPC14json4JsonE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGsRPC14json4JsonE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGibE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGibE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGibE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGsbE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGsbE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGsbE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGliE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGliE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGliE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGiiE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGiiE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGiiE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGiiE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGsRPC14json4JsonE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGibE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGibE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGibE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGibE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGsbE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGsbE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGsbE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGsbE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGliE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGliE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGliE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGliE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map4growGiiE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGiiE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGsRPC14json4JsonE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGsRPC14json4JsonE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGibE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGibE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGsbE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGsbE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGliE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGliE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGiiE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGiiE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGiiE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGiiE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGiiE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGiiE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGiiE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGiiE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRPC14json4JsonE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPC14json4JsonE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRPC14json4JsonE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRPC14json4JsonE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGssE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPC14json4JsonE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGssE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGssE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGibE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGibE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGibE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGibE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGibE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGibE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGibE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGibE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsbE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsbE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsbE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsbE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsbE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsbE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsbE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsbE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGliE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGliE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGliE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGliE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && BigInt.asUintN(64, _curr_entry.key) === BigInt.asUintN(64, key)) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGliE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGliE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGliE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGliE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPC14json4JsonE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPC14json4JsonE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPC14json4JsonE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      let _tmp$3;
      if (_curr_entry.hash === hash) {
        const _p = _curr_entry.key;
        _tmp$3 = _p._0 === key._0 && (_p._1 === key._1 && _p._2 === key._2);
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3setGiiE(self, key, value) {
  _M0MPB3Map15set__with__hashGiiE(self, key, value, _M0IPC13int3IntPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRPC14json4JsonE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRPC14json4JsonE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGssE(self, key, value) {
  _M0MPB3Map15set__with__hashGssE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGibE(self, key, value) {
  _M0MPB3Map15set__with__hashGibE(self, key, value, _M0IPC13int3IntPB4Hash4hash(key));
}
function _M0MPB3Map3setGsbE(self, key, value) {
  _M0MPB3Map15set__with__hashGsbE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGliE(self, key, value) {
  _M0MPB3Map15set__with__hashGliE(self, key, value, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map3setGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, key, value) {
  _M0MPB3Map15set__with__hashGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, key, value, _M0IPC13int3IntPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, key, value) {
  _M0MPB3Map15set__with__hashGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, key, value, _M0IPC13int3IntPB4Hash4hash(key));
}
function _M0MPB3Map3setGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, value) {
  _M0MPB3Map15set__with__hashGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, value, _M0IP016_24default__implPB4Hash4hashGUiisEE(key));
}
function _M0MPB3Map3MapGiiE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGiiE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGiiE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRPC14json4JsonE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRPC14json4JsonE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGssE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGssE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGibE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGibE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGibE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsbE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsbE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsbE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGliE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGliE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGliE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3getGiiE(self, key) {
  const hash = _M0IPC13int3IntPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGssE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRPC14json4JsonE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, key) {
  const hash = _M0IPC13int3IntPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key) {
  const hash = _M0IP016_24default__implPB4Hash4hashGUiisEE(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      let _tmp$3;
      if (_entry.hash === hash) {
        const _p = _entry.key;
        _tmp$3 = _p._0 === key._0 && (_p._1 === key._1 && _p._2 === key._2);
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map2atGssE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      $panic();
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i <= _entry.psl) {
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      } else {
        $panic();
      }
    }
    continue;
  }
}
function _M0MPB3Map2atGliE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      $panic();
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return _entry.value;
      }
      if (i <= _entry.psl) {
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      } else {
        $panic();
      }
    }
    continue;
  }
}
function _M0MPB3Map2atGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      $panic();
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i <= _entry.psl) {
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      } else {
        $panic();
      }
    }
    continue;
  }
}
function _M0MPB3Map13get__or__initGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, key, default$$) {
  const hash = _M0IPC13int3IntPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      break;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        break;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
  const new_value = default$$();
  _M0MPB3Map15set__with__hashGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(self, key, new_value, hash);
  return new_value;
}
function _M0MPB3Map13get__or__initGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, key, default$$) {
  const hash = _M0IPC13int3IntPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      break;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        break;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
  const new_value = default$$();
  _M0MPB3Map15set__with__hashGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self, key, new_value, hash);
  return new_value;
}
function _M0MPB3Map13get__or__initGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, default$$) {
  const hash = _M0IP016_24default__implPB4Hash4hashGUiisEE(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      break;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      let _tmp$3;
      if (_entry.hash === hash) {
        const _p = _entry.key;
        _tmp$3 = _p._0 === key._0 && (_p._1 === key._1 && _p._2 === key._2);
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        break;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
  const new_value = default$$();
  _M0MPB3Map15set__with__hashGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, new_value, hash);
  return new_value;
}
function _M0MPB3Map8containsGsRPC14json4JsonE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGibE(self, key) {
  const hash = _M0IPC13int3IntPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsbE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGliE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map13remove__entryGsRPC14json4JsonE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map11shift__backGsRPC14json4JsonE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGsRPC14json4JsonE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map18remove__with__hashGsRPC14json4JsonE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGsRPC14json4JsonE(self, _entry);
        _M0MPB3Map11shift__backGsRPC14json4JsonE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGsRPC14json4JsonE(self, _entry);
        _M0MPB3Map11shift__backGsRPC14json4JsonE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map6removeGsRPC14json4JsonE(self, key) {
  _M0MPB3Map18remove__with__hashGsRPC14json4JsonE(self, key, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map6removeGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key) {
  _M0MPB3Map18remove__with__hashGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self, key, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map4iterGsRPC14json4JsonE(self) {
  const curr_entry = new _M0TPB8MutLocalGORPB5EntryGsRPC14json4JsonEE(self.head);
  const len = self.size;
  const remaining = new _M0TPB8MutLocalGiE(len);
  return _M0MPB4Iter4IterGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(() => {
    _L: {
      if (remaining.val > 0) {
        const _bind = curr_entry.val;
        if (_bind === undefined) {
          break _L;
        } else {
          const _Some = _bind;
          const _x = _Some;
          const _key = _x.key;
          const _value = _x.value;
          const _next = _x.next;
          curr_entry.val = _next;
          remaining.val = remaining.val - 1 | 0;
          return { _0: _key, _1: _value };
        }
      } else {
        break _L;
      }
    }
    return undefined;
  }, len);
}
function _M0MPB3Map4iterGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self) {
  const curr_entry = new _M0TPB8MutLocalGORPB5EntryGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEEE(self.head);
  const len = self.size;
  const remaining = new _M0TPB8MutLocalGiE(len);
  return _M0MPB4Iter4IterGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(() => {
    _L: {
      if (remaining.val > 0) {
        const _bind = curr_entry.val;
        if (_bind === undefined) {
          break _L;
        } else {
          const _Some = _bind;
          const _x = _Some;
          const _key = _x.key;
          const _value = _x.value;
          const _next = _x.next;
          curr_entry.val = _next;
          remaining.val = remaining.val - 1 | 0;
          return { _0: _key, _1: _value };
        }
      } else {
        break _L;
      }
    }
    return undefined;
  }, len);
}
function _M0MPB3Map5iter2GsRPC14json4JsonE(self) {
  return _M0MPB3Map4iterGsRPC14json4JsonE(self);
}
function _M0MPB3Map5iter2GiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self) {
  return _M0MPB3Map4iterGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self);
}
function _M0MPB5Iter24nextGsRPC14json4JsonE(self) {
  return _M0MPB4Iter4nextGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self);
}
function _M0MPB5Iter24nextGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(self) {
  return _M0MPB4Iter4nextGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self);
}
function _M0IPC15int645Int64PB4Hash4hash(self) {
  return _M0IPC16uint646UInt64PB4Hash4hash(self);
}
function _M0MPB6Hasher15combine__string(self, value) {
  const _bind = value.length;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      _M0MPB6Hasher13combine__uint(self, value.charCodeAt(i));
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0IPC16string6StringPB4Hash13hash__combine(self, hasher) {
  _M0MPB6Hasher15combine__string(hasher, self);
}
function _M0IPC16string6StringPB4Hash4hash(self) {
  let acc = (_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0;
  const _bind = self.length;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      acc = (acc >>> 0) + (4 >>> 0) | 0;
      const v = self.charCodeAt(i);
      acc = _M0FPB13consume4__acc(acc, v);
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0FPB13finalize__acc(acc);
}
function _M0IPC13int3IntPB4Hash13hash__combine(self, hasher) {
  _M0MPB6Hasher12combine__int(hasher, self);
}
function _M0IPC13int3IntPB4Hash4hash(self) {
  const acc = (((_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0) >>> 0) + (4 >>> 0) | 0;
  return _M0FPB13finalize__acc(_M0FPB13consume4__acc(acc, self));
}
function _M0IPC16uint646UInt64PB4Hash4hash(self) {
  const acc = (((_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0) >>> 0) + (8 >>> 0) | 0;
  const low = Number(BigInt.asUintN(32, BigInt.asUintN(64, self & 4294967295n))) | 0;
  const high = Number(BigInt.asUintN(32, BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, self) >> BigInt(32 & 63)) & 4294967295n))) | 0;
  const acc$2 = _M0FPB13consume4__acc(acc, low);
  const acc$3 = _M0FPB13consume4__acc(acc$2, high);
  return _M0FPB13finalize__acc(acc$3);
}
function _M0IPB7FailurePB4Show6output(self, logger) {
  const _Failure = self;
  const _msg = _Failure._0;
  logger.method_table.method_0(logger.self, "Failure: ");
  logger.method_table.method_0(logger.self, _msg);
}
function _M0IPC15error5ErrorPB4Show10to__string(self) {
  return _M0FP15Error10to__string(self);
}
function _M0MPC16double6Double7to__int(self) {
  return self !== self ? 0 : self >= 2147483647 ? 2147483647 : self <= -2147483648 ? -2147483648 : self | 0;
}
function _M0MPC16double6Double5trunc(_tmp) {
  return Math.trunc(_tmp);
}
function _M0MPC16double6Double5floor(_tmp) {
  return Math.floor(_tmp);
}
function _M0IPC16double6DoublePB4Show10to__string(self) {
  return String(self);
}
function _M0MPC14char4Char7to__hex(char) {
  const code = char;
  return code >= 0 && code <= 255 ? _M0MPC14byte4Byte7to__hex(code & 255) : code <= 65535 ? `${_M0MPC14byte4Byte7to__hex(code >> 8 & 255)}${_M0MPC14byte4Byte7to__hex(code & 255)}` : `${_M0MPC14byte4Byte7to__hex(code >> 16 & 255)}${_M0MPC14byte4Byte7to__hex(code >> 8 & 255)}${_M0MPC14byte4Byte7to__hex(code & 255)}`;
}
function _M0MPC14char4Char11is__control(self) {
  return self >= 0 && self <= 31 ? true : self >= 127 && self <= 159;
}
function _M0MPC14char4Char13is__printable(self) {
  if (_M0MPC14char4Char11is__control(self)) {
    return false;
  }
  const self$2 = self;
  _L: {
    _L$2: {
      if (self$2 >= 57344 && self$2 <= 63743) {
        break _L$2;
      } else {
        if (self$2 >= 983040 && self$2 <= 1048573) {
          break _L$2;
        } else {
          if (self$2 >= 1048576 && self$2 <= 1114109) {
            break _L$2;
          }
        }
      }
      break _L;
    }
    return false;
  }
  _L$2: {
    _L$3: {
      if (self$2 === 173) {
        break _L$3;
      } else {
        if (self$2 >= 1536 && self$2 <= 1541) {
          break _L$3;
        } else {
          if (self$2 === 1564) {
            break _L$3;
          } else {
            if (self$2 === 1757) {
              break _L$3;
            } else {
              if (self$2 === 1807) {
                break _L$3;
              } else {
                if (self$2 >= 2192 && self$2 <= 2193) {
                  break _L$3;
                } else {
                  if (self$2 === 2274) {
                    break _L$3;
                  } else {
                    if (self$2 === 6158) {
                      break _L$3;
                    } else {
                      if (self$2 >= 8203 && self$2 <= 8207) {
                        break _L$3;
                      } else {
                        if (self$2 >= 8234 && self$2 <= 8238) {
                          break _L$3;
                        } else {
                          if (self$2 >= 8288 && self$2 <= 8292) {
                            break _L$3;
                          } else {
                            if (self$2 >= 8294 && self$2 <= 8303) {
                              break _L$3;
                            } else {
                              if (self$2 === 65279) {
                                break _L$3;
                              } else {
                                if (self$2 >= 65529 && self$2 <= 65531) {
                                  break _L$3;
                                } else {
                                  if (self$2 === 69821) {
                                    break _L$3;
                                  } else {
                                    if (self$2 === 69837) {
                                      break _L$3;
                                    } else {
                                      if (self$2 >= 78896 && self$2 <= 78911) {
                                        break _L$3;
                                      } else {
                                        if (self$2 >= 113824 && self$2 <= 113827) {
                                          break _L$3;
                                        } else {
                                          if (self$2 >= 119155 && self$2 <= 119162) {
                                            break _L$3;
                                          } else {
                                            if (self$2 === 917505) {
                                              break _L$3;
                                            } else {
                                              if (self$2 >= 917536 && self$2 <= 917631) {
                                                break _L$3;
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      break _L$2;
    }
    return false;
  }
  if (55296 <= self$2 && self$2 <= 57343) {
    return false;
  }
  if (self$2 === 8232 || self$2 === 8233) {
    return false;
  }
  _L$3: {
    _L$4: {
      if (self$2 >= 64976 && self$2 <= 65007) {
        break _L$4;
      } else {
        if (self$2 >= 65534 && self$2 <= 65535) {
          break _L$4;
        } else {
          if (self$2 >= 131070 && self$2 <= 131071) {
            break _L$4;
          } else {
            if (self$2 >= 196606 && self$2 <= 196607) {
              break _L$4;
            } else {
              if (self$2 >= 262142 && self$2 <= 262143) {
                break _L$4;
              } else {
                if (self$2 >= 327678 && self$2 <= 327679) {
                  break _L$4;
                } else {
                  if (self$2 >= 393214 && self$2 <= 393215) {
                    break _L$4;
                  } else {
                    if (self$2 >= 458750 && self$2 <= 458751) {
                      break _L$4;
                    } else {
                      if (self$2 >= 524286 && self$2 <= 524287) {
                        break _L$4;
                      } else {
                        if (self$2 >= 589822 && self$2 <= 589823) {
                          break _L$4;
                        } else {
                          if (self$2 >= 655358 && self$2 <= 655359) {
                            break _L$4;
                          } else {
                            if (self$2 >= 720894 && self$2 <= 720895) {
                              break _L$4;
                            } else {
                              if (self$2 >= 786430 && self$2 <= 786431) {
                                break _L$4;
                              } else {
                                if (self$2 >= 851966 && self$2 <= 851967) {
                                  break _L$4;
                                } else {
                                  if (self$2 >= 917502 && self$2 <= 917503) {
                                    break _L$4;
                                  } else {
                                    if (self$2 >= 983038 && self$2 <= 983039) {
                                      break _L$4;
                                    } else {
                                      if (self$2 >= 1048574 && self$2 <= 1048575) {
                                        break _L$4;
                                      } else {
                                        if (self$2 >= 1114110 && self$2 <= 1114111) {
                                          break _L$4;
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      break _L$3;
    }
    return false;
  }
  return true;
}
function _M0MPC14char4Char18escape__to_2einner(self, logger, quote) {
  if (quote) {
    logger.method_table.method_3(logger.self, 39);
  }
  _L: {
    _L$2: {
      if (self === 39) {
        break _L$2;
      } else {
        if (self === 92) {
          break _L$2;
        } else {
          if (self === 10) {
            logger.method_table.method_0(logger.self, "\\n");
          } else {
            if (self === 13) {
              logger.method_table.method_0(logger.self, "\\r");
            } else {
              if (self === 8) {
                logger.method_table.method_0(logger.self, "\\b");
              } else {
                if (self === 9) {
                  logger.method_table.method_0(logger.self, "\\t");
                } else {
                  if (self >= 32 && self <= 126) {
                    logger.method_table.method_3(logger.self, self);
                  } else {
                    if (!_M0MPC14char4Char13is__printable(self)) {
                      logger.method_table.method_0(logger.self, "\\u{");
                      logger.method_table.method_4(logger.self, { self: _M0MPC14char4Char7to__hex(self), method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
                      logger.method_table.method_0(logger.self, "}");
                    } else {
                      logger.method_table.method_3(logger.self, self);
                    }
                  }
                }
              }
            }
          }
        }
      }
      break _L;
    }
    logger.method_table.method_3(logger.self, 92);
    logger.method_table.method_3(logger.self, self);
  }
  if (quote) {
    logger.method_table.method_3(logger.self, 39);
    return;
  } else {
    return;
  }
}
function _M0MPC14char4Char14escape_2einner(self, quote) {
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0MPC14char4Char18escape__to_2einner(self, { self: buf, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger }, quote);
  return buf.val;
}
function _M0MPC15array12MutArrayView4swapGlE(arr, i, j) {
  const temp = arr.buf[arr.start + i | 0];
  arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
  arr.buf[arr.start + j | 0] = temp;
}
function _M0MPC15array12MutArrayView4swapGiE(arr, i, j) {
  const temp = arr.buf[arr.start + i | 0];
  arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
  arr.buf[arr.start + j | 0] = temp;
}
function _M0MPC15array12MutArrayView5sliceGlE(arr, start, end) {
  const _bind = arr.end - arr.start | 0;
  if (start < 0 || (start > end || end > _bind)) {
    $panic();
  }
  return new _M0TPB12MutArrayViewGlE(arr.buf, start + arr.start | 0, end + arr.start | 0);
}
function _M0MPC15array12MutArrayView5sliceGiE(arr, start, end) {
  const _bind = arr.end - arr.start | 0;
  if (start < 0 || (start > end || end > _bind)) {
    $panic();
  }
  return new _M0TPB12MutArrayViewGiE(arr.buf, start + arr.start | 0, end + arr.start | 0);
}
function _M0MPC15array12MutArrayView14rev__in__placeGlE(arr) {
  const len = arr.end - arr.start | 0;
  const mid_len = len / 2 | 0;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < mid_len) {
      const j = (len - i | 0) - 1 | 0;
      const temp = arr.buf[arr.start + i | 0];
      arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
      arr.buf[arr.start + j | 0] = temp;
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0MPC15array12MutArrayView14rev__in__placeGiE(arr) {
  const len = arr.end - arr.start | 0;
  const mid_len = len / 2 | 0;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < mid_len) {
      const j = (len - i | 0) - 1 | 0;
      const temp = arr.buf[arr.start + i | 0];
      arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
      arr.buf[arr.start + j | 0] = temp;
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__get__limit(len) {
  let _tmp = len;
  let _tmp$2 = 0;
  while (true) {
    const len$2 = _tmp;
    const limit = _tmp$2;
    if (len$2 > 0) {
      _tmp = len$2 / 2 | 0;
      _tmp$2 = limit + 1 | 0;
      continue;
    } else {
      return limit;
    }
  }
}
function _M0FPB19fixed__bubble__sortGlE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && BigInt.asIntN(64, arr.buf[arr.start + (j - 1 | 0) | 0]) > BigInt.asIntN(64, arr.buf[arr.start + j | 0])) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB19fixed__bubble__sortGUiiiiEE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && _M0IP016_24default__implPB7Compare2gtGUiiiiEE(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0])) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB19fixed__bubble__sortGiE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && arr.buf[arr.start + (j - 1 | 0) | 0] > arr.buf[arr.start + j | 0]) {
          _M0MPC15array12MutArrayView4swapGiE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB19fixed__bubble__sortGUiliEE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && _M0IP016_24default__implPB7Compare2gtGUiliEE(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0])) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB20fixed__choose__pivotN7sort__2S2925GlE(_env, a, b) {
  const arr = _env._1;
  const swaps = _env._0;
  if (BigInt.asIntN(64, arr.buf[arr.start + a | 0]) > BigInt.asIntN(64, arr.buf[arr.start + b | 0])) {
    _M0MPC15array12MutArrayView4swapGlE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB20fixed__choose__pivotN7sort__3S2926GlE(_env, a, b, c) {
  _M0FPB20fixed__choose__pivotN7sort__2S2925GlE(_env, a, b);
  _M0FPB20fixed__choose__pivotN7sort__2S2925GlE(_env, b, c);
  _M0FPB20fixed__choose__pivotN7sort__2S2925GlE(_env, a, b);
}
function _M0FPB20fixed__choose__pivotN7sort__2S2943GUiiiiEE(_env, a, b) {
  const arr = _env._1;
  const swaps = _env._0;
  if (_M0IP016_24default__implPB7Compare2gtGUiiiiEE(arr.buf[arr.start + a | 0], arr.buf[arr.start + b | 0])) {
    _M0MPC15array12MutArrayView4swapGlE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB20fixed__choose__pivotN7sort__3S2944GUiiiiEE(_env, a, b, c) {
  _M0FPB20fixed__choose__pivotN7sort__2S2943GUiiiiEE(_env, a, b);
  _M0FPB20fixed__choose__pivotN7sort__2S2943GUiiiiEE(_env, b, c);
  _M0FPB20fixed__choose__pivotN7sort__2S2943GUiiiiEE(_env, a, b);
}
function _M0FPB20fixed__choose__pivotN7sort__2S2961GiE(_env, a, b) {
  const arr = _env._1;
  const swaps = _env._0;
  if (arr.buf[arr.start + a | 0] > arr.buf[arr.start + b | 0]) {
    _M0MPC15array12MutArrayView4swapGiE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB20fixed__choose__pivotN7sort__3S2962GiE(_env, a, b, c) {
  _M0FPB20fixed__choose__pivotN7sort__2S2961GiE(_env, a, b);
  _M0FPB20fixed__choose__pivotN7sort__2S2961GiE(_env, b, c);
  _M0FPB20fixed__choose__pivotN7sort__2S2961GiE(_env, a, b);
}
function _M0FPB20fixed__choose__pivotN7sort__2S2979GUiliEE(_env, a, b) {
  const arr = _env._1;
  const swaps = _env._0;
  if (_M0IP016_24default__implPB7Compare2gtGUiliEE(arr.buf[arr.start + a | 0], arr.buf[arr.start + b | 0])) {
    _M0MPC15array12MutArrayView4swapGlE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB20fixed__choose__pivotN7sort__3S2980GUiliEE(_env, a, b, c) {
  _M0FPB20fixed__choose__pivotN7sort__2S2979GUiliEE(_env, a, b);
  _M0FPB20fixed__choose__pivotN7sort__2S2979GUiliEE(_env, b, c);
  _M0FPB20fixed__choose__pivotN7sort__2S2979GUiliEE(_env, a, b);
}
function _M0FPB20fixed__choose__pivotGlE(arr) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: swaps, _1: arr };
    if (len > 50) {
      _M0FPB20fixed__choose__pivotN7sort__3S2926GlE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2926GlE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2926GlE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB20fixed__choose__pivotN7sort__3S2926GlE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGlE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB20fixed__choose__pivotGUiiiiEE(arr) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: swaps, _1: arr };
    if (len > 50) {
      _M0FPB20fixed__choose__pivotN7sort__3S2944GUiiiiEE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2944GUiiiiEE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2944GUiiiiEE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB20fixed__choose__pivotN7sort__3S2944GUiiiiEE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGlE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB20fixed__choose__pivotGiE(arr) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: swaps, _1: arr };
    if (len > 50) {
      _M0FPB20fixed__choose__pivotN7sort__3S2962GiE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2962GiE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2962GiE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB20fixed__choose__pivotN7sort__3S2962GiE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGiE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB20fixed__choose__pivotGUiliEE(arr) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: swaps, _1: arr };
    if (len > 50) {
      _M0FPB20fixed__choose__pivotN7sort__3S2980GUiliEE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2980GUiliEE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB20fixed__choose__pivotN7sort__3S2980GUiliEE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB20fixed__choose__pivotN7sort__3S2980GUiliEE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGlE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB17fixed__sift__downGlE(arr, index) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && BigInt.asIntN(64, arr.buf[arr.start + child | 0]) < BigInt.asIntN(64, arr.buf[arr.start + (child + 1 | 0) | 0]) ? child + 1 | 0 : child;
      if (BigInt.asIntN(64, arr.buf[arr.start + index$2 | 0]) >= BigInt.asIntN(64, arr.buf[arr.start + child$2 | 0])) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGlE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__sift__downGUiiiiEE(arr, index) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && _M0IP016_24default__implPB7Compare2ltGUiiiiEE(arr.buf[arr.start + child | 0], arr.buf[arr.start + (child + 1 | 0) | 0]) ? child + 1 | 0 : child;
      if (_M0IP016_24default__implPB7Compare2geGUiiiiEE(arr.buf[arr.start + index$2 | 0], arr.buf[arr.start + child$2 | 0])) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGlE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__sift__downGiE(arr, index) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && arr.buf[arr.start + child | 0] < arr.buf[arr.start + (child + 1 | 0) | 0] ? child + 1 | 0 : child;
      if (arr.buf[arr.start + index$2 | 0] >= arr.buf[arr.start + child$2 | 0]) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGiE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__sift__downGUiliEE(arr, index) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && _M0IP016_24default__implPB7Compare2ltGUiliEE(arr.buf[arr.start + child | 0], arr.buf[arr.start + (child + 1 | 0) | 0]) ? child + 1 | 0 : child;
      if (_M0IP016_24default__implPB7Compare2geGUiliEE(arr.buf[arr.start + index$2 | 0], arr.buf[arr.start + child$2 | 0])) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGlE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__heap__sortGlE(arr) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB17fixed__sift__downGlE(arr, i);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGlE(arr, 0, i);
      _M0FPB17fixed__sift__downGlE(_M0MPC15array12MutArrayView5sliceGlE(arr, 0, i), 0);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__heap__sortGUiiiiEE(arr) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB17fixed__sift__downGUiiiiEE(arr, i);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGlE(arr, 0, i);
      _M0FPB17fixed__sift__downGUiiiiEE(_M0MPC15array12MutArrayView5sliceGlE(arr, 0, i), 0);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__heap__sortGiE(arr) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB17fixed__sift__downGiE(arr, i);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGiE(arr, 0, i);
      _M0FPB17fixed__sift__downGiE(_M0MPC15array12MutArrayView5sliceGiE(arr, 0, i), 0);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__heap__sortGUiliEE(arr) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB17fixed__sift__downGUiliEE(arr, i);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGlE(arr, 0, i);
      _M0FPB17fixed__sift__downGUiliEE(_M0MPC15array12MutArrayView5sliceGlE(arr, 0, i), 0);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB16fixed__partitionGlE(arr, pivot_index) {
  _M0MPC15array12MutArrayView4swapGlE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (BigInt.asIntN(64, arr.buf[arr.start + j | 0]) < BigInt.asIntN(64, pivot)) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGlE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGlE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB16fixed__partitionGUiiiiEE(arr, pivot_index) {
  _M0MPC15array12MutArrayView4swapGlE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (_M0IP016_24default__implPB7Compare2ltGUiiiiEE(arr.buf[arr.start + j | 0], pivot)) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGlE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGlE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB16fixed__partitionGiE(arr, pivot_index) {
  _M0MPC15array12MutArrayView4swapGiE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (arr.buf[arr.start + j | 0] < pivot) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGiE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGiE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB16fixed__partitionGUiliEE(arr, pivot_index) {
  _M0MPC15array12MutArrayView4swapGlE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (_M0IP016_24default__implPB7Compare2ltGUiliEE(arr.buf[arr.start + j | 0], pivot)) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGlE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGlE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB24fixed__try__bubble__sortGlE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && BigInt.asIntN(64, arr.buf[arr.start + (j - 1 | 0) | 0]) > BigInt.asIntN(64, arr.buf[arr.start + j | 0])) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB24fixed__try__bubble__sortGUiiiiEE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && _M0IP016_24default__implPB7Compare2gtGUiiiiEE(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0])) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB24fixed__try__bubble__sortGiE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && arr.buf[arr.start + (j - 1 | 0) | 0] > arr.buf[arr.start + j | 0]) {
          _M0MPC15array12MutArrayView4swapGiE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB24fixed__try__bubble__sortGUiliEE(arr) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && _M0IP016_24default__implPB7Compare2gtGUiliEE(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0])) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB18fixed__quick__sortGlE(arr, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB19fixed__bubble__sortGlE(arr$2);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB17fixed__heap__sortGlE(arr$2);
      return undefined;
    }
    const _bind = _M0FPB20fixed__choose__pivotGlE(arr$2);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB24fixed__try__bubble__sortGlE(arr$2)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB16fixed__partitionGlE(arr$2, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      if (BigInt.asUintN(64, _p$2) === BigInt.asUintN(64, arr$2.buf[arr$2.start + _pivot | 0])) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          if (i$2 < len && BigInt.asUintN(64, _p$2) === BigInt.asUintN(64, arr$2.buf[arr$2.start + i$2 | 0])) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGlE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGlE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGlE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB18fixed__quick__sortGlE(left, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB18fixed__quick__sortGlE(right, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0FPB18fixed__quick__sortGUiiiiEE(arr, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB19fixed__bubble__sortGUiiiiEE(arr$2);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB17fixed__heap__sortGUiiiiEE(arr$2);
      return undefined;
    }
    const _bind = _M0FPB20fixed__choose__pivotGUiiiiEE(arr$2);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB24fixed__try__bubble__sortGUiiiiEE(arr$2)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB16fixed__partitionGUiiiiEE(arr$2, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      if (_M0IPC15tuple6Tuple4PB2Eq5equalGiiiiE(_p$2, arr$2.buf[arr$2.start + _pivot | 0])) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          if (i$2 < len && _M0IPC15tuple6Tuple4PB2Eq5equalGiiiiE(_p$2, arr$2.buf[arr$2.start + i$2 | 0])) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGlE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGlE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGlE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB18fixed__quick__sortGUiiiiEE(left, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB18fixed__quick__sortGUiiiiEE(right, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0FPB18fixed__quick__sortGiE(arr, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB19fixed__bubble__sortGiE(arr$2);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB17fixed__heap__sortGiE(arr$2);
      return undefined;
    }
    const _bind = _M0FPB20fixed__choose__pivotGiE(arr$2);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB24fixed__try__bubble__sortGiE(arr$2)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB16fixed__partitionGiE(arr$2, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      if (_p$2 === arr$2.buf[arr$2.start + _pivot | 0]) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          if (i$2 < len && _p$2 === arr$2.buf[arr$2.start + i$2 | 0]) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGiE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGiE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGiE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB18fixed__quick__sortGiE(left, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB18fixed__quick__sortGiE(right, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0FPB18fixed__quick__sortGUiliEE(arr, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB19fixed__bubble__sortGUiliEE(arr$2);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB17fixed__heap__sortGUiliEE(arr$2);
      return undefined;
    }
    const _bind = _M0FPB20fixed__choose__pivotGUiliEE(arr$2);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB24fixed__try__bubble__sortGUiliEE(arr$2)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB16fixed__partitionGUiliEE(arr$2, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      const _p$3 = arr$2.buf[arr$2.start + _pivot | 0];
      if (_p$2._0 === _p$3._0 && (BigInt.asUintN(64, _p$2._1) === BigInt.asUintN(64, _p$3._1) && _p$2._2 === _p$3._2)) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          let _tmp$7;
          if (i$2 < len) {
            const _p$4 = arr$2.buf[arr$2.start + i$2 | 0];
            _tmp$7 = _p$2._0 === _p$4._0 && (BigInt.asUintN(64, _p$2._1) === BigInt.asUintN(64, _p$4._1) && _p$2._2 === _p$4._2);
          } else {
            _tmp$7 = false;
          }
          if (_tmp$7) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGlE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGlE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGlE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB18fixed__quick__sortGUiliEE(left, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB18fixed__quick__sortGUiliEE(right, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0MPC15array12MutArrayView4sortGlE(self) {
  _M0FPB18fixed__quick__sortGlE(self, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0MPC15array12MutArrayView4sortGUiiiiEE(self) {
  _M0FPB18fixed__quick__sortGUiiiiEE(self, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0MPC15array12MutArrayView4sortGiE(self) {
  _M0FPB18fixed__quick__sortGiE(self, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0MPC15array12MutArrayView4sortGUiliEE(self) {
  _M0FPB18fixed__quick__sortGUiliEE(self, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0FPB23fixed__bubble__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, cmp) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB23fixed__bubble__sort__byGiE(arr, cmp) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
          _M0MPC15array12MutArrayView4swapGiE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB24fixed__choose__pivot__byN7sort__2S3293GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, a, b) {
  const swaps = _env._2;
  const cmp = _env._1;
  const arr = _env._0;
  if (cmp(arr.buf[arr.start + a | 0], arr.buf[arr.start + b | 0]) > 0) {
    _M0MPC15array12MutArrayView4swapGlE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB24fixed__choose__pivot__byN7sort__3S3294GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, a, b, c) {
  _M0FPB24fixed__choose__pivot__byN7sort__2S3293GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, a, b);
  _M0FPB24fixed__choose__pivot__byN7sort__2S3293GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, b, c);
  _M0FPB24fixed__choose__pivot__byN7sort__2S3293GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, a, b);
}
function _M0FPB24fixed__choose__pivot__byN7sort__2S3353GiE(_env, a, b) {
  const swaps = _env._2;
  const cmp = _env._1;
  const arr = _env._0;
  if (cmp(arr.buf[arr.start + a | 0], arr.buf[arr.start + b | 0]) > 0) {
    _M0MPC15array12MutArrayView4swapGiE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB24fixed__choose__pivot__byN7sort__3S3354GiE(_env, a, b, c) {
  _M0FPB24fixed__choose__pivot__byN7sort__2S3353GiE(_env, a, b);
  _M0FPB24fixed__choose__pivot__byN7sort__2S3353GiE(_env, b, c);
  _M0FPB24fixed__choose__pivot__byN7sort__2S3353GiE(_env, a, b);
}
function _M0FPB24fixed__choose__pivot__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, cmp) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: arr, _1: cmp, _2: swaps };
    if (len > 50) {
      _M0FPB24fixed__choose__pivot__byN7sort__3S3294GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB24fixed__choose__pivot__byN7sort__3S3294GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB24fixed__choose__pivot__byN7sort__3S3294GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB24fixed__choose__pivot__byN7sort__3S3294GRP48Kleinrat10atlaspatch3src5atlas4RectE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGlE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB24fixed__choose__pivot__byGiE(arr, cmp) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: arr, _1: cmp, _2: swaps };
    if (len > 50) {
      _M0FPB24fixed__choose__pivot__byN7sort__3S3354GiE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB24fixed__choose__pivot__byN7sort__3S3354GiE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB24fixed__choose__pivot__byN7sort__3S3354GiE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB24fixed__choose__pivot__byN7sort__3S3354GiE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGiE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB21fixed__sift__down__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, index, cmp) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && cmp(arr.buf[arr.start + child | 0], arr.buf[arr.start + (child + 1 | 0) | 0]) < 0 ? child + 1 | 0 : child;
      if (cmp(arr.buf[arr.start + index$2 | 0], arr.buf[arr.start + child$2 | 0]) >= 0) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGlE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB21fixed__sift__down__byGiE(arr, index, cmp) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && cmp(arr.buf[arr.start + child | 0], arr.buf[arr.start + (child + 1 | 0) | 0]) < 0 ? child + 1 | 0 : child;
      if (cmp(arr.buf[arr.start + index$2 | 0], arr.buf[arr.start + child$2 | 0]) >= 0) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGiE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB21fixed__heap__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, cmp) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB21fixed__sift__down__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, i, cmp);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGlE(arr, 0, i);
      _M0FPB21fixed__sift__down__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(_M0MPC15array12MutArrayView5sliceGlE(arr, 0, i), 0, cmp);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB21fixed__heap__sort__byGiE(arr, cmp) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB21fixed__sift__down__byGiE(arr, i, cmp);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGiE(arr, 0, i);
      _M0FPB21fixed__sift__down__byGiE(_M0MPC15array12MutArrayView5sliceGiE(arr, 0, i), 0, cmp);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB20fixed__partition__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, cmp, pivot_index) {
  _M0MPC15array12MutArrayView4swapGlE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (cmp(arr.buf[arr.start + j | 0], pivot) < 0) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGlE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGlE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB20fixed__partition__byGiE(arr, cmp, pivot_index) {
  _M0MPC15array12MutArrayView4swapGiE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (cmp(arr.buf[arr.start + j | 0], pivot) < 0) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGiE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGiE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB28fixed__try__bubble__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, cmp) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
          _M0MPC15array12MutArrayView4swapGlE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB28fixed__try__bubble__sort__byGiE(arr, cmp) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
          _M0MPC15array12MutArrayView4swapGiE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB22fixed__quick__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, cmp, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB23fixed__bubble__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr$2, cmp);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB21fixed__heap__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr$2, cmp);
      return undefined;
    }
    const _bind = _M0FPB24fixed__choose__pivot__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr$2, cmp);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB28fixed__try__bubble__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr$2, cmp)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB20fixed__partition__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr$2, cmp, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      if (cmp(_p$2, arr$2.buf[arr$2.start + _pivot | 0]) === 0) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          if (i$2 < len && cmp(_p$2, arr$2.buf[arr$2.start + i$2 | 0]) === 0) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGlE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGlE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGlE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB22fixed__quick__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(left, cmp, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB22fixed__quick__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(right, cmp, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0FPB22fixed__quick__sort__byGiE(arr, cmp, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB23fixed__bubble__sort__byGiE(arr$2, cmp);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB21fixed__heap__sort__byGiE(arr$2, cmp);
      return undefined;
    }
    const _bind = _M0FPB24fixed__choose__pivot__byGiE(arr$2, cmp);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB28fixed__try__bubble__sort__byGiE(arr$2, cmp)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB20fixed__partition__byGiE(arr$2, cmp, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      if (cmp(_p$2, arr$2.buf[arr$2.start + _pivot | 0]) === 0) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          if (i$2 < len && cmp(_p$2, arr$2.buf[arr$2.start + i$2 | 0]) === 0) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGiE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGiE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGiE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB22fixed__quick__sort__byGiE(left, cmp, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB22fixed__quick__sort__byGiE(right, cmp, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0MPC15array12MutArrayView8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(self, cmp) {
  _M0FPB22fixed__quick__sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(self, cmp, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0MPC15array12MutArrayView8sort__byGiE(self, cmp) {
  _M0FPB22fixed__quick__sort__byGiE(self, cmp, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0MPC15array5Array4sortGlE(self) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView4sortGlE(new _M0TPB12MutArrayViewGlE(self.buf, 0, _bind));
}
function _M0MPC15array5Array4sortGUiiiiEE(self) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView4sortGUiiiiEE(new _M0TPB12MutArrayViewGUiiiiEE(self.buf, 0, _bind));
}
function _M0MPC15array5Array4sortGiE(self) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView4sortGiE(new _M0TPB12MutArrayViewGiE(self.buf, 0, _bind));
}
function _M0MPC15array5Array4sortGUiliEE(self) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView4sortGUiliEE(new _M0TPB12MutArrayViewGUiliEE(self.buf, 0, _bind));
}
function _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(self, cmp) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(new _M0TPB12MutArrayViewGRP48Kleinrat10atlaspatch3src5atlas4RectE(self.buf, 0, _bind), cmp);
}
function _M0MPC15array5Array8sort__byGiE(self, cmp) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView8sort__byGiE(new _M0TPB12MutArrayViewGiE(self.buf, 0, _bind), cmp);
}
function _M0MPC15array5Array12unsafe__blitGRP48Kleinrat10atlaspatch3src5atlas4RectE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGUiiiiEEE(dst.buf, dst_offset, src.buf, src_offset, len);
}
function _M0MPC15array5Array12unsafe__blitGiE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst.buf, dst_offset, src.buf, src_offset, len);
}
function _M0MPC15array5Array4makeGlE(len, elem) {
  const arr = _M0MPC15array5Array20unsafe__make__uninitGlE(len);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      arr.buf[i] = elem;
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return arr;
}
function _M0MPC15array5Array4makeGiE(len, elem) {
  const arr = _M0MPC15array5Array20unsafe__make__uninitGiE(len);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      arr.buf[i] = elem;
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return arr;
}
function _M0MPC15array5Array4makeGbE(len, elem) {
  const arr = _M0MPC15array5Array20unsafe__make__uninitGbE(len);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      arr.buf[i] = elem;
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return arr;
}
function _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self) {
  const len = self.len;
  if (len === 0) {
    return undefined;
  } else {
    const index = len - 1 | 0;
    const v = self.buf[index];
    self.len = index;
    return v;
  }
}
function _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(self) {
  const len = self.len;
  if (len === 0) {
    return new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE([], 0);
  }
  const arr = _M0MPC15array5Array20unsafe__make__uninitGlE(len);
  _M0MPC15array5Array12unsafe__blitGRP48Kleinrat10atlaspatch3src5atlas4RectE(arr, 0, self, 0, len);
  return arr;
}
function _M0MPC15array5Array4copyGiE(self) {
  const len = self.len;
  if (len === 0) {
    return new _M0TPB5ArrayGiE([], 0);
  }
  const arr = _M0MPC15array5Array20unsafe__make__uninitGiE(len);
  _M0MPC15array5Array12unsafe__blitGiE(arr, 0, self, 0, len);
  return arr;
}
function _M0MPC15array5Array5clearGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self) {
  if (0 <= self.len) {
    self.len = 0;
    return;
  } else {
    $panic();
    return;
  }
}
function _M0MPC15array5Array3revGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self) {
  const len = self.len;
  const arr = _M0MPC15array5Array20unsafe__make__uninitGlE(len);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      const _bind = (len - i | 0) - 1 | 0;
      const _bind$2 = self.buf[_bind];
      arr.buf[i] = _bind$2;
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return arr;
}
function _M0MPC15array5Array16lexical__compareGlE(self, other) {
  return _M0MPC15array9ArrayView16lexical__compareGlE(new _M0TPB9ArrayViewGlE(self.buf, 0, self.len), new _M0TPB9ArrayViewGlE(other.buf, 0, other.len));
}
function _M0FPC28internal7strconv9base__errGUiRPC16string10StringViewbEE() {
  return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv14base__err__str));
}
function _M0FPC28internal7strconv25check__and__consume__base(view, base) {
  if (base === 0) {
    _L: {
      let rest;
      _L$2: {
        let rest$2;
        _L$3: {
          let rest$3;
          _L$4: {
            if ((view.end - view.start | 0) >= 2) {
              const _x = view.str.charCodeAt(view.start);
              if (_x === 48) {
                const _x$2 = view.str.charCodeAt(view.start + 1 | 0);
                switch (_x$2) {
                  case 120: {
                    const _x$3 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    rest$3 = _x$3;
                    break _L$4;
                  }
                  case 88: {
                    const _x$4 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    rest$3 = _x$4;
                    break _L$4;
                  }
                  case 111: {
                    const _x$5 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    rest$2 = _x$5;
                    break _L$3;
                  }
                  case 79: {
                    const _x$6 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    rest$2 = _x$6;
                    break _L$3;
                  }
                  case 98: {
                    const _x$7 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    rest = _x$7;
                    break _L$2;
                  }
                  case 66: {
                    const _x$8 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    rest = _x$8;
                    break _L$2;
                  }
                  default: {
                    break _L;
                  }
                }
              } else {
                break _L;
              }
            } else {
              break _L;
            }
          }
          return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 16, _1: rest$3, _2: true });
        }
        return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 8, _1: rest$2, _2: true });
      }
      return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 2, _1: rest, _2: true });
    }
    return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 10, _1: view, _2: false });
  } else {
    _L: {
      let rest;
      _L$2: {
        let rest$2;
        _L$3: {
          let rest$3;
          _L$4: {
            if ((view.end - view.start | 0) >= 2) {
              const _x = view.str.charCodeAt(view.start);
              if (_x === 48) {
                const _x$2 = view.str.charCodeAt(view.start + 1 | 0);
                switch (_x$2) {
                  case 120: {
                    const _x$3 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    if (base === 16) {
                      rest$3 = _x$3;
                      break _L$4;
                    } else {
                      break _L;
                    }
                  }
                  case 88: {
                    const _x$4 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    if (base === 16) {
                      rest$3 = _x$4;
                      break _L$4;
                    } else {
                      break _L;
                    }
                  }
                  case 111: {
                    const _x$5 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    if (base === 8) {
                      rest$2 = _x$5;
                      break _L$3;
                    } else {
                      break _L;
                    }
                  }
                  case 79: {
                    const _x$6 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    if (base === 8) {
                      rest$2 = _x$6;
                      break _L$3;
                    } else {
                      break _L;
                    }
                  }
                  case 98: {
                    const _x$7 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    if (base === 2) {
                      rest = _x$7;
                      break _L$2;
                    } else {
                      break _L;
                    }
                  }
                  case 66: {
                    const _x$8 = new _M0TPC16string10StringView(view.str, view.start + 2 | 0, view.end);
                    if (base === 2) {
                      rest = _x$8;
                      break _L$2;
                    } else {
                      break _L;
                    }
                  }
                  default: {
                    break _L;
                  }
                }
              } else {
                break _L;
              }
            } else {
              break _L;
            }
          }
          return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 16, _1: rest$3, _2: true });
        }
        return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 8, _1: rest$2, _2: true });
      }
      return new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: 2, _1: rest, _2: true });
    }
    return base >= 2 && base <= 36 ? new _M0DTPC16result6ResultGUiRPC16string10StringViewbERPC15error5ErrorE2Ok({ _0: base, _1: view, _2: false }) : _M0FPC28internal7strconv9base__errGUiRPC16string10StringViewbEE();
  }
}
function _M0FPC28internal7strconv10range__errGuE() {
  return new _M0DTPC16result6ResultGuRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv15range__err__str));
}
function _M0FPC28internal7strconv11syntax__errGlE() {
  return new _M0DTPC16result6ResultGlRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGiE() {
  return new _M0DTPC16result6ResultGiRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGORPC28internal7strconv6NumberE() {
  return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGuE() {
  return new _M0DTPC16result6ResultGuRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGdE() {
  return new _M0DTPC16result6ResultGdRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0EPC16string10StringViewPC28internal7strconv12fold__digitsGlE(self, init, f) {
  let _tmp = self;
  let _tmp$2 = init;
  let _tmp$3 = 0;
  while (true) {
    const str = _tmp;
    const ret = _tmp$2;
    const len = _tmp$3;
    _L: {
      if ((str.end - str.start | 0) >= 1) {
        const _x = str.str.charCodeAt(str.start);
        if (_x >= 48 && _x <= 57) {
          const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
          _tmp = _x$2;
          _tmp$2 = f(_x - 48 | 0, ret);
          _tmp$3 = len + 1 | 0;
          continue;
        } else {
          if (_x === 95) {
            const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
            _tmp = _x$2;
            continue;
          } else {
            break _L;
          }
        }
      } else {
        break _L;
      }
    }
    return { _0: str, _1: ret, _2: len };
  }
}
function _M0FPC28internal7strconv13parse__digits(s, x) {
  return _M0EPC16string10StringViewPC28internal7strconv12fold__digitsGlE(s, x, (digit, acc) => BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + BigInt.asUintN(64, BigInt(digit >>> 0))));
}
function _M0FPC28internal7strconv20try__parse__19digits(s, x) {
  let x$2 = x;
  let len = 0;
  let _tmp = s;
  while (true) {
    const s$2 = _tmp;
    let s$3;
    _L: {
      if ((s$2.end - s$2.start | 0) >= 1) {
        const _x = s$2.str.charCodeAt(s$2.start);
        if (_x >= 48 && _x <= 57) {
          const _x$2 = new _M0TPC16string10StringView(s$2.str, s$2.start + 1 | 0, s$2.end);
          if (BigInt.asUintN(64, x$2) < BigInt.asUintN(64, _M0FPC28internal7strconv17min__19digit__int)) {
            len = len + 1 | 0;
            x$2 = BigInt.asUintN(64, BigInt.asUintN(64, x$2 * 10n) + BigInt.asUintN(64, BigInt((_x - 48 | 0) >>> 0)));
            _tmp = _x$2;
            continue;
          } else {
            s$3 = s$2;
            break _L;
          }
        } else {
          if (_x === 95) {
            const _x$2 = new _M0TPC16string10StringView(s$2.str, s$2.start + 1 | 0, s$2.end);
            _tmp = _x$2;
            continue;
          } else {
            s$3 = s$2;
            break _L;
          }
        }
      } else {
        s$3 = s$2;
        break _L;
      }
    }
    return { _0: s$3, _1: x$2, _2: len };
  }
}
function _M0FPC28internal7strconv17parse__scientific(s) {
  let s$2 = s;
  let neg_exp = false;
  let rest;
  let ch;
  _L: {
    _L$2: {
      const _bind = s$2;
      if ((_bind.end - _bind.start | 0) >= 1) {
        const _x = _bind.str.charCodeAt(_bind.start);
        switch (_x) {
          case 43: {
            const _x$2 = new _M0TPC16string10StringView(_bind.str, _bind.start + 1 | 0, _bind.end);
            rest = _x$2;
            ch = _x;
            break _L$2;
          }
          case 45: {
            const _x$3 = new _M0TPC16string10StringView(_bind.str, _bind.start + 1 | 0, _bind.end);
            rest = _x$3;
            ch = _x;
            break _L$2;
          }
        }
      }
      break _L;
    }
    neg_exp = ch === 45;
    s$2 = rest;
  }
  _L$2: {
    const _bind = s$2;
    if ((_bind.end - _bind.start | 0) >= 1) {
      const _x = _bind.str.charCodeAt(_bind.start);
      if (_x >= 48 && _x <= 57) {
        const _bind$2 = _M0EPC16string10StringViewPC28internal7strconv12fold__digitsGlE(s$2, _M0FPC28internal7strconv17parse__scientificN8exp__numS4408, (digit, exp_num) => BigInt.asIntN(64, exp_num) < BigInt.asIntN(64, 65536n) ? BigInt.asUintN(64, BigInt.asUintN(64, 10n * exp_num) + BigInt.asUintN(64, BigInt(digit))) : exp_num);
        const _s = _bind$2._0;
        const _exp_num = _bind$2._1;
        return neg_exp ? { _0: _s, _1: BigInt.asUintN(64, -_exp_num) } : { _0: _s, _1: _exp_num };
      } else {
        break _L$2;
      }
    } else {
      break _L$2;
    }
  }
  return undefined;
}
function _M0FPC28internal7strconv13parse__number(s) {
  let s$2;
  let negative;
  _L: {
    let rest;
    _L$2: {
      if ((s.end - s.start | 0) >= 1) {
        const _x = s.str.charCodeAt(s.start);
        switch (_x) {
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(s.str, s.start + 1 | 0, s.end);
            s$2 = _x$2;
            negative = true;
            break _L;
          }
          case 43: {
            const _x$3 = new _M0TPC16string10StringView(s.str, s.start + 1 | 0, s.end);
            rest = _x$3;
            break _L$2;
          }
          default: {
            rest = s;
            break _L$2;
          }
        }
      } else {
        rest = s;
        break _L$2;
      }
    }
    s$2 = rest;
    negative = false;
    break _L;
  }
  if ((s$2.end - s$2.start | 0) === 0) {
    return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
  }
  const _bind = _M0FPC28internal7strconv13parse__digits(s$2, 0n);
  const _s = _bind._0;
  const _mantissa = _bind._1;
  const _consumed = _bind._2;
  let mantissa = _mantissa;
  let s$3 = _s;
  let n_digits = _consumed;
  let n_after_dot = 0;
  let exponent = 0n;
  const _bind$2 = s$3;
  if ((_bind$2.end - _bind$2.start | 0) >= 1) {
    const _x = _bind$2.str.charCodeAt(_bind$2.start);
    if (_x === 46) {
      const _x$2 = new _M0TPC16string10StringView(_bind$2.str, _bind$2.start + 1 | 0, _bind$2.end);
      s$3 = _x$2;
      const _bind$3 = _M0FPC28internal7strconv13parse__digits(s$3, mantissa);
      const _new_s = _bind$3._0;
      const _new_mantissa = _bind$3._1;
      const _consumed_digit = _bind$3._2;
      s$3 = _new_s;
      mantissa = _new_mantissa;
      n_after_dot = _consumed_digit;
      exponent = BigInt.asUintN(64, -BigInt.asUintN(64, BigInt(n_after_dot)));
    }
  }
  n_digits = n_digits + n_after_dot | 0;
  if (n_digits === 0) {
    return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
  }
  let exp_number = 0n;
  let rest;
  _L$2: {
    _L$3: {
      const _bind$3 = s$3;
      if ((_bind$3.end - _bind$3.start | 0) >= 1) {
        const _x = _bind$3.str.charCodeAt(_bind$3.start);
        switch (_x) {
          case 101: {
            const _x$2 = new _M0TPC16string10StringView(_bind$3.str, _bind$3.start + 1 | 0, _bind$3.end);
            rest = _x$2;
            break _L$3;
          }
          case 69: {
            const _x$3 = new _M0TPC16string10StringView(_bind$3.str, _bind$3.start + 1 | 0, _bind$3.end);
            rest = _x$3;
            break _L$3;
          }
        }
      }
      break _L$2;
    }
    const _bind$3 = _M0FPC28internal7strconv17parse__scientific(rest);
    let _bind$4;
    if (_bind$3 === undefined) {
      return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
    } else {
      const _Some = _bind$3;
      _bind$4 = _Some;
    }
    const _new_s = _bind$4._0;
    const _exp_number_val = _bind$4._1;
    s$3 = _new_s;
    exp_number = _exp_number_val;
    exponent = BigInt.asUintN(64, exponent + exp_number);
  }
  const _bind$3 = s$3;
  if ((_bind$3.end - _bind$3.start | 0) === 0) {
    if (n_digits <= 19) {
      return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(new _M0TPC28internal7strconv6Number(exponent, mantissa, negative, false));
    }
    n_digits = n_digits - 19 | 0;
    let many_digits = false;
    let _tmp = s.str;
    let _tmp$2 = s.start;
    let _tmp$3 = s.end;
    _L$3: while (true) {
      const s_str = _tmp;
      const s_start = _tmp$2;
      const s_end = _tmp$3;
      _L$4: {
        let rest$2;
        let ch;
        _L$5: {
          if ((s_end - s_start | 0) >= 1) {
            const _x = s_str.charCodeAt(s_start);
            switch (_x) {
              case 48: {
                const _x$2 = new _M0TPC16string10StringView(s_str, s_start + 1 | 0, s_end);
                rest$2 = _x$2;
                ch = _x;
                break _L$5;
              }
              case 46: {
                const _x$3 = new _M0TPC16string10StringView(s_str, s_start + 1 | 0, s_end);
                rest$2 = _x$3;
                ch = _x;
                break _L$5;
              }
              default: {
                break _L$4;
              }
            }
          } else {
            break _L$4;
          }
        }
        n_digits = n_digits - ((ch - 46 | 0) / 2 | 0) | 0;
        _tmp = rest$2.str;
        _tmp$2 = rest$2.start;
        _tmp$3 = rest$2.end;
        continue;
      }
      break;
    }
    if (n_digits > 0) {
      many_digits = true;
      mantissa = 0n;
      const _bind$4 = _M0FPC28internal7strconv20try__parse__19digits(s, mantissa);
      const _s$2 = _bind$4._0;
      const _new_mantissa = _bind$4._1;
      const _consumed_digit = _bind$4._2;
      mantissa = _new_mantissa;
      let _tmp$4;
      if (BigInt.asUintN(64, mantissa) >= BigInt.asUintN(64, _M0FPC28internal7strconv17min__19digit__int)) {
        _tmp$4 = _consumed_digit;
      } else {
        if (_M0MPC16string6String24char__length__ge_2einner(_s$2.str, 1, _s$2.start, _s$2.end)) {
          const _tmp$5 = _s$2.str;
          const _bind$5 = _M0MPC16string6String29offset__of__nth__char_2einner(_s$2.str, 1, _s$2.start, _s$2.end);
          let _tmp$6;
          if (_bind$5 === undefined) {
            _tmp$6 = _s$2.end;
          } else {
            const _Some = _bind$5;
            _tmp$6 = _Some;
          }
          const _x = new _M0TPC16string10StringView(_tmp$5, _tmp$6, _s$2.end);
          const _bind$6 = _M0FPC28internal7strconv20try__parse__19digits(_x, mantissa);
          const _new_mantissa$2 = _bind$6._1;
          const _consumed_digit$2 = _bind$6._2;
          mantissa = _new_mantissa$2;
          _tmp$4 = _consumed_digit$2;
        } else {
          return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
        }
      }
      exponent = BigInt.asUintN(64, BigInt(_tmp$4));
      exponent = BigInt.asUintN(64, exponent + exp_number);
    }
    return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(new _M0TPC28internal7strconv6Number(exponent, mantissa, negative, many_digits));
  } else {
    return _M0FPC28internal7strconv11syntax__errGORPC28internal7strconv6NumberE();
  }
}
function _M0FPC28internal7strconv15parse__inf__nan(rest) {
  let pos;
  let rest$2;
  _L: {
    let rest$3;
    _L$2: {
      if ((rest.end - rest.start | 0) >= 1) {
        const _x = rest.str.charCodeAt(rest.start);
        switch (_x) {
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(rest.str, rest.start + 1 | 0, rest.end);
            pos = false;
            rest$2 = _x$2;
            break _L;
          }
          case 43: {
            const _x$3 = new _M0TPC16string10StringView(rest.str, rest.start + 1 | 0, rest.end);
            rest$3 = _x$3;
            break _L$2;
          }
          default: {
            rest$3 = rest;
            break _L$2;
          }
        }
      } else {
        rest$3 = rest;
        break _L$2;
      }
    }
    pos = true;
    rest$2 = rest$3;
    break _L;
  }
  let _cursor_305 = 0;
  const _input_end_307 = rest$2.end - rest$2.start | 0;
  let _accept_state_308 = -1;
  let _match_end_309 = -1;
  let _labelled_block_result;
  _L$2: {
    let _labelled_block_result$2;
    _L$3: {
      if ((_cursor_305 + 2 | 0) < _input_end_307) {
        let _labelled_block_result$3;
        _L$4: {
          let _labelled_block_result$4;
          _L$5: {
            const _next_char_330 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_330 < 79) {
              if (_next_char_330 < 74) {
                if (_next_char_330 < 73) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$3 = undefined;
                  break _L$4;
                }
              } else {
                if (_next_char_330 > 77) {
                  _labelled_block_result$4 = undefined;
                  break _L$5;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            } else {
              if (_next_char_330 > 104) {
                if (_next_char_330 < 110) {
                  if (_next_char_330 < 106) {
                    _labelled_block_result$3 = undefined;
                    break _L$4;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  if (_next_char_330 > 110) {
                    _labelled_block_result = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  }
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          let _labelled_block_result$5;
          _L$6: {
            const _next_char_328 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_328 < 66) {
              if (_next_char_328 < 65) {
                _labelled_block_result = undefined;
                break _L$2;
              } else {
                _labelled_block_result$5 = undefined;
                break _L$6;
              }
            } else {
              if (_next_char_328 > 96) {
                if (_next_char_328 < 98) {
                  _labelled_block_result$5 = undefined;
                  break _L$6;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          let _labelled_block_result$6;
          _L$7: {
            const _next_char_326 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_326 < 79) {
              if (_next_char_326 < 78) {
                _labelled_block_result = undefined;
                break _L$2;
              } else {
                _labelled_block_result$6 = undefined;
                break _L$7;
              }
            } else {
              if (_next_char_326 > 109) {
                if (_next_char_326 < 111) {
                  _labelled_block_result$6 = undefined;
                  break _L$7;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          if (_cursor_305 < _input_end_307) {
            _labelled_block_result = undefined;
            break _L$2;
          } else {
            _accept_state_308 = 0;
            _match_end_309 = _cursor_305;
            _labelled_block_result = undefined;
            break _L$2;
          }
        }
        let _labelled_block_result$4;
        _L$5: {
          const _next_char_324 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
          _cursor_305 = _cursor_305 + 1 | 0;
          if (_next_char_324 < 79) {
            if (_next_char_324 < 78) {
              _labelled_block_result = undefined;
              break _L$2;
            } else {
              _labelled_block_result$4 = undefined;
              break _L$5;
            }
          } else {
            if (_next_char_324 > 109) {
              if (_next_char_324 < 111) {
                _labelled_block_result$4 = undefined;
                break _L$5;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            } else {
              _labelled_block_result = undefined;
              break _L$2;
            }
          }
        }
        let _labelled_block_result$5;
        _L$6: {
          const _next_char_322 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
          _cursor_305 = _cursor_305 + 1 | 0;
          if (_next_char_322 < 71) {
            if (_next_char_322 < 70) {
              _labelled_block_result = undefined;
              break _L$2;
            } else {
              _labelled_block_result$5 = undefined;
              break _L$6;
            }
          } else {
            if (_next_char_322 > 101) {
              if (_next_char_322 < 103) {
                _labelled_block_result$5 = undefined;
                break _L$6;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            } else {
              _labelled_block_result = undefined;
              break _L$2;
            }
          }
        }
        if (_cursor_305 < _input_end_307) {
          let _labelled_block_result$6;
          _L$7: {
            const _next_char_320 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_320 < 74) {
              if (_next_char_320 < 73) {
                _labelled_block_result = undefined;
                break _L$2;
              } else {
                _labelled_block_result$6 = undefined;
                break _L$7;
              }
            } else {
              if (_next_char_320 > 104) {
                if (_next_char_320 < 106) {
                  _labelled_block_result$6 = undefined;
                  break _L$7;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          if ((_cursor_305 + 3 | 0) < _input_end_307) {
            let _labelled_block_result$7;
            _L$8: {
              const _next_char_318 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_318 < 79) {
                if (_next_char_318 < 78) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$7 = undefined;
                  break _L$8;
                }
              } else {
                if (_next_char_318 > 109) {
                  if (_next_char_318 < 111) {
                    _labelled_block_result$7 = undefined;
                    break _L$8;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            let _labelled_block_result$8;
            _L$9: {
              const _next_char_316 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_316 < 74) {
                if (_next_char_316 < 73) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$8 = undefined;
                  break _L$9;
                }
              } else {
                if (_next_char_316 > 104) {
                  if (_next_char_316 < 106) {
                    _labelled_block_result$8 = undefined;
                    break _L$9;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            let _labelled_block_result$9;
            _L$10: {
              const _next_char_314 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_314 < 85) {
                if (_next_char_314 < 84) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$9 = undefined;
                  break _L$10;
                }
              } else {
                if (_next_char_314 > 115) {
                  if (_next_char_314 < 117) {
                    _labelled_block_result$9 = undefined;
                    break _L$10;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            let _labelled_block_result$10;
            _L$11: {
              const _next_char_312 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_312 < 90) {
                if (_next_char_312 < 89) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$10 = undefined;
                  break _L$11;
                }
              } else {
                if (_next_char_312 > 120) {
                  if (_next_char_312 < 122) {
                    _labelled_block_result$10 = undefined;
                    break _L$11;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            if (_cursor_305 < _input_end_307) {
              _labelled_block_result = undefined;
              break _L$2;
            } else {
              _labelled_block_result$2 = undefined;
              break _L$3;
            }
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        } else {
          _labelled_block_result$2 = undefined;
          break _L$3;
        }
      } else {
        _labelled_block_result = undefined;
        break _L$2;
      }
    }
    _accept_state_308 = 1;
    _match_end_309 = _cursor_305;
    _labelled_block_result = undefined;
    break _L$2;
  }
  const _bind = _accept_state_308;
  switch (_bind) {
    case 0: {
      return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_M0FPC16double14not__a__number);
    }
    case 1: {
      return pos ? new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_M0FPC16double8infinity) : new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_M0FPC16double13neg__infinity);
    }
    default: {
      return _M0FPC28internal7strconv11syntax__errGdE();
    }
  }
}
function _M0FPC28internal7strconv12checked__mul(a, b) {
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 0n) || BigInt.asUintN(64, b) === BigInt.asUintN(64, 0n)) {
    return _M0FPC28internal7strconv12checked__mulN6constrS4536;
  }
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 1n)) {
    return b;
  }
  if (BigInt.asUintN(64, b) === BigInt.asUintN(64, 1n)) {
    return a;
  }
  if ($i64_clz(b) === 0 || $i64_clz(a) === 0) {
    return undefined;
  }
  if (b === 0n) {
    $panic();
  }
  const quotient = BigInt.asUintN(64, BigInt.asUintN(64, 18446744073709551615n) / BigInt.asUintN(64, b));
  if (BigInt.asUintN(64, a) > BigInt.asUintN(64, quotient)) {
    return undefined;
  }
  return BigInt.asUintN(64, a * b);
}
function _M0FPC28internal7strconv19overflow__threshold(base, neg) {
  if (!neg) {
    if (base === 10) {
      return 922337203685477581n;
    } else {
      if (base === 16) {
        return 576460752303423488n;
      } else {
        const _tmp = BigInt.asUintN(64, BigInt(base));
        if (_tmp === 0n) {
          $panic();
        }
        return BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asIntN(64, 9223372036854775807n) / BigInt.asIntN(64, _tmp)) + 1n);
      }
    }
  } else {
    if (base === 10) {
      return 17524406870024074036n;
    } else {
      if (base === 16) {
        return 17870283321406128128n;
      } else {
        const _tmp = BigInt.asUintN(64, BigInt(base));
        if (_tmp === 0n) {
          $panic();
        }
        return BigInt.asUintN(64, BigInt.asIntN(64, 9223372036854775808n) / BigInt.asIntN(64, _tmp));
      }
    }
  }
}
function _M0FPC28internal7strconv20parse__int64_2einner(str, radix) {
  if (_M0IP016_24default__implPB2Eq10not__equalGRPC16string10StringViewE(str, _M0FPC28internal7strconv20parse__int64_2einnerN6recordS4542)) {
    let neg;
    let rest;
    _L: {
      let rest$2;
      _L$2: {
        if ((str.end - str.start | 0) >= 1) {
          const _x = str.str.charCodeAt(str.start);
          switch (_x) {
            case 43: {
              const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
              neg = false;
              rest = _x$2;
              break _L;
            }
            case 45: {
              const _x$3 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
              neg = true;
              rest = _x$3;
              break _L;
            }
            default: {
              rest$2 = str;
              break _L$2;
            }
          }
        } else {
          rest$2 = str;
          break _L$2;
        }
      }
      neg = false;
      rest = rest$2;
      break _L;
    }
    const _bind = _M0FPC28internal7strconv25check__and__consume__base(rest, radix);
    let _bind$2;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _bind$2 = _ok._0;
    } else {
      return _bind;
    }
    const _num_base = _bind$2._0;
    const _rest = _bind$2._1;
    const _allow_underscore = _bind$2._2;
    const overflow_threshold = _M0FPC28internal7strconv19overflow__threshold(_num_base, neg);
    let has_digit;
    if ((_rest.end - _rest.start | 0) >= 1) {
      const _x = _rest.str.charCodeAt(_rest.start);
      if (_x >= 48 && _x <= 57) {
        has_digit = true;
      } else {
        if (_x >= 97 && _x <= 122) {
          has_digit = true;
        } else {
          if (_x >= 65 && _x <= 90) {
            has_digit = true;
          } else {
            if ((_rest.end - _rest.start | 0) >= 2) {
              if (_x === 95) {
                const _x$2 = _rest.str.charCodeAt(_rest.start + 1 | 0);
                has_digit = _x$2 >= 48 && _x$2 <= 57 ? true : _x$2 >= 97 && _x$2 <= 122 ? true : _x$2 >= 65 && _x$2 <= 90;
              } else {
                has_digit = false;
              }
            } else {
              has_digit = false;
            }
          }
        }
      }
    } else {
      has_digit = false;
    }
    if (has_digit) {
      let _break_value;
      _L$2: {
        let _tmp = _rest;
        let _tmp$2 = 0n;
        let _tmp$3 = _allow_underscore;
        while (true) {
          const rest$2 = _tmp;
          const acc = _tmp$2;
          const allow_underscore = _tmp$3;
          let acc$2;
          let rest$3;
          let c;
          _L$3: {
            _L$4: {
              if ((rest$2.end - rest$2.start | 0) === 1) {
                const _x = rest$2.str.charCodeAt(rest$2.start);
                if (_x === 95) {
                  const _bind$3 = _M0FPC28internal7strconv11syntax__errGuE();
                  if (_bind$3.$tag === 1) {
                    const _ok = _bind$3;
                    _ok._0;
                  } else {
                    return _bind$3;
                  }
                } else {
                  const _c = _M0MPC16string6String16unsafe__char__at(rest$2.str, _M0MPC16string6String29offset__of__nth__char_2einner(rest$2.str, 0, rest$2.start, rest$2.end));
                  const _tmp$4 = rest$2.str;
                  const _bind$3 = _M0MPC16string6String29offset__of__nth__char_2einner(rest$2.str, 1, rest$2.start, rest$2.end);
                  let _tmp$5;
                  if (_bind$3 === undefined) {
                    _tmp$5 = rest$2.end;
                  } else {
                    const _Some = _bind$3;
                    _tmp$5 = _Some;
                  }
                  const _x$2 = new _M0TPC16string10StringView(_tmp$4, _tmp$5, rest$2.end);
                  acc$2 = acc;
                  rest$3 = _x$2;
                  c = _c;
                  break _L$4;
                }
              } else {
                if ((rest$2.end - rest$2.start | 0) >= 1) {
                  const _x = rest$2.str.charCodeAt(rest$2.start);
                  if (_x === 95) {
                    if (allow_underscore === false) {
                      const _bind$3 = _M0FPC28internal7strconv11syntax__errGuE();
                      if (_bind$3.$tag === 1) {
                        const _ok = _bind$3;
                        _ok._0;
                      } else {
                        return _bind$3;
                      }
                    } else {
                      const _x$2 = new _M0TPC16string10StringView(rest$2.str, rest$2.start + 1 | 0, rest$2.end);
                      _tmp = _x$2;
                      _tmp$3 = false;
                      continue;
                    }
                  } else {
                    const _c = _M0MPC16string6String16unsafe__char__at(rest$2.str, _M0MPC16string6String29offset__of__nth__char_2einner(rest$2.str, 0, rest$2.start, rest$2.end));
                    const _tmp$4 = rest$2.str;
                    const _bind$3 = _M0MPC16string6String29offset__of__nth__char_2einner(rest$2.str, 1, rest$2.start, rest$2.end);
                    let _tmp$5;
                    if (_bind$3 === undefined) {
                      _tmp$5 = rest$2.end;
                    } else {
                      const _Some = _bind$3;
                      _tmp$5 = _Some;
                    }
                    const _x$2 = new _M0TPC16string10StringView(_tmp$4, _tmp$5, rest$2.end);
                    acc$2 = acc;
                    rest$3 = _x$2;
                    c = _c;
                    break _L$4;
                  }
                } else {
                  _break_value = acc;
                  break _L$2;
                }
              }
              break _L$3;
            }
            const c$2 = c;
            let d;
            if (c$2 >= 48 && c$2 <= 57) {
              d = c$2 - 48 | 0;
            } else {
              if (c$2 >= 97 && c$2 <= 122) {
                d = c$2 + -87 | 0;
              } else {
                if (c$2 >= 65 && c$2 <= 90) {
                  d = c$2 + -55 | 0;
                } else {
                  const _bind$3 = _M0FPC28internal7strconv11syntax__errGiE();
                  if (_bind$3.$tag === 1) {
                    const _ok = _bind$3;
                    d = _ok._0;
                  } else {
                    return _bind$3;
                  }
                }
              }
            }
            if (d < _num_base) {
              if (neg) {
                if (BigInt.asIntN(64, acc$2) >= BigInt.asIntN(64, overflow_threshold)) {
                  const next_acc = BigInt.asUintN(64, BigInt.asUintN(64, acc$2 * BigInt.asUintN(64, BigInt(_num_base))) - BigInt.asUintN(64, BigInt(d)));
                  if (BigInt.asIntN(64, next_acc) <= BigInt.asIntN(64, acc$2)) {
                    _tmp = rest$3;
                    _tmp$2 = next_acc;
                    _tmp$3 = true;
                    continue;
                  } else {
                    const _bind$3 = _M0FPC28internal7strconv10range__errGuE();
                    if (_bind$3.$tag === 1) {
                      const _ok = _bind$3;
                      _ok._0;
                    } else {
                      return _bind$3;
                    }
                  }
                } else {
                  const _bind$3 = _M0FPC28internal7strconv10range__errGuE();
                  if (_bind$3.$tag === 1) {
                    const _ok = _bind$3;
                    _ok._0;
                  } else {
                    return _bind$3;
                  }
                }
              } else {
                if (BigInt.asIntN(64, acc$2) < BigInt.asIntN(64, overflow_threshold)) {
                  const next_acc = BigInt.asUintN(64, BigInt.asUintN(64, acc$2 * BigInt.asUintN(64, BigInt(_num_base))) + BigInt.asUintN(64, BigInt(d)));
                  if (BigInt.asIntN(64, next_acc) >= BigInt.asIntN(64, acc$2)) {
                    _tmp = rest$3;
                    _tmp$2 = next_acc;
                    _tmp$3 = true;
                    continue;
                  } else {
                    const _bind$3 = _M0FPC28internal7strconv10range__errGuE();
                    if (_bind$3.$tag === 1) {
                      const _ok = _bind$3;
                      _ok._0;
                    } else {
                      return _bind$3;
                    }
                  }
                } else {
                  const _bind$3 = _M0FPC28internal7strconv10range__errGuE();
                  if (_bind$3.$tag === 1) {
                    const _ok = _bind$3;
                    _ok._0;
                  } else {
                    return _bind$3;
                  }
                }
              }
            } else {
              const _bind$3 = _M0FPC28internal7strconv11syntax__errGuE();
              if (_bind$3.$tag === 1) {
                const _ok = _bind$3;
                _ok._0;
              } else {
                return _bind$3;
              }
            }
          }
          continue;
        }
      }
      return new _M0DTPC16result6ResultGlRPC15error5ErrorE2Ok(_break_value);
    } else {
      return _M0FPC28internal7strconv11syntax__errGlE();
    }
  } else {
    return _M0FPC28internal7strconv11syntax__errGlE();
  }
}
function _M0FPC28internal7strconv17check__underscore(str) {
  if (_M0MPC16string10StringView20contains__code__unit(str, 95)) {
    let rest;
    if ((str.end - str.start | 0) >= 1) {
      const _x = str.str.charCodeAt(str.start);
      switch (_x) {
        case 43: {
          const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
          rest = _x$2;
          break;
        }
        case 45: {
          const _x$3 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
          rest = _x$3;
          break;
        }
        default: {
          rest = str;
        }
      }
    } else {
      rest = str;
    }
    let rest$2;
    let allow_underscore;
    let hex;
    _L: {
      let _cursor_223 = 0;
      const _input_end_225 = rest.end - rest.start | 0;
      let _accept_state_226 = -1;
      let _match_end_227 = -1;
      let _labelled_block_result;
      _L$2: {
        if ((_cursor_223 + 1 | 0) < _input_end_225) {
          if (rest.str.charCodeAt(rest.start + _cursor_223 | 0) === 48) {
            _cursor_223 = _cursor_223 + 1 | 0;
            let _labelled_block_result$2;
            _L$3: {
              let _labelled_block_result$3;
              _L$4: {
                let _labelled_block_result$4;
                _L$5: {
                  const _next_char_229 = rest.str.charCodeAt(rest.start + _cursor_223 | 0);
                  _cursor_223 = _cursor_223 + 1 | 0;
                  if (_next_char_229 < 89) {
                    if (_next_char_229 < 79) {
                      if (_next_char_229 === 66) {
                        _labelled_block_result$2 = undefined;
                        break _L$3;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    } else {
                      if (_next_char_229 > 79) {
                        if (_next_char_229 < 88) {
                          _labelled_block_result = undefined;
                          break _L$2;
                        } else {
                          _labelled_block_result$4 = undefined;
                          break _L$5;
                        }
                      } else {
                        _labelled_block_result$3 = undefined;
                        break _L$4;
                      }
                    }
                  } else {
                    if (_next_char_229 > 97) {
                      if (_next_char_229 < 112) {
                        if (_next_char_229 < 99) {
                          _labelled_block_result$2 = undefined;
                          break _L$3;
                        } else {
                          if (_next_char_229 > 110) {
                            _labelled_block_result$3 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        }
                      } else {
                        if (_next_char_229 > 119) {
                          if (_next_char_229 < 121) {
                            _labelled_block_result$4 = undefined;
                            break _L$5;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  }
                }
                _accept_state_226 = 2;
                _match_end_227 = _cursor_223;
                _labelled_block_result = undefined;
                break _L$2;
              }
              _accept_state_226 = 1;
              _match_end_227 = _cursor_223;
              _labelled_block_result = undefined;
              break _L$2;
            }
            _accept_state_226 = 0;
            _match_end_227 = _cursor_223;
            _labelled_block_result = undefined;
            break _L$2;
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        } else {
          _labelled_block_result = undefined;
          break _L$2;
        }
      }
      const _bind = _accept_state_226;
      switch (_bind) {
        case 2: {
          const rest$3 = _M0MPC16string10StringView12unsafe__view(rest, _match_end_227, _input_end_225);
          rest$2 = rest$3;
          allow_underscore = true;
          hex = true;
          break _L;
        }
        case 1: {
          const rest$4 = _M0MPC16string10StringView12unsafe__view(rest, _match_end_227, _input_end_225);
          rest$2 = rest$4;
          allow_underscore = true;
          hex = false;
          break _L;
        }
        case 0: {
          const rest$5 = _M0MPC16string10StringView12unsafe__view(rest, _match_end_227, _input_end_225);
          rest$2 = rest$5;
          allow_underscore = true;
          hex = false;
          break _L;
        }
        default: {
          rest$2 = rest;
          allow_underscore = false;
          hex = false;
          break _L;
        }
      }
    }
    let _tmp = rest$2.str;
    let _tmp$2 = rest$2.start;
    let _tmp$3 = rest$2.end;
    let _tmp$4 = allow_underscore;
    let _tmp$5 = false;
    while (true) {
      const rest_str = _tmp;
      const rest_start = _tmp$2;
      const rest_end = _tmp$3;
      const allow_underscore$2 = _tmp$4;
      const follow_underscore = _tmp$5;
      let rest$3;
      _L$2: {
        _L$3: {
          let rest$4;
          _L$4: {
            _L$5: {
              let rest$5;
              _L$6: {
                let rest$6;
                _L$7: {
                  if ((rest_end - rest_start | 0) === 0) {
                    return true;
                  } else {
                    if ((rest_end - rest_start | 0) === 1) {
                      const _x = rest_str.charCodeAt(rest_start);
                      if (_x === 95) {
                        return false;
                      } else {
                        if (_x >= 48 && _x <= 57) {
                          const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                          rest$6 = _x$2;
                          break _L$7;
                        } else {
                          if (_x >= 97 && _x <= 102) {
                            const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                            if (hex) {
                              rest$5 = _x$2;
                              break _L$6;
                            } else {
                              if (_x === 101) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (follow_underscore === true) {
                                  break _L$3;
                                } else {
                                  rest$3 = _x$2;
                                  break _L$2;
                                }
                              }
                            }
                          } else {
                            if (_x >= 65 && _x <= 70) {
                              const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                              if (hex) {
                                rest$5 = _x$2;
                                break _L$6;
                              } else {
                                if (_x === 69) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (follow_underscore === true) {
                                    break _L$3;
                                  } else {
                                    rest$3 = _x$2;
                                    break _L$2;
                                  }
                                }
                              }
                            } else {
                              if (_x === 46) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (_x === 43) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (_x === 45) {
                                    if (follow_underscore === true) {
                                      break _L$5;
                                    } else {
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                      rest$4 = _x$2;
                                      break _L$4;
                                    }
                                  } else {
                                    if (follow_underscore === true) {
                                      break _L$3;
                                    } else {
                                      const _bind = _M0MPC16string6String29offset__of__nth__char_2einner(rest_str, 1, rest_start, rest_end);
                                      let _tmp$6;
                                      if (_bind === undefined) {
                                        _tmp$6 = rest_end;
                                      } else {
                                        const _Some = _bind;
                                        _tmp$6 = _Some;
                                      }
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, _tmp$6, rest_end);
                                      rest$3 = _x$2;
                                      break _L$2;
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    } else {
                      const _x = rest_str.charCodeAt(rest_start);
                      if (_x === 95) {
                        if (allow_underscore$2 === false) {
                          return false;
                        } else {
                          const _bind = rest_start + 1 | 0;
                          _tmp$2 = _bind;
                          _tmp$4 = false;
                          _tmp$5 = true;
                          continue;
                        }
                      } else {
                        if (_x >= 48 && _x <= 57) {
                          const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                          rest$6 = _x$2;
                          break _L$7;
                        } else {
                          if (_x >= 97 && _x <= 102) {
                            const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                            if (hex) {
                              rest$5 = _x$2;
                              break _L$6;
                            } else {
                              if (_x === 101) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (follow_underscore === true) {
                                  break _L$3;
                                } else {
                                  rest$3 = _x$2;
                                  break _L$2;
                                }
                              }
                            }
                          } else {
                            if (_x >= 65 && _x <= 70) {
                              const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                              if (hex) {
                                rest$5 = _x$2;
                                break _L$6;
                              } else {
                                if (_x === 69) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (follow_underscore === true) {
                                    break _L$3;
                                  } else {
                                    rest$3 = _x$2;
                                    break _L$2;
                                  }
                                }
                              }
                            } else {
                              if (_x === 46) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (_x === 43) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (_x === 45) {
                                    if (follow_underscore === true) {
                                      break _L$5;
                                    } else {
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                      rest$4 = _x$2;
                                      break _L$4;
                                    }
                                  } else {
                                    if (follow_underscore === true) {
                                      break _L$3;
                                    } else {
                                      const _bind = _M0MPC16string6String29offset__of__nth__char_2einner(rest_str, 1, rest_start, rest_end);
                                      let _tmp$6;
                                      if (_bind === undefined) {
                                        _tmp$6 = rest_end;
                                      } else {
                                        const _Some = _bind;
                                        _tmp$6 = _Some;
                                      }
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, _tmp$6, rest_end);
                                      rest$3 = _x$2;
                                      break _L$2;
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
                _tmp = rest$6.str;
                _tmp$2 = rest$6.start;
                _tmp$3 = rest$6.end;
                _tmp$4 = true;
                _tmp$5 = false;
                continue;
              }
              _tmp = rest$5.str;
              _tmp$2 = rest$5.start;
              _tmp$3 = rest$5.end;
              _tmp$4 = true;
              _tmp$5 = false;
              continue;
            }
            return false;
          }
          _tmp = rest$4.str;
          _tmp$2 = rest$4.start;
          _tmp$3 = rest$4.end;
          _tmp$4 = false;
          _tmp$5 = false;
          continue;
        }
        return false;
      }
      _tmp = rest$3.str;
      _tmp$2 = rest$3.start;
      _tmp$3 = rest$3.end;
      _tmp$4 = false;
      _tmp$5 = false;
      continue;
    }
  } else {
    return true;
  }
}
function _M0FPC28internal7strconv14eisel__umul128(a, b) {
  const a_lo = BigInt.asUintN(64, a & 4294967295n);
  const a_hi = BigInt.asUintN(64, BigInt.asUintN(64, a) >> BigInt(32 & 63));
  const b_lo = BigInt.asUintN(64, b & 4294967295n);
  const b_hi = BigInt.asUintN(64, BigInt.asUintN(64, b) >> BigInt(32 & 63));
  const x = BigInt.asUintN(64, a_lo * b_lo);
  const y = BigInt.asUintN(64, BigInt.asUintN(64, a_hi * b_lo) + BigInt.asUintN(64, BigInt.asUintN(64, x) >> BigInt(32 & 63)));
  const z = BigInt.asUintN(64, BigInt.asUintN(64, a_lo * b_hi) + BigInt.asUintN(64, y & 4294967295n));
  const hi = BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, a_hi * b_hi) + BigInt.asUintN(64, BigInt.asUintN(64, y) >> BigInt(32 & 63))) + BigInt.asUintN(64, BigInt.asUintN(64, z) >> BigInt(32 & 63)));
  return new _M0TPC28internal7strconv12EiselProduct(BigInt.asUintN(64, a * b), hi);
}
function _M0FPC28internal7strconv20try__eisel__lemire64(mantissa, exponent, negative) {
  if (BigInt.asUintN(64, mantissa) === BigInt.asUintN(64, 0n)) {
    return negative ? $i64_reinterpret_f64(9223372036854775808n) : 0;
  }
  if (BigInt.asIntN(64, exponent) < BigInt.asIntN(64, 18446744073709551268n) || BigInt.asIntN(64, exponent) > BigInt.asIntN(64, 347n)) {
    return _M0FPC16double14not__a__number;
  }
  const exponent$2 = Number(BigInt.asIntN(32, exponent)) | 0;
  const table_index = Math.imul(exponent$2 - -348 | 0, 2) | 0;
  const pow_hi = table_index >>> 0 < _M0FPC28internal7strconv27eisel__lemire__pow10__table.length ? _M0FPC28internal7strconv27eisel__lemire__pow10__table[table_index] : $oob();
  const _p = table_index + 1 | 0;
  const pow_lo = _p >>> 0 < _M0FPC28internal7strconv27eisel__lemire__pow10__table.length ? _M0FPC28internal7strconv27eisel__lemire__pow10__table[_p] : $oob();
  const pow_exp2 = 1 + (Math.imul(exponent$2, 108853) >> 15) | 0;
  const leading_zeros = $i64_clz(mantissa);
  const normalized = BigInt.asUintN(64, mantissa << BigInt(leading_zeros & 63));
  let result_exp2 = ((pow_exp2 + 63 | 0) + 1023 | 0) - leading_zeros | 0;
  const product = _M0FPC28internal7strconv14eisel__umul128(normalized, pow_hi);
  let product_hi = product.hi;
  let product_lo = product.lo;
  if (BigInt.asUintN(64, BigInt.asUintN(64, product_hi & 511n)) === BigInt.asUintN(64, 511n) && BigInt.asUintN(64, BigInt.asUintN(64, product_lo + normalized)) < BigInt.asUintN(64, normalized)) {
    const wider = _M0FPC28internal7strconv14eisel__umul128(normalized, pow_lo);
    let merged_hi = product_hi;
    const merged_lo = BigInt.asUintN(64, product_lo + wider.hi);
    if (BigInt.asUintN(64, merged_lo) < BigInt.asUintN(64, product_lo)) {
      merged_hi = BigInt.asUintN(64, merged_hi + 1n);
    }
    if (BigInt.asUintN(64, BigInt.asUintN(64, merged_hi & 511n)) === BigInt.asUintN(64, 511n) && (BigInt.asUintN(64, BigInt.asUintN(64, merged_lo + 1n)) === BigInt.asUintN(64, 0n) && BigInt.asUintN(64, BigInt.asUintN(64, wider.lo + normalized)) < BigInt.asUintN(64, normalized))) {
      return _M0FPC16double14not__a__number;
    }
    product_hi = merged_hi;
    product_lo = merged_lo;
  }
  const top_bit = Number(BigInt.asIntN(32, BigInt.asUintN(64, BigInt.asUintN(64, product_hi) >> BigInt(63 & 63)))) | 0;
  let result_mantissa = BigInt.asUintN(64, BigInt.asUintN(64, product_hi) >> BigInt(top_bit + 9 & 63));
  result_exp2 = result_exp2 - (1 - top_bit | 0) | 0;
  if (BigInt.asUintN(64, product_lo) === BigInt.asUintN(64, 0n) && (BigInt.asUintN(64, BigInt.asUintN(64, product_hi & 511n)) === BigInt.asUintN(64, 0n) && BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa & 3n)) === BigInt.asUintN(64, 1n))) {
    return _M0FPC16double14not__a__number;
  }
  result_mantissa = BigInt.asUintN(64, result_mantissa + BigInt.asUintN(64, result_mantissa & 1n));
  result_mantissa = BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa) >> BigInt(1 & 63));
  if (BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa) >> BigInt(53 & 63))) > BigInt.asUintN(64, 0n)) {
    result_mantissa = BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa) >> BigInt(1 & 63));
    result_exp2 = result_exp2 + 1 | 0;
  }
  if (result_exp2 <= 0 || result_exp2 >= 2047) {
    return _M0FPC16double14not__a__number;
  }
  const exponent_bits = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(result_exp2 >>> 0)) << BigInt(52 & 63));
  let result_bits = BigInt.asUintN(64, exponent_bits | BigInt.asUintN(64, result_mantissa & 4503599627370495n));
  if (negative) {
    result_bits = BigInt.asUintN(64, result_bits | 9223372036854775808n);
  }
  return $i64_reinterpret_f64(result_bits);
}
function _M0MPC28internal7strconv7Decimal9new__priv() {
  return new _M0TPC28internal7strconv7Decimal($makebytes(800, 0), 0, 0, false, false, 0);
}
function _M0MPC28internal7strconv7Decimal4trim(self) {
  while (true) {
    let _tmp;
    if (self.digits_num > 0) {
      const _tmp$2 = self.digits;
      const _tmp$3 = self.digits_num - 1 | 0;
      _tmp = (_tmp$3 >>> 0 < _tmp$2.length ? _tmp$2[_tmp$3] : $oob()) === 0;
    } else {
      _tmp = false;
    }
    if (_tmp) {
      self.digits_num = self.digits_num - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (self.digits_num === 0) {
    self.decimal_point = 0;
    return;
  } else {
    return;
  }
}
function _M0FPC28internal7strconv26parse__decimal__from__view(str) {
  const d = _M0MPC28internal7strconv7Decimal9new__priv();
  let has_dp = false;
  let has_digits = false;
  let rest;
  _L: {
    _L$2: {
      if ((str.end - str.start | 0) >= 1) {
        const _x = str.str.charCodeAt(str.start);
        switch (_x) {
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
            d.negative = true;
            rest = _x$2;
            break;
          }
          case 43: {
            rest = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
            break;
          }
          default: {
            break _L$2;
          }
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    rest = str;
  }
  let rest$2;
  let _tmp = rest;
  while (true) {
    const rest$3 = _tmp;
    let rest$4;
    _L$2: {
      _L$3: {
        if ((rest$3.end - rest$3.start | 0) >= 1) {
          const _x = rest$3.str.charCodeAt(rest$3.start);
          if (_x === 95) {
            const _x$2 = new _M0TPC16string10StringView(rest$3.str, rest$3.start + 1 | 0, rest$3.end);
            _tmp = _x$2;
            continue;
          } else {
            if (_x === 46) {
              const _x$2 = new _M0TPC16string10StringView(rest$3.str, rest$3.start + 1 | 0, rest$3.end);
              if (!has_dp) {
                has_dp = true;
                d.decimal_point = d.digits_num;
                _tmp = _x$2;
                continue;
              } else {
                const _bind = _M0FPC28internal7strconv11syntax__errGuE();
                if (_bind.$tag === 1) {
                  const _ok = _bind;
                  _ok._0;
                } else {
                  return _bind;
                }
              }
            } else {
              if (_x >= 48 && _x <= 57) {
                const _x$2 = new _M0TPC16string10StringView(rest$3.str, rest$3.start + 1 | 0, rest$3.end);
                has_digits = true;
                if (_x === 48 && d.digits_num === 0) {
                  d.decimal_point = d.decimal_point - 1 | 0;
                  _tmp = _x$2;
                  continue;
                }
                if (d.digits_num < d.digits.length) {
                  const _tmp$2 = d.digits;
                  const _tmp$3 = d.digits_num;
                  if (_tmp$3 >>> 0 < _tmp$2.length) {
                    _tmp$2[_tmp$3] = (_x - 48 | 0) & 255;
                  } else {
                    $oob();
                  }
                  d.digits_num = d.digits_num + 1 | 0;
                } else {
                  if (!has_dp) {
                    d.overflowed = d.overflowed + 1 | 0;
                  }
                  if (_x !== 48) {
                    d.truncated = true;
                  }
                }
                _tmp = _x$2;
                continue;
              } else {
                rest$4 = rest$3;
                break _L$3;
              }
            }
          }
        } else {
          rest$4 = rest$3;
          break _L$3;
        }
        break _L$2;
      }
      rest$2 = rest$4;
      break;
    }
    continue;
  }
  if (has_digits) {
    if (!has_dp) {
      d.decimal_point = d.digits_num;
    }
    let rest$3;
    let rest$4;
    _L$2: {
      _L$3: {
        if ((rest$2.end - rest$2.start | 0) >= 1) {
          const _x = rest$2.str.charCodeAt(rest$2.start);
          switch (_x) {
            case 101: {
              const _x$2 = new _M0TPC16string10StringView(rest$2.str, rest$2.start + 1 | 0, rest$2.end);
              rest$4 = _x$2;
              break _L$3;
            }
            case 69: {
              const _x$3 = new _M0TPC16string10StringView(rest$2.str, rest$2.start + 1 | 0, rest$2.end);
              rest$4 = _x$3;
              break _L$3;
            }
            default: {
              rest$3 = rest$2;
            }
          }
        } else {
          rest$3 = rest$2;
        }
        break _L$2;
      }
      let exp_sign = 1;
      let rest$5;
      if ((rest$4.end - rest$4.start | 0) >= 1) {
        const _x = rest$4.str.charCodeAt(rest$4.start);
        switch (_x) {
          case 43: {
            rest$5 = new _M0TPC16string10StringView(rest$4.str, rest$4.start + 1 | 0, rest$4.end);
            break;
          }
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(rest$4.str, rest$4.start + 1 | 0, rest$4.end);
            exp_sign = -1;
            rest$5 = _x$2;
            break;
          }
          default: {
            rest$5 = rest$4;
          }
        }
      } else {
        rest$5 = rest$4;
      }
      _L$4: {
        _L$5: {
          if ((rest$5.end - rest$5.start | 0) >= 1) {
            const _x = rest$5.str.charCodeAt(rest$5.start);
            if (_x >= 48 && _x <= 57) {
              const effective_dp = d.decimal_point + d.overflowed | 0;
              const exp_limit = exp_sign > 0 ? (effective_dp < 311 ? 311 - effective_dp | 0 : 0) : effective_dp > -331 ? effective_dp + 331 | 0 : 0;
              let exp = 0;
              let rest$6;
              let _tmp$2 = rest$5;
              while (true) {
                const rest$7 = _tmp$2;
                let rest$8;
                _L$6: {
                  if ((rest$7.end - rest$7.start | 0) >= 1) {
                    const _x$2 = rest$7.str.charCodeAt(rest$7.start);
                    if (_x$2 === 95) {
                      const _x$3 = new _M0TPC16string10StringView(rest$7.str, rest$7.start + 1 | 0, rest$7.end);
                      _tmp$2 = _x$3;
                      continue;
                    } else {
                      if (_x$2 >= 48 && _x$2 <= 57) {
                        const _x$3 = new _M0TPC16string10StringView(rest$7.str, rest$7.start + 1 | 0, rest$7.end);
                        if (exp < exp_limit) {
                          exp = (Math.imul(exp, 10) | 0) + (_x$2 - 48 | 0) | 0;
                          if (exp > exp_limit) {
                            exp = exp_limit;
                          }
                        }
                        _tmp$2 = _x$3;
                        continue;
                      } else {
                        rest$8 = rest$7;
                        break _L$6;
                      }
                    }
                  } else {
                    rest$8 = rest$7;
                    break _L$6;
                  }
                }
                rest$6 = rest$8;
                break;
              }
              d.decimal_point = d.decimal_point + (Math.imul(exp_sign, exp) | 0) | 0;
              rest$3 = rest$6;
            } else {
              break _L$5;
            }
          } else {
            break _L$5;
          }
          break _L$4;
        }
        const _bind = _M0FPC28internal7strconv11syntax__errGlE();
        if (_bind.$tag === 1) {
          const _ok = _bind;
          rest$3 = _ok._0;
        } else {
          return _bind;
        }
      }
    }
    if ((rest$3.end - rest$3.start | 0) === 0) {
      _M0MPC28internal7strconv7Decimal4trim(d);
      return new _M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE2Ok(d);
    } else {
      return _M0FPC28internal7strconv11syntax__errGlE();
    }
  } else {
    return _M0FPC28internal7strconv11syntax__errGlE();
  }
}
function _M0FPC28internal7strconv20parse__decimal__priv(str) {
  return _M0FPC28internal7strconv26parse__decimal__from__view(str);
}
function _M0FPC28internal7strconv14assemble__bits(mantissa, exponent, negative) {
  const biased_exp = exponent - _M0FPC28internal7strconv12double__info.bias | 0;
  let bits = BigInt.asUintN(64, mantissa & BigInt.asUintN(64, BigInt.asUintN(64, 1n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)) - 1n));
  const exp_bits = BigInt.asUintN(64, BigInt(biased_exp & ((1 << _M0FPC28internal7strconv12double__info.exponent_bits) - 1 | 0)));
  bits = BigInt.asUintN(64, bits | BigInt.asUintN(64, exp_bits << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)));
  if (negative) {
    bits = BigInt.asUintN(64, bits | BigInt.asUintN(64, BigInt.asUintN(64, 1n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)) << BigInt(_M0FPC28internal7strconv12double__info.exponent_bits & 63)));
  }
  return bits;
}
function _M0MPC28internal7strconv7Decimal17should__round__up(self, d) {
  if (d < 0 || d >= self.digits_num) {
    return false;
  }
  let _tmp;
  const _tmp$2 = self.digits;
  if ((d >>> 0 < _tmp$2.length ? _tmp$2[d] : $oob()) === 5) {
    _tmp = (d + 1 | 0) === self.digits_num;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    if (self.truncated) {
      return true;
    }
    let _tmp$3;
    if (d > 0) {
      const _tmp$4 = self.digits;
      const _tmp$5 = d - 1 | 0;
      _tmp$3 = ((_tmp$5 >>> 0 < _tmp$4.length ? _tmp$4[_tmp$5] : $oob()) % 2 | 0) !== 0;
    } else {
      _tmp$3 = false;
    }
    return _tmp$3;
  }
  const _tmp$3 = self.digits;
  return (d >>> 0 < _tmp$3.length ? _tmp$3[d] : $oob()) >= 5;
}
function _M0MPC28internal7strconv7Decimal16rounded__integer(self) {
  if (self.decimal_point > 20) {
    return 18446744073709551615n;
  }
  let _tmp = 0n;
  let _tmp$2 = 0;
  while (true) {
    const n = _tmp;
    const i = _tmp$2;
    if (i < self.decimal_point && i < self.digits_num) {
      const _tmp$3 = BigInt.asUintN(64, n * 10n);
      const _tmp$4 = self.digits;
      const _p = i >>> 0 < _tmp$4.length ? _tmp$4[i] : $oob();
      _tmp = BigInt.asUintN(64, _tmp$3 + BigInt.asUintN(64, BigInt(_p)));
      _tmp$2 = i + 1 | 0;
      continue;
    } else {
      let n$2;
      let _tmp$3 = n;
      let _tmp$4 = i;
      while (true) {
        const n$3 = _tmp$3;
        const i$2 = _tmp$4;
        if (i$2 < self.decimal_point) {
          _tmp$3 = BigInt.asUintN(64, n$3 * 10n);
          _tmp$4 = i$2 + 1 | 0;
          continue;
        } else {
          n$2 = n$3;
          break;
        }
      }
      return _M0MPC28internal7strconv7Decimal17should__round__up(self, self.decimal_point) ? BigInt.asUintN(64, n$2 + 1n) : n$2;
    }
  }
}
function _M0MPC28internal7strconv7Decimal11new__digits(self, s) {
  const new_digits = (s >>> 0 < _M0FPC28internal7strconv19left__shift__cheats.length ? _M0FPC28internal7strconv19left__shift__cheats[s] : $oob())._0;
  const cheat_num = (s >>> 0 < _M0FPC28internal7strconv19left__shift__cheats.length ? _M0FPC28internal7strconv19left__shift__cheats[s] : $oob())._1;
  const _bind = cheat_num.length;
  let less;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const code_unit = cheat_num.charCodeAt(i);
      if (i >= self.digits_num) {
        less = true;
        break;
      }
      const d = code_unit - 48 | 0;
      const _tmp$2 = self.digits;
      if ((i >>> 0 < _tmp$2.length ? _tmp$2[i] : $oob()) !== d) {
        const _tmp$3 = self.digits;
        less = (i >>> 0 < _tmp$3.length ? _tmp$3[i] : $oob()) < d;
        break;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      less = false;
      break;
    }
  }
  return less ? new_digits - 1 | 0 : new_digits;
}
function _M0MPC28internal7strconv7Decimal11left__shift(self, s) {
  const new_digits = _M0MPC28internal7strconv7Decimal11new__digits(self, s);
  let read_index = self.digits_num - 1 | 0;
  let write_index = self.digits_num + new_digits | 0;
  let acc = 0n;
  while (true) {
    if (read_index >= 0) {
      const _tmp = self.digits;
      const _tmp$2 = read_index;
      const _p = _tmp$2 >>> 0 < _tmp.length ? _tmp[_tmp$2] : $oob();
      const d = BigInt.asUintN(64, BigInt(_p));
      acc = BigInt.asUintN(64, acc + BigInt.asUintN(64, d << BigInt(s & 63)));
      if (10n === 0n) {
        $panic();
      }
      const quo = BigInt.asUintN(64, BigInt.asIntN(64, acc) / BigInt.asIntN(64, 10n));
      const rem = Number(BigInt.asIntN(32, BigInt.asUintN(64, acc - BigInt.asUintN(64, quo * 10n)))) | 0;
      write_index = write_index - 1 | 0;
      if (write_index < self.digits.length) {
        const _tmp$3 = self.digits;
        const _tmp$4 = write_index;
        if (_tmp$4 >>> 0 < _tmp$3.length) {
          _tmp$3[_tmp$4] = rem & 255;
        } else {
          $oob();
        }
      } else {
        if (rem !== 0) {
          self.truncated = true;
        }
      }
      acc = quo;
      read_index = read_index - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  while (true) {
    if (BigInt.asIntN(64, acc) > BigInt.asIntN(64, 0n)) {
      if (10n === 0n) {
        $panic();
      }
      const quo = BigInt.asUintN(64, BigInt.asIntN(64, acc) / BigInt.asIntN(64, 10n));
      const rem = Number(BigInt.asIntN(32, BigInt.asUintN(64, acc - BigInt.asUintN(64, 10n * quo)))) | 0;
      write_index = write_index - 1 | 0;
      if (write_index < self.digits.length) {
        const _tmp = self.digits;
        const _tmp$2 = write_index;
        if (_tmp$2 >>> 0 < _tmp.length) {
          _tmp[_tmp$2] = rem & 255;
        } else {
          $oob();
        }
      } else {
        if (rem !== 0) {
          self.truncated = true;
        }
      }
      acc = quo;
      continue;
    } else {
      break;
    }
  }
  self.digits_num = self.digits_num + new_digits | 0;
  if (self.digits_num > self.digits.length) {
    self.digits_num = self.digits.length;
  }
  self.decimal_point = self.decimal_point + new_digits | 0;
  _M0MPC28internal7strconv7Decimal4trim(self);
}
function _M0MPC28internal7strconv7Decimal12right__shift(self, s) {
  let read_index = 0;
  let write_index = 0;
  let acc = 0n;
  while (true) {
    if (BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63))) === BigInt.asUintN(64, 0n)) {
      if (read_index >= self.digits_num) {
        while (true) {
          if (BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63))) === BigInt.asUintN(64, 0n)) {
            acc = BigInt.asUintN(64, acc * 10n);
            read_index = read_index + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        break;
      }
      const _tmp = self.digits;
      const _tmp$2 = read_index;
      const d = _tmp$2 >>> 0 < _tmp.length ? _tmp[_tmp$2] : $oob();
      acc = BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + BigInt.asUintN(64, BigInt(d)));
      read_index = read_index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  self.decimal_point = self.decimal_point - (read_index - 1 | 0) | 0;
  const mask = BigInt.asUintN(64, BigInt.asUintN(64, 1n << BigInt(s & 63)) - 1n);
  while (true) {
    if (read_index < self.digits_num) {
      const out = BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63));
      const _tmp = self.digits;
      const _tmp$2 = write_index;
      if (_tmp$2 >>> 0 < _tmp.length) {
        _tmp[_tmp$2] = (Number(BigInt.asIntN(32, out)) | 0) & 255;
      } else {
        $oob();
      }
      write_index = write_index + 1 | 0;
      acc = BigInt.asUintN(64, acc & mask);
      const _tmp$3 = self.digits;
      const _tmp$4 = read_index;
      const d = _tmp$4 >>> 0 < _tmp$3.length ? _tmp$3[_tmp$4] : $oob();
      acc = BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + BigInt.asUintN(64, BigInt(d)));
      read_index = read_index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  while (true) {
    if (BigInt.asUintN(64, acc) > BigInt.asUintN(64, 0n)) {
      const out = BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63));
      if (write_index < self.digits.length) {
        const _tmp = self.digits;
        const _tmp$2 = write_index;
        if (_tmp$2 >>> 0 < _tmp.length) {
          _tmp[_tmp$2] = (Number(BigInt.asIntN(32, out)) | 0) & 255;
        } else {
          $oob();
        }
        write_index = write_index + 1 | 0;
      } else {
        if (BigInt.asUintN(64, out) > BigInt.asUintN(64, 0n)) {
          self.truncated = true;
        }
      }
      acc = BigInt.asUintN(64, acc & mask);
      acc = BigInt.asUintN(64, acc * 10n);
      continue;
    } else {
      break;
    }
  }
  self.digits_num = write_index;
  _M0MPC28internal7strconv7Decimal4trim(self);
}
function _M0MPC28internal7strconv7Decimal11shift__priv(self, s) {
  if (self.digits_num === 0) {
    return undefined;
  }
  let s$2 = s;
  if (s$2 > 0) {
    while (true) {
      if (s$2 > 59) {
        _M0MPC28internal7strconv7Decimal11left__shift(self, 59);
        s$2 = s$2 - 59 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPC28internal7strconv7Decimal11left__shift(self, s$2);
  }
  if (s$2 < 0) {
    while (true) {
      if (s$2 < -59) {
        _M0MPC28internal7strconv7Decimal12right__shift(self, 59);
        s$2 = s$2 + 59 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPC28internal7strconv7Decimal12right__shift(self, -s$2 | 0);
    return;
  } else {
    return;
  }
}
function _M0MPC28internal7strconv7Decimal16to__double__priv(self) {
  let exponent = 0;
  let mantissa = 0n;
  const effective_dp = self.decimal_point + self.overflowed | 0;
  if (self.digits_num === 0 || effective_dp < -330) {
    mantissa = 0n;
    exponent = _M0FPC28internal7strconv12double__info.bias;
    const bits = _M0FPC28internal7strconv14assemble__bits(mantissa, exponent, self.negative);
    return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok($i64_reinterpret_f64(bits));
  }
  if (self.decimal_point > 310) {
    const _bind = _M0FPC28internal7strconv10range__errGuE();
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  self.decimal_point = self.decimal_point + self.overflowed | 0;
  while (true) {
    if (self.decimal_point > 0) {
      let n;
      if (self.decimal_point >= _M0FPC28internal7strconv6powtab.length) {
        n = 60;
      } else {
        const _p = self.decimal_point;
        n = _p >>> 0 < _M0FPC28internal7strconv6powtab.length ? _M0FPC28internal7strconv6powtab[_p] : $oob();
      }
      _M0MPC28internal7strconv7Decimal11shift__priv(self, -n | 0);
      exponent = exponent + n | 0;
      continue;
    } else {
      break;
    }
  }
  while (true) {
    let _tmp;
    if (self.decimal_point < 0) {
      _tmp = true;
    } else {
      let _tmp$2;
      if (self.decimal_point === 0) {
        const _tmp$3 = self.digits;
        _tmp$2 = (0 >>> 0 < _tmp$3.length ? _tmp$3[0] : $oob()) < 5;
      } else {
        _tmp$2 = false;
      }
      _tmp = _tmp$2;
    }
    if (_tmp) {
      let n;
      if ((-self.decimal_point | 0) >= _M0FPC28internal7strconv6powtab.length) {
        n = 60;
      } else {
        const _p = -self.decimal_point | 0;
        n = _p >>> 0 < _M0FPC28internal7strconv6powtab.length ? _M0FPC28internal7strconv6powtab[_p] : $oob();
      }
      _M0MPC28internal7strconv7Decimal11shift__priv(self, n);
      exponent = exponent - n | 0;
      continue;
    } else {
      break;
    }
  }
  exponent = exponent - 1 | 0;
  if (exponent < (_M0FPC28internal7strconv12double__info.bias + 1 | 0)) {
    const n = (_M0FPC28internal7strconv12double__info.bias + 1 | 0) - exponent | 0;
    _M0MPC28internal7strconv7Decimal11shift__priv(self, -n | 0);
    exponent = exponent + n | 0;
  }
  if ((exponent - _M0FPC28internal7strconv12double__info.bias | 0) >= ((1 << _M0FPC28internal7strconv12double__info.exponent_bits) - 1 | 0)) {
    const _bind = _M0FPC28internal7strconv10range__errGuE();
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  _M0MPC28internal7strconv7Decimal11shift__priv(self, _M0FPC28internal7strconv12double__info.mantissa_bits + 1 | 0);
  mantissa = _M0MPC28internal7strconv7Decimal16rounded__integer(self);
  if (BigInt.asUintN(64, mantissa) === BigInt.asUintN(64, BigInt.asUintN(64, 2n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)))) {
    mantissa = BigInt.asUintN(64, BigInt.asIntN(64, mantissa) >> BigInt(1 & 63));
    exponent = exponent + 1 | 0;
    if ((exponent - _M0FPC28internal7strconv12double__info.bias | 0) >= ((1 << _M0FPC28internal7strconv12double__info.exponent_bits) - 1 | 0)) {
      const _bind = _M0FPC28internal7strconv10range__errGuE();
      if (_bind.$tag === 1) {
        const _ok = _bind;
        _ok._0;
      } else {
        return _bind;
      }
    }
  }
  if (BigInt.asUintN(64, BigInt.asUintN(64, mantissa & BigInt.asUintN(64, 1n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)))) === BigInt.asUintN(64, 0n)) {
    exponent = _M0FPC28internal7strconv12double__info.bias;
  }
  const bits = _M0FPC28internal7strconv14assemble__bits(mantissa, exponent, self.negative);
  return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok($i64_reinterpret_f64(bits));
}
function _M0FPC28internal7strconv17pow10__fast__path(exponent) {
  const _p = exponent & 31;
  return _p >>> 0 < _M0FPC28internal7strconv5table.length ? _M0FPC28internal7strconv5table[_p] : $oob();
}
function _M0MPC28internal7strconv6Number14is__fast__path(self) {
  return BigInt.asIntN(64, _M0FPC28internal7strconv25min__exponent__fast__path) <= BigInt.asIntN(64, self.exponent) && (BigInt.asIntN(64, self.exponent) <= BigInt.asIntN(64, _M0FPC28internal7strconv36max__exponent__disguised__fast__path) && (BigInt.asUintN(64, self.mantissa) <= BigInt.asUintN(64, _M0FPC28internal7strconv25max__mantissa__fast__path) && !self.many_digits));
}
function _M0MPC28internal7strconv6Number15try__fast__path(self) {
  if (_M0MPC28internal7strconv6Number14is__fast__path(self)) {
    let value;
    if (BigInt.asIntN(64, self.exponent) <= BigInt.asIntN(64, _M0FPC28internal7strconv25max__exponent__fast__path)) {
      const value$2 = $f64_convert_i64_u(BigInt.asUintN(64, self.mantissa));
      value = BigInt.asIntN(64, self.exponent) < BigInt.asIntN(64, 0n) ? value$2 / _M0FPC28internal7strconv17pow10__fast__path(-(Number(BigInt.asIntN(32, self.exponent)) | 0) | 0) : value$2 * _M0FPC28internal7strconv17pow10__fast__path(Number(BigInt.asIntN(32, self.exponent)) | 0);
    } else {
      const shift = BigInt.asUintN(64, self.exponent - _M0FPC28internal7strconv25max__exponent__fast__path);
      const _tmp = self.mantissa;
      const _p = Number(BigInt.asIntN(32, shift)) | 0;
      const _bind = _M0FPC28internal7strconv12checked__mul(_tmp, _p >>> 0 < _M0FPC28internal7strconv10int__pow10.length ? _M0FPC28internal7strconv10int__pow10[_p] : $oob());
      if (_bind === undefined) {
        return _M0DTPC16option6OptionGdE4None__;
      } else {
        const _Some = _bind;
        const _mantissa = _Some;
        if (BigInt.asUintN(64, _mantissa) > BigInt.asUintN(64, _M0FPC28internal7strconv25max__mantissa__fast__path)) {
          return _M0DTPC16option6OptionGdE4None__;
        }
        value = $f64_convert_i64_u(BigInt.asUintN(64, _mantissa)) * _M0FPC28internal7strconv17pow10__fast__path(Number(BigInt.asIntN(32, _M0FPC28internal7strconv25max__exponent__fast__path)) | 0);
      }
    }
    return new _M0DTPC16option6OptionGdE4Some(self.negative ? -value : value);
  } else {
    return _M0DTPC16option6OptionGdE4None__;
  }
}
function _M0FPC28internal7strconv13parse__double(str) {
  if (!((str.end - str.start | 0) === 0)) {
    if (_M0FPC28internal7strconv17check__underscore(str)) {
      const _bind = _M0FPC28internal7strconv13parse__number(str);
      let _bind$2;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        _bind$2 = _ok._0;
      } else {
        return _bind;
      }
      if (_bind$2 === undefined) {
        return _M0FPC28internal7strconv15parse__inf__nan(str);
      } else {
        const _Some = _bind$2;
        const _num = _Some;
        const _bind$3 = _M0MPC28internal7strconv6Number15try__fast__path(_num);
        if (_bind$3.$tag === 1) {
          const _Some$2 = _bind$3;
          const _value = _Some$2._0;
          return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_value);
        } else {
          const fast = _num.many_digits ? _M0FPC16double14not__a__number : _M0FPC28internal7strconv20try__eisel__lemire64(_num.mantissa, _num.exponent, _num.negative);
          if (fast !== fast) {
            const _bind$4 = _M0FPC28internal7strconv20parse__decimal__priv(str);
            let _tmp;
            if (_bind$4.$tag === 1) {
              const _ok = _bind$4;
              _tmp = _ok._0;
            } else {
              return _bind$4;
            }
            return _M0MPC28internal7strconv7Decimal16to__double__priv(_tmp);
          } else {
            return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(fast);
          }
        }
      }
    } else {
      return _M0FPC28internal7strconv11syntax__errGdE();
    }
  } else {
    return _M0FPC28internal7strconv11syntax__errGdE();
  }
}
function _M0IPC14json15JsonDecodeErrorPB4Show6output(_x_1343, _x_1344) {
  const _JsonDecodeError = _x_1343;
  const _$42$arg_1345 = _JsonDecodeError._0;
  _x_1344.method_table.method_0(_x_1344.self, "JsonDecodeError(");
  const _$42$x0_1346 = _$42$arg_1345._0;
  const _$42$x1_1347 = _$42$arg_1345._1;
  _x_1344.method_table.method_0(_x_1344.self, "(");
  _M0MPB6Logger13write__objectGRPC14json13DecodeContextE(_x_1344, _$42$x0_1346);
  _x_1344.method_table.method_0(_x_1344.self, ", ");
  _M0MPB6Logger13write__objectGsE(_x_1344, _$42$x1_1347);
  _x_1344.method_table.method_0(_x_1344.self, ")");
  _x_1344.method_table.method_0(_x_1344.self, ")");
}
function _M0MPC14json4Json4JsonGdE(value) {
  return _M0IPC16double6DoublePC14json6ToJson8to__json(value);
}
function _M0FPC14json20offset__to__position(input, offset) {
  const _bind = _M0MPC16string10StringView11code__units(input);
  const _bind$2 = _bind.end - _bind.start | 0;
  const _bind$3 = offset < 0 ? 0 : offset > _bind$2 ? _bind$2 : offset;
  const _bind_buf = _bind.buf;
  const _bind_start = _bind.start;
  const _bind_end = _bind$3 + _bind.start | 0;
  const _bind$4 = _bind_end - _bind_start | 0;
  let _tmp = 0;
  let _tmp$2 = 1;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp;
    const line = _tmp$2;
    const column = _tmp$3;
    if (_ < _bind$4) {
      const code_unit = _bind_buf[_bind_start + _ | 0];
      if (code_unit === 10) {
        _tmp = _ + 1 | 0;
        _tmp$2 = line + 1 | 0;
        _tmp$3 = 0;
        continue;
      } else {
        _tmp = _ + 1 | 0;
        _tmp$3 = column + 1 | 0;
        continue;
      }
    } else {
      return new _M0TPC14json8Position(line, column);
    }
  }
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGORPC14json4JsonE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGcE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGiE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGsE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0IPC14json10ParseErrorPB4Show6output(self, logger) {
  switch (self.$tag) {
    case 6: {
      const _InvalidChar = self;
      const _x = _InvalidChar._0;
      const _line = _x.line;
      const _column = _x.column;
      const _c = _InvalidChar._1;
      logger.method_table.method_0(logger.self, "Invalid character ");
      logger.method_table.method_4(logger.self, { self: _M0MPC14char4Char14escape_2einner(_c, true), method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, " at line ");
      logger.method_table.method_4(logger.self, { self: _line, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, ", column ");
      logger.method_table.method_4(logger.self, { self: _column, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      return;
    }
    case 5: {
      logger.method_table.method_0(logger.self, "Unexpected end of file");
      return;
    }
    case 2: {
      const _DuplicateKey = self;
      const _x$2 = _DuplicateKey._0;
      const _line$2 = _x$2.line;
      const _column$2 = _x$2.column;
      const _key = _DuplicateKey._1;
      logger.method_table.method_0(logger.self, "Duplicate key ");
      logger.method_table.method_4(logger.self, { self: _M0MPC16string6String14escape_2einner(_key, true), method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, " at line ");
      logger.method_table.method_4(logger.self, { self: _line$2, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, ", column ");
      logger.method_table.method_4(logger.self, { self: _column$2, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      return;
    }
    case 4: {
      const _InvalidNumber = self;
      const _x$3 = _InvalidNumber._0;
      const _line$3 = _x$3.line;
      const _column$3 = _x$3.column;
      const _s = _InvalidNumber._1;
      logger.method_table.method_0(logger.self, "Invalid number ");
      logger.method_table.method_4(logger.self, { self: _s, method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, " at line ");
      logger.method_table.method_4(logger.self, { self: _line$3, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, ", column ");
      logger.method_table.method_4(logger.self, { self: _column$3, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      return;
    }
    case 3: {
      const _InvalidIdentEscape = self;
      const _x$4 = _InvalidIdentEscape._0;
      const _line$4 = _x$4.line;
      const _column$4 = _x$4.column;
      logger.method_table.method_0(logger.self, "Invalid escape sequence in identifier at line ");
      logger.method_table.method_4(logger.self, { self: _line$4, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      logger.method_table.method_0(logger.self, ", column ");
      logger.method_table.method_4(logger.self, { self: _column$4, method_table: _M0FP049Int_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
      return;
    }
    default: {
      logger.method_table.method_0(logger.self, "Depth limit exceeded, please increase the max_nesting_depth parameter");
      return;
    }
  }
}
function _M0MPC14json13DecodeContext4copy(self) {
  switch (self.$tag) {
    case 0: {
      return _M0DTPC14json13DecodeContext4Root__;
    }
    case 1: {
      const _Key = self;
      const _parent = _Key._0;
      const _key = _Key._1;
      return new _M0DTPC14json13DecodeContext3Key(_M0MPC14json13DecodeContext4copy(_parent), _key);
    }
    default: {
      const _Index = self;
      const _parent$2 = _Index._0;
      const _index = _Index._1;
      return new _M0DTPC14json13DecodeContext5Index(_M0MPC14json13DecodeContext4copy(_parent$2), _index);
    }
  }
}
function _M0MPC14json13DecodeContext5error(self, message) {
  return new _M0DTPC15error5Error61moonbitlang_2fcore_2fjson_2eJsonDecodeError_2eJsonDecodeError({ _0: _M0MPC14json13DecodeContext4copy(self), _1: message });
}
function _M0FPC14json13decode__errorGlE(path, msg) {
  return new _M0DTPC16result6ResultGlRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(path, msg));
}
function _M0FPC14json13decode__errorGiE(path, msg) {
  return new _M0DTPC16result6ResultGiRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(path, msg));
}
function _M0FPC14json13decode__errorGuE(path, msg) {
  return new _M0DTPC16result6ResultGuRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(path, msg));
}
function _M0FPC14json8to__jsonGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEE(value) {
  return _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantE(value);
}
function _M0FPC14json8to__jsonGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEE(value) {
  return _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE(value);
}
function _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffE(value) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas10LayoutDiffPC14json6ToJson8to__json(value);
}
function _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas10UploadPlanE(value) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas10UploadPlanPC14json6ToJson8to__json(value);
}
function _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(value) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas9PlacementPC14json6ToJson8to__json(value);
}
function _M0FPC14json8to__jsonGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEE(value) {
  return _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeE(value);
}
function _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas10PackReportE(value) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas10PackReportPC14json6ToJson8to__json(value);
}
function _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(value) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json6ToJson8to__json(value);
}
function _M0FPC14json8to__jsonGsE(value) {
  return new _M0DTPC14json4Json6String(value);
}
function _M0FPC14json8to__jsonGRPB5ArrayGsEE(value) {
  return _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(value);
}
function _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionE(value) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionPC14json6ToJson8to__json(value);
}
function _M0IPC14bool4BoolPC14json6ToJson8to__json(self) {
  return self ? _M0DTPC14json4Json4True__ : _M0DTPC14json4Json5False__;
}
function _M0IPC13int3IntPC14json6ToJson8to__json(self) {
  const _p = self + 0;
  const _p$2 = undefined;
  return new _M0DTPC14json4Json6Number(_p, _p$2);
}
function _M0IPC15int645Int64PC14json6ToJson8to__json(self) {
  const _p = _M0MPC15int645Int6418to__string_2einner(self, 10);
  return new _M0DTPC14json4Json6String(_p);
}
function _M0IPC16double6DoublePC14json6ToJson8to__json(self) {
  if (self !== self) {
    const _p = "NaN";
    return new _M0DTPC14json4Json6String(_p);
  } else {
    if (self > $i64_reinterpret_f64(9218868437227405311n)) {
      const _p = "Infinity";
      return new _M0DTPC14json4Json6String(_p);
    } else {
      if (self < $i64_reinterpret_f64(18442240474082181119n)) {
        const _p = "-Infinity";
        return new _M0DTPC14json4Json6String(_p);
      } else {
        const _p = undefined;
        return new _M0DTPC14json4Json6Number(self, _p);
      }
    }
  }
}
function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(self) {
  const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(self.len);
  const _p$2 = self.len;
  const _p$3 = self.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0IP48Kleinrat10atlaspatch3src5atlas9PlacementPC14json6ToJson8to__json(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC14json4Json5Array(_p);
}
function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(self) {
  const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(self.len);
  const _p$2 = self.len;
  const _p$3 = self.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = new _M0DTPC14json4Json6String(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC14json4Json5Array(_p);
}
function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantE(self) {
  const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(self.len);
  const _p$2 = self.len;
  const _p$3 = self.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0IP48Kleinrat10atlaspatch3src5atlas13LayoutVariantPC14json6ToJson8to__json(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC14json4Json5Array(_p);
}
function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE(self) {
  const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(self.len);
  const _p$2 = self.len;
  const _p$3 = self.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0IP48Kleinrat10atlaspatch3src5atlas11PatchRegionPC14json6ToJson8to__json(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC14json4Json5Array(_p);
}
function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeE(self) {
  const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(self.len);
  const _p$2 = self.len;
  const _p$3 = self.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0IP48Kleinrat10atlaspatch3src5atlas15PlacementChangePC14json6ToJson8to__json(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC14json4Json5Array(_p);
}
function _M0MPC14json12ParseContext21lex__skip__whitespace(ctx) {
  const end = ctx.end_offset;
  let _tmp;
  let _tmp$2 = ctx.offset;
  _L: while (true) {
    const offset = _tmp$2;
    if (offset >= end) {
      _tmp = offset;
      break;
    }
    _L$2: {
      const _bind = ctx.input;
      const _bind$2 = _bind.str.charCodeAt(_bind.start + offset | 0);
      switch (_bind$2) {
        case 32: {
          break _L$2;
        }
        case 9: {
          break _L$2;
        }
        case 13: {
          break _L$2;
        }
        case 10: {
          break _L$2;
        }
        default: {
          _tmp = offset;
          break _L;
        }
      }
    }
    _tmp$2 = offset + 1 | 0;
    continue;
  }
  ctx.offset = _tmp;
}
function _M0FPC14json12checked__mul(a, b) {
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 0n) || BigInt.asUintN(64, b) === BigInt.asUintN(64, 0n)) {
    return _M0FPC14json12checked__mulN6constrS4940;
  }
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 1n)) {
    return b;
  }
  if (BigInt.asUintN(64, b) === BigInt.asUintN(64, 1n)) {
    return a;
  }
  if ($i64_clz(b) === 0 || $i64_clz(a) === 0) {
    return undefined;
  }
  if (b === 0n) {
    $panic();
  }
  const quotient = BigInt.asUintN(64, BigInt.asUintN(64, 18446744073709551615n) / BigInt.asUintN(64, b));
  return BigInt.asUintN(64, a) > BigInt.asUintN(64, quotient) ? undefined : BigInt.asUintN(64, a * b);
}
function _M0FPC14json23json__pow10__fast__path(exponent) {
  const _p = exponent & 31;
  return _p >>> 0 < _M0FPC14json12pow10__table.length ? _M0FPC14json12pow10__table[_p] : $oob();
}
function _M0MPC14json14JsonNumberScan17try__fast__double(self) {
  if (BigInt.asUintN(64, self.mantissa) === BigInt.asUintN(64, 0n)) {
    return self.negative ? -0 : 0;
  }
  if (self.many_digits || (BigInt.asIntN(64, self.exponent) < BigInt.asIntN(64, 18446744073709551594n) || (BigInt.asIntN(64, self.exponent) > BigInt.asIntN(64, 37n) || BigInt.asUintN(64, self.mantissa) > BigInt.asUintN(64, 9007199254740992n)))) {
    return _M0FPC16double14not__a__number;
  }
  let value;
  if (BigInt.asIntN(64, self.exponent) <= BigInt.asIntN(64, 22n)) {
    const value$2 = $f64_convert_i64_u(BigInt.asUintN(64, self.mantissa));
    value = BigInt.asIntN(64, self.exponent) < BigInt.asIntN(64, 0n) ? value$2 / _M0FPC14json23json__pow10__fast__path(-(Number(BigInt.asIntN(32, self.exponent)) | 0) | 0) : value$2 * _M0FPC14json23json__pow10__fast__path(Number(BigInt.asIntN(32, self.exponent)) | 0);
  } else {
    const shift = BigInt.asUintN(64, self.exponent - 22n);
    const _tmp = self.mantissa;
    const _p = Number(BigInt.asIntN(32, shift)) | 0;
    const _bind = _M0FPC14json12checked__mul(_tmp, _p >>> 0 < _M0FPC14json17int__pow10__table.length ? _M0FPC14json17int__pow10__table[_p] : $oob());
    if (_bind === undefined) {
      return _M0FPC16double14not__a__number;
    } else {
      const _Some = _bind;
      const _mantissa = _Some;
      if (BigInt.asUintN(64, _mantissa) > BigInt.asUintN(64, 9007199254740992n)) {
        return _M0FPC16double14not__a__number;
      }
      value = $f64_convert_i64_u(BigInt.asUintN(64, _mantissa)) * _M0FPC14json23json__pow10__fast__path(22);
    }
  }
  return self.negative ? -value : value;
}
function _M0MPC14json12ParseContext17lex__integer__end(ctx, start, end) {
  const _bind = ctx.input;
  const negative = _bind.str.charCodeAt(_bind.start + start | 0) === 45;
  const number_start = negative ? start + 1 | 0 : start;
  let _tmp = number_start;
  let _tmp$2 = 0n;
  while (true) {
    const i = _tmp;
    const acc = _tmp$2;
    if (i >= end) {
      const value = negative ? BigInt.asUintN(64, -acc) : acc;
      const _bind$2 = $f64_convert_i64(BigInt.asIntN(64, value));
      const _bind$3 = undefined;
      return new _M0TPC14json11LexedNumber(_bind$3, _bind$2);
    }
    const _bind$2 = ctx.input;
    const digit = BigInt.asUintN(64, BigInt(_bind$2.str.charCodeAt(_bind$2.start + i | 0) - 48 | 0));
    if (10n === 0n) {
      $panic();
    }
    if (BigInt.asIntN(64, acc) > BigInt.asIntN(64, BigInt.asUintN(64, BigInt.asIntN(64, BigInt.asUintN(64, 9007199254740991n - digit)) / BigInt.asIntN(64, 10n)))) {
      const s = _M0MPC16string10StringView12unsafe__view(ctx.input, start, end);
      let _try_err;
      _L: {
        const _bind$3 = _M0FPC28internal7strconv13parse__double(s);
        let value;
        if (_bind$3.$tag === 1) {
          const _ok = _bind$3;
          value = _ok._0;
        } else {
          const _err = _bind$3;
          _try_err = _err._0;
          break _L;
        }
        const _bind$4 = s;
        return new _M0TPC14json11LexedNumber(_bind$4, value);
      }
      let _tmp$3;
      if (negative) {
        const _bind$3 = s;
        _tmp$3 = new _M0TPC14json11LexedNumber(_bind$3, _M0FPC16double13neg__infinity);
      } else {
        const _bind$3 = s;
        _tmp$3 = new _M0TPC14json11LexedNumber(_bind$3, _M0FPC16double8infinity);
      }
      return _tmp$3;
    }
    _tmp = i + 1 | 0;
    _tmp$2 = BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + digit);
    continue;
  }
}
function _M0MPC14json12ParseContext18scan__json__number(ctx, start, end) {
  const _bind = ctx.input;
  const negative = _bind.str.charCodeAt(_bind.start + start | 0) === 45;
  let has_decimal = false;
  let has_exponent = false;
  let exponent_negative = false;
  let exponent_part = 0n;
  let fractional_digits = 0;
  let mantissa = 0n;
  let significant_digits = 0;
  let seen_nonzero = false;
  const _bind$2 = negative ? start + 1 | 0 : start;
  let _tmp = _bind$2;
  while (true) {
    const i = _tmp;
    if (i < end) {
      _L: {
        _L$2: {
          const _bind$3 = ctx.input;
          const _bind$4 = _bind$3.str.charCodeAt(_bind$3.start + i | 0);
          if (_bind$4 >= 48 && _bind$4 <= 57) {
            const digit = _bind$4 - 48 | 0;
            if (has_exponent) {
              if (BigInt.asIntN(64, exponent_part) < BigInt.asIntN(64, 100000n)) {
                const next_exponent = BigInt.asUintN(64, BigInt.asUintN(64, exponent_part * 10n) + BigInt.asUintN(64, BigInt(digit)));
                exponent_part = BigInt.asIntN(64, next_exponent) > BigInt.asIntN(64, 100000n) ? 100000n : next_exponent;
              }
            } else {
              if (has_decimal) {
                fractional_digits = fractional_digits + 1 | 0;
              }
              if (digit !== 0 || seen_nonzero) {
                seen_nonzero = true;
                significant_digits = significant_digits + 1 | 0;
                if (significant_digits <= 19) {
                  mantissa = BigInt.asUintN(64, BigInt.asUintN(64, mantissa * 10n) + BigInt.asUintN(64, BigInt(digit >>> 0)));
                }
              }
            }
          } else {
            if (_bind$4 === 46) {
              has_decimal = true;
            } else {
              if (_bind$4 === 101) {
                break _L$2;
              } else {
                if (_bind$4 === 69) {
                  break _L$2;
                }
              }
            }
          }
          break _L;
        }
        has_exponent = true;
        if ((i + 1 | 0) < end) {
          const _bind$3 = ctx.input;
          const next = _bind$3.str.charCodeAt(_bind$3.start + (i + 1 | 0) | 0);
          if (next === 45) {
            exponent_negative = true;
          }
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const exponent_part$2 = exponent_negative ? BigInt.asUintN(64, -exponent_part) : exponent_part;
  return new _M0TPC14json14JsonNumberScan(negative, !has_decimal && !has_exponent, mantissa, BigInt.asUintN(64, exponent_part$2 - BigInt.asUintN(64, BigInt(fractional_digits))), significant_digits > 19);
}
function _M0MPC14json12ParseContext18lex__number__value(ctx, start, end) {
  const scan = _M0MPC14json12ParseContext18scan__json__number(ctx, start, end);
  if (scan.is_integer) {
    if (!scan.many_digits && (BigInt.asUintN(64, scan.exponent) === BigInt.asUintN(64, 0n) && BigInt.asUintN(64, scan.mantissa) <= BigInt.asUintN(64, 9007199254740991n))) {
      const v = $f64_convert_i64(BigInt.asIntN(64, scan.mantissa));
      const value = scan.negative ? -v : v;
      const _bind = undefined;
      return new _M0TPC14json11LexedNumber(_bind, value);
    }
    return _M0MPC14json12ParseContext17lex__integer__end(ctx, start, end);
  }
  const fast = _M0MPC14json14JsonNumberScan17try__fast__double(scan);
  if (!(fast !== fast)) {
    const _bind = undefined;
    return new _M0TPC14json11LexedNumber(_bind, fast);
  }
  if (!scan.many_digits) {
    const fast$2 = _M0FPC28internal7strconv20try__eisel__lemire64(scan.mantissa, scan.exponent, scan.negative);
    if (!(fast$2 !== fast$2)) {
      const _bind = undefined;
      return new _M0TPC14json11LexedNumber(_bind, fast$2);
    }
  }
  const s = _M0MPC16string10StringView12unsafe__view(ctx.input, start, end);
  let _try_err;
  _L: {
    const _bind = _M0FPC28internal7strconv13parse__double(s);
    let d;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      d = _ok._0;
    } else {
      const _err = _bind;
      _try_err = _err._0;
      break _L;
    }
    const _bind$2 = undefined;
    return new _M0TPC14json11LexedNumber(_bind$2, d);
  }
  if (scan.negative) {
    const _bind = s;
    return new _M0TPC14json11LexedNumber(_bind, _M0FPC16double13neg__infinity);
  } else {
    const _bind = s;
    return new _M0TPC14json11LexedNumber(_bind, _M0FPC16double8infinity);
  }
}
function _M0MPC14json12ParseContext16lex__number__end(ctx, start, end) {
  const number = _M0MPC14json12ParseContext18lex__number__value(ctx, start, end);
  if (ctx.preserve_number_repr) {
    const _bind = number.value;
    const _bind$2 = _M0MPC16string10StringView12unsafe__view(ctx.input, start, end);
    return new _M0TPC14json11LexedNumber(_bind$2, _bind);
  } else {
    return number;
  }
}
function _M0MPC14json12ParseContext20reject__char_2einnerGcE(ctx, blame) {
  if (ctx.offset < ctx.end_offset) {
    const _tmp = ctx.offset;
    const _bind = _M0MPC16string10StringView9get__char(ctx.input, ctx.offset);
    let _tmp$2;
    if (_bind === -1) {
      _tmp$2 = 1;
    } else {
      const _Some = _bind;
      const _c = _Some;
      const _p = _c;
      _tmp$2 = _p <= 65535 ? 1 : 2;
    }
    ctx.offset = _tmp + _tmp$2 | 0;
    return _M0MPC14json12ParseContext21invalid__char_2einnerGcE(ctx, blame - ctx.offset | 0);
  } else {
    return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext20reject__char_2einnerGiE(ctx, blame) {
  if (ctx.offset < ctx.end_offset) {
    const _tmp = ctx.offset;
    const _bind = _M0MPC16string10StringView9get__char(ctx.input, ctx.offset);
    let _tmp$2;
    if (_bind === -1) {
      _tmp$2 = 1;
    } else {
      const _Some = _bind;
      const _c = _Some;
      const _p = _c;
      _tmp$2 = _p <= 65535 ? 1 : 2;
    }
    ctx.offset = _tmp + _tmp$2 | 0;
    return _M0MPC14json12ParseContext21invalid__char_2einnerGiE(ctx, blame - ctx.offset | 0);
  } else {
    return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext20reject__char_2einnerGuE(ctx, blame) {
  if (ctx.offset < ctx.end_offset) {
    const _tmp = ctx.offset;
    const _bind = _M0MPC16string10StringView9get__char(ctx.input, ctx.offset);
    let _tmp$2;
    if (_bind === -1) {
      _tmp$2 = 1;
    } else {
      const _Some = _bind;
      const _c = _Some;
      const _p = _c;
      _tmp$2 = _p <= 65535 ? 1 : 2;
    }
    ctx.offset = _tmp + _tmp$2 | 0;
    return _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, blame - ctx.offset | 0);
  } else {
    return new _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext12reject__charGcE(ctx, blame$46$opt) {
  let blame;
  if (blame$46$opt === undefined) {
    blame = ctx.offset;
  } else {
    const _Some = blame$46$opt;
    blame = _Some;
  }
  return _M0MPC14json12ParseContext20reject__char_2einnerGcE(ctx, blame);
}
function _M0MPC14json12ParseContext12reject__charGiE(ctx, blame$46$opt) {
  let blame;
  if (blame$46$opt === undefined) {
    blame = ctx.offset;
  } else {
    const _Some = blame$46$opt;
    blame = _Some;
  }
  return _M0MPC14json12ParseContext20reject__char_2einnerGiE(ctx, blame);
}
function _M0MPC14json12ParseContext16lex__hex__digits(ctx, n) {
  let _tmp;
  let _tmp$2 = 0;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$2;
    const r = _tmp$3;
    if (_ < n) {
      if (ctx.offset < ctx.end_offset) {
        const _bind = ctx.input;
        const unit = _bind.str.charCodeAt(_bind.start + ctx.offset | 0);
        let d;
        if (unit >= 48 && unit <= 57) {
          d = unit - 48 | 0;
        } else {
          if (unit >= 65 && unit <= 70) {
            d = (unit - 65 | 0) + 10 | 0;
          } else {
            if (unit >= 97 && unit <= 102) {
              d = (unit - 97 | 0) + 10 | 0;
            } else {
              const _bind$2 = _M0MPC14json12ParseContext12reject__charGiE(ctx, undefined);
              if (_bind$2.$tag === 1) {
                const _ok = _bind$2;
                d = _ok._0;
              } else {
                return _bind$2;
              }
            }
          }
        }
        ctx.offset = ctx.offset + 1 | 0;
        _tmp$2 = _ + 1 | 0;
        _tmp$3 = r << 4 | d;
        continue;
      } else {
        return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
      }
    } else {
      _tmp = r;
      break;
    }
  }
  return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0MPC14json12ParseContext19unpaired__surrogateGcE(ctx, escape_start) {
  return _M0MPC14json12ParseContext21invalid__char_2einnerGcE(ctx, escape_start - ctx.offset | 0);
}
function _M0MPC14json12ParseContext20lex__unicode__escape(ctx) {
  const escape_start = ctx.offset - 2 | 0;
  const _bind = _M0MPC14json12ParseContext16lex__hex__digits(ctx, 4);
  let first;
  if (_bind.$tag === 1) {
    const _ok = _bind;
    first = _ok._0;
  } else {
    return _bind;
  }
  if (first >= 55296 && first <= 56319) {
    _L: {
      const _bind$2 = _M0MPC16string10StringView3get(ctx.input, ctx.offset);
      if (_bind$2 === -1) {
        break _L;
      } else {
        const _Some = _bind$2;
        const _x = _Some;
        if (_x === 92) {
          const _scanner_data_461 = ctx.input;
          const _scanner_data_start_462 = _scanner_data_461.start;
          const _scan_cursor_467 = ctx.offset;
          if (_scan_cursor_467 >>> 0 > (_scanner_data_461.end - _scanner_data_461.start | 0) >>> 0) {
            $panic("lexscan: cursor is out of range");
          }
          let _cursor_458 = _scanner_data_start_462 + _scan_cursor_467 | 0;
          const _input_end_460 = _scanner_data_start_462 + (_scanner_data_461.end - _scanner_data_461.start | 0) | 0;
          const _start_459 = _cursor_458;
          let _accept_state_463 = -1;
          let _match_end_464 = -1;
          let _labelled_block_result;
          _L$2: {
            if (_cursor_458 < _input_end_460) {
              const _next_char_466 = _scanner_data_461.str.charCodeAt(_cursor_458);
              _cursor_458 = _cursor_458 + 1 | 0;
              if (_next_char_466 < 93) {
                if (_next_char_466 < 92) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  if (_cursor_458 < _input_end_460) {
                    if (_scanner_data_461.str.charCodeAt(_cursor_458) === 117) {
                      _cursor_458 = _cursor_458 + 1 | 0;
                      _accept_state_463 = 1;
                      _match_end_464 = _cursor_458;
                      _labelled_block_result = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                }
              } else {
                if (_next_char_466 > 56319) {
                  if (_next_char_466 < 57344) {
                    _accept_state_463 = 0;
                    _match_end_464 = _cursor_458;
                    _labelled_block_result = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            } else {
              _labelled_block_result = undefined;
              break _L$2;
            }
          }
          const _bind$3 = _accept_state_463;
          switch (_bind$3) {
            case 1: {
              const _p = _match_end_464 - _scanner_data_start_462 | 0;
              ctx.offset = _p;
              break;
            }
            case 0: {
              $panic("lexscan: cursor is inside a surrogate pair");
              break;
            }
            default: {
              const _p$2 = _start_459 - _scanner_data_start_462 | 0;
              ctx.offset = _p$2;
              ctx.offset = ctx.offset + 1 | 0;
              const _bind$4 = _M0MPC14json12ParseContext20reject__char_2einnerGuE(ctx, escape_start);
              if (_bind$4.$tag === 1) {
                const _ok = _bind$4;
                _ok._0;
              } else {
                return _bind$4;
              }
            }
          }
          const _bind$5 = _M0MPC14json12ParseContext16lex__hex__digits(ctx, 4);
          let second;
          if (_bind$5.$tag === 1) {
            const _ok = _bind$5;
            second = _ok._0;
          } else {
            return _bind$5;
          }
          return second >= 56320 && second <= 57343 ? new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(((first << 10) + second | 0) - 56613888 | 0) : _M0MPC14json12ParseContext19unpaired__surrogateGcE(ctx, escape_start);
        } else {
          break _L;
        }
      }
    }
    return _M0MPC14json12ParseContext20reject__char_2einnerGcE(ctx, escape_start);
  } else {
    return first >= 56320 && first <= 57343 ? _M0MPC14json12ParseContext19unpaired__surrogateGcE(ctx, escape_start) : new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(first);
  }
}
function _M0MPC14json12ParseContext11lex__escape(ctx) {
  const i = ctx.offset;
  if (i < ctx.end_offset) {
    const _bind = ctx.input;
    const escape = _bind.str.charCodeAt(_bind.start + i | 0);
    ctx.offset = i + 1 | 0;
    _L: {
      switch (escape) {
        case 98: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(8);
        }
        case 102: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(12);
        }
        case 110: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(10);
        }
        case 114: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(13);
        }
        case 116: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(9);
        }
        case 34: {
          break _L;
        }
        case 92: {
          break _L;
        }
        case 47: {
          break _L;
        }
        case 117: {
          return _M0MPC14json12ParseContext20lex__unicode__escape(ctx);
        }
        default: {
          ctx.offset = i;
          return _M0MPC14json12ParseContext12reject__charGcE(ctx, undefined);
        }
      }
    }
    return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(escape);
  } else {
    return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext17lex__string__slow(ctx, run_start) {
  const end = ctx.end_offset;
  const _p = end - run_start | 0;
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(_p < 32 ? _p : 32);
  const _p$2 = ctx.input;
  const base = _p$2.start;
  const _p$3 = ctx.input;
  const input = _p$3.str;
  let _tmp = ctx.offset;
  let _tmp$2 = run_start;
  let _tmp$3 = 0;
  while (true) {
    const i = _tmp;
    const start = _tmp$2;
    if (i < end) {
      const unit = input.charCodeAt(base + i | 0);
      if (unit <= 92) {
        if (unit < 32) {
          ctx.offset = i + 1 | 0;
          const _bind = _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, -1);
          if (_bind.$tag === 1) {
            const _ok = _bind;
            _ok._0;
          } else {
            return _bind;
          }
        }
        if (unit === 34 || unit === 92) {
          if (start < i) {
            _M0IPB13StringBuilderPB6Logger11write__view(buf, new _M0TPC16string10StringView(input, base + start | 0, base + i | 0));
          }
          if (unit === 34) {
            ctx.offset = i + 1 | 0;
            break;
          }
          ctx.offset = i + 1 | 0;
          const _bind = _M0MPC14json12ParseContext11lex__escape(ctx);
          let _tmp$4;
          if (_bind.$tag === 1) {
            const _ok = _bind;
            _tmp$4 = _ok._0;
          } else {
            return _bind;
          }
          _M0IPB13StringBuilderPB6Logger11write__char(buf, _tmp$4);
          _tmp = ctx.offset;
          _tmp$2 = ctx.offset;
          _tmp$3 = ctx.offset + 32 | 0;
          continue;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
    }
  }
  return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(buf.val);
}
function _M0MPC14json12ParseContext11lex__string(ctx) {
  const string_start = ctx.offset;
  const end = ctx.end_offset;
  let _tmp = string_start;
  while (true) {
    const i = _tmp;
    if (i < end) {
      const _bind = ctx.input;
      const c = _bind.str.charCodeAt(_bind.start + i | 0);
      if (c === 34) {
        ctx.offset = i + 1 | 0;
        const _p = ctx.input;
        const base = _p.start;
        const _p$2 = ctx.input;
        return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(_p$2.str.substring(base + string_start | 0, base + i | 0));
      } else {
        if (c === 92) {
          ctx.offset = i;
          const _bind$2 = _M0MPC14json12ParseContext17lex__string__slow(ctx, string_start);
          let _tmp$2;
          if (_bind$2.$tag === 1) {
            const _ok = _bind$2;
            _tmp$2 = _ok._0;
          } else {
            return _bind$2;
          }
          return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(_tmp$2);
        } else {
          if (c < 32) {
            ctx.offset = i + 1 | 0;
            const _bind$2 = _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, -1);
            if (_bind$2.$tag === 1) {
              const _ok = _bind$2;
              _ok._0;
            } else {
              return _bind$2;
            }
          }
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
}
function _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx) {
  if (ctx.offset < ctx.end_offset) {
    return _M0MPC14json12ParseContext21invalid__char_2einnerGORPC14json4JsonE(ctx, 0);
  } else {
    return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext16unexpected__charGsE(ctx) {
  if (ctx.offset < ctx.end_offset) {
    return _M0MPC14json12ParseContext21invalid__char_2einnerGsE(ctx, 0);
  } else {
    return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext16unexpected__charGuE(ctx) {
  if (ctx.offset < ctx.end_offset) {
    return _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, 0);
  } else {
    return new _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext17unexpected__tokenGORPC14json4JsonE(ctx) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
}
function _M0MPC14json12ParseContext17unexpected__tokenGsE(ctx) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return _M0MPC14json12ParseContext16unexpected__charGsE(ctx);
}
function _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return _M0MPC14json12ParseContext16unexpected__charGuE(ctx);
}
function _M0MPC14json12ParseContext10lex__value(ctx) {
  const _scanner_data_280 = ctx.input;
  const _scanner_data_start_281 = _scanner_data_280.start;
  const _scan_cursor_315 = ctx.offset;
  if (_scan_cursor_315 >>> 0 > (_scanner_data_280.end - _scanner_data_280.start | 0) >>> 0) {
    $panic("lexscan: cursor is out of range");
  }
  let _cursor_277 = _scanner_data_start_281 + _scan_cursor_315 | 0;
  const _input_end_279 = _scanner_data_start_281 + (_scanner_data_280.end - _scanner_data_280.start | 0) | 0;
  const _start_278 = _cursor_277;
  let _accept_state_282 = -1;
  let _match_end_283 = -1;
  let _match_tag_saver_0_284 = -1;
  let _tag_0_297 = -1;
  let _labelled_block_result;
  _L: {
    let _labelled_block_result$2;
    _L$2: {
      let _labelled_block_result$3;
      _L$3: {
        let _labelled_block_result$4;
        _L$4: {
          let _labelled_block_result$5;
          _L$5: {
            let _labelled_block_result$6;
            _L$6: {
              let _labelled_block_result$7;
              _L$7: {
                let _labelled_block_result$8;
                _L$8: {
                  let _labelled_block_result$9;
                  _L$9: {
                    let _labelled_block_result$10;
                    _L$10: {
                      let _labelled_block_result$11;
                      _L$11: {
                        let _labelled_block_result$12;
                        _L$12: {
                          _tag_0_297 = _cursor_277;
                          if (_cursor_277 < _input_end_279) {
                            let _labelled_block_result$13;
                            _L$13: {
                              const _next_char_301 = _scanner_data_280.str.charCodeAt(_cursor_277);
                              _cursor_277 = _cursor_277 + 1 | 0;
                              if (_next_char_301 < 58) {
                                if (_next_char_301 < 33) {
                                  if (_next_char_301 < 13) {
                                    if (_next_char_301 >= 9 && _next_char_301 <= 10) {
                                      _labelled_block_result$13 = undefined;
                                      break _L$13;
                                    } else {
                                      _labelled_block_result = undefined;
                                      break _L;
                                    }
                                  } else {
                                    if (_next_char_301 > 13) {
                                      if (_next_char_301 < 32) {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      } else {
                                        _labelled_block_result$13 = undefined;
                                        break _L$13;
                                      }
                                    } else {
                                      _labelled_block_result$13 = undefined;
                                      break _L$13;
                                    }
                                  }
                                } else {
                                  if (_next_char_301 > 33) {
                                    if (_next_char_301 < 46) {
                                      if (_next_char_301 < 35) {
                                        _labelled_block_result$10 = undefined;
                                        break _L$10;
                                      } else {
                                        if (_next_char_301 > 44) {
                                          _labelled_block_result$12 = undefined;
                                          break _L$12;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      }
                                    } else {
                                      if (_next_char_301 > 47) {
                                        if (_next_char_301 < 49) {
                                          _labelled_block_result$9 = undefined;
                                          break _L$9;
                                        } else {
                                          _labelled_block_result$11 = undefined;
                                          break _L$11;
                                        }
                                      } else {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      }
                                    }
                                  } else {
                                    _labelled_block_result = undefined;
                                    break _L;
                                  }
                                }
                              } else {
                                if (_next_char_301 > 90) {
                                  if (_next_char_301 < 116) {
                                    if (_next_char_301 < 103) {
                                      if (_next_char_301 < 92) {
                                        _labelled_block_result$3 = undefined;
                                        break _L$3;
                                      } else {
                                        if (_next_char_301 > 101) {
                                          _labelled_block_result$2 = undefined;
                                          break _L$2;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      }
                                    } else {
                                      if (_next_char_301 > 109) {
                                        if (_next_char_301 < 111) {
                                          _labelled_block_result$4 = undefined;
                                          break _L$4;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      } else {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      }
                                    }
                                  } else {
                                    if (_next_char_301 > 116) {
                                      if (_next_char_301 < 124) {
                                        if (_next_char_301 < 123) {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        } else {
                                          _labelled_block_result$3 = undefined;
                                          break _L$3;
                                        }
                                      } else {
                                        if (_next_char_301 > 56319) {
                                          if (_next_char_301 < 57344) {
                                            _accept_state_282 = 0;
                                            _match_end_283 = _cursor_277;
                                            _labelled_block_result = undefined;
                                            break _L;
                                          } else {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          }
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      }
                                    } else {
                                      _labelled_block_result$7 = undefined;
                                      break _L$7;
                                    }
                                  }
                                } else {
                                  _labelled_block_result = undefined;
                                  break _L;
                                }
                              }
                            }
                            while (true) {
                              _tag_0_297 = _cursor_277;
                              if (_cursor_277 < _input_end_279) {
                                let _labelled_block_result$14;
                                _L$14: {
                                  const _next_char_299 = _scanner_data_280.str.charCodeAt(_cursor_277);
                                  _cursor_277 = _cursor_277 + 1 | 0;
                                  if (_next_char_299 < 49) {
                                    if (_next_char_299 < 33) {
                                      if (_next_char_299 < 13) {
                                        if (_next_char_299 >= 9 && _next_char_299 <= 10) {
                                          _labelled_block_result$14 = undefined;
                                          break _L$14;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      } else {
                                        if (_next_char_299 > 13) {
                                          if (_next_char_299 < 32) {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          } else {
                                            _labelled_block_result$14 = undefined;
                                            break _L$14;
                                          }
                                        } else {
                                          _labelled_block_result$14 = undefined;
                                          break _L$14;
                                        }
                                      }
                                    } else {
                                      if (_next_char_299 > 33) {
                                        if (_next_char_299 < 45) {
                                          if (_next_char_299 < 35) {
                                            _labelled_block_result$10 = undefined;
                                            break _L$10;
                                          } else {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          }
                                        } else {
                                          if (_next_char_299 > 45) {
                                            if (_next_char_299 < 48) {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            } else {
                                              _labelled_block_result$9 = undefined;
                                              break _L$9;
                                            }
                                          } else {
                                            _labelled_block_result$12 = undefined;
                                            break _L$12;
                                          }
                                        }
                                      } else {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      }
                                    }
                                  } else {
                                    if (_next_char_299 > 57) {
                                      if (_next_char_299 < 110) {
                                        if (_next_char_299 < 92) {
                                          if (_next_char_299 < 91) {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          } else {
                                            _labelled_block_result$3 = undefined;
                                            break _L$3;
                                          }
                                        } else {
                                          if (_next_char_299 > 101) {
                                            if (_next_char_299 < 103) {
                                              _labelled_block_result$2 = undefined;
                                              break _L$2;
                                            } else {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            }
                                          } else {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          }
                                        }
                                      } else {
                                        if (_next_char_299 > 110) {
                                          if (_next_char_299 < 117) {
                                            if (_next_char_299 < 116) {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            } else {
                                              _labelled_block_result$7 = undefined;
                                              break _L$7;
                                            }
                                          } else {
                                            if (_next_char_299 > 122) {
                                              if (_next_char_299 < 124) {
                                                _labelled_block_result$3 = undefined;
                                                break _L$3;
                                              } else {
                                                _labelled_block_result = undefined;
                                                break _L;
                                              }
                                            } else {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            }
                                          }
                                        } else {
                                          _labelled_block_result$4 = undefined;
                                          break _L$4;
                                        }
                                      }
                                    } else {
                                      _labelled_block_result$11 = undefined;
                                      break _L$11;
                                    }
                                  }
                                }
                                continue;
                              } else {
                                _labelled_block_result = undefined;
                                break _L;
                              }
                            }
                          } else {
                            _labelled_block_result = undefined;
                            break _L;
                          }
                        }
                        _accept_state_282 = 1;
                        _match_end_283 = _cursor_277;
                        if (_cursor_277 < _input_end_279) {
                          const _next_char_303 = _scanner_data_280.str.charCodeAt(_cursor_277);
                          _cursor_277 = _cursor_277 + 1 | 0;
                          if (_next_char_303 < 49) {
                            if (_next_char_303 < 48) {
                              _labelled_block_result = undefined;
                              break _L;
                            } else {
                              _labelled_block_result$9 = undefined;
                              break _L$9;
                            }
                          } else {
                            if (_next_char_303 > 57) {
                              _labelled_block_result = undefined;
                              break _L;
                            } else {
                              _labelled_block_result$11 = undefined;
                              break _L$11;
                            }
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      }
                      while (true) {
                        _match_tag_saver_0_284 = _tag_0_297;
                        _accept_state_282 = 2;
                        _match_end_283 = _cursor_277;
                        if (_cursor_277 < _input_end_279) {
                          const _next_char_305 = _scanner_data_280.str.charCodeAt(_cursor_277);
                          _cursor_277 = _cursor_277 + 1 | 0;
                          if (_next_char_305 < 58) {
                            if (_next_char_305 < 47) {
                              if (_next_char_305 < 46) {
                                _labelled_block_result = undefined;
                                break _L;
                              } else {
                                _labelled_block_result$8 = undefined;
                                break _L$8;
                              }
                            } else {
                              if (_next_char_305 > 47) {
                                continue;
                              } else {
                                _labelled_block_result = undefined;
                                break _L;
                              }
                            }
                          } else {
                            if (_next_char_305 > 68) {
                              if (_next_char_305 < 101) {
                                if (_next_char_305 < 70) {
                                  _labelled_block_result$6 = undefined;
                                  break _L$6;
                                } else {
                                  _labelled_block_result = undefined;
                                  break _L;
                                }
                              } else {
                                if (_next_char_305 > 101) {
                                  _labelled_block_result = undefined;
                                  break _L;
                                } else {
                                  _labelled_block_result$6 = undefined;
                                  break _L$6;
                                }
                              }
                            } else {
                              _labelled_block_result = undefined;
                              break _L;
                            }
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      }
                    }
                    _accept_state_282 = 3;
                    _match_end_283 = _cursor_277;
                    _labelled_block_result = undefined;
                    break _L;
                  }
                  _match_tag_saver_0_284 = _tag_0_297;
                  _accept_state_282 = 2;
                  _match_end_283 = _cursor_277;
                  if (_cursor_277 < _input_end_279) {
                    const _next_char_306 = _scanner_data_280.str.charCodeAt(_cursor_277);
                    _cursor_277 = _cursor_277 + 1 | 0;
                    if (_next_char_306 < 69) {
                      if (_next_char_306 === 46) {
                        _labelled_block_result$8 = undefined;
                        break _L$8;
                      } else {
                        _labelled_block_result = undefined;
                        break _L;
                      }
                    } else {
                      if (_next_char_306 > 69) {
                        if (_next_char_306 === 101) {
                          _labelled_block_result$6 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      } else {
                        _labelled_block_result$6 = undefined;
                        break _L$6;
                      }
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                }
                _accept_state_282 = 4;
                _match_end_283 = _cursor_277;
                if (_cursor_277 < _input_end_279) {
                  const _next_char_309 = _scanner_data_280.str.charCodeAt(_cursor_277);
                  _cursor_277 = _cursor_277 + 1 | 0;
                  if (_next_char_309 >= 48 && _next_char_309 <= 57) {
                    while (true) {
                      _match_tag_saver_0_284 = _tag_0_297;
                      _accept_state_282 = 2;
                      _match_end_283 = _cursor_277;
                      if (_cursor_277 < _input_end_279) {
                        const _next_char_308 = _scanner_data_280.str.charCodeAt(_cursor_277);
                        _cursor_277 = _cursor_277 + 1 | 0;
                        if (_next_char_308 < 69) {
                          if (_next_char_308 >= 48 && _next_char_308 <= 57) {
                            continue;
                          } else {
                            _labelled_block_result = undefined;
                            break _L;
                          }
                        } else {
                          if (_next_char_308 > 69) {
                            if (_next_char_308 === 101) {
                              _labelled_block_result$6 = undefined;
                              break _L$6;
                            } else {
                              _labelled_block_result = undefined;
                              break _L;
                            }
                          } else {
                            _labelled_block_result$6 = undefined;
                            break _L$6;
                          }
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L;
                      }
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
              _accept_state_282 = 5;
              _match_end_283 = _cursor_277;
              if (_cursor_277 < _input_end_279) {
                if (_scanner_data_280.str.charCodeAt(_cursor_277) === 114) {
                  _cursor_277 = _cursor_277 + 1 | 0;
                  _accept_state_282 = 5;
                  _match_end_283 = _cursor_277;
                  if (_cursor_277 < _input_end_279) {
                    if (_scanner_data_280.str.charCodeAt(_cursor_277) === 117) {
                      _cursor_277 = _cursor_277 + 1 | 0;
                      _accept_state_282 = 5;
                      _match_end_283 = _cursor_277;
                      if (_cursor_277 < _input_end_279) {
                        if (_scanner_data_280.str.charCodeAt(_cursor_277) === 101) {
                          _cursor_277 = _cursor_277 + 1 | 0;
                          _accept_state_282 = 6;
                          _match_end_283 = _cursor_277;
                          _labelled_block_result = undefined;
                          break _L;
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L;
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            }
            _accept_state_282 = 7;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              let _labelled_block_result$7;
              _L$7: {
                const _next_char_311 = _scanner_data_280.str.charCodeAt(_cursor_277);
                _cursor_277 = _cursor_277 + 1 | 0;
                if (_next_char_311 < 45) {
                  if (_next_char_311 === 43) {
                    _labelled_block_result$7 = undefined;
                    break _L$7;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  if (_next_char_311 > 45) {
                    if (_next_char_311 >= 48 && _next_char_311 <= 57) {
                      _labelled_block_result$5 = undefined;
                      break _L$5;
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    _labelled_block_result$7 = undefined;
                    break _L$7;
                  }
                }
              }
              _accept_state_282 = 7;
              _match_end_283 = _cursor_277;
              if (_cursor_277 < _input_end_279) {
                const _next_char_310 = _scanner_data_280.str.charCodeAt(_cursor_277);
                _cursor_277 = _cursor_277 + 1 | 0;
                if (_next_char_310 >= 48 && _next_char_310 <= 57) {
                  _labelled_block_result$5 = undefined;
                  break _L$5;
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          }
          while (true) {
            _match_tag_saver_0_284 = _tag_0_297;
            _accept_state_282 = 2;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              const _next_char_314 = _scanner_data_280.str.charCodeAt(_cursor_277);
              _cursor_277 = _cursor_277 + 1 | 0;
              if (_next_char_314 >= 48 && _next_char_314 <= 57) {
                continue;
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          }
        }
        _accept_state_282 = 5;
        _match_end_283 = _cursor_277;
        if (_cursor_277 < _input_end_279) {
          if (_scanner_data_280.str.charCodeAt(_cursor_277) === 117) {
            _cursor_277 = _cursor_277 + 1 | 0;
            _accept_state_282 = 5;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              if (_scanner_data_280.str.charCodeAt(_cursor_277) === 108) {
                _cursor_277 = _cursor_277 + 1 | 0;
                _accept_state_282 = 5;
                _match_end_283 = _cursor_277;
                if (_cursor_277 < _input_end_279) {
                  if (_scanner_data_280.str.charCodeAt(_cursor_277) === 108) {
                    _cursor_277 = _cursor_277 + 1 | 0;
                    _accept_state_282 = 8;
                    _match_end_283 = _cursor_277;
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          } else {
            _labelled_block_result = undefined;
            break _L;
          }
        } else {
          _labelled_block_result = undefined;
          break _L;
        }
      }
      _accept_state_282 = 9;
      _match_end_283 = _cursor_277;
      _labelled_block_result = undefined;
      break _L;
    }
    _accept_state_282 = 5;
    _match_end_283 = _cursor_277;
    if (_cursor_277 < _input_end_279) {
      if (_scanner_data_280.str.charCodeAt(_cursor_277) === 97) {
        _cursor_277 = _cursor_277 + 1 | 0;
        _accept_state_282 = 5;
        _match_end_283 = _cursor_277;
        if (_cursor_277 < _input_end_279) {
          if (_scanner_data_280.str.charCodeAt(_cursor_277) === 108) {
            _cursor_277 = _cursor_277 + 1 | 0;
            _accept_state_282 = 5;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              if (_scanner_data_280.str.charCodeAt(_cursor_277) === 115) {
                _cursor_277 = _cursor_277 + 1 | 0;
                _accept_state_282 = 5;
                _match_end_283 = _cursor_277;
                if (_cursor_277 < _input_end_279) {
                  if (_scanner_data_280.str.charCodeAt(_cursor_277) === 101) {
                    _cursor_277 = _cursor_277 + 1 | 0;
                    _accept_state_282 = 10;
                    _match_end_283 = _cursor_277;
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          } else {
            _labelled_block_result = undefined;
            break _L;
          }
        } else {
          _labelled_block_result = undefined;
          break _L;
        }
      } else {
        _labelled_block_result = undefined;
        break _L;
      }
    } else {
      _labelled_block_result = undefined;
      break _L;
    }
  }
  const _bind = _accept_state_282;
  switch (_bind) {
    case 9: {
      const _p = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(undefined);
    }
    case 3: {
      const _p$2 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$2;
      const _bind$2 = _M0MPC14json12ParseContext11lex__string(ctx);
      let _p$3;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _p$3 = _ok._0;
      } else {
        return _bind$2;
      }
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json6String(_p$3));
    }
    case 2: {
      const num_start = _match_tag_saver_0_284;
      const num_end = _match_end_283;
      const _p$4 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$4;
      const num_end$2 = ctx.offset;
      const _bind$3 = _M0MPC14json12ParseContext16lex__number__end(ctx, num_end$2 - (num_end - num_start | 0) | 0, num_end$2);
      const _n = _bind$3.value;
      const _repr = _bind$3.repr;
      const repr = _M0MPC16option6Option3mapGRPC16string10StringViewsE(_repr, (repr$2) => _M0MPC16string10StringView9to__owned(repr$2));
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json6Number(_n, repr));
    }
    case 8: {
      const _p$5 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$5;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(_M0FPC14json4null);
    }
    case 6: {
      const _p$6 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$6;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(_M0DTPC14json4Json4True__);
    }
    case 10: {
      const _p$7 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$7;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(_M0DTPC14json4Json5False__);
    }
    case 1: {
      const _p$8 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$8;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 4: {
      const _p$9 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$9;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 7: {
      const _p$10 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$10;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 5: {
      const _p$11 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$11;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 0: {
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok($panic("lexscan: cursor is inside a surrogate pair"));
    }
    default: {
      const _p$12 = _start_278 - _scanner_data_start_281 | 0;
      ctx.offset = _p$12;
      return _M0MPC14json12ParseContext17unexpected__tokenGORPC14json4JsonE(ctx);
    }
  }
}
function _M0MPC14json12ParseContext12make_2einner(input, reject_duplicate_keys, preserve_number_repr) {
  return new _M0TPC14json12ParseContext(0, input, input.end - input.start | 0, reject_duplicate_keys, preserve_number_repr);
}
function _M0MPC14json12ParseContext26lex__empty__container__end(ctx, close) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  let _tmp;
  if (ctx.offset < ctx.end_offset) {
    const _bind = ctx.input;
    _tmp = _bind.str.charCodeAt(_bind.start + ctx.offset | 0) === close;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    ctx.offset = ctx.offset + 1 | 0;
    return true;
  } else {
    return false;
  }
}
function _M0MPC14json12ParseContext19lex__property__name(ctx, map) {
  const _scanner_data_640 = ctx.input;
  const _scanner_data_start_641 = _scanner_data_640.start;
  const _scan_cursor_651 = ctx.offset;
  if (_scan_cursor_651 >>> 0 > (_scanner_data_640.end - _scanner_data_640.start | 0) >>> 0) {
    $panic("lexscan: cursor is out of range");
  }
  let _cursor_637 = _scanner_data_start_641 + _scan_cursor_651 | 0;
  const _input_end_639 = _scanner_data_start_641 + (_scanner_data_640.end - _scanner_data_640.start | 0) | 0;
  const _start_638 = _cursor_637;
  let _accept_state_642 = -1;
  let _match_end_643 = -1;
  let _labelled_block_result;
  _L: {
    let _labelled_block_result$2;
    _L$2: {
      if (_cursor_637 < _input_end_639) {
        let _labelled_block_result$3;
        _L$3: {
          const _next_char_649 = _scanner_data_640.str.charCodeAt(_cursor_637);
          _cursor_637 = _cursor_637 + 1 | 0;
          if (_next_char_649 < 32) {
            if (_next_char_649 < 11) {
              if (_next_char_649 < 9) {
                _labelled_block_result = undefined;
                break _L;
              } else {
                _labelled_block_result$3 = undefined;
                break _L$3;
              }
            } else {
              if (_next_char_649 > 12) {
                if (_next_char_649 < 14) {
                  _labelled_block_result$3 = undefined;
                  break _L$3;
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            }
          } else {
            if (_next_char_649 > 32) {
              if (_next_char_649 < 35) {
                if (_next_char_649 < 34) {
                  _labelled_block_result = undefined;
                  break _L;
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              } else {
                if (_next_char_649 > 56319) {
                  if (_next_char_649 < 57344) {
                    _accept_state_642 = 0;
                    _match_end_643 = _cursor_637;
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
            } else {
              _labelled_block_result$3 = undefined;
              break _L$3;
            }
          }
        }
        while (true) {
          if (_cursor_637 < _input_end_639) {
            let _labelled_block_result$4;
            _L$4: {
              const _next_char_647 = _scanner_data_640.str.charCodeAt(_cursor_637);
              _cursor_637 = _cursor_637 + 1 | 0;
              if (_next_char_647 < 14) {
                if (_next_char_647 < 11) {
                  if (_next_char_647 < 9) {
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$4;
                  }
                } else {
                  if (_next_char_647 > 12) {
                    _labelled_block_result$4 = undefined;
                    break _L$4;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                }
              } else {
                if (_next_char_647 > 31) {
                  if (_next_char_647 < 34) {
                    if (_next_char_647 < 33) {
                      _labelled_block_result$4 = undefined;
                      break _L$4;
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    if (_next_char_647 > 34) {
                      _labelled_block_result = undefined;
                      break _L;
                    } else {
                      _labelled_block_result$2 = undefined;
                      break _L$2;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
            }
            continue;
          } else {
            _labelled_block_result = undefined;
            break _L;
          }
        }
      } else {
        _labelled_block_result = undefined;
        break _L;
      }
    }
    _accept_state_642 = 1;
    _match_end_643 = _cursor_637;
    _labelled_block_result = undefined;
    break _L;
  }
  const _bind = _accept_state_642;
  switch (_bind) {
    case 1: {
      const _p = _match_end_643 - _scanner_data_start_641 | 0;
      ctx.offset = _p;
      break;
    }
    case 0: {
      $panic("lexscan: cursor is inside a surrogate pair");
      break;
    }
    default: {
      const _p$2 = _start_638 - _scanner_data_start_641 | 0;
      ctx.offset = _p$2;
      const _bind$2 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _ok._0;
      } else {
        return _bind$2;
      }
    }
  }
  const offset = ctx.offset - 1 | 0;
  const _bind$3 = _M0MPC14json12ParseContext11lex__string(ctx);
  let name;
  if (_bind$3.$tag === 1) {
    const _ok = _bind$3;
    name = _ok._0;
  } else {
    return _bind$3;
  }
  if (ctx.reject_duplicate_keys && _M0MPB3Map8containsGsRPC14json4JsonE(map, name)) {
    return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error53moonbitlang_2fcore_2fjson_2eParseError_2eDuplicateKey(_M0FPC14json20offset__to__position(ctx.input, offset), name));
  }
  const _scanner_data_674 = ctx.input;
  const _scanner_data_start_675 = _scanner_data_674.start;
  const _scan_cursor_685 = ctx.offset;
  if (_scan_cursor_685 >>> 0 > (_scanner_data_674.end - _scanner_data_674.start | 0) >>> 0) {
    $panic("lexscan: cursor is out of range");
  }
  let _cursor_671 = _scanner_data_start_675 + _scan_cursor_685 | 0;
  const _input_end_673 = _scanner_data_start_675 + (_scanner_data_674.end - _scanner_data_674.start | 0) | 0;
  const _start_672 = _cursor_671;
  let _accept_state_676 = -1;
  let _match_end_677 = -1;
  let _labelled_block_result$2;
  _L$2: {
    let _labelled_block_result$3;
    _L$3: {
      if (_cursor_671 < _input_end_673) {
        let _labelled_block_result$4;
        _L$4: {
          const _next_char_683 = _scanner_data_674.str.charCodeAt(_cursor_671);
          _cursor_671 = _cursor_671 + 1 | 0;
          if (_next_char_683 < 32) {
            if (_next_char_683 < 11) {
              if (_next_char_683 < 9) {
                _labelled_block_result$2 = undefined;
                break _L$2;
              } else {
                _labelled_block_result$4 = undefined;
                break _L$4;
              }
            } else {
              if (_next_char_683 > 12) {
                if (_next_char_683 < 14) {
                  _labelled_block_result$4 = undefined;
                  break _L$4;
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result$2 = undefined;
                break _L$2;
              }
            }
          } else {
            if (_next_char_683 > 32) {
              if (_next_char_683 < 59) {
                if (_next_char_683 < 58) {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$3 = undefined;
                  break _L$3;
                }
              } else {
                if (_next_char_683 > 56319) {
                  if (_next_char_683 < 57344) {
                    _accept_state_676 = 0;
                    _match_end_677 = _cursor_671;
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              }
            } else {
              _labelled_block_result$4 = undefined;
              break _L$4;
            }
          }
        }
        while (true) {
          if (_cursor_671 < _input_end_673) {
            let _labelled_block_result$5;
            _L$5: {
              const _next_char_681 = _scanner_data_674.str.charCodeAt(_cursor_671);
              _cursor_671 = _cursor_671 + 1 | 0;
              if (_next_char_681 < 14) {
                if (_next_char_681 < 11) {
                  if (_next_char_681 < 9) {
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result$5 = undefined;
                    break _L$5;
                  }
                } else {
                  if (_next_char_681 > 12) {
                    _labelled_block_result$5 = undefined;
                    break _L$5;
                  } else {
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  }
                }
              } else {
                if (_next_char_681 > 31) {
                  if (_next_char_681 < 58) {
                    if (_next_char_681 < 33) {
                      _labelled_block_result$5 = undefined;
                      break _L$5;
                    } else {
                      _labelled_block_result$2 = undefined;
                      break _L$2;
                    }
                  } else {
                    if (_next_char_681 > 58) {
                      _labelled_block_result$2 = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result$3 = undefined;
                      break _L$3;
                    }
                  }
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              }
            }
            continue;
          } else {
            _labelled_block_result$2 = undefined;
            break _L$2;
          }
        }
      } else {
        _labelled_block_result$2 = undefined;
        break _L$2;
      }
    }
    _accept_state_676 = 1;
    _match_end_677 = _cursor_671;
    _labelled_block_result$2 = undefined;
    break _L$2;
  }
  const _bind$4 = _accept_state_676;
  switch (_bind$4) {
    case 1: {
      const _p$3 = _match_end_677 - _scanner_data_start_675 | 0;
      ctx.offset = _p$3;
      return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(name);
    }
    case 0: {
      return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok($panic("lexscan: cursor is inside a surrogate pair"));
    }
    default: {
      const _p$4 = _start_672 - _scanner_data_start_675 | 0;
      ctx.offset = _p$4;
      return _M0MPC14json12ParseContext17unexpected__tokenGsE(ctx);
    }
  }
}
function _M0MPC14json12ParseContext18stack__safe__parse(ctx, stack) {
  let _tmp;
  let _tmp$2 = stack;
  _L: while (true) {
    const stack$2 = _tmp$2;
    const _bind = _M0MPC14json12ParseContext10lex__value(ctx);
    let _bind$2;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _bind$2 = _ok._0;
    } else {
      return _bind;
    }
    let value;
    if (_bind$2 === undefined) {
      const _bind$3 = ctx.input;
      if (_bind$3.str.charCodeAt(_bind$3.start + (ctx.offset - 1 | 0) | 0) === 123) {
        const _bind$4 = [];
        const map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$4, 0, 0), undefined);
        if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 125)) {
          value = new _M0DTPC14json4Json6Object(map);
        } else {
          const _bind$5 = _M0MPC14json12ParseContext19lex__property__name(ctx, map);
          let last_key;
          if (_bind$5.$tag === 1) {
            const _ok = _bind$5;
            last_key = _ok._0;
          } else {
            return _bind$5;
          }
          _tmp$2 = new _M0DTPC14json11ParserStack12InsideObject(map, last_key, stack$2);
          continue;
        }
      } else {
        const vec = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
        if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 93)) {
          value = new _M0DTPC14json4Json5Array(vec);
        } else {
          _tmp$2 = new _M0DTPC14json11ParserStack11InsideArray(vec, stack$2);
          continue;
        }
      }
    } else {
      const _Some = _bind$2;
      value = _Some;
    }
    let _tmp$3 = value;
    let _tmp$4 = stack$2;
    _L$2: while (true) {
      const value$2 = _tmp$3;
      const stack$3 = _tmp$4;
      switch (stack$3.$tag) {
        case 0: {
          _tmp = value$2;
          break _L;
        }
        case 1: {
          const _InsideArray = stack$3;
          const _vec = _InsideArray._0;
          const _next = _InsideArray._1;
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_vec, value$2);
          const _scanner_data_524 = ctx.input;
          const _scanner_data_start_525 = _scanner_data_524.start;
          const _scan_cursor_536 = ctx.offset;
          if (_scan_cursor_536 >>> 0 > (_scanner_data_524.end - _scanner_data_524.start | 0) >>> 0) {
            $panic("lexscan: cursor is out of range");
          }
          let _cursor_521 = _scanner_data_start_525 + _scan_cursor_536 | 0;
          const _input_end_523 = _scanner_data_start_525 + (_scanner_data_524.end - _scanner_data_524.start | 0) | 0;
          const _start_522 = _cursor_521;
          let _accept_state_526 = -1;
          let _match_end_527 = -1;
          let _labelled_block_result;
          _L$3: {
            let _labelled_block_result$2;
            _L$4: {
              let _labelled_block_result$3;
              _L$5: {
                if (_cursor_521 < _input_end_523) {
                  let _labelled_block_result$4;
                  _L$6: {
                    const _next_char_534 = _scanner_data_524.str.charCodeAt(_cursor_521);
                    _cursor_521 = _cursor_521 + 1 | 0;
                    if (_next_char_534 < 33) {
                      if (_next_char_534 < 13) {
                        if (_next_char_534 >= 9 && _next_char_534 <= 10) {
                          _labelled_block_result$4 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L$3;
                        }
                      } else {
                        if (_next_char_534 > 13) {
                          if (_next_char_534 < 32) {
                            _labelled_block_result = undefined;
                            break _L$3;
                          } else {
                            _labelled_block_result$4 = undefined;
                            break _L$6;
                          }
                        } else {
                          _labelled_block_result$4 = undefined;
                          break _L$6;
                        }
                      }
                    } else {
                      if (_next_char_534 > 43) {
                        if (_next_char_534 < 94) {
                          if (_next_char_534 < 45) {
                            _labelled_block_result$2 = undefined;
                            break _L$4;
                          } else {
                            if (_next_char_534 > 92) {
                              _labelled_block_result$3 = undefined;
                              break _L$5;
                            } else {
                              _labelled_block_result = undefined;
                              break _L$3;
                            }
                          }
                        } else {
                          if (_next_char_534 > 56319) {
                            if (_next_char_534 < 57344) {
                              _accept_state_526 = 0;
                              _match_end_527 = _cursor_521;
                              _labelled_block_result = undefined;
                              break _L$3;
                            } else {
                              _labelled_block_result = undefined;
                              break _L$3;
                            }
                          } else {
                            _labelled_block_result = undefined;
                            break _L$3;
                          }
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L$3;
                      }
                    }
                  }
                  while (true) {
                    if (_cursor_521 < _input_end_523) {
                      let _labelled_block_result$5;
                      _L$7: {
                        const _next_char_532 = _scanner_data_524.str.charCodeAt(_cursor_521);
                        _cursor_521 = _cursor_521 + 1 | 0;
                        if (_next_char_532 < 32) {
                          if (_next_char_532 < 11) {
                            if (_next_char_532 < 9) {
                              _labelled_block_result = undefined;
                              break _L$3;
                            } else {
                              _labelled_block_result$5 = undefined;
                              break _L$7;
                            }
                          } else {
                            if (_next_char_532 > 12) {
                              if (_next_char_532 < 14) {
                                _labelled_block_result$5 = undefined;
                                break _L$7;
                              } else {
                                _labelled_block_result = undefined;
                                break _L$3;
                              }
                            } else {
                              _labelled_block_result = undefined;
                              break _L$3;
                            }
                          }
                        } else {
                          if (_next_char_532 > 32) {
                            if (_next_char_532 < 45) {
                              if (_next_char_532 < 44) {
                                _labelled_block_result = undefined;
                                break _L$3;
                              } else {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              }
                            } else {
                              if (_next_char_532 > 92) {
                                if (_next_char_532 < 94) {
                                  _labelled_block_result$3 = undefined;
                                  break _L$5;
                                } else {
                                  _labelled_block_result = undefined;
                                  break _L$3;
                                }
                              } else {
                                _labelled_block_result = undefined;
                                break _L$3;
                              }
                            }
                          } else {
                            _labelled_block_result$5 = undefined;
                            break _L$7;
                          }
                        }
                      }
                      continue;
                    } else {
                      _labelled_block_result = undefined;
                      break _L$3;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$3;
                }
              }
              _accept_state_526 = 1;
              _match_end_527 = _cursor_521;
              _labelled_block_result = undefined;
              break _L$3;
            }
            _accept_state_526 = 2;
            _match_end_527 = _cursor_521;
            _labelled_block_result = undefined;
            break _L$3;
          }
          const _bind$3 = _accept_state_526;
          switch (_bind$3) {
            case 2: {
              const _p = _match_end_527 - _scanner_data_start_525 | 0;
              ctx.offset = _p;
              _tmp$2 = stack$3;
              continue _L;
            }
            case 1: {
              const _p$2 = _match_end_527 - _scanner_data_start_525 | 0;
              ctx.offset = _p$2;
              _tmp$3 = new _M0DTPC14json4Json5Array(_vec);
              _tmp$4 = _next;
              continue _L$2;
            }
            case 0: {
              $panic("lexscan: cursor is inside a surrogate pair");
              break;
            }
            default: {
              const _p$3 = _start_522 - _scanner_data_start_525 | 0;
              ctx.offset = _p$3;
              const _bind$4 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
              if (_bind$4.$tag === 1) {
                const _ok = _bind$4;
                _ok._0;
              } else {
                return _bind$4;
              }
            }
          }
          break;
        }
        default: {
          const _InsideObject = stack$3;
          const _map = _InsideObject._0;
          const _last_key = _InsideObject._1;
          const _next$2 = _InsideObject._2;
          _M0MPB3Map3setGsRPC14json4JsonE(_map, _last_key, value$2);
          const _scanner_data_562 = ctx.input;
          const _scanner_data_start_563 = _scanner_data_562.start;
          const _scan_cursor_574 = ctx.offset;
          if (_scan_cursor_574 >>> 0 > (_scanner_data_562.end - _scanner_data_562.start | 0) >>> 0) {
            $panic("lexscan: cursor is out of range");
          }
          let _cursor_559 = _scanner_data_start_563 + _scan_cursor_574 | 0;
          const _input_end_561 = _scanner_data_start_563 + (_scanner_data_562.end - _scanner_data_562.start | 0) | 0;
          const _start_560 = _cursor_559;
          let _accept_state_564 = -1;
          let _match_end_565 = -1;
          let _labelled_block_result$2;
          _L$4: {
            let _labelled_block_result$3;
            _L$5: {
              let _labelled_block_result$4;
              _L$6: {
                if (_cursor_559 < _input_end_561) {
                  let _labelled_block_result$5;
                  _L$7: {
                    const _next_char_572 = _scanner_data_562.str.charCodeAt(_cursor_559);
                    _cursor_559 = _cursor_559 + 1 | 0;
                    if (_next_char_572 < 33) {
                      if (_next_char_572 < 13) {
                        if (_next_char_572 >= 9 && _next_char_572 <= 10) {
                          _labelled_block_result$5 = undefined;
                          break _L$7;
                        } else {
                          _labelled_block_result$2 = undefined;
                          break _L$4;
                        }
                      } else {
                        if (_next_char_572 > 13) {
                          if (_next_char_572 < 32) {
                            _labelled_block_result$2 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result$5 = undefined;
                            break _L$7;
                          }
                        } else {
                          _labelled_block_result$5 = undefined;
                          break _L$7;
                        }
                      }
                    } else {
                      if (_next_char_572 > 43) {
                        if (_next_char_572 < 126) {
                          if (_next_char_572 < 45) {
                            _labelled_block_result$3 = undefined;
                            break _L$5;
                          } else {
                            if (_next_char_572 > 124) {
                              _labelled_block_result$4 = undefined;
                              break _L$6;
                            } else {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            }
                          }
                        } else {
                          if (_next_char_572 > 56319) {
                            if (_next_char_572 < 57344) {
                              _accept_state_564 = 0;
                              _match_end_565 = _cursor_559;
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            } else {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            }
                          } else {
                            _labelled_block_result$2 = undefined;
                            break _L$4;
                          }
                        }
                      } else {
                        _labelled_block_result$2 = undefined;
                        break _L$4;
                      }
                    }
                  }
                  while (true) {
                    if (_cursor_559 < _input_end_561) {
                      let _labelled_block_result$6;
                      _L$8: {
                        const _next_char_570 = _scanner_data_562.str.charCodeAt(_cursor_559);
                        _cursor_559 = _cursor_559 + 1 | 0;
                        if (_next_char_570 < 32) {
                          if (_next_char_570 < 11) {
                            if (_next_char_570 < 9) {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            } else {
                              _labelled_block_result$6 = undefined;
                              break _L$8;
                            }
                          } else {
                            if (_next_char_570 > 12) {
                              if (_next_char_570 < 14) {
                                _labelled_block_result$6 = undefined;
                                break _L$8;
                              } else {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              }
                            } else {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            }
                          }
                        } else {
                          if (_next_char_570 > 32) {
                            if (_next_char_570 < 45) {
                              if (_next_char_570 < 44) {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              } else {
                                _labelled_block_result$3 = undefined;
                                break _L$5;
                              }
                            } else {
                              if (_next_char_570 > 124) {
                                if (_next_char_570 < 126) {
                                  _labelled_block_result$4 = undefined;
                                  break _L$6;
                                } else {
                                  _labelled_block_result$2 = undefined;
                                  break _L$4;
                                }
                              } else {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              }
                            }
                          } else {
                            _labelled_block_result$6 = undefined;
                            break _L$8;
                          }
                        }
                      }
                      continue;
                    } else {
                      _labelled_block_result$2 = undefined;
                      break _L$4;
                    }
                  }
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$4;
                }
              }
              _accept_state_564 = 1;
              _match_end_565 = _cursor_559;
              _labelled_block_result$2 = undefined;
              break _L$4;
            }
            _accept_state_564 = 2;
            _match_end_565 = _cursor_559;
            _labelled_block_result$2 = undefined;
            break _L$4;
          }
          const _bind$5 = _accept_state_564;
          switch (_bind$5) {
            case 2: {
              const _p$4 = _match_end_565 - _scanner_data_start_563 | 0;
              ctx.offset = _p$4;
              const _bind$6 = _M0MPC14json12ParseContext19lex__property__name(ctx, _map);
              let _tmp$5;
              if (_bind$6.$tag === 1) {
                const _ok = _bind$6;
                _tmp$5 = _ok._0;
              } else {
                return _bind$6;
              }
              _InsideObject._1 = _tmp$5;
              _tmp$2 = stack$3;
              continue _L;
            }
            case 1: {
              const _p$5 = _match_end_565 - _scanner_data_start_563 | 0;
              ctx.offset = _p$5;
              _tmp$3 = new _M0DTPC14json4Json6Object(_map);
              _tmp$4 = _next$2;
              continue _L$2;
            }
            case 0: {
              $panic("lexscan: cursor is inside a surrogate pair");
              break;
            }
            default: {
              const _p$6 = _start_560 - _scanner_data_start_563 | 0;
              ctx.offset = _p$6;
              const _bind$7 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
              if (_bind$7.$tag === 1) {
                const _ok = _bind$7;
                _ok._0;
              } else {
                return _bind$7;
              }
            }
          }
        }
      }
      continue;
    }
    continue;
  }
  return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0MPC14json12ParseContext16parse__container(ctx, remaining_available_depth) {
  const _bind = ctx.input;
  if (_bind.str.charCodeAt(_bind.start + (ctx.offset - 1 | 0) | 0) === 123) {
    return _M0MPC14json12ParseContext13parse__object(ctx, remaining_available_depth);
  } else {
    return _M0MPC14json12ParseContext12parse__array(ctx, remaining_available_depth);
  }
}
function _M0MPC14json12ParseContext12parse__array(ctx, remaining_available_depth) {
  const vec = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
  if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 93)) {
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json5Array(vec));
  }
  if (remaining_available_depth <= 0) {
    const _bind = _M0MPC14json12ParseContext18stack__safe__parse(ctx, new _M0DTPC14json11ParserStack11InsideArray(vec, _M0DTPC14json11ParserStack9Outermost__));
    let _tmp;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _tmp = _ok._0;
    } else {
      return _bind;
    }
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
  }
  const child_remaining_available_depth = remaining_available_depth - 1 | 0;
  let _tmp;
  _L: while (true) {
    const _bind = _M0MPC14json12ParseContext10lex__value(ctx);
    let _bind$2;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _bind$2 = _ok._0;
    } else {
      return _bind;
    }
    let value;
    if (_bind$2 === undefined) {
      const _bind$3 = _M0MPC14json12ParseContext16parse__container(ctx, child_remaining_available_depth);
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        value = _ok._0;
      } else {
        return _bind$3;
      }
    } else {
      const _Some = _bind$2;
      value = _Some;
    }
    _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(vec, value);
    const _scanner_data_604 = ctx.input;
    const _scanner_data_start_605 = _scanner_data_604.start;
    const _scan_cursor_616 = ctx.offset;
    if (_scan_cursor_616 >>> 0 > (_scanner_data_604.end - _scanner_data_604.start | 0) >>> 0) {
      $panic("lexscan: cursor is out of range");
    }
    let _cursor_601 = _scanner_data_start_605 + _scan_cursor_616 | 0;
    const _input_end_603 = _scanner_data_start_605 + (_scanner_data_604.end - _scanner_data_604.start | 0) | 0;
    const _start_602 = _cursor_601;
    let _accept_state_606 = -1;
    let _match_end_607 = -1;
    let _labelled_block_result;
    _L$2: {
      let _labelled_block_result$2;
      _L$3: {
        let _labelled_block_result$3;
        _L$4: {
          if (_cursor_601 < _input_end_603) {
            let _labelled_block_result$4;
            _L$5: {
              const _next_char_614 = _scanner_data_604.str.charCodeAt(_cursor_601);
              _cursor_601 = _cursor_601 + 1 | 0;
              if (_next_char_614 < 33) {
                if (_next_char_614 < 13) {
                  if (_next_char_614 >= 9 && _next_char_614 <= 10) {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  if (_next_char_614 > 13) {
                    if (_next_char_614 < 32) {
                      _labelled_block_result = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result$4 = undefined;
                      break _L$5;
                    }
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  }
                }
              } else {
                if (_next_char_614 > 43) {
                  if (_next_char_614 < 94) {
                    if (_next_char_614 < 45) {
                      _labelled_block_result$2 = undefined;
                      break _L$3;
                    } else {
                      if (_next_char_614 > 92) {
                        _labelled_block_result$3 = undefined;
                        break _L$4;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_614 > 56319) {
                      if (_next_char_614 < 57344) {
                        _accept_state_606 = 0;
                        _match_end_607 = _cursor_601;
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            while (true) {
              if (_cursor_601 < _input_end_603) {
                let _labelled_block_result$5;
                _L$6: {
                  const _next_char_612 = _scanner_data_604.str.charCodeAt(_cursor_601);
                  _cursor_601 = _cursor_601 + 1 | 0;
                  if (_next_char_612 < 32) {
                    if (_next_char_612 < 11) {
                      if (_next_char_612 < 9) {
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result$5 = undefined;
                        break _L$6;
                      }
                    } else {
                      if (_next_char_612 > 12) {
                        if (_next_char_612 < 14) {
                          _labelled_block_result$5 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_612 > 32) {
                      if (_next_char_612 < 45) {
                        if (_next_char_612 < 44) {
                          _labelled_block_result = undefined;
                          break _L$2;
                        } else {
                          _labelled_block_result$2 = undefined;
                          break _L$3;
                        }
                      } else {
                        if (_next_char_612 > 92) {
                          if (_next_char_612 < 94) {
                            _labelled_block_result$3 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      }
                    } else {
                      _labelled_block_result$5 = undefined;
                      break _L$6;
                    }
                  }
                }
                continue;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        }
        _accept_state_606 = 1;
        _match_end_607 = _cursor_601;
        _labelled_block_result = undefined;
        break _L$2;
      }
      _accept_state_606 = 2;
      _match_end_607 = _cursor_601;
      _labelled_block_result = undefined;
      break _L$2;
    }
    const _bind$3 = _accept_state_606;
    switch (_bind$3) {
      case 2: {
        const _p = _match_end_607 - _scanner_data_start_605 | 0;
        ctx.offset = _p;
        continue _L;
      }
      case 1: {
        const _p$2 = _match_end_607 - _scanner_data_start_605 | 0;
        ctx.offset = _p$2;
        _tmp = new _M0DTPC14json4Json5Array(vec);
        break _L;
      }
      case 0: {
        $panic("lexscan: cursor is inside a surrogate pair");
        break;
      }
      default: {
        const _p$3 = _start_602 - _scanner_data_start_605 | 0;
        ctx.offset = _p$3;
        const _bind$4 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
        if (_bind$4.$tag === 1) {
          const _ok = _bind$4;
          _ok._0;
        } else {
          return _bind$4;
        }
      }
    }
    continue;
  }
  return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0MPC14json12ParseContext13parse__object(ctx, remaining_available_depth) {
  const _bind = [];
  const map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 125)) {
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json6Object(map));
  }
  if (remaining_available_depth <= 0) {
    const _bind$2 = _M0MPC14json12ParseContext19lex__property__name(ctx, map);
    let name;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      name = _ok._0;
    } else {
      return _bind$2;
    }
    const _bind$3 = _M0MPC14json12ParseContext18stack__safe__parse(ctx, new _M0DTPC14json11ParserStack12InsideObject(map, name, _M0DTPC14json11ParserStack9Outermost__));
    let _tmp;
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _tmp = _ok._0;
    } else {
      return _bind$3;
    }
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
  }
  const child_remaining_available_depth = remaining_available_depth - 1 | 0;
  let _tmp;
  _L: while (true) {
    const _bind$2 = _M0MPC14json12ParseContext19lex__property__name(ctx, map);
    let name;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      name = _ok._0;
    } else {
      return _bind$2;
    }
    const _bind$3 = _M0MPC14json12ParseContext10lex__value(ctx);
    let _bind$4;
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _bind$4 = _ok._0;
    } else {
      return _bind$3;
    }
    let _tmp$2;
    if (_bind$4 === undefined) {
      const _bind$5 = _M0MPC14json12ParseContext16parse__container(ctx, child_remaining_available_depth);
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp$2 = _ok._0;
      } else {
        return _bind$5;
      }
    } else {
      const _Some = _bind$4;
      _tmp$2 = _Some;
    }
    _M0MPB3Map3setGsRPC14json4JsonE(map, name, _tmp$2);
    const _scanner_data_713 = ctx.input;
    const _scanner_data_start_714 = _scanner_data_713.start;
    const _scan_cursor_725 = ctx.offset;
    if (_scan_cursor_725 >>> 0 > (_scanner_data_713.end - _scanner_data_713.start | 0) >>> 0) {
      $panic("lexscan: cursor is out of range");
    }
    let _cursor_710 = _scanner_data_start_714 + _scan_cursor_725 | 0;
    const _input_end_712 = _scanner_data_start_714 + (_scanner_data_713.end - _scanner_data_713.start | 0) | 0;
    const _start_711 = _cursor_710;
    let _accept_state_715 = -1;
    let _match_end_716 = -1;
    let _labelled_block_result;
    _L$2: {
      let _labelled_block_result$2;
      _L$3: {
        let _labelled_block_result$3;
        _L$4: {
          if (_cursor_710 < _input_end_712) {
            let _labelled_block_result$4;
            _L$5: {
              const _next_char_723 = _scanner_data_713.str.charCodeAt(_cursor_710);
              _cursor_710 = _cursor_710 + 1 | 0;
              if (_next_char_723 < 33) {
                if (_next_char_723 < 13) {
                  if (_next_char_723 >= 9 && _next_char_723 <= 10) {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  if (_next_char_723 > 13) {
                    if (_next_char_723 < 32) {
                      _labelled_block_result = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result$4 = undefined;
                      break _L$5;
                    }
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  }
                }
              } else {
                if (_next_char_723 > 43) {
                  if (_next_char_723 < 126) {
                    if (_next_char_723 < 45) {
                      _labelled_block_result$2 = undefined;
                      break _L$3;
                    } else {
                      if (_next_char_723 > 124) {
                        _labelled_block_result$3 = undefined;
                        break _L$4;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_723 > 56319) {
                      if (_next_char_723 < 57344) {
                        _accept_state_715 = 0;
                        _match_end_716 = _cursor_710;
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            while (true) {
              if (_cursor_710 < _input_end_712) {
                let _labelled_block_result$5;
                _L$6: {
                  const _next_char_721 = _scanner_data_713.str.charCodeAt(_cursor_710);
                  _cursor_710 = _cursor_710 + 1 | 0;
                  if (_next_char_721 < 32) {
                    if (_next_char_721 < 11) {
                      if (_next_char_721 < 9) {
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result$5 = undefined;
                        break _L$6;
                      }
                    } else {
                      if (_next_char_721 > 12) {
                        if (_next_char_721 < 14) {
                          _labelled_block_result$5 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_721 > 32) {
                      if (_next_char_721 < 45) {
                        if (_next_char_721 < 44) {
                          _labelled_block_result = undefined;
                          break _L$2;
                        } else {
                          _labelled_block_result$2 = undefined;
                          break _L$3;
                        }
                      } else {
                        if (_next_char_721 > 124) {
                          if (_next_char_721 < 126) {
                            _labelled_block_result$3 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      }
                    } else {
                      _labelled_block_result$5 = undefined;
                      break _L$6;
                    }
                  }
                }
                continue;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        }
        _accept_state_715 = 1;
        _match_end_716 = _cursor_710;
        _labelled_block_result = undefined;
        break _L$2;
      }
      _accept_state_715 = 2;
      _match_end_716 = _cursor_710;
      _labelled_block_result = undefined;
      break _L$2;
    }
    const _bind$5 = _accept_state_715;
    switch (_bind$5) {
      case 2: {
        const _p = _match_end_716 - _scanner_data_start_714 | 0;
        ctx.offset = _p;
        continue _L;
      }
      case 1: {
        const _p$2 = _match_end_716 - _scanner_data_start_714 | 0;
        ctx.offset = _p$2;
        _tmp = new _M0DTPC14json4Json6Object(map);
        break _L;
      }
      case 0: {
        $panic("lexscan: cursor is inside a surrogate pair");
        break;
      }
      default: {
        const _p$3 = _start_711 - _scanner_data_start_714 | 0;
        ctx.offset = _p$3;
        const _bind$6 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
        if (_bind$6.$tag === 1) {
          const _ok = _bind$6;
          _ok._0;
        } else {
          return _bind$6;
        }
      }
    }
    continue;
  }
  return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0FPC14json13parse_2einner(input, max_nesting_depth, reject_duplicate_keys, preserve_number_repr) {
  const ctx = _M0MPC14json12ParseContext12make_2einner(input, reject_duplicate_keys, preserve_number_repr);
  const _bind = _M0MPC14json12ParseContext10lex__value(ctx);
  let _bind$2;
  if (_bind.$tag === 1) {
    const _ok = _bind;
    _bind$2 = _ok._0;
  } else {
    return _bind;
  }
  let val;
  if (_bind$2 === undefined) {
    const _bind$3 = _M0MPC14json12ParseContext16parse__container(ctx, max_nesting_depth);
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      val = _ok._0;
    } else {
      return _bind$3;
    }
  } else {
    const _Some = _bind$2;
    val = _Some;
  }
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return ctx.offset >= ctx.end_offset ? new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(val) : _M0MPC14json12ParseContext21invalid__char_2einnerGsE(ctx, 0);
}
function _M0FPC14json20need__escape__scalar(str, escape_slash, start, end) {
  let _tmp = start;
  while (true) {
    const i = _tmp;
    if (i < end) {
      const _p = str.charCodeAt(i);
      if (_p === 34 || (_p === 92 || (_p < 32 || escape_slash && _p === 47))) {
        return true;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FPC14json12need__escape(str, escape_slash) {
  return _M0FPC14json20need__escape__scalar(str, escape_slash, 0, str.length);
}
function _M0FPC14json13write__escape(buf, code) {
  switch (code) {
    case 34: {
      const _p = "\\\"";
      buf.val = `${buf.val}${_p}`;
      return;
    }
    case 92: {
      const _p$2 = "\\\\";
      buf.val = `${buf.val}${_p$2}`;
      return;
    }
    case 47: {
      const _p$3 = "\\/";
      buf.val = `${buf.val}${_p$3}`;
      return;
    }
    case 10: {
      const _p$4 = "\\n";
      buf.val = `${buf.val}${_p$4}`;
      return;
    }
    case 13: {
      const _p$5 = "\\r";
      buf.val = `${buf.val}${_p$5}`;
      return;
    }
    case 8: {
      const _p$6 = "\\b";
      buf.val = `${buf.val}${_p$6}`;
      return;
    }
    case 9: {
      const _p$7 = "\\t";
      buf.val = `${buf.val}${_p$7}`;
      return;
    }
    case 12: {
      const _p$8 = "\\f";
      buf.val = `${buf.val}${_p$8}`;
      return;
    }
    default: {
      const _p$9 = "\\u00";
      buf.val = `${buf.val}${_p$9}`;
      _M0MPB13StringBuilder13write__objectGsE(buf, _M0MPC14byte4Byte7to__hex(code & 255));
      return;
    }
  }
}
function _M0FPC14json14write__escaped(buf, str, escape_slash) {
  if (!_M0FPC14json12need__escape(str, escape_slash)) {
    buf.val = `${buf.val}${str}`;
    return undefined;
  }
  const _bind = str.length;
  let _tmp = 0;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const run_start = _tmp$2;
    if (i < _bind) {
      const code = str.charCodeAt(i);
      if (code === 34 || (code === 92 || (code < 32 || escape_slash && code === 47))) {
        _M0IPB13StringBuilderPB6Logger11write__view(buf, _M0MPC16string6String19exact__view_2einner(str, run_start, i));
        _M0FPC14json13write__escape(buf, code);
        _tmp = i + 1 | 0;
        _tmp$2 = i + 1 | 0;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      _M0IPB13StringBuilderPB6Logger11write__view(buf, _M0MPC16string6String19exact__view_2einner(str, run_start, undefined));
      return;
    }
  }
}
function _M0FPC14json13write__indent(buf, cache, level, indent) {
  while (true) {
    if (cache.len <= level) {
      if (cache.len >= 1) {
        const _bind = cache.len - 1 | 0;
        const _last = cache.buf[_bind];
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(cache, `${_last}${_M0MPC16string6String6repeat(" ", indent)}`);
      } else {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(cache, "\n");
      }
      continue;
    } else {
      break;
    }
  }
  if (level < 0 || level >= cache.len) {
    $panic();
  }
  const _p = cache.buf[level];
  buf.val = `${buf.val}${_p}`;
}
function _M0MPC14json4Json17stringify_2einner(self, escape_slash, indent, replacer) {
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(0);
  const indent_cache = new _M0TPB5ArrayGsE([], 0);
  const stack = new _M0TPB5ArrayGRPC14json10WriteFrameE([], 0);
  let depth = 0;
  let _tmp = self;
  _L: while (true) {
    const x = _tmp;
    if (x === undefined) {
      if (stack.len === 0) {
        break;
      } else {
        const _bind = stack.len - 1 | 0;
        const _x = stack.buf[_bind];
        if (_x.$tag === 0) {
          const _Array = _x;
          const _arr = _Array._0;
          const _i = _Array._1;
          if (_i < _arr.len) {
            if (_i < 0 || _i >= _arr.len) {
              $panic();
            }
            const element = _arr.buf[_i];
            _Array._1 = _i + 1 | 0;
            if (_i > 0) {
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 44);
              if (indent > 0) {
                _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
              }
            }
            _tmp = element;
            continue;
          } else {
            depth = depth - 1 | 0;
            _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(stack);
            if (indent > 0) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 93);
            _tmp = undefined;
            continue;
          }
        } else {
          const _Object = _x;
          const _iterator = _Object._0;
          const _first = _Object._1;
          const _bind$2 = _M0MPB4Iter4nextGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_iterator);
          if (_bind$2 === undefined) {
            depth = depth - 1 | 0;
            _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(stack);
            if (indent > 0 && !_first) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 125);
            _tmp = undefined;
            continue;
          } else {
            const _Some = _bind$2;
            const _x$2 = _Some;
            const _k = _x$2._0;
            const _v = _x$2._1;
            let v2 = _v;
            if (replacer === undefined) {
            } else {
              const _Some$2 = replacer;
              const _replacer = _Some$2;
              const _func = _replacer.f;
              const _bind$3 = _func(_k, _v);
              if (_bind$3 === undefined) {
                _tmp = undefined;
                continue;
              } else {
                const _Some$3 = _bind$3;
                const _v$2 = _Some$3;
                v2 = _v$2;
              }
            }
            if (!_first) {
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 44);
            }
            if (indent > 0) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
            _M0FPC14json14write__escaped(buf, _k, escape_slash);
            const _p = "\":";
            buf.val = `${buf.val}${_p}`;
            if (indent > 0) {
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 32);
            }
            _Object._1 = false;
            _tmp = v2;
            continue;
          }
        }
      }
    } else {
      const _Some = x;
      const _value = _Some;
      switch (_value.$tag) {
        case 6: {
          const _Object = _value;
          const _members = _Object._0;
          if (_members.size === 0) {
            const _p = "{}";
            buf.val = `${buf.val}${_p}`;
          } else {
            depth = depth + 1 | 0;
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 123);
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(stack, new _M0DTPC14json10WriteFrame6Object(_M0MPB3Map4iterGsRPC14json4JsonE(_members), true));
          }
          break;
        }
        case 5: {
          const _Array = _value;
          const _arr = _Array._0;
          if (_arr.len === 0) {
            const _p = "[]";
            buf.val = `${buf.val}${_p}`;
          } else {
            depth = depth + 1 | 0;
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 91);
            if (indent > 0) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(stack, new _M0DTPC14json10WriteFrame5Array(_arr, 0));
          }
          break;
        }
        case 4: {
          const _String = _value;
          const _s = _String._0;
          _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
          _M0FPC14json14write__escaped(buf, _s, escape_slash);
          _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
          break;
        }
        case 3: {
          const _Number = _value;
          const _n = _Number._0;
          const _repr = _Number._1;
          if (_repr === undefined) {
            if (!(_n >= _M0FPB18double__min__value && _n <= _M0FPB18double__max__value)) {
              _tmp = _M0MPC14json4Json4JsonGdE(_n);
              continue _L;
            } else {
              _M0MPB13StringBuilder13write__objectGdE(buf, _n);
            }
          } else {
            const _Some$2 = _repr;
            const _r = _Some$2;
            buf.val = `${buf.val}${_r}`;
          }
          break;
        }
        case 1: {
          const _p = "true";
          buf.val = `${buf.val}${_p}`;
          break;
        }
        case 2: {
          const _p$2 = "false";
          buf.val = `${buf.val}${_p$2}`;
          break;
        }
        default: {
          const _p$3 = "null";
          buf.val = `${buf.val}${_p$3}`;
        }
      }
      _tmp = undefined;
      continue;
    }
  }
  return buf.val;
}
function _M0IPC14json13DecodeContextPB4Show6outputN11build__pathS5430(path, logger) {
  switch (path.$tag) {
    case 0: {
      return;
    }
    case 1: {
      const _Key = path;
      const _parent = _Key._0;
      const _key = _Key._1;
      _M0IPC14json13DecodeContextPB4Show6outputN11build__pathS5430(_parent, logger);
      logger.method_table.method_0(logger.self, "/");
      if (!_M0MPC16string6String13contains__any(_key, _M0IPC14json13DecodeContextPB4Show6outputN6recordS5431)) {
        logger.method_table.method_0(logger.self, _key);
        return;
      }
      const _bind = _key.length;
      let _tmp = 0;
      while (true) {
        const _string_index = _tmp;
        if (_string_index < _bind) {
          let _decoded_next_string_index;
          let _decoded_char;
          _L: {
            const _bind$2 = _key.charCodeAt(_string_index);
            if (_bind$2 >= 55296 && _bind$2 <= 56319 && (_string_index + 1 | 0) < _bind) {
              const _bind$3 = _key.charCodeAt(_string_index + 1 | 0);
              if (_bind$3 >= 56320 && _bind$3 <= 57343) {
                const _tmp$2 = _string_index + 2 | 0;
                const _p = (((Math.imul(_bind$2 - 55296 | 0, 1024) | 0) + _bind$3 | 0) - 56320 | 0) + 65536 | 0;
                _decoded_next_string_index = _tmp$2;
                _decoded_char = _p;
                break _L;
              } else {
                const _tmp$2 = _string_index + 1 | 0;
                const _p = _bind$2;
                _decoded_next_string_index = _tmp$2;
                _decoded_char = _p;
                break _L;
              }
            } else {
              const _tmp$2 = _string_index + 1 | 0;
              const _p = _bind$2;
              _decoded_next_string_index = _tmp$2;
              _decoded_char = _p;
              break _L;
            }
          }
          switch (_decoded_char) {
            case 126: {
              logger.method_table.method_0(logger.self, "~0");
              break;
            }
            case 47: {
              logger.method_table.method_0(logger.self, "~1");
              break;
            }
            default: {
              logger.method_table.method_3(logger.self, _decoded_char);
            }
          }
          _tmp = _decoded_next_string_index;
          continue;
        } else {
          return;
        }
      }
    }
    default: {
      const _Index = path;
      const _parent$2 = _Index._0;
      const _index = _Index._1;
      _M0IPC14json13DecodeContextPB4Show6outputN11build__pathS5430(_parent$2, logger);
      logger.method_table.method_0(logger.self, "/");
      _M0MPB6Logger13write__objectGiE(logger, _index);
      return;
    }
  }
}
function _M0IPC14json13DecodeContextPB4Show6output(self, logger) {
  _M0IPC14json13DecodeContextPB4Show6outputN11build__pathS5430(self, logger);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src6bridge14RegionsRequestPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src6bridge15DecisionRequestPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src6bridge14VariantRequestPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src6bridge14CompareRequestPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge7RequestE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src6bridge7RequestPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestE(json, path) {
  return _M0IP48Kleinrat10atlaspatch3src6bridge13UploadRequestPC14json8FromJson10from__json(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestE(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestE(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestE(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestE(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge7RequestE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge7RequestE(json, path);
}
function _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestE(json, path$46$opt) {
  let path;
  if (path$46$opt === undefined) {
    path = _M0DTPC14json13DecodeContext4Root__;
  } else {
    const _Some = path$46$opt;
    path = _Some;
  }
  return _M0FPC14json18from__json_2einnerGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestE(json, path);
}
function _M0IPC13int3IntPC14json8FromJson10from__json(json, path) {
  _L: {
    if (json.$tag === 3) {
      const _Number = json;
      const _n = _Number._0;
      if (_n !== _M0FPC16double8infinity) {
        if (_n !== _M0FPC16double13neg__infinity) {
          if (_n === _M0MPC16double6Double5floor(_n)) {
            if (_n > 2147483647 || _n < -2147483648) {
              const _bind = _M0FPC14json13decode__errorGuE(path, "Int::from_json: overflow");
              if (_bind.$tag === 1) {
                const _ok = _bind;
                _ok._0;
              } else {
                return _bind;
              }
            }
            return new _M0DTPC16result6ResultGiRPC14json15JsonDecodeErrorE2Ok(_M0MPC16double6Double7to__int(_n));
          } else {
            return _M0FPC14json13decode__errorGiE(path, "Int::from_json: expected integer");
          }
        } else {
          break _L;
        }
      } else {
        break _L;
      }
    } else {
      break _L;
    }
  }
  return _M0FPC14json13decode__errorGiE(path, "Int::from_json: expected number");
}
function _M0IPC15int645Int64PC14json8FromJson10from__json(json, path) {
  if (json.$tag === 4) {
    const _String = json;
    const _str = _String._0;
    let _try_err;
    _L: {
      const _bind = _M0FPC28internal7strconv20parse__int64_2einner(new _M0TPC16string10StringView(_str, 0, _str.length), 0);
      let _tmp;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        _tmp = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L;
      }
      return new _M0DTPC16result6ResultGlRPC14json15JsonDecodeErrorE2Ok(_tmp);
    }
    if (_try_err.$tag === 7) {
      const _Failure = _try_err;
      const _error = _Failure._0;
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p = "Int64::from_json: parsing failure ";
      _string_builder.val = `${_string_builder.val}${_p}`;
      _M0MPB13StringBuilder13write__objectGsE(_string_builder, _error);
      return _M0FPC14json13decode__errorGlE(path, _string_builder.val);
    } else {
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p = "Int64::from_json: parsing failure ";
      _string_builder.val = `${_string_builder.val}${_p}`;
      _M0MPB13StringBuilder13write__objectGRPC15error5ErrorE(_string_builder, _try_err);
      return _M0FPC14json13decode__errorGlE(path, _string_builder.val);
    }
  } else {
    return _M0FPC14json13decode__errorGlE(path, "Int64::from_json: expected a string such as \"5\" (Int64 is encoded as a string to avoid precision loss)");
  }
}
function _M0IPC16string6StringPC14json8FromJson10from__json(json, path) {
  if (json.$tag === 4) {
    const _String = json;
    const _a = _String._0;
    return new _M0DTPC16result6ResultGsRPC14json15JsonDecodeErrorE2Ok(_a);
  } else {
    return _M0FPC14json13decode__errorGlE(path, "String::from_json: expected string");
  }
}
function _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(a, path) {
  const _bind = new _M0DTPC14json13DecodeContext5Index(path, 0);
  if (_bind.$tag === 2) {
    const _Index = _bind;
    const res = _M0MPC15array5Array13Array_2einnerGRP48Kleinrat10atlaspatch3src5atlas4RectE(a.len);
    const _bind$2 = a.len;
    const _bind$3 = a.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const x = _bind$3[i];
        _Index._1 = i;
        const _bind$4 = _M0IP48Kleinrat10atlaspatch3src5atlas6SpritePC14json8FromJson10from__json(x, _Index);
        let _tmp$2;
        if (_bind$4.$tag === 1) {
          const _ok = _bind$4;
          _tmp$2 = _ok._0;
        } else {
          return _bind$4;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(res, _tmp$2);
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteERPC14json15JsonDecodeErrorE2Ok(res);
  } else {
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteERPC14json15JsonDecodeErrorE2Ok($panic());
  }
}
function _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(a, path) {
  const _bind = new _M0DTPC14json13DecodeContext5Index(path, 0);
  if (_bind.$tag === 2) {
    const _Index = _bind;
    const res = _M0MPC15array5Array13Array_2einnerGRP48Kleinrat10atlaspatch3src5atlas4RectE(a.len);
    const _bind$2 = a.len;
    const _bind$3 = a.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const x = _bind$3[i];
        _Index._1 = i;
        const _bind$4 = _M0IP48Kleinrat10atlaspatch3src5atlas9PlacementPC14json8FromJson10from__json(x, _Index);
        let _tmp$2;
        if (_bind$4.$tag === 1) {
          const _ok = _bind$4;
          _tmp$2 = _ok._0;
        } else {
          return _bind$4;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(res, _tmp$2);
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementERPC14json15JsonDecodeErrorE2Ok(res);
  } else {
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementERPC14json15JsonDecodeErrorE2Ok($panic());
  }
}
function _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas7TileRunE(a, path) {
  const _bind = new _M0DTPC14json13DecodeContext5Index(path, 0);
  if (_bind.$tag === 2) {
    const _Index = _bind;
    const res = _M0MPC15array5Array13Array_2einnerGRP48Kleinrat10atlaspatch3src5atlas4RectE(a.len);
    const _bind$2 = a.len;
    const _bind$3 = a.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const x = _bind$3[i];
        _Index._1 = i;
        const _bind$4 = _M0IP48Kleinrat10atlaspatch3src5atlas7TileRunPC14json8FromJson10from__json(x, _Index);
        let _tmp$2;
        if (_bind$4.$tag === 1) {
          const _ok = _bind$4;
          _tmp$2 = _ok._0;
        } else {
          return _bind$4;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(res, _tmp$2);
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas7TileRunERPC14json15JsonDecodeErrorE2Ok(res);
  } else {
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas7TileRunERPC14json15JsonDecodeErrorE2Ok($panic());
  }
}
function _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE(a, path) {
  const _bind = new _M0DTPC14json13DecodeContext5Index(path, 0);
  if (_bind.$tag === 2) {
    const _Index = _bind;
    const res = _M0MPC15array5Array13Array_2einnerGRP48Kleinrat10atlaspatch3src5atlas4RectE(a.len);
    const _bind$2 = a.len;
    const _bind$3 = a.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const x = _bind$3[i];
        _Index._1 = i;
        const _bind$4 = _M0IP48Kleinrat10atlaspatch3src5atlas15UpdateCandidatePC14json8FromJson10from__json(x, _Index);
        let _tmp$2;
        if (_bind$4.$tag === 1) {
          const _ok = _bind$4;
          _tmp$2 = _ok._0;
        } else {
          return _bind$4;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(res, _tmp$2);
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateERPC14json15JsonDecodeErrorE2Ok(res);
  } else {
    return new _M0DTPC16result6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateERPC14json15JsonDecodeErrorE2Ok($panic());
  }
}
function _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(json, path) {
  if (json.$tag === 5) {
    const _Array = json;
    const _a = _Array._0;
    return _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(_a, path);
  } else {
    return _M0FPC14json13decode__errorGlE(path, "Array::from_json: expected array");
  }
}
function _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(json, path) {
  if (json.$tag === 5) {
    const _Array = json;
    const _a = _Array._0;
    return _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(_a, path);
  } else {
    return _M0FPC14json13decode__errorGlE(path, "Array::from_json: expected array");
  }
}
function _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas7TileRunE(json, path) {
  if (json.$tag === 5) {
    const _Array = json;
    const _a = _Array._0;
    return _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas7TileRunE(_a, path);
  } else {
    return _M0FPC14json13decode__errorGlE(path, "Array::from_json: expected array");
  }
}
function _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE(json, path) {
  if (json.$tag === 5) {
    const _Array = json;
    const _a = _Array._0;
    return _M0FPC14json16decode__elementsGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE(_a, path);
  } else {
    return _M0FPC14json13decode__errorGlE(path, "Array::from_json: expected array");
  }
}
function _M0IPB3MapPC14json8FromJson10from__jsonGsE(json, path) {
  if (json.$tag === 6) {
    const _Object = json;
    const _obj = _Object._0;
    const _bind = [];
    const res = _M0MPB3Map3MapGssE(new _M0TPB9ArrayViewGUssEE(_bind, 0, 0), _obj.size);
    const _bind$2 = new _M0DTPC14json13DecodeContext3Key(path, "");
    if (_bind$2.$tag === 1) {
      const _Key = _bind$2;
      const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(_obj);
      while (true) {
        const _bind$3 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
        if (_bind$3 === undefined) {
          break;
        } else {
          const _Some = _bind$3;
          const _x = _Some;
          const _k = _x._0;
          const _v = _x._1;
          _Key._1 = _k;
          const _bind$4 = _M0IPC16string6StringPC14json8FromJson10from__json(_v, _Key);
          let _tmp;
          if (_bind$4.$tag === 1) {
            const _ok = _bind$4;
            _tmp = _ok._0;
          } else {
            return _bind$4;
          }
          _M0MPB3Map3setGssE(res, _k, _tmp);
          continue;
        }
      }
      return new _M0DTPC16result6ResultGRPB3MapGssERPC14json15JsonDecodeErrorE2Ok(res);
    } else {
      return new _M0DTPC16result6ResultGRPB3MapGssERPC14json15JsonDecodeErrorE2Ok($panic());
    }
  } else {
    return _M0FPC14json13decode__errorGlE(path, "Map::from_json: expected object");
  }
}
function _M0FPC111sorted__map9new__nodeGiiE(key, value) {
  return new _M0TPC111sorted__map4NodeGiiE(key, value, undefined, undefined, 1);
}
function _M0FPC111sorted__map9new__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(key, value) {
  return new _M0TPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(key, value, undefined, undefined, 1);
}
function _M0FPC111sorted__map6heightGiiE(node) {
  if (node === undefined) {
    return 0;
  } else {
    const _Some = node;
    const _x = _Some;
    const _height = _x.height;
    return _height;
  }
}
function _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(node) {
  if (node === undefined) {
    return 0;
  } else {
    const _Some = node;
    const _x = _Some;
    const _height = _x.height;
    return _height;
  }
}
function _M0FPC111sorted__map10height__geGiiE(x1, x2) {
  let h1;
  let h2;
  _L: {
    if (x1 === undefined) {
      if (x2 === undefined) {
        h1 = 0;
        h2 = 0;
        break _L;
      } else {
        const _Some = x2;
        const _x = _Some;
        const _h2 = _x.height;
        h1 = 0;
        h2 = _h2;
        break _L;
      }
    } else {
      const _Some = x1;
      const _x = _Some;
      const _h1 = _x.height;
      if (x2 === undefined) {
        h1 = _h1;
        h2 = 0;
        break _L;
      } else {
        const _Some$2 = x2;
        const _x$2 = _Some$2;
        const _h2 = _x$2.height;
        h1 = _h1;
        h2 = _h2;
        break _L;
      }
    }
  }
  return h1 >= h2;
}
function _M0FPC111sorted__map10height__geGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(x1, x2) {
  let h1;
  let h2;
  _L: {
    if (x1 === undefined) {
      if (x2 === undefined) {
        h1 = 0;
        h2 = 0;
        break _L;
      } else {
        const _Some = x2;
        const _x = _Some;
        const _h2 = _x.height;
        h1 = 0;
        h2 = _h2;
        break _L;
      }
    } else {
      const _Some = x1;
      const _x = _Some;
      const _h1 = _x.height;
      if (x2 === undefined) {
        h1 = _h1;
        h2 = 0;
        break _L;
      } else {
        const _Some$2 = x2;
        const _x$2 = _Some$2;
        const _h2 = _x$2.height;
        h1 = _h1;
        h2 = _h2;
        break _L;
      }
    }
  }
  return h1 >= h2;
}
function _M0MPC111sorted__map4Node14update__heightGiiE(self) {
  const _p = _M0FPC111sorted__map6heightGiiE(self.left);
  const _p$2 = _M0FPC111sorted__map6heightGiiE(self.right);
  self.height = 1 + (_p > _p$2 ? _p : _p$2) | 0;
}
function _M0MPC111sorted__map4Node14update__heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self) {
  const _p = _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self.left);
  const _p$2 = _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self.right);
  self.height = 1 + (_p > _p$2 ? _p : _p$2) | 0;
}
function _M0FPC111sorted__map9rotate__lGiiE(n) {
  const _p = n.right;
  let r;
  if (_p === undefined) {
    r = $panic();
  } else {
    const _p$2 = _p;
    r = _p$2;
  }
  n.right = r.left;
  _M0MPC111sorted__map4Node14update__heightGiiE(n);
  r.left = n;
  _M0MPC111sorted__map4Node14update__heightGiiE(r);
  return r;
}
function _M0FPC111sorted__map9rotate__lGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n) {
  const _p = n.right;
  let r;
  if (_p === undefined) {
    r = $panic();
  } else {
    const _p$2 = _p;
    r = _p$2;
  }
  n.right = r.left;
  _M0MPC111sorted__map4Node14update__heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n);
  r.left = n;
  _M0MPC111sorted__map4Node14update__heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(r);
  return r;
}
function _M0FPC111sorted__map9rotate__rGiiE(n) {
  const _p = n.left;
  let l;
  if (_p === undefined) {
    l = $panic();
  } else {
    const _p$2 = _p;
    l = _p$2;
  }
  n.left = l.right;
  _M0MPC111sorted__map4Node14update__heightGiiE(n);
  l.right = n;
  _M0MPC111sorted__map4Node14update__heightGiiE(l);
  return l;
}
function _M0FPC111sorted__map9rotate__rGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n) {
  const _p = n.left;
  let l;
  if (_p === undefined) {
    l = $panic();
  } else {
    const _p$2 = _p;
    l = _p$2;
  }
  n.left = l.right;
  _M0MPC111sorted__map4Node14update__heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n);
  l.right = n;
  _M0MPC111sorted__map4Node14update__heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(l);
  return l;
}
function _M0FPC111sorted__map10rotate__lrGiiE(n) {
  const _p = n.left;
  let l;
  if (_p === undefined) {
    l = $panic();
  } else {
    const _p$2 = _p;
    l = _p$2;
  }
  const v = _M0FPC111sorted__map9rotate__lGiiE(l);
  n.left = v;
  return _M0FPC111sorted__map9rotate__rGiiE(n);
}
function _M0FPC111sorted__map10rotate__lrGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n) {
  const _p = n.left;
  let l;
  if (_p === undefined) {
    l = $panic();
  } else {
    const _p$2 = _p;
    l = _p$2;
  }
  const v = _M0FPC111sorted__map9rotate__lGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(l);
  n.left = v;
  return _M0FPC111sorted__map9rotate__rGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n);
}
function _M0FPC111sorted__map10rotate__rlGiiE(n) {
  const _p = n.right;
  let r;
  if (_p === undefined) {
    r = $panic();
  } else {
    const _p$2 = _p;
    r = _p$2;
  }
  const v = _M0FPC111sorted__map9rotate__rGiiE(r);
  n.right = v;
  return _M0FPC111sorted__map9rotate__lGiiE(n);
}
function _M0FPC111sorted__map10rotate__rlGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n) {
  const _p = n.right;
  let r;
  if (_p === undefined) {
    r = $panic();
  } else {
    const _p$2 = _p;
    r = _p$2;
  }
  const v = _M0FPC111sorted__map9rotate__rGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(r);
  n.right = v;
  return _M0FPC111sorted__map9rotate__lGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(n);
}
function _M0FPC111sorted__map7balanceGiiE(root) {
  const l = root.left;
  const r = root.right;
  const hl = _M0FPC111sorted__map6heightGiiE(l);
  const hr = _M0FPC111sorted__map6heightGiiE(r);
  let new_root;
  if (hl > (hr + 1 | 0)) {
    let _bind;
    if (l === undefined) {
      _bind = $panic();
    } else {
      const _p = l;
      _bind = _p;
    }
    const _ll = _bind.left;
    const _lr = _bind.right;
    new_root = _M0FPC111sorted__map10height__geGiiE(_ll, _lr) ? _M0FPC111sorted__map9rotate__rGiiE(root) : _M0FPC111sorted__map10rotate__lrGiiE(root);
  } else {
    if (hr > (hl + 1 | 0)) {
      let _bind;
      if (r === undefined) {
        _bind = $panic();
      } else {
        const _p = r;
        _bind = _p;
      }
      const _rl = _bind.left;
      const _rr = _bind.right;
      new_root = _M0FPC111sorted__map10height__geGiiE(_rr, _rl) ? _M0FPC111sorted__map9rotate__lGiiE(root) : _M0FPC111sorted__map10rotate__rlGiiE(root);
    } else {
      new_root = root;
    }
  }
  _M0MPC111sorted__map4Node14update__heightGiiE(new_root);
  return new_root;
}
function _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root) {
  const l = root.left;
  const r = root.right;
  const hl = _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(l);
  const hr = _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(r);
  let new_root;
  if (hl > (hr + 1 | 0)) {
    let _bind;
    if (l === undefined) {
      _bind = $panic();
    } else {
      const _p = l;
      _bind = _p;
    }
    const _ll = _bind.left;
    const _lr = _bind.right;
    new_root = _M0FPC111sorted__map10height__geGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_ll, _lr) ? _M0FPC111sorted__map9rotate__rGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root) : _M0FPC111sorted__map10rotate__lrGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root);
  } else {
    if (hr > (hl + 1 | 0)) {
      let _bind;
      if (r === undefined) {
        _bind = $panic();
      } else {
        const _p = r;
        _bind = _p;
      }
      const _rl = _bind.left;
      const _rr = _bind.right;
      new_root = _M0FPC111sorted__map10height__geGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_rr, _rl) ? _M0FPC111sorted__map9rotate__lGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root) : _M0FPC111sorted__map10rotate__rlGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root);
    } else {
      new_root = root;
    }
  }
  _M0MPC111sorted__map4Node14update__heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(new_root);
  return new_root;
}
function _M0FPC111sorted__map9add__nodeGiiE(root, key, value) {
  if (root === undefined) {
    return { _0: _M0FPC111sorted__map9new__nodeGiiE(key, value), _1: true };
  } else {
    const _Some = root;
    const _n = _Some;
    if (key === _n.key) {
      _n.value = value;
      return { _0: _n, _1: false };
    } else {
      const l = _n.left;
      const r = _n.right;
      if (key < _n.key) {
        const _bind = _M0FPC111sorted__map9add__nodeGiiE(l, key, value);
        const _nl = _bind._0;
        const _inserted = _bind._1;
        _n.left = _nl;
        return { _0: _M0FPC111sorted__map7balanceGiiE(_n), _1: _inserted };
      } else {
        const _bind = _M0FPC111sorted__map9add__nodeGiiE(r, key, value);
        const _nr = _bind._0;
        const _inserted = _bind._1;
        _n.right = _nr;
        return { _0: _M0FPC111sorted__map7balanceGiiE(_n), _1: _inserted };
      }
    }
  }
}
function _M0FPC111sorted__map9add__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root, key, value) {
  if (root === undefined) {
    return { _0: _M0FPC111sorted__map9new__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(key, value), _1: true };
  } else {
    const _Some = root;
    const _n = _Some;
    if (key === _n.key) {
      _n.value = value;
      return { _0: _n, _1: false };
    } else {
      const l = _n.left;
      const r = _n.right;
      if (key < _n.key) {
        const _bind = _M0FPC111sorted__map9add__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(l, key, value);
        const _nl = _bind._0;
        const _inserted = _bind._1;
        _n.left = _nl;
        return { _0: _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_n), _1: _inserted };
      } else {
        const _bind = _M0FPC111sorted__map9add__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(r, key, value);
        const _nr = _bind._0;
        const _inserted = _bind._1;
        _n.right = _nr;
        return { _0: _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_n), _1: _inserted };
      }
    }
  }
}
function _M0MPC111sorted__map9SortedMap3setGiiE(self, key, value) {
  const _bind = _M0FPC111sorted__map9add__nodeGiiE(self.root, key, value);
  const _new_root = _bind._0;
  const _inserted = _bind._1;
  if (_M0IP016_24default__implPB2Eq10not__equalGORPC111sorted__map4NodeGiiEE(self.root, _new_root)) {
    self.root = _new_root;
  }
  if (_inserted) {
    self.size = self.size + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0MPC111sorted__map9SortedMap3setGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, value) {
  const _bind = _M0FPC111sorted__map9add__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self.root, key, value);
  const _new_root = _bind._0;
  const _inserted = _bind._1;
  if (_M0IP016_24default__implPB2Eq10not__equalGORPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(self.root, _new_root)) {
    self.root = _new_root;
  }
  if (_inserted) {
    self.size = self.size + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPC111sorted__map9successorGiiE(root, key, inclusive) {
  let _tmp = root;
  let _tmp$2 = undefined;
  while (true) {
    const x = _tmp;
    const best = _tmp$2;
    if (x === undefined) {
      return _M0MPC16option6Option3mapGRPC111sorted__map4NodeGiiEUiiEE(best, (node) => ({ _0: node.key, _1: node.value }));
    } else {
      const _Some = x;
      const _node = _Some;
      const cmp = $compare_int(_node.key, key);
      if (cmp === 0 && inclusive) {
        return { _0: _node.key, _1: _node.value };
      } else {
        if (cmp > 0) {
          _tmp = _node.left;
          _tmp$2 = _node;
          continue;
        } else {
          _tmp = _node.right;
          continue;
        }
      }
    }
  }
}
function _M0FPC111sorted__map9successorGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root, key, inclusive) {
  let _tmp = root;
  let _tmp$2 = undefined;
  while (true) {
    const x = _tmp;
    const best = _tmp$2;
    if (x === undefined) {
      return _M0MPC16option6Option3mapGRPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(best, (node) => ({ _0: node.key, _1: node.value }));
    } else {
      const _Some = x;
      const _node = _Some;
      const cmp = $compare_int(_node.key, key);
      if (cmp === 0 && inclusive) {
        return { _0: _node.key, _1: _node.value };
      } else {
        if (cmp > 0) {
          _tmp = _node.left;
          _tmp$2 = _node;
          continue;
        } else {
          _tmp = _node.right;
          continue;
        }
      }
    }
  }
}
function _M0MPC111sorted__map9SortedMap9first__geGiiE(self, key) {
  return _M0FPC111sorted__map9successorGiiE(self.root, key, true);
}
function _M0MPC111sorted__map9SortedMap9first__geGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key) {
  return _M0FPC111sorted__map9successorGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self.root, key, true);
}
function _M0FPC111sorted__map11predecessorGiiE(root, key, inclusive) {
  let _tmp = root;
  let _tmp$2 = undefined;
  while (true) {
    const x = _tmp;
    const best = _tmp$2;
    if (x === undefined) {
      return _M0MPC16option6Option3mapGRPC111sorted__map4NodeGiiEUiiEE(best, (node) => ({ _0: node.key, _1: node.value }));
    } else {
      const _Some = x;
      const _node = _Some;
      const cmp = $compare_int(_node.key, key);
      if (cmp === 0 && inclusive) {
        return { _0: _node.key, _1: _node.value };
      } else {
        if (cmp < 0) {
          _tmp = _node.right;
          _tmp$2 = _node;
          continue;
        } else {
          _tmp = _node.left;
          continue;
        }
      }
    }
  }
}
function _M0MPC111sorted__map9SortedMap8last__leGiiE(self, key) {
  return _M0FPC111sorted__map11predecessorGiiE(self.root, key, true);
}
function _M0FPC111sorted__map27sorted__map__build__orderedGiiE(entries, start, end, ascending) {
  if (start < end) {
    const middle = start + ((end - start | 0) / 2 | 0) | 0;
    const index = ascending ? middle : ((entries.end - entries.start | 0) - 1 | 0) - middle | 0;
    if (index < 0 || index >= (entries.end - entries.start | 0)) {
      $panic();
    }
    const _bind = entries.buf[entries.start + index | 0];
    const _key = _bind._0;
    const _value = _bind._1;
    const left = _M0FPC111sorted__map27sorted__map__build__orderedGiiE(entries, start, middle, ascending);
    const right = _M0FPC111sorted__map27sorted__map__build__orderedGiiE(entries, middle + 1 | 0, end, ascending);
    const _p = _M0FPC111sorted__map6heightGiiE(left);
    const _p$2 = _M0FPC111sorted__map6heightGiiE(right);
    const height = 1 + (_p > _p$2 ? _p : _p$2) | 0;
    return new _M0TPC111sorted__map4NodeGiiE(_key, _value, left, right, height);
  } else {
    return undefined;
  }
}
function _M0FPC111sorted__map27sorted__map__build__orderedGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(entries, start, end, ascending) {
  if (start < end) {
    const middle = start + ((end - start | 0) / 2 | 0) | 0;
    const index = ascending ? middle : ((entries.end - entries.start | 0) - 1 | 0) - middle | 0;
    if (index < 0 || index >= (entries.end - entries.start | 0)) {
      $panic();
    }
    const _bind = entries.buf[entries.start + index | 0];
    const _key = _bind._0;
    const _value = _bind._1;
    const left = _M0FPC111sorted__map27sorted__map__build__orderedGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(entries, start, middle, ascending);
    const right = _M0FPC111sorted__map27sorted__map__build__orderedGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(entries, middle + 1 | 0, end, ascending);
    const _p = _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(left);
    const _p$2 = _M0FPC111sorted__map6heightGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(right);
    const height = 1 + (_p > _p$2 ? _p : _p$2) | 0;
    return new _M0TPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_key, _value, left, right, height);
  } else {
    return undefined;
  }
}
function _M0FPC111sorted__map28sorted__map__ordered__prefixGiiE(entries) {
  const len = entries.end - entries.start | 0;
  if (len < 2) {
    return new _M0TPC111sorted__map13OrderedPrefix(len, true);
  }
  if (0 >= (entries.end - entries.start | 0)) {
    $panic();
  }
  const _tmp = entries.buf[entries.start]._0;
  if (1 >= (entries.end - entries.start | 0)) {
    $panic();
  }
  const ascending = _tmp < entries.buf[entries.start + 1 | 0]._0;
  let _tmp$2;
  if (!ascending) {
    if (1 >= (entries.end - entries.start | 0)) {
      $panic();
    }
    const _tmp$3 = entries.buf[entries.start + 1 | 0]._0;
    if (0 >= (entries.end - entries.start | 0)) {
      $panic();
    }
    _tmp$2 = !(_tmp$3 < entries.buf[entries.start]._0);
  } else {
    _tmp$2 = false;
  }
  if (_tmp$2) {
    return _M0FPC111sorted__map28sorted__map__ordered__prefixN6recordS5786GiiE;
  }
  let _tmp$3 = 2;
  while (true) {
    const i = _tmp$3;
    if (i < len) {
      const _bind = i - 1 | 0;
      if (_bind < 0 || _bind >= (entries.end - entries.start | 0)) {
        $panic();
      }
      const previous = entries.buf[entries.start + _bind | 0]._0;
      if (i < 0 || i >= (entries.end - entries.start | 0)) {
        $panic();
      }
      const current = entries.buf[entries.start + i | 0]._0;
      if (ascending) {
        if (previous < current) {
        } else {
          return new _M0TPC111sorted__map13OrderedPrefix(i, ascending);
        }
      } else {
        if (current < previous) {
        } else {
          return new _M0TPC111sorted__map13OrderedPrefix(i, ascending);
        }
      }
      _tmp$3 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0TPC111sorted__map13OrderedPrefix(len, ascending);
}
function _M0FPC111sorted__map28sorted__map__ordered__prefixGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(entries) {
  const len = entries.end - entries.start | 0;
  if (len < 2) {
    return new _M0TPC111sorted__map13OrderedPrefix(len, true);
  }
  if (0 >= (entries.end - entries.start | 0)) {
    $panic();
  }
  const _tmp = entries.buf[entries.start]._0;
  if (1 >= (entries.end - entries.start | 0)) {
    $panic();
  }
  const ascending = _tmp < entries.buf[entries.start + 1 | 0]._0;
  let _tmp$2;
  if (!ascending) {
    if (1 >= (entries.end - entries.start | 0)) {
      $panic();
    }
    const _tmp$3 = entries.buf[entries.start + 1 | 0]._0;
    if (0 >= (entries.end - entries.start | 0)) {
      $panic();
    }
    _tmp$2 = !(_tmp$3 < entries.buf[entries.start]._0);
  } else {
    _tmp$2 = false;
  }
  if (_tmp$2) {
    return _M0FPC111sorted__map28sorted__map__ordered__prefixN6recordS5795GiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE;
  }
  let _tmp$3 = 2;
  while (true) {
    const i = _tmp$3;
    if (i < len) {
      const _bind = i - 1 | 0;
      if (_bind < 0 || _bind >= (entries.end - entries.start | 0)) {
        $panic();
      }
      const previous = entries.buf[entries.start + _bind | 0]._0;
      if (i < 0 || i >= (entries.end - entries.start | 0)) {
        $panic();
      }
      const current = entries.buf[entries.start + i | 0]._0;
      if (ascending) {
        if (previous < current) {
        } else {
          return new _M0TPC111sorted__map13OrderedPrefix(i, ascending);
        }
      } else {
        if (current < previous) {
        } else {
          return new _M0TPC111sorted__map13OrderedPrefix(i, ascending);
        }
      }
      _tmp$3 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0TPC111sorted__map13OrderedPrefix(len, ascending);
}
function _M0MPC111sorted__map9SortedMap9SortedMapGiiE(entries) {
  const _bind = _M0FPC111sorted__map28sorted__map__ordered__prefixGiiE(entries);
  const _prefix_len = _bind.length;
  const _ascending = _bind.ascending;
  const _bind$2 = entries.end - entries.start | 0;
  const _bind$3 = _prefix_len < 0 ? 0 : _prefix_len > _bind$2 ? _bind$2 : _prefix_len;
  const prefix = new _M0TPB9ArrayViewGUiiEE(entries.buf, entries.start, _bind$3 + entries.start | 0);
  const map = new _M0TPC111sorted__map9SortedMapGiiE(_M0FPC111sorted__map27sorted__map__build__orderedGiiE(prefix, 0, _prefix_len, _ascending), _prefix_len);
  const _bind$4 = entries.end - entries.start | 0;
  const _bind$5 = _prefix_len < 0 ? 0 : _prefix_len > _bind$4 ? _bind$4 : _prefix_len;
  const _bind_buf = entries.buf;
  const _bind_start = _bind$5 + entries.start | 0;
  const _bind_end = _bind$4 + entries.start | 0;
  const _bind$6 = _bind_end - _bind_start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$6) {
      const _foreach_element = _bind_buf[_bind_start + _ | 0];
      const _key = _foreach_element._0;
      const _value = _foreach_element._1;
      _M0MPC111sorted__map9SortedMap3setGiiE(map, _key, _value);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return map;
}
function _M0MPC111sorted__map9SortedMap9SortedMapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(entries) {
  const _bind = _M0FPC111sorted__map28sorted__map__ordered__prefixGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(entries);
  const _prefix_len = _bind.length;
  const _ascending = _bind.ascending;
  const _bind$2 = entries.end - entries.start | 0;
  const _bind$3 = _prefix_len < 0 ? 0 : _prefix_len > _bind$2 ? _bind$2 : _prefix_len;
  const prefix = new _M0TPB9ArrayViewGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(entries.buf, entries.start, _bind$3 + entries.start | 0);
  const map = new _M0TPC111sorted__map9SortedMapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_M0FPC111sorted__map27sorted__map__build__orderedGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(prefix, 0, _prefix_len, _ascending), _prefix_len);
  const _bind$4 = entries.end - entries.start | 0;
  const _bind$5 = _prefix_len < 0 ? 0 : _prefix_len > _bind$4 ? _bind$4 : _prefix_len;
  const _bind_buf = entries.buf;
  const _bind_start = _bind$5 + entries.start | 0;
  const _bind_end = _bind$4 + entries.start | 0;
  const _bind$6 = _bind_end - _bind_start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$6) {
      const _foreach_element = _bind_buf[_bind_start + _ | 0];
      const _key = _foreach_element._0;
      const _value = _foreach_element._1;
      _M0MPC111sorted__map9SortedMap3setGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(map, _key, _value);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return map;
}
function _M0FPC111sorted__map24replace__root__with__minGiiE(root, node) {
  const l = node.left;
  const r = node.right;
  if (l === undefined) {
    root.key = node.key;
    root.value = node.value;
    return r;
  } else {
    const _Some = l;
    const _ln = _Some;
    node.left = _M0FPC111sorted__map24replace__root__with__minGiiE(root, _ln);
    return _M0FPC111sorted__map7balanceGiiE(node);
  }
}
function _M0FPC111sorted__map24replace__root__with__minGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root, node) {
  const l = node.left;
  const r = node.right;
  if (l === undefined) {
    root.key = node.key;
    root.value = node.value;
    return r;
  } else {
    const _Some = l;
    const _ln = _Some;
    node.left = _M0FPC111sorted__map24replace__root__with__minGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root, _ln);
    return _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(node);
  }
}
function _M0FPC111sorted__map12delete__nodeGiiE(root, key) {
  if (key === root.key) {
    const l = root.left;
    const r = root.right;
    let n;
    _L: {
      _L$2: {
        if (l === undefined) {
          if (r === undefined) {
            break _L$2;
          } else {
            n = r;
          }
        } else {
          if (r === undefined) {
            break _L$2;
          } else {
            const _Some = r;
            const _nr = _Some;
            root.right = _M0FPC111sorted__map24replace__root__with__minGiiE(root, _nr);
            n = _M0FPC111sorted__map7balanceGiiE(root);
          }
        }
        break _L;
      }
      n = l;
    }
    return { _0: n, _1: true };
  } else {
    if (key < root.key) {
      const _bind = root.left;
      if (_bind === undefined) {
        return { _0: root, _1: false };
      } else {
        const _Some = _bind;
        const _l = _Some;
        const _bind$2 = _M0FPC111sorted__map12delete__nodeGiiE(_l, key);
        const _nl = _bind$2._0;
        const _deleted = _bind$2._1;
        root.left = _nl;
        return { _0: _M0FPC111sorted__map7balanceGiiE(root), _1: _deleted };
      }
    } else {
      const _bind = root.right;
      if (_bind === undefined) {
        return { _0: root, _1: false };
      } else {
        const _Some = _bind;
        const _r = _Some;
        const _bind$2 = _M0FPC111sorted__map12delete__nodeGiiE(_r, key);
        const _nr = _bind$2._0;
        const _deleted = _bind$2._1;
        root.right = _nr;
        return { _0: _M0FPC111sorted__map7balanceGiiE(root), _1: _deleted };
      }
    }
  }
}
function _M0FPC111sorted__map12delete__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root, key) {
  if (key === root.key) {
    const l = root.left;
    const r = root.right;
    let n;
    _L: {
      _L$2: {
        if (l === undefined) {
          if (r === undefined) {
            break _L$2;
          } else {
            n = r;
          }
        } else {
          if (r === undefined) {
            break _L$2;
          } else {
            const _Some = r;
            const _nr = _Some;
            root.right = _M0FPC111sorted__map24replace__root__with__minGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root, _nr);
            n = _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root);
          }
        }
        break _L;
      }
      n = l;
    }
    return { _0: n, _1: true };
  } else {
    if (key < root.key) {
      const _bind = root.left;
      if (_bind === undefined) {
        return { _0: root, _1: false };
      } else {
        const _Some = _bind;
        const _l = _Some;
        const _bind$2 = _M0FPC111sorted__map12delete__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_l, key);
        const _nl = _bind$2._0;
        const _deleted = _bind$2._1;
        root.left = _nl;
        return { _0: _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root), _1: _deleted };
      }
    } else {
      const _bind = root.right;
      if (_bind === undefined) {
        return { _0: root, _1: false };
      } else {
        const _Some = _bind;
        const _r = _Some;
        const _bind$2 = _M0FPC111sorted__map12delete__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_r, key);
        const _nr = _bind$2._0;
        const _deleted = _bind$2._1;
        root.right = _nr;
        return { _0: _M0FPC111sorted__map7balanceGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(root), _1: _deleted };
      }
    }
  }
}
function _M0MPC111sorted__map9SortedMap6removeGiiE(self, key) {
  const _bind = self.root;
  if (_bind === undefined) {
    return;
  } else {
    const _Some = _bind;
    const _old_root = _Some;
    const _bind$2 = _M0FPC111sorted__map12delete__nodeGiiE(_old_root, key);
    const _new_root = _bind$2._0;
    const _deleted = _bind$2._1;
    if (_M0IP016_24default__implPB2Eq10not__equalGORPC111sorted__map4NodeGiiEE(self.root, _new_root)) {
      self.root = _new_root;
    }
    if (_deleted) {
      self.size = self.size - 1 | 0;
      return;
    } else {
      return;
    }
  }
}
function _M0MPC111sorted__map9SortedMap6removeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key) {
  const _bind = self.root;
  if (_bind === undefined) {
    return;
  } else {
    const _Some = _bind;
    const _old_root = _Some;
    const _bind$2 = _M0FPC111sorted__map12delete__nodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_old_root, key);
    const _new_root = _bind$2._0;
    const _deleted = _bind$2._1;
    if (_M0IP016_24default__implPB2Eq10not__equalGORPC111sorted__map4NodeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(self.root, _new_root)) {
      self.root = _new_root;
    }
    if (_deleted) {
      self.size = self.size - 1 | 0;
      return;
    } else {
      return;
    }
  }
}
function _M0MPC111sorted__map9SortedMap3getGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key) {
  let _tmp = self.root;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return undefined;
    } else {
      const _Some = x;
      const _node = _Some;
      const cmp = $compare_int(key, _node.key);
      if (cmp === 0) {
        return _node.value;
      } else {
        if (cmp > 0) {
          _tmp = _node.right;
          continue;
        } else {
          _tmp = _node.left;
          continue;
        }
      }
    }
  }
}
function _M0MPC111sorted__map9SortedMap13get__or__initGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, init) {
  const _bind = _M0MPC111sorted__map9SortedMap3getGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key);
  if (_bind === undefined) {
    const v = init();
    _M0MPC111sorted__map9SortedMap3setGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(self, key, v);
    return v;
  } else {
    const _Some = _bind;
    const _v = _Some;
    return _v;
  }
}
function _M0IP48Kleinrat10atlaspatch3src5atlas10LayoutDiffPC14json6ToJson8to__json(_x_1174) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "retained", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1174.retained));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "added", _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(_x_1174.added));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "removed", _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(_x_1174.removed));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "moved", _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(_x_1174.moved));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "resized", _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(_x_1174.resized));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas6SpritePC14json8FromJson10from__json(_x_1151, _x_1152) {
  let _de_w_1155 = undefined;
  let _de_id_1154 = undefined;
  let _de_h_1153 = undefined;
  if (_x_1151.$tag === 6) {
    const _Object = _x_1151;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "id");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "id";
      const _bind$2 = _M0IPC16string6StringPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1152, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_id_1154 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "w");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "w";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1152, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_w_1155 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "h");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "h";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1152, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_h_1153 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1152, "Expected object to deserialize Sprite"));
  }
  const _bind = _de_w_1155;
  let _de_w_1155$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1152, "Missing field w"));
  } else {
    const _Some = _bind;
    _de_w_1155$2 = _Some;
  }
  const _bind$2 = _de_id_1154;
  let _de_id_1154$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1152, "Missing field id"));
  } else {
    const _Some = _bind$2;
    _de_id_1154$2 = _Some;
  }
  const _bind$3 = _de_h_1153;
  let _de_h_1153$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1152, "Missing field h"));
  } else {
    const _Some = _bind$3;
    _de_h_1153$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6SpriteRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas6Sprite(_de_id_1154$2, _de_w_1155$2, _de_h_1153$2));
}
function _M0IP48Kleinrat10atlaspatch3src5atlas10PackReportPC14json6ToJson8to__json(_x_1148) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "layout", _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json6ToJson8to__json(_x_1148.layout));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "stable_pages", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1148.stable_pages));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "page_lower_bound", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1148.page_lower_bound));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "anchor_moves", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1148.anchor_moves));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "moved_area", _M0IPC15int645Int64PC14json6ToJson8to__json(_x_1148.moved_area));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "optimal", _M0IPC14bool4BoolPC14json6ToJson8to__json(_x_1148.optimal));
  const _p = _x_1148.proof;
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "proof", new _M0DTPC14json4Json6String(_p));
  const _p$2 = _x_1148.strategy;
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "strategy", new _M0DTPC14json4Json6String(_p$2));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "trials", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1148.trials));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "search_nodes", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1148.search_nodes));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "node_limit_hit", _M0IPC14bool4BoolPC14json6ToJson8to__json(_x_1148.node_limit_hit));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "region_limit_hit", _M0IPC14bool4BoolPC14json6ToJson8to__json(_x_1148.region_limit_hit));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "cover_nodes", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1148.cover_nodes));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "cover_limit_hit", _M0IPC14bool4BoolPC14json6ToJson8to__json(_x_1148.cover_limit_hit));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas13LayoutVariantPC14json6ToJson8to__json(_x_1145) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  const _p = _x_1145.strategy;
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "strategy", new _M0DTPC14json4Json6String(_p));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "layout", _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json6ToJson8to__json(_x_1145.layout));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "anchor_moves", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1145.anchor_moves));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "moved_area", _M0IPC15int645Int64PC14json6ToJson8to__json(_x_1145.moved_area));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas10UploadPlanPC14json6ToJson8to__json(_x_1142) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "regions", _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE(_x_1142.regions));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "dirty_regions", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1142.dirty_regions));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "bytes", _M0IPC15int645Int64PC14json6ToJson8to__json(_x_1142.bytes));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "full_bytes", _M0IPC15int645Int64PC14json6ToJson8to__json(_x_1142.full_bytes));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas9PlacementPC14json6ToJson8to__json(_x_1139) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  const _p = _x_1139.id;
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "id", new _M0DTPC14json4Json6String(_p));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "page", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1139.page));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "x", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1139.x));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "y", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1139.y));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "w", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1139.w));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "h", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1139.h));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas9PlacementPC14json8FromJson10from__json(_x_1104, _x_1105) {
  let _de_y_1111 = undefined;
  let _de_x_1110 = undefined;
  let _de_w_1109 = undefined;
  let _de_page_1108 = undefined;
  let _de_id_1107 = undefined;
  let _de_h_1106 = undefined;
  if (_x_1104.$tag === 6) {
    const _Object = _x_1104;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "id");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "id";
      const _bind$2 = _M0IPC16string6StringPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1105, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_id_1107 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "page");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "page";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1105, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_page_1108 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "x");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "x";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1105, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_x_1110 = _tmp;
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "y");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "y";
      const _bind$5 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1105, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_y_1111 = _tmp;
    }
    const _bind$5 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "w");
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const __v = _Some;
      const _p = "w";
      const _bind$6 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1105, _p));
      let _tmp;
      if (_bind$6.$tag === 1) {
        const _ok = _bind$6;
        _tmp = _ok._0;
      } else {
        return _bind$6;
      }
      _de_w_1109 = _tmp;
    }
    const _bind$6 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "h");
    if (_bind$6 === undefined) {
    } else {
      const _Some = _bind$6;
      const __v = _Some;
      const _p = "h";
      const _bind$7 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1105, _p));
      let _tmp;
      if (_bind$7.$tag === 1) {
        const _ok = _bind$7;
        _tmp = _ok._0;
      } else {
        return _bind$7;
      }
      _de_h_1106 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Expected object to deserialize Placement"));
  }
  const _bind = _de_y_1111;
  let _de_y_1111$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Missing field y"));
  } else {
    const _Some = _bind;
    _de_y_1111$2 = _Some;
  }
  const _bind$2 = _de_x_1110;
  let _de_x_1110$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Missing field x"));
  } else {
    const _Some = _bind$2;
    _de_x_1110$2 = _Some;
  }
  const _bind$3 = _de_w_1109;
  let _de_w_1109$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Missing field w"));
  } else {
    const _Some = _bind$3;
    _de_w_1109$2 = _Some;
  }
  const _bind$4 = _de_page_1108;
  let _de_page_1108$2;
  if (_bind$4 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Missing field page"));
  } else {
    const _Some = _bind$4;
    _de_page_1108$2 = _Some;
  }
  const _bind$5 = _de_id_1107;
  let _de_id_1107$2;
  if (_bind$5 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Missing field id"));
  } else {
    const _Some = _bind$5;
    _de_id_1107$2 = _Some;
  }
  const _bind$6 = _de_h_1106;
  let _de_h_1106$2;
  if (_bind$6 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1105, "Missing field h"));
  } else {
    const _Some = _bind$6;
    _de_h_1106$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas9PlacementRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(_de_id_1107$2, _de_page_1108$2, _de_x_1110$2, _de_y_1111$2, _de_w_1109$2, _de_h_1106$2));
}
function _M0IP48Kleinrat10atlaspatch3src5atlas7TileRunPC14json8FromJson10from__json(_x_1084, _x_1085) {
  let _de_start_1088 = undefined;
  let _de_row_1087 = undefined;
  let _de_end_1086 = undefined;
  if (_x_1084.$tag === 6) {
    const _Object = _x_1084;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "row");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "row";
      const _bind$2 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1085, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_row_1087 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "start");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "start";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1085, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_start_1088 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "end");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "end";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1085, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_end_1086 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1085, "Expected object to deserialize TileRun"));
  }
  const _bind = _de_start_1088;
  let _de_start_1088$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1085, "Missing field start"));
  } else {
    const _Some = _bind;
    _de_start_1088$2 = _Some;
  }
  const _bind$2 = _de_row_1087;
  let _de_row_1087$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1085, "Missing field row"));
  } else {
    const _Some = _bind$2;
    _de_row_1087$2 = _Some;
  }
  const _bind$3 = _de_end_1086;
  let _de_end_1086$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1085, "Missing field end"));
  } else {
    const _Some = _bind$3;
    _de_end_1086$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas7TileRunRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas7TileRun(_de_row_1087$2, _de_start_1088$2, _de_end_1086$2));
}
function _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json6ToJson8to__json(_x_1081) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "width", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1081.width));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "height", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1081.height));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "pages", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1081.pages));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "placements", _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(_x_1081.placements));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(_x_1056, _x_1057) {
  let _de_width_1061 = undefined;
  let _de_placements_1060 = undefined;
  let _de_pages_1059 = undefined;
  let _de_height_1058 = undefined;
  if (_x_1056.$tag === 6) {
    const _Object = _x_1056;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "width");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "width";
      const _bind$2 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1057, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_width_1061 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "height");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "height";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1057, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_height_1058 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "pages");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "pages";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1057, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_pages_1059 = _tmp;
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "placements");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "placements";
      const _bind$5 = _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(__v, new _M0DTPC14json13DecodeContext3Key(_x_1057, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_placements_1060 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1057, "Expected object to deserialize Layout"));
  }
  const _bind = _de_width_1061;
  let _de_width_1061$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1057, "Missing field width"));
  } else {
    const _Some = _bind;
    _de_width_1061$2 = _Some;
  }
  const _bind$2 = _de_placements_1060;
  let _de_placements_1060$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1057, "Missing field placements"));
  } else {
    const _Some = _bind$2;
    _de_placements_1060$2 = _Some;
  }
  const _bind$3 = _de_pages_1059;
  let _de_pages_1059$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1057, "Missing field pages"));
  } else {
    const _Some = _bind$3;
    _de_pages_1059$2 = _Some;
  }
  const _bind$4 = _de_height_1058;
  let _de_height_1058$2;
  if (_bind$4 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1057, "Missing field height"));
  } else {
    const _Some = _bind$4;
    _de_height_1058$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas6LayoutRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(_de_width_1061$2, _de_height_1058$2, _de_pages_1059$2, _de_placements_1060$2));
}
function _M0IP48Kleinrat10atlaspatch3src5atlas15UpdateCandidatePC14json8FromJson10from__json(_x_1026, _x_1027) {
  let _de_transfer_bytes_1032 = undefined;
  let _de_pages_1031 = undefined;
  let _de_moved_area_1030 = undefined;
  let _de_id_1029 = undefined;
  let _de_anchor_moves_1028 = undefined;
  if (_x_1026.$tag === 6) {
    const _Object = _x_1026;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "id");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "id";
      const _bind$2 = _M0IPC16string6StringPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1027, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_id_1029 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "pages");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "pages";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1027, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_pages_1031 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "anchor_moves");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "anchor_moves";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1027, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_anchor_moves_1028 = _tmp;
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "moved_area");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "moved_area";
      const _bind$5 = _M0IPC15int645Int64PC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1027, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_moved_area_1030 = _tmp;
    }
    const _bind$5 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "transfer_bytes");
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const __v = _Some;
      const _p = "transfer_bytes";
      const _bind$6 = _M0IPC15int645Int64PC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_1027, _p));
      let _tmp;
      if (_bind$6.$tag === 1) {
        const _ok = _bind$6;
        _tmp = _ok._0;
      } else {
        return _bind$6;
      }
      _de_transfer_bytes_1032 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1027, "Expected object to deserialize UpdateCandidate"));
  }
  const _bind = _de_transfer_bytes_1032;
  let _de_transfer_bytes_1032$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1027, "Missing field transfer_bytes"));
  } else {
    const _Some = _bind;
    _de_transfer_bytes_1032$2 = _Some;
  }
  const _bind$2 = _de_pages_1031;
  let _de_pages_1031$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1027, "Missing field pages"));
  } else {
    const _Some = _bind$2;
    _de_pages_1031$2 = _Some;
  }
  const _bind$3 = _de_moved_area_1030;
  let _de_moved_area_1030$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1027, "Missing field moved_area"));
  } else {
    const _Some = _bind$3;
    _de_moved_area_1030$2 = _Some;
  }
  const _bind$4 = _de_id_1029;
  let _de_id_1029$2;
  if (_bind$4 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1027, "Missing field id"));
  } else {
    const _Some = _bind$4;
    _de_id_1029$2 = _Some;
  }
  const _bind$5 = _de_anchor_moves_1028;
  let _de_anchor_moves_1028$2;
  if (_bind$5 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_1027, "Missing field anchor_moves"));
  } else {
    const _Some = _bind$5;
    _de_anchor_moves_1028$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas15UpdateCandidate(_de_id_1029$2, _de_pages_1031$2, _de_anchor_moves_1028$2, _de_moved_area_1030$2, _de_transfer_bytes_1032$2));
}
function _M0IP48Kleinrat10atlaspatch3src5atlas11PatchRegionPC14json6ToJson8to__json(_x_1023) {
  const _bind = [];
  const $36$map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "x", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1023.x));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "y", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1023.y));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "w", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1023.w));
  _M0MPB3Map3setGsRPC14json4JsonE($36$map, "h", _M0IPC13int3IntPC14json6ToJson8to__json(_x_1023.h));
  return new _M0DTPC14json4Json6Object($36$map);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas5fresh(w, h) {
  return new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE([new _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(0, 0, w, h)], 1);
}
function _M0MP48Kleinrat10atlaspatch3src5atlas4Rect8contains(self, r) {
  return self.x <= r.x && (self.y <= r.y && ((r.x + r.w | 0) <= (self.x + self.w | 0) && (r.y + r.h | 0) <= (self.y + self.h | 0)));
}
function _M0MP48Kleinrat10atlaspatch3src5atlas4Rect10intersects(self, r) {
  return self.x < (r.x + r.w | 0) && (r.x < (self.x + self.w | 0) && (self.y < (r.y + r.h | 0) && r.y < (self.y + self.h | 0)));
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7reserveN4emitS6120(_env, i, piece) {
  const kept = _env._1;
  const free = _env._0;
  const _bind = free.len;
  const _bind$2 = free.buf;
  let _tmp = 0;
  while (true) {
    const j = _tmp;
    if (j < _bind) {
      const other = _bind$2[j];
      if (i !== j && _M0MP48Kleinrat10atlaspatch3src5atlas4Rect8contains(other, piece)) {
        return undefined;
      }
      _tmp = j + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(kept, piece);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7reserve(free, used) {
  const kept = _M0MPC15array5Array13Array_2einnerGRP48Kleinrat10atlaspatch3src5atlas4RectE(free.len + 3 | 0);
  const _env = { _0: free, _1: kept };
  const ux = used.x + used.w | 0;
  const uy = used.y + used.h | 0;
  const _bind = free.len;
  const _bind$2 = free.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const r = _bind$2[i];
      _L: {
        if (!_M0MP48Kleinrat10atlaspatch3src5atlas4Rect10intersects(r, used)) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(kept, r);
          break _L;
        }
        const right = r.x + r.w | 0;
        const bottom = r.y + r.h | 0;
        if (r.x < used.x) {
          _M0FP48Kleinrat10atlaspatch3src5atlas7reserveN4emitS6120(_env, i, new _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(r.x, r.y, used.x - r.x | 0, r.h));
        }
        if (ux < right) {
          _M0FP48Kleinrat10atlaspatch3src5atlas7reserveN4emitS6120(_env, i, new _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(ux, r.y, right - ux | 0, r.h));
        }
        if (r.y < used.y) {
          _M0FP48Kleinrat10atlaspatch3src5atlas7reserveN4emitS6120(_env, i, new _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(r.x, r.y, r.w, used.y - r.y | 0));
        }
        if (uy < bottom) {
          _M0FP48Kleinrat10atlaspatch3src5atlas7reserveN4emitS6120(_env, i, new _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(r.x, uy, r.w, bottom - uy | 0));
        }
        break _L;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return kept;
}
function _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(self) {
  return new _M0TP48Kleinrat10atlaspatch3src5atlas4Rect(self.x, self.y, self.w, self.h);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas13place_2einner(pages, first_open, s, w, h, top_left) {
  let best_page = pages.len;
  let bx = 0;
  let by = 0;
  let best_short = 65536;
  let best_long = 65536;
  const _bind = pages.len;
  let _tmp = first_open;
  while (true) {
    const page = _tmp;
    if (page < _bind) {
      if (page < 0 || page >= pages.len) {
        $panic();
      }
      const _bind$2 = pages.buf[page];
      const _bind$3 = _bind$2.len;
      const _bind$4 = _bind$2.buf;
      let _tmp$2 = 0;
      while (true) {
        const _ = _tmp$2;
        if (_ < _bind$3) {
          const r = _bind$4[_];
          _L: {
            if (r.w < s.w || r.h < s.h) {
              break _L;
            }
            const dw = r.w - s.w | 0;
            const dh = r.h - s.h | 0;
            const short = top_left ? 0 : dw > dh ? dh : dw;
            const long = top_left ? 0 : dw > dh ? dw : dh;
            if (short < best_short || short === best_short && (long < best_long || long === best_long && (page < best_page || page === best_page && (r.y < by || r.y === by && r.x < bx)))) {
              best_page = page;
              bx = r.x;
              by = r.y;
              best_short = short;
              best_long = long;
            }
            break _L;
          }
          _tmp$2 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      if (best_short === 0 && best_long === 0) {
        break;
      }
      _tmp = page + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (best_page === pages.len) {
    _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(pages, _M0FP48Kleinrat10atlaspatch3src5atlas5fresh(w, h));
  }
  const result = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(s.id, best_page, bx, by, s.w, s.h);
  const _bind$2 = best_page;
  const _bind$3 = best_page;
  if (_bind$3 < 0 || _bind$3 >= pages.len) {
    $panic();
  }
  const _bind$4 = _M0FP48Kleinrat10atlaspatch3src5atlas7reserve(pages.buf[_bind$3], _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(result));
  if (_bind$2 < 0 || _bind$2 >= pages.len) {
    $panic();
  }
  pages.buf[_bind$2] = _bind$4;
  return result;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, ordered, anchors, released, page_limit, top_left) {
  const pages = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE([], 0);
  const out = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _bind = [];
  const pinned = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind, 0, 0), undefined);
  const _bind$2 = anchors.len;
  const _bind$3 = anchors.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const p = _bind$3[_];
      _L: {
        if (_M0MPB3Map8containsGsbE(released, p.id)) {
          break _L;
        }
        if (p.page >= page_limit) {
          return undefined;
        }
        while (true) {
          if (pages.len <= p.page) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(pages, _M0FP48Kleinrat10atlaspatch3src5atlas5fresh(w, h));
            continue;
          } else {
            break;
          }
        }
        const _bind$4 = p.page;
        const _bind$5 = p.page;
        if (_bind$5 < 0 || _bind$5 >= pages.len) {
          $panic();
        }
        const _bind$6 = _M0FP48Kleinrat10atlaspatch3src5atlas7reserve(pages.buf[_bind$5], _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(p));
        if (_bind$4 < 0 || _bind$4 >= pages.len) {
          $panic();
        }
        pages.buf[_bind$4] = _bind$6;
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(out, p);
        _M0MPB3Map3setGsbE(pinned, p.id, true);
        break _L;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let first_open = 0;
  const _bind$4 = ordered.len;
  const _bind$5 = ordered.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$4) {
      const s = _bind$5[_];
      _L: {
        if (_M0MPB3Map8containsGsbE(pinned, s.id)) {
          break _L;
        }
        while (true) {
          let _tmp$3;
          if (first_open < pages.len) {
            const _bind$6 = first_open;
            if (_bind$6 < 0 || _bind$6 >= pages.len) {
              $panic();
            }
            const _p = pages.buf[_bind$6];
            _tmp$3 = _p.len === 0;
          } else {
            _tmp$3 = false;
          }
          if (_tmp$3) {
            first_open = first_open + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const p = _M0FP48Kleinrat10atlaspatch3src5atlas13place_2einner(pages, first_open, s, w, h, top_left);
        if (p.page >= page_limit) {
          return undefined;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(out, p);
        break _L;
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(out, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(w, h, pages.len, out);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12small__reuseN5visitS6208(_env, i, used, cost, gain) {
  const saved = _env._8;
  const order = _env._7;
  const changed = _env._6;
  const after = _env._5;
  const budget = _env._4;
  const best = _env._3;
  const before = _env._2;
  const n = _env._1;
  const moves = _env._0;
  if (i === n) {
    if (BigInt.asIntN(64, gain) > BigInt.asIntN(64, saved.val) || BigInt.asUintN(64, gain) === BigInt.asUintN(64, saved.val) && cost < moves.val) {
      saved.val = gain;
      moves.val = cost;
      best.val = _M0MPC15array5Array4copyGiE(order);
    }
    return undefined;
  }
  if (i < 0 || i >= changed.len) {
    $panic();
  }
  const item = changed.buf[i];
  const _bind = changed.len;
  const _bind$2 = changed.buf;
  let _tmp = 0;
  while (true) {
    const j = _tmp;
    if (j < _bind) {
      const slot = _bind$2[j];
      _L: {
        const flag = 1 << j;
        if ((used & flag) !== 0 || (slot.w !== item.w || slot.h !== item.h)) {
          break _L;
        }
        const next_cost = i === j ? cost : cost + 1 | 0;
        if (next_cost <= budget) {
          const area = _M0MPB3Map2atGssE(before, slot.id) === _M0MPB3Map2atGssE(after, item.id) ? BigInt.asUintN(64, BigInt(Math.imul(item.w, item.h) | 0)) : 0n;
          if (i < 0 || i >= order.len) {
            $panic();
          }
          order.buf[i] = j;
          _M0FP48Kleinrat10atlaspatch3src5atlas12small__reuseN5visitS6208(_env, i + 1 | 0, used | flag, next_cost, BigInt.asUintN(64, gain + area));
        }
        break _L;
      }
      _tmp = j + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12small__reuse(changed, before, after, budget) {
  const n = changed.len;
  const order = _M0MPC15array5Array4makeGiE(n, 0);
  const best = new _M0TPB8MutLocalGRPB5ArrayGiEE(new _M0TPB5ArrayGiE([], 0));
  const saved = new _M0TPB8MutLocalGlE(0n);
  const moves = new _M0TPB8MutLocalGiE(0);
  const _env = { _0: moves, _1: n, _2: before, _3: best, _4: budget, _5: after, _6: changed, _7: order, _8: saved };
  _M0FP48Kleinrat10atlaspatch3src5atlas12small__reuseN5visitS6208(_env, 0, 0, 0, 0n);
  if (BigInt.asUintN(64, saved.val) === BigInt.asUintN(64, 0n)) {
    return new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  }
  const result = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _bind = best.val;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind$2) {
      const j = _bind$3[i];
      if (i !== j) {
        if (j < 0 || j >= changed.len) {
          $panic();
        }
        const _bind$4 = changed.buf[j];
        if (i < 0 || i >= changed.len) {
          $panic();
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(result, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(changed.buf[i].id, _bind$4.page, _bind$4.x, _bind$4.y, _bind$4.w, _bind$4.h));
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return result;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5offerS6251(_env, name, selected) {
  const target = _env._2;
  const budget = _env._1;
  const emit = _env._0;
  const _bind = [];
  const swaps = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind, 0, 0), undefined);
  const _bind$2 = selected.len;
  const _bind$3 = selected.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const cycle = _bind$3[_];
      if (cycle.len > (budget - swaps.size | 0)) {
        return undefined;
      }
      const _bind$4 = cycle.len;
      const _bind$5 = cycle.buf;
      let _tmp$2 = 0;
      while (true) {
        const _$2 = _tmp$2;
        if (_$2 < _bind$4) {
          const item = _bind$5[_$2];
          _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(swaps, item.id, item);
          _tmp$2 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p = target.placements;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp$2 = 0;
  while (true) {
    const _p$5 = _tmp$2;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0MPC16option6Option10unwrap__orGlE(_M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(swaps, _p$6.id), _p$6);
      _p$2.buf[_p$5] = _p$7;
      _tmp$2 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const placements = _p$2;
  emit(name, new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(target.width, target.height, target.pages, placements));
}
function _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5closeS6252(path, start, count) {
  if (count <= 0) {
    return new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  } else {
    const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(count);
    let _tmp = 0;
    while (true) {
      const _p$2 = _tmp;
      if (_p$2 < count) {
        const _p$3 = start + ((_p$2 + 1 | 0) % count | 0) | 0;
        if (_p$3 < 0 || _p$3 >= path.len) {
          $panic();
        }
        const _p$4 = path.buf[_p$3];
        const _p$5 = start + _p$2 | 0;
        if (_p$5 < 0 || _p$5 >= path.len) {
          $panic();
        }
        const _p$6 = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(path.buf[_p$5].id, _p$4.page, _p$4.x, _p$4.y, _p$4.w, _p$4.h);
        _p.buf[_p$2] = _p$6;
        _tmp = _p$2 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return _p;
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN7combineS6253(_env, with_cycles) {
  const budget = _env._3;
  const _env$2 = _env._2;
  const chains = _env._1;
  const cycles = _env._0;
  let left = budget;
  const groups = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([], 0);
  if (with_cycles) {
    const _bind = cycles.len;
    const _bind$2 = cycles.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind) {
        const cycle = _bind$2[_];
        if (cycle.len <= left) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(groups, cycle);
          left = left - cycle.len | 0;
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  const start = groups.len;
  const _bind = chains.len;
  const _bind$2 = chains.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const path = _bind$2[_];
      if (left < 2) {
        break;
      }
      const _p = path.len;
      const _p$2 = left;
      const take = _p > _p$2 ? _p$2 : _p;
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(groups, _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5closeS6252(path, 0, take));
      left = left - take | 0;
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (groups.len > start && groups.len > 1) {
    _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5offerS6251(_env$2, with_cycles ? "chain_mixed" : "chain_many", groups);
    return;
  } else {
    return;
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slots(target, pins, before, after, budget, emit) {
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _p$2 = pins.len;
  const _p$3 = pins.buf;
  let changed;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0MPB3Map3getGssE(before, _p$5.id);
      let _tmp$2;
      if (_p$6 === undefined) {
        _tmp$2 = false;
      } else {
        const _p$7 = _p$6;
        const _p$8 = _p$7;
        const _p$9 = _M0MPB3Map3getGssE(after, _p$5.id);
        if (_p$9 === undefined) {
          _tmp$2 = false;
        } else {
          const _p$10 = _p$9;
          const _p$11 = _p$10;
          _tmp$2 = !(_p$8 === "") && (!(_p$11 === "") && !(_p$8 === _p$11));
        }
      }
      if (_tmp$2) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      changed = _p;
      break;
    }
  }
  if (changed.len < 2) {
    return undefined;
  }
  const _bind = [];
  const groups = _M0MPB3Map3MapGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(new _M0TPB9ArrayViewGUUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(_bind, 0, 0), undefined);
  const _bind$2 = _M0MPC15array5Array3revGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(changed);
  const _bind$3 = _bind$2.len;
  const _bind$4 = _bind$2.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$3) {
      const p = _bind$4[_];
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_M0MPB3Map13get__or__initGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(groups, { _0: p.w, _1: p.h, _2: _M0MPB3Map2atGssE(before, p.id) }, () => new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0)), p);
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$5 = [];
  const next = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind$5, 0, 0), undefined);
  const _bind$6 = [];
  const incoming = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$6, 0, 0), undefined);
  const _bind$7 = changed.len;
  const _bind$8 = changed.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$7) {
      const p = _bind$8[_];
      const _bind$9 = _M0MPB3Map3getGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(groups, { _0: p.w, _1: p.h, _2: _M0MPB3Map2atGssE(after, p.id) });
      if (_bind$9 === undefined) {
      } else {
        const _Some = _bind$9;
        const _slots = _Some;
        const _bind$10 = _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_slots);
        if (_bind$10 === undefined) {
        } else {
          const _Some$2 = _bind$10;
          const _q = _Some$2;
          _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(next, p.id, _q);
          _M0MPB3Map3setGsbE(incoming, _q.id, true);
        }
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$9 = [];
  const seen = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$9, 0, 0), undefined);
  const chains = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([], 0);
  const _bind$10 = changed.len;
  const _bind$11 = changed.buf;
  let _tmp$4 = 0;
  while (true) {
    const _ = _tmp$4;
    if (_ < _bind$10) {
      const head = _bind$11[_];
      _L: {
        if (_M0MPB3Map8containsGsbE(incoming, head.id) || !_M0MPB3Map8containsGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(next, head.id)) {
          break _L;
        }
        const path = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([head], 1);
        let cur = head;
        _M0MPB3Map3setGsbE(seen, head.id, true);
        while (true) {
          const _bind$12 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(next, cur.id);
          if (_bind$12 === undefined) {
            break;
          } else {
            const _Some = _bind$12;
            const _slot = _Some;
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(path, _slot);
            _M0MPB3Map3setGsbE(seen, _slot.id, true);
            cur = _slot;
            continue;
          }
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(chains, path);
        break _L;
      }
      _tmp$4 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const cycles = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([], 0);
  const _bind$12 = changed.len;
  const _bind$13 = changed.buf;
  let _tmp$5 = 0;
  while (true) {
    const _ = _tmp$5;
    if (_ < _bind$12) {
      const start = _bind$13[_];
      _L: {
        if (_M0MPB3Map8containsGsbE(seen, start.id)) {
          break _L;
        }
        const path = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
        let cur = start;
        while (true) {
          if (!_M0MPB3Map8containsGsbE(seen, cur.id)) {
            _M0MPB3Map3setGsbE(seen, cur.id, true);
            const _bind$14 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(next, cur.id);
            if (_bind$14 === undefined) {
              break;
            } else {
              const _Some = _bind$14;
              const _slot = _Some;
              _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(path, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(cur.id, _slot.page, _slot.x, _slot.y, _slot.w, _slot.h));
              cur = _slot;
              if (cur.id === start.id) {
                if (path.len <= budget) {
                  _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(cycles, path);
                }
                break;
              }
            }
            continue;
          } else {
            break;
          }
        }
        break _L;
      }
      _tmp$5 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (next.size === 0) {
    return undefined;
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(cycles, (a, b) => {
    if (0 >= b.len) {
      $panic();
    }
    const _tmp$6 = b.buf[0].w;
    if (0 >= b.len) {
      $panic();
    }
    const _tmp$7 = Math.imul(_tmp$6, b.buf[0].h) | 0;
    if (0 >= a.len) {
      $panic();
    }
    const _tmp$8 = a.buf[0].w;
    if (0 >= a.len) {
      $panic();
    }
    const delta = _tmp$7 - (Math.imul(_tmp$8, a.buf[0].h) | 0) | 0;
    if (delta !== 0) {
      return delta;
    } else {
      if (a.len !== b.len) {
        return a.len - b.len | 0;
      } else {
        if (0 >= a.len) {
          $panic();
        }
        const _tmp$9 = a.buf[0].id;
        if (0 >= b.len) {
          $panic();
        }
        return _M0MPC16string6String16lexical__compare(_tmp$9, b.buf[0].id);
      }
    }
  });
  const _env = { _0: emit, _1: budget, _2: target };
  const _p$4 = cycles.len;
  const n = 3 > _p$4 ? _p$4 : 3;
  const _bind$14 = 1 << n;
  let _tmp$6 = 1;
  while (true) {
    const mask = _tmp$6;
    if (mask < _bind$14) {
      const subset = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([], 0);
      let _tmp$7 = 0;
      while (true) {
        const i = _tmp$7;
        if (i < n) {
          if ((mask & 1 << i) !== 0) {
            if (i < 0 || i >= cycles.len) {
              $panic();
            }
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(subset, cycles.buf[i]);
          }
          _tmp$7 = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const label = mask === 1 ? "exchange" : `exchange${_M0MPC13int3Int18to__string_2einner(mask, 10)}`;
      _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5offerS6251(_env, label, subset);
      _tmp$6 = mask + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (cycles.len > n) {
    const selected = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([], 0);
    let remaining = budget;
    const _bind$15 = cycles.len;
    const _bind$16 = cycles.buf;
    let _tmp$7 = 0;
    while (true) {
      const _ = _tmp$7;
      if (_ < _bind$15) {
        const cycle = _bind$16[_];
        if (cycle.len <= remaining) {
          remaining = remaining - cycle.len | 0;
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(selected, cycle);
        }
        _tmp$7 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5offerS6251(_env, "exchange_many", selected);
  }
  if (changed.len <= 6 && budget < changed.len) {
    const partial = _M0FP48Kleinrat10atlaspatch3src5atlas12small__reuse(changed, before, after, budget);
    if (!(partial.len === 0)) {
      _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5offerS6251(_env, "partial", new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([partial], 1));
    }
  }
  if (chains.len === 0) {
    return undefined;
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(chains, (a, b) => {
    if (0 >= b.len) {
      $panic();
    }
    const _tmp$7 = b.buf[0].w;
    if (0 >= b.len) {
      $panic();
    }
    const _tmp$8 = Math.imul(_tmp$7, b.buf[0].h) | 0;
    if (0 >= a.len) {
      $panic();
    }
    const _tmp$9 = a.buf[0].w;
    if (0 >= a.len) {
      $panic();
    }
    const d = _tmp$8 - (Math.imul(_tmp$9, a.buf[0].h) | 0) | 0;
    if (d !== 0) {
      return d;
    } else {
      if (a.len !== b.len) {
        return b.len - a.len | 0;
      } else {
        if (0 >= a.len) {
          $panic();
        }
        const _tmp$10 = a.buf[0].id;
        if (0 >= b.len) {
          $panic();
        }
        return _M0MPC16string6String16lexical__compare(_tmp$10, b.buf[0].id);
      }
    }
  });
  let serial = 0;
  const _p$5 = chains.len;
  const _bind$15 = 3 > _p$5 ? _p$5 : 3;
  let _tmp$7 = 0;
  while (true) {
    const i = _tmp$7;
    if (i < _bind$15) {
      if (i < 0 || i >= chains.len) {
        $panic();
      }
      const path = chains.buf[i];
      const length = path.len;
      const take = length > budget ? budget : length;
      const sizes = take > 3 ? new _M0TPB5ArrayGiE([2, 3, take], 3) : take === 3 ? new _M0TPB5ArrayGiE([2, 3], 2) : new _M0TPB5ArrayGiE([2], 1);
      const _bind$16 = sizes.len;
      const _bind$17 = sizes.buf;
      let _tmp$8 = 0;
      while (true) {
        const _ = _tmp$8;
        if (_ < _bind$16) {
          const count = _bind$17[_];
          const last = length - count | 0;
          const offsets = last === 0 ? new _M0TPB5ArrayGiE([0], 1) : last === 2 ? new _M0TPB5ArrayGiE([0, 1, 2], 3) : new _M0TPB5ArrayGiE([0, last], 2);
          const _bind$18 = offsets.len;
          const _bind$19 = offsets.buf;
          let _tmp$9 = 0;
          while (true) {
            const _$2 = _tmp$9;
            if (_$2 < _bind$18) {
              const start = _bind$19[_$2];
              serial = serial + 1 | 0;
              _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5offerS6251(_env, `chain${_M0MPC13int3Int18to__string_2einner(serial, 10)}`, new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([_M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN5closeS6252(path, start, count)], 1));
              _tmp$9 = _$2 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$8 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp$7 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _env$2 = { _0: cycles, _1: chains, _2: _env, _3: budget };
  if (chains.len > 1) {
    _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN7combineS6253(_env$2, false);
  }
  if (!(cycles.len === 0)) {
    _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slotsN7combineS6253(_env$2, true);
    return;
  } else {
    return;
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas17sprites__by__area(sprites) {
  const ordered = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(sprites);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(ordered, (a, b) => {
    const delta = (Math.imul(b.w, b.h) | 0) - (Math.imul(a.w, a.h) | 0) | 0;
    return delta === 0 ? _M0MPC16string6String16lexical__compare(a.id, b.id) : delta;
  });
  return ordered;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas19sprites__by__height(sprites) {
  const ordered = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(sprites);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(ordered, (a, b) => a.h !== b.h ? b.h - a.h | 0 : a.w !== b.w ? b.w - a.w | 0 : _M0MPC16string6String16lexical__compare(a.id, b.id));
  return ordered;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12has__overlap(rects) {
  if (rects.len <= 16) {
    const _bind = rects.len;
    const _bind$2 = rects.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind) {
        const r = _bind$2[i];
        let _tmp$2 = 0;
        while (true) {
          const j = _tmp$2;
          if (j < i) {
            if (j < 0 || j >= rects.len) {
              $panic();
            }
            if (_M0MP48Kleinrat10atlaspatch3src5atlas4Rect10intersects(r, rects.buf[j])) {
              return true;
            }
            _tmp$2 = j + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return false;
  }
  const endings = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(rects);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(endings, (a, b) => (a.x + a.w | 0) - (b.x + b.w | 0) | 0);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(rects, (a, b) => a.x - b.x | 0);
  const _bind = [];
  const active = _M0MPC111sorted__map9SortedMap9SortedMapGiiE(new _M0TPB9ArrayViewGUiiEE(_bind, 0, 0));
  let expired = 0;
  const _bind$2 = rects.len;
  const _bind$3 = rects.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const r = _bind$3[_];
      while (true) {
        let _tmp$2;
        if (expired < endings.len) {
          const _bind$4 = expired;
          if (_bind$4 < 0 || _bind$4 >= endings.len) {
            $panic();
          }
          const _tmp$3 = endings.buf[_bind$4].x;
          const _bind$5 = expired;
          if (_bind$5 < 0 || _bind$5 >= endings.len) {
            $panic();
          }
          _tmp$2 = (_tmp$3 + endings.buf[_bind$5].w | 0) <= r.x;
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          const _bind$4 = expired;
          if (_bind$4 < 0 || _bind$4 >= endings.len) {
            $panic();
          }
          _M0MPC111sorted__map9SortedMap6removeGiiE(active, endings.buf[_bind$4].y);
          expired = expired + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$4 = _M0MPC111sorted__map9SortedMap8last__leGiiE(active, r.y);
      if (_bind$4 === undefined) {
      } else {
        const _Some = _bind$4;
        const _x = _Some;
        const _bottom = _x._1;
        if (_bottom > r.y) {
          return true;
        }
      }
      const _bind$5 = _M0MPC111sorted__map9SortedMap9first__geGiiE(active, r.y);
      if (_bind$5 === undefined) {
      } else {
        const _Some = _bind$5;
        const _x = _Some;
        const _top = _x._0;
        if (_top < (r.y + r.h | 0)) {
          return true;
        }
      }
      _M0MPC111sorted__map9SortedMap3setGiiE(active, r.y, r.y + r.h | 0);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(plan) {
  if (plan.width <= 0 || (plan.height <= 0 || (plan.width > 16384 || plan.height > 16384))) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6452;
  }
  if (plan.pages < 0 || plan.pages > 65536) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6453;
  }
  const _bind = [];
  const seen = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind, 0, 0), undefined);
  const _bind$2 = [];
  const groups = _M0MPB3Map3MapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(new _M0TPB9ArrayViewGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEEE(_bind$2, 0, 0), undefined);
  const _bind$3 = plan.placements;
  const _bind$4 = _bind$3.len;
  const _bind$5 = _bind$3.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$4) {
      const p = _bind$5[_];
      if (p.id === "" || _M0MPB3Map8containsGsbE(seen, p.id)) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6454;
      }
      if (p.w <= 0 || (p.h <= 0 || (p.x < 0 || (p.y < 0 || (p.w > plan.width || (p.h > plan.height || (p.x > (plan.width - p.w | 0) || (p.y > (plan.height - p.h | 0) || (p.page < 0 || p.page >= plan.pages))))))))) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6455;
      }
      _M0MPB3Map3setGsbE(seen, p.id, true);
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_M0MPB3Map13get__or__initGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(groups, p.page, () => new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE([], 0)), _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(p));
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _it = _M0MPB3Map5iter2GiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(groups);
  while (true) {
    const _bind$6 = _M0MPB5Iter24nextGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE(_it);
    if (_bind$6 === undefined) {
      break;
    } else {
      const _Some = _bind$6;
      const _x = _Some;
      const _rects = _x._1;
      if (_M0FP48Kleinrat10atlaspatch3src5atlas12has__overlap(_rects)) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layoutN6constrS6456;
      }
      continue;
    }
  }
  return new _M0DTPB6ResultGusE2Ok(undefined);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN9identicalS6474(a, b) {
  const _bind = a.len;
  const _bind$2 = a.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const p = _bind$2[i];
      if (i < 0 || i >= b.len) {
        $panic();
      }
      const _p = b.buf[i];
      if (!(p.page === _p.page && (p.x === _p.x && p.y === _p.y))) {
        return false;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return true;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einner(before, target, before_keys, target_keys, extra_moves) {
  if (extra_moves < 0) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN6constrS6475;
  }
  if (before.width !== target.width || before.height !== target.height) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN6constrS6476;
  }
  let _bind_buf = [before, target];
  let _bind_len = 2;
  const _bind = _bind_len;
  const _bind$2 = _bind_buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const plan = _bind$2[_];
      const _bind$3 = _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(plan);
      if (_bind$3.$tag === 0) {
        const _Err = _bind$3;
        const _message = _Err._0;
        return new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE3Err(_message);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$3 = [];
  const old = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind$3, 0, 0), undefined);
  const _bind$4 = before.placements;
  const _bind$5 = _bind$4.len;
  const _bind$6 = _bind$4.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$5) {
      const p = _bind$6[_];
      _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(old, p.id, p);
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$7 = [];
  const fixed = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$7, 0, 0), undefined);
  const pins = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const pending = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
  const _bind$8 = target.placements;
  const _bind$9 = _bind$8.len;
  const _bind$10 = _bind$8.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$9) {
      const p = _bind$10[_];
      _L: {
        _L$2: {
          const _bind$11 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(old, p.id);
          if (_bind$11 === undefined) {
            break _L$2;
          } else {
            const _Some = _bind$11;
            const _q = _Some;
            if (p.w === _q.w) {
              if (p.h === _q.h) {
                if (p.page === _q.page && (p.x === _q.x && p.y === _q.y)) {
                  _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(pins, p);
                  _M0MPB3Map3setGsbE(fixed, p.id, true);
                } else {
                  break _L$2;
                }
              } else {
                break _L$2;
              }
            } else {
              break _L$2;
            }
          }
          break _L;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(pending, new _M0TP48Kleinrat10atlaspatch3src5atlas6Sprite(p.id, p.w, p.h));
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(pins, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  const by_area = _M0FP48Kleinrat10atlaspatch3src5atlas17sprites__by__area(pending);
  const by_height = _M0FP48Kleinrat10atlaspatch3src5atlas19sprites__by__height(pending);
  const results = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantE([], 0);
  const sorted = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(target.placements);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(sorted, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  const add = (label, trial) => {
    if (trial === undefined) {
      return;
    } else {
      const _Some = trial;
      const _layout = _Some;
      const items = _layout.placements;
      let _tmp$4;
      if (_layout.pages === target.pages && _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN9identicalS6474(items, sorted)) {
        _tmp$4 = true;
      } else {
        let _tmp$5;
        let _p;
        _L: {
          _L$2: {
            const _p$2 = results.len;
            const _p$3 = results.buf;
            let _tmp$6 = 0;
            while (true) {
              const _p$4 = _tmp$6;
              if (_p$4 < _p$2) {
                const _p$5 = _p$3[_p$4];
                if (_p$5.layout.pages === _layout.pages && _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einnerN9identicalS6474(items, _p$5.layout.placements)) {
                  _p = true;
                  break _L$2;
                }
                _tmp$6 = _p$4 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$5 = false;
            break _L;
          }
          _tmp$5 = _p;
        }
        _tmp$4 = _tmp$5;
      }
      if (_tmp$4) {
        return undefined;
      }
      let moves = 0;
      let area = 0n;
      const _bind$11 = items.len;
      const _bind$12 = items.buf;
      let _tmp$5 = 0;
      while (true) {
        const _ = _tmp$5;
        if (_ < _bind$11) {
          const p = _bind$12[_];
          const _bind$13 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(old, p.id);
          if (_bind$13 === undefined) {
          } else {
            const _Some$2 = _bind$13;
            const _q = _Some$2;
            if (p.w === _q.w) {
              if (p.h === _q.h) {
                if (!(p.page === _q.page && (p.x === _q.x && p.y === _q.y))) {
                  moves = moves + 1 | 0;
                  area = BigInt.asUintN(64, area + BigInt.asUintN(64, BigInt(Math.imul(p.w, p.h) | 0)));
                }
              }
            }
          }
          _tmp$5 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(results, new _M0TP48Kleinrat10atlaspatch3src5atlas13LayoutVariant(label, _layout, moves, area));
      return;
    }
  };
  if (extra_moves >= 2 && pins.len >= 2) {
    _M0FP48Kleinrat10atlaspatch3src5atlas15exchange__slots(new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(target.width, target.height, target.pages, sorted), pins, before_keys, target_keys, extra_moves, add);
  }
  if (pending.len === 0) {
    return new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE2Ok(results);
  }
  const w = before.width;
  const h = before.height;
  const _p = target.pages + 1 | 0;
  const limit = 65536 > _p ? _p : 65536;
  if (!(before_keys.size === 0) && !(target_keys.size === 0)) {
    const _p$2 = before.placements;
    const _p$3 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
    const _p$4 = _p$2.len;
    const _p$5 = _p$2.buf;
    let free;
    let _tmp$4 = 0;
    while (true) {
      const _p$6 = _tmp$4;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        if (_p$7.page < target.pages && !_M0MPB3Map8containsGsbE(fixed, _p$7.id)) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$3, _p$7);
        }
        _tmp$4 = _p$6 + 1 | 0;
        continue;
      } else {
        free = _p$3;
        break;
      }
    }
    _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(free, (a, b) => a.page !== b.page ? b.page - a.page | 0 : a.y !== b.y ? b.y - a.y | 0 : b.x - a.x | 0);
    const _bind$11 = [];
    const groups = _M0MPB3Map3MapGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(new _M0TPB9ArrayViewGUUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(_bind$11, 0, 0), undefined);
    const _bind$12 = free.len;
    const _bind$13 = free.buf;
    let _tmp$5 = 0;
    while (true) {
      const _ = _tmp$5;
      if (_ < _bind$12) {
        const p = _bind$13[_];
        const _bind$14 = _M0MPB3Map3getGssE(before_keys, p.id);
        if (_bind$14 === undefined) {
        } else {
          const _Some = _bind$14;
          const _key = _Some;
          if (!(_key === "")) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_M0MPB3Map13get__or__initGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(groups, { _0: p.w, _1: p.h, _2: _key }, () => new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0)), p);
          }
        }
        _tmp$5 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const matches = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(pins);
    const _bind$14 = by_area.len;
    const _bind$15 = by_area.buf;
    let _tmp$6 = 0;
    while (true) {
      const _ = _tmp$6;
      if (_ < _bind$14) {
        const s = _bind$15[_];
        const _bind$16 = _M0MPB3Map3getGssE(target_keys, s.id);
        if (_bind$16 === undefined) {
        } else {
          const _Some = _bind$16;
          const _key = _Some;
          const _bind$17 = _M0MPB3Map3getGUiisERPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(groups, { _0: s.w, _1: s.h, _2: _key });
          if (_bind$17 === undefined) {
          } else {
            const _Some$2 = _bind$17;
            const _slots = _Some$2;
            const _bind$18 = _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_slots);
            if (_bind$18 === undefined) {
            } else {
              const _Some$3 = _bind$18;
              const _p$6 = _Some$3;
              _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(matches, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(s.id, _p$6.page, _p$6.x, _p$6.y, _p$6.w, _p$6.h));
            }
          }
        }
        _tmp$6 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    if (matches.len > pins.len) {
      const _bind$16 = [];
      add("content", _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, by_area, matches, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$16, 0, 0), undefined), limit, false));
      if (matches.len < target.placements.len) {
        const _bind$17 = [];
        add("content_height", _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, by_height, matches, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$17, 0, 0), undefined), limit, true));
      }
    }
  }
  const _bind$11 = [];
  add("area", _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, by_area, pins, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$11, 0, 0), undefined), limit, false));
  const _bind$12 = [];
  add("height", _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, by_height, pins, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$12, 0, 0), undefined), limit, true));
  const _bind$13 = [];
  add("area_first", _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, by_area, pins, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$13, 0, 0), undefined), limit, true));
  const _bind$14 = [];
  add("height_fit", _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, by_height, pins, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$14, 0, 0), undefined), limit, false));
  return new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEsE2Ok(results);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(a, b) {
  const _p = a.x;
  const _p$2 = b.x;
  const x = _p > _p$2 ? _p$2 : _p;
  const _p$3 = a.y;
  const _p$4 = b.y;
  const y = _p$3 > _p$4 ? _p$4 : _p$3;
  const _p$5 = a.x + a.w | 0;
  const _p$6 = b.x + b.w | 0;
  const _tmp = (_p$5 > _p$6 ? _p$5 : _p$6) - x | 0;
  const _p$7 = a.y + a.h | 0;
  const _p$8 = b.y + b.h | 0;
  return new _M0TP48Kleinrat10atlaspatch3src5atlas11PatchRegion(x, y, _tmp, (_p$7 > _p$8 ? _p$7 : _p$8) - y | 0);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas14small__uploads(rects, limit, overhead) {
  const size = 1 << rects.len;
  if (0 >= rects.len) {
    $panic();
  }
  const bounds = _M0MPC15array5Array4makeGlE(size, rects.buf[0]);
  const _bind = rects.len;
  const _bind$2 = rects.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const r = _bind$2[i];
      const bit = 1 << i;
      if (bit < 0 || bit >= bounds.len) {
        $panic();
      }
      bounds.buf[bit] = r;
      let _tmp$2 = 1;
      while (true) {
        const mask = _tmp$2;
        if (mask < bit) {
          const _bind$3 = bit + mask | 0;
          if (mask < 0 || mask >= bounds.len) {
            $panic();
          }
          const _bind$4 = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(bounds.buf[mask], r);
          if (_bind$3 < 0 || _bind$3 >= bounds.len) {
            $panic();
          }
          bounds.buf[_bind$3] = _bind$4;
          _tmp$2 = mask + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(bounds.len);
  const _p$2 = bounds.len;
  const _p$3 = bounds.buf;
  let _tmp$2 = 0;
  while (true) {
    const _p$4 = _tmp$2;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(_p$5.w, _p$5.h) | 0)) * 4n);
      _p.buf[_p$4] = _p$6;
      _tmp$2 = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const bytes = _p;
  const price = _M0MPC15array5Array4makeGlE(size, 0n);
  const _p$4 = limit + 1 | 0;
  let pick;
  if (_p$4 <= 0) {
    pick = new _M0TPB5ArrayGRPB5ArrayGiEE([], 0);
  } else {
    const _p$5 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p$4);
    let _tmp$3 = 0;
    while (true) {
      const _p$6 = _tmp$3;
      if (_p$6 < _p$4) {
        const _p$7 = _M0MPC15array5Array4makeGiE(size, 0);
        _p$5.buf[_p$6] = _p$7;
        _tmp$3 = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    pick = _p$5;
  }
  let _tmp$3 = 1;
  while (true) {
    const mask = _tmp$3;
    if (mask < size) {
      if (mask < 0 || mask >= bytes.len) {
        $panic();
      }
      const _bind$3 = BigInt.asUintN(64, bytes.buf[mask] + overhead);
      if (mask < 0 || mask >= price.len) {
        $panic();
      }
      price.buf[mask] = _bind$3;
      if (1 >= pick.len) {
        $panic();
      }
      const _bind$4 = pick.buf[1];
      if (mask < 0 || mask >= _bind$4.len) {
        $panic();
      }
      _bind$4.buf[mask] = mask;
      _tmp$3 = mask + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$3 = limit + 1 | 0;
  let _tmp$4 = 2;
  while (true) {
    const calls = _tmp$4;
    if (calls < _bind$3) {
      let _tmp$5 = size - 1 | 0;
      while (true) {
        const mask = _tmp$5;
        if (mask > 0) {
          if (calls < 0 || calls >= pick.len) {
            $panic();
          }
          const _bind$4 = pick.buf[calls];
          const _bind$5 = calls - 1 | 0;
          if (_bind$5 < 0 || _bind$5 >= pick.len) {
            $panic();
          }
          const _bind$6 = pick.buf[_bind$5];
          if (mask < 0 || mask >= _bind$6.len) {
            $panic();
          }
          const _bind$7 = _bind$6.buf[mask];
          if (mask < 0 || mask >= _bind$4.len) {
            $panic();
          }
          _bind$4.buf[mask] = _bind$7;
          const others = mask & (mask - 1 | 0);
          let rest = others;
          while (true) {
            if (rest > 0) {
              const group = mask - rest | 0;
              if (group < 0 || group >= bytes.len) {
                $panic();
              }
              const _tmp$6 = BigInt.asUintN(64, bytes.buf[group] + overhead);
              const _bind$8 = rest;
              if (_bind$8 < 0 || _bind$8 >= price.len) {
                $panic();
              }
              const cost = BigInt.asUintN(64, _tmp$6 + price.buf[_bind$8]);
              if (mask < 0 || mask >= price.len) {
                $panic();
              }
              if (BigInt.asIntN(64, cost) < BigInt.asIntN(64, price.buf[mask])) {
                if (mask < 0 || mask >= price.len) {
                  $panic();
                }
                price.buf[mask] = cost;
                if (calls < 0 || calls >= pick.len) {
                  $panic();
                }
                const _bind$9 = pick.buf[calls];
                if (mask < 0 || mask >= _bind$9.len) {
                  $panic();
                }
                _bind$9.buf[mask] = group;
              }
              rest = rest - 1 & others;
              continue;
            } else {
              break;
            }
          }
          _tmp$5 = mask - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp$4 = calls + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const regions = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0);
  let mask = size - 1 | 0;
  let calls = limit;
  while (true) {
    if (mask > 0) {
      const _bind$4 = calls;
      if (_bind$4 < 0 || _bind$4 >= pick.len) {
        $panic();
      }
      const _bind$5 = pick.buf[_bind$4];
      const _bind$6 = mask;
      if (_bind$6 < 0 || _bind$6 >= _bind$5.len) {
        $panic();
      }
      const group = _bind$5.buf[_bind$6];
      if (group < 0 || group >= bounds.len) {
        $panic();
      }
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(regions, bounds.buf[group]);
      mask = mask - group | 0;
      calls = calls - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return regions;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas14split__uploads(rects, max_calls, overhead) {
  const n = rects.len;
  const m = 96 > n ? n : 96;
  const limit = m > max_calls ? max_calls : m;
  let groups;
  if (m <= 0) {
    groups = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0);
  } else {
    const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(m);
    let _tmp = 0;
    while (true) {
      const _p$2 = _tmp;
      if (_p$2 < m) {
        const _p$3 = (Math.imul(_p$2, n / m | 0) | 0) + ((Math.imul(_p$2, n % m | 0) | 0) / m | 0) | 0;
        const _p$4 = (Math.imul(_p$2 + 1 | 0, n / m | 0) | 0) + ((Math.imul(_p$2 + 1 | 0, n % m | 0) | 0) / m | 0) | 0;
        if (_p$3 < 0 || _p$3 >= rects.len) {
          $panic();
        }
        let _p$5 = rects.buf[_p$3];
        const _p$6 = _p$3 + 1 | 0;
        let _tmp$2 = _p$6;
        while (true) {
          const _p$7 = _tmp$2;
          if (_p$7 < _p$4) {
            const _tmp$3 = _p$5;
            if (_p$7 < 0 || _p$7 >= rects.len) {
              $panic();
            }
            _p$5 = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(_tmp$3, rects.buf[_p$7]);
            _tmp$2 = _p$7 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _p$7 = _p$5;
        _p.buf[_p$2] = _p$7;
        _tmp = _p$2 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    groups = _p;
  }
  let costs;
  if (m <= 0) {
    costs = new _M0TPB5ArrayGRPB5ArrayGlEE([], 0);
  } else {
    const _p = _M0MPC15array5Array20unsafe__make__uninitGlE(m);
    let _tmp = 0;
    while (true) {
      const _p$2 = _tmp;
      if (_p$2 < m) {
        const _p$3 = _M0MPC15array5Array4makeGlE(_p$2 + 1 | 0, 0n);
        if (_p$2 < 0 || _p$2 >= groups.len) {
          $panic();
        }
        let _p$4 = groups.buf[_p$2];
        let _tmp$2 = _p$2;
        while (true) {
          const _p$5 = _tmp$2;
          if (_p$5 >= 0) {
            const _tmp$3 = _p$4;
            if (_p$5 < 0 || _p$5 >= groups.len) {
              $panic();
            }
            _p$4 = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(_tmp$3, groups.buf[_p$5]);
            const _p$6 = _p$4;
            const _p$7 = BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(_p$6.w, _p$6.h) | 0)) * 4n) + overhead);
            if (_p$5 < 0 || _p$5 >= _p$3.len) {
              $panic();
            }
            _p$3.buf[_p$5] = _p$7;
            _tmp$2 = _p$5 - 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _p$5 = _p$3;
        _p.buf[_p$2] = _p$5;
        _tmp = _p$2 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    costs = _p;
  }
  const _p = m + 1 | 0;
  let price;
  if (_p <= 0) {
    price = new _M0TPB5ArrayGlE([], 0);
  } else {
    const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p);
    let _tmp = 0;
    while (true) {
      const _p$3 = _tmp;
      if (_p$3 < _p) {
        let _p$4;
        if (_p$3 === 0) {
          _p$4 = 0n;
        } else {
          const _p$5 = _p$3 - 1 | 0;
          if (_p$5 < 0 || _p$5 >= costs.len) {
            $panic();
          }
          const _p$6 = costs.buf[_p$5];
          if (0 >= _p$6.len) {
            $panic();
          }
          _p$4 = _p$6.buf[0];
        }
        _p$2.buf[_p$3] = _p$4;
        _tmp = _p$3 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    price = _p$2;
  }
  const _p$2 = limit + 1 | 0;
  let prev;
  if (_p$2 <= 0) {
    prev = new _M0TPB5ArrayGRPB5ArrayGiEE([], 0);
  } else {
    const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p$2);
    let _tmp = 0;
    while (true) {
      const _p$4 = _tmp;
      if (_p$4 < _p$2) {
        const _p$5 = _M0MPC15array5Array4makeGiE(m + 1 | 0, 0);
        _p$3.buf[_p$4] = _p$5;
        _tmp = _p$4 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    prev = _p$3;
  }
  let used = 1;
  const _bind = limit + 1 | 0;
  let _tmp = 2;
  while (true) {
    const calls = _tmp;
    if (calls < _bind) {
      let changed = false;
      let _tmp$2 = m;
      while (true) {
        const end = _tmp$2;
        if (end >= 1) {
          if (calls < 0 || calls >= prev.len) {
            $panic();
          }
          const _bind$2 = prev.buf[calls];
          const _bind$3 = calls - 1 | 0;
          if (_bind$3 < 0 || _bind$3 >= prev.len) {
            $panic();
          }
          const _bind$4 = prev.buf[_bind$3];
          if (end < 0 || end >= _bind$4.len) {
            $panic();
          }
          const _bind$5 = _bind$4.buf[end];
          if (end < 0 || end >= _bind$2.len) {
            $panic();
          }
          _bind$2.buf[end] = _bind$5;
          let _tmp$3 = 1;
          while (true) {
            const first = _tmp$3;
            if (first < end) {
              if (first < 0 || first >= price.len) {
                $panic();
              }
              const _tmp$4 = price.buf[first];
              const _bind$6 = end - 1 | 0;
              if (_bind$6 < 0 || _bind$6 >= costs.len) {
                $panic();
              }
              const _bind$7 = costs.buf[_bind$6];
              if (first < 0 || first >= _bind$7.len) {
                $panic();
              }
              const cost = BigInt.asUintN(64, _tmp$4 + _bind$7.buf[first]);
              if (end < 0 || end >= price.len) {
                $panic();
              }
              if (BigInt.asIntN(64, cost) < BigInt.asIntN(64, price.buf[end])) {
                if (end < 0 || end >= price.len) {
                  $panic();
                }
                price.buf[end] = cost;
                if (calls < 0 || calls >= prev.len) {
                  $panic();
                }
                const _bind$8 = prev.buf[calls];
                if (end < 0 || end >= _bind$8.len) {
                  $panic();
                }
                _bind$8.buf[end] = first;
                changed = true;
              }
              _tmp$3 = first + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$2 = end - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      if (!changed) {
        break;
      }
      used = calls;
      _tmp = calls + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const regions = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0);
  let end = m;
  let calls = used;
  while (true) {
    if (end > 0) {
      const _bind$2 = calls;
      if (_bind$2 < 0 || _bind$2 >= prev.len) {
        $panic();
      }
      const _bind$3 = prev.buf[_bind$2];
      const _bind$4 = end;
      if (_bind$4 < 0 || _bind$4 >= _bind$3.len) {
        $panic();
      }
      const first = _bind$3.buf[_bind$4];
      if (first < 0 || first >= groups.len) {
        $panic();
      }
      let box = groups.buf[first];
      const _bind$5 = first + 1 | 0;
      const _bind$6 = end;
      let _tmp$2 = _bind$5;
      while (true) {
        const j = _tmp$2;
        if (j < _bind$6) {
          const _tmp$3 = box;
          if (j < 0 || j >= groups.len) {
            $panic();
          }
          box = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(_tmp$3, groups.buf[j]);
          _tmp$2 = j + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(regions, box);
      end = first;
      calls = calls - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (m < 0 || m >= price.len) {
    $panic();
  }
  const _tmp$2 = price.buf[m];
  const _p$3 = regions.len;
  let _tmp$3;
  if (_p$3 <= 0) {
    _tmp$3 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0);
  } else {
    const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p$3);
    let _tmp$4 = 0;
    while (true) {
      const _p$5 = _tmp$4;
      if (_p$5 < _p$3) {
        const _p$6 = (regions.len - 1 | 0) - _p$5 | 0;
        if (_p$6 < 0 || _p$6 >= regions.len) {
          $panic();
        }
        const _p$7 = regions.buf[_p$6];
        _p$4.buf[_p$5] = _p$7;
        _tmp$4 = _p$5 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _tmp$3 = _p$4;
  }
  return { _0: _tmp$2, _1: _tmp$3 };
}
function _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regions(width, height, tile, runs) {
  if (width < 1 || (width > 16384 || (height < 1 || height > 16384))) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6695;
  }
  if (tile < 1) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6696;
  }
  const cols = 1 + ((width - 1 | 0) / tile | 0) | 0;
  const rows = 1 + ((height - 1 | 0) / tile | 0) | 0;
  const _bind = runs.len;
  const _bind$2 = runs.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const run = _bind$2[i];
      if (run.row < 0 || (run.row >= rows || (run.start < 0 || (run.start >= run.end || run.end > cols)))) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6697;
      }
      if (i > 0) {
        const _bind$3 = i - 1 | 0;
        if (_bind$3 < 0 || _bind$3 >= runs.len) {
          $panic();
        }
        const previous = runs.buf[_bind$3];
        if (run.row < previous.row || run.row === previous.row && run.start < previous.end) {
          return _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regionsN6constrS6698;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const regions = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0);
  const _bind$3 = [];
  const latest = _M0MPB3Map3MapGiiE(new _M0TPB9ArrayViewGUiiEE(_bind$3, 0, 0), undefined);
  let i = 0;
  while (true) {
    if (i < runs.len) {
      const _bind$4 = i;
      if (_bind$4 < 0 || _bind$4 >= runs.len) {
        $panic();
      }
      const first = runs.buf[_bind$4];
      let end_column = first.end;
      i = i + 1 | 0;
      while (true) {
        let _tmp$2;
        if (i < runs.len) {
          let _tmp$3;
          const _bind$5 = i;
          if (_bind$5 < 0 || _bind$5 >= runs.len) {
            $panic();
          }
          if (runs.buf[_bind$5].row === first.row) {
            const _bind$6 = i;
            if (_bind$6 < 0 || _bind$6 >= runs.len) {
              $panic();
            }
            _tmp$3 = runs.buf[_bind$6].start === end_column;
          } else {
            _tmp$3 = false;
          }
          _tmp$2 = _tmp$3;
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          const _bind$5 = i;
          if (_bind$5 < 0 || _bind$5 >= runs.len) {
            $panic();
          }
          end_column = runs.buf[_bind$5].end;
          i = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const x = Math.imul(first.start, tile) | 0;
      const y = Math.imul(first.row, tile) | 0;
      const _p = Math.imul(end_column, tile) | 0;
      const w = (width > _p ? _p : width) - x | 0;
      const _p$2 = Math.imul(first.row + 1 | 0, tile) | 0;
      const bottom = height > _p$2 ? _p$2 : height;
      const _bind$5 = _M0MPB3Map3getGiiE(latest, first.start);
      if (_bind$5 === undefined) {
      } else {
        const _Some = _bind$5;
        const _index = _Some;
        if (_index < 0 || _index >= regions.len) {
          $panic();
        }
        const last = regions.buf[_index];
        if ((last.y + last.h | 0) === y && last.w === w) {
          const _bind$6 = new _M0TP48Kleinrat10atlaspatch3src5atlas11PatchRegion(last.x, last.y, last.w, bottom - last.y | 0);
          if (_index < 0 || _index >= regions.len) {
            $panic();
          }
          regions.buf[_index] = _bind$6;
          continue;
        }
      }
      _M0MPB3Map3setGiiE(latest, first.start, regions.len);
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(regions, new _M0TP48Kleinrat10atlaspatch3src5atlas11PatchRegion(x, y, w, bottom - y | 0));
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEsE2Ok(regions);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas21plan__uploads_2einner(width, height, tile, runs, call_cost, max_calls) {
  if (call_cost < 0 || max_calls < 1) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas21plan__uploads_2einnerN6constrS6733;
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regions(width, height, tile, runs);
  let rects;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    rects = _Ok._0;
  } else {
    const _Err = _bind;
    const _e = _Err._0;
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE3Err(_e);
  }
  const n = rects.len;
  const full_bytes = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(width, height) | 0)) * 4n);
  if (n === 0) {
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0), 0, 0n, full_bytes));
  }
  const overhead = BigInt.asUintN(64, BigInt(call_cost));
  if (call_cost === 0 && n <= max_calls) {
    let bytes = 0n;
    const _bind$2 = rects.len;
    const _bind$3 = rects.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const r = _bind$3[_];
        bytes = BigInt.asUintN(64, bytes + BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(r.w, r.h) | 0)) * 4n));
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(rects, n, bytes, full_bytes));
  }
  if (max_calls === 1 || n === 1) {
    if (0 >= rects.len) {
      $panic();
    }
    let bound = rects.buf[0];
    const _bind$2 = rects.len;
    const _bind$3 = rects.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const r = _bind$3[_];
        bound = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(bound, r);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _tmp$2 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([bound], 1);
    const _p = bound;
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(_tmp$2, n, BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(_p.w, _p.h) | 0)) * 4n), full_bytes));
  }
  if (n <= 9) {
    let count = 0;
    const _bind$2 = runs.len;
    const _bind$3 = runs.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const run = _bind$3[_];
        count = count + (run.end - run.start | 0) | 0;
        if (count > 9) {
          break;
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    let units;
    if (count <= 9 && count > n) {
      const cells = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionE([], 0);
      const _bind$4 = runs.len;
      const _bind$5 = runs.buf;
      let _tmp$2 = 0;
      while (true) {
        const _ = _tmp$2;
        if (_ < _bind$4) {
          const run = _bind$5[_];
          const y = Math.imul(run.row, tile) | 0;
          const _bind$6 = run.start;
          const _bind$7 = run.end;
          let _tmp$3 = _bind$6;
          while (true) {
            const col = _tmp$3;
            if (col < _bind$7) {
              const x = Math.imul(col, tile) | 0;
              const _p = width - x | 0;
              const _tmp$4 = tile > _p ? _p : tile;
              const _p$2 = height - y | 0;
              _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(cells, new _M0TP48Kleinrat10atlaspatch3src5atlas11PatchRegion(x, y, _tmp$4, tile > _p$2 ? _p$2 : tile));
              _tmp$3 = col + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$2 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      units = cells;
    } else {
      units = rects;
    }
    const regions = _M0FP48Kleinrat10atlaspatch3src5atlas14small__uploads(units, n > max_calls ? max_calls : n, overhead);
    let bytes = 0n;
    const _bind$4 = regions.len;
    const _bind$5 = regions.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$4) {
        const r = _bind$5[_];
        bytes = BigInt.asUintN(64, bytes + BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(r.w, r.h) | 0)) * 4n));
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(regions, n, bytes, full_bytes));
  }
  const costs = _M0MPC15array5Array4makeGlE(n + 1 | 0, 0n);
  const calls = _M0MPC15array5Array4makeGiE(n + 1 | 0, 0);
  const prev = _M0MPC15array5Array4makeGiE(n + 1 | 0, 0);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < n) {
      if (i < 0 || i >= rects.len) {
        $panic();
      }
      let group = rects.buf[i];
      let j = i;
      while (true) {
        if (j >= 0 && (i - j | 0) < 32) {
          const _bind$2 = j;
          if (_bind$2 < 0 || _bind$2 >= rects.len) {
            $panic();
          }
          group = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(rects.buf[_bind$2], group);
          const _bind$3 = j;
          if (_bind$3 < 0 || _bind$3 >= costs.len) {
            $panic();
          }
          const _tmp$2 = costs.buf[_bind$3];
          const _p = group;
          const price = BigInt.asUintN(64, BigInt.asUintN(64, _tmp$2 + BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(_p.w, _p.h) | 0)) * 4n)) + overhead);
          let _tmp$3;
          if (j === i) {
            _tmp$3 = true;
          } else {
            let _tmp$4;
            const _bind$4 = i + 1 | 0;
            if (_bind$4 < 0 || _bind$4 >= costs.len) {
              $panic();
            }
            if (BigInt.asIntN(64, price) < BigInt.asIntN(64, costs.buf[_bind$4])) {
              _tmp$4 = true;
            } else {
              let _tmp$5;
              const _bind$5 = i + 1 | 0;
              if (_bind$5 < 0 || _bind$5 >= costs.len) {
                $panic();
              }
              if (BigInt.asUintN(64, price) === BigInt.asUintN(64, costs.buf[_bind$5])) {
                const _bind$6 = j;
                if (_bind$6 < 0 || _bind$6 >= calls.len) {
                  $panic();
                }
                const _tmp$6 = calls.buf[_bind$6] + 1 | 0;
                const _bind$7 = i + 1 | 0;
                if (_bind$7 < 0 || _bind$7 >= calls.len) {
                  $panic();
                }
                _tmp$5 = _tmp$6 < calls.buf[_bind$7];
              } else {
                _tmp$5 = false;
              }
              _tmp$4 = _tmp$5;
            }
            _tmp$3 = _tmp$4;
          }
          if (_tmp$3) {
            const _bind$4 = i + 1 | 0;
            if (_bind$4 < 0 || _bind$4 >= costs.len) {
              $panic();
            }
            costs.buf[_bind$4] = price;
            const _bind$5 = i + 1 | 0;
            const _bind$6 = j;
            if (_bind$6 < 0 || _bind$6 >= calls.len) {
              $panic();
            }
            const _bind$7 = calls.buf[_bind$6] + 1 | 0;
            if (_bind$5 < 0 || _bind$5 >= calls.len) {
              $panic();
            }
            calls.buf[_bind$5] = _bind$7;
            const _bind$8 = i + 1 | 0;
            const _bind$9 = j;
            if (_bind$8 < 0 || _bind$8 >= prev.len) {
              $panic();
            }
            prev.buf[_bind$8] = _bind$9;
          }
          j = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$2 = _M0FP48Kleinrat10atlaspatch3src5atlas14split__uploads(rects, max_calls, overhead);
  const _row_cost = _bind$2._0;
  const _rows = _bind$2._1;
  let cost;
  let regions;
  _L: {
    if (n <= 8192) {
      const column_order = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(rects);
      _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(column_order, (a, b) => a.x === b.x ? a.y - b.y | 0 : a.x - b.x | 0);
      const _bind$3 = _M0FP48Kleinrat10atlaspatch3src5atlas14split__uploads(column_order, max_calls, overhead);
      const _col_cost = _bind$3._0;
      const _cols = _bind$3._1;
      if (BigInt.asIntN(64, _col_cost) < BigInt.asIntN(64, _row_cost) || BigInt.asUintN(64, _col_cost) === BigInt.asUintN(64, _row_cost) && _cols.len < _rows.len) {
        cost = _col_cost;
        regions = _cols;
        break _L;
      } else {
        cost = _row_cost;
        regions = _rows;
        break _L;
      }
    } else {
      cost = _row_cost;
      regions = _rows;
      break _L;
    }
  }
  let _tmp$2;
  if (n < 0 || n >= calls.len) {
    $panic();
  }
  if (calls.buf[n] > max_calls) {
    _tmp$2 = true;
  } else {
    let _tmp$3;
    if (n < 0 || n >= costs.len) {
      $panic();
    }
    if (BigInt.asIntN(64, cost) < BigInt.asIntN(64, costs.buf[n])) {
      _tmp$3 = true;
    } else {
      let _tmp$4;
      if (n < 0 || n >= costs.len) {
        $panic();
      }
      if (BigInt.asUintN(64, cost) === BigInt.asUintN(64, costs.buf[n])) {
        const _tmp$5 = regions.len;
        if (n < 0 || n >= calls.len) {
          $panic();
        }
        _tmp$4 = _tmp$5 < calls.buf[n];
      } else {
        _tmp$4 = false;
      }
      _tmp$3 = _tmp$4;
    }
    _tmp$2 = _tmp$3;
  }
  if (_tmp$2) {
    const bytes = BigInt.asUintN(64, cost - BigInt.asUintN(64, BigInt.asUintN(64, BigInt(regions.len)) * overhead));
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(regions, n, bytes, full_bytes));
  }
  if (n < 0 || n >= calls.len) {
    $panic();
  }
  const _tmp$3 = calls.buf[n];
  if (0 >= rects.len) {
    $panic();
  }
  const regions$2 = _M0MPC15array5Array4makeGlE(_tmp$3, rects.buf[0]);
  let end = n;
  let bytes = 0n;
  while (true) {
    if (end > 0) {
      const _bind$3 = end;
      if (_bind$3 < 0 || _bind$3 >= prev.len) {
        $panic();
      }
      const first = prev.buf[_bind$3];
      if (first < 0 || first >= rects.len) {
        $panic();
      }
      let box = rects.buf[first];
      const _bind$4 = first + 1 | 0;
      const _bind$5 = end;
      let _tmp$4 = _bind$4;
      while (true) {
        const i = _tmp$4;
        if (i < _bind$5) {
          const _tmp$5 = box;
          if (i < 0 || i >= rects.len) {
            $panic();
          }
          box = _M0FP48Kleinrat10atlaspatch3src5atlas7enclose(_tmp$5, rects.buf[i]);
          _tmp$4 = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$6 = end;
      if (_bind$6 < 0 || _bind$6 >= calls.len) {
        $panic();
      }
      const _bind$7 = calls.buf[_bind$6] - 1 | 0;
      const _bind$8 = box;
      if (_bind$7 < 0 || _bind$7 >= regions$2.len) {
        $panic();
      }
      regions$2.buf[_bind$7] = _bind$8;
      const _tmp$5 = bytes;
      const _p = box;
      bytes = BigInt.asUintN(64, _tmp$5 + BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(_p.w, _p.h) | 0)) * 4n));
      end = first;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10UploadPlansE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10UploadPlan(regions$2, n, bytes, full_bytes));
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12reuse__slots(old, ordered, anchors, pages) {
  if (pages <= 0 || (ordered.len > old.placements.len || ordered.len === anchors.len)) {
    return undefined;
  }
  const _bind = [];
  const kept = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind, 0, 0), undefined);
  const _bind$2 = anchors.len;
  const _bind$3 = anchors.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const p = _bind$3[_];
      _M0MPB3Map3setGsbE(kept, p.id, true);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p = old.placements;
  const _p$2 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let free;
  let _tmp$2 = 0;
  while (true) {
    const _p$5 = _tmp$2;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      if (_p$6.page < pages && !_M0MPB3Map8containsGsbE(kept, _p$6.id)) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$2, _p$6);
      }
      _tmp$2 = _p$5 + 1 | 0;
      continue;
    } else {
      free = _p$2;
      break;
    }
  }
  if (free.len < (ordered.len - anchors.len | 0)) {
    return undefined;
  }
  const _p$5 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
  const _p$6 = ordered.len;
  const _p$7 = ordered.buf;
  let pending;
  let _tmp$3 = 0;
  while (true) {
    const _p$8 = _tmp$3;
    if (_p$8 < _p$6) {
      const _p$9 = _p$7[_p$8];
      if (!_M0MPB3Map8containsGsbE(kept, _p$9.id)) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$5, _p$9);
      }
      _tmp$3 = _p$8 + 1 | 0;
      continue;
    } else {
      pending = _p$5;
      break;
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(pending, (a, b) => a.w !== b.w ? b.w - a.w | 0 : a.h !== b.h ? b.h - a.h | 0 : _M0MPC16string6String16lexical__compare(a.id, b.id));
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(free, (a, b) => a.w !== b.w ? b.w - a.w | 0 : a.page !== b.page ? b.page - a.page | 0 : a.y !== b.y ? b.y - a.y | 0 : b.x - a.x | 0);
  const _bind$4 = [];
  const slots = _M0MPC111sorted__map9SortedMap9SortedMapGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(new _M0TPB9ArrayViewGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEEE(_bind$4, 0, 0));
  let cursor = 0;
  const placed = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  let used = 0;
  const _bind$5 = pending.len;
  const _bind$6 = pending.buf;
  let _tmp$4 = 0;
  while (true) {
    const _ = _tmp$4;
    if (_ < _bind$5) {
      const s = _bind$6[_];
      while (true) {
        let _tmp$5;
        if (cursor < free.len) {
          const _bind$7 = cursor;
          if (_bind$7 < 0 || _bind$7 >= free.len) {
            $panic();
          }
          _tmp$5 = free.buf[_bind$7].w >= s.w;
        } else {
          _tmp$5 = false;
        }
        if (_tmp$5) {
          const _bind$7 = cursor;
          if (_bind$7 < 0 || _bind$7 >= free.len) {
            $panic();
          }
          const p = free.buf[_bind$7];
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_M0MPC111sorted__map9SortedMap13get__or__initGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(slots, p.h, () => new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0)), p);
          cursor = cursor + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$7 = _M0MPC111sorted__map9SortedMap9first__geGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(slots, s.h);
      if (_bind$7 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$7;
        const _x = _Some;
        const _height = _x._0;
        const _group = _x._1;
        const _bind$8 = _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_group);
        if (_bind$8 === undefined) {
          return undefined;
        } else {
          const _Some$2 = _bind$8;
          const _p$8 = _Some$2;
          if (_group.len === 0) {
            _M0MPC111sorted__map9SortedMap6removeGiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(slots, _height);
          }
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(s.id, _p$8.page, _p$8.x, _p$8.y, s.w, s.h));
          const _p$9 = used;
          const _p$10 = _p$8.page + 1 | 0;
          used = _p$9 > _p$10 ? _p$9 : _p$10;
        }
      }
      _tmp$4 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let projected = false;
  const _bind$7 = anchors.len;
  const _bind$8 = anchors.buf;
  let _tmp$5 = 0;
  while (true) {
    const _ = _tmp$5;
    if (_ < _bind$7) {
      const p = _bind$8[_];
      const page = p.page % pages | 0;
      projected = projected || p.page !== page;
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(p.id, page, p.x, p.y, p.w, p.h));
      const _p$8 = used;
      const _p$9 = page + 1 | 0;
      used = _p$8 > _p$9 ? _p$8 : _p$9;
      _tmp$5 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(placed, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  const result = new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(old.width, old.height, used, placed);
  if (projected) {
    const _bind$9 = _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(result);
    if (_bind$9.$tag === 0) {
      return undefined;
    }
  }
  return result;
}
function _M0MP48Kleinrat10atlaspatch3src5atlas11SearchStats3new() {
  return new _M0TP48Kleinrat10atlaspatch3src5atlas11SearchStats(0, 0, false, false, 0, false);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12make__report(plan, stable_pages, floor, strategy, proof, moves, area, stats) {
  const _p = "none";
  const _bind = !(proof === _p);
  const _bind$2 = stats.trials;
  const _bind$3 = stats.nodes + stats.cover_nodes | 0;
  const _bind$4 = stats.node_limit_hit;
  const _bind$5 = stats.region_limit_hit;
  const _bind$6 = stats.cover_nodes;
  const _bind$7 = stats.cover_limit_hit;
  return new _M0TP48Kleinrat10atlaspatch3src5atlas10PackReport(plan, stable_pages, floor, moves, area, _bind, proof, strategy, _bind$2, _bind$3, _bind$4, _bind$5, _bind$6, _bind$7);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas14release__masks(anchors, pages, budget) {
  let mandatory = 0;
  const _bind = anchors.len;
  const _bind$2 = anchors.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const p = _bind$2[i];
      if (p.page >= pages) {
        mandatory = mandatory | 1 << i;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const choices = new _M0TPB5ArrayGUiliEE([], 0);
  const _bind$3 = 1 << anchors.len;
  let _tmp$2 = 0;
  while (true) {
    const mask = _tmp$2;
    if (mask < _bind$3) {
      _L: {
        if ((mask & mandatory) !== mandatory) {
          break _L;
        }
        let count = 0;
        let area = 0n;
        const _bind$4 = anchors.len;
        const _bind$5 = anchors.buf;
        let _tmp$3 = 0;
        while (true) {
          const i = _tmp$3;
          if (i < _bind$4) {
            const p = _bind$5[i];
            if ((mask & 1 << i) !== 0) {
              count = count + 1 | 0;
              area = BigInt.asUintN(64, area + BigInt.asUintN(64, BigInt(Math.imul(p.w, p.h) | 0)));
            }
            _tmp$3 = i + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (count <= budget) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(choices, { _0: count, _1: area, _2: mask });
        }
        break _L;
      }
      _tmp$2 = mask + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array4sortGUiliEE(choices);
  return choices;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN9exhaustedS6922(_env) {
  const ordered = _env._2;
  const stats = _env._1;
  const remaining = _env._0;
  if (ordered.len > 5) {
    if (remaining.val === 0) {
      stats.node_limit_hit = true;
      return true;
    }
    remaining.val = remaining.val - 1 | 0;
  }
  stats.nodes = stats.nodes + 1 | 0;
  return false;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN5shiftS6923(_env, from, to, right, pinned, left) {
  const regions = _env._4;
  const vertical = _env._3;
  const placed = _env._2;
  const trail = _env._1;
  const horizontal = _env._0;
  if (left === 0) {
    return -1;
  }
  if (from < 0 || from >= placed.len) {
    $panic();
  }
  const a = placed.buf[from];
  if (to < 0 || to >= placed.len) {
    $panic();
  }
  const b = placed.buf[to];
  const _bind = to - pinned | 0;
  if (_bind < 0 || _bind >= regions.len) {
    $panic();
  }
  const r = regions.buf[_bind];
  if (right) {
    const x = a.x + a.w | 0;
    if (x <= b.x) {
      return to;
    }
    if ((x + b.w | 0) > (r.x + r.w | 0)) {
      return -1;
    }
    const _bind$2 = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(b.id, b.page, x, b.y, b.w, b.h);
    if (to < 0 || to >= placed.len) {
      $panic();
    }
    placed.buf[to] = _bind$2;
  } else {
    const y = a.y + a.h | 0;
    if (y <= b.y) {
      return to;
    }
    if ((y + b.h | 0) > (r.y + r.h | 0)) {
      return -1;
    }
    const _bind$2 = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(b.id, b.page, b.x, y, b.w, b.h);
    if (to < 0 || to >= placed.len) {
      $panic();
    }
    placed.buf[to] = _bind$2;
  }
  _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(trail, { _0: to, _1: b });
  let first = to;
  const edges = right ? horizontal : vertical;
  const _bind$2 = edges.len;
  const _bind$3 = edges.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const _foreach_element = _bind$3[_];
      const _source = _foreach_element._0;
      const _target = _foreach_element._1;
      if (_source === to) {
        const changed = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN5shiftS6923(_env, to, _target, right, pinned, left - 1 | 0);
        if (changed < 0) {
          return -1;
        }
        const _p = first;
        first = _p > changed ? changed : _p;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return first;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN8separateS6924(_env, pinned, first) {
  const regions = _env._6;
  const vertical = _env._5;
  const _env$2 = _env._4;
  const placed = _env._3;
  const trail = _env._2;
  const horizontal = _env._1;
  const _env$3 = _env._0;
  const _bind = placed.len;
  let _tmp = first;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      if (i < 0 || i >= placed.len) {
        $panic();
      }
      const a = placed.buf[i];
      let _tmp$2 = 0;
      while (true) {
        const j = _tmp$2;
        if (j < i) {
          _L: {
            if (j < 0 || j >= placed.len) {
              $panic();
            }
            const b = placed.buf[j];
            if (a.page !== b.page || (a.x >= (b.x + b.w | 0) || (b.x >= (a.x + a.w | 0) || (a.y >= (b.y + b.h | 0) || b.y >= (a.y + a.h | 0))))) {
              break _L;
            }
            const count = j < pinned ? 2 : 4;
            let _tmp$3 = 0;
            while (true) {
              const d = _tmp$3;
              if (d < count) {
                if (_M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN9exhaustedS6922(_env$2)) {
                  return undefined;
                }
                const from = d < 2 ? j : i;
                const to = d < 2 ? i : j;
                const right = (d & 1) === 0;
                const edges = right ? horizontal : vertical;
                const mark = trail.len;
                if (from >= pinned) {
                  _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(edges, { _0: from, _1: to });
                }
                const changed = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN5shiftS6923(_env$3, from, to, right, pinned, regions.len);
                if (changed >= 0) {
                  const result = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN8separateS6924(_env, pinned, changed);
                  if (result === undefined) {
                  } else {
                    return result;
                  }
                }
                if (from >= pinned) {
                  _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(edges);
                }
                while (true) {
                  if (trail.len > mark) {
                    const _p = _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(trail);
                    let _bind$2;
                    if (_p === undefined) {
                      _bind$2 = $panic();
                    } else {
                      const _p$2 = _p;
                      _bind$2 = _p$2;
                    }
                    const _k = _bind$2._0;
                    const _old = _bind$2._1;
                    if (_k < 0 || _k >= placed.len) {
                      $panic();
                    }
                    placed.buf[_k] = _old;
                    continue;
                  } else {
                    break;
                  }
                }
                _tmp$3 = d + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            return undefined;
          }
          _tmp$2 = j + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(placed);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN6assignS6925(_env, pending, i) {
  const free = _env._12;
  const regions = _env._11;
  const ordered = _env._10;
  const probes = _env._9;
  const stats = _env._8;
  const _env$2 = _env._7;
  const stable = _env._6;
  const placed = _env._5;
  const _env$3 = _env._4;
  const open = _env._3;
  const capacity = _env._2;
  const space = _env._1;
  const remaining = _env._0;
  if (_M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN9exhaustedS6922(_env$2)) {
    return undefined;
  }
  if (i === pending.len) {
    if (_M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN9exhaustedS6922(_env$2)) {
      return undefined;
    }
    const pinned = placed.len - i | 0;
    return _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN8separateS6924(_env$3, pinned, pinned);
  }
  if (i < 0 || i >= pending.len) {
    $panic();
  }
  const s = pending.buf[i];
  const area = Math.imul(s.w, s.h) | 0;
  let tried_empty = false;
  const _bind = open.len;
  const _bind$2 = open.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const page = _bind$2[_];
      _L: {
        if (remaining.val === 0 && ordered.len > 5) {
          stats.node_limit_hit = true;
          return undefined;
        }
        if (page < 0 || page >= space.len) {
          $panic();
        }
        if (space.buf[page] < area) {
          break _L;
        }
        let blocked = false;
        const _bind$3 = placed.len;
        const _bind$4 = placed.buf;
        let _tmp$2 = 0;
        while (true) {
          const j = _tmp$2;
          if (j < _bind$3) {
            const p = _bind$4[j];
            _L$2: {
              if (p.page !== page) {
                break _L$2;
              }
              const locked = j < (placed.len - i | 0);
              const x = locked ? p.x : 0;
              const y = locked ? p.y : 0;
              if (s.w > x && (((x + p.w | 0) + s.w | 0) > stable.width && (s.h > y && ((y + p.h | 0) + s.h | 0) > stable.height))) {
                blocked = true;
                break;
              }
              break _L$2;
            }
            _tmp$2 = j + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (blocked) {
          break _L;
        }
        if (page < 0 || page >= space.len) {
          $panic();
        }
        if (space.buf[page] === capacity) {
          if (tried_empty) {
            break _L;
          }
          tried_empty = true;
        }
        if (page < 0 || page >= free.len) {
          $panic();
        }
        const _bind$5 = free.buf[page];
        const _bind$6 = _bind$5.len;
        const _bind$7 = _bind$5.buf;
        let _tmp$3 = 0;
        while (true) {
          const _$2 = _tmp$3;
          if (_$2 < _bind$6) {
            const r = _bind$7[_$2];
            _L$2: {
              if (probes.val >= 120000 && ordered.len > 9) {
                stats.region_limit_hit = true;
                return undefined;
              }
              probes.val = probes.val + 1 | 0;
              if (r.w < s.w || r.h < s.h) {
                break _L$2;
              }
              if (page < 0 || page >= space.len) {
                $panic();
              }
              const _bind$8 = space.buf[page] - area | 0;
              if (page < 0 || page >= space.len) {
                $panic();
              }
              space.buf[page] = _bind$8;
              _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(regions, r);
              _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(s.id, page, r.x, r.y, s.w, s.h));
              const result = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN6assignS6925(_env, pending, i + 1 | 0);
              _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed);
              _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(regions);
              if (page < 0 || page >= space.len) {
                $panic();
              }
              const _bind$9 = space.buf[page] + area | 0;
              if (page < 0 || page >= space.len) {
                $panic();
              }
              space.buf[page] = _bind$9;
              if (result === undefined) {
              } else {
                return result;
              }
              break _L$2;
            }
            _tmp$3 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        break _L;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return undefined;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixed(stable, ordered, ranked, pages, budget, stats) {
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _p$2 = ranked.len;
  const _p$3 = ranked.buf;
  let pool;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      if (_p$5.page >= pages) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      pool = _p;
      break;
    }
  }
  const _p$4 = 9 - (ordered.len - ranked.len | 0) | 0;
  const allowance = budget > _p$4 ? _p$4 : budget;
  if (pool.len > allowance) {
    return undefined;
  }
  const fixed = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _bind = ranked.len;
  const _bind$2 = ranked.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind) {
      const p = _bind$2[_];
      if (p.page < pages) {
        if (pool.len < 9) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(pool, p);
        } else {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(fixed, p);
        }
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const pins = fixed.len <= 24 ? _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(fixed) : new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  if (!(pins.len === 0)) {
    _M0MPC15array5Array5clearGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(fixed);
  }
  const capacity = Math.imul(stable.width, stable.height) | 0;
  const available = _M0MPC15array5Array4makeGiE(pages, capacity);
  let free;
  if (pages <= 0) {
    free = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE([], 0);
  } else {
    const _p$5 = _M0MPC15array5Array20unsafe__make__uninitGlE(pages);
    let _tmp$3 = 0;
    while (true) {
      const _p$6 = _tmp$3;
      if (_p$6 < pages) {
        const _p$7 = _M0FP48Kleinrat10atlaspatch3src5atlas5fresh(stable.width, stable.height);
        _p$5.buf[_p$6] = _p$7;
        _tmp$3 = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    free = _p$5;
  }
  const _bind$3 = [];
  const permanent = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$3, 0, 0), undefined);
  const _bind$4 = fixed.len;
  const _bind$5 = fixed.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$4) {
      const p = _bind$5[_];
      _M0MPB3Map3setGsbE(permanent, p.id, true);
      const _index_2 = p.page;
      if (_index_2 < 0 || _index_2 >= available.len) {
        $panic();
      }
      const _bind$6 = available.buf[_index_2] - (Math.imul(p.w, p.h) | 0) | 0;
      if (_index_2 < 0 || _index_2 >= available.len) {
        $panic();
      }
      available.buf[_index_2] = _bind$6;
      const _bind$7 = p.page;
      const _bind$8 = p.page;
      if (_bind$8 < 0 || _bind$8 >= free.len) {
        $panic();
      }
      const _bind$9 = _M0FP48Kleinrat10atlaspatch3src5atlas7reserve(free.buf[_bind$8], _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(p));
      if (_bind$7 < 0 || _bind$7 >= free.len) {
        $panic();
      }
      free.buf[_bind$7] = _bind$9;
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
  const _p$6 = ordered.len;
  const _p$7 = ordered.buf;
  let active;
  let _tmp$4 = 0;
  while (true) {
    const _p$8 = _tmp$4;
    if (_p$8 < _p$6) {
      const _p$9 = _p$7[_p$8];
      if (!_M0MPB3Map8containsGsbE(permanent, _p$9.id)) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$5, _p$9);
      }
      _tmp$4 = _p$8 + 1 | 0;
      continue;
    } else {
      active = _p$5;
      break;
    }
  }
  const open = new _M0TPB5ArrayGiE([], 0);
  const _bind$6 = available.len;
  const _bind$7 = available.buf;
  let _tmp$5 = 0;
  while (true) {
    const page = _tmp$5;
    if (page < _bind$6) {
      const space = _bind$7[page];
      if (space > 0) {
        _M0MPC15array5Array4pushGiE(open, page);
      }
      _tmp$5 = page + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const regions = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectE([], 0);
  const probes = new _M0TPB8MutLocalGiE(0);
  const remaining = new _M0TPB8MutLocalGiE(ordered.len <= 9 ? 30000 : 8000);
  const _env = { _0: remaining, _1: stats, _2: ordered };
  const placed = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const trail = new _M0TPB5ArrayGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE([], 0);
  const horizontal = new _M0TPB5ArrayGUiiEE([], 0);
  const vertical = new _M0TPB5ArrayGUiiEE([], 0);
  const _env$2 = { _0: horizontal, _1: trail, _2: placed, _3: vertical, _4: regions };
  const _env$3 = { _0: _env$2, _1: horizontal, _2: trail, _3: placed, _4: _env, _5: vertical, _6: regions };
  const space = _M0MPC15array5Array4copyGiE(available);
  const _env$4 = { _0: remaining, _1: space, _2: capacity, _3: open, _4: _env$3, _5: placed, _6: stable, _7: _env, _8: stats, _9: probes, _10: ordered, _11: regions, _12: free };
  const _bind$8 = _M0FP48Kleinrat10atlaspatch3src5atlas14release__masks(pool, pages, allowance);
  const _bind$9 = _bind$8.len;
  const _bind$10 = _bind$8.buf;
  let _tmp$6 = 0;
  while (true) {
    const _ = _tmp$6;
    if (_ < _bind$9) {
      const _foreach_element = _bind$10[_];
      const _mask = _foreach_element._2;
      if (remaining.val === 0) {
        stats.node_limit_hit = true;
        break;
      }
      if (probes.val >= 120000 && ordered.len > 9) {
        stats.region_limit_hit = true;
        break;
      }
      stats.trials = stats.trials + 1 | 0;
      _M0MPC15array5Array5clearGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(placed);
      const _bind$11 = pool.len;
      const _bind$12 = pool.buf;
      let _tmp$7 = 0;
      while (true) {
        const _$2 = _tmp$7;
        if (_$2 < _bind$11) {
          const p = _bind$12[_$2];
          if (p.page < pages) {
            const _bind$13 = p.page;
            const _bind$14 = p.page;
            if (_bind$14 < 0 || _bind$14 >= available.len) {
              $panic();
            }
            const _bind$15 = available.buf[_bind$14];
            if (_bind$13 < 0 || _bind$13 >= space.len) {
              $panic();
            }
            space.buf[_bind$13] = _bind$15;
          }
          _tmp$7 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$13 = pins.len;
      const _bind$14 = pins.buf;
      let _tmp$8 = 0;
      while (true) {
        const _$2 = _tmp$8;
        if (_$2 < _bind$13) {
          const p = _bind$14[_$2];
          const _bind$15 = p.page;
          const _bind$16 = p.page;
          if (_bind$16 < 0 || _bind$16 >= available.len) {
            $panic();
          }
          const _bind$17 = available.buf[_bind$16];
          if (_bind$15 < 0 || _bind$15 >= space.len) {
            $panic();
          }
          space.buf[_bind$15] = _bind$17;
          _tmp$8 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$15 = pins.len;
      const _bind$16 = pins.buf;
      let _tmp$9 = 0;
      while (true) {
        const _$2 = _tmp$9;
        if (_$2 < _bind$15) {
          const p = _bind$16[_$2];
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, p);
          const _index_8 = p.page;
          if (_index_8 < 0 || _index_8 >= space.len) {
            $panic();
          }
          const _bind$17 = space.buf[_index_8] - (Math.imul(p.w, p.h) | 0) | 0;
          if (_index_8 < 0 || _index_8 >= space.len) {
            $panic();
          }
          space.buf[_index_8] = _bind$17;
          _tmp$9 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$17 = pool.len;
      const _bind$18 = pool.buf;
      let _tmp$10 = 0;
      while (true) {
        const i = _tmp$10;
        if (i < _bind$17) {
          const p = _bind$18[i];
          if ((_mask & 1 << i) === 0) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, p);
            const _index_10 = p.page;
            if (_index_10 < 0 || _index_10 >= space.len) {
              $panic();
            }
            const _bind$19 = space.buf[_index_10] - (Math.imul(p.w, p.h) | 0) | 0;
            if (_index_10 < 0 || _index_10 >= space.len) {
              $panic();
            }
            space.buf[_index_10] = _bind$19;
          }
          _tmp$10 = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$8 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
      const _p$9 = active.len;
      const _p$10 = active.buf;
      let pending;
      let _tmp$11 = 0;
      while (true) {
        const _p$11 = _tmp$11;
        if (_p$11 < _p$9) {
          const _p$12 = _p$10[_p$11];
          let _tmp$12;
          let _p$13;
          _L: {
            _L$2: {
              const _p$14 = placed.len;
              const _p$15 = placed.buf;
              let _tmp$13 = 0;
              while (true) {
                const _p$16 = _tmp$13;
                if (_p$16 < _p$14) {
                  const _p$17 = _p$15[_p$16];
                  if (_p$17.id === _p$12.id) {
                    _p$13 = true;
                    break _L$2;
                  }
                  _tmp$13 = _p$16 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _tmp$12 = false;
              break _L;
            }
            _tmp$12 = _p$13;
          }
          if (!_tmp$12) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$8, _p$12);
          }
          _tmp$11 = _p$11 + 1 | 0;
          continue;
        } else {
          pending = _p$8;
          break;
        }
      }
      const _bind$19 = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixedN6assignS6925(_env$4, pending, 0);
      if (_bind$19 === undefined) {
      } else {
        const _Some = _bind$19;
        const _placements = _Some;
        const _bind$20 = fixed.len;
        const _bind$21 = fixed.buf;
        let _tmp$12 = 0;
        while (true) {
          const _$2 = _tmp$12;
          if (_$2 < _bind$20) {
            const p = _bind$21[_$2];
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_placements, p);
            _tmp$12 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(_placements, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
        let used = 0;
        const _bind$22 = _placements.len;
        const _bind$23 = _placements.buf;
        let _tmp$13 = 0;
        while (true) {
          const _$2 = _tmp$13;
          if (_$2 < _bind$22) {
            const p = _bind$23[_$2];
            const _p$11 = used;
            const _p$12 = p.page + 1 | 0;
            used = _p$11 > _p$12 ? _p$11 : _p$12;
            _tmp$13 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(stable.width, stable.height, used, _placements);
      }
      _tmp$6 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return undefined;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas13corner__sites(free, s, cutoff, narrow) {
  const sites = new _M0TPB5ArrayGUiiiiEE([], 0);
  const _bind = [];
  const seen = _M0MPB3Map3MapGibE(new _M0TPB9ArrayViewGUibEE(_bind, 0, 0), undefined);
  const _bind$2 = free.len;
  const _bind$3 = free.buf;
  let _tmp = 0;
  while (true) {
    const page = _tmp;
    if (page < _bind$2) {
      const spaces = _bind$3[page];
      const _bind$4 = spaces.len;
      const _bind$5 = spaces.buf;
      let _tmp$2 = 0;
      while (true) {
        const _ = _tmp$2;
        if (_ < _bind$4) {
          const r = _bind$5[_];
          _L: {
            const dx = r.w - s.w | 0;
            const dy = r.h - s.h | 0;
            if (dx < 0 || dy < 0) {
              break _L;
            }
            let _tmp$3 = 0;
            while (true) {
              const i = _tmp$3;
              if (i < 4) {
                _L$2: {
                  if (dx === 0 && (i & 1) !== 0 || dy === 0 && i >= 2) {
                    break _L$2;
                  }
                  const x = (i & 1) === 0 ? r.x : r.x + dx | 0;
                  const y = i < 2 ? r.y : r.y + dy | 0;
                  const key = page << 28 | y << 14 | x;
                  if (!_M0MPB3Map8containsGibE(seen, key)) {
                    _M0MPB3Map3setGibE(seen, key, true);
                    const slack = narrow ? dx : dx > dy ? dy : dx;
                    _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(sites, { _0: slack, _1: page, _2: y, _3: x });
                    if (sites.len >= cutoff) {
                      return sites;
                    }
                  }
                  break _L$2;
                }
                _tmp$3 = i + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            break _L;
          }
          _tmp$2 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = page + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return sites;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12fit__cornersN5visitS7172(_env, todo, narrow) {
  const free = _env._3;
  const placed = _env._2;
  const left = _env._1;
  const stats = _env._0;
  if (todo.len === 0) {
    return true;
  }
  if (left.val === 0) {
    stats.node_limit_hit = true;
    return false;
  }
  stats.nodes = stats.nodes + 1 | 0;
  left.val = left.val - 1 | 0;
  if (0 >= todo.len) {
    $panic();
  }
  const item = new _M0TPB8MutLocalGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(todo.buf[0]);
  let sites = _M0FP48Kleinrat10atlaspatch3src5atlas13corner__sites(free, item.val, 2147483647, narrow);
  const _bind = todo.len;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const _p = sites;
      if (_p.len === 0) {
        return false;
      }
      if (i < 0 || i >= todo.len) {
        $panic();
      }
      const other = todo.buf[i];
      const cutoff = narrow && other.h > item.val.h ? sites.len + 1 | 0 : sites.len;
      const choices = _M0FP48Kleinrat10atlaspatch3src5atlas13corner__sites(free, other, cutoff, narrow);
      if (choices.len < cutoff) {
        sites = choices;
        item.val = other;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array4sortGUiiiiEE(sites);
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
  const _p$2 = todo.len;
  const _p$3 = todo.buf;
  let rest;
  let _tmp$2 = 0;
  while (true) {
    const _p$4 = _tmp$2;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _p$5.id;
      const _p$7 = item.val.id;
      if (!(_p$6 === _p$7)) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp$2 = _p$4 + 1 | 0;
      continue;
    } else {
      rest = _p;
      break;
    }
  }
  const _bind$2 = sites;
  const _bind$3 = _bind$2.len;
  const _bind$4 = _bind$2.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$3) {
      const _foreach_element = _bind$4[_];
      const _page = _foreach_element._1;
      const _y = _foreach_element._2;
      const _x = _foreach_element._3;
      const p = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(item.val.id, _page, _x, _y, item.val.w, item.val.h);
      if (_page < 0 || _page >= free.len) {
        $panic();
      }
      const previous = free.buf[_page];
      const _bind$5 = _M0FP48Kleinrat10atlaspatch3src5atlas7reserve(previous, _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(p));
      if (_page < 0 || _page >= free.len) {
        $panic();
      }
      free.buf[_page] = _bind$5;
      if (_M0FP48Kleinrat10atlaspatch3src5atlas12fit__cornersN5visitS7172(_env, rest, narrow)) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, p);
        return true;
      }
      if (_page < 0 || _page >= free.len) {
        $panic();
      }
      free.buf[_page] = previous;
      if (left.val === 0) {
        stats.node_limit_hit = true;
        return false;
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12fit__corners(stable, ordered, anchors, pages, budget, stats) {
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _p$2 = anchors.len;
  const _p$3 = anchors.buf;
  let keep;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      if (_p$5.page < pages) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      keep = _p;
      break;
    }
  }
  const forced = anchors.len - keep.len | 0;
  const loose = ordered.len - keep.len | 0;
  if (forced > budget || loose > 24) {
    return undefined;
  }
  const options = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(keep);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(options, (a, b) => {
    const delta = (Math.imul(a.w, a.h) | 0) - (Math.imul(b.w, b.h) | 0) | 0;
    return delta === 0 ? _M0MPC16string6String16lexical__compare(a.id, b.id) : delta;
  });
  const last = forced === budget || loose >= 13 ? 0 : options.len;
  let _tmp$2 = 0;
  let _tmp$3 = 0 <= last;
  while (true) {
    const trial = _tmp$2;
    const _more = _tmp$3;
    if (_more) {
      let free;
      if (pages <= 0) {
        free = new _M0TPB5ArrayGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas4RectEE([], 0);
      } else {
        const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGlE(pages);
        let _tmp$4 = 0;
        while (true) {
          const _p$5 = _tmp$4;
          if (_p$5 < pages) {
            const _p$6 = _M0FP48Kleinrat10atlaspatch3src5atlas5fresh(stable.width, stable.height);
            _p$4.buf[_p$5] = _p$6;
            _tmp$4 = _p$5 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        free = _p$4;
      }
      const _bind = [];
      const fixed = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind, 0, 0), undefined);
      const placed = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
      const _bind$2 = keep.len;
      const _bind$3 = keep.buf;
      let _tmp$4 = 0;
      while (true) {
        const _ = _tmp$4;
        if (_ < _bind$2) {
          const p = _bind$3[_];
          _L: {
            let _tmp$5;
            if (trial > 0) {
              const _tmp$6 = p.id;
              const _bind$4 = trial - 1 | 0;
              if (_bind$4 < 0 || _bind$4 >= options.len) {
                $panic();
              }
              _tmp$5 = _tmp$6 === options.buf[_bind$4].id;
            } else {
              _tmp$5 = false;
            }
            if (_tmp$5) {
              break _L;
            }
            _M0MPB3Map3setGsbE(fixed, p.id, true);
            const _bind$4 = p.page;
            const _bind$5 = p.page;
            if (_bind$5 < 0 || _bind$5 >= free.len) {
              $panic();
            }
            const _bind$6 = _M0FP48Kleinrat10atlaspatch3src5atlas7reserve(free.buf[_bind$5], _M0MP48Kleinrat10atlaspatch3src5atlas9Placement4rect(p));
            if (_bind$4 < 0 || _bind$4 >= free.len) {
              $panic();
            }
            free.buf[_bind$4] = _bind$6;
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, p);
            break _L;
          }
          _tmp$4 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      stats.trials = stats.trials + 1 | 0;
      const left = new _M0TPB8MutLocalGiE(256);
      const _env = { _0: stats, _1: left, _2: placed, _3: free };
      const _p$4 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
      const _p$5 = ordered.len;
      const _p$6 = ordered.buf;
      let todo;
      let _tmp$5 = 0;
      while (true) {
        const _p$7 = _tmp$5;
        if (_p$7 < _p$5) {
          const _p$8 = _p$6[_p$7];
          if (!_M0MPB3Map8containsGsbE(fixed, _p$8.id)) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$4, _p$8);
          }
          _tmp$5 = _p$7 + 1 | 0;
          continue;
        } else {
          todo = _p$4;
          break;
        }
      }
      let found = _M0FP48Kleinrat10atlaspatch3src5atlas12fit__cornersN5visitS7172(_env, todo, false);
      if (!found && (todo.len <= 16 && left.val < 255)) {
        left.val = 16;
        stats.trials = stats.trials + 1 | 0;
        found = _M0FP48Kleinrat10atlaspatch3src5atlas12fit__cornersN5visitS7172(_env, todo, true);
      }
      if (found) {
        _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(placed, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
        let used = 0;
        const _bind$4 = placed.len;
        const _bind$5 = placed.buf;
        let _tmp$6 = 0;
        while (true) {
          const _ = _tmp$6;
          if (_ < _bind$4) {
            const p = _bind$5[_];
            const _p$7 = used;
            const _p$8 = p.page + 1 | 0;
            used = _p$7 > _p$8 ? _p$7 : _p$8;
            _tmp$6 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(stable.width, stable.height, used, placed);
      }
      _tmp$2 = trial + 1 | 0;
      _tmp$3 = trial < last;
      continue;
    } else {
      break;
    }
  }
  return undefined;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas10cover__gcd(a, b) {
  let _tmp = a;
  let _tmp$2 = b;
  while (true) {
    const a$2 = _tmp;
    const b$2 = _tmp$2;
    if (b$2 === 0) {
      return a$2;
    } else {
      _tmp = b$2;
      _tmp$2 = a$2 % b$2 | 0;
      continue;
    }
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas11cover__span(length, unit, sums) {
  if ((length % unit | 0) !== 0) {
    return false;
  }
  const bits = length / unit | 0;
  const word = bits >= 32 ? sums._1 : sums._0;
  return bits >= 64 || (word & 1 << (bits & 31)) !== 0;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas11cover__sums(steps, used) {
  let low = 1;
  let high = 0;
  const _bind = steps.len;
  const _bind$2 = steps.buf;
  let _tmp = 0;
  while (true) {
    const j = _tmp;
    if (j < _bind) {
      const step = _bind$2[j];
      _L: {
        if ((used & 1 << j) !== 0 || step >= 64) {
          break _L;
        }
        if (step >= 32) {
          high = high | low << (step - 32 | 0);
        } else {
          high = high | high << step | (low >>> (32 - step | 0) | 0);
          low = low | low << step;
        }
        break _L;
      }
      _tmp = j + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return { _0: low, _1: high };
}
function _M0FP48Kleinrat10atlaspatch3src5atlas13cover__corner(strips, loose, used, width, height, pages, x_unit, y_unit, x_steps, y_steps) {
  const widths = _M0FP48Kleinrat10atlaspatch3src5atlas11cover__sums(x_steps, used);
  const heights = _M0FP48Kleinrat10atlaspatch3src5atlas11cover__sums(y_steps, used);
  let y = height;
  const _bind = strips.len;
  const _bind$2 = strips.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const s = _bind$2[_];
      if (!_M0FP48Kleinrat10atlaspatch3src5atlas11cover__span(s.ceiling - s.level | 0, y_unit, heights)) {
        return { _0: -1, _1: new _M0TPB5ArrayGiE([], 0) };
      }
      const _p = y;
      const _p$2 = s.level;
      y = _p > _p$2 ? _p$2 : _p;
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let checked = 0;
  const _bind$3 = loose.len;
  const _bind$4 = loose.buf;
  let _tmp$2 = 0;
  while (true) {
    const j = _tmp$2;
    if (j < _bind$3) {
      const item = _bind$4[j];
      _L: {
        if ((used & 1 << j) !== 0) {
          break _L;
        }
        let start = 0;
        let fits = false;
        const _bind$5 = strips.len;
        const _bind$6 = strips.buf;
        let _tmp$3 = 0;
        while (true) {
          const i = _tmp$3;
          if (i < _bind$5) {
            const s = _bind$6[i];
            if ((s.x % width | 0) === 0) {
              start = s.x;
            }
            let end;
            if ((i + 1 | 0) < strips.len) {
              const _bind$7 = i + 1 | 0;
              if (_bind$7 < 0 || _bind$7 >= strips.len) {
                $panic();
              }
              end = strips.buf[_bind$7].x;
            } else {
              end = Math.imul(pages, width) | 0;
            }
            if ((s.level + item.h | 0) > height) {
              start = end;
            } else {
              if ((end - start | 0) >= item.w) {
                fits = true;
                break;
              }
            }
            _tmp$3 = i + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (!fits) {
          return { _0: -1, _1: new _M0TPB5ArrayGiE([], 0) };
        }
        checked = checked + 1 | 0;
        if (checked === 3) {
          break;
        }
        break _L;
      }
      _tmp$2 = j + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let corner = -1;
  let choices = new _M0TPB5ArrayGiE([], 0);
  const _bind$5 = strips.len;
  const _bind$6 = strips.buf;
  let _tmp$3 = 0;
  while (true) {
    const i = _tmp$3;
    if (i < _bind$5) {
      const s = _bind$6[i];
      _L: {
        let _tmp$4;
        if (s.level !== y) {
          _tmp$4 = true;
        } else {
          let _tmp$5;
          if ((s.x % width | 0) !== 0) {
            let _tmp$6;
            if (i > 0) {
              const _bind$7 = i - 1 | 0;
              if (_bind$7 < 0 || _bind$7 >= strips.len) {
                $panic();
              }
              _tmp$6 = strips.buf[_bind$7].level === y;
            } else {
              _tmp$6 = false;
            }
            _tmp$5 = _tmp$6;
          } else {
            _tmp$5 = false;
          }
          _tmp$4 = _tmp$5;
        }
        if (_tmp$4) {
          break _L;
        }
        let edge = i + 1 | 0;
        while (true) {
          let _tmp$5;
          if (edge < strips.len) {
            let _tmp$6;
            const _bind$7 = edge;
            if (_bind$7 < 0 || _bind$7 >= strips.len) {
              $panic();
            }
            if ((strips.buf[_bind$7].x % width | 0) !== 0) {
              const _bind$8 = edge;
              if (_bind$8 < 0 || _bind$8 >= strips.len) {
                $panic();
              }
              _tmp$6 = strips.buf[_bind$8].level === y;
            } else {
              _tmp$6 = false;
            }
            _tmp$5 = _tmp$6;
          } else {
            _tmp$5 = false;
          }
          if (_tmp$5) {
            edge = edge + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        let end;
        if (edge < strips.len) {
          const _bind$7 = edge;
          if (_bind$7 < 0 || _bind$7 >= strips.len) {
            $panic();
          }
          end = strips.buf[_bind$7].x;
        } else {
          end = Math.imul(pages, width) | 0;
        }
        if (!_M0FP48Kleinrat10atlaspatch3src5atlas11cover__span(end - s.x | 0, x_unit, widths)) {
          return { _0: -1, _1: new _M0TPB5ArrayGiE([], 0) };
        }
        const fits = new _M0TPB5ArrayGiE([], 0);
        let prev_w = 0;
        let prev_h = 0;
        const _bind$7 = loose.len;
        const _bind$8 = loose.buf;
        let _tmp$5 = 0;
        while (true) {
          const j = _tmp$5;
          if (j < _bind$7) {
            const item = _bind$8[j];
            _L$2: {
              if ((used & 1 << j) !== 0 || item.w === prev_w && item.h === prev_h) {
                break _L$2;
              }
              prev_w = item.w;
              prev_h = item.h;
              if (((s.x % width | 0) + item.w | 0) > width || (y + item.h | 0) > s.ceiling) {
                break _L$2;
              }
              let k = i + 1 | 0;
              let clear = true;
              while (true) {
                let _tmp$6;
                if (k < strips.len) {
                  const _bind$9 = k;
                  if (_bind$9 < 0 || _bind$9 >= strips.len) {
                    $panic();
                  }
                  _tmp$6 = strips.buf[_bind$9].x < (s.x + item.w | 0);
                } else {
                  _tmp$6 = false;
                }
                if (_tmp$6) {
                  const _bind$9 = k;
                  if (_bind$9 < 0 || _bind$9 >= strips.len) {
                    $panic();
                  }
                  const next = strips.buf[_bind$9];
                  if (next.level !== y || (y + item.h | 0) > next.ceiling) {
                    clear = false;
                    break;
                  }
                  k = k + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              if (clear) {
                _M0MPC15array5Array4pushGiE(fits, j);
              }
              break _L$2;
            }
            _tmp$5 = j + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (fits.len === 0) {
          return { _0: i, _1: fits };
        }
        if (corner < 0 || fits.len < choices.len) {
          corner = i;
          choices = fits;
        }
        break _L;
      }
      _tmp$3 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return { _0: corner, _1: choices };
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12cover__equal(a, b) {
  let i = 0;
  let j = 0;
  while (true) {
    if (i < a.len && j < b.len) {
      const _bind = i;
      if (_bind < 0 || _bind >= a.len) {
        $panic();
      }
      const height = a.buf[_bind].level;
      let _tmp;
      const _bind$2 = j;
      if (_bind$2 < 0 || _bind$2 >= b.len) {
        $panic();
      }
      if (height !== b.buf[_bind$2].level) {
        _tmp = true;
      } else {
        const _bind$3 = i;
        if (_bind$3 < 0 || _bind$3 >= a.len) {
          $panic();
        }
        const _tmp$2 = a.buf[_bind$3].x;
        const _bind$4 = j;
        if (_bind$4 < 0 || _bind$4 >= b.len) {
          $panic();
        }
        _tmp = _tmp$2 !== b.buf[_bind$4].x;
      }
      if (_tmp) {
        return false;
      }
      while (true) {
        let _tmp$2;
        if (i < a.len) {
          const _bind$3 = i;
          if (_bind$3 < 0 || _bind$3 >= a.len) {
            $panic();
          }
          _tmp$2 = a.buf[_bind$3].level === height;
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          i = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      while (true) {
        let _tmp$2;
        if (j < b.len) {
          const _bind$3 = j;
          if (_bind$3 < 0 || _bind$3 >= b.len) {
            $panic();
          }
          _tmp$2 = b.buf[_bind$3].level === height;
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          j = j + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      continue;
    } else {
      break;
    }
  }
  return i === a.len && j === b.len;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas11cover__hash(used, strips) {
  let hash = used;
  let last = -1;
  const _bind = strips.len;
  const _bind$2 = strips.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const strip = _bind$2[_];
      if (strip.level !== last) {
        hash = Math.imul(hash, 16777619) ^ strip.x;
        hash = Math.imul(hash, 16777619) ^ strip.level;
        last = strip.level;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return hash;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12cover__strip(x, level, stable, pins) {
  const page = x / stable.width | 0;
  const column = x % stable.width | 0;
  let top = level;
  const _bind = pins.len;
  const _bind$2 = pins.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const p = _bind$2[_];
      if (p.page === page && (p.x <= column && column < (p.x + p.w | 0))) {
        if (p.y > top) {
          return new _M0TP48Kleinrat10atlaspatch3src5atlas10CoverStrip(x, top, p.y);
        }
        const _p = top;
        const _p$2 = p.y + p.h | 0;
        top = _p > _p$2 ? _p : _p$2;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0TP48Kleinrat10atlaspatch3src5atlas10CoverStrip(x, top, stable.height);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12cover__place(strips, i, item, stable, pins, end_x) {
  if (i < 0 || i >= strips.len) {
    $panic();
  }
  const right = strips.buf[i].x + item.w | 0;
  if (i < 0 || i >= strips.len) {
    $panic();
  }
  const top = strips.buf[i].level + item.h | 0;
  const next = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripE([], 0);
  const _bind = strips.len;
  const _bind$2 = strips.buf;
  let _tmp = 0;
  while (true) {
    const k = _tmp;
    if (k < _bind) {
      const s = _bind$2[k];
      _L: {
        if (k < i || s.x >= right) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(next, s);
          break _L;
        }
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(next, top < s.ceiling ? new _M0TP48Kleinrat10atlaspatch3src5atlas10CoverStrip(s.x, top, s.ceiling) : _M0FP48Kleinrat10atlaspatch3src5atlas12cover__strip(s.x, top, stable, pins));
        let end;
        if ((k + 1 | 0) < strips.len) {
          const _bind$3 = k + 1 | 0;
          if (_bind$3 < 0 || _bind$3 >= strips.len) {
            $panic();
          }
          end = strips.buf[_bind$3].x;
        } else {
          end = end_x;
        }
        if (right < end) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(next, new _M0TP48Kleinrat10atlaspatch3src5atlas10CoverStrip(right, s.level, s.ceiling));
        }
        break _L;
      }
      _tmp = k + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return next;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas13cover__tilingN5visitS7384(_env, strips, used) {
  const stable = _env._13;
  const y_unit = _env._12;
  const pages = _env._11;
  const interrupted = _env._10;
  const stored = _env._9;
  const placed = _env._8;
  const pins = _env._7;
  const x_steps = _env._6;
  const x_unit = _env._5;
  const limit = _env._4;
  const stats = _env._3;
  const loose = _env._2;
  const y_steps = _env._1;
  const failed = _env._0;
  if (stats.cover_nodes === limit) {
    interrupted.val = true;
    stats.cover_limit_hit = true;
    return false;
  }
  stats.cover_nodes = stats.cover_nodes + 1 | 0;
  if (placed.len === (pins.len + loose.len | 0)) {
    return true;
  }
  const key = _M0FP48Kleinrat10atlaspatch3src5atlas11cover__hash(used, strips);
  const bucket = _M0MPB3Map3getGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(failed, key);
  if (bucket === undefined) {
  } else {
    const _Some = bucket;
    const _states = _Some;
    const _bind = _states.len;
    const _bind$2 = _states.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind) {
        const _foreach_element = _bind$2[_];
        const _mask = _foreach_element._0;
        const _profile = _foreach_element._1;
        if (_mask === used && _M0FP48Kleinrat10atlaspatch3src5atlas12cover__equal(_profile, strips)) {
          return false;
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas13cover__corner(strips, loose, used, stable.width, stable.height, pages, x_unit.val, y_unit.val, x_steps, y_steps);
  const _i = _bind._0;
  const _choices = _bind._1;
  const _bind$2 = _choices.len;
  const _bind$3 = _choices.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const j = _bind$3[_];
      if (j < 0 || j >= loose.len) {
        $panic();
      }
      const item = loose.buf[j];
      if (_i < 0 || _i >= strips.len) {
        $panic();
      }
      const s = strips.buf[_i];
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed, new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(item.id, s.x / stable.width | 0, s.x % stable.width | 0, s.level, item.w, item.h));
      const next = _M0FP48Kleinrat10atlaspatch3src5atlas12cover__place(strips, _i, item, stable, pins, Math.imul(pages, stable.width) | 0);
      if (_M0FP48Kleinrat10atlaspatch3src5atlas13cover__tilingN5visitS7384(_env, next, used | 1 << j)) {
        return true;
      }
      _M0MPC15array5Array3popGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(placed);
      if (interrupted.val) {
        return false;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (stored.val < 1024) {
    _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_M0MPB3Map13get__or__initGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(failed, key, () => new _M0TPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEE([], 0)), { _0: used, _1: strips });
    stored.val = stored.val + 1 | 0;
  }
  return false;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas13cover__tiling(stable, pins, loose, pages, stats, allowance) {
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(loose, (a, b) => (Math.imul(a.w, a.h) | 0) !== (Math.imul(b.w, b.h) | 0) ? (Math.imul(b.w, b.h) | 0) - (Math.imul(a.w, a.h) | 0) | 0 : a.h !== b.h ? b.h - a.h | 0 : _M0MPC16string6String16lexical__compare(a.id, b.id));
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(pins, (a, b) => a.y - b.y | 0);
  let cuts;
  if (pages <= 0) {
    cuts = new _M0TPB5ArrayGiE([], 0);
  } else {
    const _p = _M0MPC15array5Array20unsafe__make__uninitGiE(pages);
    let _tmp = 0;
    while (true) {
      const _p$2 = _tmp;
      if (_p$2 < pages) {
        const _p$3 = Math.imul(_p$2, stable.width) | 0;
        _p.buf[_p$2] = _p$3;
        _tmp = _p$2 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    cuts = _p;
  }
  const _bind = pins.len;
  const _bind$2 = pins.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const p = _bind$2[_];
      _M0MPC15array5Array4pushGiE(cuts, (Math.imul(p.page, stable.width) | 0) + p.x | 0);
      if ((p.x + p.w | 0) < stable.width) {
        _M0MPC15array5Array4pushGiE(cuts, ((Math.imul(p.page, stable.width) | 0) + p.x | 0) + p.w | 0);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array4sortGiE(cuts);
  const strips = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripE([], 0);
  const _bind$3 = cuts.len;
  const _bind$4 = cuts.buf;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp$2;
    if (i < _bind$3) {
      const x = _bind$4[i];
      let _tmp$3;
      if (i === 0) {
        _tmp$3 = true;
      } else {
        const _bind$5 = i - 1 | 0;
        if (_bind$5 < 0 || _bind$5 >= cuts.len) {
          $panic();
        }
        _tmp$3 = cuts.buf[_bind$5] !== x;
      }
      if (_tmp$3) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(strips, _M0FP48Kleinrat10atlaspatch3src5atlas12cover__strip(x, 0, stable, pins));
      }
      _tmp$2 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const x_unit = new _M0TPB8MutLocalGiE(stable.width);
  const y_unit = new _M0TPB8MutLocalGiE(stable.height);
  const _bind$5 = loose.len;
  const _bind$6 = loose.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$5) {
      const item = _bind$6[_];
      x_unit.val = _M0FP48Kleinrat10atlaspatch3src5atlas10cover__gcd(x_unit.val, item.w);
      y_unit.val = _M0FP48Kleinrat10atlaspatch3src5atlas10cover__gcd(y_unit.val, item.h);
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const placed = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(pins);
  const _p = _M0MPC15array5Array20unsafe__make__uninitGiE(loose.len);
  const _p$2 = loose.len;
  const _p$3 = loose.buf;
  let _tmp$4 = 0;
  while (true) {
    const _p$4 = _tmp$4;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _p$5.w / x_unit.val | 0;
      _p.buf[_p$4] = _p$6;
      _tmp$4 = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const x_steps = _p;
  const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGiE(loose.len);
  const _p$5 = loose.len;
  const _p$6 = loose.buf;
  let _tmp$5 = 0;
  while (true) {
    const _p$7 = _tmp$5;
    if (_p$7 < _p$5) {
      const _p$8 = _p$6[_p$7];
      const _p$9 = _p$8.h / y_unit.val | 0;
      _p$4.buf[_p$7] = _p$9;
      _tmp$5 = _p$7 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const y_steps = _p$4;
  const _bind$7 = [];
  const failed = _M0MPB3Map3MapGiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEE(new _M0TPB9ArrayViewGUiRPB5ArrayGUiRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas10CoverStripEEEEE(_bind$7, 0, 0), undefined);
  const stored = new _M0TPB8MutLocalGiE(0);
  stats.trials = stats.trials + 1 | 0;
  const limit = stats.cover_nodes + allowance | 0;
  const interrupted = new _M0TPB8MutLocalGbE(false);
  const _env = { _0: failed, _1: y_steps, _2: loose, _3: stats, _4: limit, _5: x_unit, _6: x_steps, _7: pins, _8: placed, _9: stored, _10: interrupted, _11: pages, _12: y_unit, _13: stable };
  if (_M0FP48Kleinrat10atlaspatch3src5atlas13cover__tilingN5visitS7384(_env, strips, 0)) {
    _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(placed, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
    return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(stable.width, stable.height, pages, placed);
  } else {
    return undefined;
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas16cover__transpose(p) {
  return new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(p.id, p.page, p.y, p.x, p.h, p.w);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12cover__solve(stable, ordered, pins, pages, stats) {
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
  const _p$2 = ordered.len;
  const _p$3 = ordered.buf;
  let loose;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      let _tmp$2;
      let _p$6;
      _L: {
        _L$2: {
          const _p$7 = pins.len;
          const _p$8 = pins.buf;
          let _tmp$3 = 0;
          while (true) {
            const _p$9 = _tmp$3;
            if (_p$9 < _p$7) {
              const _p$10 = _p$8[_p$9];
              if (_p$10.id === _p$5.id) {
                _p$6 = true;
                break _L$2;
              }
              _tmp$3 = _p$9 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$2 = false;
          break _L;
        }
        _tmp$2 = _p$6;
      }
      if (!_tmp$2) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      loose = _p;
      break;
    }
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas13cover__tiling(stable, pins, loose, pages, stats, 12000);
  if (_bind === undefined) {
  } else {
    const _Some = _bind;
    const _plan = _Some;
    return _plan;
  }
  if (!stats.cover_limit_hit) {
    return undefined;
  }
  const transposed = new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(stable.height, stable.width, stable.pages, stable.placements);
  const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGlE(pins.len);
  const _p$5 = pins.len;
  const _p$6 = pins.buf;
  let _tmp$2 = 0;
  while (true) {
    const _p$7 = _tmp$2;
    if (_p$7 < _p$5) {
      const _p$8 = _p$6[_p$7];
      const _p$9 = _M0FP48Kleinrat10atlaspatch3src5atlas16cover__transpose(_p$8);
      _p$4.buf[_p$7] = _p$9;
      _tmp$2 = _p$7 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const turned_pins = _p$4;
  const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGlE(loose.len);
  const _p$8 = loose.len;
  const _p$9 = loose.buf;
  let _tmp$3 = 0;
  while (true) {
    const _p$10 = _tmp$3;
    if (_p$10 < _p$8) {
      const _p$11 = _p$9[_p$10];
      const _p$12 = new _M0TP48Kleinrat10atlaspatch3src5atlas6Sprite(_p$11.id, _p$11.h, _p$11.w);
      _p$7.buf[_p$10] = _p$12;
      _tmp$3 = _p$10 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const turned_loose = _p$7;
  const restart = pins.len === 0 ? 0 : 1000;
  const _bind$2 = _M0FP48Kleinrat10atlaspatch3src5atlas13cover__tiling(transposed, turned_pins, turned_loose, pages, stats, 12000 - restart | 0);
  if (_bind$2 === undefined) {
  } else {
    const _Some = _bind$2;
    const _plan = _Some;
    const _tmp$4 = stable.width;
    const _tmp$5 = stable.height;
    const _p$10 = _plan.placements;
    const _p$11 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p$10.len);
    const _p$12 = _p$10.len;
    const _p$13 = _p$10.buf;
    let _tmp$6 = 0;
    while (true) {
      const _p$14 = _tmp$6;
      if (_p$14 < _p$12) {
        const _p$15 = _p$13[_p$14];
        const _p$16 = _M0FP48Kleinrat10atlaspatch3src5atlas16cover__transpose(_p$15);
        _p$11.buf[_p$14] = _p$16;
        _tmp$6 = _p$14 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(_tmp$4, _tmp$5, pages, _p$11);
  }
  if (restart === 0 || stats.cover_nodes !== (24000 - restart | 0)) {
    return undefined;
  }
  const reflect = (p) => new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(p.id, p.page, (stable.width - p.x | 0) - p.w | 0, p.y, p.w, p.h);
  const _p$10 = _M0MPC15array5Array20unsafe__make__uninitGlE(pins.len);
  const _p$11 = pins.len;
  const _p$12 = pins.buf;
  let _tmp$4 = 0;
  while (true) {
    const _p$13 = _tmp$4;
    if (_p$13 < _p$11) {
      const _p$14 = _p$12[_p$13];
      const _p$15 = reflect(_p$14);
      _p$10.buf[_p$13] = _p$15;
      _tmp$4 = _p$13 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0MPC16option6Option3mapGRP48Kleinrat10atlaspatch3src5atlas6LayoutRP48Kleinrat10atlaspatch3src5atlas6LayoutE(_M0FP48Kleinrat10atlaspatch3src5atlas13cover__tiling(stable, _p$10, loose, pages, stats, restart), (plan) => {
    const _tmp$5 = stable.width;
    const _tmp$6 = stable.height;
    const _p$13 = plan.placements;
    const _p$14 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p$13.len);
    const _p$15 = _p$13.len;
    const _p$16 = _p$13.buf;
    let _tmp$7 = 0;
    while (true) {
      const _p$17 = _tmp$7;
      if (_p$17 < _p$15) {
        const _p$18 = _p$16[_p$17];
        const _p$19 = reflect(_p$18);
        _p$14.buf[_p$17] = _p$19;
        _tmp$7 = _p$17 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(_tmp$5, _tmp$6, pages, _p$14);
  });
}
function _M0FP48Kleinrat10atlaspatch3src5atlas17fit__exact__cover(stable, ordered, anchors, pages, stats) {
  if (pages < 1 || (pages > 8 || ordered.len > 96)) {
    return undefined;
  }
  let area = 0n;
  const _bind = ordered.len;
  const _bind$2 = ordered.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const s = _bind$2[_];
      area = BigInt.asUintN(64, area + BigInt.asUintN(64, BigInt(Math.imul(s.w, s.h) | 0)));
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const capacity = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(Math.imul(stable.width, stable.height) | 0)) * BigInt.asUintN(64, BigInt(pages)));
  if (BigInt.asIntN(64, area) > BigInt.asIntN(64, capacity)) {
    return undefined;
  }
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _p$2 = anchors.len;
  const _p$3 = anchors.buf;
  let pins;
  let _tmp$2 = 0;
  while (true) {
    const _p$4 = _tmp$2;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      if (_p$5.page < pages) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp$2 = _p$4 + 1 | 0;
      continue;
    } else {
      pins = _p;
      break;
    }
  }
  if (ordered.len <= pins.len || (ordered.len - pins.len | 0) > 24) {
    return undefined;
  }
  if (BigInt.asIntN(64, area) < BigInt.asIntN(64, capacity)) {
    let _bind_buf = [true, false];
    let _bind_len = 2;
    const _bind$3 = _bind_len;
    const _bind$4 = _bind_buf;
    let _tmp$3 = 0;
    while (true) {
      const _ = _tmp$3;
      if (_ < _bind$3) {
        const horizontal = _bind$4[_];
        _L: {
          const unit = new _M0TPB8MutLocalGiE(_M0FP48Kleinrat10atlaspatch3src5atlas10cover__gcd(stable.width, stable.height));
          const _bind$5 = ordered.len;
          const _bind$6 = ordered.buf;
          let _tmp$4 = 0;
          while (true) {
            const _$2 = _tmp$4;
            if (_$2 < _bind$5) {
              const s = _bind$6[_$2];
              unit.val = _M0FP48Kleinrat10atlaspatch3src5atlas10cover__gcd(unit.val, horizontal ? s.h : s.w);
              _tmp$4 = _$2 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          if (unit.val === 1) {
            break _L;
          }
          let padded_area = 0n;
          const _bind$7 = ordered.len;
          const _bind$8 = ordered.buf;
          let _tmp$5 = 0;
          while (true) {
            const _$2 = _tmp$5;
            if (_$2 < _bind$7) {
              const s = _bind$8[_$2];
              const _tmp$6 = padded_area;
              const _p$4 = s.w;
              const _tmp$7 = Math.imul(((_p$4 + unit.val | 0) - 1 | 0) / unit.val | 0, unit.val) | 0;
              const _p$5 = s.h;
              padded_area = BigInt.asUintN(64, _tmp$6 + BigInt.asUintN(64, BigInt(Math.imul(_tmp$7, Math.imul(((_p$5 + unit.val | 0) - 1 | 0) / unit.val | 0, unit.val) | 0) | 0)));
              _tmp$5 = _$2 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          if (BigInt.asUintN(64, padded_area) !== BigInt.asUintN(64, capacity)) {
            break _L;
          }
          const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGlE(pins.len);
          const _p$5 = pins.len;
          const _p$6 = pins.buf;
          let _tmp$6 = 0;
          while (true) {
            const _p$7 = _tmp$6;
            if (_p$7 < _p$5) {
              const _p$8 = _p$6[_p$7];
              const _tmp$7 = _p$8.id;
              const _tmp$8 = _p$8.page;
              const _tmp$9 = _p$8.x;
              const _tmp$10 = _p$8.y;
              const _p$9 = _p$8.w;
              const _tmp$11 = Math.imul(((_p$9 + unit.val | 0) - 1 | 0) / unit.val | 0, unit.val) | 0;
              const _p$10 = _p$8.h;
              const _p$11 = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(_tmp$7, _tmp$8, _tmp$9, _tmp$10, _tmp$11, Math.imul(((_p$10 + unit.val | 0) - 1 | 0) / unit.val | 0, unit.val) | 0);
              _p$4.buf[_p$7] = _p$11;
              _tmp$6 = _p$7 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          const fixed = _p$4;
          const _bind$9 = _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(stable.width, stable.height, pages, fixed));
          if (_bind$9.$tag === 0) {
            break _L;
          }
          const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGlE(ordered.len);
          const _p$8 = ordered.len;
          const _p$9 = ordered.buf;
          let _tmp$7 = 0;
          while (true) {
            const _p$10 = _tmp$7;
            if (_p$10 < _p$8) {
              const _p$11 = _p$9[_p$10];
              const _tmp$8 = _p$11.id;
              const _p$12 = _p$11.w;
              const _tmp$9 = Math.imul(((_p$12 + unit.val | 0) - 1 | 0) / unit.val | 0, unit.val) | 0;
              const _p$13 = _p$11.h;
              const _p$14 = new _M0TP48Kleinrat10atlaspatch3src5atlas6Sprite(_tmp$8, _tmp$9, Math.imul(((_p$13 + unit.val | 0) - 1 | 0) / unit.val | 0, unit.val) | 0);
              _p$7.buf[_p$10] = _p$14;
              _tmp$7 = _p$10 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          const padded = _p$7;
          const _bind$10 = _M0FP48Kleinrat10atlaspatch3src5atlas12cover__solve(stable, padded, fixed, pages, stats);
          if (_bind$10 === undefined) {
            return undefined;
          } else {
            const _Some = _bind$10;
            const _plan = _Some;
            const _bind$11 = [];
            const original = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas6SpriteEE(_bind$11, 0, 0), undefined);
            const _bind$12 = ordered.len;
            const _bind$13 = ordered.buf;
            let _tmp$8 = 0;
            while (true) {
              const _$2 = _tmp$8;
              if (_$2 < _bind$12) {
                const s = _bind$13[_$2];
                _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(original, s.id, s);
                _tmp$8 = _$2 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            const _p$10 = _plan.placements;
            const _p$11 = _M0MPC15array5Array20unsafe__make__uninitGlE(_p$10.len);
            const _p$12 = _p$10.len;
            const _p$13 = _p$10.buf;
            let _tmp$9 = 0;
            while (true) {
              const _p$14 = _tmp$9;
              if (_p$14 < _p$12) {
                const _p$15 = _p$13[_p$14];
                const _p$16 = _M0MPB3Map2atGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(original, _p$15.id);
                const _p$17 = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(_p$15.id, _p$15.page, _p$15.x, _p$15.y, _p$16.w, _p$16.h);
                _p$11.buf[_p$14] = _p$17;
                _tmp$9 = _p$14 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            const placements = _p$11;
            return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(_plan.width, _plan.height, _plan.pages, placements);
          }
        }
        _tmp$3 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return undefined;
  }
  return _M0FP48Kleinrat10atlaspatch3src5atlas12cover__solve(stable, ordered, pins, pages, stats);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, exhaustive) {
  const strategy = _env._7;
  const stable = _env._6;
  const best_moves = _env._5;
  const best_area = _env._4;
  const optimal = _env._3;
  const best = _env._2;
  const min_pages = _env._1;
  const stats = _env._0;
  const proof = optimal.val ? "lower_bound" : exhaustive ? "exhaustive" : "none";
  return _M0FP48Kleinrat10atlaspatch3src5atlas12make__report(best.val, stable.pages, min_pages, strategy.val, proof, best_moves.val, best_area.val, stats);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env, trial, source) {
  const strategy = _env._9;
  const required_moves = _env._8;
  const stable = _env._7;
  const best_moves = _env._6;
  const budget = _env._5;
  const best_area = _env._4;
  const optimal = _env._3;
  const best = _env._2;
  const min_pages = _env._1;
  const original = _env._0;
  if (trial.pages >= stable.pages || trial.pages > best.val.pages) {
    return undefined;
  }
  let moves = 0;
  let area = 0n;
  const _bind = trial.placements;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const p = _bind$3[_];
      const _bind$4 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(original, p.id);
      if (_bind$4 === undefined) {
      } else {
        const _Some = _bind$4;
        const _old = _Some;
        _L: {
          _L$2: {
            if (_old.x !== p.x) {
              break _L$2;
            } else {
              if (_old.y !== p.y) {
                break _L$2;
              } else {
                if (_old.page !== p.page) {
                  break _L$2;
                }
              }
            }
            break _L;
          }
          moves = moves + 1 | 0;
          if (moves > budget) {
            return undefined;
          }
          area = BigInt.asUintN(64, area + BigInt.asUintN(64, BigInt(Math.imul(p.w, p.h) | 0)));
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (trial.pages < best.val.pages || (moves < best_moves.val || moves === best_moves.val && BigInt.asIntN(64, area) < BigInt.asIntN(64, best_area.val))) {
    strategy.val = source;
    best.val = trial;
    best_moves.val = moves;
    best_area.val = area;
    optimal.val = trial.pages === min_pages && moves === required_moves;
    return;
  } else {
    return;
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7compactN7attemptS7548(_env, released) {
  const stable = _env._6;
  const anchors = _env._5;
  const _env$2 = _env._4;
  const ordered = _env._3;
  const optimal = _env._2;
  const best = _env._1;
  const stats = _env._0;
  if (optimal.val) {
    return undefined;
  }
  const _p = stable.pages - 1 | 0;
  const _p$2 = best.val.pages;
  const limit = _p > _p$2 ? _p$2 : _p;
  let _tmp;
  let _p$3;
  _L: {
    _L$2: {
      const _p$4 = anchors.len;
      const _p$5 = anchors.buf;
      let _tmp$2 = 0;
      while (true) {
        const _p$6 = _tmp$2;
        if (_p$6 < _p$4) {
          const _p$7 = _p$5[_p$6];
          if (_p$7.page >= limit && !_M0MPB3Map8containsGsbE(released, _p$7.id)) {
            _p$3 = true;
            break _L$2;
          }
          _tmp$2 = _p$6 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = false;
      break _L;
    }
    _tmp = _p$3;
  }
  if (_tmp) {
    return undefined;
  }
  stats.trials = stats.trials + 1 | 0;
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(stable.width, stable.height, ordered, anchors, released, limit, false);
  if (_bind === undefined) {
    return;
  } else {
    const _Some = _bind;
    const _candidate = _Some;
    _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _candidate, "release");
    return;
  }
}
function _M0FP48Kleinrat10atlaspatch3src5atlas7compact(stable, ordered, anchors, budget, min_pages, required_moves, previous) {
  const last_page = stable.pages - 1 | 0;
  const _bind = [];
  const original = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind, 0, 0), undefined);
  const _bind$2 = anchors.len;
  const _bind$3 = anchors.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const p = _bind$3[_];
      _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(original, p.id, p);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const best = new _M0TPB8MutLocalGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(stable);
  const best_moves = new _M0TPB8MutLocalGiE(0);
  const best_area = new _M0TPB8MutLocalGlE(0n);
  const optimal = new _M0TPB8MutLocalGbE(false);
  const stats = _M0MP48Kleinrat10atlaspatch3src5atlas11SearchStats3new();
  const strategy = new _M0TPB8MutLocalGsE("stable");
  const _env = { _0: stats, _1: min_pages, _2: best, _3: optimal, _4: best_area, _5: best_moves, _6: stable, _7: strategy };
  const _env$2 = { _0: original, _1: min_pages, _2: best, _3: optimal, _4: best_area, _5: budget, _6: best_moves, _7: stable, _8: required_moves, _9: strategy };
  if (stable.pages > 65536) {
    const counts = _M0MPC15array5Array4makeGiE(65536, 0);
    const areas = _M0MPC15array5Array4makeGiE(65536, 0);
    const _bind$4 = anchors.len;
    const _bind$5 = anchors.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$4) {
        const p = _bind$5[_];
        const _index_14 = p.page;
        if (_index_14 < 0 || _index_14 >= counts.len) {
          $panic();
        }
        const _bind$6 = counts.buf[_index_14] + 1 | 0;
        if (_index_14 < 0 || _index_14 >= counts.len) {
          $panic();
        }
        counts.buf[_index_14] = _bind$6;
        const _index_16 = p.page;
        if (_index_16 < 0 || _index_16 >= areas.len) {
          $panic();
        }
        const _bind$7 = areas.buf[_index_16] + (Math.imul(p.w, p.h) | 0) | 0;
        if (_index_16 < 0 || _index_16 >= areas.len) {
          $panic();
        }
        areas.buf[_index_16] = _bind$7;
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    if ((ordered.len - anchors.len | 0) <= 9) {
      const ranked = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(anchors);
      _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(ranked, (a, b) => {
        const _bind$6 = a.page;
        if (_bind$6 < 0 || _bind$6 >= areas.len) {
          $panic();
        }
        const _tmp$3 = areas.buf[_bind$6];
        const _bind$7 = b.page;
        if (_bind$7 < 0 || _bind$7 >= areas.len) {
          $panic();
        }
        if (_tmp$3 !== areas.buf[_bind$7]) {
          const _bind$8 = a.page;
          if (_bind$8 < 0 || _bind$8 >= areas.len) {
            $panic();
          }
          const _tmp$4 = areas.buf[_bind$8];
          const _bind$9 = b.page;
          if (_bind$9 < 0 || _bind$9 >= areas.len) {
            $panic();
          }
          return _tmp$4 - areas.buf[_bind$9] | 0;
        } else {
          return a.page !== b.page ? b.page - a.page | 0 : _M0MPC16string6String16lexical__compare(a.id, b.id);
        }
      });
      const _bind$6 = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixed(stable, ordered, ranked, 65536, budget, stats);
      if (_bind$6 === undefined) {
      } else {
        const _Some = _bind$6;
        const _plan = _Some;
        _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _plan, "constraints");
        if (optimal.val) {
          return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
        }
      }
    }
    const _p = _M0MPC15array5Array20unsafe__make__uninitGiE(65536);
    let _tmp$3 = 0;
    while (true) {
      const _p$2 = _tmp$3;
      if (_p$2 < 65536) {
        const _p$3 = _p$2;
        _p.buf[_p$2] = _p$3;
        _tmp$3 = _p$2 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _p$2 = _p;
    const _p$3 = new _M0TPB5ArrayGiE([], 0);
    const _p$4 = _p$2.len;
    const _p$5 = _p$2.buf;
    let pages;
    let _tmp$4 = 0;
    while (true) {
      const _p$6 = _tmp$4;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        if (_p$7 < 0 || _p$7 >= counts.len) {
          $panic();
        }
        if (counts.buf[_p$7] > 0) {
          _M0MPC15array5Array4pushGiE(_p$3, _p$7);
        }
        _tmp$4 = _p$6 + 1 | 0;
        continue;
      } else {
        pages = _p$3;
        break;
      }
    }
    _M0MPC15array5Array8sort__byGiE(pages, (a, b) => {
      if (a < 0 || a >= counts.len) {
        $panic();
      }
      const _tmp$5 = counts.buf[a];
      if (b < 0 || b >= counts.len) {
        $panic();
      }
      if (_tmp$5 !== counts.buf[b]) {
        if (a < 0 || a >= counts.len) {
          $panic();
        }
        const _tmp$6 = counts.buf[a];
        if (b < 0 || b >= counts.len) {
          $panic();
        }
        return _tmp$6 - counts.buf[b] | 0;
      } else {
        if (a < 0 || a >= areas.len) {
          $panic();
        }
        const _tmp$6 = areas.buf[a];
        if (b < 0 || b >= areas.len) {
          $panic();
        }
        if (_tmp$6 !== areas.buf[b]) {
          if (a < 0 || a >= areas.len) {
            $panic();
          }
          const _tmp$7 = areas.buf[a];
          if (b < 0 || b >= areas.len) {
            $panic();
          }
          return _tmp$7 - areas.buf[b] | 0;
        } else {
          return b - a | 0;
        }
      }
    });
    const n = stable.pages - 65536 | 0;
    const _p$6 = (pages.len - n | 0) + 1 | 0;
    const _bind$6 = 4 > _p$6 ? _p$6 : 4;
    let _tmp$5 = 0;
    while (true) {
      const offset = _tmp$5;
      if (offset < _bind$6) {
        const _bind$7 = [];
        const chosen = _M0MPB3Map3MapGibE(new _M0TPB9ArrayViewGUibEE(_bind$7, 0, 0), undefined);
        let count = 0;
        const _bind$8 = offset + n | 0;
        let _tmp$6 = offset;
        while (true) {
          const i = _tmp$6;
          if (i < _bind$8) {
            if (i < 0 || i >= pages.len) {
              $panic();
            }
            const page = pages.buf[i];
            _M0MPB3Map3setGibE(chosen, page, true);
            const _tmp$7 = count;
            if (page < 0 || page >= counts.len) {
              $panic();
            }
            count = _tmp$7 + counts.buf[page] | 0;
            _tmp$6 = i + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (count > budget) {
          break;
        }
        const _bind$9 = [];
        const released = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$9, 0, 0), undefined);
        const _bind$10 = anchors.len;
        const _bind$11 = anchors.buf;
        let _tmp$7 = 0;
        while (true) {
          const _ = _tmp$7;
          if (_ < _bind$10) {
            const p = _bind$11[_];
            if (_M0MPB3Map8containsGibE(chosen, p.page)) {
              _M0MPB3Map3setGsbE(released, p.id, true);
            }
            _tmp$7 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        stats.trials = stats.trials + 1 | 0;
        const _bind$12 = _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(stable.width, stable.height, ordered, anchors, released, 65536, false);
        if (_bind$12 === undefined) {
        } else {
          const _Some = _bind$12;
          const _plan = _Some;
          _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _plan, "release");
          break;
        }
        _tmp$5 = offset + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
  }
  if (required_moves > 0) {
    if (previous === undefined) {
    } else {
      const _Some = previous;
      const _old = _Some;
      if (ordered.len > anchors.len) {
        if (ordered.len <= _old.placements.len) {
          let _tmp$2 = 0;
          while (true) {
            const offset = _tmp$2;
            if (offset < 7) {
              _L: {
                const pages = offset < 4 ? offset + 1 | 0 : (last_page - 6 | 0) + offset | 0;
                if (pages < min_pages || (pages > last_page || offset >= 4 && pages <= 4)) {
                  break _L;
                }
                stats.trials = stats.trials + 1 | 0;
                const _bind$4 = _M0FP48Kleinrat10atlaspatch3src5atlas12reuse__slots(_old, ordered, anchors, pages);
                if (_bind$4 === undefined) {
                } else {
                  const _Some$2 = _bind$4;
                  const _plan = _Some$2;
                  _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _plan, "slots");
                  if (optimal.val) {
                    return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
                  }
                }
                break _L;
              }
              _tmp$2 = offset + 1 | 0;
              continue;
            } else {
              break;
            }
          }
        }
      }
    }
  }
  const _bind$4 = [];
  const priority = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$4, 0, 0), undefined);
  stats.trials = stats.trials + 1 | 0;
  const _tmp$2 = stable.width;
  const _tmp$3 = stable.height;
  const _tmp$4 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  const _bind$5 = [];
  const _bind$6 = _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(_tmp$2, _tmp$3, ordered, _tmp$4, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$5, 0, 0), undefined), 65536, false);
  if (_bind$6 === undefined) {
  } else {
    const _Some = _bind$6;
    const _full = _Some;
    _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _full, "rebuild");
    if (optimal.val) {
      return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
    }
    const _bind$7 = _full.placements;
    const _bind$8 = _bind$7.len;
    const _bind$9 = _bind$7.buf;
    let _tmp$5 = 0;
    while (true) {
      const _ = _tmp$5;
      if (_ < _bind$8) {
        const p = _bind$9[_];
        const _bind$10 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(original, p.id);
        if (_bind$10 === undefined) {
        } else {
          const _Some$2 = _bind$10;
          const _old = _Some$2;
          _L: {
            _L$2: {
              if (p.page !== _old.page) {
                break _L$2;
              } else {
                if (p.x !== _old.x) {
                  break _L$2;
                } else {
                  if (p.y !== _old.y) {
                    break _L$2;
                  }
                }
              }
              break _L;
            }
            _M0MPB3Map3setGsbE(priority, p.id, true);
          }
        }
        _tmp$5 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  const ranked = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(anchors);
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(ranked, (a, b) => {
    const _p = a.page === last_page;
    const _p$2 = b.page === last_page;
    if (!(_p === _p$2)) {
      return a.page === last_page ? -1 : 1;
    } else {
      const _p$3 = _M0MPB3Map8containsGsbE(priority, a.id);
      const _p$4 = _M0MPB3Map8containsGsbE(priority, b.id);
      if (!(_p$3 === _p$4)) {
        return _M0MPB3Map8containsGsbE(priority, a.id) ? -1 : 1;
      } else {
        return a.page !== b.page ? b.page - a.page | 0 : _M0MPC16string6String16lexical__compare(a.id, b.id);
      }
    }
  });
  const _env$3 = { _0: stats, _1: best, _2: optimal, _3: ordered, _4: _env$2, _5: anchors, _6: stable };
  if (last_page >= ordered.len) {
    const _p = ordered.len;
    const cutoff = _p > min_pages ? _p : min_pages;
    const _bind$7 = [];
    const required = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$7, 0, 0), undefined);
    const _bind$8 = anchors.len;
    const _bind$9 = anchors.buf;
    let _tmp$5 = 0;
    while (true) {
      const _ = _tmp$5;
      if (_ < _bind$8) {
        const p = _bind$9[_];
        if (p.page >= cutoff) {
          _M0MPB3Map3setGsbE(required, p.id, true);
        }
        _tmp$5 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0FP48Kleinrat10atlaspatch3src5atlas7compactN7attemptS7548(_env$3, required);
    if (optimal.val) {
      return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
    }
  }
  const _bind$7 = [];
  const suffix = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$7, 0, 0), undefined);
  let groups = 0;
  let cursor = last_page;
  while (true) {
    if (cursor >= min_pages && (groups < 3 && !optimal.val)) {
      let next = -1;
      const _bind$8 = anchors.len;
      const _bind$9 = anchors.buf;
      let _tmp$5 = 0;
      while (true) {
        const _ = _tmp$5;
        if (_ < _bind$8) {
          const p = _bind$9[_];
          if (p.page === cursor) {
            _M0MPB3Map3setGsbE(suffix, p.id, true);
          } else {
            if (p.page < cursor) {
              const _p = next;
              const _p$2 = p.page;
              next = _p > _p$2 ? _p : _p$2;
            }
          }
          _tmp$5 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      if (!(suffix.size === 0)) {
        groups = groups + 1 | 0;
        if (cursor !== last_page || suffix.size > 12) {
          _M0FP48Kleinrat10atlaspatch3src5atlas7compactN7attemptS7548(_env$3, suffix);
        }
      }
      cursor = next;
      continue;
    } else {
      break;
    }
  }
  const _p = ranked.len;
  const _bind$8 = 24 > _p ? _p : 24;
  let _tmp$5 = 0;
  while (true) {
    const i = _tmp$5;
    if (i < _bind$8) {
      if (i < 0 || i >= ranked.len) {
        $panic();
      }
      const _bind$9 = [{ _0: ranked.buf[i].id, _1: true }];
      _M0FP48Kleinrat10atlaspatch3src5atlas7compactN7attemptS7548(_env$3, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$9, 0, 1), undefined));
      _tmp$5 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (budget >= 2) {
    const _p$2 = ranked.len;
    const n = 8 > _p$2 ? _p$2 : 8;
    let _tmp$6 = 0;
    while (true) {
      const i = _tmp$6;
      if (i < n) {
        const _bind$9 = i + 1 | 0;
        let _tmp$7 = _bind$9;
        while (true) {
          const j = _tmp$7;
          if (j < n) {
            if (i < 0 || i >= ranked.len) {
              $panic();
            }
            const _tmp$8 = { _0: ranked.buf[i].id, _1: true };
            if (j < 0 || j >= ranked.len) {
              $panic();
            }
            const _bind$10 = [_tmp$8, { _0: ranked.buf[j].id, _1: true }];
            _M0FP48Kleinrat10atlaspatch3src5atlas7compactN7attemptS7548(_env$3, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$10, 0, 2), undefined));
            _tmp$7 = j + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp$6 = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  if (budget >= 3) {
    const _bind$9 = [];
    const prefix = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$9, 0, 0), undefined);
    const _p$2 = budget > 12 ? 12 : budget;
    const _p$3 = ranked.len;
    const n = _p$2 > _p$3 ? _p$3 : _p$2;
    let _tmp$6 = 0;
    while (true) {
      const i = _tmp$6;
      if (i < n) {
        if (i < 0 || i >= ranked.len) {
          $panic();
        }
        _M0MPB3Map3setGsbE(prefix, ranked.buf[i].id, true);
        if (i >= 2) {
          _M0FP48Kleinrat10atlaspatch3src5atlas7compactN7attemptS7548(_env$3, prefix);
        }
        _tmp$6 = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  if (!optimal.val && (ordered.len - anchors.len | 0) <= 9) {
    const _p$2 = ordered.len - 1 | 0;
    const limit = last_page > _p$2 ? _p$2 : last_page;
    let first;
    if (ordered.len <= 9) {
      first = min_pages;
    } else {
      const _p$3 = limit - 2 | 0;
      first = min_pages > _p$3 ? min_pages : _p$3;
    }
    let _tmp$6 = first;
    let _tmp$7 = first <= limit;
    while (true) {
      const pages = _tmp$6;
      const _more = _tmp$7;
      if (_more) {
        const _bind$9 = _M0FP48Kleinrat10atlaspatch3src5atlas10fit__mixed(stable, ordered, ranked, pages, budget, stats);
        if (_bind$9 === undefined) {
        } else {
          const _Some = _bind$9;
          const _candidate = _Some;
          _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _candidate, "constraints");
          if (optimal.val || ordered.len <= 5) {
            break;
          }
        }
        _tmp$6 = pages + 1 | 0;
        _tmp$7 = pages < limit;
        continue;
      } else {
        break;
      }
    }
  }
  if (optimal.val) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
  }
  const _p$2 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteE([], 0);
  const _p$3 = ordered.len;
  const _p$4 = ordered.buf;
  let loose;
  let _tmp$6 = 0;
  while (true) {
    const _p$5 = _tmp$6;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(original, _p$6.id);
      let _tmp$7;
      if (_p$7 === undefined) {
        _tmp$7 = true;
      } else {
        const _p$8 = _p$7;
        const _p$9 = _p$8;
        _tmp$7 = _p$9.page === last_page;
      }
      if (_tmp$7) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$2, _p$6);
      }
      _tmp$6 = _p$5 + 1 | 0;
      continue;
    } else {
      loose = _p$2;
      break;
    }
  }
  if (loose.len >= 2) {
    const _p$5 = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
    const _p$6 = anchors.len;
    const _p$7 = anchors.buf;
    let keep;
    let _tmp$7 = 0;
    while (true) {
      const _p$8 = _tmp$7;
      if (_p$8 < _p$6) {
        const _p$9 = _p$7[_p$8];
        if (_p$9.page !== last_page) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p$5, _p$9);
        }
        _tmp$7 = _p$8 + 1 | 0;
        continue;
      } else {
        keep = _p$5;
        break;
      }
    }
    const by_height = _M0FP48Kleinrat10atlaspatch3src5atlas19sprites__by__height(loose);
    const by_side = _M0MPC15array5Array4copyGRP48Kleinrat10atlaspatch3src5atlas4RectE(loose);
    _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(by_side, (a, b) => {
      const _p$8 = b.w;
      const _p$9 = b.h;
      const _tmp$8 = _p$8 > _p$9 ? _p$8 : _p$9;
      const _p$10 = a.w;
      const _p$11 = a.h;
      const delta = _tmp$8 - (_p$10 > _p$11 ? _p$10 : _p$11) | 0;
      return delta !== 0 ? delta : (Math.imul(a.w, a.h) | 0) !== (Math.imul(b.w, b.h) | 0) ? (Math.imul(b.w, b.h) | 0) - (Math.imul(a.w, a.h) | 0) | 0 : _M0MPC16string6String16lexical__compare(a.id, b.id);
    });
    let _bind_buf = [{ _0: by_height, _1: true, _2: "height_top_left" }, { _0: by_side, _1: false, _2: "long_side_fit" }, { _0: by_height, _1: false, _2: "height_fit" }];
    let _bind_len = 3;
    const _bind$9 = _bind_len;
    const _bind$10 = _bind_buf;
    let _tmp$8 = 0;
    while (true) {
      const _ = _tmp$8;
      if (_ < _bind$9) {
        const _foreach_element = _bind$10[_];
        const _items = _foreach_element._0;
        const _top_left = _foreach_element._1;
        const _label = _foreach_element._2;
        stats.trials = stats.trials + 1 | 0;
        const _tmp$9 = stable.width;
        const _tmp$10 = stable.height;
        const _bind$11 = [];
        const _bind$12 = _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(_tmp$9, _tmp$10, _items, keep, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$11, 0, 0), undefined), last_page, _top_left);
        if (_bind$12 === undefined) {
        } else {
          const _Some = _bind$12;
          const _plan = _Some;
          _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _plan, _label);
          if (optimal.val) {
            return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, false);
          }
        }
        _tmp$8 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  const _bind$9 = _M0FP48Kleinrat10atlaspatch3src5atlas17fit__exact__cover(stable, ordered, anchors, min_pages, stats);
  if (_bind$9 === undefined) {
  } else {
    const _Some = _bind$9;
    const _plan = _Some;
    _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _plan, "exact_cover");
  }
  if (!optimal.val && (ordered.len > 9 && anchors.len <= 64)) {
    const limit = 4 > last_page ? last_page : 4;
    let _tmp$7 = min_pages;
    let _tmp$8 = min_pages <= limit;
    while (true) {
      const pages = _tmp$7;
      const _more = _tmp$8;
      if (_more) {
        const _bind$10 = _M0FP48Kleinrat10atlaspatch3src5atlas12fit__corners(stable, ordered, anchors, pages, budget, stats);
        if (_bind$10 === undefined) {
        } else {
          const _Some = _bind$10;
          const _plan = _Some;
          _M0FP48Kleinrat10atlaspatch3src5atlas7compactN8considerS7547(_env$2, _plan, "corners");
          if (optimal.val) {
            break;
          }
        }
        _tmp$7 = pages + 1 | 0;
        _tmp$8 = pages < limit;
        continue;
      } else {
        break;
      }
    }
  }
  return _M0FP48Kleinrat10atlaspatch3src5atlas7compactN6finishS7546(_env, ordered.len <= 9 && (!stats.node_limit_hit && !stats.region_limit_hit));
}
function _M0FP48Kleinrat10atlaspatch3src5atlas13compact__grid(stable, min_pages) {
  const items = stable.placements;
  if (0 >= items.len) {
    $panic();
  }
  const cell = items.buf[0];
  let _tmp;
  let _p;
  _L: {
    _L$2: {
      const _p$2 = items.len;
      const _p$3 = items.buf;
      let _tmp$2 = 0;
      while (true) {
        const _p$4 = _tmp$2;
        if (_p$4 < _p$2) {
          const _p$5 = _p$3[_p$4];
          if (_p$5.w !== cell.w || (_p$5.h !== cell.h || ((_p$5.x % cell.w | 0) !== 0 || (_p$5.y % cell.h | 0) !== 0))) {
            _p = true;
            break _L$2;
          }
          _tmp$2 = _p$4 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = false;
      break _L;
    }
    _tmp = _p;
  }
  if (_tmp) {
    return undefined;
  }
  const columns = stable.width / cell.w | 0;
  const capacity = Math.imul(columns, stable.height / cell.h | 0) | 0;
  const _p$2 = 1 + ((items.len - 1 | 0) / capacity | 0) | 0;
  const pages = min_pages > _p$2 ? min_pages : _p$2;
  if (pages === stable.pages) {
    return stable;
  }
  const occupied = _M0MPC15array5Array4makeGbE(items.len, false);
  const _bind = items.len;
  const _bind$2 = items.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind) {
      const p = _bind$2[_];
      const slot = BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, BigInt(p.page)) * BigInt.asUintN(64, BigInt(capacity))) + BigInt.asUintN(64, BigInt((Math.imul(p.y / cell.h | 0, columns) | 0) + (p.x / cell.w | 0) | 0)));
      if (p.page < pages && BigInt.asIntN(64, slot) < BigInt.asIntN(64, BigInt.asUintN(64, BigInt(items.len)))) {
        const _bind$3 = Number(BigInt.asIntN(32, slot)) | 0;
        if (_bind$3 < 0 || _bind$3 >= occupied.len) {
          $panic();
        }
        occupied.buf[_bind$3] = true;
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const cursor = new _M0TPB8MutLocalGiE(0);
  const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGlE(items.len);
  const _p$4 = items.len;
  const _p$5 = items.buf;
  let _tmp$3 = 0;
  while (true) {
    const _p$6 = _tmp$3;
    if (_p$6 < _p$4) {
      const _p$7 = _p$5[_p$6];
      let _p$8;
      let _p$9;
      _L$2: {
        _L$3: {
          if (_p$7.page < pages) {
            _p$9 = _p$7;
            break _L$3;
          }
          while (true) {
            const _p$10 = cursor.val;
            if (_p$10 < 0 || _p$10 >= occupied.len) {
              $panic();
            }
            if (occupied.buf[_p$10]) {
              cursor.val = cursor.val + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          const _p$10 = cursor.val / capacity | 0;
          const _p$11 = cursor.val % capacity | 0;
          cursor.val = cursor.val + 1 | 0;
          _p$8 = new _M0TP48Kleinrat10atlaspatch3src5atlas9Placement(_p$7.id, _p$10, Math.imul(_p$11 % columns | 0, cell.w) | 0, Math.imul(_p$11 / columns | 0, cell.h) | 0, _p$7.w, _p$7.h);
          break _L$2;
        }
        _p$8 = _p$9;
      }
      _p$3.buf[_p$6] = _p$8;
      _tmp$3 = _p$6 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const placements = _p$3;
  return new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(stable.width, stable.height, pages, placements);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas17compaction__floor(pages, anchors, area_floor, budget) {
  const counts = _M0MPC15array5Array4makeGiE(pages, 0);
  const _bind = anchors.len;
  const _bind$2 = anchors.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const p = _bind$2[_];
      const _index_12 = p.page;
      if (_index_12 < 0 || _index_12 >= counts.len) {
        $panic();
      }
      const _bind$3 = counts.buf[_index_12] + 1 | 0;
      if (_index_12 < 0 || _index_12 >= counts.len) {
        $panic();
      }
      counts.buf[_index_12] = _bind$3;
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let remaining = pages;
  let required = 0;
  while (true) {
    let _tmp$2;
    if (remaining > area_floor) {
      const _bind$3 = remaining - 1 | 0;
      if (_bind$3 < 0 || _bind$3 >= counts.len) {
        $panic();
      }
      _tmp$2 = counts.buf[_bind$3] <= (budget - required | 0);
    } else {
      _tmp$2 = false;
    }
    if (_tmp$2) {
      remaining = remaining - 1 | 0;
      const _tmp$3 = required;
      const _bind$3 = remaining;
      if (_bind$3 < 0 || _bind$3 >= counts.len) {
        $panic();
      }
      required = _tmp$3 + counts.buf[_bind$3] | 0;
      continue;
    } else {
      break;
    }
  }
  return { _0: remaining, _1: required };
}
function _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einner(w, h, sprites, previous, move_budget) {
  if (w <= 0 || (h <= 0 || (w > 16384 || h > 16384))) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7817;
  }
  if (move_budget < 0) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7818;
  }
  const _bind = [];
  const required = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas6SpriteEE(_bind, 0, 0), undefined);
  let area = 0n;
  let wide_height = 0n;
  let tall_width = 0n;
  let large = 0n;
  const _bind$2 = sprites.len;
  const _bind$3 = sprites.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const s = _bind$3[_];
      if (s.id === "" || _M0MPB3Map8containsGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(required, s.id)) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7819;
      }
      if (s.w <= 0 || (s.h <= 0 || (s.w > w || s.h > h))) {
        return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err(`sprite does not fit: ${s.id}`);
      }
      _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(required, s.id, s);
      area = BigInt.asUintN(64, area + BigInt.asUintN(64, BigInt(Math.imul(s.w, s.h) | 0)));
      if (s.w > (w / 2 | 0)) {
        wide_height = BigInt.asUintN(64, wide_height + BigInt.asUintN(64, BigInt(s.h)));
      }
      if (s.h > (h / 2 | 0)) {
        tall_width = BigInt.asUintN(64, tall_width + BigInt.asUintN(64, BigInt(s.w)));
      }
      if (s.w > (w / 2 | 0) && s.h > (h / 2 | 0)) {
        large = BigInt.asUintN(64, large + 1n);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const anchors = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas9PlacementE([], 0);
  if (previous === undefined) {
  } else {
    const _Some = previous;
    const _old = _Some;
    if (_old.width !== w || _old.height !== h) {
      return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7820;
    }
    const _bind$4 = _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(_old);
    if (_bind$4.$tag === 0) {
      const _Err = _bind$4;
      const _msg = _Err._0;
      return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE3Err(_msg);
    }
    const _bind$5 = _old.placements;
    const _bind$6 = _bind$5.len;
    const _bind$7 = _bind$5.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$6) {
        const p = _bind$7[_];
        const _bind$8 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas6SpriteE(required, p.id);
        if (_bind$8 === undefined) {
        } else {
          const _Some$2 = _bind$8;
          const _s = _Some$2;
          if (_s.w === p.w) {
            if (_s.h === p.h) {
              _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(anchors, p);
            }
          }
        }
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(anchors, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  const capacity = BigInt.asUintN(64, BigInt(Math.imul(w, h) | 0));
  if (capacity === 0n) {
    $panic();
  }
  const _p = BigInt.asUintN(64, BigInt.asIntN(64, BigInt.asUintN(64, BigInt.asUintN(64, area + capacity) - 1n)) / BigInt.asIntN(64, capacity));
  const _p$2 = large;
  const _p$3 = BigInt.asIntN(64, _p) > BigInt.asIntN(64, _p$2) ? _p : _p$2;
  const _tmp$2 = BigInt.asUintN(64, BigInt(h));
  if (_tmp$2 === 0n) {
    $panic();
  }
  const _p$4 = BigInt.asUintN(64, BigInt.asIntN(64, BigInt.asUintN(64, BigInt.asUintN(64, wide_height + BigInt.asUintN(64, BigInt(h))) - 1n)) / BigInt.asIntN(64, _tmp$2));
  const _tmp$3 = BigInt.asUintN(64, BigInt(w));
  if (_tmp$3 === 0n) {
    $panic();
  }
  const _p$5 = BigInt.asUintN(64, BigInt.asIntN(64, BigInt.asUintN(64, BigInt.asUintN(64, tall_width + BigInt.asUintN(64, BigInt(w))) - 1n)) / BigInt.asIntN(64, _tmp$3));
  const _p$6 = BigInt.asIntN(64, _p$4) > BigInt.asIntN(64, _p$5) ? _p$4 : _p$5;
  const lower = BigInt.asIntN(64, _p$3) > BigInt.asIntN(64, _p$6) ? _p$3 : _p$6;
  if (BigInt.asIntN(64, lower) > BigInt.asIntN(64, 65536n)) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7821;
  }
  const ordered = anchors.len === sprites.len ? undefined : _M0FP48Kleinrat10atlaspatch3src5atlas17sprites__by__area(sprites);
  let greedy;
  if (ordered === undefined) {
    let pages = 0;
    const _bind$4 = anchors.len;
    const _bind$5 = anchors.buf;
    let _tmp$4 = 0;
    while (true) {
      const _ = _tmp$4;
      if (_ < _bind$4) {
        const p = _bind$5[_];
        const _p$7 = pages;
        const _p$8 = p.page + 1 | 0;
        pages = _p$7 > _p$8 ? _p$7 : _p$8;
        _tmp$4 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    greedy = new _M0TP48Kleinrat10atlaspatch3src5atlas6Layout(w, h, pages, anchors);
  } else {
    const _Some = ordered;
    const _sorted = _Some;
    const loose = _sorted.len - anchors.len | 0;
    let scratch;
    if (!(anchors.len === 0) && loose <= 9) {
      scratch = loose;
    } else {
      const _p$7 = anchors.len;
      const _p$8 = move_budget > _p$7 ? _p$7 : move_budget;
      scratch = 65536 > _p$8 ? _p$8 : 65536;
    }
    const _bind$4 = [];
    const _bind$5 = _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, _sorted, anchors, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$4, 0, 0), undefined), 65536 + scratch | 0, false);
    if (_bind$5 === undefined) {
      _L: {
        _L$2: {
          if (previous === undefined) {
            break _L$2;
          } else {
            const _Some$2 = previous;
            const _old = _Some$2;
            const _bind$6 = _M0FP48Kleinrat10atlaspatch3src5atlas12reuse__slots(_old, _sorted, anchors, 65536);
            if (_bind$6 === undefined) {
              break _L$2;
            } else {
              const _Some$3 = _bind$6;
              greedy = _Some$3;
            }
          }
          break _L;
        }
        return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7822;
      }
    } else {
      const _Some$2 = _bind$5;
      greedy = _Some$2;
    }
  }
  let locked;
  _L: {
    _L$2: {
      if (BigInt.asIntN(64, BigInt.asUintN(64, BigInt(greedy.pages))) > BigInt.asIntN(64, lower)) {
        if (previous === undefined) {
          break _L$2;
        } else {
          const _Some = previous;
          const _old = _Some;
          if (ordered === undefined) {
            break _L$2;
          } else {
            const _Some$2 = ordered;
            const _sorted = _Some$2;
            let _tmp$4;
            let _p$7;
            _L$3: {
              _L$4: {
                const _p$8 = anchors.len;
                const _p$9 = anchors.buf;
                let _tmp$5 = 0;
                while (true) {
                  const _p$10 = _tmp$5;
                  if (_p$10 < _p$8) {
                    const _p$11 = _p$9[_p$10];
                    if (!(_p$11.page < (greedy.pages - 1 | 0))) {
                      _p$7 = false;
                      break _L$4;
                    }
                    _tmp$5 = _p$10 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                _tmp$4 = true;
                break _L$3;
              }
              _tmp$4 = _p$7;
            }
            if (_tmp$4) {
              const _bind$4 = _M0FP48Kleinrat10atlaspatch3src5atlas12reuse__slots(_old, _sorted, anchors, greedy.pages - 1 | 0);
              if (_bind$4 === undefined) {
                break _L$2;
              } else {
                const _Some$3 = _bind$4;
                locked = _Some$3;
              }
            } else {
              break _L$2;
            }
          }
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    locked = greedy;
  }
  let stable;
  _L$2: {
    _L$3: {
      if (BigInt.asIntN(64, BigInt.asUintN(64, BigInt(locked.pages))) > BigInt.asIntN(64, lower)) {
        if (locked.pages <= 65536) {
          if (!(anchors.len === 0)) {
            if (ordered === undefined) {
              break _L$3;
            } else {
              const _Some = ordered;
              const _sorted = _Some;
              if ((_sorted.len - anchors.len | 0) >= 2) {
                let _tmp$4;
                let _p$7;
                _L$4: {
                  _L$5: {
                    const _p$8 = anchors.len;
                    const _p$9 = anchors.buf;
                    let _tmp$5 = 0;
                    while (true) {
                      const _p$10 = _tmp$5;
                      if (_p$10 < _p$8) {
                        const _p$11 = _p$9[_p$10];
                        if (!(_p$11.page < (Number(BigInt.asIntN(32, lower)) | 0))) {
                          _p$7 = false;
                          break _L$5;
                        }
                        _tmp$5 = _p$10 + 1 | 0;
                        continue;
                      } else {
                        break;
                      }
                    }
                    _tmp$4 = true;
                    break _L$4;
                  }
                  _tmp$4 = _p$7;
                }
                if (_tmp$4) {
                  const _tmp$5 = _M0FP48Kleinrat10atlaspatch3src5atlas19sprites__by__height(_sorted);
                  const _bind$4 = [];
                  const _bind$5 = _M0FP48Kleinrat10atlaspatch3src5atlas15arrange_2einner(w, h, _tmp$5, anchors, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$4, 0, 0), undefined), Number(BigInt.asIntN(32, lower)) | 0, true);
                  if (_bind$5 === undefined) {
                    break _L$3;
                  } else {
                    const _Some$2 = _bind$5;
                    stable = _Some$2;
                  }
                } else {
                  break _L$3;
                }
              } else {
                break _L$3;
              }
            }
          } else {
            break _L$3;
          }
        } else {
          break _L$3;
        }
      } else {
        break _L$3;
      }
      break _L$2;
    }
    stable = locked;
  }
  const _bind$4 = BigInt.asIntN(64, BigInt.asUintN(64, BigInt(stable.pages))) <= BigInt.asIntN(64, lower) || anchors.len === 0 ? { _0: Number(BigInt.asIntN(32, lower)) | 0, _1: 0 } : _M0FP48Kleinrat10atlaspatch3src5atlas17compaction__floor(stable.pages, anchors, Number(BigInt.asIntN(32, lower)) | 0, move_budget);
  const _min_pages = _bind$4._0;
  const _required_moves = _bind$4._1;
  if (stable.pages <= 65536 && (move_budget === 0 || (anchors.len === 0 || _min_pages === stable.pages))) {
    const proof = _min_pages === stable.pages ? "lower_bound" : "none";
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE2Ok(_M0FP48Kleinrat10atlaspatch3src5atlas12make__report(stable, stable.pages, _min_pages, "stable", proof, 0, 0n, _M0MP48Kleinrat10atlaspatch3src5atlas11SearchStats3new()));
  }
  const _bind$5 = _M0FP48Kleinrat10atlaspatch3src5atlas13compact__grid(stable, _min_pages);
  if (_bind$5 === undefined) {
  } else {
    const _Some = _bind$5;
    const _plan = _Some;
    if (_plan.pages <= 65536) {
      let moves = 0;
      let cost = 0n;
      const _bind$6 = anchors.len;
      const _bind$7 = anchors.buf;
      let _tmp$4 = 0;
      while (true) {
        const _ = _tmp$4;
        if (_ < _bind$6) {
          const p = _bind$7[_];
          if (p.page >= _plan.pages) {
            moves = moves + 1 | 0;
            cost = BigInt.asUintN(64, cost + BigInt.asUintN(64, BigInt(Math.imul(p.w, p.h) | 0)));
          }
          _tmp$4 = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE2Ok(_M0FP48Kleinrat10atlaspatch3src5atlas12make__report(_plan, stable.pages, _plan.pages, "grid", "grid", moves, cost, _M0MP48Kleinrat10atlaspatch3src5atlas11SearchStats3new()));
    }
  }
  const report = _M0FP48Kleinrat10atlaspatch3src5atlas7compact(stable, _M0MPC16option6Option16unwrap__or__elseGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas6SpriteEE(ordered, () => _M0FP48Kleinrat10atlaspatch3src5atlas17sprites__by__area(sprites)), anchors, move_budget, _min_pages, _required_moves, previous);
  if (report.layout.pages > 65536) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einnerN6constrS7823;
  }
  return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10PackReportsE2Ok(report);
}
function _M0IP48Kleinrat10atlaspatch3src5atlas15PlacementChangePC14json6ToJson8to__jsonN4sideS7911(p) {
  if (p === undefined) {
    return _M0FPC14json4null;
  } else {
    const _Some = p;
    const _value = _Some;
    return _M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas9PlacementE(_value);
  }
}
function _M0IP48Kleinrat10atlaspatch3src5atlas15PlacementChangePC14json6ToJson8to__json(self) {
  const _p = self.id;
  const _bind = [{ _0: "id", _1: new _M0DTPC14json4Json6String(_p) }, { _0: "before", _1: _M0IP48Kleinrat10atlaspatch3src5atlas15PlacementChangePC14json6ToJson8to__jsonN4sideS7911(self.before) }, { _0: "after", _1: _M0IP48Kleinrat10atlaspatch3src5atlas15PlacementChangePC14json6ToJson8to__jsonN4sideS7911(self.after) }, { _0: "moved", _1: _M0IPC14bool4BoolPC14json6ToJson8to__json(self.moved) }, { _0: "resized", _1: _M0IPC14bool4BoolPC14json6ToJson8to__json(self.resized) }];
  const _p$2 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 5), undefined);
  return new _M0DTPC14json4Json6Object(_p$2);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas16diff__placements(before, after) {
  if (before.width !== after.width || before.height !== after.height) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas16diff__placementsN6constrS7917;
  }
  let _bind_buf = [before, after];
  let _bind_len = 2;
  const _bind = _bind_len;
  const _bind$2 = _bind_buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const plan = _bind$2[_];
      const _bind$3 = _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(plan);
      if (_bind$3.$tag === 0) {
        const _Err = _bind$3;
        const _message = _Err._0;
        return new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE3Err(_message);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$3 = [];
  const unmatched = _M0MPB3Map3MapGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(new _M0TPB9ArrayViewGUsRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_bind$3, 0, 0), undefined);
  const _bind$4 = before.placements;
  const _bind$5 = _bind$4.len;
  const _bind$6 = _bind$4.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$5) {
      const p = _bind$6[_];
      _M0MPB3Map3setGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(unmatched, p.id, p);
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const changes = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeE([], 0);
  const _bind$7 = after.placements;
  const _bind$8 = _bind$7.len;
  const _bind$9 = _bind$7.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$8) {
      const p = _bind$9[_];
      const _bind$10 = _M0MPB3Map3getGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(unmatched, p.id);
      if (_bind$10 === undefined) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(changes, new _M0TP48Kleinrat10atlaspatch3src5atlas15PlacementChange(p.id, undefined, p, false, false));
      } else {
        const _Some = _bind$10;
        const _old = _Some;
        _M0MPB3Map6removeGsRP48Kleinrat10atlaspatch3src5atlas9PlacementE(unmatched, p.id);
        const moved = _old.page !== p.page || (_old.x !== p.x || _old.y !== p.y);
        const resized = _old.w !== p.w || _old.h !== p.h;
        if (moved || resized) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(changes, new _M0TP48Kleinrat10atlaspatch3src5atlas15PlacementChange(p.id, _old, p, moved, resized));
        }
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(unmatched);
  while (true) {
    const _bind$10 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
    if (_bind$10 === undefined) {
      break;
    } else {
      const _Some = _bind$10;
      const _x = _Some;
      const _id = _x._0;
      const _old = _x._1;
      _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(changes, new _M0TP48Kleinrat10atlaspatch3src5atlas15PlacementChange(_id, _old, undefined, false, false));
      continue;
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(changes, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  return new _M0DTPB6ResultGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEsE2Ok(changes);
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12diff__layout(before, after) {
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas16diff__placements(before, after);
  let changes;
  if (_bind.$tag === 0) {
    const _Err = _bind;
    const _message = _Err._0;
    return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffsE3Err(_message);
  } else {
    const _Ok = _bind;
    changes = _Ok._0;
  }
  const added = new _M0TPB5ArrayGsE([], 0);
  const removed = new _M0TPB5ArrayGsE([], 0);
  const moved = new _M0TPB5ArrayGsE([], 0);
  const resized = new _M0TPB5ArrayGsE([], 0);
  const _bind$2 = changes.len;
  const _bind$3 = changes.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const change = _bind$3[_];
      const _bind$4 = change.before;
      if (_bind$4 === undefined) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(added, change.id);
      } else {
        const _bind$5 = change.after;
        if (_bind$5 === undefined) {
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(removed, change.id);
        } else {
          if (change.moved) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(moved, change.id);
          }
          if (change.resized) {
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(resized, change.id);
          }
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffsE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas10LayoutDiff(after.placements.len - added.len | 0, added, removed, moved, resized));
}
function _M0IP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionPC14json6ToJson8to__json(self) {
  const _bind = self.selected;
  let _tmp;
  if (_bind === undefined) {
    _tmp = _M0FPC14json4null;
  } else {
    const _Some = _bind;
    const _id = _Some;
    _tmp = _M0FPC14json8to__jsonGsE(_id);
  }
  const _bind$2 = [{ _0: "selected", _1: _tmp }, { _0: "frontier", _1: _M0FPC14json8to__jsonGRPB5ArrayGsEE(self.frontier) }, { _0: "feasible", _1: _M0FPC14json8to__jsonGRPB5ArrayGsEE(self.feasible) }, { _0: "rule", _1: _M0FPC14json8to__jsonGsE(self.rule) }];
  const _p = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$2, 0, 4), undefined);
  return new _M0DTPC14json4Json6Object(_p);
}
function _M0MP48Kleinrat10atlaspatch3src5atlas15UpdateCandidate9dominates(a, b) {
  return a.pages <= b.pages && (a.anchor_moves <= b.anchor_moves && (BigInt.asIntN(64, a.moved_area) <= BigInt.asIntN(64, b.moved_area) && (BigInt.asIntN(64, a.transfer_bytes) <= BigInt.asIntN(64, b.transfer_bytes) && (a.pages < b.pages || (a.anchor_moves < b.anchor_moves || (BigInt.asIntN(64, a.moved_area) < BigInt.asIntN(64, b.moved_area) || BigInt.asIntN(64, a.transfer_bytes) < BigInt.asIntN(64, b.transfer_bytes)))))));
}
function _M0FP48Kleinrat10atlaspatch3src5atlas12dense__ranks(values) {
  _M0MPC15array5Array4sortGlE(values);
  const _bind = [];
  const ranks = _M0MPB3Map3MapGliE(new _M0TPB9ArrayViewGUliEE(_bind, 0, 0), undefined);
  const _bind$2 = values.len;
  const _bind$3 = values.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const value = _bind$3[_];
      if (!_M0MPB3Map8containsGliE(ranks, value)) {
        _M0MPB3Map3setGliE(ranks, value, ranks.size);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return ranks;
}
function _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einner(candidates, policy, max_pages, max_anchor_moves, max_moved_area, max_transfer_bytes) {
  if (max_pages < 0 || (max_anchor_moves < 0 || (BigInt.asIntN(64, max_moved_area) < BigInt.asIntN(64, 0n) || BigInt.asIntN(64, max_transfer_bytes) < BigInt.asIntN(64, 0n)))) {
    return _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einnerN6constrS7992;
  }
  const _bind = [];
  const ids = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind, 0, 0), undefined);
  const feasible = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE([], 0);
  const _bind$2 = candidates.len;
  const _bind$3 = candidates.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const c = _bind$3[_];
      let _tmp$2;
      const _p = c.id;
      if (_p === "") {
        _tmp$2 = true;
      } else {
        _tmp$2 = _M0MPB3Map8containsGsbE(ids, c.id);
      }
      if (_tmp$2) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einnerN6constrS7993;
      }
      _M0MPB3Map3setGsbE(ids, c.id, true);
      if (c.pages < 0 || (c.anchor_moves < 0 || (BigInt.asIntN(64, c.moved_area) < BigInt.asIntN(64, 0n) || BigInt.asIntN(64, c.transfer_bytes) < BigInt.asIntN(64, 0n)))) {
        return _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einnerN6constrS7994;
      }
      if (c.pages <= max_pages && (c.anchor_moves <= max_anchor_moves && (BigInt.asIntN(64, c.moved_area) <= BigInt.asIntN(64, max_moved_area) && BigInt.asIntN(64, c.transfer_bytes) <= BigInt.asIntN(64, max_transfer_bytes)))) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(feasible, c);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array8sort__byGRP48Kleinrat10atlaspatch3src5atlas4RectE(feasible, (a, b) => _M0MPC16string6String16lexical__compare(a.id, b.id));
  const _p = new _M0TPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE([], 0);
  const _p$2 = feasible.len;
  const _p$3 = feasible.buf;
  let frontier;
  let _tmp$2 = 0;
  while (true) {
    const _p$4 = _tmp$2;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      let _tmp$3;
      let _p$6;
      _L: {
        _L$2: {
          const _p$7 = feasible.len;
          const _p$8 = feasible.buf;
          let _tmp$4 = 0;
          while (true) {
            const _p$9 = _tmp$4;
            if (_p$9 < _p$7) {
              const _p$10 = _p$8[_p$9];
              if (_M0MP48Kleinrat10atlaspatch3src5atlas15UpdateCandidate9dominates(_p$10, _p$5)) {
                _p$6 = true;
                break _L$2;
              }
              _tmp$4 = _p$9 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$3 = false;
          break _L;
        }
        _tmp$3 = _p$6;
      }
      if (!_tmp$3) {
        _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(_p, _p$5);
      }
      _tmp$2 = _p$4 + 1 | 0;
      continue;
    } else {
      frontier = _p;
      break;
    }
  }
  let rule;
  let order;
  _L: {
    switch (policy) {
      case 0: {
        rule = "pages, transfer_bytes, anchor_moves, moved_area, id";
        order = new _M0TPB5ArrayGiE([0, 3, 1, 2], 4);
        break _L;
      }
      case 1: {
        rule = "transfer_bytes, pages, anchor_moves, moved_area, id";
        order = new _M0TPB5ArrayGiE([3, 0, 1, 2], 4);
        break _L;
      }
      case 2: {
        rule = "anchor_moves, moved_area, pages, transfer_bytes, id";
        order = new _M0TPB5ArrayGiE([1, 2, 0, 3], 4);
        break _L;
      }
      default: {
        rule = "worst dense rank, sum of dense ranks, transfer_bytes, pages, anchor_moves, moved_area, id";
        order = new _M0TPB5ArrayGiE([3, 0, 1, 2], 4);
        break _L;
      }
    }
  }
  const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGlE(frontier.len);
  const _p$5 = frontier.len;
  const _p$6 = frontier.buf;
  let _tmp$3 = 0;
  while (true) {
    const _p$7 = _tmp$3;
    if (_p$7 < _p$5) {
      const _p$8 = _p$6[_p$7];
      const _p$9 = new _M0TPB5ArrayGlE([BigInt.asUintN(64, BigInt(_p$8.pages)), BigInt.asUintN(64, BigInt(_p$8.anchor_moves)), _p$8.moved_area, _p$8.transfer_bytes], 4);
      _p$4.buf[_p$7] = _p$9;
      _tmp$3 = _p$7 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const metrics = _p$4;
  let ranks;
  if (policy === 3) {
    const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGlE(4);
    let _tmp$4 = 0;
    while (true) {
      const _p$8 = _tmp$4;
      if (_p$8 < 4) {
        const _p$9 = _M0MPC15array5Array20unsafe__make__uninitGlE(metrics.len);
        const _p$10 = metrics.len;
        const _p$11 = metrics.buf;
        let _tmp$5 = 0;
        while (true) {
          const _p$12 = _tmp$5;
          if (_p$12 < _p$10) {
            const _p$13 = _p$11[_p$12];
            if (_p$8 < 0 || _p$8 >= _p$13.len) {
              $panic();
            }
            const _p$14 = _p$13.buf[_p$8];
            _p$9.buf[_p$12] = _p$14;
            _tmp$5 = _p$12 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _p$12 = _M0FP48Kleinrat10atlaspatch3src5atlas12dense__ranks(_p$9);
        _p$7.buf[_p$8] = _p$12;
        _tmp$4 = _p$8 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    ranks = _p$7;
  } else {
    ranks = new _M0TPB5ArrayGRPB3MapGliEE([], 0);
  }
  let best = undefined;
  let selected = undefined;
  const _bind$4 = metrics.len;
  const _bind$5 = metrics.buf;
  let _tmp$4 = 0;
  while (true) {
    const i = _tmp$4;
    if (i < _bind$4) {
      const values = _bind$5[i];
      _L$2: {
        const key = new _M0TPB5ArrayGlE([], 0);
        if (!(ranks.len === 0)) {
          let worst = 0;
          let total = 0n;
          const _bind$6 = ranks.len;
          const _bind$7 = ranks.buf;
          let _tmp$5 = 0;
          while (true) {
            const k = _tmp$5;
            if (k < _bind$6) {
              const table = _bind$7[k];
              if (k < 0 || k >= values.len) {
                $panic();
              }
              const rank = _M0MPB3Map2atGliE(table, values.buf[k]);
              const _p$7 = worst;
              worst = _p$7 > rank ? _p$7 : rank;
              total = BigInt.asUintN(64, total + BigInt.asUintN(64, BigInt(rank)));
              _tmp$5 = k + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(key, BigInt.asUintN(64, BigInt(worst)));
          _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(key, total);
        }
        const _bind$6 = order.len;
        const _bind$7 = order.buf;
        let _tmp$5 = 0;
        while (true) {
          const _ = _tmp$5;
          if (_ < _bind$6) {
            const index = _bind$7[_];
            if (index < 0 || index >= values.len) {
              $panic();
            }
            _M0MPC15array5Array4pushGUiRP48Kleinrat10atlaspatch3src5atlas9PlacementEE(key, values.buf[index]);
            _tmp$5 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _bind$8 = best;
        if (_bind$8 === undefined) {
        } else {
          const _Some = _bind$8;
          const _old = _Some;
          if (_M0MPC15array5Array16lexical__compareGlE(key, _old) >= 0) {
            break _L$2;
          }
        }
        best = key;
        if (i < 0 || i >= frontier.len) {
          $panic();
        }
        selected = frontier.buf[i].id;
        break _L$2;
      }
      _tmp$4 = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$6 = selected;
  const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGlE(feasible.len);
  const _p$8 = feasible.len;
  const _p$9 = feasible.buf;
  let _tmp$5 = 0;
  while (true) {
    const _p$10 = _tmp$5;
    if (_p$10 < _p$8) {
      const _p$11 = _p$9[_p$10];
      const _p$12 = _p$11.id;
      _p$7.buf[_p$10] = _p$12;
      _tmp$5 = _p$10 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$7 = _p$7;
  const _p$10 = _M0MPC15array5Array20unsafe__make__uninitGlE(frontier.len);
  const _p$11 = frontier.len;
  const _p$12 = frontier.buf;
  let _tmp$6 = 0;
  while (true) {
    const _p$13 = _tmp$6;
    if (_p$13 < _p$11) {
      const _p$14 = _p$12[_p$13];
      const _p$15 = _p$14.id;
      _p$10.buf[_p$13] = _p$15;
      _tmp$6 = _p$13 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$8 = _p$10;
  return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionsE2Ok(new _M0TP48Kleinrat10atlaspatch3src5atlas14UpdateDecision(_bind$6, _bind$8, _bind$7, rule));
}
function _M0IP48Kleinrat10atlaspatch3src6bridge14RegionsRequestPC14json8FromJson10from__json(_x_232, _x_233) {
  let _de_width_237 = undefined;
  let _de_tile_236 = undefined;
  let _de_runs_235 = undefined;
  let _de_height_234 = undefined;
  if (_x_232.$tag === 6) {
    const _Object = _x_232;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "width");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "width";
      const _bind$2 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_233, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_width_237 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "height");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "height";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_233, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_height_234 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "tile");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "tile";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_233, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_tile_236 = _tmp;
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "runs");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "runs";
      const _bind$5 = _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas7TileRunE(__v, new _M0DTPC14json13DecodeContext3Key(_x_233, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_runs_235 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_233, "Expected object to deserialize RegionsRequest"));
  }
  const _bind = _de_width_237;
  let _de_width_237$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_233, "Missing field width"));
  } else {
    const _Some = _bind;
    _de_width_237$2 = _Some;
  }
  const _bind$2 = _de_tile_236;
  let _de_tile_236$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_233, "Missing field tile"));
  } else {
    const _Some = _bind$2;
    _de_tile_236$2 = _Some;
  }
  const _bind$3 = _de_runs_235;
  let _de_runs_235$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_233, "Missing field runs"));
  } else {
    const _Some = _bind$3;
    _de_runs_235$2 = _Some;
  }
  const _bind$4 = _de_height_234;
  let _de_height_234$2;
  if (_bind$4 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_233, "Missing field height"));
  } else {
    const _Some = _bind$4;
    _de_height_234$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src6bridge14RegionsRequest(_de_width_237$2, _de_height_234$2, _de_tile_236$2, _de_runs_235$2));
}
function _M0IP48Kleinrat10atlaspatch3src6bridge14VariantRequestPC14json8FromJson10from__json(_x_202, _x_203) {
  let _de_target_keys_208 = _M0DTPC16option6OptionGORPB3MapGssEE4None__;
  let _de_extra_moves_207 = _M0DTPC16option6OptionGOiE4None__;
  let _de_before_keys_206 = _M0DTPC16option6OptionGORPB3MapGssEE4None__;
  let _de_before_205 = undefined;
  let _de_after_204 = undefined;
  if (_x_202.$tag === 6) {
    const _Object = _x_202;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "before");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "before";
      const _bind$2 = _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_203, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_before_205 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "after");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "after";
      const _bind$3 = _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_203, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_after_204 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "extra_moves");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "extra_moves";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_203, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_extra_moves_207 = new _M0DTPC16option6OptionGOiE4Some(_tmp);
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "before_keys");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "before_keys";
      const _bind$5 = _M0IPB3MapPC14json8FromJson10from__jsonGsE(__v, new _M0DTPC14json13DecodeContext3Key(_x_203, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_before_keys_206 = new _M0DTPC16option6OptionGORPB3MapGssEE4Some(_tmp);
    }
    const _bind$5 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "target_keys");
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const __v = _Some;
      const _p = "target_keys";
      const _bind$6 = _M0IPB3MapPC14json8FromJson10from__jsonGsE(__v, new _M0DTPC14json13DecodeContext3Key(_x_203, _p));
      let _tmp;
      if (_bind$6.$tag === 1) {
        const _ok = _bind$6;
        _tmp = _ok._0;
      } else {
        return _bind$6;
      }
      _de_target_keys_208 = new _M0DTPC16option6OptionGORPB3MapGssEE4Some(_tmp);
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_203, "Expected object to deserialize VariantRequest"));
  }
  const _bind = _de_target_keys_208;
  let _de_target_keys_208$2;
  if (_bind.$tag === 1) {
    const _Some = _bind;
    _de_target_keys_208$2 = _Some._0;
  } else {
    _de_target_keys_208$2 = undefined;
  }
  const _bind$2 = _de_extra_moves_207;
  let _de_extra_moves_207$2;
  if (_bind$2.$tag === 1) {
    const _Some = _bind$2;
    _de_extra_moves_207$2 = _Some._0;
  } else {
    _de_extra_moves_207$2 = undefined;
  }
  const _bind$3 = _de_before_keys_206;
  let _de_before_keys_206$2;
  if (_bind$3.$tag === 1) {
    const _Some = _bind$3;
    _de_before_keys_206$2 = _Some._0;
  } else {
    _de_before_keys_206$2 = undefined;
  }
  const _bind$4 = _de_before_205;
  let _de_before_205$2;
  if (_bind$4 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_203, "Missing field before"));
  } else {
    const _Some = _bind$4;
    _de_before_205$2 = _Some;
  }
  const _bind$5 = _de_after_204;
  let _de_after_204$2;
  if (_bind$5 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_203, "Missing field after"));
  } else {
    const _Some = _bind$5;
    _de_after_204$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src6bridge14VariantRequest(_de_before_205$2, _de_after_204$2, _de_extra_moves_207$2, _de_before_keys_206$2, _de_target_keys_208$2));
}
function _M0IP48Kleinrat10atlaspatch3src6bridge14CompareRequestPC14json8FromJson10from__json(_x_187, _x_188) {
  let _de_before_190 = undefined;
  let _de_after_189 = undefined;
  if (_x_187.$tag === 6) {
    const _Object = _x_187;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "before");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "before";
      const _bind$2 = _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_188, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_before_190 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "after");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "after";
      const _bind$3 = _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_188, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_after_189 = _tmp;
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_188, "Expected object to deserialize CompareRequest"));
  }
  const _bind = _de_before_190;
  let _de_before_190$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_188, "Missing field before"));
  } else {
    const _Some = _bind;
    _de_before_190$2 = _Some;
  }
  const _bind$2 = _de_after_189;
  let _de_after_189$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_188, "Missing field after"));
  } else {
    const _Some = _bind$2;
    _de_after_189$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src6bridge14CompareRequest(_de_before_190$2, _de_after_189$2));
}
function _M0IP48Kleinrat10atlaspatch3src6bridge7RequestPC14json8FromJson10from__json(_x_157, _x_158) {
  let _de_width_163 = undefined;
  let _de_sprites_162 = undefined;
  let _de_previous_161 = _M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4None__;
  let _de_move_budget_160 = _M0DTPC16option6OptionGOiE4None__;
  let _de_height_159 = undefined;
  if (_x_157.$tag === 6) {
    const _Object = _x_157;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "width");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "width";
      const _bind$2 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_158, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_width_163 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "height");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "height";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_158, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_height_159 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "sprites");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "sprites";
      const _bind$4 = _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas6SpriteE(__v, new _M0DTPC14json13DecodeContext3Key(_x_158, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_sprites_162 = _tmp;
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "previous");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "previous";
      const _bind$5 = _M0IP48Kleinrat10atlaspatch3src5atlas6LayoutPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_158, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_previous_161 = new _M0DTPC16option6OptionGORP48Kleinrat10atlaspatch3src5atlas6LayoutE4Some(_tmp);
    }
    const _bind$5 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "move_budget");
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const __v = _Some;
      const _p = "move_budget";
      const _bind$6 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_158, _p));
      let _tmp;
      if (_bind$6.$tag === 1) {
        const _ok = _bind$6;
        _tmp = _ok._0;
      } else {
        return _bind$6;
      }
      _de_move_budget_160 = new _M0DTPC16option6OptionGOiE4Some(_tmp);
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_158, "Expected object to deserialize Request"));
  }
  const _bind = _de_width_163;
  let _de_width_163$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_158, "Missing field width"));
  } else {
    const _Some = _bind;
    _de_width_163$2 = _Some;
  }
  const _bind$2 = _de_sprites_162;
  let _de_sprites_162$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_158, "Missing field sprites"));
  } else {
    const _Some = _bind$2;
    _de_sprites_162$2 = _Some;
  }
  const _bind$3 = _de_previous_161;
  let _de_previous_161$2;
  if (_bind$3.$tag === 1) {
    const _Some = _bind$3;
    _de_previous_161$2 = _Some._0;
  } else {
    _de_previous_161$2 = undefined;
  }
  const _bind$4 = _de_move_budget_160;
  let _de_move_budget_160$2;
  if (_bind$4.$tag === 1) {
    const _Some = _bind$4;
    _de_move_budget_160$2 = _Some._0;
  } else {
    _de_move_budget_160$2 = undefined;
  }
  const _bind$5 = _de_height_159;
  let _de_height_159$2;
  if (_bind$5 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_158, "Missing field height"));
  } else {
    const _Some = _bind$5;
    _de_height_159$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge7RequestRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src6bridge7Request(_de_width_163$2, _de_height_159$2, _de_sprites_162$2, _de_previous_161$2, _de_move_budget_160$2));
}
function _M0IP48Kleinrat10atlaspatch3src6bridge13UploadRequestPC14json8FromJson10from__json(_x_122, _x_123) {
  let _de_width_129 = undefined;
  let _de_tile_128 = undefined;
  let _de_runs_127 = undefined;
  let _de_max_calls_126 = _M0DTPC16option6OptionGOiE4None__;
  let _de_height_125 = undefined;
  let _de_call_cost_124 = _M0DTPC16option6OptionGOiE4None__;
  if (_x_122.$tag === 6) {
    const _Object = _x_122;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "width");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "width";
      const _bind$2 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_123, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_width_129 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "height");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "height";
      const _bind$3 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_123, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_height_125 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "tile");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "tile";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_123, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_tile_128 = _tmp;
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "runs");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "runs";
      const _bind$5 = _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas7TileRunE(__v, new _M0DTPC14json13DecodeContext3Key(_x_123, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_runs_127 = _tmp;
    }
    const _bind$5 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "call_cost");
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const __v = _Some;
      const _p = "call_cost";
      const _bind$6 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_123, _p));
      let _tmp;
      if (_bind$6.$tag === 1) {
        const _ok = _bind$6;
        _tmp = _ok._0;
      } else {
        return _bind$6;
      }
      _de_call_cost_124 = new _M0DTPC16option6OptionGOiE4Some(_tmp);
    }
    const _bind$6 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "max_calls");
    if (_bind$6 === undefined) {
    } else {
      const _Some = _bind$6;
      const __v = _Some;
      const _p = "max_calls";
      const _bind$7 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_123, _p));
      let _tmp;
      if (_bind$7.$tag === 1) {
        const _ok = _bind$7;
        _tmp = _ok._0;
      } else {
        return _bind$7;
      }
      _de_max_calls_126 = new _M0DTPC16option6OptionGOiE4Some(_tmp);
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_123, "Expected object to deserialize UploadRequest"));
  }
  const _bind = _de_width_129;
  let _de_width_129$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_123, "Missing field width"));
  } else {
    const _Some = _bind;
    _de_width_129$2 = _Some;
  }
  const _bind$2 = _de_tile_128;
  let _de_tile_128$2;
  if (_bind$2 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_123, "Missing field tile"));
  } else {
    const _Some = _bind$2;
    _de_tile_128$2 = _Some;
  }
  const _bind$3 = _de_runs_127;
  let _de_runs_127$2;
  if (_bind$3 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_123, "Missing field runs"));
  } else {
    const _Some = _bind$3;
    _de_runs_127$2 = _Some;
  }
  const _bind$4 = _de_max_calls_126;
  let _de_max_calls_126$2;
  if (_bind$4.$tag === 1) {
    const _Some = _bind$4;
    _de_max_calls_126$2 = _Some._0;
  } else {
    _de_max_calls_126$2 = undefined;
  }
  const _bind$5 = _de_height_125;
  let _de_height_125$2;
  if (_bind$5 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_123, "Missing field height"));
  } else {
    const _Some = _bind$5;
    _de_height_125$2 = _Some;
  }
  const _bind$6 = _de_call_cost_124;
  let _de_call_cost_124$2;
  if (_bind$6.$tag === 1) {
    const _Some = _bind$6;
    _de_call_cost_124$2 = _Some._0;
  } else {
    _de_call_cost_124$2 = undefined;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src6bridge13UploadRequest(_de_width_129$2, _de_height_125$2, _de_tile_128$2, _de_runs_127$2, _de_call_cost_124$2, _de_max_calls_126$2));
}
function _M0IP48Kleinrat10atlaspatch3src6bridge15DecisionRequestPC14json8FromJson10from__json(_x_87, _x_88) {
  let _de_strategy_94 = undefined;
  let _de_max_transfer_bytes_93 = _M0DTPC16option6OptionGOlE4None__;
  let _de_max_pages_92 = _M0DTPC16option6OptionGOiE4None__;
  let _de_max_moved_area_91 = _M0DTPC16option6OptionGOlE4None__;
  let _de_max_anchor_moves_90 = _M0DTPC16option6OptionGOiE4None__;
  let _de_candidates_89 = undefined;
  if (_x_87.$tag === 6) {
    const _Object = _x_87;
    const __map = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(__map, "strategy");
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const __v = _Some;
      const _p = "strategy";
      const _bind$2 = _M0IPC16string6StringPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_88, _p));
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        return _bind$2;
      }
      _de_strategy_94 = _tmp;
    }
    const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "candidates");
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const __v = _Some;
      const _p = "candidates";
      const _bind$3 = _M0IPC15array5ArrayPC14json8FromJson10from__jsonGRP48Kleinrat10atlaspatch3src5atlas15UpdateCandidateE(__v, new _M0DTPC14json13DecodeContext3Key(_x_88, _p));
      let _tmp;
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _tmp = _ok._0;
      } else {
        return _bind$3;
      }
      _de_candidates_89 = _tmp;
    }
    const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "max_pages");
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const __v = _Some;
      const _p = "max_pages";
      const _bind$4 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_88, _p));
      let _tmp;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _tmp = _ok._0;
      } else {
        return _bind$4;
      }
      _de_max_pages_92 = new _M0DTPC16option6OptionGOiE4Some(_tmp);
    }
    const _bind$4 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "max_anchor_moves");
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const __v = _Some;
      const _p = "max_anchor_moves";
      const _bind$5 = _M0IPC13int3IntPC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_88, _p));
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp = _ok._0;
      } else {
        return _bind$5;
      }
      _de_max_anchor_moves_90 = new _M0DTPC16option6OptionGOiE4Some(_tmp);
    }
    const _bind$5 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "max_moved_area");
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const __v = _Some;
      const _p = "max_moved_area";
      const _bind$6 = _M0IPC15int645Int64PC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_88, _p));
      let _tmp;
      if (_bind$6.$tag === 1) {
        const _ok = _bind$6;
        _tmp = _ok._0;
      } else {
        return _bind$6;
      }
      _de_max_moved_area_91 = new _M0DTPC16option6OptionGOlE4Some(_tmp);
    }
    const _bind$6 = _M0MPB3Map3getGsRPC14json4JsonE(__map, "max_transfer_bytes");
    if (_bind$6 === undefined) {
    } else {
      const _Some = _bind$6;
      const __v = _Some;
      const _p = "max_transfer_bytes";
      const _bind$7 = _M0IPC15int645Int64PC14json8FromJson10from__json(__v, new _M0DTPC14json13DecodeContext3Key(_x_88, _p));
      let _tmp;
      if (_bind$7.$tag === 1) {
        const _ok = _bind$7;
        _tmp = _ok._0;
      } else {
        return _bind$7;
      }
      _de_max_transfer_bytes_93 = new _M0DTPC16option6OptionGOlE4Some(_tmp);
    }
  } else {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_88, "Expected object to deserialize DecisionRequest"));
  }
  const _bind = _de_strategy_94;
  let _de_strategy_94$2;
  if (_bind === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_88, "Missing field strategy"));
  } else {
    const _Some = _bind;
    _de_strategy_94$2 = _Some;
  }
  const _bind$2 = _de_max_transfer_bytes_93;
  let _de_max_transfer_bytes_93$2;
  if (_bind$2.$tag === 1) {
    const _Some = _bind$2;
    _de_max_transfer_bytes_93$2 = _Some._0;
  } else {
    _de_max_transfer_bytes_93$2 = undefined;
  }
  const _bind$3 = _de_max_pages_92;
  let _de_max_pages_92$2;
  if (_bind$3.$tag === 1) {
    const _Some = _bind$3;
    _de_max_pages_92$2 = _Some._0;
  } else {
    _de_max_pages_92$2 = undefined;
  }
  const _bind$4 = _de_max_moved_area_91;
  let _de_max_moved_area_91$2;
  if (_bind$4.$tag === 1) {
    const _Some = _bind$4;
    _de_max_moved_area_91$2 = _Some._0;
  } else {
    _de_max_moved_area_91$2 = undefined;
  }
  const _bind$5 = _de_max_anchor_moves_90;
  let _de_max_anchor_moves_90$2;
  if (_bind$5.$tag === 1) {
    const _Some = _bind$5;
    _de_max_anchor_moves_90$2 = _Some._0;
  } else {
    _de_max_anchor_moves_90$2 = undefined;
  }
  const _bind$6 = _de_candidates_89;
  let _de_candidates_89$2;
  if (_bind$6 === undefined) {
    return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE3Err(_M0MPC14json13DecodeContext5error(_x_88, "Missing field candidates"));
  } else {
    const _Some = _bind$6;
    _de_candidates_89$2 = _Some;
  }
  return new _M0DTPC16result6ResultGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestRPC14json15JsonDecodeErrorE2Ok(new _M0TP48Kleinrat10atlaspatch3src6bridge15DecisionRequest(_de_strategy_94$2, _de_candidates_89$2, _de_max_pages_92$2, _de_max_anchor_moves_90$2, _de_max_moved_area_91$2, _de_max_transfer_bytes_93$2));
}
function _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(message) {
  const _bind = [{ _0: "error", _1: new _M0DTPC14json4Json6String(message) }];
  const _p = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 1), undefined);
  return _M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json6Object(_p), false, 0, undefined);
}
function _M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(value, keys) {
  if (value.$tag === 6) {
    const _Object = value;
    const _fields = _Object._0;
    const _bind = keys.len;
    const _bind$2 = keys.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind) {
        const key = _bind$2[_];
        _L: {
          _L$2: {
            const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, key);
            if (_bind$3 === undefined) {
              break _L$2;
            } else {
              const _Some = _bind$3;
              const _x = _Some;
              if (_x.$tag === 3) {
                const _Number = _x;
                const _n = _Number._0;
                if (_n !== _M0MPC16double6Double5trunc(_n)) {
                  return false;
                }
              } else {
                break _L$2;
              }
            }
            break _L;
          }
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return true;
  } else {
    return false;
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge14integer__items(value, field, keys) {
  if (value.$tag === 6) {
    const _Object = value;
    const _fields = _Object._0;
    const _bind = _M0MPB3Map3getGsRPC14json4JsonE(_fields, field);
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _x = _Some;
      if (_x.$tag === 5) {
        const _Array = _x;
        const _items = _Array._0;
        const _p = _items.len;
        const _p$2 = _items.buf;
        let _tmp = 0;
        while (true) {
          const _p$3 = _tmp;
          if (_p$3 < _p) {
            const _p$4 = _p$2[_p$3];
            if (!_M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(_p$4, keys)) {
              return false;
            }
            _tmp = _p$3 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return true;
      } else {
        return false;
      }
    }
  } else {
    return false;
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(value) {
  return _M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(value, new _M0TPB5ArrayGsE(["width", "height", "pages"], 3)) && _M0FP48Kleinrat10atlaspatch3src6bridge14integer__items(value, "placements", new _M0TPB5ArrayGsE(["page", "x", "y", "w", "h"], 5));
}
function _M0FP48Kleinrat10atlaspatch3src6bridge14variants__json(text) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, true, false);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      _L$3: {
        _L$4: {
          if (value.$tag === 6) {
            const _Object = value;
            const _fields = _Object._0;
            const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "before");
            if (_bind$2 === undefined) {
              break _L$4;
            } else {
              const _Some = _bind$2;
              const _before = _Some;
              const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "after");
              if (_bind$3 === undefined) {
                break _L$4;
              } else {
                const _Some$2 = _bind$3;
                const _after = _Some$2;
                if (_M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(value, new _M0TPB5ArrayGsE(["extra_moves"], 1))) {
                  if (_M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(_before)) {
                    if (_M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(_after)) {
                      const _bind$4 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge14VariantRequestE(value, undefined);
                      if (_bind$4.$tag === 1) {
                        const _ok = _bind$4;
                        req = _ok._0;
                      } else {
                        const _err = _bind$4;
                        _try_err = _err._0;
                        break _L$2;
                      }
                    } else {
                      break _L$4;
                    }
                  } else {
                    break _L$4;
                  }
                } else {
                  break _L$4;
                }
              }
            }
          } else {
            break _L$4;
          }
          break _L$3;
        }
        return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid variant geometry");
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid variant request");
  }
  const _tmp = req.before;
  const _tmp$2 = req.after;
  const _tmp$3 = req.before_keys;
  const _bind = [];
  const _tmp$4 = _M0MPC16option6Option10unwrap__orGlE(_tmp$3, _M0MPB3Map3MapGssE(new _M0TPB9ArrayViewGUssEE(_bind, 0, 0), undefined));
  const _tmp$5 = req.target_keys;
  const _bind$2 = [];
  const _bind$3 = _M0FP48Kleinrat10atlaspatch3src5atlas24update__variants_2einner(_tmp, _tmp$2, _tmp$4, _M0MPC16option6Option10unwrap__orGlE(_tmp$5, _M0MPB3Map3MapGssE(new _M0TPB9ArrayViewGUssEE(_bind$2, 0, 0), undefined)), _M0MPC16option6Option10unwrap__orGiE(req.extra_moves, 0));
  if (_bind$3.$tag === 1) {
    const _Ok = _bind$3;
    const _variants = _Ok._0;
    return _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas13LayoutVariantEE(_variants), false, 0, undefined);
  } else {
    const _Err = _bind$3;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge13uploads__json(text) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, false, false);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      if (!_M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(value, new _M0TPB5ArrayGsE(["width", "height", "tile", "call_cost", "max_calls"], 5)) || !_M0FP48Kleinrat10atlaspatch3src6bridge14integer__items(value, "runs", new _M0TPB5ArrayGsE(["row", "start", "end"], 3))) {
        return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid integer in upload request");
      }
      const _bind$2 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge13UploadRequestE(value, undefined);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        req = _ok._0;
      } else {
        const _err = _bind$2;
        _try_err = _err._0;
        break _L$2;
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid upload request JSON");
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas21plan__uploads_2einner(req.width, req.height, req.tile, req.runs, _M0MPC16option6Option10unwrap__orGiE(req.call_cost, 256), _M0MPC16option6Option10unwrap__orGiE(req.max_calls, 32));
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _plan = _Ok._0;
    return _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas10UploadPlanE(_plan), false, 0, undefined);
  } else {
    const _Err = _bind;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge17decision__integer(fields, key, wide, required) {
  const _bind = _M0MPB3Map3getGsRPC14json4JsonE(fields, key);
  if (_bind === undefined) {
    if (required) {
      const _bind$2 = `missing ${key}`;
      const _bind$3 = _M0FPB4failGuE(new _M0TPC16string10StringView(_bind$2, 0, _bind$2.length), "src/bridge/decision.mbt:12:7-12:29@Kleinrat/atlaspatch");
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _ok._0;
      } else {
        return _bind$3;
      }
    }
    return new _M0DTPC16result6ResultGuRPC15error5ErrorE2Ok(undefined);
  } else {
    const _Some = _bind;
    const _value = _Some;
    let digits;
    _L: {
      _L$2: {
        switch (_value.$tag) {
          case 3: {
            const _Number = _value;
            const _n = _Number._0;
            const _x = _Number._1;
            if (_x === undefined) {
              break _L$2;
            } else {
              const _Some$2 = _x;
              const _s = _Some$2;
              if (_n <= 9007199254740991) {
                digits = _s;
              } else {
                break _L$2;
              }
            }
            break;
          }
          case 4: {
            const _String = _value;
            const _s = _String._0;
            if (wide) {
              digits = _s;
            } else {
              break _L$2;
            }
            break;
          }
          default: {
            break _L$2;
          }
        }
        break _L;
      }
      const _bind$2 = `invalid integer ${key}`;
      const _bind$3 = _M0FPB4failGsE(new _M0TPC16string10StringView(_bind$2, 0, _bind$2.length), "src/bridge/decision.mbt:19:10-19:40@Kleinrat/atlaspatch");
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        digits = _ok._0;
      } else {
        return _bind$3;
      }
    }
    let _tmp;
    if (digits === "") {
      _tmp = true;
    } else {
      const _p = _M0MPC16string6String4iter(digits);
      let _tmp$2;
      while (true) {
        const _p$2 = _M0MPB4Iter4nextGcE(_p);
        if (_p$2 === -1) {
          _tmp$2 = true;
          break;
        } else {
          const _p$3 = _p$2;
          const _p$4 = _p$3;
          if (_p$4 >= 48 && _p$4 <= 57) {
          } else {
            _tmp$2 = false;
            break;
          }
          continue;
        }
      }
      _tmp = !_tmp$2;
    }
    if (_tmp) {
      const _bind$2 = `expected nonnegative integer ${key}`;
      const _bind$3 = _M0FPB4failGuE(new _M0TPC16string10StringView(_bind$2, 0, _bind$2.length), "src/bridge/decision.mbt:22:5-22:48@Kleinrat/atlaspatch");
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        _ok._0;
      } else {
        return _bind$3;
      }
    }
    return wide ? new _M0DTPC16result6ResultGuRPC15error5ErrorE2Ok(_M0MPB3Map3setGsRPC14json4JsonE(fields, key, _M0FPC14json8to__jsonGsE(digits))) : new _M0DTPC16result6ResultGuRPC15error5ErrorE2Ok(undefined);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge14decision__json(text) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, true, true);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      _L$3: {
        _L$4: {
          if (value.$tag === 6) {
            const _Object = value;
            const _fields = _Object._0;
            _L$5: {
              _L$6: {
                const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "candidates");
                if (_bind$2 === undefined) {
                  break _L$6;
                } else {
                  const _Some = _bind$2;
                  const _x = _Some;
                  if (_x.$tag === 5) {
                    const _Array = _x;
                    const _items = _Array._0;
                    const _bind$3 = _items.len;
                    const _bind$4 = _items.buf;
                    let _tmp = 0;
                    while (true) {
                      const _ = _tmp;
                      if (_ < _bind$3) {
                        const item = _bind$4[_];
                        if (item.$tag === 6) {
                          const _Object$2 = item;
                          const _costs = _Object$2._0;
                          let _bind_buf = ["pages", "anchor_moves", "moved_area", "transfer_bytes"];
                          let _bind_len = 4;
                          const _bind$5 = _bind_len;
                          const _bind$6 = _bind_buf;
                          let _tmp$2 = 0;
                          while (true) {
                            const _$2 = _tmp$2;
                            if (_$2 < _bind$5) {
                              const key = _bind$6[_$2];
                              const _bind$7 = _M0FP48Kleinrat10atlaspatch3src6bridge17decision__integer(_costs, key, key === "moved_area" || key === "transfer_bytes", true);
                              if (_bind$7.$tag === 1) {
                                const _ok = _bind$7;
                                _ok._0;
                              } else {
                                const _err = _bind$7;
                                _try_err = _err._0;
                                break _L$2;
                              }
                              _tmp$2 = _$2 + 1 | 0;
                              continue;
                            } else {
                              break;
                            }
                          }
                        } else {
                          return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid candidate");
                        }
                        _tmp = _ + 1 | 0;
                        continue;
                      } else {
                        break;
                      }
                    }
                    let _bind_buf = ["max_pages", "max_anchor_moves", "max_moved_area", "max_transfer_bytes"];
                    let _bind_len = 4;
                    const _bind$5 = _bind_len;
                    const _bind$6 = _bind_buf;
                    let _tmp$2 = 0;
                    while (true) {
                      const _ = _tmp$2;
                      if (_ < _bind$5) {
                        const key = _bind$6[_];
                        const _bind$7 = _M0FP48Kleinrat10atlaspatch3src6bridge17decision__integer(_fields, key, key === "max_moved_area" || key === "max_transfer_bytes", false);
                        if (_bind$7.$tag === 1) {
                          const _ok = _bind$7;
                          _ok._0;
                        } else {
                          const _err = _bind$7;
                          _try_err = _err._0;
                          break _L$2;
                        }
                        _tmp$2 = _ + 1 | 0;
                        continue;
                      } else {
                        break;
                      }
                    }
                    const _bind$7 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge15DecisionRequestE(value, undefined);
                    if (_bind$7.$tag === 1) {
                      const _ok = _bind$7;
                      req = _ok._0;
                    } else {
                      const _err = _bind$7;
                      _try_err = _err._0;
                      break _L$2;
                    }
                  } else {
                    break _L$6;
                  }
                }
                break _L$5;
              }
              break _L$4;
            }
          } else {
            break _L$4;
          }
          break _L$3;
        }
        return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("expected a candidates array");
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid decision request; check integer costs, limits and IDs");
  }
  const _bind = req.strategy;
  let policy;
  switch (_bind) {
    case "memory": {
      policy = 0;
      break;
    }
    case "traffic": {
      policy = 1;
      break;
    }
    case "stable": {
      policy = 2;
      break;
    }
    case "balanced": {
      policy = 3;
      break;
    }
    default: {
      return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("unknown decision strategy");
    }
  }
  const _bind$2 = _M0FP48Kleinrat10atlaspatch3src5atlas22choose__update_2einner(req.candidates, policy, _M0MPC16option6Option10unwrap__orGiE(req.max_pages, 2147483647), _M0MPC16option6Option10unwrap__orGiE(req.max_anchor_moves, 2147483647), _M0MPC16option6Option10unwrap__orGlE(req.max_moved_area, 9223372036854775807n), _M0MPC16option6Option10unwrap__orGlE(req.max_transfer_bytes, 9223372036854775807n));
  if (_bind$2.$tag === 1) {
    const _Ok = _bind$2;
    const _result = _Ok._0;
    return _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas14UpdateDecisionE(_result), false, 0, undefined);
  } else {
    const _Err = _bind$2;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge16layout__response(text, report) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, false, false);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      if (value.$tag === 6) {
        const _Object = value;
        const _fields = _Object._0;
        _L$3: {
          _L$4: {
            const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "previous");
            if (_bind$2 === undefined) {
              break _L$4;
            } else {
              const _Some = _bind$2;
              const _x = _Some;
              if (_x.$tag === 0) {
                _M0MPB3Map6removeGsRPC14json4JsonE(_fields, "previous");
              } else {
                break _L$4;
              }
            }
            break _L$3;
          }
        }
      }
      if (!_M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(value, new _M0TPB5ArrayGsE(["width", "height", "move_budget"], 3)) || !_M0FP48Kleinrat10atlaspatch3src6bridge14integer__items(value, "sprites", new _M0TPB5ArrayGsE(["w", "h"], 2))) {
        return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("dimensions and move_budget must be integers");
      }
      if (value.$tag === 6) {
        const _Object = value;
        const _fields = _Object._0;
        const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "previous");
        if (_bind$2 === undefined) {
        } else {
          const _Some = _bind$2;
          const _old = _Some;
          if (!_M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(_old)) {
            return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid previous layout geometry");
          }
        }
      }
      const _bind$2 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge7RequestE(value, undefined);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        req = _ok._0;
      } else {
        const _err = _bind$2;
        _try_err = _err._0;
        break _L$2;
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid request JSON");
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas26pack__with__report_2einner(req.width, req.height, req.sprites, req.previous, _M0MPC16option6Option10unwrap__orGiE(req.move_budget, 0));
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _result = _Ok._0;
    return report ? _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas10PackReportE(_result), false, 0, undefined) : _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(_result.layout), false, 0, undefined);
  } else {
    const _Err = _bind;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge12layout__json(text) {
  return _M0FP48Kleinrat10atlaspatch3src6bridge16layout__response(text, false);
}
function _M0FP48Kleinrat10atlaspatch3src6bridge20layout__report__json(text) {
  return _M0FP48Kleinrat10atlaspatch3src6bridge16layout__response(text, true);
}
function _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparison(text) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, false, false);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      _L$3: {
        _L$4: {
          if (value.$tag === 6) {
            const _Object = value;
            const _fields = _Object._0;
            const _bind$2 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "before");
            if (_bind$2 === undefined) {
              break _L$4;
            } else {
              const _Some = _bind$2;
              const _before = _Some;
              const _bind$3 = _M0MPB3Map3getGsRPC14json4JsonE(_fields, "after");
              if (_bind$3 === undefined) {
                break _L$4;
              } else {
                const _Some$2 = _bind$3;
                const _after = _Some$2;
                if (_M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(_before)) {
                  if (_M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(_after)) {
                    const _bind$4 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestE(value, undefined);
                    if (_bind$4.$tag === 1) {
                      const _ok = _bind$4;
                      req = _ok._0;
                    } else {
                      const _err = _bind$4;
                      _try_err = _err._0;
                      break _L$2;
                    }
                  } else {
                    break _L$4;
                  }
                } else {
                  break _L$4;
                }
              }
            }
          } else {
            break _L$4;
          }
          break _L$3;
        }
        return _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparisonN6constrS8419;
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparisonN6constrS8418;
  }
  return new _M0DTPB6ResultGRP48Kleinrat10atlaspatch3src6bridge14CompareRequestsE2Ok(req);
}
function _M0FP48Kleinrat10atlaspatch3src6bridge10diff__json(text) {
  const _bind = _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparison(text);
  let req;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    req = _Ok._0;
  } else {
    const _Err = _bind;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
  const _bind$2 = _M0FP48Kleinrat10atlaspatch3src5atlas12diff__layout(req.before, req.after);
  if (_bind$2.$tag === 1) {
    const _Ok = _bind$2;
    const _delta = _Ok._0;
    return _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRP48Kleinrat10atlaspatch3src5atlas10LayoutDiffE(_delta), false, 0, undefined);
  } else {
    const _Err = _bind$2;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge13changes__json(text) {
  const _bind = _M0FP48Kleinrat10atlaspatch3src6bridge16read__comparison(text);
  let req;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    req = _Ok._0;
  } else {
    const _Err = _bind;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
  const _bind$2 = _M0FP48Kleinrat10atlaspatch3src5atlas16diff__placements(req.before, req.after);
  if (_bind$2.$tag === 1) {
    const _Ok = _bind$2;
    const _changes = _Ok._0;
    return _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas15PlacementChangeEE(_changes), false, 0, undefined);
  } else {
    const _Err = _bind$2;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge14validate__json(text) {
  let plan;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, false, false);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      if (!_M0FP48Kleinrat10atlaspatch3src6bridge15integer__layout(value)) {
        return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid layout geometry");
      }
      const _bind$2 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src5atlas6LayoutE(value, undefined);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        plan = _ok._0;
      } else {
        const _err = _bind$2;
        _try_err = _err._0;
        break _L$2;
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid layout JSON");
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas16validate__layout(plan);
  if (_bind.$tag === 1) {
    return "null";
  } else {
    const _Err = _bind;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
function _M0FP48Kleinrat10atlaspatch3src6bridge13regions__json(text) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(text, 0, text.length), 128, false, false);
      let value;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        value = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      if (!_M0FP48Kleinrat10atlaspatch3src6bridge15integer__fields(value, new _M0TPB5ArrayGsE(["width", "height", "tile"], 3)) || !_M0FP48Kleinrat10atlaspatch3src6bridge14integer__items(value, "runs", new _M0TPB5ArrayGsE(["row", "start", "end"], 3))) {
        return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("page dimensions, tile and run coordinates must be integers");
      }
      const _bind$2 = _M0FPC14json10from__jsonGRP48Kleinrat10atlaspatch3src6bridge14RegionsRequestE(value, undefined);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        req = _ok._0;
      } else {
        const _err = _bind$2;
        _try_err = _err._0;
        break _L$2;
      }
      break _L;
    }
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json("invalid tile run request JSON");
  }
  const _bind = _M0FP48Kleinrat10atlaspatch3src5atlas14patch__regions(req.width, req.height, req.tile, req.runs);
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _regions = _Ok._0;
    return _M0MPC14json4Json17stringify_2einner(_M0FPC14json8to__jsonGRPB5ArrayGRP48Kleinrat10atlaspatch3src5atlas11PatchRegionEE(_regions), false, 0, undefined);
  } else {
    const _Err = _bind;
    const _message = _Err._0;
    return _M0FP48Kleinrat10atlaspatch3src6bridge11error__json(_message);
  }
}
export { _M0FP48Kleinrat10atlaspatch3src6bridge14variants__json as variants_json, _M0FP48Kleinrat10atlaspatch3src6bridge13uploads__json as uploads_json, _M0FP48Kleinrat10atlaspatch3src6bridge14decision__json as decision_json, _M0FP48Kleinrat10atlaspatch3src6bridge12layout__json as layout_json, _M0FP48Kleinrat10atlaspatch3src6bridge20layout__report__json as layout_report_json, _M0FP48Kleinrat10atlaspatch3src6bridge10diff__json as diff_json, _M0FP48Kleinrat10atlaspatch3src6bridge13changes__json as changes_json, _M0FP48Kleinrat10atlaspatch3src6bridge14validate__json as validate_json, _M0FP48Kleinrat10atlaspatch3src6bridge13regions__json as regions_json }
