// File storage and sync (Google Drive / Dropbox). Same shape as hld/data/designs/*.js, without drills.
(function(){
var D = { w: 880, h: 410, nodes: [
  { id: 'a', label: 'Laptop', sub: 'sync client', kind: 'client', x: 80, y: 90 },
  { id: 'b', label: 'Phone', sub: 'sync client', kind: 'client', x: 80, y: 340 },
  { id: 'gw', label: 'API gateway', kind: 'lb', x: 270, y: 215, w: 124 },
  { id: 'meta', label: 'Metadata service', sub: 'files, versions', kind: 'service', x: 480, y: 215, w: 144 },
  { id: 'db', label: 'Metadata DB', sub: 'sharded SQL', kind: 'db', x: 760, y: 215, w: 130 },
  { id: 'blob', label: 'Chunk store', sub: 'S3, key = hash', kind: 'blob', x: 480, y: 60, w: 144 },
  { id: 'gc', label: 'Cleanup worker', sub: 'unused chunks', kind: 'worker', x: 760, y: 60, w: 134 },
  { id: 'q', label: 'Kafka', sub: 'file changed', kind: 'queue', x: 660, y: 345, w: 120 },
  { id: 'n', label: 'Notifier', sub: 'open connections', kind: 'service', x: 380, y: 345, w: 134 }
], edges: [
  ['a', 'gw'], ['b', 'gw'], ['gw', 'meta'], ['meta', 'db'], ['a', 'blob', { bend: 0 }], ['b', 'blob', { bend: -200 }],
  ['meta', 'q'], ['q', 'n'], ['n', 'b', { bend: 0 }], ['gc', 'blob', { dash: true }], ['gc', 'db', { dash: true }]
] };

registerDesign({
  slug: 'file-storage', order: 13, title: 'File storage and sync (Google Drive, Dropbox)',
  one: 'Split files into chunks named by their hash, upload ==only the chunks that changed==, and tell the other devices to pull the new version.',
  reqs: {
    func: ['Upload and download files up to 10 GB', 'Sync changes to all of a user\'s devices', 'Keep old versions', 'Share a file or folder with other people'],
    nonfunc: ['Never lose a file (11 nines durability)', 'Small edits upload little data', 'Uploads resume after a network drop', 'Other online devices see a change within seconds'],
    mvp: ['chunked upload', 'sync', 'versions', 'sharing by user'],
    later: ['editing a document together live', 'full-text search', 'file previews', 'client-side encryption']
  },
  estimate: {
    lead: null,
    assume: ['50M users, 10M active per day', '10 GB and 2,000 files stored per user', '10 file changes per active user per day, about 1 MB of new data each', '3M devices online at peak, about 100k connections per server'],
    rows: [
      ['File changes', '10M × 10 ÷ 86,400', '**~1,200/s**, peak ~4k/s'],
      ['Upload traffic', '100M × 1 MB per day', '**~100 TB/day**, ~1.2 GB/s'],
      ['File storage', '50M × 10 GB', '**~500 PB** before dedupe and replicas'],
      ['Metadata', '100B files × 500 B', '**~50 TB** (needs sharding)'],
      ['Notifier servers', '3M ÷ 100k', '**~30 servers**']
    ],
    so: 'File bytes are huge and metadata is small but busy. So bytes go straight to object storage and never pass through our servers; our servers only handle metadata.'
  },
  api: [
    ['POST', '/v1/files/{id}/uploads', 'Send the list of chunk hashes. The server answers with the ones it does not have, and an upload URL for each.', '{ "chunks": ["h1", "h2x", "h3"] }\n→ 200 { "missing": [ { "hash": "h2x", "putUrl": "https://s3…" } ] }'],
    ['POST', '/v1/files/{id}/versions', 'Commit a new version after the chunks are uploaded. `409` if someone else committed first.', '{ "baseVersion": 7, "chunks": ["h1", "h2x", "h3"], "size": 11534336 }\n→ 201 { "version": 8 }'],
    ['GET', '/v1/changes?cursor=…', 'Everything that changed since this device last synced.', '→ 200 { "changes": [ { "fileId": "f_1", "version": 8 } ], "cursor": "c_9012" }'],
    ['GET', '/v1/files/{id}/versions/{v}', 'Chunk list plus short-lived download URLs.'],
    ['POST', '/v1/files/{id}/shares', 'Share with a user as viewer or editor.', '{ "userId": "u_8", "role": "viewer" }']
  ],
  dataLead: 'Metadata needs transactions (a commit must be all or nothing), so it goes in SQL sharded by owner. Bytes go in object storage.',
  data: [
    { name: 'files', store: 'SQL, sharded by owner_id', cols: [['file_id', 'string, key', 'Stable even if the file is renamed'], ['owner_id, parent_id, name', 'strings', 'Folder tree'], ['current_version', 'int', 'Checked on every commit'], ['deleted_at', 'timestamp, nullable', 'Trash instead of a hard delete']] },
    { name: 'file_versions', store: 'SQL, same shard as the file', cols: [['file_id, version', 'composite key', 'History'], ['chunk_hashes', 'ordered list', 'How to rebuild the file'], ['size, created_by, created_at', 'mixed', 'Shown in version history']] },
    { name: 'chunks', store: 'object storage', cols: [['key', 'SHA-256 of the content', 'Same content gives the same key'], ['body', 'up to 4 MB', 'Never changed after it is written']] },
    { name: 'changes', store: 'SQL, sharded by owner_id', cols: [['owner_id, seq', 'composite key', 'The cursor each device remembers'], ['file_id, version', 'strings', 'What to fetch']] }
  ],
  hld: [
    '**Client:** a sync client watches the folder, splits a changed file into 4 MB chunks and hashes each one.',
    '**Bytes:** the client uploads only the missing chunks straight to **object storage** with short-lived signed URLs. Our servers never carry file data.',
    '**Metadata:** the client then commits a new version. One database transaction checks `baseVersion`, adds the version row and adds a row to the change log.',
    '**Sync:** the commit publishes an event to Kafka. The **notifier** holds an open connection to each online device and says "something changed". The device then calls `/changes` with its cursor and downloads the chunks it lacks.',
    '**Cleanup:** a background worker deletes chunks that no version uses any more, after a safety delay.'
  ],
  flows: [
    { name: 'Build it up', title: 'From one server to chunked sync', diagram: D, progressive: true, steps: [
      { title: 'Start simple', text: 'The client sends the whole file to a server, which saves a row. It works, but one word changed in a 1 GB file uploads 1 GB again, and all bytes pass through our servers.', add: ['a', 'gw', 'meta', 'db'], on: ['meta'], dots: [{ from: 'a', to: 'gw', label: 'whole file' }, { from: 'gw', to: 'meta' }] },
      { title: 'Bytes go to object storage', text: '**Problem:** our servers carry 100 TB a day. **Fix:** hand the client a signed URL and let it upload straight to object storage. Our servers keep only metadata.', add: ['blob'], on: ['blob'], dots: [{ from: 'a', to: 'blob', label: 'PUT bytes' }] },
      { title: 'Split into chunks', text: '**Problem:** small edits upload everything, and a dropped connection starts over. **Fix:** 4 MB chunks named by their hash. Only new hashes are uploaded, and a retry sends only the chunk that failed.', on: ['a', 'blob'], dots: [{ from: 'a', to: 'blob', label: 'only h2x' }], set: { a: { sub: 'h1, h2x, h3' } } },
      { title: 'Tell the other devices', text: '**Problem:** the phone does not know the laptop changed a file. **Fix:** every commit publishes an event, and the notifier pushes "something changed" to online devices.', add: ['q', 'n', 'b'], on: ['q', 'n'], dots: [{ from: 'meta', to: 'q', label: 'f_1 v8', kind: 'evt' }, { from: 'q', to: 'n', kind: 'evt' }, { from: 'n', to: 'b', label: 'changed', kind: 'evt' }] },
      { title: 'Clean up old chunks', text: '**Problem:** old versions expire but their chunks stay and cost money. **Fix:** a worker deletes chunks that no version uses, after a delay of some days.', add: ['gc'], on: ['gc'], dots: [{ from: 'gc', to: 'db', label: 'still used?' }, { from: 'gc', to: 'blob', label: 'delete', kind: 'err' }] }
    ]},
    { name: 'Upload an edit', title: 'The laptop changes the middle of a 12 MB file', diagram: D, steps: [
      { title: 'Split and hash', text: 'The client cuts the file into three 4 MB chunks and hashes them. Chunk 2 now has a new hash, `h2x`.', on: ['a'], set: { a: { sub: 'h1, h2x, h3' } } },
      { title: 'Ask what is missing', text: 'It sends the hash list. The server already has `h1` and `h3`, so it returns one upload URL, for `h2x`.', on: ['meta'], dots: [{ from: 'a', to: 'gw', label: 'h1, h2x, h3' }, { from: 'gw', to: 'meta' }, { from: 'meta', to: 'gw', label: 'need h2x', kind: 'res' }, { from: 'gw', to: 'a', kind: 'res' }] },
      { title: 'Upload one chunk', text: '4 MB goes straight to object storage instead of 12 MB. If the network drops, only this chunk is retried.', on: ['blob'], dots: [{ from: 'a', to: 'blob', label: 'PUT h2x' }] },
      { title: 'Commit the version', text: 'One transaction: check the file is still at version 7, add version 8 with its chunk list, add a change-log row. Readers see version 7 or version 8, never half a file.', on: ['meta', 'db'], dots: [{ from: 'a', to: 'gw', label: 'commit, base 7' }, { from: 'gw', to: 'meta' }, { from: 'meta', to: 'db', label: 'v8 if still v7' }] }
    ]},
    { name: 'Sync the phone', title: 'The phone catches up', diagram: D, steps: [
      { title: 'Event', text: 'The commit goes to Kafka, and the notifier looks up which devices of this user are connected.', on: ['q', 'n'], dots: [{ from: 'meta', to: 'q', label: 'f_1 v8', kind: 'evt' }, { from: 'q', to: 'n', kind: 'evt' }] },
      { title: 'A small nudge', text: 'The phone gets "something changed" over its open connection. There is no file data in the message, so losing one is harmless.', on: ['n', 'b'], dots: [{ from: 'n', to: 'b', label: 'changed', kind: 'evt' }] },
      { title: 'Ask for changes', text: 'The phone calls `/changes` with its last cursor. A phone that was offline for a week makes the same call and catches up the same way.', on: ['meta', 'db'], dots: [{ from: 'b', to: 'gw', label: 'since c_9011' }, { from: 'gw', to: 'meta' }, { from: 'meta', to: 'db' }] },
      { title: 'Download only what is new', text: 'It already has `h1` and `h3`, so it downloads `h2x`, rebuilds the file and saves the new cursor.', on: ['blob', 'b'], dots: [{ from: 'blob', to: 'b', label: 'h2x', kind: 'res' }] }
    ]}
  ],
  deep: [
    { name: 'Chunking: fixed size or by content', text: ['**Fixed 4 MB** chunks are simple and work well when bytes are changed in place or added at the end. The weak spot: insert one byte at the start and every boundary moves, so every hash changes.', '**Content-defined chunking** fixes that. A rolling hash slides over the bytes and cuts wherever the hash matches a pattern, so boundaries move with the content and an insert changes only one or two chunks. It costs more CPU on the client. Start with fixed size and offer this as the improvement.'] },
    { name: 'Two devices edit the same file', text: ['Each commit carries the version it started from. The update only succeeds if that is still the current version.', 'The second device gets `409`. We cannot merge a photo or a zip file, so keep both: the second edit is saved as "report (conflicted copy)". No edit is ever silently lost. Live editing of one document is a different problem (operational transforms or CRDTs).'],
      code: 'BEGIN;\nUPDATE files SET current_version = 8\n WHERE file_id = \'f_1\' AND current_version = 7;   -- 0 rows changed: ROLLBACK, return 409\nINSERT INTO file_versions (file_id, version, chunk_hashes) VALUES (\'f_1\', 8, \'[h1,h2x,h3]\');\nINSERT INTO changes (owner_id, seq, file_id, version) VALUES (\'u_7\', 9012, \'f_1\', 8);\nCOMMIT;' },
    { name: 'Dedupe, and its privacy trap', text: ['Because the key is the hash, the same chunk is stored once, even across versions. That is most of the saving.', 'Dedupe **across users** saves more but leaks information: if the server says "already have it", a user learns that somebody else stores that file. The safe choice is to dedupe per account.'] },
    { name: 'Deleting chunks safely', text: ['A chunk may be shared by many versions, so deleting a version must not delete its chunks directly. The worker finds chunks that no version uses and that are older than, say, 7 days. The delay protects a chunk that was just uploaded but not committed yet.'] }
  ],
  bottlenecks: [['Upload bandwidth', 'Signed URLs: bytes go from the client straight to object storage.'], ['Metadata DB', 'Shard by owner; one user\'s files stay on one shard so commits stay in one transaction.'], ['Popular shared file', 'Serve chunks from a CDN. A chunk never changes, so it can be cached for a long time.'], ['Everyone reconnects after an outage', 'Clients wait a random time before reconnecting; the cursor means nothing is missed.'], ['Storage cost', 'Dedupe, limit on old versions, move cold chunks to cheaper storage.']],
  tradeoffs: [
    ['File layout', '4 MB chunks by hash', 'Small edits, resume and dedupe', 'More metadata per file'],
    ['Upload path', 'Direct to object storage', 'Our servers stay small', 'Two steps: upload, then commit'],
    ['Metadata', 'SQL, sharded by owner', 'Atomic commit', 'Shared files need lookups on another shard'],
    ['Conflicts', 'Keep both copies', 'No edit is lost', 'The user has to merge by hand'],
    ['Sync', 'Nudge, then pull with a cursor', 'Lost messages do not matter', 'One extra request per change']
  ],
  probe: [
    ['Why not send the file through your own servers?', ['At about 1.2 GB per second on average they would do nothing but copy bytes. Signed URLs let object storage handle it, and we still control access because the URL is short-lived and only for that chunk.']],
    ['What if the client uploads chunks and then crashes before the commit?', ['Other devices see nothing, because the version was never committed. When the client restarts it sends the hash list again, finds the chunks are already there, and commits. If it never returns, cleanup removes them.']],
    ['Why notify and then pull? Why not push the file?', ['A push can be lost and the device may be offline. A tiny "something changed" message plus a cursor means a device that missed ten messages catches up with one call.']],
    ['How do permissions work for a shared folder?', ['Store the share on the folder and check it by walking up the parents, with the result cached. Do not copy a permission row to every file, because sharing a big folder would then write thousands of rows.']],
    ['How do you make sure files are never lost?', ['Object storage keeps copies in several zones. We check the hash after upload and after download, keep old versions, and send deletes to trash first.']]
  ],
  say: ['Files are split into 4 MB chunks named by their hash, so an edit uploads only the chunks that changed.', 'Bytes go straight to object storage with signed URLs; my servers only handle metadata.', 'A commit is one transaction that checks the base version, so a conflict gives a second copy and never a lost edit.', 'Other devices get a small nudge, then pull changes from their last cursor.'],
  numbers: [['4 MB', 'chunk size'], ['~1,200/s', 'file changes, peak ~4k/s'], ['~100 TB/day', 'uploads'], ['~500 PB', 'file data'], ['~50 TB', 'metadata']]
});
})();
