import Answer from "./Answer";
import QuestionTimer from "./QuestionTimer";
import QUESTIONS from "../questions.js";
import { useState, useRef, useEffect } from "react";

export default function Question({ index, onSelectAnswer, onSkipAnswer }) {
  const [answer, setAnswer] = useState({
    selectedAnswer: "",
    isCorrect: null,
  });
  const [timer, setTimer] = useState(10000);

  const timeoutsRef = useRef([]);

  function handleSelectAnswer(selected) {
    // Step 1: Mark answer and shorten timer immediately
    setAnswer({
      selectedAnswer: selected,
      isCorrect: null,
    });
    setTimer(1000);

    // Step 2: After 1s, check if correct
    const checkTimeout = setTimeout(() => {
      const isCorrect = QUESTIONS[index].answers[0] === selected;
      setAnswer({
        selectedAnswer: selected,
        isCorrect,
      });

      // Step 3: Show result for 2s before moving on
      setTimer(2000);
      const nextTimeout = setTimeout(() => {
        onSelectAnswer(selected);
      }, 2000);
      timeoutsRef.current.push(nextTimeout);
    }, 1000);

    timeoutsRef.current.push(checkTimeout);
  }

  // Clear timers when question changes or unmounts
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((t) => clearTimeout(t));
      timeoutsRef.current = [];
    };
  }, [index]);

  // Figure out answer state
  let answerState = "";
  if (answer.selectedAnswer && answer.isCorrect === null) {
    answerState = "answered";
  } else if (answer.isCorrect !== null) {
    answerState = answer.isCorrect ? "correct" : "wrong";
  }

  return (
    <div id="question">
      <QuestionTimer
        key={timer}
        timeout={timer}
        onTimeout={answer.selectedAnswer === "" ? onSkipAnswer : null}
        mode={answerState}
      />
      <h2>{QUESTIONS[index].text}</h2>
      <Answer
        answers={QUESTIONS[index].answers}
        answerState={answerState}
        selectedAnswer={answer.selectedAnswer}
        onSelectAnswer={handleSelectAnswer}
      />
    </div>
  );
}
