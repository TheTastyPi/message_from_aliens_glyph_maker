function eid(id) {return document.getElementById(id);}

const MAIN_CANVAS = eid("main_canvas");
const MAIN_CTX = MAIN_CANVAS.getContext("2d");
const GLYPH_ELEM = [];

const GLYPH_SIZE = 64;
const GLYPH_PADDING = 7;

var notificationTimeoutID = null;

const TAB_BTN = [];
const TAB_ID = ["radical_screen", "custom_screen", "modify_screen"];

const CUSTOM_GLYPH_CONTROL_BTN = [];
var customGlyphMode = 0;

const ARRANGE_BTN = [];
const ARRANGE_MOD_BTN = {};
const PAGE_BTN = [];
const COLOR_INPUT = [];

const UNDO_HISTORY = [[GLYPH.empty_glyph, []]];

const CUSTOM_GLYPH = [];

var modSize = 0.1;

var currentTab = 0;
var currentPage = 0;
const MAX_PAGE = [0, 0, 1];

var currentGlyph = GLYPH.empty_glyph;
var path = [];

function getTargetGlyph() {
    return currentGlyph.getSubGlyph(path);
}

function updateCurrentGlyph(undo = false) {
    let targetGlyph = getTargetGlyph();

    MAIN_CTX.clearRect(0, 0, MAIN_CANVAS.width, MAIN_CANVAS.height);
    targetGlyph.calculatePositions();
    targetGlyph.draw(MAIN_CTX, 10, 10, 256);

    for (let i in ARRANGE_BTN) ARRANGE_BTN[i].classList.remove("highlight");
    if (targetGlyph.arrangement !== null) {
        ARRANGE_BTN[targetGlyph.arrangement].classList.add("highlight");
    }
    if (targetGlyph.hasSpace) {
        ARRANGE_MOD_BTN.space.classList.add("highlight");
    } else {
        ARRANGE_MOD_BTN.space.classList.remove("highlight");
    }
    if (!undo) UNDO_HISTORY.push([currentGlyph, path]);
}

