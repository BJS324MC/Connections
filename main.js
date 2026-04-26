var piecesLeft = 4, popup = document.getElementById("popup");
function alert(text) {
    if (text == "") return;
    popup.style.display = "block";
    popup.innerText = text
    popup.classList.remove("popin");
    void popup.offsetWidth;
    popup.classList.add("popin");
    popup.addEventListener("animationend", () => popup.style.display = "none")
}
class Piece {
    constructor(text = "[PLACEHOLDER]", group = 0) {
        this.text = text;
        this.group = group;
        this.state = 0;
        this.hover = false;
        this.stateColor = {
            "0": ["lightcoral", "white"],
            "1": ["lightblue", "black"],
            "2": ["lightgreen", "black"],
            "3": ["purple", "white"]
        }
        this.element = document.createElement("div");
        this.element.className = "box";
        this.element.innerText = this.text.toUpperCase();
        this.element.addEventListener("click", () => {
            if (this.state == 0) {
                if (piecesLeft == 0) {
                    return
                }
                this.select();
            }
            else {
                this.deselect();
            }
        })
        this.element.addEventListener("mouseenter", () => {
            this.hover = true
            this.update()
        })
        this.element.addEventListener("mouseleave", () => {
            this.hover = false
            this.update()
        })
    }
    select(){
        if(this.state == 1) return;
        this.state = 1
        this.update()
        piecesLeft -= 1;
    }
    deselect(){
        if(this.state == 0) return;
        this.state = 0
        this.update()
        piecesLeft += 1;
    }
    changeText(newText) {
        this.text = newText;
        this.element.innerText = newText.toUpperCase();
    }
    modify(text = this.text, group = this.group, state = this.state) {
        this.text = text
        this.group = group
        this.state = state
        this.update()
    }
    update() {
        this.element.innerText = this.text.toUpperCase();
        let color = this.stateColor[this.state + (this.hover ? 2 : 0)]
        this.element.style.backgroundColor = color[0]
        this.element.style.color = color[1];
    }
}
class Row {
    constructor(theme = "[PLACEHOLDER]", pieces = []) {
        this.pieces = pieces;
        this.theme = theme;
        this.group = 0;
        this.visible = false;
        this.rowColours = {
            "0": "#A0C35A",
            "1": "#F9DF6D",
            "2": "#B0C4EF",
            "3": "#BA81C5"
        }
        this.element = document.createElement("div");
        this.element.className = "row";
        this.element.style.backgroundColor = "white";
        this.element.style.borderRadius = "20px";
        this.elementText = document.createElement("p");
        this.element.appendChild(this.elementText);
    }
    toggle() {
        this.visible = !this.visible
        this.update();
    }
    modify(theme = this.theme, group = this.group, visible = this.visible) {
        this.theme = theme
        this.group = group
        this.visible = visible
        this.update()
    }
    getWords(){
        let words = []
        for(let piece of this.pieces){
            words.push(piece.text);
        }
        return words
    }
    update() {
        this.elementText.innerHTML = `<b>${this.theme.toUpperCase()}</b><br>${this.getWords().join(",").toUpperCase()}`
        this.elementText.style.display = this.visible ? 'block' : 'none';
        this.element.style.backgroundColor = this.visible ? this.rowColours[this.group] : "white";
        let boxes = this.element.querySelectorAll(".box")
        for (let i = 0; i < 4; i++) {
            boxes[i].style.opacity = this.visible ? '0' : '1';
        }
    }
}
class Game {
    constructor() {
        this.board = [];
        this.element = document.createElement("div");
        this.element.id = "board";
        document.body.appendChild(this.element);
        this.shufflebtn = document.createElement("div");
        this.deselectbtn = document.createElement("div");
        this.submitbtn = document.createElement("div");
        this.editorbtn = document.createElement("div");
        this.buttonRow = document.createElement("div");
        let buttons = [this.shufflebtn, this.deselectbtn, this.submitbtn, this.editorbtn],
            names = ["Shuffle", "Deselect All", "Submit", "Go To Maker"],
            funcs = [
                () => this.shuffle(),
                () => this.deselectAll(),
                () => this.process(),
                () => location.href = "main.html"
            ];
        for (let i in buttons) {
            let btn = buttons[i];
            btn.innerText = names[i];
            btn.className = "button";
            btn.addEventListener("click", funcs[i])
            btn.addEventListener("mousedown", () => {
                btn.style.backgroundColor = "grey";
            })
            btn.addEventListener("mouseup", () => {
                btn.style.backgroundColor = "lightgrey";
            })
            btn.addEventListener("mouseenter", () => {
                btn.style.backgroundColor = "lightgrey";
            });
            btn.addEventListener("mouseleave", () => {
                btn.style.backgroundColor = "white";
            });
            this.buttonRow.appendChild(btn);
        }
        this.buttonRow.id = "buttonrow"
        document.body.appendChild(this.buttonRow)
    }
    createBoard() {
        for (let i = 0; i < 4; i++) {
            let row = new Row()
            for (let j = 0; j < 4; j++) {
                let box = new Piece("")
                row.pieces.push(box)
                row.element.appendChild(box.element)
            }
            this.board.push(row)
            this.element.appendChild(row.element)
        }
    }
    getSelected() {
        let selected = [];
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                let piece = this.board[i].pieces[j];
                if (piece.state == 1) {
                    selected.push([i, j, piece.group, piece])
                }
            }
        }
        return selected
    }
    deselectAll() {
        for (let piece of this.getSelected()) {
            piece[3].deselect()
        }
    }
    getRow(group) {
        for (let i = 0; i < 4; i++) {
            if (this.board[i].group == group) {
                return this.board[i]
            }
        }
    }
    swapRows(A, B) { // From A to B
        let at = A.theme, ag = A.group;
        A.modify(B.theme, B.group, false);
        B.modify(at, ag, true);
    }
    status(selected) { // -2: Invalid input (length) -1: No connections 0: One away 1: Correct
        if (piecesLeft > 0) {
            return -2;
        }
        let groups = [0,0,0,0];
        for (let i = 0; i < 4; i++) {
            groups[selected[i][2]] += 1
        }
        for (let i = 0; i < 4; i++) {
            if(groups[i] == 2){
                return -1;
            }
            else if(groups[i] == 3){
                return 0;
            }
            else if(groups[i] == 4){
                return 1;
            }
        }
        return -1;
    }
    swapSelected(selected) {
        let current = 0, k = 4, groupSelected = selected[0][2];
        for (let i = 0; i < 4; i++) {
            if (this.board[i].visible == false) {
                current = i;
                break
            }
        }
        for (let j = 0; j < 4; j++) {
            let piece = this.board[current].pieces[j];
            if (piece.group !== groupSelected) {
                k -= 1
                this.swapPieces(selected[k][3], piece)
                selected[k][3].deselect();
            }
            piece.deselect()
        }
        this.swapRows(this.getRow(groupSelected), this.board[current])
        if(current == 3){
            alert("Well done")
        }
    }
    swapPieces(A, B) {
        let at = A.text, ag = A.group, as = A.state;
        A.modify(B.text, B.group, B.state)
        B.modify(at, ag, as)
    }
    process() {
        let selected = this.getSelected(),
            status = this.status(selected),
            errorCodes = {
                "-2": "Must have four squares selected!",
                "-1": "No connections...",
                "0": "One away..."
            }
        if (status == 1) {
            this.swapSelected(selected);
            piecesLeft = 4;
        }
        else{
            alert(errorCodes[status])
        }
    }
    shuffle() {
        for (let i = 15; i >= 0; i--) {
            let swapIndex = Math.floor(Math.random() * (i + 1))
            this.swapPieces(
                this.board[Math.floor(i / 4)].pieces[i % 4],
                this.board[Math.floor(swapIndex / 4)].pieces[swapIndex % 4]
            )
        }
    }
    loadPuzzle(puzzle) {
        let words = [],
            themes = [];
        for (let key in puzzle) {
            let wordList = puzzle[key].split(";")
            words.push(wordList.slice(0, 4))
            themes.push([wordList[4], key])
        }
        for (let i = 0; i < 4; i++) {
            let row = this.board[i]
            row.modify(themes[i][0], themes[i][1], false)
            for (let j = 0; j < 4; j++) {
                this.board[i].pieces[j].modify(words[i][j], themes[i][1], 0)
            }
        }
        this.shuffle()
    }
}

