function eid(id) {return document.getElementById(id);}

const MAIN_CANVAS = eid("main_canvas");
const MAIN_CTX = MAIN_CANVAS.getContext("2d");
const GLYPH_ELEM = [];

const GLYPH_SIZE = 64;
const GLYPH_PADDING = 7;

const EMPTY_GLYPH_ELEM = createGlyphElem([GLYPH.empty_glyph]);
var notificationTimeoutID = null;

const TAB_BTN = [];
const TAB_ID = ["radical_screen", "custom_screen", "modify_screen", "message_screen"];

const CUSTOM_GLYPH_CONTROL_BTN = [];
var customGlyphMode = 0;

const MESSAGE_CONTROL_BTN = [];
var messageMode = 0;

const ARRANGE_BTN = [];
const ARRANGE_MOD_BTN = {};
const PAGE_BTN = [];
const COLOR_INPUT = [];

const UNDO_HISTORY = [[GLYPH.empty_glyph, []]];
const MSG_UNDO_HISTORY = [[[], 0]];
const CUSTOM_GLYPH_UNDO_HISTORY = [[]];
const MESSAGE_UNDO_HISTORY = [[]];

const CUSTOM_GLYPH = [];

var modSize = 0.1;

var currentTab = 0;
var currentPage = 0;
const MAX_PAGE = [0, 0, 1, 0];

var currentMsgPage = 0;
var maxMsgPage = 0;

var currentGlyph = GLYPH.empty_glyph;
var path = [];

var UIMode = 0;

var currentMessage = [];
var prevMsgCursor = 0;
var msgCursor = 0;
var storedMessage = [];

function getTargetGlyph() {
    return currentGlyph.getSubGlyph(path);
}

function updateCurrentGlyph(record = false) {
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
    if (record) UNDO_HISTORY.push([currentGlyph, path]);
}

function drawCursor(ctx, x) {
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = LINE_WIDTH;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GLYPH_SIZE);
    ctx.stroke();
    ctx.globalAlpha = 1;
}

function updateCurrentMessage(record = false) {
    let cont = eid("message");
    cont.replaceChildren();

    let pageCount = 0;
    let newPage = document.createElement("div");
    newPage.id = "message" + pageCount;
    if (pageCount !== currentMsgPage) newPage.classList.add("hidden");
    eid("message").appendChild(newPage);

    let lineCount = 1;
    let line = [];
    for (let i = 0; i <= currentMessage.length; i++) {
        let glyph = currentMessage[i]
        if (line.length === getPageMaxColumn() || !glyph) {
            let newLine = createGlyphElem(line, getPageMaxColumn());
            if (lineCount === 1) newLine.classList.add("underline");
            let start = i - line.length;
            newLine.addEventListener("click", function(e) {
                let offset = Math.round(e.clientX / GLYPH_SIZE);
                msgCursor = start + offset;
                if (msgCursor > i) msgCursor = i;
                updateCurrentMessage(true);
            })
            if (start <= msgCursor && msgCursor <= i) {
                drawCursor(newLine.getContext("2d"), (msgCursor + line.length - i) * GLYPH_SIZE);
            }
            if (lineCount > getPageMaxRow(-1)) {
                lineCount = 1;
                pageCount++;
                newPage = document.createElement("div");
                newPage.id = "message" + pageCount;
                if (pageCount !== currentMsgPage) newPage.classList.add("hidden");
                eid("message").appendChild(newPage);
            }
            newPage.append(newLine);
            if (glyph === null) {
                line = [];
            } else {
                line = [GLYPH.empty_glyph];
            }
            lineCount++;
        }
        if (!glyph) continue;
        line.push(glyph);
    }

    maxMsgPage = pageCount;
    if (currentMsgPage > maxMsgPage) {
        currentMsgPage = maxMsgPage;
        eid("message" + maxMsgPage).classList.remove("hidden");
    }
    updateMsgPageBtn();

    if (record) MSG_UNDO_HISTORY.push([[...currentMessage], prevMsgCursor]);
}

