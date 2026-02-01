const keys = document.querySelector(".calculator");
const calculatorDisplay = document.querySelector(".calculator__display");
const expressionDisplay = document.querySelector(
  ".calculator__display--expression",
);
const resultDisplay = document.querySelector(".calculator__display--result");

keys.addEventListener("click", (e) => {
  const category = Object.keys(e.target.dataset)[0];
  const key = e.target.dataset[category];

  if (category === "number") {
    expressionManager.processNumericCharacter(key);
  }

  if (category === "operator") {
    expressionManager.processOperatorCharacter(key);
  }

  if (category === "command") {
    if (key === "delete") {
      expressionManager.deleteLastCharacter();
    }

    if (key === "clear") {
      expressionManager.resetAttributes();
    }

    if (key === "calculate") {
      expressionManager.calculate();
    }
  }

  display.updateDisplay();
});

const mathEngine = {
  "+": function (a, b) {
    return a + b;
  },
  "-": function (a, b) {
    return a - b;
  },
  "*": function (a, b) {
    return a * b;
  },
  "/": function (a, b) {
    if (b === 0) return "error";
    return a / b;
  },
};

const expressionManager = {
  firstOperand: "",
  operator: "",
  secondOperand: "",
  result: "",

  processNumericCharacter(numericChar) {
    if (this.isAttributeHasValue(this.result)) {
      this.resetAttributes();
    }

    let operandPosition;

    this.isAttributeHasValue(this.operator)
      ? (operandPosition = "secondOperand")
      : (operandPosition = "firstOperand");

    if (this.checkOperandLength(this[operandPosition]) === 20) return;

    if (numericChar === "." && this.isDecimalPointExist(this[operandPosition]))
      return;

    if (this[operandPosition] === "" && numericChar === ".") {
      this[operandPosition] = "0.";
    } else if (this[operandPosition] === "0" && numericChar !== ".") {
      this[operandPosition] = numericChar;
    } else {
      this[operandPosition] += numericChar;
    }
  },

  processOperatorCharacter(operatorChar) {
    if (this.isAttributeHasValue(this.result)) {
      if (this.result === "error") {
        this.resetAttributes();
      } else {
        this.firstOperand = this.result;
        this.resetAttribute("secondOperand");
      }
    }

    if (this.isAttributeHasValue(this.secondOperand)) {
      this.calculate();
      if (this.result === "error") return;
      this.firstOperand = this.result;
      this.resetAttribute("secondOperand");
    }

    this.resetAttribute("result");

    if (!this.isAttributeHasValue(this.firstOperand)) {
      this.firstOperand = "0";
    }

    this.operator = operatorChar;
  },

  calculate() {
    if (!this.isAttributeHasValue(this.firstOperand)) return;

    if (!this.isAttributeHasValue(this.operator)) {
      this.result = this.firstOperand;
      return;
    }

    if (this.isAttributeHasValue(this.secondOperand)) {
      this.result = String(
        mathEngine[this.operator](
          Number(this.firstOperand),
          Number(this.secondOperand),
        ),
      );
    } else {
      this.result = String(
        mathEngine[this.operator](
          Number(this.firstOperand),
          Number(this.firstOperand),
        ),
      );
    }
  },

  resetAttribute(attribute) {
    this[attribute] = "";
  },

  isAttributeHasValue(attribute) {
    return !!attribute;
  },

  checkOperandLength(operandPosition) {
    return operandPosition.length;
  },

  isDecimalPointExist(operandPosition) {
    return operandPosition.includes(".");
  },

  deleteLastCharacter() {
    const operandPosition = !this.isAttributeHasValue(this.operator)
      ? "firstOperand"
      : "secondOperand";

    if (this.isAttributeHasValue(this.result)) return;

    this[operandPosition] = this[operandPosition].slice(0, -1);
  },

  resetAttributes() {
    this.resetAttribute("firstOperand");
    this.resetAttribute("operator");
    this.resetAttribute("secondOperand");
    this.resetAttribute("result");
  },

  getState() {
    return {
      firstOperand: this.firstOperand,
      operator: this.operator,
      secondOperand: this.secondOperand,
      result: this.result,
    };
  },
};

const display = {
  updateDisplay() {
    const state = expressionManager.getState();
    this.removeResult(state.result);

    if (state.result === "error") {
      this.displayErrorMessage();
      return;
    }

    if (state.result !== "") {
      this.displayResult(state.result);
    }

    expressionDisplay.textContent = `${state.firstOperand} ${state.operator} ${state.secondOperand}`;
  },

  displayErrorMessage() {
    expressionDisplay.textContent = "CANNOT DIVIDE BY ZERO";
  },

  displayResult(result) {
    resultDisplay.classList.remove("display__result--hide");
    resultDisplay.textContent = `= ${result}`;
  },
  removeResult(result) {
    resultDisplay.classList.add("display__result--hide");
    resultDisplay.textContent = result;
  },
};
