const FRAME_WIDTH = 1280;

export function initPreview(project) {
  const stage = document.getElementById("preview-stage");
  let started = false;

  const showImage = (image) => {
    stage.replaceChildren(image);
  };

  const showFrame = () => {
    const frame = document.createElement("iframe");
    frame.src = project.url;
    frame.title = "vyrnn";
    frame.loading = "lazy";
    frame.tabIndex = -1;
    frame.setAttribute("aria-hidden", "true");
    frame.setAttribute("referrerpolicy", "no-referrer");
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
    const fit = () => {
      const scale = stage.clientWidth / FRAME_WIDTH;
      frame.style.height = `${stage.clientHeight / scale}px`;
      frame.style.transform = `scale(${scale})`;
    };
    stage.replaceChildren(frame);
    fit();
    new ResizeObserver(fit).observe(stage);
  };

  const start = () => {
    if (started) return;
    started = true;
    if (!project.screenshot) return showFrame();
    const image = new Image();
    image.alt = "vyrnn";
    image.decoding = "async";
    image.onload = () => showImage(image);
    image.onerror = showFrame;
    image.src = project.screenshot;
  };

  new IntersectionObserver(
    (entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    },
    { rootMargin: "400px 0px" },
  ).observe(stage);
}
