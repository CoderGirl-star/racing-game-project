let player; //= new Car(50,50,'blue')
let preview; //another car but a preview
let img
let img2
let img3
let img4
let img5
let img6
let img7
let images = []
let x = 0
let y = 0
let dx;
let dy;
let cars = [];
let checkpoints = []
let socket = io();
let newcolour = false;
let wordJSON;
let topics;
let carPositionFactor;//all for relative coords
let xPositionFactor;
let yPositionFactor;
let wordListChosen; //boolean flag
let chosenWordList;//the player's choice of word list
let wrong = 0//are you wrong, or are you not wrong
let wrongQuestions = []//all wrong questions
let rightQuestions = []//all right questions
let questionCounter;
let arrowMode = false
let carDirection = 1//right
let hitbox2//hitbox
let time
let previousTime//save time
let gameMode
const ACCELSPEEDS = [275, 225, 165]//in the order of easy medium hard
const DECELSPEEDS = [85, 75, 55]
let GMChosen = false//game mode chosen??
let menuMode//in a menu?? and which one?
let score

async function setup() {
	createCanvas(windowWidth - 100, windowHeight - 150);
	colorMode(HSB); //simpler and easier to understand. hue saturation brightness
	//background(255);
	time = millis() + 2
	img = await loadImage("assets/map.png")
	img2 = await loadImage("assets/map2.png")
	img3 = await loadImage("assets/map3.png")
	images.push(img)
	images.push(img2)
	images.push(img3)
	img4 = await loadImage("assets/startMenu.png")
	img5 = await loadImage("assets/settings.png")
	img6 = await loadImage("assets/user.png")
	img7 = await loadImage("assets/end.png")
	menuMode = 1//to load into main menu
	carPositionFactor = 350 / height + 0.3 //0.1 at home 0.3 normally
	coordConverter(300, 500)
	console.log(width, height)//1436,545 home 65% of 545 = roughly 350 1812 764 college
	//console.log(xPositionFactor,yPositionFactor)
	player = new Car(0, carPositionFactor * height, "blue", 100)//0,350
	preview = new Car(180, 303, "blue", 0)
	cars.push(player)
	cars.push(preview)
	checkpoint1 = new Checkpoint(0.21 * width, 0.5 * height, 0.34 * width, 0.5 * height, false, "right")//800,400,800,600 for college but 300, 300 500, 300 good for testing 
	checkpoint2 = new Checkpoint(0.9 * width, 0.9 * height, 0.15 * width, 0.4 * height, false, "left")//setup values
	checkpoints.push(checkpoint1)
	checkpoints.push(checkpoint2)

}

function draw() {
	if (menuMode == 0) {//gameplay, no menu
		frameRate(30)
		if (gameMode == 2) {//hard
			checkpoint1.direction = "up"
		}
		if (carDirection == 1) {
			player.move()
			while (player.speed > 100) {//deceleration after accelerating
				player.speed -= (time + 10) / 1000
				console.log(player.speed)
			}
		}
		else if (carDirection == 2) {
			player.moveLeft()
			while (player.speed > 100) {//deceleration after accelerating
				player.speed -= (time + 10) / 1000
				//console.log(player.speed)
			}
		}
		else if (carDirection == 3) {
			player.moveUp()
			while (player.speed > 100) {//deceleration after accelerating
				player.speed -= (time + 10) / 1000
				//console.log(player.speed)
			}
		}
		else if (carDirection == 4) {
			player.moveDown()
			while (player.speed > 100) {//deceleration after accelerating
				player.speed -= (time + 10) / 1000
				//console.log(player.speed)
			}
		}

		image(images[gameMode], 0, 0, windowWidth - 100, windowHeight - 150)//select the right game map
		for (i = 0; i < checkpoints.length; i++) {//checkpoint drawing and collision
			checkpoints[i].draw()
			checkpoints[i].collision()

		}
		player.update()
		//console.log(player.speed)
	}
	else if (menuMode == 1) {//welcome menu
		image(img4, 0, 0, windowWidth - 100, windowHeight - 150)
		document.getElementById("startButton").style.display = "inline-block"//this looks better
	}

	else if (menuMode == 2) {//settings menu
		image(img5, 0, 0, windowWidth - 100, windowHeight - 150)
		document.getElementById("selectWordList").style.display = "block"
		document.getElementById("nextButton").style.display = "block"
		document.getElementById("selectGM").style.display = "block"

	}

	else if (menuMode == 3) {//user menu
		image(img6, 0, 0, windowWidth - 100, windowHeight - 150)
		document.getElementById("selectWordList").style.display = "none"
		document.getElementById("nextButton").style.display = "none"
		document.getElementById("selectGM").style.display = "none"
		document.getElementById("playButton").style.display = "inline-block"
		document.getElementById("colourCarMenu").style.display = "block"
		preview.update()
		stroke("black")
		textSize(50)
		text("instructions", windowWidth / 2 + 100, windowHeight / 2 - 150)
		textSize(20)
		text("you might need to use arrow keys to get to checkpoints", windowWidth / 2 + 100, windowHeight / 2 - 100)  
		text("press += button to stop constantly moving", windowWidth / 2 + 100, windowHeight / 2 - 75) 
		text("right arrow doesn't work", windowWidth / 2 + 100, windowHeight / 2 - 50)
		text("press F to finish and view stats (experimental feature)", windowWidth / 2 + 100, windowHeight / 2 - 25)
		noStroke()
	}

	else if (menuMode == 4) {//end/stats menu
		document.getElementsByClassName("container")[0].style.display = "none"
		image(img7, 0, 0, windowWidth - 100, windowHeight - 150)
		endStats()
}
}

