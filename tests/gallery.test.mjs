import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveKey} from '../app/lib/media-keys.mjs';
import {galleryResponse} from '../app/lib/gallery.mjs';
test('private gallery excludes other roles, originals and arbitrary keys',async()=>{
  const bucket={get:()=>assert.fail('unauthorised read')};
  for(const role of [null,'teacher','reviewer']) assert.equal((await galleryResponse(role,'party.mp4',bucket)).status,403);
  for(const file of ['original.mp4','../party.mp4','constructor','gallery.html']) assert.equal((await galleryResponse('admin',file,bucket)).status,404);
  assert.equal(resolveKey('private/end-of-year/party.mp4').ok,false);
});
test('admin can seek video without caching private content',async()=>{
  const res=await galleryResponse('admin','party.mp4',{get:key=>{assert.equal(key,'private/end-of-year/party.mp4');return new Response('abcd')}},'bytes=1-2');
  assert.equal(res.status,206);assert.equal(res.headers.get('content-range'),'bytes 1-2/4');
  assert.match(res.headers.get('cache-control'), /no-store/);assert.equal(await res.text(),'bc');
});
