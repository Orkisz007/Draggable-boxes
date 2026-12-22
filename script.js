let boxes = {
    box:            document.getElementsByClassName('draggable'),
    properties:     [{x: 0, y: 0, size: 0, deltaX: 0, deltaY: 0}],
    settings:       document.getElementsByClassName('settings'),
    currId:         -1,
    cursorPos:      {x: 0, y: 0}
};

let settings = {
    text:           document.getElementsByName('text'),
    background:     document.getElementsByName('backgroundColor'),
    color:          document.getElementsByName('fontColor'),
    size:           document.getElementsByName('size'),
    borderWidth:    document.getElementsByName('borderWidth'),
    borderColor:    document.getElementsByName("borderColor"),
    borderEnabled:  document.getElementsByName("borderEnabled"),
    isDraggable:    document.getElementsByName("isDraggable")
};

let indicators = {
    size:           document.getElementsByClassName('sizeIndicator'),
    borderWidth:    document.getElementsByClassName('borderWidthIndicator'),
};

let menuElements = {
    menu:           document.getElementById('Menu'),
    toggle:         document.getElementById('MenuToggle'),
    add:            document.getElementById('AddNew')
}

let playground = document.getElementById('Playground');

let newBlockTemplate = document.createElement('div');
newBlockTemplate.className = 'draggable';
newBlockTemplate.innerHTML = '<p></p>';

let newSettingsTemplate = document.createElement('section');
newSettingsTemplate.className = 'settings';
newSettingsTemplate.innerHTML = `
    <input type="text" name="text" aria-label="Text inside a block" placeholder="Text inside a block">
    <label class="slider">
        Box Size:
        <input type="range" name="size" min="100" max="300" value="150">
        <span class="sizeIndicator"></span>
    </label>
    <label class="color">
        <abbr title="Background color">BG Col:</abbr>
        <input type="color" name="backgroundColor">
    </label>
    <label class="color">
        <abbr title="Font color">Font Col:</abbr>
        <input type="color" name="fontColor">
    </label>
    <label class="checkbox">
        border:
        <input type="checkbox" name="borderEnabled" checked>
    </label>
    <label class="color">
        <abbr title="border color">border Col:</abbr>
        <input type="color" name="borderColor">
    </label>
    <label class="slider">
        <abbr title="border width">border Width:</abbr>
        <input type="range" name="borderWidth" min="0" max="5" value="3">
        <span class="borderWidthIndicator"></span>
    </label>
    <label class="checkbox">
        Draggable:
        <input type="checkbox" name="isDraggable" checked>
    </label>
    <label class="checkbox">
        Collisions:
        <input type="checkbox" name="doCollision">
    </label>
    <p class="close">&#10005;</p>
`;

menuElements.toggle.addEventListener('click', () => {
    menuElements.toggle.parentElement.classList.toggle('visible');
    menuElements.toggle.children[0].classList.toggle('inward');
})

menuElements.add.addEventListener('click', () => {
    createNewBlock("");
})

let mouseHandler = (e) => {
    boxes.properties.at(boxes.currId).x = e.x - boxes.cursorPos.x;
    boxes.properties.at(boxes.currId).y = e.y - boxes.cursorPos.y;
    checkEdges(boxes.currId);
    boxes.box.item(boxes.currId).style.translate = `
        ${boxes.properties.at(boxes.currId).x}px ${boxes.properties.at(boxes.currId).y}px
    `;
};
playground.addEventListener('mousedown', (e) => {
    boxes.currId = getIndex(e, '.draggable', boxes.box);
    // console.log(boxes.properties.at(boxes.currId));
    // console.log(boxes.box.item(boxes.currId).getBoundingClientRect());
    if (boxes.currId < 0)
        return;
    if (!settings.isDraggable.item(boxes.currId).checked)
        return;
    locateCursor(e);
    addEventListener('mousemove', mouseHandler);
    addEventListener('mouseup',
        () => {removeEventListener('mousemove', mouseHandler);},
        {once: true}
    );
})

