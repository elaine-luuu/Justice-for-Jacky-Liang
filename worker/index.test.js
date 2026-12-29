import test from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";
const root = "https://justice-for-jacky.com";
test("both .com hosts keep local share links and relative navigation", async t => {
  t.mock.method(globalThis,"fetch", async (url, opts)=>{
    assert.equal(url,"https://justice-for-jacky.org/zh-hant/?share=jacky");
    assert.equal(opts.headers.has("cookie"),false);
    return new Response('<link href="https://justice-for-jacky.org/zh-hant/"><a href="../ja/">日本語</a>',{headers:{"content-type":"text/html"}});
  });
  for(const host of [root,"https://www.justice-for-jacky.com"]){
    const res=await worker.fetch(new Request(host+"/zh-hant/?share=jacky",{headers:{cookie:"dummy=true"}}));
    assert.equal(res.status,200);
    assert.equal(res.headers.get("location"),null);
    assert.equal(await res.text(),'<link href="'+host+'/zh-hant/"><a href="../ja/">日本語</a>');
  }
});
test("no cross-domain redirects", async t=>{
  t.mock.method(globalThis,"fetch",async()=>Response.redirect("https://justice-for-jacky.org/zh/?v=1",301));
  const res=await worker.fetch(new Request(root+"/zh?v=1"));
  assert.equal(res.headers.get("location"),root+"/zh/?v=1");
});
test("assets keep their bytes", async t=>{
  t.mock.method(globalThis,"fetch",async()=>new Response(new Uint8Array([1,2,3])));
  assert.deepEqual(new Uint8Array(await (await worker.fetch(new Request(root+"/favicon.png"))).arrayBuffer()),new Uint8Array([1,2,3]));
});
