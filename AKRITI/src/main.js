const app = document.getElementById("app");
const canvas = document.getElementById("canvas");

const toolBar = document.querySelector(".tool");
const toolButtons = toolBar.querySelectorAll("button");
const layersPanel = document.querySelector(".layers");

//properties  var

const propsWidth = document.getElementById("width");
const propsHeight = document.getElementById("height");
const propsRotate = document.getElementById("rotation");
const propsColor = document.getElementById("color");
const propsText = document.getElementById("text");
const propsZIndex = document.getElementById("zindex");
const propsRadius = document.getElementById("radius");
const propsTextcolor = document.getElementById("Textcolor");
const propsTextSize = document.getElementById("Text-Size");
const propsFontWeight = document.getElementById("Text-Weight");




let element = []; //all elems
let selectedElem = null;
let activeTool = null;

//flage
let isDragging = false;
let isResizing = false;
let resizeDirection = null;

// let startX = 0;
// let startY = 0;
// let startWidth = 0;
// let startHeight = 0;

let startMouseX = 0;
let startMouseY = 0;
let startElemX = 0;
let startElemY = 0;
let startElemW = 0;
let startElemH = 0;

toolButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTool = btn.dataset.tool;
    if (activeTool === "rect") {
      createRectangle();
    }
    if (activeTool === "export") {
      exportHtml();
    }
    if (activeTool === "text") {
      createText();
    }
    if (activeTool === "save") {
      saveDesign();
    }
    if (activeTool === "delete") {
      deleteSelectedElement();
    }
  });
});

function createRectangle() {
  const rect = document.createElement("div");

  rect.classList.add("element");
  rect.dataset.type = "rect";

  rect.style.width = "120px";
  rect.style.height = "80px";
  rect.style.left = "20%";
  rect.style.top = "20%";
  rect.style.position = "absolute";
  rect.style.backgroundColor = "orange";

  canvas.append(rect);
  element.push(rect);
  renderLayers();
  resizeHandler(rect);
  selectElement(rect);

  // click eventListener element selection keliye
  rect.addEventListener("click", (e) => {
    e.stopPropagation();
    selectElement(rect);
  });

  //ye wala mousedown eventListener drag ka kam karta hai
  rect.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    startDrag(e);
  });
}

// ye text create karta hai
function createText() {
  const textEl = document.createElement("div");

  textEl.classList.add("element");
  textEl.dataset.type = "text";

  textEl.textContent = "Text";
  textEl.contentEditable = true;

  textEl.style.position = "absolute";
  textEl.style.left = "20%";
  textEl.style.top = "20%";
  textEl.style.minWidth = "60px";
  textEl.style.minHeight = "30px";
  textEl.style.padding = "4px 6px";
  textEl.style.background = "transparent";
  textEl.style.color = "#000";
  textEl.style.cursor = "text";
  textEl.style.fontSize = "16px";

  //ye font weight ki value hai.
  textEl.style.fontWeight = 100;

  canvas.appendChild(textEl);
  element.push(textEl);

  resizeHandler(textEl);
  selectElement(textEl);
  renderLayers();

  textEl.addEventListener("click", (e) => {
    e.stopPropagation();
    selectElement(textEl);
  });

  textEl.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    startDrag(e);
  });
}

function selectElement(elem) {
  if (selectedElem) {
    removeResizeHandles(selectedElem);
    selectedElem.classList.remove("selected");
  }
  selectedElem = elem;
  resizeHandler(elem);
  renderLayers();
  elem.classList.add("selected");

  //ye wala hai rotation ke liyee
  propsRotate.value = elem.dataset.rotate || 0;

  //ye wala hai width aur height ke liyee
  propsWidth.value = elem.offsetWidth;
  propsHeight.value = elem.offsetHeight;

  //color ke liyee
  if (elem.dataset.type === "text") {
    propsColor.value = rgbToHex(getComputedStyle(elem).color);
  } else {
    propsColor.value = rgbToHex(getComputedStyle(elem).backgroundColor);
  }

  if (elem.dataset.type === "text") {
    propsText.value = elem.textContent;
  } else {
    propsText.value = "";
  }

  if(elem.dataset.type === "text"){
    propsTextSize.value = parseInt(propsTextSize.getComputedStyle(elem).fontSize || 16);
  }else{
    propsTextSize.value ="";
  }

  if(elem.dataset.type === "text"){
    propsFontWeight.value = parseInt(propsFontWeight.getComputedStyle(elem).fontWeight || 16);
  }else{
    propsFontWeight.value ="";
  }


  propsZIndex.value = selectedElem.style.zIndex || 0;

  propsRadius.value =
    parseInt(getComputedStyle(selectedElem).borderRadius) || 0;
}

canvas.addEventListener("click", () => {
  if (selectedElem) {
    selectedElem.classList.remove("selected");
    removeResizeHandles(selectedElem);
    selectedElem = null;
  }
});

// drad karne ka logic hai

