// Class and sequence diagrams of the LLD course, in 3D beside the Java. Same input as before (data/):
// Class diagram:  { kind: 'class', w, h, classes: [{ id, name, stereo, x, y, w, fields: [], methods: [] }],
//                   rels: [{ from, to, type, label, fm, tm }] }
//   type: inherits | implements | composition | aggregation | association | dependency
//   composition / aggregation: from = whole (diamond end), to = part.  inherits / implements: from = child, to = parent.
// Sequence diagram: { kind: 'seq', w, parts: [{ id, name }], msgs: [{ from, to, label, ret, title, text, code }] }
// Flow: { name, title, diagram, steps, progressive, code, file }
//   class step: { title, text, add: [ids], on: [ids], bad: [ids], rels: ['a-b'], code: [line numbers or text snippets] }
//   sequence steps come from msgs (one step per message).
// The scenes are in revision/viz/design-scene.js, the step player in revision/viz/design-player.js.
(function(){
  window.UML = { mount: function(root, flows){ return DesignTour(root, flows, { fmt: LLD.fmt, inline: true, title: true }); } };
})();