function addComp(glyph) {
    let targetGlyph = getTargetGlyph();
    let newGlyph;
    
    if (targetGlyph === GLYPH.empty_glyph) {
        newGlyph = glyph;
    } else if (targetGlyph === glyph) {
        newGlyph = new Glyph({
            comp1: targetGlyph,
            arrangement: ARRANGE.DOUBLE
        });
    } else if (targetGlyph.comp1 === glyph && targetGlyph.comp2 === null) {
        let nextArrange;
        switch (targetGlyph.arrangement) {
            case ARRANGE.DOUBLE:
                nextArrange = ARRANGE.TRIPLE;
                break;
            case ARRANGE.TRIPLE:
                nextArrange = ARRANGE.QUAD;
                break;
            case ARRANGE.QUAD:
                nextArrange = ARRANGE.QUAD;
                break;
        }
        changeArrangement(nextArrange)
        updateCurrentGlyph();
        return;
    } else {
        newGlyph = new Glyph({
            comp1: targetGlyph,
            comp2: glyph,
            arrangement: ARRANGE.HORIZONTAL
        });
    }

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function removeComp(num) {
    let targetGlyph = getTargetGlyph();
    let newGlyph;

    if (targetGlyph.comp1 === null || targetGlyph.comp2 === null) return;
    if (num === 0) {
        newGlyph = targetGlyph.comp2.copy();
    } else {
        newGlyph = targetGlyph.comp1.copy();
    }
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function changeArrangement(arrange) {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph === GLYPH.empty_glyph) return;
    let newGlyph = targetGlyph.copy();
    switch (arrange) {
        case ARRANGE.NONE:
            if (newGlyph.comp1 === null) return;
            break;
        case ARRANGE.HORIZONTAL:
        case ARRANGE.VERTICAL:
        case ARRANGE.CONTAIN:
            if (newGlyph.comp1 === null) return;
            if (newGlyph.comp2 === null) {
                newGlyph = new Glyph({
                    comp1: newGlyph.comp1,
                    comp2: newGlyph.comp1,
                })
            };
            break;
        case ARRANGE.SHELF:
            if (newGlyph.comp1 !== GLYPH.graphic && newGlyph.comp2 === GLYPH.graphic) swapComp();
            if (newGlyph.comp1 !== GLYPH.graphic) {
                newGlyph = new Glyph({
                    comp1: GLYPH.graphic,
                    comp2: newGlyph,
                })
            };
            break;
        case ARRANGE.DOUBLE:
        case ARRANGE.TRIPLE:
        case ARRANGE.QUAD:
            if (newGlyph.comp2 !== null && newGlyph.comp1 === newGlyph.comp2) {
                newGlyph = new Glyph({
                    comp1: newGlyph.comp1,
                })
            } else if (newGlyph.comp2 !== null || newGlyph.comp1 === null) {
                newGlyph = new Glyph({
                    comp1: newGlyph,
                })
            };
            break;
    }
    newGlyph.arrangement = arrange;

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function reflectGlyph() {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph === GLYPH.empty_glyph) return;
    let newGlyph = targetGlyph.copy();
    newGlyph.reflect = !newGlyph.reflect;

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function rotateGlyph(rotation) {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph === GLYPH.empty_glyph) return;
    let newGlyph = targetGlyph.copy();
    newGlyph.rotation += rotation;
    if (newGlyph.rotation < 0) newGlyph.rotation += 4;
    if (newGlyph.rotation > 3) newGlyph.rotation -= 4;

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function swapComp() {
    let targetGlyph = getTargetGlyph();

    let newGlyph = targetGlyph.copy();
    if (newGlyph.comp2 === null) return;
    if (newGlyph.arrange === ARRANGE.SHELF) return;
    let temp = newGlyph.comp1;
    newGlyph.comp1 = newGlyph.comp2;
    newGlyph.comp2 = temp;
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function toggleSpace() {
    let targetGlyph = getTargetGlyph();

    let newGlyph = targetGlyph.copy();
    newGlyph.hasSpace = !newGlyph.hasSpace;
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function modComp(num, x, y, s) {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph.comp2 === null) return;
    let newGlyph = targetGlyph.copy();
    function rot() {
        [x, y] = [y, -x];
    }
    for (let i = 0; i < newGlyph.rotation; i++) rot();
    if (newGlyph.reflect) x = -x;
    let target = newGlyph.mod1;
    if (num === 1) target = newGlyph.mod2;
    target[0] += x;
    target[1] += y;
    target[2] += s;
    for (let i in target) target[i] = Math.round(target[i] * 100) / 100;
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function resetMod() {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph.comp2 === null) return;
    let newGlyph = targetGlyph.copy();
    newGlyph.mod1 = [0, 0, 1];
    newGlyph.mod2 = [0, 0, 1];
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph();
}

function undo() {
    if (UNDO_HISTORY.length === 1) return;
    UNDO_HISTORY.pop();
    [currentGlyph, path] = UNDO_HISTORY[UNDO_HISTORY.length - 1];
    updateCurrentGlyph(true);
}

function clear() {
    currentGlyph = GLYPH.empty_glyph;
    path = [];
    updateCurrentGlyph();
}

async function exportGlyph() {
    if (currentGlyph === GLYPH.empty_glyph) return;
    let str = currentGlyph.toString();
    await navigator.clipboard.writeText(str);
    notify([GLYPH.word, GLYPH.is, GLYPH.in, GLYPH.imitate, GLYPH.de, GLYPH.storage]);
}

async function importGlyph() {
    try {
        let str = await navigator.clipboard.readText();
        let newGlyph = Glyph.parse(str);
        currentGlyph = newGlyph;
        path = [];
        updateCurrentGlyph();
    } catch {
        notify([GLYPH.recreation, GLYPH.is, GLYPH.fail, GLYPH.de]);
    }
}

function save() {
    let customs = CUSTOM_GLYPH.map((glyph) => glyph.toObj());
    let obj = {
        col: colors,
        cus: customs,
    }
    let str = JSON.stringify(obj);
    localStorage.setItem("MFAGMSave", str);
}

function load() {
    try {
        let obj = JSON.parse(localStorage.getItem("MFAGMSave"));
        if (!obj) return;
        let {col, cus} = obj;
        if (col) {
            colors = col
            updateColors();
        }
        if (cus) {
            let customs = cus.map((glyph) => Glyph.unObj(glyph));
            CUSTOM_GLYPH.splice(0, CUSTOM_GLYPH.length, ...customs);
            updateCustomGlyphs();
        }
    } catch {
        // whatever
    }
}

function updatePageBtn() {
    if (currentPage === 0) {
        PAGE_BTN[0].classList.remove("hidden");
        PAGE_BTN[1].classList.add("hidden");
    } else {
        PAGE_BTN[1].classList.remove("hidden");
        PAGE_BTN[0].classList.add("hidden");
    }
    if (currentPage === MAX_PAGE[currentTab]) {
        PAGE_BTN[2].classList.add("hidden");
    } else {
        PAGE_BTN[2].classList.remove("hidden");
    }
}

function switchTab(tab) {
    TAB_BTN[currentTab].classList.remove("highlight");
    TAB_BTN[tab].classList.add("highlight");
    eid(TAB_ID[currentTab] + currentPage).classList.add("hidden");
    eid(TAB_ID[currentTab] + "s").classList.add("hidden");
    eid(TAB_ID[tab] + 0).classList.remove("hidden");
    eid(TAB_ID[tab] + "s").classList.remove("hidden");
    currentTab = tab;
    currentPage = 0;
    updatePageBtn();
}

function changePage(dir) {
    eid(TAB_ID[currentTab] + currentPage).classList.add("hidden");
    eid(TAB_ID[currentTab] + (currentPage + dir)).classList.remove("hidden");
    currentPage += dir;
    updatePageBtn();
}

function getPageMaxGlyph(dx=0, dy=0) {
    let pageWidth = Math.floor(window.innerWidth / 2 / GLYPH_SIZE) + dx;
    let pageHeight = Math.floor(window.innerHeight / GLYPH_SIZE - 2) + dy;
    return pageWidth * pageHeight;
}

function updateColors() {
    COLOR_INPUT[0].value = colors.line;
    document.documentElement.style.setProperty("--line_color", colors.line);
    COLOR_INPUT[1].value = colors.bg;
    document.documentElement.style.setProperty("--bg_color", colors.bg);
    updateGlyphColor();
    save();
}

function resetColor() {
    colors = {
        bg: "rgb(0, 0, 0)",
        line: "rgb(251, 230, 185)"
    };
    updateColors();
}

function updateGlyphColor() {
    updateCurrentGlyph()
    for (let i in GLYPH_ELEM) {
        let [ctx, glyphs] = GLYPH_ELEM[i];
        ctx.clearRect(0, 0, GLYPH_SIZE * glyphs.length, GLYPH_SIZE);
        drawGlyphElem(ctx, glyphs);
    }
}

function drawGlyphElem(ctx, glyphs) {
    for (let i in glyphs) {
        glyphs[i].draw(
            ctx, 
            GLYPH_PADDING + i * GLYPH_SIZE, 
            GLYPH_PADDING, 
            GLYPH_SIZE - GLYPH_PADDING * 2
        );
    }
}

function createGlyphElem(glyphs) {
    let elem = document.createElement("canvas");
    elem.width = glyphs.length * GLYPH_SIZE;
    elem.height = GLYPH_SIZE;
    let ctx = elem.getContext("2d");
    drawGlyphElem(ctx, glyphs)
    GLYPH_ELEM.push([ctx, glyphs]);
    return elem;
}

function listRadicals() {
    eid("radical_screens").replaceChildren();
    for (let i = 0; i < RADICALS.length; i++) {
        let elem = createGlyphElem([RADICALS[i]]);
        elem.addEventListener("click", function() {
            addComp(RADICALS[i]);
        })
        let page = Math.floor(i / getPageMaxGlyph());
        if (Math.floor(i / getPageMaxGlyph()) === i / getPageMaxGlyph()) {
            let newPage = document.createElement("div");
            newPage.id = "radical_screen" + page;
            newPage.classList.add("main_screen_right");
            if (page !== currentPage || currentTab !== 0) newPage.classList.add("hidden");
            eid("radical_screens").appendChild(newPage);
            MAX_PAGE[0] = page;
        }
        let list = eid("radical_screen" + page);
        list.appendChild(elem);
    }
    updatePageBtn();
}

function addCustom() {
    if (currentGlyph === GLYPH.empty_glyph) return;
    CUSTOM_GLYPH.push(currentGlyph);
    updateCustomGlyphs()
    notify([GLYPH.word, GLYPH.is, GLYPH.in, GLYPH.variant, GLYPH.de, GLYPH.page]);
}

function customGlyphAction(i) {
    switch (customGlyphMode) {
        case 0:
            addComp(CUSTOM_GLYPH[i]);
            break;
        case 1:
            if (i === 0) return;
            [CUSTOM_GLYPH[i-1], CUSTOM_GLYPH[i]] = [CUSTOM_GLYPH[i], CUSTOM_GLYPH[i-1]];
            updateCustomGlyphs();
            break;
        case 2:
            if (i === CUSTOM_GLYPH.length-1) return;
            [CUSTOM_GLYPH[i], CUSTOM_GLYPH[i+1]] = [CUSTOM_GLYPH[i+1], CUSTOM_GLYPH[i]];
            updateCustomGlyphs();
            break;
        case 3:
            CUSTOM_GLYPH.splice(i, 1);
            updateCustomGlyphs();
            break;
    }
}

function switchCustomGlyphControlMode(mode) {
    CUSTOM_GLYPH_CONTROL_BTN[customGlyphMode].classList.remove("highlight");
    CUSTOM_GLYPH_CONTROL_BTN[mode].classList.add("highlight");
    customGlyphMode = mode;
}

function fillCustomGlyphControl() {
    let cont = eid("custom_screens_control");

    CUSTOM_GLYPH_CONTROL_BTN[0] = createGlyphElem([GLYPH.add]);
    CUSTOM_GLYPH_CONTROL_BTN[0].addEventListener("click", function(){
        switchCustomGlyphControlMode(0);
    })
    CUSTOM_GLYPH_CONTROL_BTN[0].classList.add("highlight");
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[0]);

    CUSTOM_GLYPH_CONTROL_BTN[1] = createGlyphElem([GLYPH.left]);
    CUSTOM_GLYPH_CONTROL_BTN[1].addEventListener("click", function(){
        switchCustomGlyphControlMode(1);
    })
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[1]);

    CUSTOM_GLYPH_CONTROL_BTN[2] = createGlyphElem([GLYPH.right]);
    CUSTOM_GLYPH_CONTROL_BTN[2].addEventListener("click", function(){
        switchCustomGlyphControlMode(2);
    })
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[2]);

    CUSTOM_GLYPH_CONTROL_BTN[3] = createGlyphElem([GLYPH.erase]);
    CUSTOM_GLYPH_CONTROL_BTN[3].addEventListener("click", function(){
        switchCustomGlyphControlMode(3);
    })
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[3]);
}