function startDrag(e) {
  if (!selectedElem) return;

  isDragging = true;

  startMouseX = e.clientX;
  startMouseY = e.clientY;

  startElemX = selectedElem.offsetLeft;
  startElemY = selectedElem.offsetTop;

  document.addEventListener("mousemove", onDrag);
  document.addEventListener("mouseup", stopDrag);
}

function onDrag(e) {
  if (!isDragging || !selectedElem) return;

  const dx = e.clientX - startMouseX;
  const dy = e.clientY - startMouseY;

  let newX = startElemX + dx;
  let newY = startElemY + dy;

  //console.log("Height  " + canvas.clientWidth - selectedElem.offsetWidth);

  newX = Math.max(
    0,
    Math.min(newX, canvas.clientWidth - selectedElem.offsetWidth),
  );
  newY = Math.max(
    0,
    Math.min(newY, canvas.clientHeight - selectedElem.offsetHeight),
  );

  selectedElem.style.left = newX + "px";
  selectedElem.style.top = newY + "px";
}

function stopDrag() {
  isDragging = false;
  document.removeEventListener("mousemove", onDrag);
  document.removeEventListener("mouseup", stopDrag);
}

//resizing the element

function resizeHandler(el) {
  const position = ["tl", "tr", "bl", "br"];

  position.forEach((pos) => {
    const handler = document.createElement("div");
    handler.classList.add("handle", pos);

    handler.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      startResize(e, pos);
    });
    el.appendChild(handler);
  });
}

function removeResizeHandles(el) {
  const handles = el.querySelectorAll(".handle");
  handles.forEach((h) => h.remove());
}

function startResize(e, direction) {
  if (!selectedElem) return;

  isResizing = true;
  resizeDirection = direction;

  startMouseX = e.clientX;
  startMouseY = e.clientY;

  startElemW = selectedElem.offsetWidth;
  startElemH = selectedElem.offsetHeight;
  startElemX = selectedElem.offsetLeft;
  startElemY = selectedElem.offsetTop;

  document.addEventListener("mousemove", onResize);
  document.addEventListener("mouseup", stopResize);
}

function onResize(e) {
  if (!isResizing || !selectedElem) return;

  const dx = e.clientX - startMouseX;
  const dy = e.clientY - startMouseY;

  console.log("dx  =" + dx + "   " + " dy =" + dy);

  let newWidth = startElemW;
  let newHeight = startElemH;
  let newLeft = startElemX;
  let newTop = startElemY;

  if (resizeDirection.includes("r")) {
    newWidth = startElemW + dx;

    console.log("right  " + newWidth);
  }

  if (resizeDirection.includes("l")) {
    newWidth = startElemW - dx;
    newLeft = startElemX + dx;
    console.log("left  " + newWidth + "   " + newLeft);
  }

  if (resizeDirection.includes("b")) {
    newHeight = startElemH + dy;
    console.log("bottom    " + newHeight);
  }

  if (resizeDirection.includes("t")) {
    newHeight = startElemH - dy;
    newTop = startElemY + dy;
    console.log("top  " + newHeight + "   " + newTop);
  }

  newWidth = Math.max(40, newWidth);
  newHeight = Math.max(30, newHeight);

  selectedElem.style.width = newWidth + "px";
  selectedElem.style.height = newHeight + "px";
  selectedElem.style.left = newLeft + "px";
  selectedElem.style.top = newTop + "px";
}

function stopResize() {
  isResizing = false;
  resizeDirection = null;

  document.removeEventListener("mousemove", onResize);
  document.removeEventListener("mouseup", stopResize);
}

function rgbToHex(rgb) {
  if (!rgb) return "#000000";
  const res = rgb.match(/\d+/g);
  if (!res) return "#000000";

  return "#" + res.map((x) => Number(x).toString(16).padStart(2, "0")).join("");
}

// yaha input ki value handel kar raha hai

propsRotate.addEventListener("input", () => {
  if (!selectedElem) return;

  const value = propsRotate.value;
  selectedElem.style.transform = `rotate(${value}deg)`;
  selectedElem.dataset.rotate = value;
});

propsWidth.addEventListener("input", () => {
  if (!selectedElem) return;
  selectedElem.style.width = propsWidth.value + "px";
});

propsHeight.addEventListener("input", () => {
  if (!selectedElem) return;
  selectedElem.style.height = propsHeight.value + "px"; 
});

propsText.addEventListener("input", () => {
  if (!selectedElem) return;

  if (selectedElem.dataset.type === "text") {
    selectedElem.textContent = propsText.value;
  }
});

propsZIndex.addEventListener("input", () => {
  if (!selectedElem) return;
  selectedElem.style.zIndex = propsZIndex.value;
});

propsRadius.addEventListener("input", () => {
  if (!selectedElem) return;
  selectedElem.style.borderRadius = propsRadius.value + "px";
});

propsColor.addEventListener("input", () => {
  if (!selectedElem) return;
  selectedElem.style.backgroundColor = propsColor.value;
});

