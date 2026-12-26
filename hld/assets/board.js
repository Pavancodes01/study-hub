// The board of the HLD course, in 3D. Same input as before: flows from data/, each with a diagram, steps and optional tabs.
// The scene is revision/viz/design-scene.js, the step player revision/viz/design-player.js.
(function(){
  window.Board = {
    mount: function(root, flows, opt){ return DesignTour(root, flows, Object.assign({ fmt: HLD.fmt, inline: true }, opt)); },
    still: function(root, diagram, step){ DesignStill(root, diagram, step); }
  };
})();