function updateCustomGlyphs() {
    eid("custom_screens_content").replaceChildren();
    if (CUSTOM_GLYPH.length === 0) {
        let newPage = document.createElement("div");
        newPage.id = "custom_screen0";
        newPage.classList.add("main_screen_right");
        if (0 !== currentPage || currentTab !== 1) newPage.classList.add("hidden");
        eid("custom_screens_content").appendChild(newPage);
        MAX_PAGE[1] = 0;
    }
    for (let i = 0; i < CUSTOM_GLYPH.length; i++) {
        let elem = createGlyphElem([CUSTOM_GLYPH[i]]);
        elem.addEventListener("click", function() {
            customGlyphAction(i);
        })
        let maxGlyph = getPageMaxGlyph(0, -1);
        let page = Math.floor(i / maxGlyph);
        if (Math.floor(i / maxGlyph) === i / maxGlyph) {
            let newPage = document.createElement("div");
            newPage.id = "custom_screen" + page;
            newPage.classList.add("main_screen_right");
            if (page !== currentPage || currentTab !== 1) newPage.classList.add("hidden");
            eid("custom_screens_content").appendChild(newPage);
            MAX_PAGE[1] = page;
        }
        let list = eid("custom_screen" + page);
        list.appendChild(elem);
    }
    updatePageBtn();
    save();
}