playground.addEventListener('dblclick', (e) => {
    const index = getIndex(e, '.draggable', boxes.box);
    if (index < 0)
        return;
    highlight(index);
    menuElements.toggle.parentElement.classList.toggle('visible', true);
    boxes.settings.item(index).scrollIntoView();
    setTimeout(function () {
        removeHighlight();
    }, 1500);

})

menuElements.menu.addEventListener('input', (e) => {
    const index = getIndex(e, '.settings', boxes.settings);
    if (index < 0)
        return;
    changeSettings(index);
})

menuElements.menu.addEventListener('click', (e) => {
    const index = getIndex(e, '.settings', boxes.settings);
    if (index < 0)
        return;
    if (!e.target.classList.contains('close'))
        return;
    removeElement(index);
})

menuElements.menu.addEventListener('mouseover', (e) => {
    const index = getIndex(e, '.settings', boxes.settings);
    if (index < 0)
        return;
    highlight(index);
})

function highlight(index) {
    boxes.box.item(index).style.boxShadow = `
        0 0 10px ${parseInt(settings.borderWidth.item(index).value) +3}px ${settings.color.item(index).value}
    `;
    boxes.settings.item(index).style.backgroundColor = '#dfdfdf';
}

function removeHighlight(index) {
    boxes.box.item(index).style.boxShadow = 'none';
    boxes.settings.item(index).style.backgroundColor = '#fff';
}

menuElements.menu.addEventListener('mouseout', () => {
    for (let i = 0; i < boxes.box.length; i++)
        removeHighlight(i);
})

addEventListener("resize", () => {
    for (let i = 0; i < boxes.box.length; i++) {
        checkEdges(i);
        boxes.box.item(i).style.translate = `${boxes.properties.at(i).x}px ${boxes.properties.at(i).y}px`;
    }
})

function getIndex(e, className, prop) {
    const el = e.target.closest(className);
    if (!el)
        return -1;
    return Array.prototype.indexOf.call(prop, el)
}

function createNewBlock(value) {
    let index = boxes.box.length;

    playground.append(newBlockTemplate.cloneNode(true));
    menuElements.menu.append(newSettingsTemplate.cloneNode(true));

    settings.background.item(index).value = `
        #${Math.floor(Math.random() * 16777216).toString(16).padStart(6, "0")}
    `;
    settings.color.item(index).value = `#${Math.floor(Math.random() * 16777216).toString(16).padStart(6, "0")}`;

    boxes.box.item(index).style.translate = `
            ${Math.random() * (innerWidth - settings.size.item(index).value)}px
            ${Math.random() * (innerHeight - settings.size.item(index).value)}px
        `;
    boxes.box.item(index).style.left = ``;

    settings.text.item(index).value = value;

    boxes.properties.push({x: 0, y: 0, size: 0, deltaX: 0, deltaY: 0});

    changeSettings(index);
}

function changeSettings(id) {
    console.log("changeSettings");
    boxes.box.item(id).style.backgroundColor = settings.background.item(id).value;
    boxes.box.item(id).style.color = settings.color.item(id).value;
    boxes.box.item(id).children.item(0).textContent = settings.text.item(id).value;
    indicators.size.item(id).textContent = `${settings.size.item(id).value}px`;
    resize(id);
    
    indicators.borderWidth.item(id).textContent = `${settings.borderWidth.item(id).value}px`;
    console.log("reached");
    changeBorder(id);
    getBoxPosition(id);
    checkEdges(id);
    boxes.box.item(id).style.translate = `${boxes.properties.at(id).x}px ${boxes.properties.at(id).y}px`;
}

function resize(id) {
    boxes.properties.at(id).size = boxes.box.item(id).getBoundingClientRect().width;
    boxes.box.item(id).style.height = `${settings.size.item(id).value}px`;
    boxes.box.item(id).style.width = `${settings.size.item(id).value}px`;
    adjustPosition(id);
}