const firebaseConfig = {
    apiKey: "AIzaSyAc1kBDGlnCateai21hEJ2siE9dtT1yyTM",
    authDomain: "connections-1e2db.firebaseapp.com",
    databaseURL: "https://connections-1e2db-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "connections-1e2db",
    storageBucket: "connections-1e2db.firebasestorage.app",
    messagingSenderId: "958867987710",
    appId: "1:958867987710:web:0bfcd68c33708974b2d9af"
}

firebase.initializeApp(firebaseConfig);

console.log(firebase.app().name);

const defaultStorage = firebase.database();

var puzzles, game = new Game(), puzzleInput = document.getElementById("puzzleId");
game.createBoard();
puzzleInput.addEventListener("change", () => location.href = `index.html?${puzzleInput.value}`)

function choice(dict) {
    let keys = Object.keys(dict)
    return keys[Math.floor(Math.random() * keys.length)]
}
function loadPuzzle(puzzleId){
    puzzleInput.value = puzzleId;
    game.loadPuzzle(puzzles[puzzleId])
}
function readPuzzle() {
    firebase.database().ref("puzzles").get().then((snapshot) => {
        if (snapshot.exists()) {
            puzzles = snapshot.val();
            let puzzleId = location.href.includes("?") ? location.href.split("?")[1] : choice(puzzles)
            if(puzzleId in puzzles){
                loadPuzzle(puzzleId)
            }
            else if(puzzleId == ""){
                loadPuzzle(choice(puzzles))
            }
            else{
                alert("Invalid puzzle ID!")
                loadPuzzle(choice(puzzles))
            }
        } else {
            console.log("No data available");
        }
    }).catch((error) => {
        console.error(error);
    });
}
//"-Or6BhbyBc9wOc3uDL47"
readPuzzle()