function notify(glyphs) {
    if (notificationTimeoutID !== null) clearTimeout(notificationTimeoutID);
    let cont = eid("notification");
    let msg = createGlyphElem(glyphs);
    cont.replaceChildren(msg);
    notificationTimeoutID = setTimeout(() => {
        cont.replaceChildren();
        notificationTimeoutID = null;
    }, 2000);
}

function writeTitle() {
    let elem = createGlyphElem([GLYPH.tasty, GLYPH.pi, GLYPH.de, GLYPH.word, GLYPH.variant, GLYPH.tool, GLYPH.empty_glyph, GLYPH.empty_glyph, GLYPH.empty_glyph]);
    eid("top_bar_left").appendChild(elem);

    let btn;
    btn = createGlyphElem([GLYPH.template]);
    btn.addEventListener("click", exportGlyph);
    eid("top_bar_left").appendChild(btn);

    btn = createGlyphElem([GLYPH.recreation]);
    btn.addEventListener("click", importGlyph);
    eid("top_bar_left").appendChild(btn);
}

function fillTopBar() {
    let cont = eid("top_bar_right");
    TAB_BTN[0] = createGlyphElem([GLYPH.radical]);
    TAB_BTN[0].addEventListener("click", function(){
        switchTab(0);
    })
    TAB_BTN[0].classList.add("highlight");
    cont.appendChild(TAB_BTN[0]);
    TAB_BTN[1] = createGlyphElem([GLYPH.variant]);
    TAB_BTN[1].addEventListener("click", function(){
        switchTab(1);
    })
    cont.appendChild(TAB_BTN[1]);
    TAB_BTN[2] = createGlyphElem([GLYPH.modify]);
    TAB_BTN[2].addEventListener("click", function(){
        switchTab(2);
    })
    cont.appendChild(TAB_BTN[2]);

    let temp = createGlyphElem([GLYPH.empty_glyph]);
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.undo]);
    temp.addEventListener("click", function(){
        undo();
    })
    cont.appendChild(temp);
    temp = createGlyphElem([GLYPH.erase]);
    temp.addEventListener("click", function(){
        clear();
    })
    cont.appendChild(temp);
    temp = createGlyphElem([GLYPH.store]);
    temp.addEventListener("click", function(){
        addCustom();
    })
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.empty_glyph, GLYPH.empty_glyph]);
    cont.appendChild(temp);

    PAGE_BTN[0] = createGlyphElem([GLYPH.empty_glyph]);
    cont.appendChild(PAGE_BTN[0]);
    PAGE_BTN[1] = createGlyphElem([GLYPH.prev_word]);
    PAGE_BTN[1].addEventListener("click", function(){
        changePage(-1);
    })
    cont.appendChild(PAGE_BTN[1]);
    PAGE_BTN[2] = createGlyphElem([GLYPH.next_word]);
    PAGE_BTN[2].addEventListener("click", function(){
        changePage(1);
    })
    cont.appendChild(PAGE_BTN[2]);
}

