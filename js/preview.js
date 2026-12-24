const showImage = (stage, image) => {
  stage.style.aspectRatio = `${image.naturalWidth} / ${image.naturalHeight}`;
  stage.replaceChildren(image);
};

export function initPreview(project) {
  const stage = document.getElementById("preview-stage");
  if (!project.screenshot) return;
  const image = new Image();
  image.alt = "vyrnn";
  image.decoding = "async";
  image.onload = () => showImage(stage, image);
  image.src = project.screenshot;
}