function nextMenu() {//how to advance menus
	if (menuMode == 1) {
		document.getElementById("startButton").style.display = "none"//hide button
	}
	menuMode += 1
}

function endStats(){//moved it into a new function so it can be called seperately
	stroke("white")
	textSize(20)
	text("number of right answers: ", 100, 85)
	text(rightQuestions.length-1 , 100, 115)
	text("time taken: " + round(millis()/1000,2), 100, 145)
	score = ((rightQuestions.length-1)/(millis()/1000) *100)*100//how score is calculated
	text("score = " + round(score), 100, 170)
	for (i = 0; i < wrongQuestions.length; i++){
			text(wrongQuestions[i].EnglishWord, 200, (windowHeight/2) - i*15)
	}
		
	}

function gameModeSelector() {
	GMChosen = true
	let getUserMode = (document.getElementById("modesList").selectedIndex)//get the user selected gamemode
	if (getUserMode == 0) {//easy
		gameMode = 0
	}
	else if (getUserMode == 1) {//medium
		gameMode = 1
	}
	else if (getUserMode == 2) {//hard
		gameMode = 2

	}
}

function startGameplay() {//gameplay setup
	document.getElementById("playButton").style.display = "none"
	document.getElementById("colourCarMenu").style.display = "none"
	cars.pop()//remove the preview car
	menuMode = 0
}

socket.on("newLang", function (data) {//server gave us newScore
	//randomising happens here
	//console.log(data.w)
	const DATABASE_LENGTH = data.w[0].length
	let qu = getRandomNumber(DATABASE_LENGTH)
	wordJSON = data.w[0][qu]; //question that is being asked
	//console.log(wordJSON); //
	if (wordJSON.EnglishWord == null || wordJSON.FrenchWord == null) {
		//those pesky titles and weird null entries
		wordJSON = data.w[0][Math.floor(Math.random() * DATABASE_LENGTH)]; //find anohter one. i wanted to delete it but how to do it with getting undefined
	}

	let abc = getRandomNumber(DATABASE_LENGTH)//3 random numbers
	let def = getRandomNumber(DATABASE_LENGTH)
	let hij = getRandomNumber(DATABASE_LENGTH)
	let wrongword1 = data.w[0][abc];//pull 3 random words from the database
	let wrongword2 = data.w[0][def];
	let wrongword3 = data.w[0][hij];

	if (wordListChosen == true) {//keep picking words until they match the word list, 
		while (wordJSON.Topic !== chosenWordList) {
			wordJSON = data.w[0][Math.floor(Math.random() * DATABASE_LENGTH)]
		}
		while (wrongword1.Topic !== chosenWordList) {
			wrongword1 = data.w[0][Math.floor(Math.random() * DATABASE_LENGTH)]
		}

		while (wrongword2.Topic !== chosenWordList) {
			wrongword2 = data.w[0][Math.floor(Math.random() * DATABASE_LENGTH)]
		}

		while (wrongword3.Topic !== chosenWordList) {
			wrongword3 = data.w[0][Math.floor(Math.random() * DATABASE_LENGTH)]
		}

	}

	let randomWrongs = [];
	let theQuestion = {//the question to be asked, 3 wrong answers, 1 right answer
		q: wordJSON.FrenchWord,
		a: [wrongword1.EnglishWord,
		wrongword2.EnglishWord,
		wrongword3.EnglishWord],
		correct: wordJSON.EnglishWord,
	};
	for (let index = 0; index < theQuestion.a.length; index++) {
		randomWrongs.push(theQuestion.a[index]);
	}

	//-- this is setup for the 4 question buttons ---

	let ids = ["answer1", "answer2", "answer3", "answer4"];
	let correctIndex = getRandomNumber(ids.length); //random from ids : Pick element to be the correct answer
	const correctAnswer = wordJSON.EnglishWord

	let answerText
	for (let i = 0; i < ids.length; i++) {
		answerText = document.getElementById(ids[i])
		if (i == correctIndex) {
			answerText.innerHTML = correctAnswer;
		} else {
			answerText.innerHTML = randomWrongs.pop();
		}

	}

	outputText("what is " + wordJSON.FrenchWord + " in english?");

});
function getQuestion2() {//it gets the enitre database
	socket.emit("lang"); //tranferring the message submitScore to server
}