function addComp(glyph) {
    if (UIMode === 1) {
        currentMessage.splice(msgCursor, 0, glyph);
        prevMsgCursor = msgCursor;
        msgCursor++;
        updateCurrentMessage(true);
        return;
    }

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
        updateCurrentGlyph(true);
        return;
    } else {
        newGlyph = new Glyph({
            comp1: targetGlyph,
            comp2: glyph,
            arrangement: ARRANGE.HORIZONTAL
        });
    }

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph(true);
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
    updateCurrentGlyph(true);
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
    updateCurrentGlyph(true);
}

function reflectGlyph() {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph === GLYPH.empty_glyph) return;
    let newGlyph = targetGlyph.copy();
    newGlyph.reflect = !newGlyph.reflect;

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph(true);
}

function rotateGlyph(rotation) {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph === GLYPH.empty_glyph) return;
    let newGlyph = targetGlyph.copy();
    newGlyph.rotation += rotation;
    if (newGlyph.rotation < 0) newGlyph.rotation += 4;
    if (newGlyph.rotation > 3) newGlyph.rotation -= 4;

    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph(true);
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
    updateCurrentGlyph(true);
}

function toggleSpace() {
    let targetGlyph = getTargetGlyph();

    let newGlyph = targetGlyph.copy();
    newGlyph.hasSpace = !newGlyph.hasSpace;
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph(true);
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
    updateCurrentGlyph(true);
}

function resetMod() {
    let targetGlyph = getTargetGlyph();

    if (targetGlyph.comp2 === null) return;
    let newGlyph = targetGlyph.copy();
    newGlyph.mod1 = [0, 0, 1];
    newGlyph.mod2 = [0, 0, 1];
    
    currentGlyph = currentGlyph.setSubGlyph(newGlyph, path);
    updateCurrentGlyph(true);
}

function undo() {
    if (UIMode === 1) {
        if (MSG_UNDO_HISTORY.length === 1) return;
        let [, newCursor] = MSG_UNDO_HISTORY.pop();
        [currentMessage, ] = MSG_UNDO_HISTORY[MSG_UNDO_HISTORY.length - 1];
        msgCursor = newCursor;
        updateCurrentMessage();
        return;
    }
    if (UNDO_HISTORY.length === 1) return;
    UNDO_HISTORY.pop();
    [currentGlyph, path] = UNDO_HISTORY[UNDO_HISTORY.length - 1];
    updateCurrentGlyph();
}

function clear() {
    if (UIMode === 1) {
        if (msgCursor === 0) return;
        currentMessage.splice(msgCursor-1, 1);
        prevMsgCursor = msgCursor;
        msgCursor--;
        updateCurrentMessage(true);
        return;
    }
    currentGlyph = GLYPH.empty_glyph;
    path = [];
    updateCurrentGlyph(true);
}

function msgToObj(msg) {
    return msg.map(glyph => {
        if (glyph === null) return -2;
        if (glyph === GLYPH.empty_glyph) return -1;
        return glyph.toObj();
    });
}

function msgUnObj(obj) {
    return obj.map(glyph => {
        if (glyph === -2) return null;
        if (glyph === -1) return GLYPH.empty_glyph;
        return Glyph.unObj(glyph);
    });
}

async function exportGlyph() {
    if (UIMode === 1) {
        let str = JSON.stringify(msgToObj(currentMessage));
        await navigator.clipboard.writeText(str);
        notify([GLYPH.message, GLYPH.is, GLYPH.in, GLYPH.imitate, GLYPH.de, GLYPH.storage]);
        return;
    }
    if (currentGlyph === GLYPH.empty_glyph) return;
    let str = currentGlyph.toString();
    await navigator.clipboard.writeText(str);
    notify([GLYPH.word, GLYPH.is, GLYPH.in, GLYPH.imitate, GLYPH.de, GLYPH.storage]);
}

