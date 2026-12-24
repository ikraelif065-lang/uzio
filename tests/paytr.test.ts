import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

import {
  buildPaytrTokenHash,
  merchantOidFor,
  paytrConfig,
  verifyPaytrCallback,
} from "../src/lib/paytr.server.ts";

function setupEnv() {
  process.env.PAYTR_MERCHANT_ID = "123456";
  process.env.PAYTR_MERCHANT_KEY = "test_key";
  process.env.PAYTR_MERCHANT_SALT = "test_salt";
  process.env.PAYTR_TEST_MODE = "1";
  process.env.PAYTR_CURRENCY = "TL";
  process.env.NEXT_PUBLIC_SITE_URL = "https://uzio.example";
}

test("merchantOidFor: alfanümerik ve 64 karakter sınırı", () => {
  assert.equal(merchantOidFor("a1b2-c3d4-e5f6"), "a1b2c3d4e5f6");
  assert.equal(merchantOidFor("x".repeat(100)).length, 64);
});

test("paytrConfig: anahtarlar yoksa null", () => {
  const old = { ...process.env };
  delete process.env.PAYTR_MERCHANT_ID;
  delete process.env.PAYTR_MERCHANT_KEY;
  delete process.env.PAYTR_MERCHANT_SALT;
  assert.equal(paytrConfig(), null);
  process.env = old;
});

test("buildPaytrTokenHash: PayTR dokümanındaki formülle aynı", () => {
  setupEnv();
  const config = paytrConfig();
  assert.ok(config);
  const input = {
    config,
    userIp: "1.2.3.4",
    merchantOid: "order123",
    email: "a@b.com",
    paymentAmount: 15000,
    userBasket: "W1siWCIsIjE1MC4wMCIsMV1d",
    noInstallment: "0",
    maxInstallment: "0",
    currency: "TL",
    testMode: "1",
  };
  const expected = createHmac("sha256", "test_key")
    .update(
      "123456" +
        "1.2.3.4" +
        "order123" +
        "a@b.com" +
        "15000" +
        "W1siWCIsIjE1MC4wMCIsMV1d" +
        "0" +
        "0" +
        "TL" +
        "1" +
        "test_salt"
    )
    .digest("base64");
  assert.equal(buildPaytrTokenHash(input), expected);
});

test("verifyPaytrCallback: doğru hash kabul, yanlış reddedilir", () => {
  setupEnv();
  const hash = createHmac("sha256", "test_key")
    .update("order123" + "test_salt" + "success" + "15000")
    .digest("base64");
  assert.equal(
    verifyPaytrCallback({ merchantOid: "order123", status: "success", totalAmount: "15000", hash }),
    true
  );
  assert.equal(
    verifyPaytrCallback({ merchantOid: "order123", status: "success", totalAmount: "15000", hash: "bad" }),
    false
  );
  assert.equal(
    verifyPaytrCallback({ merchantOid: "order123", status: "failed", totalAmount: "15000", hash }),
    false
  );
});
