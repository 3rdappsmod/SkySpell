"use strict";

/**
 * BOM → NUL 바이트 분포로 추정한 UTF-16 → 유효한 UTF-8 → CP949 순서로 인코딩을 고른다.
 * (WHATWG 의 "euc-kr" 은 CP949 확장 영역까지 포함한다.)
 */
function detectEncoding(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return "utf-16le";
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return "utf-16be";
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return "utf-8";

  const pairs = Math.min(Math.floor(bytes.length / 2), 4096);
  let even = 0;
  let odd = 0;
  for (let i = 0; i < pairs * 2; i += 2) {
    if (bytes[i] === 0) even++;
    if (bytes[i + 1] === 0) odd++;
  }
  if (pairs && odd / pairs > 0.3 && even / pairs < 0.05) return "utf-16le";
  if (pairs && even / pairs > 0.3 && odd / pairs < 0.05) return "utf-16be";

  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return "utf-8";
  } catch {
    return "euc-kr";
  }
}

/** 파일 내용을 문자열로 바꾼다. BOM 은 제거하고, 해석할 수 없으면 깨진 글자 대신 오류를 낸다. */
function decodeText(bytes) {
  const encoding = detectEncoding(bytes);
  let text;
  try {
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch (cause) {
    throw new Error("텍스트 파일이 아니거나 지원하지 않는 인코딩입니다.", { cause });
  }
  return { text, encoding };
}

module.exports = { decodeText };