async function importGlyph() {
    if (UIMode === 1) {
        try {
            let str = await navigator.clipboard.readText();
            currentMessage = msgUnObj(JSON.parse(str));
            updateCurrentMessage(true);
        } catch {
            notify([GLYPH.recreation, GLYPH.is, GLYPH.fail, GLYPH.de]);
        }
        return;
    }
    try {
        let str = await navigator.clipboard.readText();
        let newGlyph = Glyph.parse(str);
        currentGlyph = newGlyph;
        path = [];
        updateCurrentGlyph(true);
    } catch {
        notify([GLYPH.recreation, GLYPH.is, GLYPH.fail, GLYPH.de]);
    }
}

function save() {
    let customs = CUSTOM_GLYPH.map(glyph => glyph.toObj());
    let messages = storedMessage.map(msg => msgToObj(msg));
    let obj = {
        col: colors,
        cus: customs,
        msg: messages,
    }
    let str = JSON.stringify(obj);
    localStorage.setItem("MFAGMSave", str);
}

function load() {
    try {
        let obj = JSON.parse(localStorage.getItem("MFAGMSave"));
        if (!obj) return;
        let {col, cus, msg} = obj;
        if (col) {
            colors = col
            updateColors();
        }
        if (cus) {
            let customs = cus.map(glyph => Glyph.unObj(glyph));
            CUSTOM_GLYPH.splice(0, CUSTOM_GLYPH.length, ...customs);
            CUSTOM_GLYPH_UNDO_HISTORY.splice(0, CUSTOM_GLYPH_UNDO_HISTORY.length, [...CUSTOM_GLYPH]);
            updateCustomGlyphs();
        }
        if (msg) {
            let messages = msg.map(msg => msgUnObj(msg));
            storedMessage = messages;
            MESSAGE_UNDO_HISTORY.splice(0, MESSAGE_UNDO_HISTORY.length, [...storedMessage]);
            updateStoredMessage();
        }
    } catch {
        // whatever
    }
}

function updatePageBtn() {
    if (currentPage === 0) {
        PAGE_BTN[0].classList.add("invis");
    } else {
        PAGE_BTN[0].classList.remove("invis");
    }
    if (currentPage === MAX_PAGE[currentTab]) {
        PAGE_BTN[1].classList.add("invis");
    } else {
        PAGE_BTN[1].classList.remove("invis");
    }
}