function changeBorder(id) {
    boxes.properties.at(id).size = boxes.box.item(id).getBoundingClientRect().width;
    if (settings.borderEnabled.item(id).checked) {
        console.log(true);
        settings.borderColor.item(id).disabled = false;
        settings.borderWidth.item(id).disabled = false;
        boxes.box.item(id).style.border = `
            ${settings.borderWidth.item(id).value}px solid ${settings.borderColor.item(id).value}
        `;
    }
    else {
        console.log(false);
        settings.borderColor.item(id).disabled = true;
        settings.borderWidth.item(id).disabled = true;
        boxes.box.item(id).style.border = 'none';
    }
    boxes.properties.at(id).size = boxes.box.item(id).getBoundingClientRect().width;
    adjustPosition(id);
}

function adjustPosition(id) {
    let bBox = boxes.box.item(id).getBoundingClientRect();
    boxes.properties.at(id).x = bBox.x - (bBox.width - boxes.properties.at(id).size) / 2;
    boxes.properties.at(id).y = bBox.y - (bBox.height - boxes.properties.at(id).size) / 2;
    checkEdges(id);
    boxes.box.item(id).style.translate = `${boxes.properties.at(id).x}px ${boxes.properties.at(id).y}px`;
}

function getBoxPosition(id) {
    let translate = boxes.box.item(id).getBoundingClientRect();
    boxes.properties.at(id).x = translate.x;
    boxes.properties.at(id).y = translate.y;
}

function removeElement(id) {
    boxes.box.item(id).remove();
    boxes.settings.item(id).remove();
}

createNewBlock("Drag me!");

function locateCursor(
    /**
     * @type {MouseEvent}
     */
    e
) {
    getBoxPosition(boxes.currId);
    boxes.cursorPos.x = Math.round(e.x - boxes.properties.at(boxes.currId).x);
    boxes.cursorPos.y = Math.round(e.y - boxes.properties.at(boxes.currId).y);
}


function checkEdges(id) {
    if (boxes.properties.at(id).x < 0)
        boxes.properties.at(id).x = 0;
    else if (boxes.properties.at(id).x + boxes.properties.at(id).size > innerWidth)
        boxes.properties.at(id).x = innerWidth - boxes.properties.at(id).size;
    if (boxes.properties.at(id).y < 0)
        boxes.properties.at(id).y = 0;
    else if (boxes.properties.at(id).y + boxes.properties.at(id).size > innerHeight)
        boxes.properties.at(id).y = innerHeight - boxes.properties.at(id).size;
}

function checkCollision() {
    if (boxes.box.length < 2)
        return false;
    let bBoxI;
    let bBoxJ;
    for (let i = 0; i < boxes.box.length; i++) {
        bBoxI = boxes.properties.at(i);
        for (let j = 0; j < boxes.box.length; j++) {
            if (boxes.box.item(i) === boxes.box.item(j))
                continue;
            bBoxJ = boxes.properties.at(j);
            if (bBoxI.x + bBoxI.size <= bBoxJ.x)
                continue;
            if (bBoxJ.x + bBoxJ.size <= bBoxI.x)
                continue;
            if (bBoxI.y + bBoxI.size <= bBoxJ.y)
                continue;
            if (bBoxJ.y + bBoxJ.size <= bBoxI.y)
                continue;
            return true;
        }
    }
    return false;
}

function boxMovesBox() {

}

setInterval(gameLoop, 50);

function getDeltas(id) {
    boxes.properties.at(id).deltaX = translate.x - boxes.properties.at(id).x;
    boxes.properties.at(id).deltaY = translate.y - boxes.properties.at(id).y;
    console.log(`DeltaX: ${boxes.properties.at(id).deltaX}, DeltaY: ${boxes.properties.at(id).deltaY}`)
}

function gameLoop() {
    console.log(checkCollision());
    for (let id in boxes.properties) {
        getDeltas(id);
    }

}