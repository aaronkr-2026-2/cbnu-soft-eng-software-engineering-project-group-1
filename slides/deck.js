const printMode = new URLSearchParams(window.location.search).has("print-pdf");

Reveal.initialize({
  width: 1280,
  height: 720,
  margin: 0,
  center: false,
  hash: true,
  controls: false,
  progress: false,
  transition: "fade",
  pdfMaxPagesPerSlide: 1,
  pdfSeparateFragments: false,
  keyboardCondition: (event) => !event.target.closest?.(".live-code code, video"),
  plugins: [RevealHighlight, RevealNotes],
}).then(() => {
  if (printMode) return;

  const code = document.querySelector(".live-code code");
  code.scrollTop = code.querySelector(".highlight-line")?.offsetTop - 40 || 0;
});