function updateMsgPageBtn() {
    if (currentMsgPage === 0) {
        eid("msg_page_left").classList.add("invis");
    } else {
        eid("msg_page_left").classList.remove("invis");
    }
    if (currentMsgPage === maxMsgPage) {
        eid("msg_page_right").classList.add("invis");
    } else {
        eid("msg_page_right").classList.remove("invis");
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
    if (currentPage + dir > MAX_PAGE[currentTab] || currentPage + dir < 0) return;
    eid(TAB_ID[currentTab] + currentPage).classList.add("hidden");
    eid(TAB_ID[currentTab] + (currentPage + dir)).classList.remove("hidden");
    currentPage += dir;
    updatePageBtn();
}

function changeMsgPage(dir) {
    if (currentMsgPage + dir > maxMsgPage || currentMsgPage + dir < 0) return;
    eid("message" + currentMsgPage).classList.add("hidden");
    eid("message" + (currentMsgPage + dir)).classList.remove("hidden");
    currentMsgPage += dir;
    updateMsgPageBtn();
}


function getPageMaxColumn(dx=0) {
    return Math.floor(window.innerWidth / 2 / GLYPH_SIZE) + dx;
}

function getPageMaxRow(dy=0) {
    return Math.floor(window.innerHeight / GLYPH_SIZE - 2) + dy;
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
    updateCurrentGlyph();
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

function createGlyphElem(glyphs, width = glyphs.length) {
    if (glyphs.length === 0) glyphs = [GLYPH.empty_glyph];
    let elem = document.createElement("canvas");
    elem.width = width * GLYPH_SIZE;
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
    if (UIMode === 1) {
        storedMessage.push([...currentMessage]);
        updateStoredMessage(true);
        notify([GLYPH.message, GLYPH.is, GLYPH.in, GLYPH.message, GLYPH.de, GLYPH.page]);
        return;
    }
    if (currentGlyph === GLYPH.empty_glyph) return;
    CUSTOM_GLYPH.push(currentGlyph);
    updateCustomGlyphs(true);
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
            updateCustomGlyphs(true);
            break;
        case 2:
            if (i === CUSTOM_GLYPH.length-1) return;
            [CUSTOM_GLYPH[i], CUSTOM_GLYPH[i+1]] = [CUSTOM_GLYPH[i+1], CUSTOM_GLYPH[i]];
            updateCustomGlyphs(true);
            break;
        case 3:
            CUSTOM_GLYPH.splice(i, 1);
            updateCustomGlyphs(true);
            break;
        case 4:
            CUSTOM_GLYPH.splice(i, 1, currentGlyph.copy());
            updateCustomGlyphs(true);
            notify([GLYPH.word, GLYPH.replace, GLYPH.by, GLYPH.current, GLYPH.word]);
            break;
    }
}

function undoCustomGlyphAction() {
    if (CUSTOM_GLYPH_UNDO_HISTORY.length === 1) return;
    CUSTOM_GLYPH_UNDO_HISTORY.pop();
    newCus = CUSTOM_GLYPH_UNDO_HISTORY[CUSTOM_GLYPH_UNDO_HISTORY.length - 1];
    CUSTOM_GLYPH.splice(0, CUSTOM_GLYPH.length, ...newCus);
    updateCustomGlyphs();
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

    CUSTOM_GLYPH_CONTROL_BTN[4] = createGlyphElem([GLYPH.replace]);
    CUSTOM_GLYPH_CONTROL_BTN[4].addEventListener("click", function(){
        switchCustomGlyphControlMode(4);
    })
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[4]);

    CUSTOM_GLYPH_CONTROL_BTN[5] = createGlyphElem([GLYPH.undo]);
    CUSTOM_GLYPH_CONTROL_BTN[5].addEventListener("click", function(){
        undoCustomGlyphAction();
    })
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[5]);
}

function updateCustomGlyphs(record = false) {
    eid("custom_screens_content").replaceChildren();
    if (CUSTOM_GLYPH.length === 0) {
        let newPage = document.createElement("div");
        newPage.id = "custom_screen0";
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
            if (page !== currentPage || currentTab !== 1) newPage.classList.add("hidden");
            eid("custom_screens_content").appendChild(newPage);
            MAX_PAGE[1] = page;
        }
        let list = eid("custom_screen" + page);
        list.appendChild(elem);
    }
    if (currentTab === 1 && currentPage > MAX_PAGE[1]) {
        currentPage = MAX_PAGE[1];
        eid("custom_screen" + currentPage).classList.remove("hidden");
    }
    updatePageBtn();
    if (record) CUSTOM_GLYPH_UNDO_HISTORY.push([...CUSTOM_GLYPH]);
    save();
}

function getTitle(glyphs) {
    let end = glyphs.findIndex((glyph) => glyph === null);
    if (end === -1) end = glyphs.length;
    if (end > getPageMaxColumn()) end = getPageMaxColumn();
    return glyphs.slice(0, end);
}

function updateStoredMessage(record) {
    eid("message_screens_content").replaceChildren();
    if (storedMessage.length === 0) {
        let newPage = document.createElement("div");
        newPage.id = "message_screen0";
        if (0 !== currentPage || currentTab !== 3) newPage.classList.add("hidden");
        eid("message_screens_content").appendChild(newPage);
        MAX_PAGE[3] = 0;
    }
    for (let i = 0; i < storedMessage.length; i++) {
        let title = getTitle(storedMessage[i]);
        if (title.length === 0) title = [GLYPH.false, GLYPH.name];
        let elem = createGlyphElem(title);
        elem.addEventListener("click", function() {
            messageAction(i);
        })
        elem.classList.add("underline");
        let maxRow = getPageMaxRow(-1);
        let page = Math.floor(i / maxRow);
        if (Math.floor(i / maxRow) === i / maxRow) {
            let newPage = document.createElement("div");
            newPage.id = "message_screen" + page;
            if (page !== currentPage || currentTab !== 3) newPage.classList.add("hidden");
            eid("message_screens_content").appendChild(newPage);
            MAX_PAGE[3] = page;
        }
        let list = eid("message_screen" + page);
        if (Math.floor(i / maxRow) !== i / maxRow) {
            list.appendChild(document.createElement("br"));
        }
        list.appendChild(elem);
    }
    if (currentTab === 3 && currentPage > MAX_PAGE[3]) {
        currentPage = MAX_PAGE[3];
        eid("message_screen" + currentPage).classList.remove("hidden");
    }
    updatePageBtn();
    if (record) MESSAGE_UNDO_HISTORY.push([...storedMessage]);
    save();
}

