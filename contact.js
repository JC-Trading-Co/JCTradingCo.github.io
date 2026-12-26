"use strict";

(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var data = new FormData(form);
    var name = String(data.get("name") || "").trim();
    var email = String(data.get("email") || "").trim();
    var company = String(data.get("company") || "").trim();
    var type = String(data.get("type") || "").trim();
    var topic = String(data.get("topic") || "").trim();
    var message = String(data.get("message") || "").trim();

    var subject = topic + " - " + (company || name);
    var lines = [
      "Name: " + name,
      "Email: " + email,
    ];
    if (company) lines.push("Company or organization: " + company);
    lines.push("I am a: " + type);
    lines.push("Topic: " + topic);
    lines.push("");
    lines.push(message);

    window.location.href =
      "mailto:jchau@jctrading-company.com" +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  });
})();
