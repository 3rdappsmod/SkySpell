"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { decodeText } = require("../src/main/textDecoder");

const text = "한글 가나다\r\nABC";
const utf16le = Buffer.from(text, "utf16le");

test("UTF-8은 BOM을 제거해 글자수에 포함하지 않는다", () => {
  assert.deepEqual(decodeText(Buffer.from(text)), { text, encoding: "utf-8" });
  assert.deepEqual(decodeText(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(text)])), { text, encoding: "utf-8" });
  assert.equal(decodeText(Buffer.alloc(0)).text, "");
});

// "갂" 같은 CP949 확장 한글은 Node가 아닌 Electron의 디코더만 지원하므로 GUI 검사에서 확인한다.
test("메모장 ANSI(CP949) 파일을 읽는다", () => {
  assert.deepEqual(decodeText(Buffer.from("b0a1b3aab4d9", "hex")), { text: "가나다", encoding: "euc-kr" });
});

test("UTF-16 LE/BE 파일을 읽는다", () => {
  const be = Buffer.from(utf16le).swap16();
  assert.equal(decodeText(Buffer.concat([Buffer.from([0xff, 0xfe]), utf16le])).text, text);
  assert.equal(decodeText(Buffer.concat([Buffer.from([0xfe, 0xff]), be])).text, text);
  assert.equal(decodeText(Buffer.from("plain text", "utf16le")).text, "plain text");
});

test("텍스트가 아닌 파일은 깨진 글자로 열지 않고 거절한다", () => {
  assert.throws(() => decodeText(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0xff, 0xff, 0x01])), /지원하지 않는 인코딩/);
});