function undoMessageAction() {
    if (MESSAGE_UNDO_HISTORY.length === 1) return;
    MESSAGE_UNDO_HISTORY.pop();
    newMsg = MESSAGE_UNDO_HISTORY[MESSAGE_UNDO_HISTORY.length - 1];
    storedMessage = [...newMsg];
    updateStoredMessage();
}

function messageAction(i) {
    switch (messageMode) {
        case 0:
            currentMessage = [...storedMessage[i]];
            prevMsgCursor = msgCursor;
            msgCursor = 0;
            currentMsgPage = 0;
            updateCurrentMessage(true);
            break;
        case 1:
            if (i === 0) return;
            [storedMessage[i-1], storedMessage[i]] = [storedMessage[i], storedMessage[i-1]];
            updateStoredMessage(true);
            break;
        case 2:
            if (i === storedMessage.length-1) return;
            [storedMessage[i], storedMessage[i+1]] = [storedMessage[i+1], storedMessage[i]];
            updateStoredMessage(true);
            break;
        case 3:
            storedMessage.splice(i, 1);
            updateStoredMessage(true);
            break;
        case 4:
            storedMessage.splice(i, 1, [...currentMessage]);
            updateStoredMessage(true);
            notify([GLYPH.message, GLYPH.replace, GLYPH.by, GLYPH.current, GLYPH.message]);
            break;
    }
}

function switchMessageControlMode(mode) {
    MESSAGE_CONTROL_BTN[messageMode].classList.remove("highlight");
    MESSAGE_CONTROL_BTN[mode].classList.add("highlight");
    messageMode = mode;
}

function fillMessageControl() {
    let cont = eid("message_screens_control");

    MESSAGE_CONTROL_BTN[0] = createGlyphElem([GLYPH.recreation]);
    MESSAGE_CONTROL_BTN[0].addEventListener("click", function(){
        switchMessageControlMode(0);
    })
    MESSAGE_CONTROL_BTN[0].classList.add("highlight");
    cont.appendChild(MESSAGE_CONTROL_BTN[0]);

    MESSAGE_CONTROL_BTN[1] = createGlyphElem([GLYPH.up]);
    MESSAGE_CONTROL_BTN[1].addEventListener("click", function(){
        switchMessageControlMode(1);
    })
    cont.appendChild(MESSAGE_CONTROL_BTN[1]);

    MESSAGE_CONTROL_BTN[2] = createGlyphElem([GLYPH.down]);
    MESSAGE_CONTROL_BTN[2].addEventListener("click", function(){
        switchMessageControlMode(2);
    })
    cont.appendChild(MESSAGE_CONTROL_BTN[2]);

    MESSAGE_CONTROL_BTN[3] = createGlyphElem([GLYPH.erase]);
    MESSAGE_CONTROL_BTN[3].addEventListener("click", function(){
        switchMessageControlMode(3);
    })
    cont.appendChild(MESSAGE_CONTROL_BTN[3]);

    MESSAGE_CONTROL_BTN[4] = createGlyphElem([GLYPH.replace]);
    MESSAGE_CONTROL_BTN[4].addEventListener("click", function(){
        switchMessageControlMode(4);
    })
    cont.appendChild(MESSAGE_CONTROL_BTN[4]);

    CUSTOM_GLYPH_CONTROL_BTN[5] = createGlyphElem([GLYPH.undo]);
    CUSTOM_GLYPH_CONTROL_BTN[5].addEventListener("click", function(){
        undoMessageAction();
    })
    cont.appendChild(CUSTOM_GLYPH_CONTROL_BTN[5]);
}