function addOptions() {
    let cont = eid("modify_screen0");
    let label = createGlyphElem([GLYPH.highlight, GLYPH.radical, GLYPH.empty_glyph]);
    cont.appendChild(label);
    
    let btn;
    btn = createGlyphElem([GLYPH.first]);
    btn.addEventListener("click", function(){
        if (getTargetGlyph().comp1 === null) return;
        if (getTargetGlyph().comp2 === null && getTargetGlyph().arrangement === ARRANGE.NONE) return;
        path.push(0);
        updateCurrentGlyph();
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.second]);
    btn.addEventListener("click", function(){
        if (getTargetGlyph().comp2 === null) return;
        path.push(1);
        updateCurrentGlyph();
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.exit]);
    btn.addEventListener("click", function(){
        if (path.length === 0) return;
        path.pop();
        updateCurrentGlyph();
    })
    cont.appendChild(btn);

    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.erase, GLYPH.radical, GLYPH.empty_glyph]);
    cont.appendChild(label);
    
    btn = createGlyphElem([GLYPH.first]);
    btn.addEventListener("click", function(){
        removeComp(0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.second]);
    btn.addEventListener("click", function(){
        removeComp(1);
    })
    cont.appendChild(btn);

    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.radical, GLYPH.position, GLYPH.empty_glyph]);
    cont.appendChild(label);

    let btn_glyphs = [GLYPH.horizontal, GLYPH.vertical, GLYPH.inside, GLYPH.graphic, GLYPH[2], GLYPH[3], GLYPH[4], GLYPH.false]
    for (let i = 0; i < 8; i++) {
        ARRANGE_BTN[i] = createGlyphElem([btn_glyphs[i]]);
        ARRANGE_BTN[i].addEventListener("click", function(){
            changeArrangement(i);
        })
        cont.appendChild(ARRANGE_BTN[i]);
    }

    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.modify, GLYPH.radical, GLYPH.position, GLYPH.empty_glyph]);
    cont.appendChild(label);
    
    ARRANGE_MOD_BTN.reflect = createGlyphElem([GLYPH.reflect]);
    ARRANGE_MOD_BTN.reflect.addEventListener("click", function(){
        reflectGlyph();
    })
    cont.appendChild(ARRANGE_MOD_BTN.reflect);
    ARRANGE_MOD_BTN.rotateCCW = createGlyphElem([GLYPH.ccw]);
    ARRANGE_MOD_BTN.rotateCCW.addEventListener("click", function(){
        rotateGlyph(-1);
    })
    cont.appendChild(ARRANGE_MOD_BTN.rotateCCW);
    ARRANGE_MOD_BTN.rotateCW = createGlyphElem([GLYPH.cw]);
    ARRANGE_MOD_BTN.rotateCW.addEventListener("click", function(){
        rotateGlyph(1);
    })
    cont.appendChild(ARRANGE_MOD_BTN.rotateCW);
    ARRANGE_MOD_BTN.swap = createGlyphElem([GLYPH.swap]);
    ARRANGE_MOD_BTN.swap.addEventListener("click", function(){
        swapComp();
    })
    cont.appendChild(ARRANGE_MOD_BTN.swap);
    ARRANGE_MOD_BTN.space = createGlyphElem([GLYPH.empty]);
    ARRANGE_MOD_BTN.space.addEventListener("click", function(){
        toggleSpace();
    })
    cont.appendChild(ARRANGE_MOD_BTN.space);
    
    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.modify, GLYPH.first, GLYPH.radical, GLYPH.empty_glyph]);
    cont.appendChild(label);

    btn = createGlyphElem([GLYPH.left]);
    btn.addEventListener("click", function(){
        modComp(0, -modSize, 0, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.right]);
    btn.addEventListener("click", function(){
        modComp(0, modSize, 0, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.up]);
    btn.addEventListener("click", function(){
        modComp(0, 0, -modSize, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.down]);
    btn.addEventListener("click", function(){
        modComp(0, 0, modSize, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.decrease]);
    btn.addEventListener("click", function(){
        modComp(0, 0, 0, -modSize);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.increase]);
    btn.addEventListener("click", function(){
        modComp(0, 0, 0, modSize);
    })
    cont.appendChild(btn);
    
    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.modify, GLYPH.second, GLYPH.radical, GLYPH.empty_glyph]);
    cont.appendChild(label);

    btn = createGlyphElem([GLYPH.left]);
    btn.addEventListener("click", function(){
        modComp(1, -modSize, 0, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.right]);
    btn.addEventListener("click", function(){
        modComp(1, modSize, 0, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.up]);
    btn.addEventListener("click", function(){
        modComp(1, 0, -modSize, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.down]);
    btn.addEventListener("click", function(){
        modComp(1, 0, modSize, 0);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.decrease]);
    btn.addEventListener("click", function(){
        modComp(1, 0, 0, -modSize);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.increase]);
    btn.addEventListener("click", function(){
        modComp(1, 0, 0, modSize);
    })
    cont.appendChild(btn);
    
    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.modify, GLYPH.strength, GLYPH.empty_glyph]);
    cont.appendChild(label);
    
    let bigBtn = createGlyphElem([GLYPH.big]);
    let smallBtn = createGlyphElem([GLYPH.small]);
    bigBtn.classList.add("highlight");
    bigBtn.addEventListener("click", function(){
        modSize = 0.1;
        bigBtn.classList.add("highlight");
        smallBtn.classList.remove("highlight");
    })
    cont.appendChild(bigBtn);
    smallBtn.addEventListener("click", function(){
        modSize = 0.01;
        bigBtn.classList.remove("highlight");
        smallBtn.classList.add("highlight");
    })
    cont.appendChild(smallBtn);
    
    cont.appendChild(document.createElement("br"));

    btn = createGlyphElem([GLYPH.undo, GLYPH.modify]);
    btn.addEventListener("click", function(){
        resetMod();
    })
    cont.appendChild(btn);
    
    cont = eid("modify_screen1");

    label = createGlyphElem([GLYPH.word, GLYPH.color, GLYPH.empty_glyph]);
    cont.appendChild(label);

    COLOR_INPUT[0] = document.createElement("input");
    COLOR_INPUT[0].style.width = GLYPH_SIZE + "px";
    COLOR_INPUT[0].style.height = GLYPH_SIZE + "px";
    COLOR_INPUT[0].type = "color";
    COLOR_INPUT[0].value = colors.line;
    COLOR_INPUT[0].addEventListener("input", function() {
        colors.line = COLOR_INPUT[0].value;
        updateColors();
    })
    cont.appendChild(COLOR_INPUT[0]);

    cont.appendChild(document.createElement("br"));

    label = createGlyphElem([GLYPH.empty, GLYPH.color, GLYPH.empty_glyph]);
    cont.appendChild(label);

    COLOR_INPUT[1] = document.createElement("input");
    COLOR_INPUT[1].style.width = GLYPH_SIZE + "px";
    COLOR_INPUT[1].style.height = GLYPH_SIZE + "px";
    COLOR_INPUT[1].type = "color";
    COLOR_INPUT[1].value = colors.bg;
    COLOR_INPUT[1].addEventListener("input", function() {
        colors.bg = COLOR_INPUT[1].value;
        updateColors();
    })
    cont.appendChild(COLOR_INPUT[1]);
    
    cont.appendChild(document.createElement("br"));

    btn = createGlyphElem([GLYPH.undo, GLYPH.color]);
    btn.addEventListener("click", function(){
        resetColor();
    })
    cont.appendChild(btn);
}

function init() {
    writeTitle();
    fillTopBar();
    fillCustomGlyphControl();
    listRadicals();
    addOptions();
    load();
    window.addEventListener("resize", function () {
        listRadicals();
        updateCustomGlyphs();
    })
}

init();