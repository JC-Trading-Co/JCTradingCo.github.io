"use strict";

// Generic tabs, scoped per [data-tabs] group so nested tabs work.
// Any .tab-button[data-tab] switches to #panel-<name> inside its group.
// To add a tab later, add a button and a matching panel — no JS changes needed.
(function () {
  var groups = document.querySelectorAll("[data-tabs]");
  Array.prototype.forEach.call(groups, function (group) {
    var buttons = Array.prototype.slice.call(
      group.querySelectorAll(":scope > .tab-list .tab-button")
    );
    if (!buttons.length) return;

    function activate(button, focus) {
      buttons.forEach(function (b) {
        var selected = b === button;
        b.classList.toggle("is-active", selected);
        b.setAttribute("aria-selected", selected ? "true" : "false");
        var panel = group.querySelector("#panel-" + b.getAttribute("data-tab"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) button.focus();
    }

    buttons.forEach(function (button, index) {
      button.addEventListener("click", function () {
        activate(button, false);
      });
      button.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = buttons[(index + 1) % buttons.length];
        if (event.key === "ArrowLeft") next = buttons[(index - 1 + buttons.length) % buttons.length];
        if (next) {
          event.preventDefault();
          activate(next, true);
        }
      });
    });
  });
})();