function updateUI() {
    let glyphOnly = document.getElementsByClassName("glyph_only");
    let messageOnly = document.getElementsByClassName("message_only")
    if (UIMode === 0) {
        for (let e of glyphOnly) e.classList.remove("hidden");
        for (let e of messageOnly) e.classList.add("hidden");
        eid("UIModeBtn").classList.remove("highlight");
    } else {
        for (let e of glyphOnly) e.classList.add("hidden");
        for (let e of messageOnly) e.classList.remove("hidden");
        eid("UIModeBtn").classList.add("highlight");
    }
}

function switchUIMode() {
    UIMode = 1 - UIMode;
    if (currentTab === 2 && UIMode === 1) switchTab(0);
    if (currentTab === 3 && UIMode === 0) switchTab(0);
    updateUI();
}

function notify(glyphs) {
    if (notificationTimeoutID !== null) clearTimeout(notificationTimeoutID);
    let cont = eid("notification");
    let msg = createGlyphElem(glyphs);
    cont.replaceChildren(msg);
    notificationTimeoutID = setTimeout(() => {
        cont.replaceChildren(EMPTY_GLYPH_ELEM);
        notificationTimeoutID = null;
    }, 2000);
}

function writeTitle() {
    let cont = eid("top_bar_left");
    let elem = createGlyphElem([GLYPH.tasty, GLYPH.pi, GLYPH.tool, GLYPH.empty_glyph]);
    cont.appendChild(elem);

    elem = createGlyphElem([GLYPH.empty_glyph, GLYPH.empty_glyph, GLYPH.empty_glyph]);
    elem.classList.add("glyph_only");
    cont.appendChild(elem);

    let btn;
    
    btn = createGlyphElem([GLYPH.prev_word]);
    btn.id = "msg_page_left";
    btn.classList.add("message_only");
    btn.addEventListener("click", function() {
        changeMsgPage(-1);
    });
    cont.appendChild(btn);

    btn = createGlyphElem([GLYPH.next_word]);
    btn.id = "msg_page_right";
    btn.classList.add("message_only");
    btn.addEventListener("click", function() {
        changeMsgPage(1);
    });
    cont.appendChild(btn);

    btn = createGlyphElem([GLYPH.modify]);
    btn.classList.add("message_only");
    btn.addEventListener("click", function() {
        let pos = msgCursor - 1;
        if (pos < 0 || currentMessage[pos] === null || currentMessage[pos] === GLYPH.empty_glyph) pos = msgCursor;
        if (pos > currentMessage.length || currentMessage[pos] === null || currentMessage[pos] === GLYPH.empty_glyph) return;
        currentGlyph = currentMessage[pos].copy();
        switchUIMode();
        updateCurrentGlyph(true);
    });
    cont.appendChild(btn);

    btn = createGlyphElem([GLYPH.message]);
    btn.id = "UIModeBtn";
    btn.addEventListener("click", switchUIMode);
    cont.appendChild(btn);

    btn = createGlyphElem([GLYPH.store]);
    btn.addEventListener("click", addCustom);
    cont.appendChild(btn);

    btn = createGlyphElem([GLYPH.template]);
    btn.addEventListener("click", exportGlyph);
    cont.appendChild(btn);

    btn = createGlyphElem([GLYPH.recreation]);
    btn.addEventListener("click", importGlyph);
    cont.appendChild(btn);
}

