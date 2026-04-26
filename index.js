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

function add_puzzle(puzzle) {
    return firebase.database().ref("puzzles").push(puzzle)
}
function submit() {
    let prompts = document.getElementsByClassName("prompt"),
        data = {};
    for (let i = 0; i < 4; i++) {
        let theme = prompts[i].getElementsByClassName("theme")[0].value,
            inputwords = prompts[i].querySelectorAll(".word > input");
        if (theme == "") {
            return "Theme is empty! Please fill in the theme.";
        }
        let words = []
        for (let j = 0; j < 4; j++) {
            let word = inputwords[j].value;
            if (word == "") {
                return "Word is empty! Please fill in a word.";
            }
            else if (word.length > 20) {
                return "Word is too long! Maximum 20 characters."
            }
            words.push(word.toLowerCase())
        }
        data[i] = words.concat([theme]).join(";")
    }
    let code = add_puzzle(data).getKey(), p = document.getElementById('code');
    p.innerText = `Puzzle ID: ${code}`;
    return "Puzzle uploaded successfully! Code is " + code
}
// add_puzzle(
//     {
//         "fishing gear": "bait;hook;net;rod;0",
//         "mass of smoke": "billow;cloud;plume;puff;1",
//         "associated with black widow spiders": "cannibalism;hourglass;venom;web;2",
//         "____ monday": "blue;cyber;manic;meatless;3"
//     }
// )
let btn = document.getElementById("submit"),
    back = document.getElementById("back");
btn.addEventListener("click", () => alert(submit()));
back.addEventListener("click", () => location.href = "index.html")