function getAnswer(clicked) {
	//console.log(clicked)// IT WORKS!!!
	let chosenAnswer = document.getElementById(clicked).innerHTML
	if (chosenAnswer == wordJSON.EnglishWord) {
		//alert("you did it!")
		//console.log(checkpoints)
		wrong = 0
		questionCounter +=1 
		rightQuestions.push(wordJSON)
		outputText("well done!")
		checkpoints[checkpointCounter].directions()//go in a certain direction with the appropriate accel/decel
		//}

	} else {
		//alert("wrong answer")
		wrong = 1
		questionCounter +=1 
		wrongQuestions.push(wordJSON)
		outputText("wrong answer")
		checkpoints[checkpointCounter].directions()//go in a certain direction with the appropriate accel/decel
	}
}


function changeColour() {
	let chosenColour = document.getElementById("carColour").value//the value of the colour picekr
	cars[0].colour = chosenColour
	cars[1].colour = chosenColour//there will only be this many cars
}

function populateOptions() {
	socket.emit("lists")
}

socket.on("returned_lists", function (data) {
	//console.log(data.t[0][0])//[0]
	let s = new Set()
	for (let i = 0; i < 720; i++) {//loop through the database, extract words. put them in array, make it a set, turn it back to array
		entry = data.t[0][i]//[0]
		//console.log(entry)
		let entryWord = entry.Topic.toString()
		//console.log(entryWord)
		s.add(entryWord)
	}

	topics = [...s]
	//console.log(topics)
	//so what i did to get this to work is that a list doesnt go through a set and then to a list anymore. set is made first. everything directly added to the set
	//then its converted to list
	//adding toString stopped it becoming a object, which is why they were objects still in the list. 
	// entry may have been constantly redefined as well. 

	//assigning topics from the list to dropdown options
	let option_ids = ["option0", "option1", "option2", "option3", "option4", "option5", "option6", "option7", "option8", "option9", "option10", "option11", "option12", "option13", "option14", "option15", "option16", "option17", "option18"];
	for (let i = 0; i < option_ids.length - 1; i++) {
		topicText = document.getElementById(option_ids[i])
		topicText.innerHTML = topics[i]
	}
});

function chooseWordList() {//helper function for the wordlist selector
	wordListChosen = true
	let getWordList = (document.getElementById("wordsList").selectedIndex)
	chosenWordList = topics[getWordList]
	//console.log(chosenWordList)
}

function mouseClicked() {//debug function to find coordinates easier
	console.log(mouseX, mouseY)
}

function keyPressed() {//for arrow mode
	if (keyCode === 38) {//up
		player.moveUp()
		return false;
	}
	if (keyCode === 37) {//<---
		player.moveLeft()
		return false;
	}
	if (keyCode === 38) {//up
		player.moveUp()
		return false;
	}
	if (keyCode === 40) {//down
		player.moveDown()
		return false;
	}

	if (keyCode === 187) {//+= arrow mode
		player.speed = 0
		arrowMode = true
		return false;
	}

	if (keyCode === 70) {//statistics screen, press F
		menuMode = 4
	}

}