function fillTopBar() {
    let cont = eid("top_bar_right");
    TAB_BTN[0] = createGlyphElem([GLYPH.radical]);
    TAB_BTN[0].addEventListener("click", function(){
        switchTab(0);
    });
    TAB_BTN[0].classList.add("highlight");
    cont.appendChild(TAB_BTN[0]);
    TAB_BTN[1] = createGlyphElem([GLYPH.variant]);
    TAB_BTN[1].addEventListener("click", function(){
        switchTab(1);
    });
    cont.appendChild(TAB_BTN[1]);
    TAB_BTN[2] = createGlyphElem([GLYPH.modify]);
    TAB_BTN[2].classList.add("glyph_only");
    TAB_BTN[2].addEventListener("click", function(){
        switchTab(2);
    });
    cont.appendChild(TAB_BTN[2]);
    TAB_BTN[3] = createGlyphElem([GLYPH.message]);
    TAB_BTN[3].classList.add("message_only");
    TAB_BTN[3].addEventListener("click", function(){
        switchTab(3);
    });
    cont.appendChild(TAB_BTN[3]);

    let temp = createGlyphElem([GLYPH.empty_glyph]);
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.undo]);
    temp.addEventListener("click", undo);
    cont.appendChild(temp);
    temp = createGlyphElem([GLYPH.erase]);
    temp.addEventListener("click", clear);
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.empty_glyph, GLYPH.empty_glyph, GLYPH.empty_glyph]);
    temp.classList.add("glyph_only");
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.lexical_line]);
    temp.classList.add("message_only");
    temp.addEventListener("click", function() {
        currentMessage.splice(msgCursor, 0, null);
        prevMsgCursor = msgCursor;
        msgCursor++;
        updateCurrentMessage(true);
    });
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.empty]);
    temp.classList.add("message_only");
    temp.addEventListener("click", function() {
        currentMessage.splice(msgCursor, 0, GLYPH.empty_glyph);
        prevMsgCursor = msgCursor;
        msgCursor++;
        updateCurrentMessage(true);
    });
    cont.appendChild(temp);

    temp = createGlyphElem([GLYPH.destroy]);
    temp.classList.add("message_only");
    temp.addEventListener("click", function() {
        currentMessage = [];
        prevMsgCursor = msgCursor;
        currentMsgPage = 0;
        msgCursor = 0;
        updateCurrentMessage(true);
    });
    cont.appendChild(temp);

    PAGE_BTN[0] = createGlyphElem([GLYPH.prev_word]);
    PAGE_BTN[0].addEventListener("click", function(){
        changePage(-1);
    })
    cont.appendChild(PAGE_BTN[0]);
    PAGE_BTN[1] = createGlyphElem([GLYPH.next_word]);
    PAGE_BTN[1].addEventListener("click", function(){
        changePage(1);
    })
    cont.appendChild(PAGE_BTN[1]);
}

function addOptions() {
    let cont = eid("modify_screen0");
    let label = createGlyphElem([GLYPH.enter, GLYPH.radical, GLYPH.empty_glyph]);
    cont.appendChild(label);
    
    let btn;
    btn = createGlyphElem([GLYPH.first]);
    btn.addEventListener("click", function(){
        if (getTargetGlyph().comp1 === null) return;
        if (getTargetGlyph().comp2 === null && getTargetGlyph().arrangement === ARRANGE.NONE) return;
        path.push(0);
        updateCurrentGlyph(true);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.second]);
    btn.addEventListener("click", function(){
        if (getTargetGlyph().comp2 === null) return;
        path.push(1);
        updateCurrentGlyph(true);
    })
    cont.appendChild(btn);
    btn = createGlyphElem([GLYPH.exit]);
    btn.addEventListener("click", function(){
        if (path.length === 0) return;
        path.pop();
        updateCurrentGlyph(true);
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
    fillMessageControl();
    listRadicals();
    addOptions();
    load();
    updateCustomGlyphs();
    updateCurrentMessage();
    updateStoredMessage();
    window.addEventListener("resize", function () {
        listRadicals();
        updateCustomGlyphs();
        updateCurrentMessage();
        updateStoredMessage();
    })
    eid("notification").appendChild(EMPTY_GLYPH_ELEM);
    updateUI();
    updateMsgPageBtn();
}

init();