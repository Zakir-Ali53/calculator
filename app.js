 // Get HTML Elements
let result = document.getElementById("result");
let history = document.getElementById("history");

let normalBtn = document.getElementById("normalBtn");
let scienceBtn = document.getElementById("scienceBtn");

let normal = document.getElementById("normal");
let science = document.getElementById("science");

let expression = "";
let answerShown = false;

// Show Result
function showResult() {
    result.innerText = expression || "0";
}

// Clear Calculator
function clearCalculator() {
    expression = "";
    history.innerText = "";
    answerShown = false;
    showResult();
}

// Delete Last Character
function deleteLast() {
    expression = expression.slice(0, -1);
    answerShown = false;
    showResult();
}

// Add Number or Operator
function addValue(value) {

    if (answerShown) {

        if (/[0-9.]/.test(value[0]) || value === "pi" || value === "e" || value.includes("(")) {
            expression = "";
        }

        answerShown = false;
    }

    expression += value;

    showResult();
}

// Change Sign
function changeSign() {

    if (expression === "") return;

    if (expression.startsWith("-(") && expression.endsWith(")")) {
        expression = expression.slice(2, -1);
    } else {
        expression = "-(" + expression + ")";
    }

    answerShown = false;
    showResult();
}

// Reciprocal
function reciprocal() {

    if (expression === "") {
        expression = "1/(";
    } else {
        expression = "1/(" + expression + ")";
    }

    answerShown = false;
    showResult();
}

// Factorial
function factorial(num) {

    if (num < 0 || !Number.isInteger(num)) {
        throw new Error("Invalid Factorial");
    }

    if (num > 170) {
        throw new Error("Number Too Large");
    }

    let total = 1;

    for (let i = 1; i <= num; i++) {
        total *= i;
    }

    return total;
}