propsTextcolor.addEventListener("input" , ()=>{
  if (!selectedElem) return;
  selectedElem.style.color = propsTextcolor.value;
});

propsTextSize.addEventListener("input", () => {
  if (!selectedElem) return;

  if (selectedElem.dataset.type === "text") {
    selectedElem.style.fontSize =
      propsTextSize.value + "px";
  }
});

//ye input font weight ke liye hai.
propsFontWeight.addEventListener("input", () => {
  if (!selectedElem) return;

  if (selectedElem.dataset.type === "text") {
    selectedElem.style.fontWeight =
      propsFontWeight.value;
  }
});

//layers wala part

function renderLayers() {
  layersPanel.innerHTML = "";

  element.forEach((elem, idx) => {
    const layer = document.createElement("div");
    layer.classList.add("layer");
    layer.textContent = `${elem.dataset.type} ${idx + 1}`;

    if (elem === selectedElem) {
      layer.classList.add("active");
    }

    layer.addEventListener("click", () => {
      selectElement(elem);
    });

    layersPanel.appendChild(layer);
  });
}

// html and css ko download karne ka function

function exportHtml() {
  let html = "";
  let css = "";

  element.forEach((el, index) => {
    const className = `el-${index}`;

    html += `<div class="${className}">${el.dataset.type === "text" ? el.textContent : ""}</div>\n`;

    const style = getComputedStyle(el);

    css += `
             .${className} {
                position: absolute;
                left: ${style.left};
                top: ${style.top};
                width: ${style.width};
                height: ${style.height};
                background: ${style.backgroundColor};
                transform: ${style.transform};
                border-radius: ${style.borderRadius};
                z-index: ${style.zIndex};
                color: ${style.color};
                font-size: ${style.fontSize};
                font-weight:${style.fontWeight};
              }
              `;
  });

  const output = `
              <!DOCTYPE html>
              <html>
              <head>
              <style>
              body { margin:0; position:relative; height:100vh; }
              ${css}
              </style>
              </head>
              <body>
              ${html}
              </body>
              </html>
              `;

  downloadFile(output, "design.html");
}

function downloadFile(content, filename) {
  const blob = new Blob([content], { type: "text/html" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();

  URL.revokeObjectURL(link.href);
}

//ye function tumari deging save karta hai

function saveDesign() {
  const data = element.map((el) => {
    const style = getComputedStyle(el);

    return {
      type: el.dataset.type,
      text: el.dataset.type === "text" ? el.textContent : "",
      left: style.left,
      top: style.top,
      width: style.width,
      height: style.height,
      background: style.backgroundColor,
      color: style.color,
      borderRadius: style.borderRadius,
      zIndex: style.zIndex,
      rotation: el.dataset.rotate || 0,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight
    };
  });

  localStorage.setItem("figma-design", JSON.stringify(data));
  alert("Design are save");
}

//ye web app refresh kiya to jo data save hai wo data load karta hai

function loadDesign() {
  const saved = localStorage.getItem("figma-design");
  if (!saved) return;

  const data = JSON.parse(saved);

  // clear old
  canvas.innerHTML = "";
  element = [];
  selectedElem = null;

  data.forEach((item) => {
    let el;

    if (item.type === "rect") {
      el = document.createElement("div");
      el.classList.add("element");
      el.dataset.type = "rect";
      el.style.backgroundColor = item.background;
    }

    if (item.type === "text") {
      el = document.createElement("div");
      el.classList.add("element");
      el.dataset.type = "text";
      el.textContent = item.text;
      el.contentEditable = true;
      el.style.background = "transparent";
      el.style.color = item.color || "#000";
      el.style.fontSize = item.fontSize || "16px";
      el.style.fontWeight = item.fontWeight || 100;
    }

    // common styles
    el.style.position = "absolute";
    el.style.left = item.left;
    el.style.top = item.top;
    el.style.width = item.width;
    el.style.height = item.height;
    el.style.borderRadius = item.borderRadius;
    el.style.zIndex = item.zIndex;
    el.style.transform = `rotate(${item.rotation}deg)`;
    el.dataset.rotate = item.rotation;

    canvas.appendChild(el);
    element.push(el);

    // events
    resizeHandler(el);

    el.addEventListener("click", (e) => {
      e.stopPropagation();
      selectElement(el);
    });

    el.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      startDrag(e);
    });
  });
  renderLayers();
}

window.addEventListener("DOMContentLoaded", () => {
  loadDesign();
});

//ye function ko selected element ko delete kar ta hai

function deleteSelectedElement() {
  if (!selectedElem) return;
  selectedElem.remove();
  element = element.filter((el) => el !== selectedElem);
  saveDesign();
  selectedElem = null;
  renderLayers();
}

document.addEventListener("keydown", (e) => {
  if (
    e.key === "Delete" &&
    selectedElem 
  ) {
    deleteSelectedElement();
  }
});
