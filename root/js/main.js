document.addEventListener("DOMContentLoaded", async () => {
  createSquares();

  let guessedWords = [[]];
  let availableSpace = 1;

  let word = await getFiveLetterWord();
  let guessedWordCount = 0;
  const keys = document.querySelectorAll(".keyboard-row button");

  async function getFiveLetterWord() {
    const baseUrl = "https://random-word-api.vercel.app/api";
    const params = new URLSearchParams({
      words: 1,
      length: 5,
    });
    try {
      const response = await fetch(`${baseUrl}?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      //add something that if it isn't a normal word it reruns it i.e. has a dash or...
      const word = await response.json();
      return word[0];
    } catch (error) {
      console.error("Fetch error:", error);
      return [];
    }
  }

  async function isValidWord(word) {
    const baseUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`; //word param is appended to end of url to check validity

    try {
      const response = await fetch(baseUrl);
      if (response.ok) {
        const data = await response.json();

        return Array.isArray(data) && data.length > 0;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Fetch error:", error);
      return false;
    }
  }

  function getCurrentWordArr() {
    const numberOfGuessedWords = guessedWords.length;
    return guessedWords[numberOfGuessedWords - 1];
  }

  function updateGuessedWords(letter) {
    const currentWordArr = getCurrentWordArr();

    if (currentWordArr && currentWordArr.length < 5) {
      currentWordArr.push(letter);

      const availableSpaceEl = document.getElementById(String(availableSpace));
      availableSpace++;

      availableSpaceEl.textContent = letter;
    }
  }

  function getIndivTileColor(letter, index) {
    const isCorrectLetter = word.includes(letter);

    if (!isCorrectLetter) {
      return "rgb(58, 58, 60)";
    }

    const letterInThatPosition = word.charAt(index);
    const isCorrectPosition = letter === letterInThatPosition;

    if (isCorrectPosition) {
      return "rgb(83, 141, 78)";
    }

    return "rgb(181, 159, 59)";
  }

  function getRowTileColor(currentWordArr, word) {
    const letterCounts = {};
    const colors = Array(currentWordArr.length).fill("rgb(58, 58, 60)");

    //count
    for (const letter of word) {
      if (letterCounts[letter]) {
        letterCounts[letter]++;
      } else {
        letterCounts[letter] = 1;
      }
    }

    // console.log("Letter counts in target word:", letterCounts);

    //for green
    for (let i = 0; i < currentWordArr.length; i++) {
      if (currentWordArr[i] === word[i]) {
        colors[i] = "rgb(83, 141, 78)";
        letterCounts[currentWordArr[i]]--;
      }
    }

    //for yellow
    for (let i = 0; i < currentWordArr.length; i++) {
      if (
        colors[i] !== "rgb(83, 141, 78)" &&
        letterCounts[currentWordArr[i]] > 0
      ) {
        colors[i] = "rgb(181, 159, 59)";
        letterCounts[currentWordArr[i]]--;
      }
    }

    return colors;
  }

  function clearInvalidWord() {
    const currentWordArr = getCurrentWordArr();
    currentWordLength = currentWordArr.length;
    currentWordArr.length = 0;

    const startIdx = guessedWordCount * 5;
    const endIdx = startIdx + currentWordLength;

    const squaresToClear = document.querySelectorAll(".square");
    {
      squaresToClear.forEach((square, index) => {
        if (index >= startIdx && index < endIdx) {
          square.textContent = "";
        }
      });

      availableSpace = startIdx + 1;
    }
  }

  function deleteLetter() {
    const currentWordArr = getCurrentWordArr();
    if (currentWordArr.length === 0) {
      return;
    }
    currentWordArr.pop();
    availableSpace--;
    const delIdx = guessedWordCount * 5 + currentWordArr.length;
    const squaresToClear = document.getElementById(delIdx + 1);
    squaresToClear.textContent = "";
  }

  function handleSubmitWord() {
    const currentWordArr = getCurrentWordArr();
    let currentWordString = "";
    for (let i = 0; i < currentWordArr.length; i++) {
      currentWordString += currentWordArr[i];
    }
    if (currentWordArr.length !== 5) {
      window.alert("Word must be 5 letters"); //restart + unsubmit word
      clearInvalidWord();
      return;
    }

    isValidWord(currentWordString).then((valid) => {
      if (!valid) {
        window.alert("Sorry, the word you entered is not valid.");
        clearInvalidWord();
        return;
      } else {
        const currentWord = currentWordArr.join("");
        const colors = getRowTileColor(currentWordArr, word);
        const firstLetterId = guessedWordCount * 5 + 1;
        const interval = 200;
        currentWordArr.forEach((letter, index) => {
          setTimeout(() => {
            const tileColor = colors[index];
            const letterId = firstLetterId + index;
            const letterEl = document.getElementById(letterId);
            letterEl.classList.add("animate__flipInX");
            letterEl.style = `background-color:${tileColor};border-color:${tileColor}`;
          }, interval * index * 1.5);
        });
        currentWordArr.forEach((letter, index) => {
          x;
          const tileColor = getIndivTileColor(letter, index);
          const buttonEl = document.getElementById(letter);
          if (
            window
              .getComputedStyle(buttonEl)
              .getPropertyValue("background-color") !== "rgb(83, 141, 78)"
          ) {
            buttonEl.style = `background-color:${tileColor};border-color:${tileColor}`;
          }
        });

        guessedWordCount += 1;
        if (currentWord === word) {
          window.alert("Congratulations!");
        } else if (guessedWords.length === 6) {
          window.alert(`Sorry, you have no more guesses! The word is ${word}.`);
        }
        guessedWords.push([]);
      }
    });
  }

  function createSquares() {
    const gameBoard = document.getElementById("board");

    for (let index = 0; index < 30; index++) {
      let square = document.createElement("div");
      square.classList.add("square");
      square.classList.add("animate__animated");
      square.setAttribute("id", index + 1);
      gameBoard.appendChild(square);
    }
  }

  for (let index = 0; index < keys.length; index++) {
    keys[index].onclick = ({ target }) => {
      const letter = target.getAttribute("data-key");
      if (letter === "del") {
        deleteLetter();
      } else if (letter === "enter") {
        handleSubmitWord();
        return;
      } else {
        updateGuessedWords(letter);
      }
    };
  }

  document.addEventListener("keydown", (event) => {
    const key = event.key;
    if (key.length === 1 && key.match(/^[A-Za-z]+$/)) {
      updateGuessedWords(key);
    } else if (key.match("Backspace")) {
      deleteLetter();
    } else if (key.match("Enter")) {
      handleSubmitWord();
      return;
    }
  });
});