// Calculate Expression
function calculate(input) {

    let text = input.replace(/\s+/g, "");
    let position = 0;

    // Read Number
    function readNumber() {

        let start = position;

        while (position < text.length && /[0-9.]/.test(text[position])) {
            position++;
        }

        let value = text.slice(start, position);

        if (!value || value.split(".").length > 2) {
            throw new Error("Invalid Number");
        }

        return {
            value: Number(value),
            percent: false
        };
    }

    // Read Function Name
    function readName() {

        let start = position;

        while (position < text.length && /[a-z]/i.test(text[position])) {
            position++;
        }

        return text.slice(start, position).toLowerCase();
    }

    // Read Primary Value
    function readPrimary() {

        let char = text[position];

        if (char === "(") {

            position++;

            let value = readAdd();

            if (text[position] !== ")") {
                throw new Error("Missing Bracket");
            }

            position++;

            return value;
        }

        if (/[0-9.]/.test(char || "")) {
            return readNumber();
        }

        if (/[a-z]/i.test(char || "")) {

            let name = readName();

            if (name === "pi") {
                return { value: Math.PI, percent: false };
            }

            if (name === "e") {
                return { value: Math.E, percent: false };
            }

            if (text[position] !== "(") {
                throw new Error("Invalid Function");
            }

            position++;

            let number = readAdd();

            if (text[position] !== ")") {
                throw new Error("Missing Bracket");
            }

            position++;

            let value = number.value;

            if (name === "sin") {
                return { value: Math.sin(value * Math.PI / 180), percent: false };
            }

            if (name === "cos") {
                return { value: Math.cos(value * Math.PI / 180), percent: false };
            }

            if (name === "tan") {
                return { value: Math.tan(value * Math.PI / 180), percent: false };
            }

            if (name === "log") {
                return { value: Math.log10(value), percent: false };
            }

            if (name === "ln") {
                return { value: Math.log(value), percent: false };
            }

            if (name === "sqrt") {
                return { value: Math.sqrt(value), percent: false };
            }

            throw new Error("Invalid Function");
        }

        throw new Error("Invalid Expression");
    }

    // Read Unary and Power
    function readUnary() {

        if (text[position] === "+") {
            position++;
            return readUnary();
        }

        if (text[position] === "-") {
            position++;

            let value = readUnary();

            return {
                value: -value.value,
                percent: false
            };
        }

        return readPower();
    }

    // Read Factorial and Percentage
    function readPostfix() {

        let value = readPrimary();

        while (text[position] === "!" || text[position] === "%") {

            let operator = text[position];
            position++;

            if (operator === "!") {

                value = {
                    value: factorial(value.value),
                    percent: false
                };
            }

            if (operator === "%") {

                value = {
                    value: value.value / 100,
                    percent: true
                };
            }
        }

        return value;
    }

    // Read Power
    function readPower() {

        let value = readPostfix();

        if (text[position] === "^") {

            position++;

            let power = readUnary();

            value = {
                value: Math.pow(value.value, power.value),
                percent: false
            };
        }

        return value;
    }

    // Read Multiplication and Division
    function readMultiply() {

        let value = readUnary();

        while (true) {

            let operator = text[position];

            if (operator === "*" || operator === "/") {

                position++;

                let next = readUnary();

                if (operator === "*") {
                    value.value *= next.value;
                } else {
                    value.value /= next.value;
                }

                value.percent = false;

            } else if (
                /[0-9.(a-z]/i.test(operator || "")
            ) {

                let next = readUnary();

                value.value *= next.value;
                value.percent = false;

            } else {
                break;
            }
        }

        return value;
    }

    // Read Addition and Subtraction
    function readAdd() {

        let value = readMultiply();

        while (text[position] === "+" || text[position] === "-") {

            let operator = text[position];

            position++;

            let next = readMultiply();

            let number = next.percent
                ? value.value * next.value
                : next.value;

            if (operator === "+") {
                value.value += number;
            } else {
                value.value -= number;
            }

            value.percent = false;
        }

        return value;
    }

    // Get Final Answer
    let finalAnswer = readAdd();

    if (position !== text.length) {
        throw new Error("Invalid Expression");
    }

    if (!Number.isFinite(finalAnswer.value)) {
        throw new Error("Math Error");
    }

    return finalAnswer.value;
}

// Calculate Answer
function getAnswer() {

    if (expression === "") return;

    try {

        let oldExpression = expression;

        let finalAnswer = calculate(expression);

        finalAnswer = Number(finalAnswer.toPrecision(12));

        history.innerText = oldExpression + " =";

        expression = String(finalAnswer);

        result.innerText = expression;

        answerShown = true;

    } catch (error) {

        result.innerText = "Error";
        history.innerText = error.message;

        expression = "";
        answerShown = false;
    }
}

// Handle Calculator Buttons
function handleClick(event) {

    let button = event.target.closest("button");

    if (!button) return;

    let action = button.dataset.action;
    let value = button.dataset.value;

    if (action === "clear") {
        clearCalculator();
    }

    else if (action === "delete") {
        deleteLast();
    }

    else if (action === "calculate") {
        getAnswer();
    }

    else if (action === "sign") {
        changeSign();
    }

    else if (value === "1/") {
        reciprocal();
    }

    else if (value !== undefined) {
        addValue(value);
    }
}

// Normal Mode
normalBtn.addEventListener("click", function() {

    normal.style.display = "grid";
    science.style.display = "none";

    normalBtn.classList.add("active");
    scienceBtn.classList.remove("active");

    clearCalculator();
});

// Scientific Mode
scienceBtn.addEventListener("click", function() {

    normal.style.display = "none";
    science.style.display = "grid";

    scienceBtn.classList.add("active");
    normalBtn.classList.remove("active");

    clearCalculator();
});

// Button Events
normal.addEventListener("click", handleClick);
science.addEventListener("click", handleClick);

// Keyboard Support
document.addEventListener("keydown", function(event) {

    let key = event.key;

    if (/^[0-9]$/.test(key)) {
        addValue(key);
    }

    else if (["+", "-", "*", "/", "%", ".", "(", ")", "^"].includes(key)) {
        addValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        getAnswer();
    }

    else if (key === "Backspace") {
        deleteLast();
    }

    else if (key === "Escape") {
        clearCalculator();
    }

});
