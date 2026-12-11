(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const selectors =
    "main > section:not(:first-child), .welcome-card, .producto, .review-card, .contact-page .mensaje";

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
  );

  const observe = (element) => {
    if (!element.classList.contains("scroll-reveal")) {
      element.classList.add("scroll-reveal");
      observer.observe(element);
    }
  };

  const observeAddedNode = (node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }

    if (node.matches(selectors)) {
      observe(node);
    }

    node.querySelectorAll(selectors).forEach(observe);
  };

  document.querySelectorAll(selectors).forEach(observe);

  const listObserver = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach(observeAddedNode);
    });
  });

  document
    .querySelectorAll("#listaProductos, #listaResenas, #listaMensajes")
    .forEach((list) => listObserver.observe(list, { childList: true, subtree: true }));
})();
