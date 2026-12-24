var colors = {
    bg: "rgb(0, 0, 0)",
    line: "rgb(251, 230, 185)"
}

const LINE_WIDTH = 2.5;

const ARRANGE = {
    HORIZONTAL: 0,
    VERTICAL: 1,
    CONTAIN: 2,
    SHELF: 3, // only with 'graphic' glyph
    DOUBLE: 4,
    TRIPLE: 5,
    QUAD: 6,
    NONE: 7,
}

const SPACE = 0.15;

const ALL_GLYPHS = [];
const RADICALS = [];

// comp1 & comp2 may be null
// both null => basic glyph
// comp2 null only => only one component glyph
class Glyph {
    constructor({comp1 = null, comp2 = null, arrangement = null, hasSpace = true, name = null, isBasic = false,
        reflect = false, rotation = 0, shift = [0, 0], mod1 = [0, 0, 1], mod2 = [0, 0, 1], path = null}) {
        this.comp1 = comp1;
        this.comp2 = comp2;
        this.arrangement = arrangement;
        this.hasSpace = hasSpace;
        this.isBasic = isBasic;
        this.reflect = reflect;
        this.rotation = rotation;
        this.shift = shift;
        this.mod1 = mod1;
        this.mod2 = mod2;
        this.path = path;
        if (path === null) {
            this.calculatePositions();
        } else {
            let minX = path[0], minY = path[1], maxX = path[0], maxY = path[1];
            for (let i = 0; i < path.length; i += 2) {
                if (path[i] == null) continue;
                if (path[i] < minX) minX = path[i];
                if (path[i] > maxX) maxX = path[i];
                if (path[i+1] < minY) minY = path[i+1];
                if (path[i+1] > maxY) maxY = path[i+1];
            }
            let pathScale = Math.min(1/(maxX - minX), 1/(maxY - minY));
            for (let i = 0; i < path.length; i += 2) {
                if (path[i] == null) continue;
                path[i] -= minX;
                path[i+1] -= minY
                path[i] *= pathScale;
                path[i+1] *= pathScale;
            }
            this.width = (maxX - minX) * pathScale;
            this.height = (maxY - minY) * pathScale;
            this.positions = null;
        }
        if (isBasic) this.id = ALL_GLYPHS.length;
        ALL_GLYPHS.push(this);
        GLYPH[name] = this;
        if (isBasic) RADICALS.push(this);
    }

    getSubGlyph(path) {
        let glyph = this;
        for (let i in path) {
            if (!path[i]) {
                glyph = glyph.comp1;
            } else {
                glyph = glyph.comp2;
            }
        }
        return glyph;
    }

    setSubGlyph(glyph, path) {
        if (path.length === 0) return glyph;
        let newGlyph = this.copy();
        let curr = newGlyph;
        for (let i = 0; i < path.length-1; i++) {
            if (!path[i]) {
                curr.comp1 = curr.comp1.copy();
                curr = curr.comp1;
            } else {
                curr.comp2 = curr.comp2.copy();
                curr = curr.comp2;
            }
        }
        if (!path[path.length-1]) {
            curr.comp1 = glyph;
        } else {
            curr.comp2 = glyph;
        }
        return newGlyph;
    }

