const GLYPH = {};

function drawPath(ctx, x, y, scale, points) {
    let newPath = true;
    for (let i = 0; i < points.length/2; i++) {
        let dx = points[2*i];
        let dy = points[2*i+1];
        if (dx === undefined) {
            newPath = true;
            continue;
        }
        if (newPath) {
            ctx.moveTo(x + scale*dx, y + scale*dy);
            newPath = false;
        } else {
            ctx.lineTo(x + scale*dx, y + scale*dy);
        }
    }
}

new Glyph({
    name: "big",
    path: [
        0, 1,
        0, 0.5,
        1, 0.5,
        ,,
        1, 0,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "small",
    ...GLYPH.big,
    rotation: 2,
})
new Glyph({
    name: "positive",
    path: [
        0, 0.5,
        1, 0.5,
        ,,
        1, 0,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "negative",
    ...GLYPH.positive,
    rotation: 2,
})
new Glyph({
    name: "size",
    path: [
        0, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        1, 0,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "true",
    path: [
        1, 0,
        0, 0,
        0, 1,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "false",
    ...GLYPH.true,
    rotation: 2,
})
new Glyph({
    name: "set",
    path: [
        0, 0,
        0, 1/3,
        1, 1/3,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "combine",
    path: [
        0, 0,
        0.5, 0,
        0.5, 1,
        0, 1,
        ,,
        0.5, 0.5,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "split",
    ...GLYPH.combine,
    rotation: 2,
})
new Glyph({
    name: "cycle",
    path: [
        0, 0,
        1, 0,
        0, 1,
        1, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "change",
    path: [
        1, 1,
        0, 0,
        1, 0, 
        0, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "static",
    ...GLYPH.change,
    rotation: 2,
})
new Glyph({
    name: "same",
    path: [
        0, 0.5,
        0.5, 0.5,
        0.5, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "different",
    ...GLYPH.same,
    reflect: true,
})
new Glyph({
    name: "than",
    path: [
        0, 0,
        1, 0,
        ,,
        0, 1,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "place",
    path: [
        0, 0,
        1, 0,
        1, 1,
        0, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "path",
    comp1: GLYPH.place,
    comp2: GLYPH.place,
    arrangement: ARRANGE.VERTICAL,
    isBasic: true,
})
new Glyph({
    name: "sky",
    path: [
        0.5, 0,
        1, 0.5,
        0.5, 1,
        0, 0.5,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "time",
    path: [
        0.5, 0,
        1, 0.5,
        0.5, 1,
        0, 0.5,
        null, null,
        ,,
        1, 0,
        0.5, 0,
        ,,
        0, 1,
        0.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "later",
    path: [
        0.5, 0,
        1, 0.5,
        0.5, 1,
        0, 0.5,
        null, null,
        ,,
        1, 0,
        0.5, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "earlier",
    ...GLYPH.later,
    rotation: 2,
})
new Glyph({
    name: "direction",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.25, 0.25,
        0.75, 0.25,
        0.75, 0.75,
        0.25, 0.75,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "left",
    path: [
        0.5, 0.5,
        -0.5, 0.5,
        ,,
        0, 0,
        1, 0,
        1, 1,
        0, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "right",
    ...GLYPH.left,
    rotation: 2,
})
new Glyph({
    name: "up",
    path: [
        0.5, 0.5,
        0.5, -0.5,
        ,,
        0, 0,
        1, 0,
        1, 1,
        0, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "down",
    ...GLYPH.up,
    rotation: 2,
})
new Glyph({
    name: "forward",
    path: [
        0.5, 0.5,
        -0.5, -0.5,
        ,,
        0, 0,
        1, 0,
        1, 1,
        0, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "alien",
    path: [
        0, 0,
        1, 1,
        ,,
        1, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0,
        0.5, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "alien_to_them",
    ...GLYPH.alien,
    rotation: 2,
})
new Glyph({
    name: "sex",
    path: [
        0, 0,
        1, 1,
        ,,
        1, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0.5,
        0.5, -0.5,
        ,,
        0.25, -0.5,
        0.75, -0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "male",
    path: [
        0, 0,
        1, 1,
        ,,
        1, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0.5,
        0.5, -0.5,
        ,,
        0.25, -0.25,
        0.5, -0.5,
        0.75, -0.25,
    ],
    isBasic: true,
})
new Glyph({
    name: "female",
    path: [
        0, 0,
        1, 1,
        ,,
        1, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0.5,
        0.5, -0.5,
        ,,
        0.25, -0.75,
        0.5, -0.5,
        0.75, -0.75,
    ],
    isBasic: true,
})
new Glyph({
    name: "gender3",
    path: [
        0, 0,
        1, 1,
        ,,
        1, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0.5,
        0.5, -0.5,
        ,,
        0.25, -0.25,
        0.25, -0.5,
        0.75, -0.5,
        0.75, -0.25,
    ],
    isBasic: true,
})
new Glyph({
    name: "humanity",
    path: [
        0, 0,
        1, 1,
        0, 2,
        ,,
        1, 0,
        0, 1,
        1, 2,
        ,,
        0.25, 1.75,
        0.25, 2.25,
        ,,
        0.75, 1.75,
        0.75, 2.25,
    ],
    isBasic: true,
})
new Glyph({
    name: "god",
    path: [
        0, 0,
        1, 1,
        ,,
        1, 0,
        0, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0,
        0.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "limb",
    path: [
        0, 0,
        0, 0.5,
        1, 0.5,
        1, 0,
        0.5, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "undo",
    ...GLYPH.limb,
    rotation: 2,
})
new Glyph({
    name: "do",
    ...GLYPH.limb,
    rotation: 3,
})
new Glyph({
    name: "get",
    ...GLYPH.limb,
    rotation: 1,
})
new Glyph({
    name: "tool",
    path: [
        0, 1,
        1, 0,
        ,,
        0.5, 0,
        0.5, 0.5,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "weapon",
    path: [
        0, 1,
        1, 0,
        ,,
        0.5, 0,
        1, 0,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "weapon2",
    ...GLYPH.weapon,
    rotation: 1,
})
new Glyph({
    name: "head",
    path: [
        0, 1,
        1, 0,
        2, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "brain",
    path: [
        0, 1,
        1, 0,
        2, 1,
        null, null,
        ,,
        1, 0,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "mouth",
    path: [
        0.5, 1,
        0, 1,
        1, 0,
        2, 1,
        1.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "eye",
    path: [
        0, 1,
        1, 0,
        2, 1,
        null, null,
        ,,
        0, 0.5,
        0.5, 0.5,
        ,,
        2, 0.5,
        1.5, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "think",
    path: [
        0, 1,
        1, 0,
        2, 1,
        null, null,
        ,,
        0, 0,
        2, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "nostril",
    path: [
        0, 1,
        1, 0,
        2, 1,
        null, null,
        ,,
        1, 1,
        1, 1.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "lung",
    path: [
        0, 1,
        1, 0,
        2, 1,
        null, null,
        ,,
        0.5, 0.5,
        0.5, 1,
        ,,
        1.5, 0.5,
        1.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "this",
    path: [
        0, 1,
        0, 0,
        1, 0,
        ,,
        0, 0,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "and",
    path: [
        0, 1,
        1, 0,
        2, 1,
        3, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "or",
    path: [
        0, 1,
        1, 0,
        2, 1,
        3, 0,
        ,,
        1.5, 0,
        1.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "graphic",
    path: [
        0, 0,
        0, 0.5,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "surface",
    path: [
        0, 0,
        0, 1,
        1, 1,
        1, 0,
        null, null,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0.5, 0,
        0.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "de",
    path: [
        0, 1,
        1, 0,
        2, 1,
    ],
    isBasic: true,
    shift: [0, -0.25],
})
new Glyph({
    name: "-ness",
    path: [
        0, 0,
        1, 1,
        2, 0,
    ],
    isBasic: true,
    shift: [0, 0.25],
})
new Glyph({
    name: "in",
    path: [
        0, 0,
        0.5, 0,
        1, 0.5,
        0.5, 1,
        0, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "contain",
    ...GLYPH.in,
    rotation: 2,
})
new Glyph({
    name: "to",
    path: [
        0, 0,
        1, 1,
        0, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "from",
    ...GLYPH.to,
    rotation: 2,
})
new Glyph({
    name: "unsure",
    path: [
        1, 0,
        0, 0,
        0, 1,
        1, 1,
        ,,
        0.5, 0.5,
        1.5, 0.5,
        1.5, 1.5,
        0.5, 1.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "object",
    path: [
        0, 0,
        0, 1,
        0.5, 1,
        0.5, 0,
        null, null,
        ,,
        0, 0.5,
        0.5, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "game",
    path: [
        0, 1,
        3, 1,
        ,,
        0, 2,
        3, 2,
        ,,
        1, 0,
        1, 3,
        ,,
        2, 0,
        2, 3,
    ],
    isBasic: true,
})
new Glyph({
    name: "ship",
    path: [
        0, 0,
        1, 0,
        1, 1,
        0, 1,
        null, null,
        ,,
        0, 0,
        -1, -1,
        ,,
        1, 0,
        2, -1,
    ],
    isBasic: true,
})
new Glyph({
    name: "fish",
    path: [
        0, 0,
        0, 2,
        1, 2,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0.5, 2,
        0, 2.5,
        1, 2.5,
        0.5, 2,
    ],
    isBasic: true,
})
new Glyph({
    name: "bird",
    path: [
        0, 0,
        0, 2,
        1, 2,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0, 0.5,
        -0.5, 1,
        ,,
        1, 0.5,
        1.5, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "fin",
    path: [
        0, 0,
        1, 1,
        0, 1,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "pig",
    path: [
        0, 0,
        0, 2,
        1, 2,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0, 0.5,
        -0.5, 0.5,
        ,,
        0, 1.5,
        -0.5, 1.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "bug",
    path: [
        0, 0,
        0, 2,
        1, 2,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0, 0,
        0, -0.5,
        ,,
        1, 0,
        1, -0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "worm",
    path: [
        0, 0,
        0, 2,
        1, 2,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0.5, -0.5,
        0.5, 2.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "branch",
    path: [
        0, 0,
        1, 1,
        2, 0,
        ,,
        1, 0,
        1, 3,
    ],
    isBasic: true,
})
new Glyph({
    name: "tiny",
    path: [
        0, 0,
        0, 3,
        1, 3,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0, 2,
        1, 2,
    ],
    isBasic: true,
})
new Glyph({
    ...GLYPH.set,
    name: "shield",
    rotation: 2,
    isBasic: true,
})
new Glyph({
    name: "bump",
    path: [
        0, 1,
        0, 0,
        1, 0,
        1, -1,
        2, -1,
        2, 0,
        3, 0,
        3, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "indent",
    ...GLYPH.bump,
    rotation: 2,
})
new Glyph({
    name: "kelp",
    path: [
        1, 0,
        0, 1,
        2, 3,
        1, 4,
        ,,
        0, 4,
        2, 4,
    ],
    isBasic: true,
})
new Glyph({
    name: "tree",
    path: [
        0, 0,
        1, 1,
        ,,
        0, 1,
        1, 0,
        ,,
        0.5, 0.5,
        0.5, 1.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "air",
    path: [
        0.5, 0,
        1, 0.5,
        0.5, 1,
        0, 0.5,
        null, null,
        ,,
        0.5, 1,
        1, 1.5,
        0.5, 2,
        0, 1.5,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "dirt",
    path: [
        0, 0,
        0, 1,
        2, 1,
        2, 0,
        null, null,
    ],
    isBasic: true,
})
new Glyph({
    name: "fire",
    path: [
        0, 1,
        0.5, 0.5,
        1, 1,
        ,,
        0.5, 0.5,
        0.5, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "hot",
    path: [
        0, 1,
        0.5, 0.5,
        1, 1,
        ,,
        0, 0.5,
        0.5, 0,
        1, 0.5,
        ,,
        0.5, 0.5,
        0.5, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "cold",
    ...GLYPH.hot,
    rotation: 2,
})
new Glyph({
    name: "temperate",
    path: [
        0, 1,
        0.5, 0.5,
        1, 1,
        ,,
        0, -0.5,
        0.5, 0,
        1, -0.5,
        ,,
        0.5, 0.5,
        0.5, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "water",
    path: [
        0.5, 0,
        0, 0.5,
        ,,
        0.5, 0.5,
        0, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "ice",
    path: [
        0, 0,
        0, 2,
        1, 2,
        1, 0,
        null, null,
        ,,
        0, 1,
        1, 1,
        ,,
        0.25, 0.75,
        0.75, 0.25,
        ,,
        0.25, 1.75,
        0.75, 1.25,
    ],
    isBasic: true,
})
new Glyph({
    name: "metal",
    path: [
        0, 0,
        0, 1,
        2, 1,
        2, 0,
        null, null,
        ,,
        0, 0,
        1, -1,
        2, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "wave",
    path: [
        1, 0,
        0, 1,
        1, 2,
        0, 3,
    ],
    isBasic: true,
})
new Glyph({
    name: "electricity",
    path: [
        0.5, 0,
        1, 0.5,
        0.5, 1,
        0, 0.5,
        null, null,
        ,,
        0.5, 0,
        0.5, 1.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "X",
    path: [
        0, 0,
        1, 1,
        ,,
        0, 1,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "0",
    path: [
        0, 0,
        2/3, 0,
        2/3, 1,
        0, 1,
        ,,
        1/3, 0,
        1/3, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "1",
    path: [
        0, 0,
        0, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "2",
    path: [
        0, 0,
        0, 1,
        ,,
        1/3, 0,
        1/3, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "3",
    path: [
        0, 0,
        0, 1,
        ,,
        1/3, 0,
        1/3, 1,
        ,,
        2/3, 0,
        2/3, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "4",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0.5,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "5",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "6",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
    ],
    isBasic: true,
})
new Glyph({
    name: "10",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "20",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "30",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "40",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "50",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "60",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "100",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "200",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "300",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "400",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "500",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "600",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "1000",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
        ,,
        0, -2/8,
        1, -2/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "2000",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
        ,,
        0, -2/8,
        1, -2/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "3000",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
        ,,
        0, -2/8,
        1, -2/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "4000",
    path: [
        0.5, 0,
        0.5, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
        ,,
        0, -2/8,
        1, -2/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "5000",
    path: [
        2/6, 0,
        2/6, 1,
        ,,
        4/6, 0,
        4/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
        ,,
        0, -2/8,
        1, -2/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "6000",
    path: [
        1/6, 0,
        1/6, 1,
        ,,
        3/6, 0,
        3/6, 1,
        ,,
        5/6, 0,
        5/6, 1,
        ,,
        0, 0.5,
        1, 0.5,
        ,,
        0, 0,
        1, 0,
        ,,
        0, -1/8,
        1, -1/8,
        ,,
        0, -2/8,
        1, -2/8,
    ],
    isBasic: true,
})
new Glyph({
    name: "0.1",
    ...GLYPH[10],
    rotation: 2,
})
new Glyph({
    name: "0.2",
    ...GLYPH[20],
    rotation: 2,
})
new Glyph({
    name: "0.3",
    ...GLYPH[30],
    rotation: 2,
})
new Glyph({
    name: "0.4",
    ...GLYPH[40],
    rotation: 2,
})
new Glyph({
    name: "0.5",
    ...GLYPH[50],
    rotation: 2,
})
new Glyph({
    name: "0.6",
    ...GLYPH[60],
    rotation: 2,
})
new Glyph({
    name: "0.01",
    ...GLYPH[100],
    rotation: 2,
})
new Glyph({
    name: "0.02",
    ...GLYPH[200],
    rotation: 2,
})
new Glyph({
    name: "0.03",
    ...GLYPH[300],
    rotation: 2,
})
new Glyph({
    name: "0.04",
    ...GLYPH[400],
    rotation: 2,
})
new Glyph({
    name: "0.05",
    ...GLYPH[500],
    rotation: 2,
})
new Glyph({
    name: "0.06",
    ...GLYPH[600],
    rotation: 2,
})
new Glyph({
    name: "0.001",
    ...GLYPH[1000],
    rotation: 2,
})
new Glyph({
    name: "0.002",
    ...GLYPH[2000],
    rotation: 2,
})
new Glyph({
    name: "0.003",
    ...GLYPH[3000],
    rotation: 2,
})
new Glyph({
    name: "0.004",
    ...GLYPH[4000],
    rotation: 2,
})
new Glyph({
    name: "0.005",
    ...GLYPH[5000],
    rotation: 2,
})
new Glyph({
    name: "0.006",
    ...GLYPH[6000],
    rotation: 2,
})
new Glyph({
    name: "line_radical",
    path: [
        0, 0,
        1, 0,
    ],
    isBasic: true,
})
new Glyph({
    name: "2line_radical",
    path: [
        0, 0,
        1, 0,
        ,,
        0, 1/4,
        1, 1/4,
    ],
    isBasic: true,
})
new Glyph({
    name: "3line_radical",
    path: [
        0, 0,
        1, 0,
        ,,
        0, 1/4,
        1, 1/4,
        ,,
        0, 2/4,
        1, 2/4,
    ],
    isBasic: true,
})
new Glyph({
    name: "slant_radical",
    path: [
        0, 0,
        1, 1,
    ],
    isBasic: true,
})
new Glyph({
    name: "corner_radical",
    path: [
        0, 0,
        0, 1,
        1, 1,
    ],
    isBasic: true,
})

new Glyph({
    name: "empty_glyph",
    path: [],
})

new Glyph({
    name: "taste",
    comp1: GLYPH.water,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "tasty",
    comp1: GLYPH.true,
    comp2: GLYPH.taste,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "circle",
    comp1: GLYPH.graphic,
    comp2: GLYPH.cycle,
    arrangement: ARRANGE.SHELF,
})
new Glyph({
    name: "pi",
    comp1: GLYPH.circle,
    comp2: GLYPH.size,
    arrangement: ARRANGE.VERTICAL,
    mod2: [0, 0, 0.8],
})

new Glyph({
    name: "word",
    comp1: GLYPH.graphic,
    comp2: GLYPH.think,
    arrangement: ARRANGE.SHELF,
})
new Glyph({
    name: "variant",
    comp1: GLYPH.true,
    comp2: GLYPH.change,
    arrangement: ARRANGE.CONTAIN,
})

new Glyph({
    name: "radical",
    comp1: GLYPH.word,
    comp2: GLYPH[2],
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "modify",
    comp1: GLYPH.change,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})

new Glyph({
    name: "position",
    comp1: GLYPH.place,
    comp2: GLYPH.object,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "horizontal",
    comp1: GLYPH.line_radical,
    comp2: GLYPH.direction,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "vertical",
    comp1: GLYPH[1],
    comp2: GLYPH.direction,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "inside",
    comp1: GLYPH.place,
    comp2: GLYPH.in,
    arrangement: ARRANGE.CONTAIN,
})

new Glyph({
    name: "light",
    comp1: GLYPH.sky,
    comp2: GLYPH[1],
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "reflect",
    comp1: GLYPH.light,
    comp2: GLYPH.undo,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "stream",
    comp1: GLYPH.water,
    comp2: GLYPH.path,
    arrangement: ARRANGE.HORIZONTAL,
})
new Glyph({
    name: "ccw",
    comp1: GLYPH.true,
    comp2: GLYPH.stream,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "cw",
    comp1: GLYPH.false,
    comp2: GLYPH.stream,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "swap",
    comp1: GLYPH.change,
    comp2: GLYPH[2],
    arrangement: ARRANGE.HORIZONTAL,
})

new Glyph({
    name: "erase",
    comp1: GLYPH.word,
    comp2: GLYPH.undo,
    arrangement: ARRANGE.VERTICAL,
})

new Glyph({
    name: "imitate",
    comp1: GLYPH.same,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "template",
    comp1: GLYPH.imitate,
    comp2: GLYPH.from,
    arrangement: ARRANGE.HORIZONTAL,
})
new Glyph({
    name: "recreation",
    comp1: GLYPH.imitate,
    comp2: GLYPH.to,
    arrangement: ARRANGE.HORIZONTAL,
})

new Glyph({
    name: "increase",
    comp1: GLYPH.big,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "decrease",
    comp1: GLYPH.small,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "can",
    comp1: GLYPH.true,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "strength",
    comp1: GLYPH.can,
    comp2: GLYPH.size,
    arrangement: ARRANGE.VERTICAL,
    mod2: [0, 0, 0.6],
})

new Glyph({
    name: "first",
    comp1: GLYPH.from,
    comp2: GLYPH[1],
    arrangement: ARRANGE.HORIZONTAL,
})
new Glyph({
    name: "second",
    comp1: GLYPH.from,
    comp2: GLYPH[2],
    arrangement: ARRANGE.HORIZONTAL,
})

new Glyph({
    name: "empty",
    comp1: GLYPH.graphic,
    comp2: GLYPH[0],
    arrangement: ARRANGE.SHELF,
})

new Glyph({
    name: "color",
    comp1: GLYPH.de,
    comp2: GLYPH.surface,
    arrangement: ARRANGE.VERTICAL,
})

new Glyph({
    name: "prev_word",
    comp1: GLYPH.left,
    comp2: GLYPH.word,
    arrangement: ARRANGE.HORIZONTAL,
})
new Glyph({
    name: "next_word",
    comp1: GLYPH.right,
    comp2: GLYPH.word,
    arrangement: ARRANGE.HORIZONTAL,
})

new Glyph({
    name: "add",
    comp1: GLYPH.positive,
    comp2: GLYPH.change,
    arrangement: ARRANGE.VERTICAL,
})

new Glyph({
    name: "storage",
    comp1: GLYPH.place,
    comp2: GLYPH.set,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "store",
    comp1: GLYPH.storage,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})

new Glyph({
    name: "paper",
    comp1: GLYPH.place,
    comp2: GLYPH.graphic,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "page",
    comp1: GLYPH.paper,
    comp2: GLYPH[1],
    arrangement: ARRANGE.HORIZONTAL,
})

new Glyph({
    name: "is",
    comp1: GLYPH.than,
    comp2: GLYPH.true,
    arrangement: ARRANGE.CONTAIN,
})
new Glyph({
    name: "fail",
    comp1: GLYPH.false,
    comp2: GLYPH.game,
    arrangement: ARRANGE.CONTAIN,
})

new Glyph({
    name: "enter",
    comp1: GLYPH.in,
    comp2: GLYPH.limb,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "not_in",
    comp1: GLYPH.in,
    comp2: GLYPH.false,
    arrangement: ARRANGE.CONTAIN,
    mod2: [-0.25, 0, 1],
})
new Glyph({
    name: "exit",
    comp1: GLYPH.limb,
    comp2: GLYPH.not_in,
    arrangement: ARRANGE.VERTICAL,
})

new Glyph({
    name: "message",
    comp1: GLYPH.word,
    arrangement: ARRANGE.TRIPLE,
})
new Glyph({
    name: "line",
    comp1: GLYPH.graphic,
    comp2: GLYPH.line_radical,
    arrangement: ARRANGE.SHELF,
    mod2: [0, -0.1, 1],
})
new Glyph({
    name: "lexical_line",
    comp1: GLYPH.word,
    comp2: GLYPH.line,
    arrangement: ARRANGE.VERTICAL,
})
new Glyph({
    name: "destroy",
    comp1: GLYPH.object,
    comp2: GLYPH.undo,
    arrangement: ARRANGE.VERTICAL,
    mod2: [0, 0, 0.5],
})
new Glyph({
    name: "name",
    comp1: GLYPH.graphic,
    comp2: GLYPH.alien,
    arrangement: ARRANGE.SHELF,
})

new Glyph({
    name: "replace",
    comp1: GLYPH.change,
    comp2: GLYPH[1],
    arrangement: ARRANGE.HORIZONTAL,
})

new Glyph({
    name: "by",
    comp1: GLYPH.from,
    arrangement: ARRANGE.DOUBLE,
})

new Glyph({
    name: "current",
    comp1: GLYPH.this,
    comp2: GLYPH.time,
    arrangement: ARRANGE.HORIZONTAL,
})