    #getCompDim() {
        let width1 = this.comp1.width * this.mod1[2];
        let height1 = this.comp1.height * this.mod1[2];
        if (this.comp1.rotation % 2 === 1) [width1, height1] = [height1, width1];
        if (this.comp2 === null) return [width1, height1];
        let width2 = this.comp2.width * this.mod2[2];
        let height2 = this.comp2.height * this.mod2[2];
        if (this.comp2.rotation % 2 === 1) [width2, height2] = [height2, width2];
        return [width1, height1, width2, height2];
    }

    copy() {
        if (this.isBasic) {
            let newGlyph = new Glyph({
                comp1: this,
                comp2: null,
                arrangement: ARRANGE.NONE,
            });
            return newGlyph;
        }
        let newGlyph = new Glyph({...this});
        newGlyph.mod1 = [...this.mod1];
        newGlyph.mod2 = [...this.mod2];
        return newGlyph;
    }

    calculatePositions() {
        if (this.arrangement === null) return;
        switch (this.arrangement) {
            case ARRANGE.HORIZONTAL:
                this.#calculatePositionsHorizontal();
                break;
            case ARRANGE.VERTICAL:
                this.#calculatePositionsVertical();
                break;
            case ARRANGE.CONTAIN:
                this.#calculatePositionsContain();
                break;
            case ARRANGE.SHELF:
                this.#calculatePositionsShelf();
                break;
            case ARRANGE.DOUBLE:
                this.#calculatePositionsDouble();
                break;
            case ARRANGE.TRIPLE:
                this.#calculatePositionsTriple();
                break;
            case ARRANGE.QUAD:
                this.#calculatePositionsQuad();
                break;
            case ARRANGE.NONE:
                this.#calculatePositionsNone();
                break;
        }
        for (let i = 0; i < this.positions.length; i++) {
            if (this.positions[i][0] === 0) {
                let [dx, dy, ds] = this.mod1;
                this.positions[i][1] += dx;
                this.positions[i][2] += dy;
                this.positions[i][3] *= ds;
            } else {
                let [dx, dy, ds] = this.mod2;
                this.positions[i][1] += dx;
                this.positions[i][2] += dy;
                this.positions[i][3] *= ds;
            }
        }
        let minX = this.positions[0][1], minY = this.positions[0][2], 
            maxX = this.positions[0][1], maxY = this.positions[0][2];
        for (let i = 0; i < this.positions.length; i++) {
            let [num, x, y, s] = this.positions[i];
            let width, height;
            if (num === 0) {
                width = this.comp1.width * s;
                height = this.comp1.height * s;
                if (this.comp1.rotation % 2 === 1) [width, height] = [height, width];
            } else {
                width = this.comp2.width * s;
                height = this.comp2.height * s;
                if (this.comp2.rotation % 2 === 1) [width, height] = [height, width];
            }
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (x + width < minX) minX = x + width;
            if (x + width > maxX) maxX = x + width;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (y + height < minY) minY = y + height;
            if (y + height > maxY) maxY = y + height;
        }
        let scale = Math.min(1/(maxX - minX), 1/(maxY - minY));
        for (let i = 0; i < this.positions.length; i++) {
            this.positions[i][1] -= minX;
            this.positions[i][2] -= minY;
            this.positions[i][1] *= scale;
            this.positions[i][2] *= scale;
            this.positions[i][3] *= scale;
        }
        this.width = (maxX - minX) * scale;
        this.height = (maxY - minY) * scale;
    }

    #calculatePositionsHorizontal() {
        let [width1, height1, width2, height2] = this.#getCompDim();
        let totalWidth = width1 + width2;
        if (this.hasSpace) totalWidth += SPACE;
        if (totalWidth > 1) {
            let scale = 1 / totalWidth;
            let newY1 = 0.5 - (height1 * scale / 2);
            let newY2 = 0.5 - (height2 * scale / 2);
            let newX2 = width1 * scale;
            if (this.hasSpace) newX2 += SPACE * scale;
            let offsetY = Math.min(newY1, newY2);
            newY1 -= offsetY;
            newY2 -= offsetY;
            this.positions = [[0, 0, newY1, scale], [1, newX2, newY2, scale]];
        } else {
            let margin = 1 - width1 - width2;
            if (this.hasSpace) margin -= SPACE;
            margin /= 2;
            if (this.hasSpace && margin > SPACE/2) {
                margin = (margin + SPACE/2) / 2;
            }
            let newX2 = 1 - (margin * 2) - width2;
            let newY1 = 0.5 - (height1 / 2);
            let newY2 = 0.5 - (height2 / 2);
            this.positions = [[0, 0, newY1, 1], [1, newX2, newY2, 1]];
        }
    }

    #calculatePositionsVertical() {
        let [width1, height1, width2, height2] = this.#getCompDim();
        let totalHeight = height1 + height2;
        if (this.hasSpace) totalHeight += SPACE;
        if (totalHeight > 1) {
            let scale = 1 / totalHeight;
            let newX1 = 0.5 - (width1 * scale / 2);
            let newX2 = 0.5 - (width2 * scale / 2);
            let newY2 = height1 * scale;
            if (this.hasSpace) newY2 += SPACE * scale;
            let offsetX = Math.min(newX1, newX2);
            newX1 -= offsetX;
            newX2 -= offsetX;
            this.positions = [[0, newX1, 0, scale], [1, newX2, newY2, scale]];
        } else {
            let margin = 1 - height1 - height2;
            if (this.hasSpace) margin -= SPACE;
            margin /= 2;
            if (this.hasSpace && margin > SPACE/2) {
                margin = (margin + SPACE/2) / 2;
            }
            let newX1 = 0.5 - (width1 / 2);
            let newX2 = 0.5 - (width2 / 2);
            let newY2 = 1 - (margin * 2) - height2;
            this.positions = [[0, newX1, 0, 1], [1, newX2, newY2, 1]];
        }
    }

    #calculatePositionsContain() {
        let [width1, height1, width2, height2] = this.#getCompDim();
        let newX2 = width1 / 2 - (width2 / 4);
        let newY2 = height1 / 2 - (height2 / 4);
        this.positions = [[0, 0, 0, 1], [1, newX2, newY2, 0.5]];
    }

    #calculatePositionsShelf() {
        let [, , width, height] = this.#getCompDim();
        let margin = 0.25;
        let slotWidth = 1 - margin;
        let slotHeight = 1 - (margin * 2);
        let scale = Math.min(slotWidth / width, slotHeight / height);
        let newY1 = height * scale - 0.25;
        let newX2 = 1 - (width + (1 - width) /2) * scale;
        this.positions = [[0, 0, newY1, 1], [1, newX2, 0, scale]];
    }

    #calculatePositionsDouble() {
        let [width, , , ] = this.#getCompDim();
        let space = (this.hasSpace ? SPACE : 0);
        let scale = 1 / (1 + width + space);
        let newX2 = (1 + space) * scale;
        this.positions = [[0, 0, 0, scale], [0, newX2, 0, scale]];
    }

    #calculatePositionsTriple() {
        let [, height, , ] = this.#getCompDim();
        let space = (this.hasSpace ? SPACE : 0);
        let scale = 1 / (2 + space);
        let newX2 = (1 + space) * scale;
        let newX3 = (0.5 + space/2) * scale;
        let newY = (height + space) * scale
        this.positions = [[0, 0, newY, scale], [0, newX2, newY, scale], [0, newX3, 0, scale]];
    }

    #calculatePositionsQuad() {
        let [, height, , ] = this.#getCompDim();
        let space = (this.hasSpace ? SPACE : 0);
        let scale = 1 / (2 + space);
        let newX = (1 + space) * scale;
        let newY = (height + space) * scale
        this.positions = [[0, 0, 0, scale], [0, newX, 0, scale], [0, 0, newY, scale], [0, newX, newY, scale]];
    }

    #calculatePositionsNone() {
        let [width1, height1, width2, height2] = this.#getCompDim();
        let newX1 = (1 - width1) / 2;
        let newY1 = (1 - height1) / 2;
        if (this.comp2 === null) {
            this.positions = [[0, newX1, newY1, 1]];
            return;
        }
        let newX2 = (1 - width2) / 2;
        let newY2 = (1 - height2) / 2;
        this.positions = [[0, newX1, newY1, 1], [1, newX2, newY2, 1]];
    }

    #transformPoint(x, y, reflect, rotation) {
        for (let i = 0; i < rotation; i++) {
            [x, y] = [y, (i % 2 === 0 ? this.width : this.height)-x];
        }
        if (reflect) {
            x = (rotation % 2 === 0 ? this.width : this.height)-x;
        }
        return [x, y];
    }

    #transformPosition(position, reflect, rotation) {
        let [num, x, y, s] = position;
        let width, height;
        if (num === 0) {
            width = this.comp1.width;
            height = this.comp1.height;
            if (this.comp1.rotation % 2 === 1) [width, height] = [height, width];
        } else {
            width = this.comp2.width;
            height = this.comp2.height;
            if (this.comp2.rotation % 2 === 1) [width, height] = [height, width];
        }
        for (let i = 0; i < rotation; i++) {
            [x, y] = [y, (i % 2 === 0 ? this.width : this.height)-x];
        }
        let right = [2, 3].includes(rotation);
        let down = [1, 2].includes(rotation);
        if (reflect) {
            x = (rotation % 2 === 0 ? this.width : this.height)-x;
            right = !right;
        }
        if (right) x -= (rotation % 2 === 0 ? width : height) * s;
        if (down) y -= (rotation % 2 === 1 ? width : height) * s;
        return [x, y];
    }

    #drawPath(ctx, x, y, scale, reflect, rotation, points) {
        let newPath = true;
        for (let i = 0; i < points.length/2; i++) {
            let dx = points[2*i];
            let dy = points[2*i+1];
            if (dx === undefined) {
                newPath = true;
                continue;
            }
            if (dx === null) {
                ctx.closePath();
                continue;
            }
            [dx, dy] = this.#transformPoint(dx, dy, reflect, rotation);
            if (newPath) {
                ctx.moveTo(x + scale*dx, y + scale*dy);
                newPath = false;
            } else {
                ctx.lineTo(x + scale*dx, y + scale*dy);
            }
        }
    }

    draw(ctx, x, y, scale, root=true, reflect=false, rotation=0) {
        reflect ^= this.reflect;
        rotation += this.rotation;
        rotation %= 4;
        let width, height;
        if (rotation % 2 === 0) {
            width = this.width;
            height = this.height;
        } else {
            width = this.height;
            height = this.width;
        }
        if (root) {
            ctx.strokeStyle = colors.line;
            ctx.lineWidth = LINE_WIDTH;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            x += ((1 - width) / 2 + this.shift[0]) * scale;
            y += ((1 - height) / 2 + this.shift[1]) * scale;
            ctx.beginPath();
        }
        if (this.path !== null) {
            this.#drawPath(ctx, x, y, scale, reflect, rotation, this.path);
        } else {
            for (let i in this.positions) {
                let [comp_num, dx, dy, ds] = this.positions[i];
                [dx, dy] = this.#transformPosition(this.positions[i], reflect, rotation);
                let comp;
                if (comp_num === 0) {
                    comp = this.comp1;
                } else {
                    comp = this.comp2;
                }
                comp.draw(ctx, x + (dx * scale), y + (dy * scale), ds * scale, false, reflect, rotation);
            }
        }
        if (root) ctx.stroke();
    }

    toObj() {
        if (this.isBasic) {
            return this.id;
        } else {
            let comp1 = this.comp1, comp2 = this.comp2, arrangement = this.arrangement,
                mod1 = this.mod1, mod2 = this.mod2, reflect = this.reflect, rotation = this.rotation, hasSpace = this.hasSpace;
            comp1 = comp1.toObj();
            if (comp2 === null) {
                comp2 = -1;
            } else {
                comp2 = comp2.toObj();
            }
            if (mod1[0] === 0 && mod1[1] === 0 && mod1[2] === 1) {
                mod1 = -1;
            }
            if (mod2[0] === 0 && mod2[1] === 0 && mod2[2] === 1) {
                mod2 = -1;
            }
            reflect = Number(reflect);
            hasSpace = Number(hasSpace);
            if (hasSpace === 1) {
                if (reflect === 0 && rotation === 0) {
                    if (mod1 === -1 && mod2 === -1) {
                        if (arrangement === ARRANGE.NONE && comp2 === -1) {
                            return comp1;
                        }
                        return [
                            comp1,
                            comp2,
                            arrangement,
                        ];
                    }
                    return [
                        comp1,
                        comp2,
                        arrangement,
                        mod1,
                        mod2,
                    ];
                }
                return [
                    comp1,
                    comp2,
                    arrangement,
                    mod1,
                    mod2,
                    reflect,
                    rotation,
                ];
            }
            return [
                comp1,
                comp2,
                arrangement,
                mod1,
                mod2,
                reflect,
                rotation,
                hasSpace,
            ];
        }
    }

    toString() {
        return JSON.stringify(this.toObj());
    }

    static unObj(obj) {
        if (typeof obj === "number") {
            return ALL_GLYPHS[obj];
        } else {
            if (obj.length === 3) obj.push(-1, -1);
            if (obj.length === 5) obj.push(0, 0);
            if (obj.length === 7) obj.push(1);
            let [comp1, comp2, arrangement, mod1, mod2, reflect, rotation, hasSpace] = obj;
            comp1 = this.unObj(comp1);
            if (comp2 === -1) {
                comp2 = null;
            } else {
                comp2 = this.unObj(comp2);
            }
            if (mod1 === -1) mod1 = [0, 0, 1];
            if (mod2 === -1) mod2 = [0, 0, 1];
            return new Glyph({
                comp1: comp1,
                comp2: comp2,
                arrangement: arrangement,
                mod1: mod1,
                mod2: mod2,
                reflect: Boolean(reflect),
                rotation: rotation,
                hasSpace: Boolean(hasSpace),
            })
        }
    }

    static parse(str) {
        let obj = JSON.parse(str);
        return this.unObj(obj);
    }
}